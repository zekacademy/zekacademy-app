/* Kronometre kayıtlarını TAM BİR KEZ işler (1 Aralık 2026).
   Bu dosyanın aynısı functions/sayac.js olarak sunucuda çalışır (CI ikisinin aynı olduğunu denetler); demo modu da bunu kullanır.

   Telefon kronometreyi durdurunca süreyi kendisi eklemez; öğrenci kaydına bir "bekleyen kayıt" bırakır:
     sayacBekleyen[<sayacın başlangıç ms>] = { parca: {"2026-12-01": 40, ...}, gorev: {date, id} | null, at }
   Sunucu her kaydı bir kez işler: günün süresine ekler, görevin süresine ekler, sayaç hâlâ o sayaçsa kapatır,
   anahtarı sayacIslenen'e taşır. Aynı sayacı iki cihaz/iki sekme kapatsa da anahtar aynı olduğundan süre bir kez eklenir.
   Ayrıca eski bir kopyadan "Başla"ya basılıp çalışan başka bir sayacın üstüne yazılırsa, ezilen sayacın süresi kurtarılır.

   x: kaydın şimdiki hâli, once: yazmadan önceki hâli (yoksa null), H: { inc(n), sil(), simdi }
   Döner: { "alan.yolu": değer, ... } güncellemesi ya da yapılacak bir şey yoksa null. */
export const SAYAC_TAVAN_DK = 240;
export const SAYAC_ISLENEN_GUN = 14;
const TR_MS = 3 * 3600e3; /* Türkiye: UTC+3, yaz saati yok */
/* Gün 04.00'te başlar (koçun kararı, 11 Aralık 2026): gece 00.00–03.59 arası bir önceki güne sayılır; gece çalışması iki güne bölünmez. */
export const GUN_BAS_SAAT = 4;
const KAYMA = TR_MS - GUN_BAS_SAAT * 3600e3;
export const trGun = ms => new Date(ms + KAYMA).toISOString().slice(0, 10);
/* ms anının içinde bulunduğu günün bittiği an (bir sonraki 04.00) */
export const gunSonu = ms => Math.floor((ms + KAYMA) / 864e5 + 1) * 864e5 - KAYMA;
/* Bir günün (YYYY-AA-GG) başladığı an: o tarihin 04.00'ü (Türkiye) */
export const gunBasi = d => Date.parse(d + "T00:00:00Z") - KAYMA;
export const OTURUM_GUN = 120; /* saat kadranı için oturumlar bu kadar gün saklanır */
export function sayacParca(bas, son, tavanDk = SAYAC_TAVAN_DK){ const out = {}; if(!(typeof bas === "number" && isFinite(bas))) return out;
  son = Math.min(son, bas + tavanDk * 60000); let t = bas;
  while(t < son){ const k = Math.min(son, gunSonu(t)), d = trGun(t); out[d] = (out[d] || 0) + (k - t) / 60000; t = k; }
  Object.keys(out).forEach(d => { out[d] = Math.round(out[d]); if(out[d] <= 0) delete out[d]; });
  return out; }
const gunGecerli = d => /^\d{4}-\d{2}-\d{2}$/.test(d);
export function sayacIsle(x, once, H){
  x = x || {}; const bek = x.sayacBekleyen || {}, isl = x.sayacIslenen || {}, bekci = x.sayacBekci || {}, u = {}, yeni = {}, gunluk = {}, gorevEk = {}; let deg = false;
  /* Oturum (11 Aralık 2026, saat kadranı): her gün parçası için başlangıç/bitiş anı, ders ve görev; oturum.<gün>.<sayacın başlangıcı> */
  const oturumYaz = (key, rec, d, m) => { const b0 = Number(key); if(!isFinite(b0) || !(b0 > 0)) return; const b = Math.max(b0, gunBasi(d)), g = rec && rec.gorev;
    u[`oturum.${d}.${key}`] = { b, s: b + m * 60000, d: (rec && typeof rec.ders === "string" && rec.ders.slice(0, 12)) || null, g: (g && g.id) || null }; };
  const isle = (key, rec) => { if(isl[key] || yeni[key]) return; yeni[key] = true; let top = 0;
    Object.entries((rec && rec.parca) || {}).forEach(([d, m]) => { m = Math.round(Number(m)); if(gunGecerli(d) && m > 0 && m <= 24 * 60){ gunluk[d] = (gunluk[d] || 0) + m; top += m; oturumYaz(key, rec, d, m); } });
    const g = rec && rec.gorev; if(g && g.id && top > 0) gorevEk[g.id] = (gorevEk[g.id] || 0) + top; };
  /* Kayıt yalnız o sayaç sunucuda hâlâ açıksa (ya da kayıt yazılmadan hemen önce açıktıysa) süreye eklenir.
     Sayaç başka bir yolla zaten kapatılmışsa (ör. uygulamanın eski sürümü süreyi kendisi ekleyip kapattıysa) ikinci kez eklenmez (4 Aralık). */
  /* sayacBekci: süresi yazılmadan kapatılmış (unutulmuş) sayaç. İnternetsiz telefondan gerçek kapanış kaydı sonradan gelirse yine işlenir (19 Aralık 2026) */
  const acik = k => (x.timer && String(x.timer.start) === k) || (once && once.timer && String(once.timer.start) === k) || !!bekci[k];
  Object.keys(bek).forEach(key => { if(acik(key)) isle(key, bek[key]); else if(!isl[key]) yeni[key] = true; u[`sayacBekleyen.${key}`] = H.sil(); if(bekci[key]) u[`sayacBekci.${key}`] = H.sil(); deg = true; });
  /* Ezilen sayaç: önceki hâlde çalışan sayaç, yeni bir sayaçla değiştirilmiş ve kapanış kaydı yok */
  const oT = once && once.timer, yT = x.timer;
  if(oT && typeof oT.start === "number" && yT && typeof yT.start === "number" && yT.start !== oT.start){ const key = String(oT.start);
    if(!isl[key] && !bek[key]) isle(key, { parca: sayacParca(oT.start, Math.min(yT.start, H.simdi)), gorev: oT.task || null, ders: oT.ders || null }); }
  if(yT && (bek[String(yT.start)] || isl[String(yT.start)])){ u.timer = null; deg = true; }
  Object.entries(gunluk).forEach(([d, m]) => { u[`gunluk.${d}`] = H.inc(m); deg = true; });
  if(Object.keys(gorevEk).length){ Object.entries(x.weeks || {}).forEach(([w, W]) => Object.entries(W || {}).forEach(([i, L]) => {
    if(!Array.isArray(L) || !L.some(t => t && gorevEk[t.id])) return;
    u[`weeks.${w}.${i}`] = L.map(t => t && gorevEk[t.id] ? { ...t, dk: (Number(t.dk) || 0) + gorevEk[t.id] } : t); deg = true; })); }
  const yas = H.simdi - SAYAC_ISLENEN_GUN * 864e5;
  Object.keys(yeni).forEach(k => { u[`sayacIslenen.${k}`] = H.simdi; deg = true; });
  Object.entries(isl).forEach(([k, at]) => { if(!(Number(at) > yas)){ u[`sayacIslenen.${k}`] = H.sil(); deg = true; } });
  Object.entries(bekci).forEach(([k, b]) => { if(!bek[k] && !(Number(b && b.at) > yas)){ u[`sayacBekci.${k}`] = H.sil(); deg = true; } });
  /* eski oturum günleri (yalnız başka bir şey yazılırken) temizlenir */
  if(deg){ const sinir = trGun(H.simdi - OTURUM_GUN * 864e5); Object.keys(x.oturum || {}).forEach(d => { if(d < sinir) u[`oturum.${d}`] = H.sil(); }); }
  return deg ? u : null; }
/* Telefonda gösterim: sunucu henüz işlemediyse bekleyen kayıtların süresi de sayılsın (rakam düşmesin) */
export function bekleyenler(x){ const bek = (x && x.sayacBekleyen) || {}, isl = (x && x.sayacIslenen) || {}; return Object.entries(bek).filter(([k]) => !isl[k]).map(([, r]) => r || {}); }
export const bekleyenGunDk = (x, d) => bekleyenler(x).reduce((a, r) => a + (Number((r.parca || {})[d]) || 0), 0);
export const bekleyenGorevDk = (x, id) => bekleyenler(x).reduce((a, r) => a + (r.gorev && r.gorev.id === id ? Object.values(r.parca || {}).reduce((b, m) => b + (Number(m) || 0), 0) : 0), 0);
