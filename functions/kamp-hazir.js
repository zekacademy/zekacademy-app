/* Kamp: ödeme yapıp 4. güne kadar kampa başlamayan öğrenciye "Hazır mısın?" (koçun isteği, 20 Aralık 2026).
   1. gün = hesabın açıldığı gün (ödeme). 4. günün akşamı (kampUyum, 20.00) bir kez gönderilir.
   Uygulamaya girmiş ve bildirim izni olan öğrenciye bildirim; hiç girmemiş ya da izni olmayana e-posta. Koça liste gider. */
const trGunMs = ms => new Date(ms + 3600e3 * (3 - 4)).toISOString().slice(0, 10); /* uygulama günü 04.00'te değişir (TR, UTC+3) */
const trTarih = v => { const t = typeof v === "number" ? v : Date.parse(v || ""); return isNaN(t) ? "" : trGunMs(t); };
const gunFark = (a, b) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);
export const HAZIR_GUN = 4;

/* Döner: null (gönderme) ya da { tur: "giris" | "kitap" | "basla", n: kaçıncı gün } */
export function kampHazirKarar(x, bugun){
  x = x || {}; const K = x.kamp || {}, U = x.kampUyari || {};
  if (x.aktif === false || x.silindi || x.iade || x.testOdeme) return null;
  if (K.bas || (K.temel && K.temel.bas)) return null; /* kampa ya da Temel Atma'ya başlamış */
  if (U.hazir) return null; /* bir kez */
  const acilis = trTarih(x.at); if (!acilis) return null;
  const n = gunFark(acilis, bugun) + 1; if (n < HAZIR_GUN) return null;
  const girdi = x.ilkGiris || x.sonGiris || x.lastSeen;
  return { tur: !girdi ? "giris" : K.kitapBekle ? "kitap" : "basla", n };
}

/* Bildirim metni (Zekeriya Hoca'nın ağzından, uygulama simgesiyle) */
export function hazirBildirim(k){
  if (k.tur === "kitap") return "Hazır mısın? Kitapların geldiyse uygulamayı aç, kampın 1. gününü birlikte başlatalım.";
  return "Hazır mısın? Kampın seni bekliyor. Uygulamayı aç, “Kampa başla”ya bas; 1. günü birlikte başlatalım.";
}

/* E-posta: uygulamaya hiç girmemiş (ya da bildirim izni olmayan) öğrenciye. Şifre yazılmaz (giriş e-postasındadır). */
export function hazirEposta(ad, kullanici, k, bag = ""){
  const ilk = String(ad || "").trim().split(" ")[0] || "";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const giris = k.tur === "giris";
  const konu = "Hazır mısın? Kampın seni bekliyor";
  const ana = giris
    ? "Kampa kaydolalı birkaç gün oldu ama uygulamaya henüz giriş yapmadın. Programın, kamp asistanın Yahya ve e-kitapların seni bekliyor."
    : k.tur === "kitap" ? "Kitapların geldiyse artık hazırsın. Programın, kamp asistanın Yahya ve e-kitapların seni bekliyor."
    : "Kampa kaydolalı birkaç gün oldu ama henüz başlamadın. Programın, kamp asistanın Yahya ve e-kitapların seni bekliyor.";
  const adim = giris ? (bag ? `Aşağıdaki bağlantıyla şifre yazmadan gir, sonra “Kampa başla”ya bas. O gün kampın 1. günü olur.` : `Uygulamaya gir (kullanıcı adın: ${kullanici}; şifren giriş e-postasında), sonra “Kampa başla”ya bas. O gün kampın 1. günü olur.`)
    : "Uygulamayı aç ve “Kampa başla”ya bas. O gün kampın 1. günü olur.";
  const text = `Merhaba ${ilk},\n\n${ana}\n\n${adim}\n\nGiriş: ${bag ? bag + " (şifre yazmadan, 7 gün geçerli, tek kullanımlık)" : "https://app.zekacademy.com"}\n\nŞifreni bulamazsan bu e-postaya yanıt ver, hemen yardımcı olayım.\n\nZekeriya Hoca`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#0F1A14;max-width:520px">
<p>Merhaba ${esc(ilk)},</p><p>${esc(ana)}</p>
<p>${giris ? (bag ? `Aşağıdaki düğmeyle şifre yazmadan gir, sonra <b>“Kampa başla”</b>ya bas.` : `Uygulamaya gir (kullanıcı adın: <b>${esc(kullanici)}</b>; şifren giriş e-postasında), sonra <b>“Kampa başla”</b>ya bas.`) : `Uygulamayı aç ve <b>“Kampa başla”</b>ya bas.`} O gün kampın 1. günü olur.</p>
<p><a href="${esc(bag || "https://app.zekacademy.com")}" style="display:inline-block;background:#1E9E4A;color:#fff;text-decoration:none;font-weight:bold;padding:11px 22px;border-radius:999px">Kampa gir</a></p>
<p style="color:#5B6670;font-size:13px">Şifreni bulamazsan bu e-postaya yanıt ver, hemen yardımcı olayım.</p><p>Zekeriya Hoca</p></div>`;
  return { konu, text, html };
}
