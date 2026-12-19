/* Kronometre v2 · "defter" (20 Aralık 2026). Bu dosyanın aynısı functions/krono.js olarak sunucuda çalışır (CI ikisinin aynı olduğunu denetler).

   Her çalışma oturumu öğrenci kaydında bir satırdır: krono.<başlangıç ms> = {
     b: başlangıç, cid, cihaz, t: tavan (dk, başlarken), g: görev kimliği, gd: görev günü, d: ders, km: kamp adımı,
     bitis: { <cihaz kimliği>: durdurma anı },   // her cihaz kendi hücresine yazar; geçerli olan EN ERKENİ
     cevap: { dk, at } }                           // tavanı aşan (unutulan) oturum için öğrencinin cevabı
   Sayılan aralık: [b, en erken bitiş] (tavanı aşmadıysa). Bitiş yok ve tavan dolduysa oturum "unutuldu": öğrenciye sorulur,
   cevap gelince [b, b + cevap] sayılır. Sonradan gelen gerçek (tavan içindeki) bitiş cevabı geçersiz kılar.
   Üst üste binen oturumların (iki cihaz) ortak dakikaları bir kez sayılır: aralıkların birleşimi alınır.

   Sunucu her kapanmış oturumu günlük süreye "makbuzla" işler: kronoUyg.<anahtar> = { p: {gün: dk}, g, gm } = "bu oturumdan şunu ekledim".
   Her çalışmada yeni hesap ile makbuz arasındaki FARK eklenir; iki kez çalışmak, sıra dışı çalışmak, geç gelen kayıt hiçbir şeyi bozmaz.
   gunluk (günün toplamı) ve görevin dk'sı eskisi gibi durur; elle girişler, koçun düzeltmeleri ve geçmiş günler olduğu gibi kalır. */
export const KRONO_TAVAN_DK = 240;
export const KRONO_SAKLA_GUN = 14; /* kapanmış oturum ve makbuzu bu kadar gün tutulur; sonra silinir (süre gunluk'ta kalır) */
const TR_MS = 3 * 3600e3, GUN_BAS_SAAT = 4, KAYMA = TR_MS - GUN_BAS_SAAT * 3600e3; /* gün 04.00'te başlar (Türkiye, UTC+3) */
const trGun = ms => new Date(ms + KAYMA).toISOString().slice(0, 10);
const gunSonu = ms => Math.floor((ms + KAYMA) / 864e5 + 1) * 864e5 - KAYMA;
const OTURUM_GUN = 120;
const sayi = v => typeof v === "number" && isFinite(v);
const anahtarMi = k => /^\d{13}$/.test(k);
const metin = (v, n) => typeof v === "string" && v ? v.slice(0, n) : null;
export const tavanGecerli = (v, vars = KRONO_TAVAN_DK) => { v = Number(v); return v >= 60 && v <= 720 ? v : vars; };

/* Ayar: settings/main.kronoMod = "kapali" (varsayılan) | "pilot" (kronoPilot listesindekiler) | "herkes" */
export function kronoAcikMi(ayar, uid){ const m = (ayar || {}).kronoMod || "kapali"; if(m === "herkes") return true; if(m === "pilot") return ((ayar || {}).kronoPilot || []).includes(uid); return false; }

/* Bir oturumun durumu: bitti (gerçek durdurma) | cevap (öğrenci süre yazdı) | unutuldu (tavan doldu, bitiş yok) | canli */
export function oturumDurum(k, o, simdi, tavanDk = KRONO_TAVAN_DK){
  const b = Number(k), t = tavanGecerli(o && o.t, tavanDk), lim = b + t * 60000;
  const bit = Object.values((o && o.bitis) || {}).filter(sayi), st = bit.length ? Math.max(b, Math.min(...bit)) : null;
  if(st !== null && st <= lim) return { tip: "bitti", b, s: st };
  const cv = o && o.cevap; if(cv && sayi(cv.dk)) return { tip: "cevap", b, s: b + Math.max(0, Math.min(t, Math.round(cv.dk))) * 60000 };
  if(st !== null || simdi >= lim) return { tip: "unutuldu", b, s: b };
  return { tip: "canli", b, s: Math.max(b, simdi) };
}

/* Her oturumun sayılan payı: { anahtar: {tip, b, s, p:{gün: dk}, seg:{gün: [başlangıç, bitiş]}, top, g, gd, d} }
   Oturumlar başlangıca göre sıralanır; bir oturumun daha önce başlamış oturumlarla çakışan kısmı sayılmaz (birleşim). */
export function kronoKatki(krono, simdi, tavanDk = KRONO_TAVAN_DK){
  const L = Object.entries(krono || {}).filter(([k, o]) => anahtarMi(k) && o && typeof o === "object")
    .map(([k, o]) => ({ k, o, ...oturumDurum(k, o, simdi, tavanDk) })).sort((a, b) => a.b - b.b || (a.k < b.k ? -1 : 1));
  let ortu = -Infinity; const out = {};
  for(const x of L){ const p = {}, seg = {}; let top = 0;
    if(x.tip !== "unutuldu"){ let t = Math.max(x.b, ortu);
      while(t < x.s){ const e = Math.min(x.s, gunSonu(t)), d = trGun(t), m = Math.round((e - t) / 60000); if(m > 0){ p[d] = (p[d] || 0) + m; if(!seg[d]) seg[d] = [t, e]; else seg[d][1] = e; top += m; } t = e; }
      ortu = Math.max(ortu, x.s); }
    out[x.k] = { tip: x.tip, b: x.b, s: x.s, p, seg, top, g: metin(x.o.g, 60), gd: metin(x.o.gd, 10), d: metin(x.o.d, 12) };
  }
  return out;
}

/* Sunucunun henüz işlemediği (ya da sürmekte olan) süre: telefonda gösterim için. Saklama süresini aşan oturum sayılmaz (sunucu da saymaz). */
export function kronoBekleyen(x, simdi, tavanDk = KRONO_TAVAN_DK){
  const K = (x && x.krono) || {}, U = (x && x.kronoUyg) || {}, out = { gun: {}, gorev: {}, canliGun: {}, canliGorev: {} };
  if(!Object.keys(K).length) return out;
  const sinir = simdi - KRONO_SAKLA_GUN * 864e5, KT = kronoKatki(K, simdi, tavanDk);
  Object.entries(KT).forEach(([k, z]) => { if(z.b < sinir) return;
    if(z.tip === "canli"){ Object.entries(z.p).forEach(([d, m]) => { out.canliGun[d] = (out.canliGun[d] || 0) + m; }); if(z.g) out.canliGorev[z.g] = (out.canliGorev[z.g] || 0) + z.top; return; }
    const e = U[k] || {}, ep = e.p || {};
    new Set([...Object.keys(z.p), ...Object.keys(ep)]).forEach(d => { const f = (z.p[d] || 0) - (Number(ep[d]) || 0); if(f) out.gun[d] = (out.gun[d] || 0) + f; });
    if(z.g){ const f = z.top - (e.g === z.g ? Number(e.gm) || 0 : 0); if(f) out.gorev[z.g] = (out.gorev[z.g] || 0) + f; } });
  return out;
}
/* Açık (çalışan) oturumlar, başlangıca göre; ilki ekrandaki sayaçtır */
export function kronoAciklar(x, simdi, tavanDk = KRONO_TAVAN_DK){
  const sinir = simdi - KRONO_SAKLA_GUN * 864e5;
  return Object.entries((x && x.krono) || {}).filter(([k, o]) => anahtarMi(k) && o && typeof o === "object" && Number(k) >= sinir && oturumDurum(k, o, simdi, tavanDk).tip === "canli")
    .sort((a, b) => Number(a[0]) - Number(b[0])); }
/* Tavanı aşmış, cevabı bekleyen oturumlar */
export function kronoUnutulanlar(x, simdi, tavanDk = KRONO_TAVAN_DK){
  const sinir = simdi - KRONO_SAKLA_GUN * 864e5;
  return Object.entries((x && x.krono) || {}).filter(([k, o]) => anahtarMi(k) && o && typeof o === "object" && Number(k) >= sinir && oturumDurum(k, o, simdi, tavanDk).tip === "unutuldu")
    .map(([k, o]) => ({ k, b: Number(k), gun: trGun(Number(k)), g: metin(o.g, 60), gd: metin(o.gd, 10), t: tavanGecerli(o.t, tavanDk) })).sort((a, b) => a.b - b.b); }
/* Eski sürümlerin ve koç ekranının okuduğu "timer" alanı: açık oturumun aynası */
export function kronoTimer(k, o){ if(!o) return null; const T = { start: Number(k) };
  if(metin(o.cihaz, 8)) T.cihaz = o.cihaz; if(metin(o.cid, 40)) T.cid = o.cid; if(metin(o.d, 12)) T.ders = o.d;
  if(metin(o.g, 60)) T.task = { id: o.g, ...(metin(o.gd, 10) ? { date: o.gd } : {}) };
  if(o.km && typeof o.km === "object") T.km = o.km; return T; }
const sirali = v => v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, k) => { a[k] = sirali(v[k]); return a; }, {}) : Array.isArray(v) ? v.map(sirali) : v;
export const esitDeger = (a, b) => JSON.stringify(sirali(a === undefined ? null : a)) === JSON.stringify(sirali(b === undefined ? null : b));

/* SUNUCU: kaydı defterden yeniden hesaplar. x: kaydın şimdiki hâli (işlem içinde okunmuş), once: tetikleyen yazmadan önceki hâli,
   H: { inc(n), sil(), simdi }, opt: { tavanDk, cevir } (cevir: eski sürümün bıraktığı timer/sayacBekleyen/sayacBekci kayıtlarını deftere çevir).
   Döner: { "alan.yolu": değer } ya da yapılacak bir şey yoksa null. Aynı kayıtla iki kez çalışırsa ikincisi null döner. */
export function kronoIsle(x, once, H, opt = {}){
  x = x || {}; const simdi = H.simdi, tv = tavanGecerli(opt.tavanDk), sinir = simdi - KRONO_SAKLA_GUN * 864e5, u = {};
  const K = JSON.parse(JSON.stringify(x.krono || {})), yeni = new Set(), yaprak = {}, isl = x.sayacIslenen || {}, bek = x.sayacBekleyen || {};
  const olustur = (k, alan) => { if(K[k] || !anahtarMi(k) || Number(k) < sinir || isl[k]) return false;
    const o = { b: Number(k), t: tv }; Object.entries(alan).forEach(([a, v]) => { if(v !== null && v !== undefined && v !== "") o[a] = v; }); K[k] = o; yeni.add(k); return true; };
  const bitisYaz = (k, kim, t) => { if(!K[k] || !sayi(t) || Number(k) < sinir) return; if(sayi((K[k].bitis || {})[kim])) return; K[k].bitis = { ...(K[k].bitis || {}), [kim]: Math.round(t) }; if(!yeni.has(k)) yaprak[`krono.${k}.bitis.${kim}`] = Math.round(t); };
  if(opt.cevir){
    /* eski sürüm durdurdu: bekleyen kayıt → oturumun bitişi */
    Object.entries(bek).forEach(([k, r]) => { u[`sayacBekleyen.${k}`] = H.sil(); if(isl[k] || !anahtarMi(k)) return; r = r || {}; const gv = r.gorev || {};
      olustur(k, { g: metin(gv.id, 60), gd: metin(gv.date, 10), d: metin(r.ders, 12) }); bitisYaz(k, "eski", sayi(r.at) ? r.at : simdi); });
    /* eski sürüm tavanda kapattı (unutuldu) → bitişsiz oturum; öğrenciye sorulur */
    Object.entries(x.sayacBekci || {}).forEach(([k, b]) => { u[`sayacBekci.${k}`] = H.sil(); b = b || {}; olustur(k, { g: metin(b.g, 60), gd: metin(b.gd, 10) }); });
    const oT = once && once.timer, yT = x.timer;
    /* eski sürüm çalışan sayacın üstüne yenisini başlattı: ezilen oturum yenisinin başladığı anda biter */
    if(oT && sayi(oT.start) && yT && sayi(yT.start) && yT.start !== oT.start){ const k = String(oT.start);
      if(!K[k] && !bek[k]){ const tk = oT.task || {}; if(olustur(k, { cid: metin(oT.cid, 40), cihaz: metin(oT.cihaz, 8), g: metin(tk.id, 60), gd: metin(tk.date, 10), d: metin(oT.ders, 12) })) bitisYaz(k, "ezildi", Math.min(yT.start, simdi)); } }
    /* eski sürüm başlattı: timer → oturum */
    if(yT && sayi(yT.start)){ const k = String(yT.start); if(!bek[k]){ const tk = yT.task || {};
      olustur(k, { cid: metin(yT.cid, 40), cihaz: metin(yT.cihaz, 8), g: metin(tk.id, 60), gd: metin(tk.date, 10), d: metin(yT.ders, 12), km: yT.km && typeof yT.km === "object" ? yT.km : null }); } }
    Object.entries(isl).forEach(([k, at]) => { if(!(Number(at) > sinir)) u[`sayacIslenen.${k}`] = H.sil(); });
  }
  yeni.forEach(k => { u[`krono.${k}`] = K[k]; }); Object.assign(u, yaprak);

  /* defterden hesap, makbuzla fark */
  const KT = kronoKatki(K, simdi, tv), U = x.kronoUyg || {}, O = x.oturum || {}, gunF = {}, gorevIstek = {}, uYeni = {};
  Object.entries(KT).forEach(([k, z]) => {
    if(z.b < sinir){ if(!yeni.has(k)) u[`krono.${k}`] = H.sil(); if(U[k]) u[`kronoUyg.${k}`] = H.sil(); return; } /* saklama süresi doldu: süre gunluk'ta kalır */
    if(z.tip === "canli") return;
    const e = U[k] || { p: {}, g: null, gm: 0 }, ep = e.p || {};
    new Set([...Object.keys(z.p), ...Object.keys(ep)]).forEach(d => { const f = (z.p[d] || 0) - (Number(ep[d]) || 0); if(f) gunF[d] = (gunF[d] || 0) + f;
      const eskiO = (O[d] || {})[k];
      if(z.p[d] > 0){ const ob = z.tip === "cevap" ? { m: z.p[d], d: z.d, g: z.g, saatsiz: true } : { b: z.seg[d][0], s: z.seg[d][0] + z.p[d] * 60000, d: z.d, g: z.g };
        if(!esitDeger(eskiO, ob)) u[`oturum.${d}.${k}`] = ob; }
      else if(eskiO !== undefined && ep[d] !== undefined) u[`oturum.${d}.${k}`] = H.sil(); });
    if(z.g) gorevIstek[z.g] = true; if(e.g) gorevIstek[e.g] = true;
    uYeni[k] = { z, e };
  });
  /* görev süresi: görev programda bulunursa eklenir; bulunamazsa makbuza 0 yazılır (sonra bulunursa eklenir) */
  const bulunan = new Set(); Object.values(x.weeks || {}).forEach(W => Object.values(W || {}).forEach(L => { if(Array.isArray(L)) L.forEach(t => { if(t && gorevIstek[t.id]) bulunan.add(t.id); }); }));
  const gorevF = {};
  Object.entries(uYeni).forEach(([k, { z, e }]) => {
    const gm = z.g && bulunan.has(z.g) ? z.top : 0, yeniU = { p: z.p, g: z.g, gm };
    if(z.g && gm) gorevF[z.g] = (gorevF[z.g] || 0) + gm; if(e.g && Number(e.gm) && bulunan.has(e.g)) gorevF[e.g] = (gorevF[e.g] || 0) - Number(e.gm);
    if(!esitDeger(U[k], yeniU)) u[`kronoUyg.${k}`] = yeniU; });
  Object.entries(gunF).forEach(([d, f]) => { if(f) u[`gunluk.${d}`] = H.inc(f); });
  if(Object.values(gorevF).some(Boolean)) Object.entries(x.weeks || {}).forEach(([w, W]) => Object.entries(W || {}).forEach(([i, L]) => {
    if(!Array.isArray(L) || !L.some(t => t && gorevF[t.id])) return;
    u[`weeks.${w}.${i}`] = L.map(t => t && gorevF[t.id] ? { ...t, dk: Math.max(0, (Number(t.dk) || 0) + gorevF[t.id]) } : t); }));
  /* makbuzu kalıp oturumu silinmiş satır: saklama süresi dolunca temizlenir (süre geri alınmaz) */
  Object.keys(U).forEach(k => { if(!KT[k] && !(Number(k) >= sinir)) u[`kronoUyg.${k}`] = H.sil(); });
  /* ayna: eski sürümler ve koç ekranı için açık oturum */
  const acik = Object.entries(KT).filter(([, z]) => z.tip === "canli" && z.b >= sinir).sort((a, b) => a[1].b - b[1].b)[0];
  const T = acik ? kronoTimer(acik[0], K[acik[0]]) : null;
  if(!esitDeger(x.timer, T)) u.timer = T;
  if(x.kronoKirli !== undefined) u.kronoKirli = H.sil();
  if(!Object.keys(u).length) return null;
  const osinir = trGun(simdi - OTURUM_GUN * 864e5); Object.keys(O).forEach(d => { if(d < osinir) u[`oturum.${d}`] = H.sil(); });
  return u;
}
