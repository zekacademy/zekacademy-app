/* Kamp ödemesi (PayTR iFrame API) · 15 Aralık 2026
   Saf fonksiyonlar: test edilebilir, ağ ya da veri tabanı kullanmaz. Gizli anahtarlar burada durmaz;
   sunucu system/paytr belgesinden okur (GitHub sırrından yazılır, istemciler okuyamaz). */
import { createHmac, randomBytes, randomInt } from "node:crypto";
import { readFileSync } from "node:fs";

/* Fiyatın tek kaynağı: functions/fiyat.json (tools/fiyat-degistir.mjs ile değişir) */
export const FIYAT = JSON.parse(readFileSync(new URL("./fiyat.json", import.meta.url), "utf8"));

export const KAMP_URUN = "45 Günde TYT Kampı";
export const KAMP_TUTAR = Math.round(FIYAT.tutar * 100);   /* kuruş, KDV dahil */
export const PAYTR_TOKEN_URL = "https://www.paytr.com/odeme/api/get-token";
export const SITE = "https://kamp.zekacademy.com";
export const IZINLI_KOKEN = [SITE, "https://zekacademy-kamp.web.app", "https://zekacademy-kamp.firebaseapp.com", "http://localhost:8899"];

const b64hmac = (metin, anahtar) => createHmac("sha256", anahtar).update(metin).digest("base64");

/* Sepet: PayTR'nin istediği biçimde base64 JSON */
export const sepet = (tutar = KAMP_TUTAR) => Buffer.from(JSON.stringify([[KAMP_URUN, (tutar / 100).toFixed(2), 1]])).toString("base64");

/* get-token isteğinin gövdesi (paytr_token dahil). k: { merchant_id, merchant_key, merchant_salt } */
export function tokenIstegi(k, s){
  const f = {
    merchant_id: String(k.merchant_id), user_ip: s.ip, merchant_oid: s.oid, email: s.eposta,
    payment_amount: String(s.tutar), user_basket: sepet(s.tutar), no_installment: "1", max_installment: "0",
    currency: "TL", test_mode: s.test ? "1" : "0",
  };
  const hash = f.merchant_id + f.user_ip + f.merchant_oid + f.email + f.payment_amount + f.user_basket + f.no_installment + f.max_installment + f.currency + f.test_mode;
  return { ...f, paytr_token: b64hmac(hash + k.merchant_salt, k.merchant_key), debug_on: s.test ? "1" : "0",
    user_name: s.ad, user_address: "Türkiye", user_phone: s.tel, lang: "tr", timeout_limit: "30",
    merchant_ok_url: `${SITE}/hosgeldin.html?s=${s.oid}`, merchant_fail_url: `${SITE}/odeme-hata.html?s=${s.oid}` };
}

/* PayTR'nin bildirim (callback) imzasını doğrular */
export function bildirimGecerli(k, b){
  if (!b || !b.merchant_oid || !b.status || b.total_amount == null || !b.hash) return false;
  const beklenen = b64hmac(String(b.merchant_oid) + k.merchant_salt + String(b.status) + String(b.total_amount), k.merchant_key);
  const x = Buffer.from(beklenen), y = Buffer.from(String(b.hash));
  if (x.length !== y.length) return false;
  let fark = 0; for (let i = 0; i < x.length; i++) fark |= x[i] ^ y[i];
  return fark === 0;
}

/* İade isteği (PayTR iade API): tutar kuruş; return_amount "2490.00" biçiminde */
export const PAYTR_IADE_URL = "https://www.paytr.com/odeme/iade";
export function iadeIstegi(k, oid, tutar){
  const f = { merchant_id: String(k.merchant_id), merchant_oid: String(oid), return_amount: (tutar / 100).toFixed(2), reference_no: ("IADE" + oid).slice(0, 64) };
  return { ...f, paytr_token: b64hmac(f.merchant_id + f.merchant_oid + f.return_amount + k.merchant_salt, k.merchant_key) };
}

/* Sipariş numarası: yalnız harf ve rakam (PayTR kuralı), tahmin edilemez */
export const yeniSiparisNo = () => "ZK" + Date.now().toString(36).toUpperCase() + randomBytes(6).toString("hex").toUpperCase();
export const gizliAnahtar = () => randomBytes(18).toString("hex");
export const ilkSifre = () => String(randomInt(100000, 1000000));

const TR = { "ç": "c", "ğ": "g", "ı": "i", "İ": "i", "ö": "o", "ş": "s", "ü": "u", "Ç": "c", "Ğ": "g", "Ö": "o", "Ş": "s", "Ü": "u" };
/* "Deniz Yıldız" → "denizyildiz" (kullanıcı adı adayı; çakışırsa sona sayı eklenir) */
export function kullaniciAdayi(ad){
  const s = String(ad || "").replace(/[çğıİöşüÇĞÖŞÜ]/g, c => TR[c]).toLowerCase().replace(/[^a-z0-9]/g, "");
  return (s || "ogrenci").slice(0, 20);
}

/* Telefon: 05xx xxx xx xx biçimine indirger; geçersizse "" */
export function telefonDuzelt(t){
  let d = String(t || "").replace(/\D/g, "");
  if (d.startsWith("90") && d.length === 12) d = "0" + d.slice(2);
  if (d.length === 10 && d.startsWith("5")) d = "0" + d;
  return /^05\d{9}$/.test(d) ? d : "";
}
export const epostaDuzgun = e => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(e || "").trim()) && String(e).length <= 120;

/* Formun sunucu tarafı denetimi. Dönen: { hata } ya da { ad, tel, eposta, onay } */
export function formDenetle(b){
  const ad = String(b.ad || "").replace(/\s+/g, " ").trim().slice(0, 60);
  const tel = telefonDuzelt(b.tel), eposta = String(b.eposta || "").trim().toLowerCase();
  if (ad.split(" ").filter(Boolean).length < 2 || ad.length < 4) return { hata: "Adını ve soyadını yaz." };
  if (!tel) return { hata: "Telefon numaranı 05xx xxx xx xx biçiminde yaz." };
  if (!epostaDuzgun(eposta)) return { hata: "E-posta adresini kontrol et." };
  if (b.sozlesme !== true) return { hata: "Ön Bilgilendirme Formu ile Mesafeli Hizmet Sözleşmesi'ni onaylamalısın." };
  if (b.cayma !== true) return { hata: "Kampa hemen erişim verilmesi için onay kutusunu işaretlemelisin." };
  return { ad, tel, eposta, onay: { sozlesme: true, cayma: true, yas18alti: b.yas18alti === true } };
}

/* Koçun WhatsApp hoş geldin mesajı (panelden tek dokunuşla gönderilir) */
export function hosgeldinMetni(ad, kullanici, sifre){
  const ilk = String(ad || "").trim().split(" ")[0] || "";
  return `Merhaba ${ilk}, ben Zekeriya Hoca. 45 Günde TYT kampına hoş geldin! 🎯\n\nGiriş: app.zekacademy.com\nKullanıcı adın: ${kullanici}\nİlk şifren: ${sifre}\n\nÖnce uygulamayı telefonuna kur, sonra kendini tanıt. Hazır olduğunda "Kampa başla"ya bas. Gerisini birlikte götürüyoruz.`;
}

/* Giriş bilgisi e-postası */
export function girisEpostasi(ad, kullanici, sifre, bag = ""){
  const ilk = String(ad || "").trim().split(" ")[0] || "";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const konu = "45 Günde TYT Kampı: giriş bilgilerin";
  const text = `Merhaba ${ilk},\n\nKampa hoş geldin. Giriş bilgilerin:\n\nKullanıcı adı: ${kullanici}\nİlk şifre: ${sifre}\nGiriş: https://app.zekacademy.com\n\nUygulamayı telefonuna kur, ilk girişte kendi şifreni belirle ve kendini tanıt. Programın, kamp asistanın Yahya ve 13 hediye e-kitabın seni bekliyor. Hazır olduğunda "Kampa başla"ya bas; o gün kampın 1. günü olur.\n\nSatın alırken onayladığın metinler:\nÖn Bilgilendirme Formu: https://kamp.zekacademy.com/yasal/on-bilgilendirme.html\nMesafeli Hizmet Sözleşmesi: https://kamp.zekacademy.com/yasal/mesafeli-hizmet-sozlesmesi.html\nCayma ve İade Koşulları: https://kamp.zekacademy.com/yasal/cayma-ve-iade.html\n\nBu e-postayı kimseyle paylaşma.\n\nSorun olursa: zekeriyaurunlu98@gmail.com\nZekacademy${bag ? `\n\nŞifre yazmadan tek dokunuşla gir (7 gün geçerli, tek kullanımlık): ${bag}` : ""}`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#0F1A14;max-width:520px">
<p>Merhaba ${esc(ilk)},</p><p>Kampa hoş geldin. Giriş bilgilerin:</p>
<div style="background:#E2F5E8;border-radius:12px;padding:14px 16px;margin:12px 0"><div>Kullanıcı adı: <b>${esc(kullanici)}</b></div><div>İlk şifre: <b>${esc(sifre)}</b></div><div>Giriş: <a href="https://app.zekacademy.com">app.zekacademy.com</a></div></div>
<p>Uygulamayı telefonuna kur, ilk girişte kendi şifreni belirle ve kendini tanıt. Programın, kamp asistanın Yahya ve 13 hediye e-kitabın seni bekliyor. Hazır olduğunda <b>“Kampa başla”</b>ya bas; o gün kampın 1. günü olur.</p>
<p><a href="${esc(bag || "https://app.zekacademy.com")}" style="display:inline-block;background:#1E9E4A;color:#fff;text-decoration:none;font-weight:bold;padding:11px 22px;border-radius:999px">${bag ? "Tek dokunuşla kampa gir" : "Kampa gir"}</a></p>${bag ? `<p style="color:#5B6670;font-size:13px">Bu düğme seni şifre yazmadan içeri alır; 7 gün geçerli ve tek kullanımlıktır. Sonraki girişlerde kullanıcı adın ve şifrenle girersin.</p>` : ""}
<p style="color:#5B6670;font-size:13px">Satın alırken onayladığın metinler: <a href="https://kamp.zekacademy.com/yasal/on-bilgilendirme.html">Ön Bilgilendirme Formu</a> · <a href="https://kamp.zekacademy.com/yasal/mesafeli-hizmet-sozlesmesi.html">Mesafeli Hizmet Sözleşmesi</a> · <a href="https://kamp.zekacademy.com/yasal/cayma-ve-iade.html">Cayma ve İade Koşulları</a> · <a href="https://kamp.zekacademy.com/yasal/kvkk.html">KVKK Aydınlatma Metni</a></p>
<p style="color:#5B6670;font-size:13px">Bu e-postayı kimseyle paylaşma. Sorun olursa: zekeriyaurunlu98@gmail.com</p></div>`;
  return { konu, text, html };
}

/* Şifremi unuttum (16 Aralık 2026): koç onayladıktan sonra öğrenciye giden yeni şifre e-postası */
export function sifreEpostasi(ad, kullanici, sifre){
  const ilk = String(ad || "").trim().split(" ")[0] || "";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const konu = "Zekacademy: yeni şifren";
  const text = `Merhaba ${ilk},\n\nŞifreni sıfırladım. Yeni giriş bilgilerin:\n\nKullanıcı adı: ${kullanici}\nYeni şifre: ${sifre}\nGiriş: https://app.zekacademy.com\n\nGirince kendi şifreni belirlemen istenecek. Programın ve bütün bilgilerin olduğu gibi duruyor.\n\nBu şifreyi sen istemediysen bu e-postaya yanıt ver.\n\nZekeriya Hoca`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#0F1A14;max-width:520px">
<p>Merhaba ${esc(ilk)},</p><p>Şifreni sıfırladım. Yeni giriş bilgilerin:</p>
<div style="background:#E2F5E8;border-radius:12px;padding:14px 16px;margin:12px 0"><div>Kullanıcı adı: <b>${esc(kullanici)}</b></div><div>Yeni şifre: <b>${esc(sifre)}</b></div><div>Giriş: <a href="https://app.zekacademy.com">app.zekacademy.com</a></div></div>
<p>Girince kendi şifreni belirlemen istenecek. Programın ve bütün bilgilerin olduğu gibi duruyor.</p>
<p><a href="https://app.zekacademy.com" style="display:inline-block;background:#1E9E4A;color:#fff;text-decoration:none;font-weight:bold;padding:11px 22px;border-radius:999px">Giriş yap</a></p>
<p style="color:#5B6670;font-size:13px">Bu şifreyi sen istemediysen bu e-postaya yanıt ver. Bu e-postayı kimseyle paylaşma.</p><p>Zekeriya Hoca</p></div>`;
  return { konu, text, html };
}

/* Koçun gönderdiği tek dokunuşla giriş bağlantısı (20 Aralık 2026) */
export function bagEpostasi(ad, kullanici, bag){
  const ilk = String(ad || "").trim().split(" ")[0] || "";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const konu = "Kampa tek dokunuşla gir";
  const text = `Merhaba ${ilk},\n\nAşağıdaki bağlantıya dokununca şifre yazmadan kampa girersin (7 gün geçerli, tek kullanımlık):\n${bag}\n\nKullanıcı adın: ${kullanici}\n\nZekeriya Hoca`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#0F1A14;max-width:520px">
<p>Merhaba ${esc(ilk)},</p><p>Aşağıdaki düğmeye dokununca şifre yazmadan kampa girersin.</p>
<p><a href="${esc(bag)}" style="display:inline-block;background:#1E9E4A;color:#fff;text-decoration:none;font-weight:bold;padding:11px 22px;border-radius:999px">Tek dokunuşla kampa gir</a></p>
<p style="color:#5B6670;font-size:13px">Bağlantı 7 gün geçerli ve tek kullanımlıktır; kimseyle paylaşma. Kullanıcı adın: <b>${esc(kullanici)}</b></p><p>Zekeriya Hoca</p></div>`;
  return { konu, text, html };
}
