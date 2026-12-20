/* Zekacademy sunucu fonksiyonları (Cloud Functions 2. nesil, Frankfurt) */
import { setGlobalOptions } from "firebase-functions/v2";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { onCall, onRequest, HttpsError } from "firebase-functions/v2/https";
import { randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { onDocumentCreated, onDocumentWritten } from "firebase-functions/v2/firestore";
import { sayacIsle, GUN_BAS_SAAT, trGun as trGunMs } from "./sayac.js";
import { bekciKarar, bekciTavan, BEKCI_PAY_DK } from "./bekci.js";
import { kronoIsle, kronoAcikMi, esitDeger } from "./krono.js";
import { kampHazirKarar, hazirBildirim, hazirEposta } from "./kamp-hazir.js";
import { BAG_GUN, yeniBag, bagOzet, bagBicim, bagUrl, bagSorun } from "./tek-giris.js";
import { onMessagePublished } from "firebase-functions/v2/pubsub";
import { logger } from "firebase-functions";
import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue, FieldPath } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { getMessaging } from "firebase-admin/messaging";
import { GoogleAuth } from "google-auth-library";
import { morningText, eveningText, due, cfg, odemeHatirlat, gunGorusmeleri, hatirlatilacak, sessizMi } from "./logic.js";
import { getStorage } from "firebase-admin/storage";
import { damgala, dosyaGecerli } from "./kitap.js";
import { destekKonusma, DESTEK_SISTEM, DESTEK_GUNLUK, DESTEK_MODEL, DESTEK_MAX, DESTEK_ZOR_TALIMAT, destekYanit, destekCevapIsle, destekBaglam, destekMesajlar, YAHYA_KOC_SISTEM, yahyaKocVeri } from "./destek.js";
import nodemailer from "nodemailer";
import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { veliOzet, veliEposta, epostaGecerli } from "./veli.js";
import { PAYTR_IADE_URL, iadeIstegi, KAMP_TUTAR, PAYTR_TOKEN_URL, IZINLI_KOKEN, tokenIstegi, bildirimGecerli, yeniSiparisNo, gizliAnahtar, ilkSifre, kullaniciAdayi, formDenetle, girisEpostasi, bagEpostasi , sifreEpostasi} from "./odeme.js";
import { KARNE_SISTEM, karneIstegi, karneDuzelt, karneZoraGec, jsonOnar } from "./karne.js";
import { ODUL_BASLA, ODUL, UNVAN, gunEkle, haftaGunu, yarisanlar, siralama, tebrikMetni, duyuruMetni } from "./odul.js";
import { aiCfg, aiAcikMi, ayOf, kullanimId, maliyet, kalanHak, toplamHak, adilKalan, zoraGec, jsonCikar, anahtarDurumu, haftalikPerformans, bonusDagit, bonusMesaj, SISTEM, cozIstegi, takipIstegi, COZ_SABIT, cozDegisken, sozelMi, turkceMi, TURKCE_BECERI, hakemIstegi, hakemSonucu, anahtarlaSec, sikOf } from "./soru.js";

initializeApp();
setGlobalOptions({ region: "europe-west3", maxInstances: 2, memory: "256MiB" });
const db = getFirestore();
const COACH_EMAIL = "zekacademy@app.zekacademy.com";
const PROJECT = process.env.GCLOUD_PROJECT || "zekacademy-59b2f";
const TZ = "Europe/Istanbul";

/* İstanbul saatine göre bugünün tarihi (YYYY-MM-DD) ve dakikası */
/* date: uygulamanın günü (04.00'te değişir, 11 Aralık 2026), takvim: gerçek takvim günü, minutes: gerçek saat (dakika) */
function istanbulNow(){
  const f = t => Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date(t)).map(x => [x.type, x.value]));
  const p = f(Date.now()), g = f(Date.now() - GUN_BAS_SAAT * 3600e3);
  return { date: `${g.year}-${g.month}-${g.day}`, takvim: `${p.year}-${p.month}-${p.day}`, minutes: (+p.hour) * 60 + (+p.minute) };
}

/* Bir öğrencinin cihazlarına bildirim gönderir, geçersiz cihaz anahtarlarını temizler */
async function pushTo(tokens, title, body, link = "/", mid = "", icon = ""){
  const list = [...new Set(tokens)].filter(Boolean);
  if (!list.length) return { sent: 0, bad: [] };
  const res = await getMessaging().sendEachForMulticast({
    tokens: list,
    data: { title, body, link, ...(mid ? { mid } : {}), ...(icon ? { icon } : {}) },
    webpush: { headers: { Urgency: "high", TTL: "21600" }, fcmOptions: { link } },
  });
  const bad = [], errors = [];
  res.responses.forEach((r, i) => {
    const code = r.error && r.error.code; if (code) errors.push(code);
    if (code === "messaging/registration-token-not-registered" || code === "messaging/invalid-registration-token" || code === "messaging/invalid-argument") bad.push(list[i]);
  });
  return { sent: res.successCount, bad, errors };
}
/* Koç bildirimlerinin son durumu (Ayarlar → Bildirim testi'nde görünür) */
const yeniMid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
async function kocBildirimDurum(tur, tokens, r, mid = ""){
  const kayit = { at: new Date().toISOString(), tur, mid, cihaz: [...new Set(tokens)].filter(Boolean).length, gonderildi: r.sent || 0, hatalar: r.errors || [], silinen: (r.bad || []).length };
  logger.info("koç bildirimi", kayit);
  const ref = db.doc("koc/bildirim"); const eski = ((await ref.get().catch(() => null))?.data() || {}).gecmis || [];
  await ref.set({ son: kayit, gecmis: [...eski, kayit].slice(-20) }).catch(e => logger.warn("bildirim durumu", e.message));
}
const studentTokens = s => Object.keys((s.bildirim && s.bildirim.tokens) || {});
async function dropBadStudentTokens(id, bad){
  if (!bad.length) return;
  const args = []; bad.forEach(t => { args.push(new FieldPath("bildirim", "tokens", t), FieldValue.delete()); });
  await db.doc(`students/${id}`).update(...args).catch(e => logger.warn("token temizleme", id, e.message));
}
async function coachTokens(){ return (await db.collection("coachDevices").get()).docs.map(d => d.data().token).filter(Boolean); }

/* Her 15 dakikada bir: ayarlardaki sabah/akşam saati geldiyse bir kez gönderir */
export const zamanliBildirim = onSchedule({ schedule: "*/15 * * * *", timeZone: TZ, retryCount: 0 }, async () => {
  const { date, minutes } = istanbulNow();
  const settings = (await db.doc("settings/main").get()).data() || {};
  const c = cfg(settings);
  const markRef = db.doc("system/gonderim");
  const mark = (await markRef.get()).data() || {};
  const jobs = [];
  if (c.sabahAcik && due(c.sabahSaat, minutes, mark.sabah, date)) jobs.push("sabah");
  if (c.aksamAcik && due(c.aksamSaat, minutes, mark.aksam, date)) jobs.push("aksam");
  const odemeVakti = c.odemeAcik && due(c.odemeSaat, minutes, mark.odeme, date);
  const waKeys = Array.isArray(settings.paketler) ? settings.paketler.filter(p => p.tur === "whatsapp").map(p => p.k) : ["whatsapp"];
  await formNabizKontrol().catch(e => logger.error("form nabız kontrol", e));
  if (c.gorusmeHatirlat) await gorusmeHatirlatmalari(istanbulNow().takvim, minutes, waKeys) /* görüşmeler takvim gününe göre */.catch(e => logger.error("görüşme hatırlatma", e));
  if (!jobs.length && !odemeVakti) return;
  if (odemeVakti) { await markRef.set({ odeme: date }, { merge: true }); await odemeBildirimleri(c, date); }
  if (!jobs.length) return;
  await markRef.set(Object.fromEntries(jobs.map(j => [j, date])), { merge: true });
  const students = await db.collection("students").get();
  let sent = 0;
  for (const d of students.docs) {
    const s = d.data(), tokens = studentTokens(s);
    if (!tokens.length) continue;
    for (const job of jobs) {
      const text = job === "sabah" ? morningText(settings, s, d.id, date) : eveningText(settings, s, date);
      if (!text) continue;
      const title = job === "sabah" ? "Günün mesajı" : "Koçundan hatırlatma";
      const r = await pushTo(tokens, title, text, job === "sabah" ? "/" : "/?ac=program");
      sent += r.sent; await dropBadStudentTokens(d.id, r.bad);
    }
  }
  logger.info(`Bildirim (${jobs.join(", ")}): ${sent} gönderildi`, { date });
});

/* Görüşmeden 1 saat önce öğrenciye bildirim (her görüşme için bir kez) */
async function gorusmeHatirlatmalari(date, minutes, waKeys){
  if (minutes < 6 * 60 || minutes > 23 * 60) return;
  const [st, cn, gr] = await Promise.all([db.collection("students").get(), db.collection("coachNotes").get(), db.collection("gorusmeler").where("tarih", "==", date).get()]);
  const students = Object.fromEntries(st.docs.map(d => [d.id, d.data()])), notes = Object.fromEntries(cn.docs.map(d => [d.id, d.data()]));
  const list = gunGorusmeleri(students, notes, gr.docs.map(d => ({ id: d.id, ...d.data() })), date, waKeys);
  const markRef = db.doc("system/gorusmeHatirlatma"), mark = (await markRef.get()).data() || {};
  const gonderilen = mark.tarih === date ? (mark.anahtarlar || {}) : {};
  const simdi = hatirlatilacak(list, minutes, gonderilen); if (!simdi.length) return;
  for (const g of simdi) gonderilen[g.key] = true;
  await markRef.set({ tarih: date, anahtarlar: gonderilen });
  let sent = 0;
  for (const g of simdi) { const s = students[g.sid]; if (!s) continue; const tokens = studentTokens(s); if (!tokens.length) continue;
    const ad = String(s.name || "").trim().split(/\s+/)[0] || "";
    const r = await pushTo(tokens, "Görüşmen 1 saat sonra ⏰", `${ad ? ad.charAt(0).toLocaleUpperCase("tr") + ad.slice(1).toLocaleLowerCase("tr") + ", " : ""}bugün saat ${g.saat}'te görüşmemiz var. Programını yanında hazır tut 💪`, "/");
    sent += r.sent; await dropBadStudentTokens(g.sid, r.bad); }
  logger.info(`Görüşme hatırlatması: ${simdi.length} görüşme, ${sent} bildirim`, { date });
}

/* Haftalık yedek: her pazar 03:30, tüm veriler Storage'a JSON olarak (son 12 hafta tutulur) */
export const haftalikYedek = onSchedule({ schedule: "30 3 * * *", /* 28 Kasım 2026: haftalıktan günlüğe (koçun isteği) */ timeZone: TZ, retryCount: 1, memory: "512MiB", timeoutSeconds: 300 }, async () => {
  const date = istanbulNow().takvim;
  const kol = ["students", "coachNotes", "notifs", "gorusmeler", "settings"], veri = { tarih: new Date().toISOString() };
  for (const k of kol) veri[k] = Object.fromEntries((await db.collection(k).get()).docs.filter(d => !(k === "settings" && d.id === "foto")).map(d => [d.id, d.data()]));
  const bucket = getStorage().bucket(), ad = `yedekler/zekacademy-${date}.json`, icerik = JSON.stringify(veri);
  await bucket.file(ad).save(icerik, { contentType: "application/json", resumable: false });
  const [dosyalar] = await bucket.getFiles({ prefix: "yedekler/" });
  const eski = dosyalar.map(f => f.name).sort().slice(0, -30); /* son 30 gün */
  for (const n of eski) await bucket.file(n).delete().catch(() => {});
  await db.doc("settings/yedek").set({ son: date, boyutKB: Math.round(icerik.length / 1024), ogrenci: Object.keys(veri.students).length });
  logger.info(`Yedek alındı: ${ad} (${Math.round(icerik.length / 1024)} KB)`);
});

/* Ödeme günü ve 5 gün sonrası 18:00: ödemesi yapılmamış öğrenciye hatırlatma */
async function odemeBildirimleri(c, date){
  const notes = await db.collection("coachNotes").get();
  let sent = 0, kisi = 0;
  for (const n of notes.docs) {
    const vade = odemeHatirlat(n.data().odeme, date); if (!vade) continue;
    const sd = await db.doc(`students/${n.id}`).get(); if (!sd.exists) continue;
    const tokens = studentTokens(sd.data()); kisi++;
    if (!tokens.length) continue;
    const r = await pushTo(tokens, "Aylık döngü hatırlatması", c.odemeMesaj, "/");
    sent += r.sent; await dropBadStudentTokens(n.id, r.bad);
  }
  logger.info(`Ödeme hatırlatması: ${kisi} öğrenci, ${sent} bildirim`, { date });
}

/* Yeni öğrenci kaydı veya Google Form başvurusu → koça bildirim */
export const yeniKayitBildirimi = onDocumentCreated("notifs/{id}", async (event) => {
  const n = event.data && event.data.data(); if (!n || !["kayit", "basvuru"].includes(n.type) || n.sessiz) return;
  const tokens = await coachTokens(), mid = yeniMid();
  const r = n.type === "basvuru"
    ? await pushTo(tokens, "🟢 Yeni başvuru · Google Form", [n.name || "Yeni başvuru", n.hizmet, n.alan].filter(Boolean).join(" · "), "/?ac=bildirim", mid)
    : await pushTo(tokens, "Yeni öğrenci kaydı", `${n.name || "Bir öğrenci"} kaydoldu${n.alan ? ` · ${n.alan}` : ""}${n.sinif ? ` · ${n.sinif}` : ""}`, "/?ac=bildirim", mid);
  for (const t of r.bad) await db.collection("coachDevices").where("token", "==", t).get().then(q => Promise.all(q.docs.map(x => x.ref.delete())));
  await kocBildirimDurum(n.type === "basvuru" ? "Yeni başvuru" : "Yeni kayıt", tokens, r, mid);
});

/* Bildirim telefona ulaştı mı? Service worker bildirimi gösterince buraya haber verir (sadece son gönderilen mesajlar kabul edilir) */
export const bildirimAlindi = onRequest({ cors: false, maxInstances: 2, invoker: "public" }, async (req, res) => {
  if (req.method !== "POST") { res.status(405).send("POST"); return; }
  const b = req.body || {}, mid = String(b.mid || "").replace(/[^a-z0-9]/g, "").slice(0, 40);
  const ref = db.doc("koc/bildirim"), d = (await ref.get()).data() || {};
  if (!mid || !(d.gecmis || []).some(g => g.mid === mid)) { res.status(204).send(""); return; }
  const ua = cut(b.ua, 160), cihaz = /iphone|ipad/i.test(ua) ? "iPhone" : /android/i.test(ua) ? "Android" : /mac/i.test(ua) ? "Mac" : /windows/i.test(ua) ? "Windows" : "Cihaz";
  const alindi = [...(d.alindi || []), { mid, cihaz, at: new Date().toISOString(), izin: cut(b.izin, 20) }].slice(-40);
  await ref.set({ alindi }, { merge: true }); res.status(204).send("");
});
/* Form bağlantısı 36 saatten uzun sinyal vermediyse koça bir kez bildirim */
async function formNabizKontrol(){
  const ref = db.doc("koc/form"), f = (await ref.get()).data(); if (!f || !f.sonNabiz) return; /* henüz yeni koda geçilmediyse sessiz */
  const saat = (Date.now() - Date.parse(f.sonNabiz)) / 36e5; if (saat < 36 || f.uyarildi) return;
  const tokens = await coachTokens();
  const r = await pushTo(tokens, "⚠️ Form bağlantısı durmuş olabilir", "Google Form'dan " + Math.floor(saat) + " saattir sinyal gelmedi. Ayarlar → Google Form bağlantısı'ndan kontrol et.", "/?ac=ayarlar");
  await kocBildirimDurum("Form uyarısı", tokens, r);
  await ref.set({ uyarildi: new Date().toISOString() }, { merge: true });
}
/* Koç: bildirim testi — kayıtlı cihazlara deneme bildirimi gönderir, sonucu döndürür */
export const bildirimTest = onCall(async (req) => {
  requireCoach(req);
  const docs = (await db.collection("coachDevices").get()).docs;
  const tokens = docs.map(d => d.data().token).filter(Boolean);
  const mid = yeniMid();
  const r = await pushTo(tokens, "🔔 Test bildirimi", "Bildirimler bu cihaza ulaşıyor 👍", "/?ac=bildirim", mid);
  for (const t of r.bad) await db.collection("coachDevices").where("token", "==", t).get().then(q => Promise.all(q.docs.map(x => x.ref.delete())));
  await kocBildirimDurum("Test", tokens, r, mid);
  const son = ((await db.doc("koc/bildirim").get()).data() || {}).gecmis || [];
  return { mid, cihazlar: docs.map(d => ({ at: d.data().at || "", ua: d.data().ua || "", silindi: r.bad.includes(d.data().token) })), gonderildi: r.sent, hatalar: r.errors, gecmis: son.slice(-8).reverse() };
});

/* Sadece koçun çağırabileceği işlemler */
function requireCoach(req){
  if (!req.auth || req.auth.token.email !== COACH_EMAIL) throw new HttpsError("permission-denied", "Bu işlemi sadece koç yapabilir.");
}
/* Soru Havuzu: yalnız koç okuyabilir. Veri functions/havuz/ altında (tools/havuz-paketle.py üretir); istemciye ve Firestore'a hiç açılmaz. */
const HAVUZ_DIR = fileURLToPath(new URL("./havuz/", import.meta.url));
const havuzOnbellek = new Map();
/* Hızlı Tekrar (konu anlatımı) verisi functions/konu/ altında (tools/konu-paketle.py üretir); sorular içine gömülü. */
const KONU_DIR = fileURLToPath(new URL("./konu/", import.meta.url));
async function havuzOku(rel, dir = HAVUZ_DIR){
  const key = dir + rel;
  if (!havuzOnbellek.has(key)) havuzOnbellek.set(key, JSON.parse(gunzipSync(await readFile(key + ".gz")).toString("utf8")));
  return havuzOnbellek.get(key);
}
export const havuzGetir = onCall({ timeoutSeconds: 60, memory: "512MiB", maxInstances: 10 }, async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Önce giriş yapmalısın.");
  const d = req.data || {};
  try {
    if (d.tur === "konuIndex" || d.tur === "konuHedef") {
      const ki = await havuzOku("index.json", KONU_DIR);
      if (d.tur === "konuIndex") return ki;
      const ders = ki.dersler.find(x => x.kod === d.kod), varMi = ders && ders.uniteler.some(u => u.hedefler.some(h => h.id === d.id));
      if (!varMi) throw new HttpsError("invalid-argument", "Konu bulunamadı.");
      return await havuzOku(`${ders.kod}/${d.id}.json`, KONU_DIR);
    }
    const index = await havuzOku("index.json");
    if (d.tur === "index") return index;
    const ders = typeof d.ders === "string" ? index.dersler.find(x => x.id === d.ders) : null;
    if (!ders) throw new HttpsError("invalid-argument", "Ders bulunamadı.");
    if (d.tur === "kartlar") return await havuzOku(`kartlar/${ders.id}.json`);
    if (d.tur === "konu") {
      const konu = typeof d.dosya === "string" ? ders.konular.find(x => x.dosya === d.dosya) : null;
      if (!konu) throw new HttpsError("invalid-argument", "Konu bulunamadı.");
      return await havuzOku(`${ders.id}/${konu.dosya}`);
    }
    throw new HttpsError("invalid-argument", "Geçersiz istek.");
  } catch (e) {
    if (e instanceof HttpsError) throw e;
    logger.error("havuzGetir", e);
    throw new HttpsError("internal", "Havuz verisi okunamadı.");
  }
});
export const sifreSifirla = onCall(async (req) => {
  requireCoach(req);
  const { uid, sifre } = req.data || {};
  if (typeof uid !== "string" || !uid) throw new HttpsError("invalid-argument", "Öğrenci seçilmedi.");
  if (typeof sifre !== "string" || sifre.length < 6) throw new HttpsError("invalid-argument", "Şifre en az 6 karakter olmalı.");
  const user = await getAuth().getUser(uid).catch(() => null);
  if (!user) throw new HttpsError("not-found", "Bu öğrencinin giriş hesabı bulunamadı.");
  if (user.email === COACH_EMAIL) throw new HttpsError("permission-denied", "Koç hesabı buradan değiştirilemez.");
  await getAuth().updateUser(uid, { password: sifre });
  await getAuth().revokeRefreshTokens(uid);
  /* Kamp öğrencisinin kaydı "kamp" koleksiyonunda; yanlışlıkla boş bir koçluk kaydı açılmasın */
  const [od, kd] = await Promise.all([db.doc(`students/${uid}`).get(), db.doc(`kamp/${uid}`).get()]);
  await db.doc(!od.exists && kd.exists ? `kamp/${uid}` : `students/${uid}`).set({ ilkSifre: true }, { merge: true });
  return { ok: true };
});
export const ogrenciSil = onCall(async (req) => {
  requireCoach(req);
  const { uid } = req.data || {};
  if (typeof uid !== "string" || !uid) throw new HttpsError("invalid-argument", "Öğrenci seçilmedi.");
  const user = await getAuth().getUser(uid).catch(() => null);
  if (user && user.email === COACH_EMAIL) throw new HttpsError("permission-denied", "Koç hesabı silinemez.");
  if (user) await getAuth().deleteUser(uid);
  await db.doc(`students/${uid}`).delete();
  await db.doc(`coachNotes/${uid}`).delete();
  return { ok: true, hesapSilindi: !!user };
});

/* Bütçe sigortası: bütçe aşılırsa projenin ödeme bağlantısını keser (uygulama çalışmaya devam eder, ücretli özellikler durur) */
export const butceSigortasi = onMessagePublished("butce-uyari", async (event) => {
  const msg = event.data.message.json || {};
  const cost = Number(msg.costAmount || 0), budget = Number(msg.budgetAmount || 0);
  logger.info("Bütçe bildirimi", { cost, budget, currency: msg.currencyCode });
  if (!budget || cost < budget) return;
  const auth = new GoogleAuth({ scopes: ["https://www.googleapis.com/auth/cloud-billing"] });
  const client = await auth.getClient();
  const url = `https://cloudbilling.googleapis.com/v1/projects/${PROJECT}/billingInfo`;
  const info = (await client.request({ url })).data;
  if (!info.billingEnabled) { logger.info("Ödeme zaten kapalı"); return; }
  await client.request({ url, method: "PUT", data: { billingAccountName: "" } });
  logger.warn(`Bütçe aşıldı (${cost}/${budget} ${msg.currencyCode}); ödeme bağlantısı kesildi.`);
});

/* ---------- Google Form başvuruları ---------- */
const FORM_URL = `https://europe-west3-${PROJECT}.cloudfunctions.net/formBasvuru`;
/* Koç: Apps Script'e yapıştırılacak gizli anahtarı verir (yoksa oluşturur) */
export const formAnahtari = onCall(async (req) => {
  requireCoach(req);
  const ref = db.doc("system/form"), cur = (await ref.get()).data() || {};
  let anahtar = cur.anahtar;
  if (!anahtar || (req.data && req.data.yenile)) { anahtar = randomBytes(24).toString("hex"); await ref.set({ anahtar, olusturma: new Date().toISOString() }, { merge: true }); }
  return { anahtar, url: FORM_URL };
});
const esit = (a, b) => { const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || "")); return x.length === y.length && x.length > 0 && timingSafeEqual(x, y); };
const cut = (v, n) => String(v == null ? "" : v).slice(0, n);
/* Google Form gönderildiğinde Apps Script buraya yollar → koça yeşil bildirim */
export const formBasvuru = onRequest({ cors: false, maxInstances: 2, invoker: "public" }, async (req, res) => {
  if (req.method !== "POST") { res.status(405).send("POST"); return; }
  const b = req.body || {};
  const kayitli = ((await db.doc("system/form").get()).data() || {}).anahtar;
  /* Sinyal anahtarı ayrı alanda gelir: eski sunucu sinyali başvuru sanmasın diye (orada 403 alır) */
  if (!esit(b.nabiz ? (b.nabizAnahtar || b.anahtar) : b.anahtar, kayitli)) { res.status(403).send("anahtar"); return; }
  /* Formdaki script düzenli "çalışıyorum" sinyali yollar; koç uygulamasında durum ve uyarı için */
  const nabizYaz = (ek) => db.doc("koc/form").set({ sonNabiz: new Date().toISOString(), ...(b.nabiz ? { tetikleyici: b.tetikleyici ?? null, kontrol: b.kontrol ?? null } : {}), ...ek }, { merge: true }).catch(e => logger.warn("form nabız", e.message));
  if (b.nabiz) { await nabizYaz({ uyarildi: null }); res.status(200).json({ ok: true, nabiz: true }); return; }
  const cevaplar = (Array.isArray(b.cevaplar) ? b.cevaplar : []).slice(0, 40).map(x => ({ s: cut(x && x.s, 200), c: cut(x && x.c, 2000) })).filter(x => x.s);
  const bul = re => (cevaplar.find(x => re.test(x.s)) || {}).c || "";
  /* Formdaki gönderim zamanı (eski başvurular aktarılırken korunur) */
  const z = Date.parse(b.zaman), now = Date.now();
  const at = Number.isFinite(z) && z <= now + 60000 && z > now - 2 * 365 * 864e5 ? new Date(z).toISOString() : new Date().toISOString();
  const doc = {
    type: "basvuru", at, read: !!b.sessiz, deneme: !!b.deneme, sessiz: !!b.sessiz,
    name: cut(bul(/İsim|isim|ad[ıi]? ?soyad|adınız/i), 120),
    tel: cut(bul(/telefon|numara|gsm/i), 40),
    eposta: cut(bul(/mail|e-posta|eposta/i) || b.eposta, 120),
    alan: cut(bul(/alan/i), 60),
    hizmet: cut(bul(/hizmet|paket/i), 120),
    cevaplar,
  };
  /* Aynı form yanıtı iki kez gelirse ikinci kez eklenmez (süreç bilgisi korunur) */
  const yid = String(b.yanitId || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 120);
  if (yid) {
    try { await db.doc(`notifs/f_${yid}`).create(doc); }
    catch (e) { if (e.code === 6 || /already exists/i.test(e.message)) { res.status(200).json({ ok: true, zatenVar: true }); return; } throw e; }
  } else await db.collection("notifs").add(doc);
  if (!b.sessiz && !b.deneme) await nabizYaz({ sonBasvuru: new Date().toISOString(), uyarildi: null });
  res.status(200).json({ ok: true });
});


/* ===================== Soru Çözüm Merkezi (Claude) ===================== */
let AI_ANAHTAR = { v: "", at: 0 };
async function aiAnahtar(){
  if (AI_ANAHTAR.v && Date.now() - AI_ANAHTAR.at < 5 * 60e3) return AI_ANAHTAR.v;
  const v = ((await db.doc("system/ai").get()).data() || {}).anahtar || ""; AI_ANAHTAR = { v, at: Date.now() }; return v;
}
async function claude(model, content, maxTokens, sistem = SISTEM, tekrar = 0, signal = undefined){ /* sistem: metin ya da önbellek işaretli bloklar dizisi; tekrar: geçici hatada (yoğunluk, 5xx) kaç kez daha denensin */
  const key = await aiAnahtar(); if (!key) throw new HttpsError("failed-precondition", "anahtar-yok");
  for (let n = 0; ; n++) { try { return await claude1(key, model, content, maxTokens, sistem, signal); }
    catch (e) { if (n >= tekrar || !e.gecici || (signal && signal.aborted)) throw e; logger.warn("claude tekrar", model, e.durum); await new Promise(ok => setTimeout(ok, 3000 * (n + 1))); } }
}
/* Yapay zekâ hatalarının son 20'si (16 Aralık 2026): koç API kartında görür; öğrenci verisi içermez (yalnız durum kodu, tür, kısa ileti) */
function aiHataYaz(durum, model, err){ const ref = db.doc("aiDurum/hatalar");
  ref.get().then(d => { const son = ((d.exists && d.data().son) || []).slice(-19); son.push({ at: new Date().toISOString(), durum: +durum || 0, model: String(model || ""), tur: String((err && err.type) || ""), mesaj: String((err && err.message) || "").slice(0, 160) });
    return ref.set({ son, guncel: new Date().toISOString() }); }).catch(e => logger.warn("aiHataYaz", e.message)); }
async function claude1(key, model, content, maxTokens, sistem, signal){
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal,
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model, max_tokens: maxTokens, system: sistem, messages: Array.isArray(content) && content.length && content[0] && content[0].role ? content : [{ role: "user", content }] }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { logger.error("claude hata", r.status, j && j.error); aiHataYaz(r.status, model, j && j.error); const h = new HttpsError("unavailable", "yapay-zeka-hata"); h.gecici = r.status === 429 || r.status >= 500; h.durum = r.status; throw h; }
  const text = (j.content || []).filter(c => c.type === "text").map(c => c.text).join("");
  return { text, usage: j.usage || {}, stop: j.stop_reason };
}
async function aiBaglam(req){
  if (!req.auth) throw new HttpsError("unauthenticated", "giris");
  const sid = req.auth.uid, koc = req.auth.token.email === COACH_EMAIL;
  const settings = (await db.doc("settings/main").get()).data() || {}, c0 = aiCfg(settings);
  const date = istanbulNow().date, ay = ayOf(date);
  /* 45 Günde TYT kampı (12 Aralık 2026): kamp öğrencisinin hakkı kamp boyunca toplam (varsayılan 300, her soru 1 hak),
     harcaması koçluk bütçesinden ayrı izlenir (kamp tavanı dolarsa koçluk öğrencileri etkilenmez). */
  /* Hangi yol olduğuna sunucu karar verir: kamp kaydı olup koçluk kaydı olmayan öğrenci her zaman kamp hakkından kullanır */
  if (!koc) {
    const [kd, od] = await Promise.all([db.doc(`kamp/${sid}`).get(), req.data && req.data.kamp ? null : db.doc(`students/${sid}`).get()]);
    if (kd.exists && !(od && od.exists)) {
      if ((kd.data() || {}).aktif === false) throw new HttpsError("failed-precondition", "kapali");
      const c = { ...c0, sinirsiz: false, tavan: c0.kampTavan ?? 400, uyari: c0.kampUyari ?? 300, kampHak: (kd.data() || {}).aiHak ?? 300 };
      return { sid, koc, c, date, ay, kamp: true, kRef: db.doc(`aiKullanim/kamp_${sid}`), gRef: db.doc(`aiKullanim/${ay}_kamp`) };
    }
  }
  const c = c0;
  if (!koc && !aiAcikMi(c, sid)) throw new HttpsError("failed-precondition", "kapali");
  return { sid, koc, c, date, ay, kRef: db.doc(`aiKullanim/${kullanimId(ay, sid)}`), gRef: db.doc(`aiKullanim/${ay}_genel`) };
}
async function aiKaydet(x, { hak = 0, dolar = 0, soru = 0, zor = 0, takip = 0 }){
  const { kRef, gRef, sid, ay, date, c } = x;
  const inc = FieldValue.increment;
  await kRef.set({ sid, ay, kullanilan: inc(hak), dolar: inc(dolar), soru: inc(soru), zor: inc(zor), son: new Date().toISOString(), ...(soru ? { gunSoru: { [date]: inc(soru) } } : {}), ...(takip ? { takip: { [date]: inc(takip) } } : {}) }, { merge: true });
  await gRef.set({ ay, dolar: inc(dolar), soru: inc(soru), zor: inc(zor), gun: { [date]: inc(dolar) } }, { merge: true });
  const g = (await gRef.get()).data() || {};
  if (g.dolar >= c.uyari && !g.uyarildi) {
    await gRef.set({ uyarildi: true }, { merge: true });
    const tokens = await coachTokens(), mid = yeniMid();
    const r = await pushTo(tokens, x.kamp ? "⚠️ Kamp ZEK AI bütçesi" : "⚠️ Soru Çözüm bütçesi", `${x.kamp ? "Kampta bu ay" : "Bu ay"} ${g.dolar.toFixed(2)} $ harcandı (tavan ${c.tavan} $). ${c.tavan} $'a gelince sistem duracak.`, "/?ac=ayarlar", mid);
    await kocBildirimDurum("Soru Çözüm bütçe uyarısı", tokens, r, mid);
  }
  return g;
}

/* Öğrenci soruyu gönderir: önce kolay model, gerekirse güçlü model */
export const soruCoz = onCall({ timeoutSeconds: 180, memory: "512MiB", maxInstances: 30 }, async (req) => {
  const x = await aiBaglam(req), { c, kRef, gRef } = x, d = req.data || {};
  const resim = typeof d.resim === "string" && d.resim.startsWith("data:image/jpeg;base64,") ? d.resim.slice(23) : "";
  const metin = String(d.metin || "").slice(0, 1500), anahtar = /^[A-E]$/.test(d.anahtar || "") ? d.anahtar : "", tekrar = d.tekrar ? String(d.tekrar).slice(0, 2000) : "";
  if (!resim && !metin) throw new HttpsError("invalid-argument", "soru-yok");
  if (resim.length > 800000) throw new HttpsError("invalid-argument", "resim-buyuk");
  const [kS, gS] = await Promise.all([kRef.get(), gRef.get()]); const k = kS.data() || {}, g = gS.data() || {};
  if (x.kamp) { if (c.kampHak + (k.ekHak || 0) - (k.kullanilan || 0) <= 0) throw new HttpsError("resource-exhausted", "hak");
    /* Kötüye kullanım sınırı: kamp öğrencisi günde en çok 40 çağrı (okunamayan ve "yanlış" tekrarları dahil) */
    if (((k.gunSoru || {})[x.date] || 0) >= 40) throw new HttpsError("resource-exhausted", "adil-gunluk"); }
  else if (!x.koc && c.sinirsiz) { const a = adilKalan(c, k, x.date); if (a.gun <= 0) throw new HttpsError("resource-exhausted", "adil-gunluk"); if (a.ay <= 0) throw new HttpsError("resource-exhausted", "adil-aylik"); }
  else if (!x.koc && kalanHak(c, k) <= 0) throw new HttpsError("resource-exhausted", "hak");
  if ((g.dolar || 0) >= c.tavan) throw new HttpsError("resource-exhausted", "butce");
  /* Talimat önbellekte: sabit kısım (şema + kurallar + beceriler) system'de cache_control ile; soruya özgü kısım mesajda */
  const SIS = [{ type: "text", text: SISTEM }, { type: "text", text: COZ_SABIT, cache_control: { type: "ephemeral" } }];
  /* Türkçe becerisi: Türkçe sorusunda (öğrenci "Türkçe" seçtiyse ya da ilk çözüm Türkçe dediyse) ikinci önbellek bloğu olarak eklenir */
  const SIS_TR = [...SIS, { type: "text", text: TURKCE_BECERI, cache_control: { type: "ephemeral" } }];
  let sis = turkceMi(d.ders) ? SIS_TR : SIS;
  const resimP = resim ? [{ type: "image", source: { type: "base64", media_type: "image/jpeg", data: resim } }] : [];
  const icerik = (ek = {}) => [...resimP, { type: "text", text: cozDegisken({ metin, anahtar, tekrar, ...ek }) }];
  let dolar = 0, model = "kolay", r = null, neden = tekrar ? "ogrenci-yanlis-dedi" : null, hizli = null, guclu = null, hakem = null, kim = "hizli";
  if (!tekrar) {
    /* Geçici hatada (yoğunluk, 5xx) 2 kez yeniden dener; yine olmazsa güçlü modele geçer (16 Aralık 2026) */
    let a = null; try { a = await claude(c.modelKolay, icerik(), 2500, sis, 2); } catch (e) { logger.warn("hızlı model", e.message, e.durum); }
    if (a) { dolar += maliyet(c, "kolay", a.usage); r = hizli = jsonCikar(a.text); }
    if (r && turkceMi(r.ders)) sis = SIS_TR;
    neden = a ? zoraGec(r, anahtar) : "hizli-hata";
    /* Sözelde ikinci oy (anahtar yoksa): hızlı model ikinci kez, şıkları tersten eleyerek; farklıysa güçlüye */
    if (!neden && !anahtar && r && r.okunabildi !== false && sozelMi(r.ders)) {
      try { const a2 = await claude(c.modelKolay, icerik({ ikinci: true }), 2500, sis); dolar += maliyet(c, "kolay", a2.usage); const r2 = jsonCikar(a2.text);
        if (r2 && sikOf(r2) && sikOf(r2) !== sikOf(r)) neden = "sozel-oy"; }
      catch (e) { logger.warn("ikinci oy", e.message); }
    }
  }
  if (neden) {
    try { const b = await claude(c.modelZor, icerik(), 3500, sis, 1); dolar += maliyet(c, "zor", b.usage); guclu = jsonCikar(b.text); }
    catch (e) { logger.warn("güçlü model", e.message); if (!r) throw e; }
    if (guclu) {
      model = "zor"; r = guclu; kim = "guclu";
      if (hizli && sikOf(hizli) && sikOf(guclu) && sikOf(hizli) !== sikOf(guclu)) {
        if (anahtar) ({ r, kim } = anahtarlaSec(hizli, guclu, anahtar));
        else {
          /* Hakem: iki model farklı şık buldu; güçlü model lehine ama gerekçeye bakarak karar */
          try { const h = await claude(c.modelHakem || c.modelZor, [...resimP, { type: "text", text: hakemIstegi(hizli, guclu, anahtar) }], 1500, sis); dolar += maliyet(c, c.modelHakem ? "hakem" : "zor", h.usage); hakem = jsonCikar(h.text); }
          catch (e) { logger.warn("hakem", e.message); }
          ({ r, kim } = hakemSonucu(hizli, guclu, hakem));
        }
      }
    }
  }
  if (!r) { await aiKaydet(x, { dolar }); throw new HttpsError("unavailable", "cozum-okunamadi"); }
  delete r.kontrol; r.anahtar = anahtarDurumu(r, anahtar); if (r.anahtar === "uyumsuz") r.emin = false;
  /* Kamp: her soru 1 hak; "yanlış" deyip yeniden çözdürmek günde 5 kez ücretsiz, sonrası 1 hak */
  const hak = r.okunabildi === false ? 0 : x.kamp ? (tekrar ? (((k.gunTekrar || {})[x.date] || 0) >= 5 ? 1 : 0) : 1) : tekrar ? c.hakTekrar : model === "zor" ? c.hakZor : c.hakKolay;
  await aiKaydet(x, { hak, dolar, soru: 1, zor: model === "zor" ? 1 : 0 });
  if (x.kamp && tekrar) await kRef.set({ gunTekrar: { [x.date]: FieldValue.increment(1) } }, { merge: true });
  const kucuk = typeof d.kucuk === "string" && d.kucuk.startsWith("data:image/jpeg;base64,") && d.kucuk.length < 60000 ? d.kucuk : null;
  const ref = await db.collection("aiSorular").add({ sid: x.sid, ay: x.ay, at: new Date().toISOString(), ders: r.ders || "", konu: r.konu || "", zorluk: r.zorluk || "", soru: String(r.soru || "").slice(0, 400),
    cevap: (r.cevap && r.cevap.sik) || "", anahtar: r.anahtar, emin: r.emin !== false, model, neden: neden || null, hak, dolar: Math.round(dolar * 1e5) / 1e5, kucuk, okunabildi: r.okunabildi !== false });
  /* Çözümün tamamı ayrı belgede (11 Aralık 2026): öğrenci sonradan, koç da istediğinde açıp bakabilsin. Liste sorguları hafif kalsın diye aiSorular'a konmaz. */
  try { const cz = JSON.parse(JSON.stringify(r)); if (JSON.stringify(cz).length < 300000) await db.doc(`aiCozumler/${ref.id}`).set({ sid: x.sid, ay: x.ay, at: new Date().toISOString(), model, mod: d.mod === "ipucu" ? "ipucu" : "coz", anahtar: anahtar || "", cozum: cz, takip: [] }); }
  catch (e) { logger.warn("aiCozumler", e.message); }
  /* Gerçek hatalardan öğrenme: anahtar uyuşmazlığı, öğrencinin "yanlış" demesi, model anlaşmazlığı → aiHatalar (anonim) */
  const hataNeden = tekrar ? "ogrenci-yanlis-dedi" : r.anahtar === "uyumsuz" ? "anahtar-uyusmuyor" : (hizli && guclu && sikOf(hizli) !== sikOf(guclu)) ? "model-anlasmazligi" : neden === "sozel-oy" ? "sozel-oy" : "";
  if (hataNeden) await db.collection("aiHatalar").add({ at: new Date().toISOString(), soruId: ref.id, neden: hataNeden, ders: r.ders || "", konu: r.konu || "", soru: String(r.soru || "").slice(0, 600), siklar: r.siklar || null,
    anahtar: anahtar || "", hizli: hizli ? sikOf(hizli) : "", guclu: guclu ? sikOf(guclu) : "", hakem: hakem ? { sik: hakem.sik || "", secim: hakem.secim || "", ayrisma: String(hakem.ayrisma || "").slice(0, 300) } : null,
    son: sikOf(r), kim, emin: r.emin !== false, okunan: ((r.sekil || {}).okunan || []).slice(0, 10), kucuk }).catch(e => logger.warn("aiHatalar", e.message));
  const k2 = (await kRef.get()).data() || {};
  if (x.kamp) return { cozum: r, id: ref.id, model, hak, kalan: Math.max(0, c.kampHak + (k2.ekHak || 0) - (k2.kullanilan || 0)), toplam: c.kampHak + (k2.ekHak || 0), sinirsiz: false };
  return { cozum: r, id: ref.id, model, hak, kalan: kalanHak(c, k2), toplam: toplamHak(c, k2), sinirsiz: !!c.sinirsiz };
});

/* Takip: adımı açıkla / benzer soru / soru sor (kolay model, günlük sınırlı, hak düşmez) */
export const soruTakip = onCall({ timeoutSeconds: 120, maxInstances: 5 }, async (req) => {
  const x = await aiBaglam(req), { c, kRef, gRef, date } = x, d = req.data || {};
  const tur = ["adim", "benzer", "sohbet"].includes(d.tur) ? d.tur : "sohbet";
  const [kS, gS] = await Promise.all([kRef.get(), gRef.get()]); const k = kS.data() || {}, g = gS.data() || {};
  if (!x.koc && ((k.takip || {})[date] || 0) >= c.takipGunluk) throw new HttpsError("resource-exhausted", "takip");
  if ((g.dolar || 0) >= c.tavan) throw new HttpsError("resource-exhausted", "butce");
  const istek = [{ type: "text", text: takipIstegi(tur, d.baglam, d.metin, Number(d.adim) || 1) }];
  let a = await claude(c.modelKolay, istek, tur === "benzer" ? 3000 : 2500), dolar = maliyet(c, "kolay", a.usage);
  if (!a.text.trim()) { logger.warn("takip boş yanıt", tur, a.stop); a = await claude(c.modelZor, istek, tur === "benzer" ? 3000 : 2500); dolar += maliyet(c, "zor", a.usage); } /* boş geldiyse güçlü model */
  await aiKaydet(x, { dolar, takip: 1 });
  if (!a.text.trim()) throw new HttpsError("unavailable", "bos-yanit");
  /* Takip soruları da çözüm kaydına eklenir (öğrenci geri dönünce ve koç bakınca görsün) */
  const ekle = async kayit => { const id = String(d.soruId || ""); if (!/^[A-Za-z0-9]{10,40}$/.test(id)) return;
    try { const ref = db.doc(`aiCozumler/${id}`), sn = await ref.get(); const v = sn.exists ? sn.data() : null;
      if (v && (v.sid === x.sid || x.koc) && (v.takip || []).length < 60) await ref.update({ takip: FieldValue.arrayUnion(JSON.parse(JSON.stringify({ tur, at: new Date().toISOString(), ...kayit }))) }); }
    catch (e) { logger.warn("takip kayıt", e.message); } };
  if (tur === "benzer") { const q = jsonCikar(a.text); if (!q || !q.soru || !q.siklar) throw new HttpsError("unavailable", "benzer-okunamadi"); await ekle({ benzer: q }); return { benzer: q }; }
  await ekle({ adim: Number(d.adim) || null, soru: String(d.gorunen || d.metin || "").slice(0, 600), cevap: a.text.slice(0, 6000) });
  return { metin: a.text };
});

/* Deneme karnesi okuma: öğrenci karnesinin fotoğrafını / PDF'ini yükler, deneme formu dolar.
   Soru hakkından düşmez; aylık genel bütçeye yazılır, öğrenci başına günlük sınır var. */
export const denemeOku = onCall({ timeoutSeconds: 540, memory: "512MiB", maxInstances: 5 }, async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "giris");
  const sid = req.auth.uid, koc = req.auth.token.email === COACH_EMAIL, d = req.data || {};
  /* Sonuç ayrıca karneSonuc/{sid} belgesine yazılır: telefon beklerken uykuya geçip bağlantı koparsa uygulama açılınca sonucu oradan alır (11 Aralık 2026) */
  const isId = /^[A-Za-z0-9_-]{4,40}$/.test(String(d.isId || "")) ? String(d.isId) : null;
  const sonucYaz = x => isId ? db.doc(`karneSonuc/${sid}`).set(JSON.parse(JSON.stringify({ isId, at: new Date().toISOString(), ...x }))).catch(e => logger.warn("karneSonuc", e.message)) : null;
  try { return await karneOkuIs(); } catch (e) { await sonucYaz({ durum: "hata", hata: String((e && e.message) || "hata").slice(0, 60) }); throw e; }
  async function karneOkuIs(){
  const settings = (await db.doc("settings/main").get()).data() || {}, c = aiCfg(settings);
  const date = istanbulNow().date, ay = ayOf(date), gunluk = Number(c.karneGunluk) || 10;
  const kRef = db.doc(`aiKullanim/${kullanimId(ay, sid)}`), gRef = db.doc(`aiKullanim/${ay}_genel`);
  const dosyalar = (Array.isArray(d.dosyalar) ? d.dosyalar : []).slice(0, 6), icerik = []; let boyut = 0;
  for (const f of dosyalar) {
    const v = String((f && f.veri) || ""), m = v.match(/^data:(image\/jpeg|image\/png|application\/pdf);base64,([A-Za-z0-9+/=]+)$/);
    if (!m) throw new HttpsError("invalid-argument", "dosya-gecersiz");
    boyut += m[2].length; if (m[2].length > (m[1] === "application/pdf" ? 7e6 : 1.6e6) || boyut > 9e6) throw new HttpsError("invalid-argument", "dosya-buyuk");
    icerik.push(m[1] === "application/pdf" ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: m[2] } } : { type: "image", source: { type: "base64", media_type: m[1], data: m[2] } });
  }
  if (!icerik.length) throw new HttpsError("invalid-argument", "dosya-yok");
  const [kS, gS, sS] = await Promise.all([kRef.get(), gRef.get(), db.doc(`students/${sid}`).get()]);
  const k = kS.data() || {}, g = gS.data() || {}, ogr = sS.data() || {};
  if (!koc && !sS.exists) throw new HttpsError("permission-denied", "ogrenci-yok");
  if (!koc && ((k.karne || {})[date] || 0) >= gunluk) throw new HttpsError("resource-exhausted", "karne-gunluk");
  if (!koc && ((k.karneHata || {})[date] || 0) >= 20) throw new HttpsError("resource-exhausted", "karne-gunluk"); /* başarısız denemeler haktan düşmez ama sınırsız da değil */
  if ((g.dolar || 0) >= c.tavan) throw new HttpsError("resource-exhausted", "butce");
  /* öğrencinin uygulamadaki konu listesi (eşleme için): { TYT: { Ders: [konu, ...] }, AYT: {...} } */
  const konular = {};
  for (const ex of ["TYT", "AYT"]) { const x = (d.konular || {})[ex]; if (!x || typeof x !== "object") continue; konular[ex] = {};
    for (const [ders, ts] of Object.entries(x).slice(0, 20)) konular[ex][String(ders).slice(0, 40)] = (Array.isArray(ts) ? ts : []).slice(0, 80).map(t => String(t).slice(0, 80)); }
  icerik.push({ type: "text", text: karneIstegi({ bugun: date, alan: ogr.alan, sinif: ogr.sinif, konular }) });
  /* Önce ucuz model; düzenli belgede sayılar tutarsa yeter. El yazısı, konu analizi ya da tutarsızlıkta güçlü model. */
  /* 11 Aralık 2026: uzun karnelerde yanıt 8000 sınırında kesilip hiç sonuç dönmüyordu → sınır 16000, yanıt sıkıştırılmış JSON,
     kesilen yanıtın tam kısmı kurtarılır (jsonOnar), geçici API hatasında bir kez daha denenir, başarısız okuma günlük haktan düşmez. */
  const coz = x => jsonCikar(x.text) || (x.stop === "max_tokens" ? jsonOnar(x.text) : null);
  const dolu = o => o ? o.denemeler.reduce((n, d) => n + 1 + (d.yanlislar || []).length, 0) : -1;
  /* Hız: güçlü model ucuzla AYNI ANDA başlar; ucuzun okuması yeterliyse güçlü durdurulur, değilse onun sonucu beklenir (toplam süre = ikisinin uzunu, toplamı değil). */
  let dolar = 0, model = "kolay", neden = null, a = null, r = null, out = null, hata = null;
  const durdur = new AbortController();
  const zorP = claude(c.modelZor, icerik, 16000, KARNE_SISTEM, 1, durdur.signal).then(b => ({ b }), e => ({ e }));
  try { a = await claude(c.modelKolay, icerik, 16000, KARNE_SISTEM, 1); dolar += maliyet(c, "kolay", a.usage); r = coz(a); out = r ? karneDuzelt(r, date) : null; neden = karneZoraGec(r, out, a.stop); }
  catch (e) { logger.warn("karne ucuz model", e.message); neden = "hata"; hata = e; }
  if (!neden) { durdur.abort(); dolar += ((a.usage && a.usage.input_tokens) || 0) * c.fiyat.zor.in / 1e6; /* durdurulan güçlü modelin okuduğu girişin tahmini */ zorP.catch(() => {}); }
  else {
    const { b, e } = await zorP;
    if (b) { dolar += maliyet(c, "zor", b.usage); hata = null; const r2 = coz(b), o2 = r2 ? karneDuzelt(r2, date) : null;
      /* güçlü modelin yanıtı da kesildiyse, hangisi daha çok okuduysa o */
      if (r2 && (b.stop !== "max_tokens" || !out || dolu(o2) >= dolu(out))) { a = b; r = r2; out = o2; model = "zor"; } else if (!r) a = b; }
    else { logger.warn("karne güçlü model", e && e.message); if (!r) hata = e; }
  }
  const inc = FieldValue.increment, basarili = !!(r && out);
  if (dolar > 0 || basarili) {
    await kRef.set({ sid, ay, dolar: inc(dolar), ...(basarili ? { karne: { [date]: inc(1) } } : { karneHata: { [date]: inc(1) } }), son: new Date().toISOString() }, { merge: true });
    await gRef.set({ ay, dolar: inc(dolar), karne: inc(1), gun: { [date]: inc(dolar) } }, { merge: true });
  }
  if (!basarili) {
    db.collection("aiKarne").add({ sid, ay, at: new Date().toISOString(), hata: hata ? String(hata.message).slice(0, 60) : "json-yok", stop: (a && a.stop) || null, cikti: (a && a.usage && a.usage.output_tokens) || 0, dosya: icerik.length - 1, dolar: Math.round(dolar * 1e5) / 1e5 }).catch(() => {});
    if (hata && !r) throw hata instanceof HttpsError ? hata : new HttpsError("unavailable", "yapay-zeka-hata");
    logger.warn("karne json yok", a && a.stop, a && a.text.slice(0, 300)); throw new HttpsError("unavailable", "karne-okunamadi"); }
  await db.collection("aiKarne").add({ sid, ay, at: new Date().toISOString(), model, neden, belge: out.belgeTuru, n: out.denemeler.length, okunabildi: out.okunabildi,
    emin: out.denemeler.every(x => x.emin), dosya: icerik.length - 1, dolar: Math.round(dolar * 1e5) / 1e5, kesildi: a.stop === "max_tokens" }).catch(() => {});
  if (a.stop === "max_tokens") out.uyarilar.push("Belge çok uzundu; bazı konular okunamamış olabilir.");
  await sonucYaz({ durum: "hazir", out });
  return out;
  }
});

/* Her gece: bütçe tahmini; pazartesi: çalışkanlara bonus hak */
export const aiGunluk = onSchedule({ schedule: "20 3 * * *", timeZone: TZ, retryCount: 0, timeoutSeconds: 300 }, async () => {
  const settings = (await db.doc("settings/main").get()).data() || {}, c = aiCfg(settings);
  if (c.acik === "kapali") return;
  const date = istanbulNow().takvim, ay = ayOf(date), gRef = db.doc(`aiKullanim/${ay}_genel`); /* 03.20'de çalışır: uygulama günü (04.00) henüz dün, pazartesiyi takvimden anla */
  const g = (await gRef.get()).data() || {};
  const pazartesi = new Date(date + "T12:00:00Z").getUTCDay() === 1;
  if (!pazartesi || !c.bonusAcik || c.sinirsiz || g.bonusTarih === date) return; /* sınırsız düzende bonus hak dağıtılmaz */
  const studs = (await db.collection("students").get()).docs.filter(s => aiAcikMi(c, s.id));
  const ks = await Promise.all(studs.map(s => db.doc(`aiKullanim/${kullanimId(ay, s.id)}`).get()));
  const ogrenciler = studs.map((s, i) => ({ sid: s.id, s: s.data(), k: ks[i].data() || {}, perf: haftalikPerformans(s.data(), date) }));
  const sonuc = bonusDagit(c, { harcanan: g.dolar || 0, date, ogrenciler });
  logger.info("ai bonus", { date, pay: sonuc.pay, tahmin: sonuc.tahmin, kisi: sonuc.dagitim.length });
  for (const b of sonuc.dagitim) {
    const mesaj = bonusMesaj(b), o = ogrenciler.find(z => z.sid === b.sid);
    await db.doc(`aiKullanim/${kullanimId(ay, b.sid)}`).set({ sid: b.sid, ay, bonus: FieldValue.increment(b.hak) }, { merge: true });
    await db.doc(`students/${b.sid}`).update({ aiBonus: { hak: b.hak, mesaj, at: new Date().toISOString() } }).catch(() => {});
    const r = await pushTo(studentTokens(o.s), "Soru Çözüm 🎉", mesaj, "/?ac=socoz"); await dropBadStudentTokens(b.sid, r.bad);
  }
  await gRef.set({ bonusTarih: date, bonusGecmis: FieldValue.arrayUnion({ date, kisi: sonuc.dagitim.length, hak: sonuc.dagitim.reduce((a, b) => a + b.hak, 0), tahmin: Math.round(sonuc.tahmin * 100) / 100 }) }, { merge: true });
});

/* Haftalık veli özeti: her pazartesi 09:30, yalnızca öğrencinin kendisinin açtığı veli e-postasına (geçen pazartesi–pazar) */
export const veliRapor = onSchedule({ schedule: "30 9 * * 1", timeZone: TZ, retryCount: 0, timeoutSeconds: 300 }, async () => {
  const k = (await db.doc("system/eposta").get()).data() || {};
  if (!k.kullanici || !k.sifre) { logger.warn("veli raporu: e-posta hesabı tanımlı değil"); return; }
  const { date } = istanbulNow(), bas = new Date(Date.parse(date + "T12:00:00Z") - 7 * 864e5).toISOString().slice(0, 10);
  const posta = nodemailer.createTransport({ service: "gmail", auth: { user: k.kullanici, pass: k.sifre } });
  const studs = (await db.collection("students").get()).docs.filter(d => { const v = d.data().veli; return v && v.acik && epostaGecerli(v.eposta) && v.son !== date; });
  if (!studs.length) return;
  const bit = new Date(Date.parse(bas + "T12:00:00Z") + 6 * 864e5).toISOString().slice(0, 10);
  const [ayar, gq] = await Promise.all([db.doc("settings/main").get(), db.collection("gorusmeler").where("tarih", ">=", bas).where("tarih", "<=", bit).get()]);
  const sinav = (ayar.data() || {}).examDate || "", G = gq.docs.map(x => x.data());
  let giden = 0;
  for (const d of studs) {
    const s = d.data(), v = s.veli;
    try {
      const e = veliEposta(s, veliOzet(s, bas, { gorusmeler: G.filter(g => g.sid === d.id), sinav, bugun: date }));
      await posta.sendMail({ from: `"Zekacademy" <${k.kullanici}>`, to: v.eposta, subject: e.konu, text: e.text, html: e.html });
      await d.ref.update({ "veli.son": date }); giden++;
    } catch (err) { logger.error("veli raporu gönderilemedi", { sid: d.id, hata: String(err && err.message || err) }); }
  }
  logger.info("veli raporu", { date, giden, toplam: studs.length });
});

/* Haftalık karne: Pazar gecesi 00:00 (Pazartesi'ye geçerken) her öğrenciye "karnen hazır" bildirimi; karne görseli telefonda çizilir, öğrenci dilerse velisine gönderir */
export const karneHazir = onSchedule({ schedule: "5 4 * * 1", /* gün 04.00'te değiştiği için hafta da pazartesi 04.00'te biter */ timeZone: TZ, retryCount: 0, timeoutSeconds: 300 }, async () => {
  const q = await db.collection("students").get(); let giden = 0;
  for (const d of q.docs) { const s = d.data(), tk = studentTokens(s); if (!tk.length) continue;
    try { const r = await pushTo(tk, "📊 Haftalık veli özetin hazır", "İstersen veline WhatsApp'tan gönderebilirsin: Daha Fazla → Haftalık karnem (bildirime dokununca açılır).", "/?ac=karne"); await dropBadStudentTokens(d.id, r.bad); giden++; }
    catch (e) { logger.error("karne bildirimi", d.id, e); } }
  logger.info("karne bildirimi", { giden, toplam: q.size });
});

/* Takıldığım sorular tekrarı (11 Aralık 2026): öğrenci ZEK AI'ın çözdüğü soruyu "Takıldığım sorular"a ekleyince 1 hafta ve 1 ay sonra
   tekrar etmesi hatırlatılır. Her sabah 09:00'da tekrar günü gelmiş sorusu olan öğrenciye bildirim gider (koçun isteği); sorular ana sayfada "Bugün bakılacak sorular" kartında görünür. */
export const tekrarHatirlat = onSchedule({ schedule: "0 9 * * *", timeZone: TZ, retryCount: 0, timeoutSeconds: 300 }, async () => {
  const { date } = istanbulNow(), q = await db.collection("sorular").where("tekrarTarih", "<=", date).get(), say = new Map();
  q.docs.forEach(d => { const v = d.data(); if (v.durum !== "cozuldu" && v.sid) say.set(v.sid, (say.get(v.sid) || 0) + 1); });
  let giden = 0;
  for (const [sid, n] of say) { try { let s = (await db.doc(`students/${sid}`).get()).data(), kamp = false;
    if (!s) { s = (await db.doc(`kamp/${sid}`).get()).data(); kamp = !!s; } /* kamp öğrencisinin hata defteri (12 Aralık 2026) */
    const tk = s ? studentTokens(s) : []; if (!tk.length) continue;
    const r = kamp ? await pushTo(tk, "🔁 Hata defterin seni bekliyor", `Bugün tekrar zamanı gelen ${n} soru var. Periyodik Günlük Tekrar'da çözüme bakmadan çöz 💪`, "/?ac=sorular")
      : await pushTo(tk, "🔁 Bugün bakılacak sorular", `Bugün tekrar edeceğin ${n} soru var. Önce kendin çöz, sonra çözüme bak 💪`, "/");
    if (!kamp) await dropBadStudentTokens(sid, r.bad); giden += r.sent; }
    catch (e) { logger.error("tekrar bildirimi", e); } }
  logger.info("tekrar hatırlatma", { ogrenci: say.size, soru: q.size, giden });
});

/* Kamp uyum bildirimleri (15 Aralık 2026, koçun isteği; metinler kamp sitesindeki örneklerle aynı). Her akşam 20:00, öğrenci başına
   günde en fazla bir bildirim, öncelik sırası: kopma > gün sonu > geride kalma. Durum kamp/{uid}.kampUyari'da (yalnız sunucu yazar).
   - Kopma: 2+ gündür uygulamaya girmedi ve gün geçmedi → öğrenciye + koça; aynı kopukluk için bir kez.
   - Gün sonu: bugünkü günün adımlarının yarısından azı bitti → "N adım kaldı" (kırmızı/telafi kilidinde ve bugün gün geçtiyse gönderilmez).
   - Geride: takvime göre 3+ gün geride → haftada en fazla bir kez. */
const trTarih = iso => { const t = Date.parse(iso || ""); return isNaN(t) ? "" : trGunMs(t); }; /* uygulama günü (04.00'te değişir) */
const gunFark = (a, b) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);
export function kampUyumKarar(x, G, bugun) {
  const K = x.kamp || {}, U = x.kampUyari || {}, gun = +K.gun || 1, gecis = K.gecis || {};
  if (!K.surum || x.aktif === false || x.silindi || (gun >= 45 && gecis[45])) return null;
  /* Temel Atma (10 gün, mat neti 5 altı): 45 günün kuralları işlemez, yalnız kopma hatırlatması */
  if (K.temel && !K.temel.bitti && !K.bas) {
    const T = K.temel, sonT = [trTarih(x.sonGiris), x.lastSeen || "", ...Object.values(T.gecis || {}).map(trTarih), T.bas || ""].filter(Boolean).sort().pop() || "";
    const yokT = sonT ? gunFark(sonT, bugun) : 0;
    if (yokT >= 2 && !(U.kopma && U.kopma >= sonT)) return { tur: "kopma", n: yokT, baslik: `Seni ${yokT} gündür göremedim`, metin: "Temel Atma kaldığın yerde seni bekliyor. Bugün bir günü bitirip yeniden ritmi yakalayalım." };
    return null;
  }
  const sonGecis = Object.values(gecis).map(trTarih).filter(Boolean).sort().pop() || "";
  const son = [trTarih(x.sonGiris), x.lastSeen || "", sonGecis, K.bas || ""].filter(Boolean).sort().pop() || "";
  const yok = son ? gunFark(son, bugun) : 0;
  if (yok >= 2 && !(U.kopma && U.kopma >= son)) return { tur: "kopma", n: yok, baslik: `Seni ${yok} gündür göremedim`, metin: "Programın kaldığın yerde seni bekliyor. Bugün bir günü bitirip yeniden ritmi yakalayalım." };
  if (U.gun === bugun || yok >= 2) return null; /* kopukken her akşam ayrıca hatırlatma yok */
  const g = (G || []).find(o => +o.gun === gun);
  if (g && !K.kirmizi && !K.telafi && sonGecis !== bugun) {
    const L = []; (Array.isArray(g.b) ? g.b : []).forEach((b, bi) => (Array.isArray(b && b.a) ? b.a : []).forEach((a, ai) => { if (Array.isArray(a) && +a[1] > 0) L.push(`${bi}-${ai}`); }));
    const A0 = (K.adim || {})[gun] || {}, bit = L.filter(id => A0[id]).length, kalan = L.length - bit;
    if (L.length && kalan > 0 && bit / L.length < 0.5) return { tur: "gun", n: kalan, baslik: `Bugünün programında ${kalan} adım kaldı`, metin: "Gün bitmeden yetişebilirsin. Önce testleri bitir, vakit kalmazsa videonun yerine föyü oku." };
  }
  const takvim = K.bas ? gunFark(K.bas, bugun) + 1 : 0, geri = takvim - gun;
  if (geri >= 3 && !(U.geri && gunFark(U.geri, bugun) < 7)) return { tur: "geri", n: geri, baslik: `Programda ${geri} gün gerisin`, metin: "Sorun değil, programı sen ilerletiyorsun. Bugün bir günü bitirip aradaki farkı azaltalım." };
  return null;
}
export const kampUyum = onSchedule({ schedule: "0 20 * * *", timeZone: TZ, retryCount: 0, timeoutSeconds: 300 }, async () => {
  const { date } = istanbulNow(), q = await db.collection("kamp").get(), PG = {}; let giden = 0, sayi = { kopma: 0, gun: 0, geri: 0 };
  const program = async sur => { if (!(sur in PG)) { try { const d = (await db.doc(`kampProgram/${sur}`).get()).data(); PG[sur] = d && d.gunler ? JSON.parse(d.gunler) : []; } catch (e) { PG[sur] = []; } } return PG[sur]; };
  const koc = [], hazir = []; let posta = null;
  for (const d of q.docs) { try {
    const x = d.data(), K = x.kamp || {};
    /* Ödeme yapıp 4. güne kadar başlamayan: "Hazır mısın?" (bir kez). Bildirim izni varsa bildirim, yoksa e-posta. */
    const h = kampHazirKarar(x, date);
    if (h) { const tk = studentTokens(x); let yol = "";
      if (tk.length) { const r = await pushTo(tk, "Zekeriya Hoca", hazirBildirim(h), "/"); giden += r.sent; if (r.sent) yol = "bildirim"; }
      if (!yol && epostaGecerli(x.eposta)) { try {
        if (!posta) { const ep = (await db.doc("system/eposta").get()).data() || {}; posta = ep.kullanici && ep.sifre ? { ep, t: nodemailer.createTransport({ service: "gmail", auth: { user: ep.kullanici, pass: ep.sifre } }) } : false; }
        if (posta) { const e = hazirEposta(x.name, x.kullanici, h, await girisBaglantisi(d.id, "hazir").catch(() => "")); await posta.t.sendMail({ from: `"Zekeriya Hoca" <${posta.ep.kullanici}>`, to: x.eposta, replyTo: posta.ep.kullanici, subject: e.konu, text: e.text, html: e.html }); yol = "e-posta"; }
      } catch (err) { logger.error("kamp hazır e-postası", d.id, String(err && err.message || err)); } }
      await d.ref.update({ "kampUyari.hazir": date, "kampUyari.hazirYol": yol || "yok" });
      hazir.push(`${x.name || "Öğrenci"}${yol ? "" : " (ulaşılamadı)"}`); sayi.hazir = (sayi.hazir || 0) + 1; continue; }
    if (!K.surum) continue;
    const k = kampUyumKarar(x, await program(K.surum), date); if (!k) continue;
    const tk = studentTokens(x); if (tk.length) { const r = await pushTo(tk, "Zekeriya Hoca", `${k.baslik}. ${k.metin}`, "/"); giden += r.sent; /* uygulama simgesiyle, Hoca'nın ağzından */ }
    await d.ref.update({ [`kampUyari.gun`]: date, ...(k.tur === "kopma" ? { "kampUyari.kopma": date } : {}), ...(k.tur === "geri" ? { "kampUyari.geri": date } : {}) });
    sayi[k.tur]++; if (k.tur === "kopma") koc.push(`${x.name || "Öğrenci"} (${k.n} gün)`);
  } catch (e) { logger.error("kamp uyum", d.id, e); } }
  if (koc.length) { const tokens = await coachTokens(), mid = yeniMid();
    const r = await pushTo(tokens, `📉 ${koc.length === 1 ? koc[0].replace(/ \((\d+) gün\)$/, " $1 gündür kampa girmedi") : koc.length + " kamp öğrencisi 2+ gündür girmedi"}`, koc.length === 1 ? "Kendisine hatırlatma gitti." : koc.slice(0, 6).join(", "), "/?ac=kamp", mid);
    await kocBildirimDurum("Kamp kopma", tokens, r, mid); }
  if (hazir.length) { const tokens = await coachTokens(), mid = yeniMid();
    const r = await pushTo(tokens, hazir.length === 1 ? `⏳ ${hazir[0]} 4 gündür kampa başlamadı` : `⏳ ${hazir.length} kamp öğrencisi 4 gündür başlamadı`, `“Hazır mısın?” mesajı gitti. WhatsApp'tan da yazabilirsin.${hazir.length > 1 ? " " + hazir.slice(0, 6).join(", ") : ""}`, "/?ac=kamp", mid);
    await kocBildirimDurum("Kamp başlamadı", tokens, r, mid); }
  logger.info("kamp uyum", { ...sayi, giden });
});

/* ===================== Mesajlaşma: yeni mesajda karşı tarafa bildirim ===================== */
export const yeniMesaj = onDocumentCreated("sohbetler/{sid}/mesajlar/{mid}", async (event) => {
  const m = event.data && event.data.data(); if (!m) return; const sid = event.params.sid;
  const metin = String(m.metin || "").slice(0, 140) || (m.ses ? "🎤 Sesli mesaj" : "📷 Fotoğraf");
  const sSnap = await db.doc(`students/${sid}`).get(); const s = sSnap.data() || {};
  if (m.kim === "ogr") {
    const tokens = await coachTokens(), mid = yeniMid();
    const r = await pushTo(tokens, `💬 ${s.name || "Öğrenci"}`, metin, `/?ac=sohbet-${sid}`, mid);
    for (const t of r.bad) await db.collection("coachDevices").where("token", "==", t).get().then(q => Promise.all(q.docs.map(x => x.ref.delete())));
    return;
  }
  const ayar = (((await db.doc("settings/main").get()).data() || {}).mesaj) || {};
  if (sessizMi(istanbulNow().minutes, ayar.sessizBas || "23:00", ayar.sessizBit || "08:00")) return; /* gece: bildirim yok, mesaj sabah görünür */
  const r = await pushTo(studentTokens(s), m.duyuru ? "📢 Koçundan duyuru" : "💬 Koçundan mesaj", metin, "/?ac=mesaj");
  await dropBadStudentTokens(sid, r.bad);
});

/* Her sabah 08:00: her sınıfta dünün 1.'si; pazartesi ayrıca geçen haftanın ilk 5'i. Sonuç gruplar/{gid}/odul altına yazılır,
   gerçek kazananlara ekstra soru hakkı + koçtan tebrik bildirimi, diğer üyelere duyuru gider. Aynı gün ikinci kez çalışırsa tekrar vermez. */
export const sinifOdul = onSchedule({ schedule: "0 8 * * *", timeZone: TZ, retryCount: 0, timeoutSeconds: 540 }, async () => {
  await odulDagit("gruplar", "students");
  await odulDagit("kampOdalar", "kamp"); /* 45 Günde TYT kampı odaları (12 Aralık 2026) */
});
async function odulDagit(kolGrup, kolOgr){
  const settings = (await db.doc("settings/main").get()).data() || {}, c = aiCfg(settings);
  const { date } = istanbulNow(), dun = gunEkle(date, -1), ay = ayOf(date), pzt = haftaGunu(date) === 1;
  const ogrCache = new Map(), ogr = async sid => { if (!ogrCache.has(sid)) ogrCache.set(sid, (await db.doc(`${kolOgr}/${sid}`).get()).data() || null); return ogrCache.get(sid); };
  async function odul(sid, hak, metin){ const s = await ogr(sid); if (!s) return;
    const ver = false; /* koçun kararı (16 Kasım): sınıf ödülünde soru hakkı yok; ödül taç, madalya, yıldız ve tebrik */
    if (ver){ await db.doc(`aiKullanim/${kullanimId(ay, sid)}`).set({ sid, ay, bonus: FieldValue.increment(hak) }, { merge: true });
      await db.doc(`students/${sid}`).update({ aiBonus: { hak, mesaj: metin, at: new Date().toISOString() } }).catch(() => {}); }
    const r = await pushTo(studentTokens(s), "Zekeriya Hoca'dan tebrik 🎉", ver ? metin : metin.replace(/ \+\d+ soru hakkı kazandın\./, ""), "/?ac=grup"); if (kolOgr === "students") await dropBadStudentTokens(sid, r.bad); }
  async function duyur(uyeler, haric, metin){ for (const sid of uyeler){ if (haric.has(sid)) continue; const s = await ogr(sid); if (!s) continue;
    const r = await pushTo(studentTokens(s), "Sınıf", metin, "/?ac=grup"); if (kolOgr === "students") await dropBadStudentTokens(sid, r.bad); } }
  const gruplar = await db.collection(kolGrup).get();
  for (const gd of gruplar.docs){ const g = gd.data(); if (!(g.uyeler || []).length) continue;
    try {
      const canli = new Map((await gd.ref.collection("canli").get()).docs.map(d => [d.id, d.data()])), L = yarisanlar(g, canli);
      const isler = dun >= ODUL_BASLA ? [["gun", `gun-${dun}`, [dun], 3]] : [];
      if (pzt && gunEkle(date, -7) >= ODUL_BASLA){ const bas = gunEkle(date, -7); isler.push(["hafta", `hafta-${bas}`, Array.from({ length: 7 }, (_, i) => gunEkle(bas, i)), 5]); }
      for (const [tur, id, gunler, n] of isler){
        const ref = gd.ref.collection("odul").doc(id); if ((await ref.get()).exists) continue;
        const liste = siralama(L, gunler, n); if (!liste.length) continue;
        await ref.set({ tur, tarih: gunler[0], bitis: gunler[gunler.length - 1], liste, at: Date.now() });
        const kazanan = new Set();
        for (let i = 0; i < liste.length; i++){ const x = liste[i]; if (x.zek) continue; if (tur === "gun" && i > 0) break;
          const hak = (ODUL[tur][i] || 0); kazanan.add(x.uid); await odul(x.uid, hak, tebrikMetni(tur, i + 1, x.dk, hak)); }
        await duyur(g.uyeler || [], kazanan, duyuruMetni(tur, liste));
        logger.info("sınıf ödülü", { gid: gd.id, tur, id, ilk: liste[0].takma }); }
    } catch (e) { logger.error("sınıf ödülü", gd.id, e); } }
}

/* Kitaplığım: konu PDF'ini öğrencinin adı ve numarasıyla damgalayıp döndürür. Öğrenci numarası ilk indirmede bir kez verilir. */
const KITAP_GUN_SINIR = 60;
export const kitapIndir = onCall({ timeoutSeconds: 60, memory: "512MiB", maxInstances: 20 }, async (req) => {
  const uid = req.auth?.uid; if (!uid) throw new HttpsError("unauthenticated", "Giriş gerekli");
  const { kod, dosya } = req.data || {}; if (!dosyaGecerli(kod, dosya)) throw new HttpsError("invalid-argument", "Geçersiz dosya");
  const koc = req.auth.token?.email === COACH_EMAIL; let ad = "Zekeriya Hoca", no = "koç";
  if (!koc) {
    let ref = db.doc(`students/${uid}`), snap = await ref.get();
    if (!snap.exists) { ref = db.doc(`kamp/${uid}`); snap = await ref.get(); } /* 45 Günde TYT kampı öğrencisi (12 Aralık 2026) */
    const s = snap.data();
    if (!snap.exists || s.silindi || s.aktif === false) throw new HttpsError("permission-denied", "Kitaplar yalnız aktif öğrencilere açık");
    ad = String(s.name || "Öğrenci").trim().slice(0, 60);
    no = s.kitapNo || await db.runTransaction(async t => { const sy = db.doc("system/sayac"), cur = (await t.get(sy)).data() || {}, x = (await t.get(ref)).data() || {};
      if (x.kitapNo) return x.kitapNo; const n = (cur.kitapNo || 1000) + 1; t.set(sy, { kitapNo: n }, { merge: true }); t.update(ref, { kitapNo: n }); return n; });
    const gun = new Date().toLocaleDateString("sv-SE", { timeZone: TZ }), say = db.doc(`indirmeler/${uid}/gunler/${gun}`), sn = (await say.get()).data()?.n || 0;
    if (sn >= KITAP_GUN_SINIR) throw new HttpsError("resource-exhausted", "Bugünlük indirme sınırına ulaştın, yarın tekrar deneyebilirsin");
    await say.set({ n: sn + 1 }, { merge: true });
  }
  const [ham] = await getStorage().bucket().file(`kitaplar/${kod}/${dosya}`).download().catch(() => { throw new HttpsError("not-found", "Bu kitap henüz yüklenmedi"); });
  const pdf = await damgala(ham, ad, no);
  await db.collection(`indirmeler/${uid}/kayit`).add({ kod, dosya, at: new Date().toISOString(), no: String(no) });
  return { ad: dosya, no, pdf: Buffer.from(pdf).toString("base64") };
});

/* Koç: kitap konu PDF'ini depoya yükler (uygulamadaki "Kitapları yükle"). Dosya adı manifest'tekiyle aynı olmalı. */
export const kitapYukle = onCall({ timeoutSeconds: 60, memory: "512MiB", maxInstances: 3 }, async (req) => {
  if (req.auth?.token?.email !== COACH_EMAIL) throw new HttpsError("permission-denied", "Yalnız koç yükleyebilir");
  const { kod, dosya, veri } = req.data || {}; if (!dosyaGecerli(kod, dosya) || typeof veri !== "string") throw new HttpsError("invalid-argument", "Geçersiz dosya");
  const b = Buffer.from(veri, "base64"); if (b.length < 1000 || b.subarray(0, 4).toString() !== "%PDF") throw new HttpsError("invalid-argument", "PDF değil");
  await getStorage().bucket().file(`kitaplar/${kod}/${dosya}`).save(b, { contentType: "application/pdf", resumable: false });
  return { tamam: true, kb: Math.round(b.length / 1024) };
});
/* Koç: depoda hangi kitap dosyalarının olduğu (yükleme ekranındaki ✓ işaretleri için) */
export const kitapDurum = onCall(async (req) => {
  if (req.auth?.token?.email !== COACH_EMAIL) throw new HttpsError("permission-denied", "Yalnız koç");
  const [f] = await getStorage().bucket().getFiles({ prefix: "kitaplar/" });
  return { dosyalar: f.map(x => x.name.replace(/^kitaplar\//, "")) };
});

/* Koça her akşam 23.00'te hikaye hatırlatması (yalnız koçun cihazlarına; öğrencilere gitmez). Ayarlardan kapatılabilir. */
const HKY_ONERI = ["Sınıf hikayesi", "YKS geri sayım", "Haftalık program tanıtımı", "Net yükselişi", "Sanal sınıf tanıtımı", "Seri rekorları", "ZEK AI tanıtımı", "Koçlukta neler var?", "Kronometre tanıtımı", "Deneme takibi tanıtımı", "Mesajlaşma tanıtımı", "Konu ve video tanıtımı", "Veli karnesi tanıtımı"];
export const hikayeHatirlat = onSchedule({ schedule: "0 23 * * *", timeZone: TZ, retryCount: 0 }, async () => {
  const ayar = (await db.doc("settings/main").get()).data() || {}; if (ayar.hikayeHatirlat === false) return;
  const tokens = await coachTokens(); if (!tokens.length) return;
  const gun = new Date().toLocaleDateString("sv-SE", { timeZone: TZ }), oneri = HKY_ONERI[Math.floor(new Date(gun + "T12:00:00Z").getTime() / 864e5) % HKY_ONERI.length];
  await pushTo(tokens, "📸 Bugünün hikayesi hazır", `Öneri: ${oneri}. Dokun, rengini seç, Instagram'da paylaş.`, "/?ac=hikaye");
});

/* Program yedeği (Firestore, Storage'dan bağımsız): günde iki kez her öğrencinin son 3 haftalık programı ve hedefleri yedek_program'a yazılır; 14 günden eskiler silinir.
   Bir program yanlışlıkla silinir ya da ezilirse en fazla yarım günlük kayıpla geri getirilebilir. */
export const programYedek = onSchedule({ schedule: "15 3,15 * * *", timeZone: TZ, retryCount: 1, memory: "512MiB", timeoutSeconds: 300 }, async () => {
  const an = new Date().toISOString(), sinir = new Date(Date.now() - 21 * 864e5).toISOString().slice(0, 10), q = await db.collection("students").get();
  let b = db.batch(), n = 0;
  for (const d of q.docs) { const x = d.data(); if (x.silindi) continue; const W = {}, P = {};
    Object.keys(x.weeks || {}).filter(w => w >= sinir).forEach(w => W[w] = x.weeks[w]); Object.keys(x.plan || {}).filter(w => w >= sinir).forEach(w => P[w] = x.plan[w]);
    b.set(db.doc(`yedek_program/${an.slice(0, 16)}_${d.id}`), { sid: d.id, an, donem: x.donem || [], weeks: W, plan: P }); if (++n % 400 === 0) { await b.commit(); b = db.batch(); } }
  await b.commit();
  const eski = await db.collection("yedek_program").where("an", "<", new Date(Date.now() - 14 * 864e5).toISOString()).get();
  let s2 = db.batch(), m = 0; for (const d of eski.docs) { s2.delete(d.ref); if (++m % 400 === 0) { await s2.commit(); s2 = db.batch(); } } await s2.commit();
  logger.info(`Program yedeği: ${n} öğrenci, ${m} eski yedek silindi`);
});

/* Kronometre kayıtlarını tam bir kez işle (1 Aralık 2026): telefonun bıraktığı "bekleyen kayıtları" günün ve görevin süresine ekler,
   sayacı kapatır; eski kopyadan ezilen sayacın süresini kurtarır. Mantık functions/sayac.js içinde (public/sayac-isle.js ile aynı). */
export const sayacKaydet = onDocumentWritten({ document: "students/{sid}", maxInstances: 5, retry: false }, async (e) => sayacIsleOlay(e));
/* Kamp sanal sınıfı (12 Aralık 2026): yeni kamp öğrencisi dolmamış ilk odaya yerleşir (oda başı 40 kişi).
   Odalar kampOdalar'da; koçluk grupları (gruplar) etkilenmez. Aynı anda gelen kayıtlar işlemle sırayla yerleşir. */
const ODA_KISI = 40;
export const kampOdaAta = onDocumentCreated({ document: "kamp/{sid}", retry: false }, async (e) => {
  const sid = e.params.sid;
  await db.runTransaction(async (tx) => {
    const sayRef = db.doc("system/kampOda"), say = (await tx.get(sayRef)).data() || { no: 0 };
    let no = say.no || 0, ref = no ? db.doc(`kampOdalar/oda${no}`) : null, oda = ref ? (await tx.get(ref)).data() : null;
    if (oda && (oda.uyeler || []).includes(sid)) return;
    if (!oda || (oda.uyeler || []).length >= ODA_KISI) { no += 1; ref = db.doc(`kampOdalar/oda${no}`); oda = { ad: `Kamp Salonu ${no}`, uyeler: [], at: Date.now(), kamp: true }; }
    tx.set(ref, { ...oda, uyeler: [...(oda.uyeler || []), sid] });
    tx.set(sayRef, { no }, { merge: true });
    tx.set(db.doc(`kamp/${sid}`), { oda: `oda${no}` }, { merge: true });
  });
});
/* Kronometre bekçisi (17 Aralık 2026): uygulamanın kapatamadığı, tavan + 30 dk'dan uzun açık kronometreyi süre yazmadan kapatır */
export const kronometreBekci = onSchedule({ schedule: "*/30 * * * *", timeZone: TZ, retryCount: 0 }, async () => {
  const ayar = (await db.doc("settings/main").get()).data() || {}, simdi = Date.now(), tavan = bekciTavan(ayar);
  let kapanan = 0, defter = 0;
  for (const kol of ["students", "kamp"]) {
    /* Kronometre v2 (20 Aralık 2026): tavanı dolan açık oturumun aynası kapanır, işlenmemiş kalmış kayıt (kronoKirli) yeniden hesaplanır */
    const v2 = new Map();
    if ((ayar.kronoMod || "kapali") !== "kapali") {
      const [q1, q2] = await Promise.all([db.collection(kol).where("timer.start", "<", simdi - tavan * 60000).get(), db.collection(kol).where("kronoKirli", "==", true).get()]);
      [...q1.docs, ...q2.docs].forEach(d => { if (kronoAcikMi(ayar, d.id)) v2.set(d.id, d.ref); });
      for (const [id, ref] of v2) { try { if (await kronoTx(ref, null, ayar)) defter++; } catch (e) { logger.warn("kronometre defteri", kol, id, e.message); } }
    }
    const q = await db.collection(kol).where("timer.start", "<", simdi - (tavan + BEKCI_PAY_DK) * 60000).get();
    for (const d of q.docs) {
      if (v2.has(d.id) || kronoAcikMi(ayar, d.id)) continue;
      try { const ok = await db.runTransaction(async tx => { const g = await tx.get(d.ref); const u = bekciKarar(g.data(), Date.now(), tavan); if (!u) return false;
          const args = []; Object.entries(u).forEach(([k, v]) => args.push(new FieldPath(...k.split(".")), v)); tx.update(d.ref, ...args); return true; });
        if (ok) { kapanan++; logger.info("kronometre bekçisi kapattı", kol, d.id); } }
      catch (e) { logger.warn("kronometre bekçisi", kol, d.id, e.message); }
    }
  }
  if (kapanan || defter) logger.info("kronometre bekçisi", kapanan, "defter", defter);
});
/* Kamp öğrencisinin kronometresi aynı kurallarla (12 Aralık 2026) */
export const kampSayacKaydet = onDocumentWritten({ document: "kamp/{sid}", maxInstances: 10, retry: false }, async (e) => sayacIsleOlay(e));
async function sayacIsleOlay(e){
  const sonra = e.data && e.data.after, once = e.data && e.data.before;
  if (!sonra || !sonra.exists) return;
  const a = sonra.data() || {}, b = once && once.exists ? once.data() : null;
  const bekleyen = a.sayacBekleyen && Object.keys(a.sayacBekleyen).length;
  const ezildi = b && b.timer && a.timer && b.timer.start !== a.timer.start;
  /* Kronometre v2 (20 Aralık 2026): defter değiştiyse ya da eski sürümün bıraktığı bir kayıt varsa yeniden hesapla */
  const v2Ilgili = !esitDeger(a.krono, b && b.krono) || a.kronoKirli !== undefined || !esitDeger(a.timer, b && b.timer) || (a.sayacBekci && Object.keys(a.sayacBekci).length);
  if (!bekleyen && !ezildi && !v2Ilgili) return;
  const ayar = (await db.doc("settings/main").get()).data() || {};
  if (kronoAcikMi(ayar, e.params.sid)) { await kronoTx(sonra.ref, b, ayar); return; }
  if (!bekleyen && !ezildi) return;
  const ref = sonra.ref;
  await db.runTransaction(async (tx) => {
    const g = await tx.get(ref); if (!g.exists) return;
    const u = sayacIsle(g.data(), b, { inc: n => FieldValue.increment(n), sil: () => FieldValue.delete(), simdi: Date.now() });
    if (!u) return; const args = []; Object.entries(u).forEach(([k, v]) => { args.push(new FieldPath(...k.split(".")), v); });
    tx.update(ref, ...args);
  });
}
/* Kronometre v2: kaydı defterden işlem (transaction) içinde yeniden hesapla. Aynı anda iki tetikleme olsa da sırayla çalışır; ikincisi fark bulamaz. */
async function kronoTx(ref, once, ayar){
  return db.runTransaction(async (tx) => {
    const g = await tx.get(ref); if (!g.exists) return false;
    const u = kronoIsle(g.data(), once, { inc: n => FieldValue.increment(n), sil: () => FieldValue.delete(), simdi: Date.now() }, { cevir: true, tavanDk: bekciTavan(ayar) });
    if (!u) return false; const args = []; Object.entries(u).forEach(([k, v]) => { args.push(new FieldPath(...k.split(".")), v); });
    tx.update(ref, ...args); return true;
  });
}


/* ===================== 45 Günde TYT kampı · destek, koç yönetimi, kaçak kayıt (13 Aralık 2026) ===================== */
/* Yahya'nın API harcaması: aylık aiKullanim/{ay}_yahya (koç ana sayfasındaki API kartı okur) */
async function yahyaHarcama(tur, usage, zor = tur === "koc", sayma = false){ try {
  const date = istanbulNow().date, ay = ayOf(date), dolar = maliyet(aiCfg({}), zor ? "zor" : "kolay", usage), inc = FieldValue.increment;
  await db.doc(`aiKullanim/${ay}_yahya`).set({ ay, dolar: inc(dolar), [tur === "koc" ? "kocDolar" : "ogrenciDolar"]: inc(dolar), [tur === "koc" ? "kocMesaj" : "ogrenciMesaj"]: inc(sayma ? 0 : 1), ...(tur !== "koc" && zor ? { ogrenciZor: inc(1), ogrenciZorDolar: inc(dolar) } : {}), gun: { [date]: inc(dolar) } }, { merge: true });
} catch (e) { logger.warn("yahya harcama", e.message); } }
const KP_ONBELLEK = new Map(); /* sürüm → {v, gunler, at}: program her çağrıda yeniden çözülmesin */
async function kampProgramOku(surum){
  if (!/^(mezun|12)_(acil|bs)$/.test(surum || "")) return [];
  const c = KP_ONBELLEK.get(surum); if (c && Date.now() - c.at < 10 * 60e3) return c.gunler;
  const d = (await db.doc(`kampProgram/${surum}`).get()).data(); let G = [];
  try { G = d ? JSON.parse(d.gunler) : []; } catch (e) { G = []; }
  KP_ONBELLEK.set(surum, { gunler: G, at: Date.now() }); return G;
}

/* Öğrenci destek asistanı: uygulama ve program soruları (günde DESTEK_GUNLUK soru); "ilet" ile koça bildirim */
export const destekSor = onCall({ timeoutSeconds: 120, memory: "256MiB", maxInstances: 10 }, async (req) => { /* kademeli modelde Haiku + Sonnet art arda çalışabilir */
  if (!req.auth) throw new HttpsError("unauthenticated", "giris");
  const uid = req.auth.uid, kd = await db.doc(`kamp/${uid}`).get();
  if (!kd.exists) throw new HttpsError("permission-denied", "Destek şimdilik kamp öğrencilerine açık.");
  const k = kd.data() || {}; if (k.aktif === false) throw new HttpsError("permission-denied", "Hesabın şu an kapalı. Zekeriya Hoca'ya yaz.");
  const { date } = istanbulNow(), ref = db.doc(`destek/${uid}`), d = (await ref.get()).data() || {};
  const mRef = db.doc(`destekMesaj/${uid}`), md = (await mRef.get()).data() || {};
  const gelen = destekMesajlar((req.data || {}).mesajlar), yeniSoru = gelen.length ? gelen[gelen.length - 1].content : "";
  /* Geçmiş, kimin yazdığıyla (Öğrenci / Yahya / Zekeriya Hoca) sistem bağlamına konur; modele yalnız yeni mesaj gider */
  const mesajlar = yeniSoru ? [{ role: "user", content: yeniSoru }] : [];
  if ((req.data || {}).ilet) {
    const son = mesajlar.filter(m => m.role === "user").slice(-1)[0]; if (!son) throw new HttpsError("invalid-argument", "İletilecek mesaj yok.");
    if (((d.iletGun || {})[date] || 0) >= 5) throw new HttpsError("resource-exhausted", "Bugün koça yeterince mesaj ilettin; yarın tekrar deneyebilirsin.");
    await db.collection("notifs").add({ type: "destek", sid: uid, name: k.name || "", metin: son.content.slice(0, 600), at: new Date().toISOString(), read: false });
    await ref.set({ iletGun: { [date]: FieldValue.increment(1) } }, { merge: true });
    const tokens = await coachTokens(), mid = yeniMid();
    const r = await pushTo(tokens, `💬 Kamp destek · ${String(k.name || "Öğrenci")}`, son.content.slice(0, 140), "/?ac=bildirim", mid);
    await kocBildirimDurum("Kamp destek", tokens, r, mid);
    return { ok: true };
  }
  if (!mesajlar.length) throw new HttpsError("invalid-argument", "Mesaj boş.");
  if (((d.gun || {})[date] || 0) >= DESTEK_GUNLUK) throw new HttpsError("resource-exhausted", `Bugünlük ${DESTEK_GUNLUK} soru hakkın doldu. Yarın yine yazabilirsin; Zekeriya Hoca konuşmalarını okuyor.`);
  const program = await kampProgramOku((k.kamp || {}).surum);
  const s0 = { type: "text", text: DESTEK_SISTEM, cache_control: { type: "ephemeral" } }, s1 = { type: "text", text: "ÖĞRENCİNİN DURUMU\n" + destekBaglam(k, program) + "\n\nSON KONUŞMA (eskiden yeniye)\n" + destekKonusma(md.m) };
  /* Kademeli model: sıradan sorular Haiku, zor durumlar Sonnet (destekYanit) */
  const cagir = model => claude(model, mesajlar, DESTEK_MAX, model === DESTEK_MODEL ? [s0, { type: "text", text: DESTEK_ZOR_TALIMAT }, s1] : [s0, s1], 1);
  const yr = await destekYanit(cagir, k, md.m, yeniSoru);
  for (let i = 0; i < yr.denemeler.length; i++) await yahyaHarcama("ogrenci", yr.denemeler[i].usage, yr.denemeler[i].model !== DESTEK_MODEL, i > 0);
  const c = { usage: yr.denemeler.reduce((t, x) => ({ input_tokens: (t.input_tokens || 0) + ((x.usage || {}).input_tokens || 0), output_tokens: (t.output_tokens || 0) + ((x.usage || {}).output_tokens || 0) }), {}) };
  const yc = yr.yc, { etiket, iade, kriz, sessiz } = yc;
  /* Yahya "ilettim" dediyse ama etiketi unuttuysa yine de iletilir: öğrenciye söylenen her zaman doğru olsun */
  const ilet = yc.ilet || (yc.iletDedi && !iade && !kriz && !sessiz ? "Öğrencinin mesajı: " + yeniSoru.slice(0, 240) : "");
  const cevap = sessiz ? "" : yc.cevap || "Şu an cevap veremedim, biraz sonra tekrar dener misin?";
  /* Öğrenci Hoca'ya yazdıysa Yahya araya girmez: mesaj Hoca'ya gider (kriz ve iade hariç) */
  if (sessiz) {
    const tokens = await coachTokens(), mid = yeniMid();
    const r = await pushTo(tokens, `💬 ${String(k.name || "Öğrenci")} sana yazdı`, yeniSoru.slice(0, 140), "/?ac=bildirim", mid);
    await kocBildirimDurum("Kamp öğrencisi Hoca'ya yazdı", tokens, r, mid);
  }
  if (iade && !kriz) { /* iade / ödeme talebi: kriz gibi hemen bildirim */
    const son = mesajlar[mesajlar.length - 1].content.slice(0, 600);
    await db.collection("notifs").add({ type: "destek", acil: true, sid: uid, name: k.name || "", metin: "İADE / ÖDEME · " + son, at: new Date().toISOString(), read: false });
    const tokens = await coachTokens(), mid = yeniMid();
    const r = await pushTo(tokens, `💸 İADE TALEBİ · ${String(k.name || "Öğrenci")}`, son.slice(0, 140), "/?ac=bildirim", mid);
    await kocBildirimDurum("Kamp iade talebi", tokens, r, mid);
  } else if (!kriz && (ilet || etiket === "sikayet" || etiket === "ozel")) { /* Yahya önemli sorunu koça iletir (öğrenci kendisi iletemez) */
    const son = mesajlar[mesajlar.length - 1].content.slice(0, 600), ozet = ilet || ((etiket === "sikayet" ? "Şikâyet: " : "Özel durum: ") + son), an = new Date().toISOString();
    /* Aynı öğrenciden 3 saat içinde gelen ek iletmeler, koç önceki bildirimi henüz okumadıysa tek bildirimde birleşir (17 Aralık 2026) */
    const sonI = d.sonIlet || {}; let nid = "";
    if (sonI.id && Date.now() - Date.parse(sonI.at || 0) < 3 * 3600e3) { try { const nr = db.doc(`notifs/${sonI.id}`), nd = await nr.get();
      if (nd.exists && nd.data().read === false && nd.data().sid === uid) { await nr.update({ metin: (String(nd.data().metin || "") + "\n+ " + ozet).slice(-1200), soru: son, at: an }); nid = sonI.id; } } catch (e) { logger.warn("ilet birleştir", e.message); } }
    if (!nid) {
      nid = (await db.collection("notifs").add({ type: "destek", sid: uid, name: k.name || "", metin: ozet.slice(0, 600), soru: son, at: an, read: false })).id;
      const tokens = await coachTokens(), mid = yeniMid();
      const r = await pushTo(tokens, `🔔 Yahya · ${String(k.name || "Öğrenci")}`, ozet.slice(0, 160), "/?ac=bildirim", mid);
      await kocBildirimDurum("Kamp destek", tokens, r, mid);
    }
    await ref.set({ sonIlet: { id: nid, at: an } }, { merge: true });
  }
  if (kriz) { /* kriz belirtisi: koça hemen, öncelikli bildirim */
    const son = mesajlar[mesajlar.length - 1].content.slice(0, 600);
    await db.collection("notifs").add({ type: "destek", acil: true, sid: uid, name: k.name || "", metin: "ACİL · " + son, at: new Date().toISOString(), read: false });
    const tokens = await coachTokens(), mid = yeniMid();
    const r = await pushTo(tokens, `🚨 ACİL · Kamp destek · ${String(k.name || "Öğrenci")}`, son.slice(0, 140), "/?ac=bildirim", mid);
    await kocBildirimDurum("Kamp destek ACİL", tokens, r, mid);
  }
  /* Konuşma: destekMesaj/{uid}.m (son 200 mesaj; öğrenci ve koç okur), özet: destek/{uid} (koçun gelen kutusu) */
  const t0 = new Date(), t1 = new Date(t0.getTime() + 1);
  await db.runTransaction(async tx => { const m0 = ((await tx.get(mRef)).data() || {}).m || [];
    const yeni = sessiz ? [{ r: "u", t: yeniSoru.slice(0, 1200), at: t0.toISOString(), h: 1 }]
      : [{ r: "u", t: yeniSoru.slice(0, 1200), at: t0.toISOString() }, { r: "a", t: cevap.slice(0, 3000), at: t1.toISOString(), ...(yr.model !== DESTEK_MODEL ? { z: yr.neden || "zor" } : {}), ...(etiket ? { e: etiket } : {}), ...(ilet ? { i: ilet.slice(0, 300) } : {}) }];
    tx.set(mRef, { m: [...m0, ...yeni].slice(-200), at: t1.toISOString() }); });
  await ref.set({ gun: { [date]: FieldValue.increment(1) }, name: k.name || "", at: t1.toISOString(), sonMesaj: yeniSoru.slice(0, 160), sonR: "u", sonEtiket: sessiz ? "hoca" : etiket, kocYeni: FieldValue.increment(1),
    ...(iade || kriz || ilet ? { onemli: t1.toISOString() } : {}),
    giris: FieldValue.increment(c.usage.input_tokens || 0), cikis: FieldValue.increment(c.usage.output_tokens || 0) }, { merge: true });
  return { cevap, sessiz, kalan: Math.max(0, DESTEK_GUNLUK - ((d.gun || {})[date] || 0) - 1) };
});

/* Koç, Yahya konuşmasına öğrenciye mesaj yazar: öğrencinin sohbetinde koçun fotoğrafıyla görünür, öğrenciye bildirim gider */
export const kocDestekYaz = onCall(async (req) => {
  requireCoach(req);
  const { uid, metin, ses } = req.data || {}, t = String(metin || "").trim().slice(0, 1500);
  /* Sesli mesaj: data:audio/… (en fazla ~650 KB kayıt); ayrı belgede durur, konuşmada yalnız kimliği */
  const sesVar = ses && typeof ses === "object";
  if (sesVar && (typeof ses.url !== "string" || !/^data:audio\/[a-z0-9.+-]+(;[a-z0-9=.+-]+)*;base64,/i.test(ses.url) || ses.url.length > 900000)) throw new HttpsError("invalid-argument", "Ses kaydı geçersiz.");
  if (typeof uid !== "string" || !uid || (!t && !sesVar)) throw new HttpsError("invalid-argument", "Mesaj boş.");
  const kd = await db.doc(`kamp/${uid}`).get(); if (!kd.exists) throw new HttpsError("not-found", "Kamp öğrencisi bulunamadı.");
  const mRef = db.doc(`destekMesaj/${uid}`), at = new Date().toISOString(), sn = sesVar ? Math.max(1, Math.min(180, Math.round(+ses.sn || 1))) : 0;
  let sesId = ""; if (sesVar) { const r = db.collection("destekSes").doc(); await r.set({ uid, url: ses.url, sn, at }); sesId = r.id; }
  await db.runTransaction(async tx => { const m0 = ((await tx.get(mRef)).data() || {}).m || []; tx.set(mRef, { m: [...m0, { r: "k", t, at, ...(sesId ? { ses: sesId, sn } : {}) }].slice(-200), at }); });
  const ozet = sesId ? `🎤 Sesli mesaj${t ? " · " + t : ""}` : t;
  await db.doc(`destek/${uid}`).set({ name: (kd.data() || {}).name || "", at, sonMesaj: ozet.slice(0, 160), sonR: "k", kocYeni: 0, ogrYeni: FieldValue.increment(1) }, { merge: true });
  const s = kd.data() || {}; await pushTo(studentTokens(s), sesId ? "🎤 Zekeriya Hoca sesli mesaj gönderdi" : "💬 Zekeriya Hoca yazdı", sesId ? "Dinlemek için dokun." : t.slice(0, 140), "/?ac=destek").catch(e => logger.warn("destek push", e.message));
  return { ok: true };
});

/* Koç: kamp öğrencisini yönet (şifre sıfırla, kapat/aç, ZEK AI hakkı, sil) */
export const kampYonet = onCall(async (req) => {
  requireCoach(req);
  const { uid, islem, deger } = req.data || {};
  if (typeof uid !== "string" || !uid) throw new HttpsError("invalid-argument", "Öğrenci seçilmedi.");
  const ref = db.doc(`kamp/${uid}`), snap = await ref.get();
  if (!snap.exists) throw new HttpsError("not-found", "Kamp öğrencisi bulunamadı.");
  const user = await getAuth().getUser(uid).catch(() => null);
  if (user && user.email === COACH_EMAIL) throw new HttpsError("permission-denied", "Koç hesabı değiştirilemez.");
  if (islem === "sifre") {
    if (!user) throw new HttpsError("not-found", "Giriş hesabı bulunamadı.");
    await getAuth().updateUser(uid, { password: "123456" }); await getAuth().revokeRefreshTokens(uid);
    await ref.set({ ilkSifre: true }, { merge: true }); return { ok: true };
  }
  /* Ödemeyle gelen öğrenciye iade (15 Aralık 2026): PayTR'de ödenen tutarın tamamı iade edilir, sonra kamp kapanır.
     Koç panelde iki kez onaylar. Kısmi iade PayTR panelinden yapılır. */
  if (islem === "iade") {
    const k = (await ref.get()).data() || {};
    if (!k.siparis) throw new HttpsError("failed-precondition", "Bu öğrenci ödemeyle gelmedi; iadeyi PayTR panelinden yap.");
    const sref = db.doc(`kampSiparis/${k.siparis}`), s = (await sref.get()).data() || {};
    if (s.iade) throw new HttpsError("already-exists", "Bu ödeme zaten iade edildi.");
    if (!["hesap", "odendi"].includes(s.durum)) throw new HttpsError("failed-precondition", "Bu siparişte iade edilecek ödeme yok.");
    const p = await paytrAyar(); if (!p.merchant_key) throw new HttpsError("unavailable", "PayTR bilgileri sunucuda yok.");
    const tutar = +s.odenen || +s.tutar; if (!(tutar > 0)) throw new HttpsError("failed-precondition", "Ödenen tutar bulunamadı.");
    let j = {};
    try { const r = await fetch(PAYTR_IADE_URL, { method: "POST", body: new URLSearchParams(iadeIstegi(p, k.siparis, tutar)), signal: AbortSignal.timeout(20000) }); j = await r.json().catch(() => ({})); }
    catch (e) { throw new HttpsError("unavailable", "PayTR'ye ulaşılamadı, biraz sonra yeniden dene."); }
    if (j.status !== "success") { logger.warn("PayTR iade olmadı", { oid: k.siparis, no: j.err_no, msg: cut(j.err_msg, 200) }); throw new HttpsError("failed-precondition", "PayTR iadeyi yapmadı: " + (cut(j.err_msg, 200) || j.status || "bilinmeyen hata")); }
    const simdi = new Date().toISOString();
    await sref.update({ durum: "iade", iade: { at: simdi, tutar, test: String(j.is_test) === "1" } });
    await ref.set({ aktif: false, iade: simdi }, { merge: true });
    if (user) { await getAuth().updateUser(uid, { disabled: true }); await getAuth().revokeRefreshTokens(uid); }
    return { ok: true, tutar };
  }
  /* Giriş bilgisi e-postasını yeniden gönder (ödemeyle gelen öğrenci, ilk şifre siparişte duruyorsa) */
  if (islem === "eposta") {
    const k = (await ref.get()).data() || {};
    if (!k.siparis) throw new HttpsError("failed-precondition", "Bu öğrenci ödemeyle gelmedi.");
    const sref = db.doc(`kampSiparis/${k.siparis}`), s = (await sref.get()).data() || {};
    if (!s.eposta) throw new HttpsError("failed-precondition", "Siparişte e-posta yok.");
    if (!k.ilkSifre || !s.sifre) throw new HttpsError("failed-precondition", "Öğrenci şifresini değiştirmiş ya da ilk şifre silinmiş; önce 'Şifreyi 123456 yap' de.");
    const ep = (await db.doc("system/eposta").get()).data() || {};
    if (!ep.kullanici || !ep.sifre) throw new HttpsError("unavailable", "E-posta hesabı sunucuda tanımlı değil.");
    const e = girisEpostasi(k.name || s.ad, k.kullanici, s.sifre, await girisBaglantisi(uid, "yeniden-eposta").catch(() => ""));
    await nodemailer.createTransport({ service: "gmail", auth: { user: ep.kullanici, pass: ep.sifre } }).sendMail({ from: `"Zekacademy" <${ep.kullanici}>`, to: s.eposta, subject: e.konu, text: e.text, html: e.html });
    await sref.update({ epostaGitti: true, epostaYeniden: new Date().toISOString() });
    return { ok: true, eposta: s.eposta };
  }
  /* Tek dokunuşla giriş bağlantısını e-postayla gönder (7 gün, tek kullanımlık) */
  if (islem === "baglanti") {
    const k = (await ref.get()).data() || {}; let eposta = k.eposta || "";
    if (!eposta && k.siparis) eposta = ((await db.doc(`kampSiparis/${k.siparis}`).get()).data() || {}).eposta || "";
    if (!epostaGecerli(eposta)) throw new HttpsError("failed-precondition", "Öğrencinin kayıtlı e-postası yok.");
    if (!user || user.disabled || k.aktif === false) throw new HttpsError("failed-precondition", "Hesap kapalı.");
    const ep = (await db.doc("system/eposta").get()).data() || {};
    if (!ep.kullanici || !ep.sifre) throw new HttpsError("unavailable", "E-posta hesabı sunucuda tanımlı değil.");
    const e = bagEpostasi(k.name, k.kullanici, await girisBaglantisi(uid, "koc"));
    await nodemailer.createTransport({ service: "gmail", auth: { user: ep.kullanici, pass: ep.sifre } }).sendMail({ from: `"Zekeriya Hoca" <${ep.kullanici}>`, to: eposta, replyTo: ep.kullanici, subject: e.konu, text: e.text, html: e.html });
    return { ok: true, eposta };
  }
  if (islem === "aktif") {
    const ac = !!deger; await ref.set({ aktif: ac }, { merge: true });
    if (user) { await getAuth().updateUser(uid, { disabled: !ac }); if (!ac) await getAuth().revokeRefreshTokens(uid); }
    return { ok: true, aktif: ac };
  }
  if (islem === "hak") {
    const n = Math.round(+deger); if (!(n >= -300 && n <= 1000) || !n) throw new HttpsError("invalid-argument", "Geçersiz hak sayısı.");
    await ref.update({ aiHak: FieldValue.increment(n) }); return { ok: true };
  }
  /* Koçun elle düzenlemesi: ad, durum/kitap/mat neti, kamp günü, başlangıç, kırmızı/telafi kilidi, ZEK AI hakkı.
     Değişmeden önceki değerler kampDuzen'e yedeklenir (program değişip işaretler sıfırlanırsa eski işaretler de). */
  if (islem === "duzenle") {
    const v = deger || {}, x = snap.data() || {}, K = x.kamp || {}, yeni = {}, once = {};
    const SUR = { "mezun|acil": "mezun_acil", "mezun|bs": "mezun_bs", "12|acil": "12_acil", "12|bs": "12_bs" };
    if (v.name !== undefined) { const n = String(v.name || "").trim().replace(/\s+/g, " ").slice(0, 60); if (n.length < 2) throw new HttpsError("invalid-argument", "Ad soyad en az 2 harf olmalı."); if (n !== x.name) { yeni.name = n; once.name = x.name || ""; } }
    const durum = v.durum !== undefined ? String(v.durum) : K.durum, kitap = v.kitap !== undefined ? String(v.kitap) : K.kitap;
    if ((v.durum !== undefined || v.kitap !== undefined) && K.surum) {
      const s2 = SUR[durum + "|" + kitap]; if (!s2) throw new HttpsError("invalid-argument", "Durum ya da kitap geçersiz.");
      if (durum !== K.durum) { yeni["kamp.durum"] = durum; once.durum = K.durum; }
      if (kitap !== K.kitap) { yeni["kamp.kitap"] = kitap; once.kitap = K.kitap; }
      if (s2 !== K.surum) { yeni["kamp.surum"] = s2; once.surum = K.surum; if (Object.keys(K.adim || {}).length) { yeni["kamp.adim"] = {}; once.adim = K.adim; } }
    }
    if (v.matNet !== undefined && v.matNet !== null && v.matNet !== "") { const m = Math.round(+v.matNet * 4) / 4; if (!(m >= 0 && m <= 40)) throw new HttpsError("invalid-argument", "Mat neti 0-40 arası olmalı."); if (m !== K.matNet) { yeni["kamp.matNet"] = m; once.matNet = K.matNet ?? null; } }
    if (v.gun !== undefined) { const g = Math.round(+v.gun); if (!(g >= 1 && g <= 45)) throw new HttpsError("invalid-argument", "Kamp günü 1-45 arası olmalı."); if (g !== +K.gun) { yeni["kamp.gun"] = g; once.gun = K.gun ?? null; } }
    if (v.bas !== undefined) { const b = String(v.bas); if (!/^\d{4}-\d{2}-\d{2}$/.test(b) || isNaN(Date.parse(b))) throw new HttpsError("invalid-argument", "Başlangıç tarihi geçersiz."); if (b !== K.bas) { yeni["kamp.bas"] = b; once.bas = K.bas || null; } }
    if (v.kirmiziKaldir && K.kirmizi) { yeni["kamp.kirmizi"] = FieldValue.delete(); once.kirmizi = K.kirmizi; }
    if (v.telafiKaldir && K.telafi) { yeni["kamp.telafi"] = FieldValue.delete(); once.telafi = K.telafi; }
    if (v.aiHak !== undefined) { const h = Math.round(+v.aiHak); if (!(h >= 0 && h <= 2000)) throw new HttpsError("invalid-argument", "ZEK AI hakkı 0-2000 arası olmalı."); if (h !== (x.aiHak ?? 300)) { yeni.aiHak = h; once.aiHak = x.aiHak ?? 300; } }
    if (!Object.keys(yeni).length) return { ok: true, degisen: 0 };
    const sonra = Object.fromEntries(Object.entries(yeni).map(([k, d]) => [k, d instanceof FieldValue ? null : d]));
    await db.collection("kampDuzen").add({ uid, at: new Date().toISOString(), once, sonra });
    await ref.update(yeni);
    if (yeni.name) await Promise.all([getAuth().updateUser(uid, { displayName: yeni.name }).catch(() => {}), db.doc(`destek/${uid}`).set({ name: yeni.name }, { merge: true }).catch(() => {})]);
    return { ok: true, degisen: Object.keys(yeni).length, sifirlandi: !!yeni["kamp.adim"] };
  }
  if (islem === "sil") {
    const oda = (snap.data() || {}).oda;
    if (oda) await db.doc(`kampOdalar/${oda}`).update({ uyeler: FieldValue.arrayRemove(uid) }).catch(e => logger.warn("oda çıkarma", e.message));
    if (user) await getAuth().deleteUser(uid);
    await Promise.all([ref.delete(), db.doc(`destek/${uid}`).delete().catch(() => {}), db.doc(`destekMesaj/${uid}`).delete().catch(() => {}), db.collection("destekSes").where("uid", "==", uid).get().then(q => Promise.all(q.docs.map(d => d.ref.delete()))).catch(() => {}), db.doc(`coachNotes/${uid}`).delete().catch(() => {})]);
    return { ok: true, hesapSilindi: !!user };
  }
  throw new HttpsError("invalid-argument", "Bilinmeyen işlem.");
});

/* Kaçak kayıt alarmı: 30 dakikada bir, son kontrolden beri açılan giriş hesaplarına bakar; koçun açmadığı
   (öğrenci ya da kamp kaydı olmayan) hesap varsa koça bildirim gönderir. Yeni hesap 10 dakikadan gençse bir sonraki tura kalır. */
export const kacakKayit = onSchedule({ schedule: "*/30 * * * *", timeZone: TZ, retryCount: 0, timeoutSeconds: 300 }, async () => {
  const ref = db.doc("system/kacakKayit"), son = ((await ref.get()).data() || {}).son || Date.now() - 60 * 60e3;
  const sinir = Date.now() - 10 * 60e3, yeni = [];
  let sayfa;
  do { const r = await getAuth().listUsers(1000, sayfa); sayfa = r.pageToken;
    for (const u of r.users) { const t = Date.parse(u.metadata.creationTime); if (t > son && t <= sinir && u.email !== COACH_EMAIL) yeni.push(u); }
  } while (sayfa);
  for (const u of yeni) {
    const [o, k] = await Promise.all([db.doc(`students/${u.uid}`).get(), db.doc(`kamp/${u.uid}`).get()]);
    if (o.exists || k.exists) continue;
    const ad = String(u.email || u.uid).replace(/@app\.zekacademy\.com$/, "");
    logger.warn("Kaçak kayıt", { uid: u.uid });
    await db.collection("notifs").add({ type: "kacak", sid: u.uid, name: ad, at: new Date().toISOString(), read: false });
    const tokens = await coachTokens(), mid = yeniMid();
    const r = await pushTo(tokens, "⚠️ Kaçak kayıt", `Senin açmadığın bir hesap oluşturuldu: ${ad}. Bildirimler'den bakabilirsin.`, "/?ac=bildirim", mid);
    await kocBildirimDurum("Kaçak kayıt", tokens, r, mid);
  }
  await ref.set({ son: sinir, at: new Date().toISOString() }, { merge: true });
});

/* Koçun kişisel asistanı Yahya: kamp öğrencilerinin durumu ve destek konuşmaları üzerinden cevap verir (yalnız okur) */
export const yahyaKoc = onCall({ timeoutSeconds: 90, memory: "512MiB", maxInstances: 3 }, async (req) => {
  requireCoach(req);
  const mesajlar = destekMesajlar((req.data || {}).mesajlar);
  if (!mesajlar.length) throw new HttpsError("invalid-argument", "Mesaj boş.");
  const hafta = new Date(Date.now() - 7 * 864e5).toISOString();
  const [ks, ds, ns] = await Promise.all([
    db.collection("kamp").select("name", "kamp", "aktif").get(),
    db.collection("destekMesaj").where("at", ">=", hafta).get(),
    db.collection("notifs").where("type", "==", "destek").get()]);
  const iletiler = ns.docs.map(d => d.data()).filter(n => (n.at || "") >= hafta).sort((a, b) => (b.at || "").localeCompare(a.at || ""));
  const veri = yahyaKocVeri(ks.docs, ds.docs, iletiler, istanbulNow().date);
  const sistem = [{ type: "text", text: YAHYA_KOC_SISTEM }, { type: "text", text: "VERİ\n" + veri.slice(0, 60000) }];
  const c = await claude("claude-sonnet-5-5", mesajlar, 3000, sistem, 1);
  await yahyaHarcama("koc", c.usage);
  return { cevap: String(c.text || "").trim().slice(0, 4000) || "Şu an cevap veremedim Hocam, biraz sonra tekrar dener misin?" };
});

/* =====================================================================
   Kamp ödemesi (PayTR iFrame API) · 15 Aralık 2026
   1) kampOdemeBaslat: satış sitesindeki form → sipariş kaydı + PayTR ödeme sayfası anahtarı
   2) paytrBildirim: PayTR'nin "ödendi / ödenmedi" bildirimi (imza doğrulanır) → hesap otomatik açılır
   3) kampSiparisDurum: teşekkür sayfası, sipariş gizli anahtarıyla giriş bilgilerini alır
   Mağaza bilgileri system/paytr'de (GitHub sırrından yazılır). test alanı false yapılmadıkça TEST modunda çalışır.
   ===================================================================== */
const paytrAyar = async () => (await db.doc("system/paytr").get()).data() || {};
const istemciIp = req => String(req.headers["x-forwarded-for"] || req.ip || "").split(",")[0].trim();
function odemeCors(req, res){
  const o = req.headers.origin;
  if (IZINLI_KOKEN.includes(o)) { res.set("Access-Control-Allow-Origin", o); res.set("Vary", "Origin"); res.set("Access-Control-Allow-Methods", "POST, OPTIONS"); res.set("Access-Control-Allow-Headers", "Content-Type"); }
  if (req.method === "OPTIONS") { res.status(204).send(""); return true; }
  return false;
}
const ONAY_METNI = {
  sozlesme: "Ön Bilgilendirme Formu ve Mesafeli Hizmet Sözleşmesi'ni onaylıyorum. Kampa hemen başlamak istiyorum (cayma ve iade).",
  cayma: "(sözleşme kutusuyla birlikte) Kampa hemen başlamak istiyorum; Cayma ve İade Koşulları bağlantısı aynı satırda.",
  yas18alti: "Yaş seçimi (biri zorunlu): \"18 yaşından büyüğüm\" ya da \"18 yaşından küçüğüm, velimin onayı var\". true = küçük, false = büyük.",
};
/* aynı IP'den 10 dakikada en çok 8 ödeme denemesi */
async function odemeSiniri(ip){
  const id = createHash("sha256").update("ip:" + ip).digest("hex").slice(0, 32), ref = db.doc(`odemeSinir/${id}`), simdi = Date.now();
  return db.runTransaction(async tx => { const d = (await tx.get(ref)).data() || {}; const L = (d.t || []).filter(t => simdi - t < 10 * 60e3);
    if (L.length >= 8) return false; tx.set(ref, { t: [...L, simdi] }); return true; });
}
export const kampOdemeBaslat = onRequest({ cors: false, maxInstances: 5, invoker: "public", timeoutSeconds: 30 }, async (req, res) => {
  if (odemeCors(req, res)) return;
  if (req.method !== "POST") { res.status(405).json({ hata: "POST" }); return; }
  const k = await paytrAyar();
  if (!k.merchant_id || !k.merchant_key || !k.merchant_salt) { res.status(503).json({ hata: "Ödeme sistemi henüz açılmadı. Biraz sonra yeniden dene." }); return; }
  const b = req.body || {}, f = formDenetle(b);
  if (f.hata) { res.status(400).json({ hata: f.hata }); return; }
  const ip = istemciIp(req);
  if (!(await odemeSiniri(ip))) { res.status(429).json({ hata: "Çok fazla deneme yapıldı. 10 dakika sonra yeniden dene." }); return; }
  if (b.tekrar !== true) {
    const [e1, e2] = await Promise.all([db.collection("kampSiparis").where("eposta", "==", f.eposta).get(), db.collection("kampSiparis").where("tel", "==", f.tel).get()]);
    if ([...e1.docs, ...e2.docs].some(d => ["odendi", "hesap"].includes(d.data().durum) && !d.data().test)) {
      res.json({ uyari: "Bu e-posta ya da telefonla kamp daha önce satın alınmış. Aynı öğrenci için ikinci kez ödeme yapmak üzeresin. Başka bir öğrenci için alıyorsan devam edebilirsin." }); return; }
  }
  const oid = yeniSiparisNo(), gizli = gizliAnahtar(), test = k.test !== false, tutar = KAMP_TUTAR, simdi = new Date().toISOString(), ref = db.doc(`kampSiparis/${oid}`);
  await ref.set({ ad: f.ad, tel: f.tel, eposta: f.eposta, tutar, test, durum: "bekliyor", gizli, at: simdi,
    onay: { ...f.onay, at: simdi, ip, ua: cut(req.headers["user-agent"], 300), metin: ONAY_METNI } });
  let j = {};
  try {
    const r = await fetch(PAYTR_TOKEN_URL, { method: "POST", body: new URLSearchParams(tokenIstegi(k, { ip, oid, eposta: f.eposta, tutar, test, ad: f.ad, tel: f.tel })), signal: AbortSignal.timeout(20000) });
    j = await r.json().catch(() => ({}));
  } catch (e) { j = { reason: String(e && e.message || e) }; }
  if (j.status !== "success" || !j.token) {
    logger.error("PayTR ödeme anahtarı alınamadı", { oid, neden: cut(j.reason, 300) });
    await ref.update({ durum: "hata", hata: cut(j.reason, 300) });
    res.status(502).json({ hata: "Ödeme sayfası şu an açılamadı. Biraz sonra yeniden dene.", ...(test ? { neden: cut(j.reason, 200) } : {}) }); return;
  }
  await ref.update({ durum: "odemede" });
  res.json({ token: j.token, oid, gizli, test });
});

/* Ödenen siparişe hesap açar: kullanıcı adı + ilk şifre, kamp kaydı, e-posta, koça bildirim */
async function kampHesapAc(oid){
  const ref = db.doc(`kampSiparis/${oid}`), s = (await ref.get()).data();
  if (!s || s.uid) return;
  const kok = kullaniciAdayi(s.ad); let u = kok;
  for (let i = 2; ; i++) { try { await getAuth().getUserByEmail(`${u}@app.zekacademy.com`); u = kok + i; } catch (e) { if (e.code === "auth/user-not-found") break; throw e; } if (i > 300) throw new Error("kullanıcı adı bulunamadı"); }
  const sifre = ilkSifre(), simdi = new Date().toISOString();
  const kul = await getAuth().createUser({ email: `${u}@app.zekacademy.com`, password: sifre, displayName: s.ad });
  await db.doc(`kamp/${kul.uid}`).set({ name: s.ad, kullanici: u, ilkSifre: true, aiHak: 300, kamp: {}, at: simdi, kaynak: "odeme", siparis: oid, tel: s.tel, eposta: s.eposta, ...(s.test ? { testOdeme: true } : {}) });
  let bag = "", bagE = ""; try { bag = await girisBaglantisi(kul.uid, "hosgeldin"); bagE = await girisBaglantisi(kul.uid, "giris-eposta"); } catch (e) { logger.error("giriş bağlantısı", cut(e && e.message, 200)); }
  await ref.update({ durum: "hesap", uid: kul.uid, kullanici: u, sifre, hesapAt: simdi, ...(bag ? { bag } : {}) });
  let eposta = false;
  try {
    const k = (await db.doc("system/eposta").get()).data() || {};
    if (k.kullanici && k.sifre) { const e = girisEpostasi(s.ad, u, sifre, bagE);
      await nodemailer.createTransport({ service: "gmail", auth: { user: k.kullanici, pass: k.sifre } }).sendMail({ from: `"Zekacademy" <${k.kullanici}>`, to: s.eposta, subject: e.konu, text: e.text, html: e.html });
      eposta = true; }
  } catch (e) { logger.error("giriş e-postası gönderilemedi", { oid, hata: cut(e && e.message, 200) }); }
  await ref.update({ epostaGitti: eposta });
  await db.collection("notifs").add({ type: "kampYeni", sid: kul.uid, name: s.ad, at: simdi, read: false, oid, ...(s.test ? { test: true } : {}) });
  const tokens = await coachTokens(), mid = yeniMid();
  const r = await pushTo(tokens, s.test ? "🧪 Test ödemesi: yeni kamp öğrencisi" : "🎉 Yeni kamp öğrencisi", `${s.ad} kampa katıldı. WhatsApp'tan hoş geldin mesajını gönder.`, "/?ac=kamp", mid);
  await kocBildirimDurum("Yeni kamp öğrencisi", tokens, r, mid);
}
export const paytrBildirim = onRequest({ cors: false, maxInstances: 5, invoker: "public", timeoutSeconds: 60 }, async (req, res) => {
  if (req.method !== "POST") { res.status(405).send("POST"); return; }
  const k = await paytrAyar(), b = req.body || {};
  if (!k.merchant_key || !bildirimGecerli(k, b)) { logger.warn("PayTR bildirimi: imza tutmadı", { oid: cut(b.merchant_oid, 80) }); res.status(400).send("PAYTR notification failed: bad hash"); return; }
  const oid = String(b.merchant_oid), ref = db.doc(`kampSiparis/${oid}`), simdi = new Date().toISOString();
  const sonuc = await db.runTransaction(async tx => {
    const d = await tx.get(ref); if (!d.exists) return "yok";
    if (["odendi", "hesap", "basarisiz"].includes(d.data().durum)) return "tekrar";
    if (b.status !== "success") { tx.update(ref, { durum: "basarisiz", hataKod: cut(b.failed_reason_code, 20), hata: cut(b.failed_reason_msg, 200), bitis: simdi }); return "basarisiz"; }
    tx.update(ref, { durum: "odendi", odenen: +b.total_amount || 0, odemeAt: simdi, paytrTest: String(b.test_mode) === "1" }); return "odendi";
  });
  if (sonuc === "yok") logger.warn("PayTR bildirimi: sipariş yok", { oid });
  if (sonuc === "odendi") {
    try { await kampHesapAc(oid); }
    catch (e) {
      logger.error("Ödeme alındı ama hesap açılamadı", { oid, hata: cut(e && e.message, 300) });
      await ref.update({ hesapHata: cut(e && e.message, 300) }).catch(() => {});
      const tokens = await coachTokens(); await pushTo(tokens, "⚠️ Ödeme alındı, hesap açılamadı", `Sipariş ${oid}. Öğrenciyi Kamp panelinden elle ekle.`, "/?ac=kamp").catch(() => {});
    }
  }
  res.send("OK");
});
export const kampSiparisDurum = onRequest({ cors: false, maxInstances: 5, invoker: "public" }, async (req, res) => {
  if (odemeCors(req, res)) return;
  if (req.method !== "POST") { res.status(405).json({ hata: "POST" }); return; }
  const b = req.body || {}, oid = cut(b.s, 80);
  if (!/^[A-Z0-9]+$/.test(oid)) { res.status(400).json({ hata: "Sipariş bulunamadı." }); return; }
  const d = (await db.doc(`kampSiparis/${oid}`).get()).data();
  if (!d || !esit(d.gizli, b.g)) { res.status(404).json({ hata: "Sipariş bulunamadı." }); return; }
  const taze = d.hesapAt && Date.now() - Date.parse(d.hesapAt) < 24 * 3600e3;
  res.json({ durum: d.durum, ad: String(d.ad || "").split(" ")[0], test: !!d.test, eposta: d.eposta,
    ...(d.durum === "hesap" && taze ? { kullanici: d.kullanici, sifre: d.sifre, ...(d.bag ? { bag: d.bag } : {}) } : {}), ...(d.durum === "hesap" && !taze ? { eski: true } : {}) });
});
/* İlk şifreler sipariş kaydında en çok 7 gün durur (KVKK metni böyle yazar) */
export const kampSiparisTemizle = onSchedule({ schedule: "40 4 * * *", timeZone: TZ, retryCount: 0 }, async () => {
  const sinir = new Date(Date.now() - 7 * 864e5).toISOString();
  const q = await db.collection("kampSiparis").where("hesapAt", "<", sinir).get();
  let n = 0; for (const d of q.docs) if (d.data().sifre || d.data().bag) { await d.ref.update({ sifre: FieldValue.delete(), bag: FieldValue.delete() }); n++; }
  await db.collection("odemeSinir").get().then(r => Promise.all(r.docs.filter(d => !(d.data().t || []).some(t => Date.now() - t < 864e5)).map(d => d.ref.delete())));
  logger.info("sipariş şifre temizliği", { silinen: n });
});

/* Şifremi unuttum (16 Aralık 2026): öğrenci giriş ekranından talep eder → koça bildirim; koç onaylayınca yeni şifre
   üretilir ve öğrencinin kayıtlı e-postasına gider. Kullanıcı adı var mı yok mu dışarıya söylenmez. */
const ePostaGecerli = e => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(String(e || ""));
/* ===================== Tek dokunuşla giriş (20 Aralık 2026) ===================== */
async function girisBaglantisi(uid, neden){ const t = yeniBag(), simdi = Date.now();
  await db.doc(`girisBag/${bagOzet(t)}`).set({ uid, neden: neden || "", at: simdi, son: simdi + BAG_GUN * 864e5, kullanildi: false }); return bagUrl(t); }
async function girisBagSiniri(ip){
  const id = createHash("sha256").update("bag:" + ip).digest("hex").slice(0, 32), ref = db.doc(`odemeSinir/${id}`), simdi = Date.now();
  return db.runTransaction(async tx => { const d = (await tx.get(ref)).data() || {}; const L = (d.t || []).filter(t => simdi - t < 10 * 60e3);
    if (L.length >= 10) return false; tx.set(ref, { t: [...L, simdi] }); return true; });
}
export const tekGiris = onCall({ maxInstances: 5 }, async (req) => {
  const g = (req.data || {}).g, ip = String((req.rawRequest && (req.rawRequest.headers["x-forwarded-for"] || req.rawRequest.ip)) || "").split(",")[0].trim() || "yok";
  if (!bagBicim(g)) throw new HttpsError("invalid-argument", "Bu giriş bağlantısı geçersiz.");
  if (!(await girisBagSiniri(ip))) throw new HttpsError("resource-exhausted", "Çok fazla deneme yapıldı. Biraz sonra yeniden dene.");
  const ref = db.doc(`girisBag/${bagOzet(g)}`);
  const uid = await db.runTransaction(async tx => { const d = (await tx.get(ref)).data(), sorun = bagSorun(d, Date.now());
    if (sorun) throw new HttpsError("failed-precondition", sorun); tx.update(ref, { kullanildi: true, kullanimAt: Date.now() }); return d.uid; });
  const user = await getAuth().getUser(uid).catch(() => null);
  if (!user || user.disabled || user.email === COACH_EMAIL) throw new HttpsError("failed-precondition", "Bu hesap kapalı.");
  try { return { token: await getAuth().createCustomToken(uid) }; }
  catch (e) { await ref.update({ kullanildi: false }).catch(() => {}); logger.error("tek giriş jetonu üretilemedi (IAM: Service Account Token Creator gerekebilir)", String(e && e.message || e)); throw new HttpsError("unavailable", "Giriş bağlantısı şu an çalışmıyor. Kullanıcı adın ve şifrenle gir."); }
});
/* Süresi dolmuş ya da kullanılmış bağlantılar her gece silinir */
export const girisBagTemizle = onSchedule({ schedule: "50 4 * * *", timeZone: TZ, retryCount: 0 }, async () => {
  const q = await db.collection("girisBag").where("son", "<", Date.now() - 864e5).get(); await Promise.all(q.docs.map(d => d.ref.delete()));
  const k = await db.collection("girisBag").where("kullanildi", "==", true).get(); await Promise.all(k.docs.filter(d => Date.now() - (d.data().kullanimAt || 0) > 864e5).map(d => d.ref.delete()));
  logger.info("giriş bağlantıları temizlendi", q.size);
});
async function sifreSiniri(ip){
  const id = createHash("sha256").update("sifre:" + ip).digest("hex").slice(0, 32), ref = db.doc(`odemeSinir/${id}`), simdi = Date.now();
  return db.runTransaction(async tx => { const d = (await tx.get(ref)).data() || {}; const L = (d.t || []).filter(t => simdi - t < 60 * 60e3);
    if (L.length >= 5) return false; tx.set(ref, { t: [...L, simdi] }); return true; });
}
async function ogrenciKaydi(uid){
  const [od, kd] = await Promise.all([db.doc(`students/${uid}`).get(), db.doc(`kamp/${uid}`).get()]);
  const kamp = !od.exists && kd.exists, x = (kamp ? kd.data() : od.data()) || {};
  let eposta = x.eposta || "";
  if (!eposta && x.siparis) eposta = ((await db.doc(`kampSiparis/${x.siparis}`).get()).data() || {}).eposta || "";
  return { kamp, x, eposta: ePostaGecerli(eposta) ? eposta : "", yol: kamp ? `kamp/${uid}` : `students/${uid}` };
}
export const sifreTalep = onCall({ maxInstances: 5 }, async (req) => {
  const d = req.data || {}, ip = String((req.rawRequest && (req.rawRequest.headers["x-forwarded-for"] || req.rawRequest.ip)) || "").split(",")[0].trim() || "yok";
  const kullanici = String(d.kullanici || "").trim().toLowerCase().replace(/@app\.zekacademy\.com$/, "").slice(0, 40), yazilan = String(d.eposta || "").trim().slice(0, 254);
  if (!/^[a-z0-9._-]{2,40}$/.test(kullanici)) throw new HttpsError("invalid-argument", "Kullanıcı adını doğru yaz.");
  if (yazilan && !ePostaGecerli(yazilan)) throw new HttpsError("invalid-argument", "E-posta adresini doğru yaz.");
  if (!(await sifreSiniri(ip))) throw new HttpsError("resource-exhausted", "Çok fazla deneme yapıldı. Bir saat sonra yeniden dene.");
  const user = await getAuth().getUserByEmail(`${kullanici}@app.zekacademy.com`).catch(() => null);
  if (!user || user.email === COACH_EMAIL || user.disabled) return { ok: true };
  const o = await ogrenciKaydi(user.uid), simdi = new Date().toISOString(), nref = db.doc(`notifs/sifre_${user.uid}`);
  /* Otomatik: kullanıcı adı + kayıtlı e-posta birlikte doğruysa yeni şifre hemen o kayıtlı adrese gider (öğrenci başına günde en çok 3). Koça bilgi düşer. */
  const eski = (await nref.get()).data() || {}, bugun = simdi.slice(0, 10), oto = (eski.otoGun === bugun ? +eski.otoSay || 0 : 0);
  if (o.eposta && yazilan && yazilan.toLowerCase() === o.eposta.toLowerCase() && oto < 3) {
    const r = await sifreYenileGonder(user.uid, o.eposta, o.x.name || kullanici);
    await nref.set({ type: "sifreTalep", sid: user.uid, name: o.x.name || kullanici, kullanici, kamp: o.kamp, eposta: o.eposta, yazilanEposta: "", at: simdi, read: !!r.gitti, oto: true,
      otoGun: bugun, otoSay: oto + 1, bitti: simdi, sifre: r.sifre, gidenEposta: r.gitti ? o.eposta : "", epostaGitti: r.gitti });
    if (r.gitti) return { ok: true };
  }
  await nref.set({ type: "sifreTalep", sid: user.uid, name: o.x.name || kullanici, kullanici, kamp: o.kamp,
    eposta: o.eposta || "", yazilanEposta: yazilan && yazilan.toLowerCase() !== String(o.eposta).toLowerCase() ? yazilan : "", at: simdi, read: false, oto: false, bitti: null, sifre: null }, { merge: true });
  try { const tokens = await coachTokens(), mid = yeniMid();
    const r = await pushTo(tokens, "🔑 Şifre talebi", `${o.x.name || kullanici} şifresini unuttu. Bildirimlerden yeni şifreyi gönderebilirsin.`, "/?ac=bildirim", mid);
    await kocBildirimDurum("Şifre talebi", tokens, r, mid); } catch (e) { logger.warn("şifre talebi bildirimi", e.message); }
  return { ok: true };
});
async function sifreYenileGonder(uid, hedef, adYedek){
  const user = await getAuth().getUser(uid).catch(() => null);
  if (!user || user.email === COACH_EMAIL) throw new HttpsError("not-found", "Bu öğrencinin giriş hesabı bulunamadı.");
  const o = await ogrenciKaydi(uid), sifre = ilkSifre(), kullanici = user.email.replace(/@app\.zekacademy\.com$/, "");
  await getAuth().updateUser(uid, { password: sifre }); await getAuth().revokeRefreshTokens(uid);
  await db.doc(o.yol).set({ ilkSifre: true }, { merge: true });
  let gitti = false, hata = "";
  if (hedef) { try { const ep = (await db.doc("system/eposta").get()).data() || {};
      if (!ep.kullanici || !ep.sifre) throw new Error("E-posta hesabı sunucuda tanımlı değil.");
      const e = sifreEpostasi(o.x.name || adYedek, kullanici, sifre);
      await nodemailer.createTransport({ service: "gmail", auth: { user: ep.kullanici, pass: ep.sifre } }).sendMail({ from: `"Zekacademy" <${ep.kullanici}>`, to: hedef, subject: e.konu, text: e.text, html: e.html });
      gitti = true; } catch (e) { hata = cut(e && e.message, 120); logger.warn("şifre e-postası", hata); } }
  return { sifre, gitti, hata, kullanici };
}
export const sifreGonder = onCall({ maxInstances: 5 }, async (req) => {
  requireCoach(req);
  const uid = String((req.data || {}).uid || ""), yazilanaGonder = !!(req.data || {}).yazilana;
  const nref = db.doc(`notifs/sifre_${uid}`), n = (await nref.get()).data();
  if (!n) throw new HttpsError("not-found", "Talep bulunamadı.");
  const o = await ogrenciKaydi(uid), hedef = o.eposta || (yazilanaGonder ? n.yazilanEposta : "");
  const r = await sifreYenileGonder(uid, hedef, n.name);
  await nref.set({ bitti: new Date().toISOString(), sifre: r.sifre, gidenEposta: r.gitti ? hedef : "", epostaGitti: r.gitti, read: true }, { merge: true });
  return { sifre: r.sifre, eposta: r.gitti ? hedef : "", gitti: r.gitti, hata: r.hata, kullanici: r.kullanici };
});
