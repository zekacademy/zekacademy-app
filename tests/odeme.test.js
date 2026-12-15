import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { tokenIstegi, bildirimGecerli, sepet, kullaniciAdayi, telefonDuzelt, formDenetle, yeniSiparisNo, ilkSifre, KAMP_TUTAR, hosgeldinMetni } from "../functions/odeme.js";
const T = String(KAMP_TUTAR), TS = (KAMP_TUTAR / 100).toFixed(2);

const K = { merchant_id: "123456", merchant_key: "anahtarXYZ", merchant_salt: "tuzABC" };
const S = { ip: "85.1.2.3", oid: "ZKTEST1", eposta: "deniz@ornek.com", tutar: KAMP_TUTAR, test: true, ad: "Deniz Yıldız", tel: "05321234567" };

test("PayTR token: alan sırası ve HMAC-SHA256 base64 (belgedeki formül)", () => {
  const r = tokenIstegi(K, S);
  const hash = "123456" + "85.1.2.3" + "ZKTEST1" + "deniz@ornek.com" + T + sepet() + "1" + "0" + "TL" + "1";
  assert.equal(r.paytr_token, createHmac("sha256", "anahtarXYZ").update(hash + "tuzABC").digest("base64"));
  assert.equal(r.payment_amount, T); assert.equal(r.no_installment, "1"); assert.equal(r.test_mode, "1"); assert.equal(r.currency, "TL");
  assert.match(r.merchant_ok_url, /^https:\/\/kamp\.zekacademy\.com\/hosgeldin\.html\?s=ZKTEST1$/);
  assert.equal(tokenIstegi(K, { ...S, test: false }).test_mode, "0");
});
test("sepet: [[ad, '2490.00', 1]] base64", () => {
  assert.deepEqual(JSON.parse(Buffer.from(sepet(), "base64").toString()), [["45 Günde TYT Kampı", TS, 1]]);
});
test("bildirim imzası: doğruyu kabul eder, değiştirileni reddeder", () => {
  const b = { merchant_oid: "ZKTEST1", status: "success", total_amount: T };
  b.hash = createHmac("sha256", K.merchant_key).update("ZKTEST1" + K.merchant_salt + "success" + T).digest("base64");
  assert.equal(bildirimGecerli(K, b), true);
  assert.equal(bildirimGecerli(K, { ...b, total_amount: "100" }), false);
  assert.equal(bildirimGecerli(K, { ...b, status: "failed" }), false);
  assert.equal(bildirimGecerli({ ...K, merchant_key: "baska" }, b), false);
  assert.equal(bildirimGecerli(K, { ...b, hash: "" }), false);
});
test("sipariş no yalnız harf-rakam, şifre 6 hane", () => {
  for (let i = 0; i < 50; i++) { assert.match(yeniSiparisNo(), /^[A-Z0-9]{10,64}$/); assert.match(ilkSifre(), /^\d{6}$/); }
});
test("kullanıcı adı ve telefon", () => {
  assert.equal(kullaniciAdayi("Deniz Yıldız"), "denizyildiz");
  assert.equal(kullaniciAdayi("Şükrü Çağlar Öğüt"), "sukrucaglarogut");
  assert.equal(kullaniciAdayi("!!!"), "ogrenci");
  assert.equal(telefonDuzelt("0532 123 45 67"), "05321234567");
  assert.equal(telefonDuzelt("+90 532 123 45 67"), "05321234567");
  assert.equal(telefonDuzelt("5321234567"), "05321234567");
  assert.equal(telefonDuzelt("0212 123 45 67"), "");
});
test("form denetimi: iki onay zorunlu, 18 yaş kutusu isteğe bağlı", () => {
  const f = { ad: "Deniz Yıldız", tel: "05321234567", eposta: "Deniz@Ornek.com", sozlesme: true, cayma: true };
  assert.deepEqual(formDenetle(f).onay, { sozlesme: true, cayma: true, yas18alti: false });
  assert.equal(formDenetle(f).eposta, "deniz@ornek.com");
  assert.ok(formDenetle({ ...f, cayma: false }).hata);
  assert.ok(formDenetle({ ...f, sozlesme: "true" }).hata);
  assert.ok(formDenetle({ ...f, ad: "Deniz" }).hata);
  assert.ok(formDenetle({ ...f, eposta: "deniz@" }).hata);
});
test("hoş geldin metni ilk adla başlar", () => {
  assert.match(hosgeldinMetni("Deniz Yıldız", "denizyildiz", "123456"), /^Merhaba Deniz, ben Zekeriya Hoca/);
});
import { iadeIstegi } from "../functions/odeme.js";
test("PayTR iade: tutar 2490.00 biçiminde, imza merchant_id+oid+tutar+salt", () => {
  const r = iadeIstegi(K, "ZKTEST1", 249000);
  assert.equal(r.return_amount, "2490.00");
  assert.equal(r.paytr_token, createHmac("sha256", K.merchant_key).update("123456" + "ZKTEST1" + "2490.00" + K.merchant_salt).digest("base64"));
  assert.match(r.reference_no, /^[A-Z0-9]{1,64}$/);
});
