// Firestore güvenlik kuralları testleri (emülatörde çalışır)
import { test, before, after, beforeEach } from "node:test";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc, getDocs, collection, deleteDoc, query, where } from "firebase/firestore";

let env;
const COACH = { email: "zekacademy@app.zekacademy.com" };
const coach = () => env.authenticatedContext("coach", COACH).firestore();
const ali = () => env.authenticatedContext("ali", { email: "ali@app.zekacademy.com" }).firestore();
const ayse = () => env.authenticatedContext("ayse", { email: "ayse@app.zekacademy.com" }).firestore();
const anon = () => env.unauthenticatedContext().firestore();
const base = { name: "Ali Veli", kullanici: "ali", weeks: {}, plan: {}, koctanNot: null, ilkSifre: false };

before(async () => {
  env = await initializeTestEnvironment({ projectId: "demo-zekacademy", firestore: { rules: readFileSync("firestore.rules", "utf8") } });
});
after(async () => { await env.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore();
    await setDoc(doc(db, "students/ali"), base);
    await setDoc(doc(db, "students/ayse"), { ...base, name: "Ayşe", kullanici: "ayse" });
    await setDoc(doc(db, "coachNotes/ali"), { not: "gizli" });
    await setDoc(doc(db, "settings/main"), { kurum: "zekacademy" });
    await setDoc(doc(db, "notifs/n1"), { type: "kayit", sid: "ali", read: false });
  });
});

test("koç her şeyi okur ve yazar", async () => {
  await assertSucceeds(getDocs(collection(coach(), "students")));
  await assertSucceeds(getDoc(doc(coach(), "coachNotes/ali")));
  await assertSucceeds(updateDoc(doc(coach(), "students/ali"), { koctanNot: { text: "aferin" } }));
  await assertSucceeds(setDoc(doc(coach(), "settings/main"), { kurum: "x" }));
  await assertSucceeds(deleteDoc(doc(coach(), "students/ayse")));
});

test("öğrenci sadece kendi kaydını okur", async () => {
  await assertSucceeds(getDoc(doc(ali(), "students/ali")));
  await assertFails(getDoc(doc(ali(), "students/ayse")));
  await assertFails(getDocs(collection(ali(), "students")));
});

test("öğrenci koçun özel notlarını okuyamaz", async () => {
  await assertFails(getDoc(doc(ali(), "coachNotes/ali")));
  await assertFails(setDoc(doc(ali(), "coachNotes/ali"), { not: "x" }));
});

test("öğrenci kendi görevini işaretler ama koça ait alanları değiştiremez", async () => {
  await assertSucceeds(updateDoc(doc(ali(), "students/ali"), { "weeks.2026-10-26.0": [{ id: "a", t: "x", done: true }] }));
  await assertFails(updateDoc(doc(ali(), "students/ali"), { koctanNot: { text: "kendime not" } }));
  await assertFails(updateDoc(doc(ali(), "students/ali"), { donem: ["2026-10-28"] }));
  await assertFails(updateDoc(doc(ali(), "students/ali"), { kullanici: "baskasi" }));
  await assertFails(updateDoc(doc(ali(), "students/ayse"), { name: "x" }));
  await assertFails(deleteDoc(doc(ali(), "students/ali")));
});

test("öğrenci ayarları okur, değiştiremez", async () => {
  await assertSucceeds(getDoc(doc(ali(), "settings/main")));
  await assertFails(setDoc(doc(ali(), "settings/main"), { kurum: "x" }));
});

test("kayıt: öğrenci kendi kaydını da başkasınınkini de oluşturamaz (hesabı koç açar)", async () => {
  const yeni = () => env.authenticatedContext("yeni", { email: "yeni@app.zekacademy.com" }).firestore();
  await assertFails(setDoc(doc(yeni(), "students/yeni"), { ...base, kullanici: "yeni", donem: ["2026-10-28"] }));
  await assertFails(setDoc(doc(yeni(), "students/yeni"), { ...base, kullanici: "yeni" })); /* 12 Aralık 2026: kendi kendine kayıt kapalı */
  await assertFails(setDoc(doc(yeni(), "students/baska"), { ...base }));
});

test("bildirimler: öğrenci sadece kendi kayıt bildirimini oluşturur, okuyamaz", async () => {
  await assertSucceeds(setDoc(doc(ali(), "notifs/n2"), { type: "kayit", sid: "ali", read: false, name: "Ali" }));
  await assertFails(setDoc(doc(ali(), "notifs/n3"), { type: "kayit", sid: "ayse", read: false }));
  await assertSucceeds(setDoc(doc(coach(), "gorusmeler/g1"), { sid: "ali", tarih: "2026-11-02", saat: "18:00", sure: 15 }));
  await assertFails(getDoc(doc(ali(), "gorusmeler/g1")));
  await assertFails(setDoc(doc(ali(), "gorusmeler/g2"), { sid: "ali" }));
  await assertSucceeds(setDoc(doc(coach(), "notifs/b1"), { type: "basvuru", read: true, deneme: true, name: "Deneme" }));
  await assertFails(setDoc(doc(ali(), "notifs/b2"), { type: "basvuru", sid: "ali", read: false }));
  await assertFails(getDoc(doc(ali(), "notifs/n1")));
  await assertSucceeds(getDoc(doc(coach(), "notifs/n1")));
});

test("giriş yapmamış kullanıcı hiçbir şeye erişemez", async () => {
  await assertFails(getDoc(doc(anon(), "students/ali")));
  await assertFails(getDoc(doc(anon(), "settings/main")));
  await assertFails(setDoc(doc(anon(), "notifs/x"), { type: "kayit", sid: "x", read: false }));
});

test("koçun cihaz kayıtları sadece koça açık", async () => {
  await assertSucceeds(setDoc(doc(coach(), "coachDevices/d1"), { token: "t" }));
  await assertFails(getDoc(doc(ali(), "coachDevices/d1")));
  await assertFails(setDoc(doc(ali(), "coachDevices/d2"), { token: "t" }));
  await assertFails(getDoc(doc(coach(), "system/gonderim")));
});

test("öğrenci kendi bildirim cihazını kaydedebilir", async () => {
  await assertSucceeds(updateDoc(doc(ali(), "students/ali"), { "bildirim.izin": "granted" }));
});

test("takıldığım sorular: öğrenci kendi sorusunu yönetir, başkasınınkini göremez; koç notunu sadece koç yazar", async () => {
  await assertSucceeds(setDoc(doc(ali(), "sorular/q1"), { sid: "ali", ders: "Fizik", durum: "bekliyor", thumb: "x" }));
  await assertSucceeds(setDoc(doc(ali(), "soruFoto/q1"), { sid: "ali", data: "data:image/jpeg;base64,xx" }));
  await assertFails(setDoc(doc(ali(), "sorular/q2"), { sid: "ayse", ders: "Fizik" }));
  await assertSucceeds(getDoc(doc(ali(), "sorular/q1")));
  await assertSucceeds(getDoc(doc(ali(), "soruFoto/q1")));
  await assertSucceeds(updateDoc(doc(ali(), "sorular/q1"), { durum: "cozuldu" }));
  await assertFails(updateDoc(doc(ali(), "sorular/q1"), { kocNot: "kendi notum" }));
  await assertSucceeds(updateDoc(doc(coach(), "sorular/q1"), { kocNot: "Görüşmede çözdük" }));
  await assertSucceeds(setDoc(doc(coach(), "sorular/q9"), { sid: "ayse", ders: "Kimya" }));
  await assertFails(getDoc(doc(ali(), "sorular/q9")));
  await assertSucceeds(deleteDoc(doc(ali(), "sorular/q1")));
  await assertSucceeds(deleteDoc(doc(ali(), "soruFoto/q1")));
});

test("koç bildirim durumu sadece koç tarafından okunur, kimse yazamaz", async () => {
  await assertSucceeds(getDoc(doc(coach(), "koc/bildirim")));
  await assertFails(getDoc(doc(ali(), "koc/bildirim")));
  await assertFails(setDoc(doc(coach(), "koc/bildirim"), { son: {} }));
});

test("soru çözüm: öğrenci kendi kullanımını ve sorularını okur, başkasınınkini ve geneli okuyamaz, hiçbirini yazamaz", async () => {
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore();
    await setDoc(doc(db, "aiKullanim/2026-11_ali"), { sid: "ali", kullanilan: 3 });
    await setDoc(doc(db, "aiKullanim/2026-11_ayse"), { sid: "ayse", kullanilan: 5 });
    await setDoc(doc(db, "aiKullanim/2026-11_genel"), { dolar: 3.2 });
    await setDoc(doc(db, "aiSorular/q1"), { sid: "ali", ders: "TYT Matematik" });
    await setDoc(doc(db, "aiSorular/q2"), { sid: "ayse", ders: "Fizik" });
  });
  await assertSucceeds(getDoc(doc(ali(), "aiKullanim/2026-11_ali")));
  await assertFails(getDoc(doc(ali(), "aiKullanim/2026-11_ayse")));
  await assertFails(getDoc(doc(ali(), "aiKullanim/2026-11_genel")));
  await assertFails(setDoc(doc(ali(), "aiKullanim/2026-11_ali"), { sid: "ali", kullanilan: 0 }));
  await assertSucceeds(getDoc(doc(ali(), "aiSorular/q1")));
  await assertFails(getDoc(doc(ali(), "aiSorular/q2")));
  await assertFails(setDoc(doc(ali(), "aiSorular/q3"), { sid: "ali" }));
  await assertSucceeds(getDoc(doc(coach(), "aiKullanim/2026-11_genel")));
  await assertSucceeds(setDoc(doc(coach(), "aiKullanim/2026-11_ali"), { sid: "ali", ekHak: 10 }, { merge: true }));
  await assertFails(updateDoc(doc(ali(), "students/ali"), { aiBonus: { hak: 999 } }));
});

test("çalışma grupları: üye grubu ve canlı özetleri okur, sadece kendi özetini yazar; üye olmayan göremez", async () => {
  const veli = () => env.authenticatedContext("veli", { email: "veli@app.zekacademy.com" }).firestore();
  const ozet = { takma: "Kartal", basla: null, ders: "", gun: "2026-11-09", bugunDk: 30, gunler: {}, at: 1 };
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore();
    await setDoc(doc(db, "gruplar/g1"), { ad: "Hedef Tıp", uyeler: ["ali", "ayse"] });
    await setDoc(doc(db, "gruplar/g1/canli/ayse"), { ...ozet, takma: "Papatya" });
  });
  await assertSucceeds(getDoc(doc(ali(), "gruplar/g1")));
  await assertSucceeds(getDocs(query(collection(ali(), "gruplar"), where("uyeler", "array-contains", "ali"))));
  await assertSucceeds(getDocs(collection(ali(), "gruplar/g1/canli")));
  await assertSucceeds(setDoc(doc(ali(), "gruplar/g1/canli/ali"), ozet));
  await assertFails(setDoc(doc(ali(), "gruplar/g1/canli/ayse"), ozet));
  await assertFails(setDoc(doc(ali(), "gruplar/g1/canli/ali"), { ...ozet, name: "Ali Veli" }));
  await assertSucceeds(setDoc(doc(ali(), "gruplar/g1/canli/ali"), { ...ozet, son: 1765450000000 })); /* mola süresi için son durdurma anı */
  await assertSucceeds(setDoc(doc(ali(), "gruplar/g1/canli/ali"), { ...ozet, son: null }));
  await assertFails(setDoc(doc(ali(), "gruplar/g1/canli/ali"), { ...ozet, son: "dün" }));
  await assertFails(setDoc(doc(ali(), "gruplar/g1"), { ad: "x", uyeler: ["ali"] }));
  await assertFails(getDoc(doc(veli(), "gruplar/g1")));
  await assertFails(getDocs(collection(veli(), "gruplar/g1/canli")));
  await assertFails(setDoc(doc(veli(), "gruplar/g1/canli/veli"), ozet));
  await assertSucceeds(setDoc(doc(coach(), "gruplar/g2"), { ad: "Mezunlar", uyeler: ["veli"] }));
  await assertSucceeds(getDocs(collection(coach(), "gruplar/g1/canli")));
  await assertSucceeds(updateDoc(doc(ali(), "students/ali"), { takma: "Kartal" }));
});

test("mesajlaşma: öğrenci kendi sohbetini okur ve kendi adına yazar; başkasınınkini göremez, koç adına yazamaz", async () => {
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore();
    await setDoc(doc(db, "sohbetler/ali"), { sid: "ali", okunmadiOgr: 1 });
    await setDoc(doc(db, "sohbetler/ali/mesajlar/m1"), { kim: "koc", metin: "Merhaba Ali", at: "2026-11-06T10:00:00Z" });
    await setDoc(doc(db, "sohbetler/ayse/mesajlar/m2"), { kim: "koc", metin: "Merhaba Ayşe", at: "2026-11-06T10:00:00Z" });
  });
  await assertSucceeds(getDoc(doc(ali(), "sohbetler/ali/mesajlar/m1")));
  await assertFails(getDoc(doc(ali(), "sohbetler/ayse/mesajlar/m2")));
  await assertSucceeds(setDoc(doc(ali(), "sohbetler/ali/mesajlar/m3"), { kim: "ogr", metin: "Hocam bir sorum var", at: "2026-11-06T10:05:00Z" }));
  await assertFails(setDoc(doc(ali(), "sohbetler/ali/mesajlar/m4"), { kim: "koc", metin: "sahte", at: "x" }));
  await assertFails(setDoc(doc(ali(), "sohbetler/ali/mesajlar/m5"), { kim: "ogr", metin: "duyuru gibi", at: "x", duyuru: true }));
  await assertFails(setDoc(doc(ali(), "sohbetler/ayse/mesajlar/m6"), { kim: "ogr", metin: "x", at: "x" }));
  await assertFails(updateDoc(doc(ali(), "sohbetler/ali/mesajlar/m1"), { metin: "değişti" }));
  await assertSucceeds(setDoc(doc(ali(), "sohbetler/ali"), { sid: "ali", okunmadiOgr: 0 }, { merge: true }));
  await assertFails(setDoc(doc(ali(), "sohbetler/ayse"), { sid: "ayse" }, { merge: true }));
  await assertSucceeds(setDoc(doc(coach(), "sohbetler/ayse/mesajlar/m7"), { kim: "koc", metin: "Duyuru", at: "x", duyuru: true }));
  await assertSucceeds(setDoc(doc(ali(), "sohbetler/ali/mesajlar/m8"), { kim: "ogr", metin: "", at: "x", ses: "data:audio/webm;base64,AAAA", sesSn: 3 }));
  await assertFails(setDoc(doc(ali(), "sohbetler/ali/mesajlar/m9"), { kim: "ogr", metin: "", at: "x", ses: "x".repeat(950000) }));
  await assertFails(getDoc(doc(anon(), "sohbetler/ali/mesajlar/m1")));
});

test("Zek AI gerçek hataları: yalnız koç okur, kimse istemciden yazamaz", async () => {
  await env.withSecurityRulesDisabled(async ctx => { await setDoc(doc(ctx.firestore(), "aiHatalar/h1"), { neden: "anahtar-uyusmuyor", at: "2026-11-16T10:00:00Z" }); });
  await assertSucceeds(getDoc(doc(coach(), "aiHatalar/h1")));
  await assertFails(getDoc(doc(ali(), "aiHatalar/h1")));
  await assertFails(setDoc(doc(ali(), "aiHatalar/h2"), { neden: "x" }));
  await assertFails(setDoc(doc(coach(), "aiHatalar/h3"), { neden: "x" }));
  await env.withSecurityRulesDisabled(async ctx => { await setDoc(doc(ctx.firestore(), "aiDurum/hatalar"), { son: [{ durum: 529 }] }); });
  await assertSucceeds(getDoc(doc(coach(), "aiDurum/hatalar")));
  await assertFails(getDoc(doc(ali(), "aiDurum/hatalar")));
  await assertFails(setDoc(doc(coach(), "aiDurum/hatalar"), { son: [] }));
});

test("karne sonucu: öğrenci yalnız kendi sonucunu okur, kimse yazamaz (sunucu yazar)", async () => {
  await env.withSecurityRulesDisabled(async ctx => { const db = ctx.firestore();
    await setDoc(doc(db, "karneSonuc/ali"), { isId: "x1", durum: "hazir", out: { denemeler: [] } });
    await setDoc(doc(db, "karneSonuc/ayse"), { isId: "x2", durum: "hazir", out: { denemeler: [] } }); });
  await assertSucceeds(getDoc(doc(ali(), "karneSonuc/ali")));
  await assertFails(getDoc(doc(ali(), "karneSonuc/ayse")));
  await assertFails(setDoc(doc(ali(), "karneSonuc/ali"), { isId: "x1", durum: "hazir" }));
  await assertSucceeds(getDoc(doc(coach(), "karneSonuc/ayse")));
  await assertFails(getDoc(doc(anon(), "karneSonuc/ali")));
});

test("ZEK AI çözümü: öğrenci yalnız kendi çözümünü okur, kimse yazamaz; koç hepsini okur", async () => {
  await env.withSecurityRulesDisabled(async ctx => { const db = ctx.firestore();
    await setDoc(doc(db, "aiCozumler/c1"), { sid: "ali", cozum: { adimlar: [] }, takip: [] });
    await setDoc(doc(db, "aiCozumler/c2"), { sid: "ayse", cozum: { adimlar: [] }, takip: [] }); });
  await assertSucceeds(getDoc(doc(ali(), "aiCozumler/c1")));
  await assertFails(getDoc(doc(ali(), "aiCozumler/c2")));
  await assertFails(setDoc(doc(ali(), "aiCozumler/c1"), { sid: "ali", takip: [1] }));
  await assertFails(setDoc(doc(ali(), "aiCozumler/c3"), { sid: "ali" }));
  await assertSucceeds(getDoc(doc(coach(), "aiCozumler/c2")));
});

test("kamp: öğrenci kendi kamp kaydını okur/günceller, ödeme ve hak alanlarına dokunamaz", async () => {
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore();
    await setDoc(doc(db, "kamp/kemal"), { name: "Kemal", kullanici: "kemal", aiHak: 300, odeme: { tutar: 2490 }, kamp: { gun: 1 } });
    await setDoc(doc(db, "kamp/ali2"), { name: "Ali 2", kullanici: "ali2", aiHak: 300 });
  });
  const kemal = () => env.authenticatedContext("kemal", { email: "kemal@app.zekacademy.com" }).firestore();
  await assertSucceeds(getDoc(doc(kemal(), "kamp/kemal")));
  await assertFails(getDoc(doc(kemal(), "kamp/ali2")));
  await assertFails(getDocs(collection(kemal(), "kamp")));
  await assertSucceeds(updateDoc(doc(kemal(), "kamp/kemal"), { "kamp.gun": 2, "kamp.adim.1.0-0": 1 }));
  await assertFails(updateDoc(doc(kemal(), "kamp/kemal"), { aiHak: 900 }));
  await assertFails(updateDoc(doc(kemal(), "kamp/kemal"), { odeme: null }));
  await assertFails(updateDoc(doc(kemal(), "kamp/kemal"), { oda: "o9" }));
  /* damgadaki ad ve numara öğrencinin değiştiremeyeceği alanlar (föy/kitap sızdırılırsa kim olduğu belli olsun) */
  await assertFails(updateDoc(doc(kemal(), "kamp/kemal"), { name: "Başkası" }));
  await assertFails(updateDoc(doc(kemal(), "kamp/kemal"), { kitapNo: 1 }));
  await assertFails(updateDoc(doc(kemal(), "kamp/kemal"), { silindi: false }));
  await assertFails(setDoc(doc(kemal(), "kamp/yeni"), { name: "x" }));
  await assertFails(deleteDoc(doc(kemal(), "kamp/kemal")));
  /* koçluk öğrencisi kamp kayıtlarını göremez, koç hepsini görür */
  await assertFails(getDoc(doc(ali(), "kamp/kemal")));
  await assertSucceeds(getDoc(doc(ali(), "kamp/ali"))); /* kendi (olmayan) kaydına bakabilir: uygulama açılışta kontrol eder */
  await assertSucceeds(getDocs(collection(coach(), "kamp")));
  await assertSucceeds(updateDoc(doc(coach(), "kamp/kemal"), { aiHak: 320 }));
});

test("kamp programı: yalnız kamp öğrencisi okur, yalnız koç yazar", async () => {
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore();
    await setDoc(doc(db, "kamp/kemal"), { name: "Kemal", kullanici: "kemal" });
    await setDoc(doc(db, "kampProgram/mezun_acil"), { gunler: "[]" });
  });
  const kemal = () => env.authenticatedContext("kemal", { email: "kemal@app.zekacademy.com" }).firestore();
  await assertSucceeds(getDoc(doc(kemal(), "kampProgram/mezun_acil")));
  await assertFails(getDoc(doc(ali(), "kampProgram/mezun_acil")));
  await assertFails(getDoc(doc(anon(), "kampProgram/mezun_acil")));
  await assertFails(setDoc(doc(kemal(), "kampProgram/mezun_acil"), { gunler: "x" }));
  await assertSucceeds(setDoc(doc(coach(), "kampProgram/mezun_acil"), { gunler: "[]" }));
});

test("kamp odası: üye okur, kendi canlı özetini yazar; dışarıdan erişilemez", async () => {
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore();
    await setDoc(doc(db, "kampOdalar/o1"), { ad: "Oda 1", uyeler: ["kemal", "ayse"] });
    await setDoc(doc(db, "kampOdalar/o1/canli/ayse"), { takma: "Papatya", gun: "2026-12-12", bugunDk: 30 });
  });
  const kemal = () => env.authenticatedContext("kemal", { email: "kemal@app.zekacademy.com" }).firestore();
  const ozet = { takma: "Kartal", gun: "2026-12-12", bugunDk: 10, at: 1 };
  await assertSucceeds(getDoc(doc(kemal(), "kampOdalar/o1")));
  await assertSucceeds(getDocs(collection(kemal(), "kampOdalar/o1/canli")));
  await assertSucceeds(setDoc(doc(kemal(), "kampOdalar/o1/canli/kemal"), ozet));
  await assertFails(setDoc(doc(kemal(), "kampOdalar/o1/canli/ayse"), ozet));
  await assertFails(setDoc(doc(kemal(), "kampOdalar/o1/canli/kemal"), { ...ozet, name: "Kemal Gerçek" }));
  await assertFails(setDoc(doc(kemal(), "kampOdalar/o1"), { ad: "x", uyeler: ["kemal"] }));
  await assertFails(getDoc(doc(ali(), "kampOdalar/o1")));
  await assertFails(getDocs(collection(ali(), "kampOdalar/o1/canli")));
});

test("Yahya konuşmaları: öğrenci yalnız kendini okur, yazamaz; koç hepsini okur", async () => {
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore();
    await setDoc(doc(db, "destek/kemal"), { name: "Kemal", sonMesaj: "x", kocYeni: 1, ogrYeni: 2 });
    await setDoc(doc(db, "destekMesaj/kemal"), { m: [{ r: "u", t: "merhaba" }] });
  });
  const kemal = () => env.authenticatedContext("kemal", { email: "kemal@app.zekacademy.com" }).firestore();
  await assertSucceeds(getDoc(doc(kemal(), "destekMesaj/kemal")));
  await assertSucceeds(getDoc(doc(kemal(), "destek/kemal")));
  await assertFails(getDoc(doc(ali(), "destekMesaj/kemal")));
  await assertFails(getDoc(doc(ali(), "destek/kemal")));
  await assertFails(setDoc(doc(kemal(), "destekMesaj/kemal"), { m: [{ r: "k", t: "sahte koç" }] }));
  await assertFails(updateDoc(doc(kemal(), "destek/kemal"), { kocYeni: 0 }));
  await assertFails(updateDoc(doc(kemal(), "destek/kemal"), { ogrYeni: 5 }));
  await assertSucceeds(updateDoc(doc(kemal(), "destek/kemal"), { ogrYeni: 0 }));
  await assertSucceeds(getDocs(collection(coach(), "destek")));
  await assertSucceeds(getDoc(doc(coach(), "destekMesaj/kemal")));
  await assertSucceeds(updateDoc(doc(coach(), "destek/kemal"), { kocYeni: 0 }));
  await assertFails(setDoc(doc(coach(), "destekMesaj/kemal"), { m: [] }));
});

test("Yahya sesli mesajları: yalnız sahibi öğrenci ve koç okur, kimse yazamaz", async () => {
  await env.withSecurityRulesDisabled(async ctx => { await setDoc(doc(ctx.firestore(), "destekSes/s1"), { uid: "kemal", url: "data:audio/webm;base64,AAAA", sn: 3 }); });
  const kemal = () => env.authenticatedContext("kemal", { email: "kemal@app.zekacademy.com" }).firestore();
  await assertSucceeds(getDoc(doc(kemal(), "destekSes/s1")));
  await assertFails(getDoc(doc(ali(), "destekSes/s1")));
  await assertSucceeds(getDoc(doc(coach(), "destekSes/s1")));
  await assertFails(setDoc(doc(kemal(), "destekSes/s2"), { uid: "kemal", url: "x" }));
  await assertFails(setDoc(doc(coach(), "destekSes/s2"), { uid: "kemal", url: "x" }));
});

test("kampSiparis: yalnız koç okur, kimse istemciden yazamaz; öğrenci sipariş alanlarını değiştiremez", async () => {
  await env.withSecurityRulesDisabled(async ctx => { const f = ctx.firestore();
    await setDoc(doc(f, "kampSiparis/ZK1"), { ad: "Deniz Yıldız", sifre: "123456", durum: "hesap" });
    await setDoc(doc(f, "kamp/ali"), { name: "Ali", kullanici: "ali", kaynak: "odeme", siparis: "ZK1", ilkSifre: false, kamp: {} });
  });
  const K = coach(), A = ali(), N = anon();
  await assertSucceeds(getDoc(doc(K, "kampSiparis/ZK1")));
  await assertFails(getDoc(doc(A, "kampSiparis/ZK1")));
  await assertFails(getDoc(doc(N, "kampSiparis/ZK1")));
  await assertFails(setDoc(doc(N, "kampSiparis/ZK2"), { durum: "hesap" }));
  await assertFails(setDoc(doc(K, "kampSiparis/ZK2"), { durum: "hesap" }));
  await assertFails(updateDoc(doc(A, "kamp/ali"), { siparis: "ZK9" }));
  await assertFails(updateDoc(doc(A, "kamp/ali"), { hosgeldin: "x" }));
  await assertSucceeds(updateDoc(doc(K, "kamp/ali"), { hosgeldin: "2026-12-15" }));
  await assertFails(getDoc(doc(K, "odemeSinir/x")));
});

test("kronometre v2: öğrenci defterine oturum açar, kendi durdurma hücresini ve cevabı yazar; makbuzu yazamaz, oturum silemez", async () => {
  const b = "1766235600000";
  await assertSucceeds(updateDoc(doc(ali(), "students/ali"), { [`krono.${b}`]: { b: +b, cid: "A", t: 240 }, kronoKirli: true }));
  await assertSucceeds(updateDoc(doc(ali(), "students/ali"), { [`krono.${b}.bitis.A`]: +b + 60000, [`krono.${b}.cevap`]: { dk: 30, at: 1 } }));
  await assertFails(updateDoc(doc(ali(), "students/ali"), { [`kronoUyg.${b}`]: { p: { "2026-12-20": 999 } } }));
  await assertFails(updateDoc(doc(ali(), "students/ali"), { krono: {} }));
  await assertSucceeds(updateDoc(doc(ali(), "students/ali"), { gunluk: { "2026-12-20": 10 } })); /* defter dışı alanlar eskisi gibi */
  await env.withSecurityRulesDisabled(async ctx => { await updateDoc(doc(ctx.firestore(), "students/ali"), { [`kronoUyg.${b}`]: { p: {} } }); });
  await assertSucceeds(updateDoc(doc(ali(), "students/ali"), { [`krono.${b}.bitis.B`]: +b + 90000 })); /* makbuz varken de kendi hücresi yazılır */
  await assertSucceeds(updateDoc(doc(coach(), "students/ali"), { [`kronoUyg.${b}`]: { p: {} } }));
});
