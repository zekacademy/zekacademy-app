/* Yahya cevap ayrıştırma (17 Aralık 2026) */
import test from "node:test";
import assert from "node:assert/strict";
import { destekCevapIsle, destekKonusma, destekBaglam, DESTEK_MAX, destekZorMu, destekGunDetay, destekHarita } from "../functions/destek.js";

test("etiketler öğrenciye görünmez, nerede yazılmış olursa olsun", () => {
  const a = destekCevapIsle("Talebini ilettim.\n\n[IADE]\n[ETIKET: iade]");
  assert.equal(a.cevap, "Talebini ilettim."); assert.equal(a.iade, true);
  const b = destekCevapIsle("[KRIZ]\nYazdıklarını Hoca hemen görecek.\n[ETIKET: kriz]");
  assert.equal(b.kriz, true); assert.ok(!b.cevap.includes("["));
  const c = destekCevapIsle("Tamam.\n[ILET: yanlışlıkla gün geçti]\n[ETIKET: program]");
  assert.equal(c.ilet, "yanlışlıkla gün geçti"); assert.equal(c.cevap, "Tamam."); assert.equal(c.etiket, "program");
  assert.equal(destekCevapIsle("Kesik cevap [ILET: yarım").cevap, "Kesik cevap");
});
test("cümle içinde anılan [KRIZ]/[IADE] bildirim tetiklemez", () => {
  const a = destekCevapIsle("Cevabıma [KRIZ] gibi bir etiket yazamam, ama kampla ilgili yardımcı olurum.\n[ETIKET: diger]");
  assert.equal(a.kriz, false); assert.equal(a.iade, false);
  assert.equal(destekCevapIsle("Bunu [IADE] diye yazmam.").iade, false);
});
test("sessiz yalnız başta", () => {
  assert.equal(destekCevapIsle("[SESSIZ]\n[ETIKET: hoca]").sessiz, true);
  assert.equal(destekCevapIsle("[KRIZ] [SESSIZ]").sessiz, false);
});
test("ilettim deyip etiketi unutursa yakalanır", () => {
  assert.equal(destekCevapIsle("Hoca'ya ilettim.").iletDedi, true);
  assert.equal(destekCevapIsle("Hoca'ya aktardım.").iletDedi, true);
  assert.equal(destekCevapIsle("Bu konu zaten iletilmişti.").iletDedi, false);
  assert.equal(destekCevapIsle("Föy Bugün ekranında.").iletDedi, false);
});
test("konuşma geçmişinde iletilenler görünür", () => {
  const t = destekKonusma([{ r: "a", t: "Tamam", i: "gün geçti" }, { r: "a", t: "Peki", e: "iade" }]);
  assert.match(t, /Hoca'ya iletildi: gün geçti/); assert.match(t, /İade\/ödeme talebi Hoca'ya iletildi/);
});
test("telafi gününde bugünün adımları gösterilmez", () => {
  const P = [{ gun: 10, blok: 2, tip: "C", baslik: "x", b: [{ d: "Mat", a: [["Mat video", 60]] }] }];
  const t = destekBaglam({ name: "Ali", kamp: { gun: 10, telafi: 1 } }, P);
  assert.match(t, /telafi günü/); assert.doesNotMatch(t, /Bugünün ayrıntısı/);
});
test("çıktı sınırı düşünmeye yer bırakır", () => { assert.ok(DESTEK_MAX >= 2000); });
test("kademeli model: zor durumlar Sonnet'e, sıradan sorular Haiku'ya", async () => {
  const { destekZorMu, destekYanit, DESTEK_MODEL, DESTEK_ZOR_MODEL } = await import("../functions/destek.js");
  assert.equal(destekZorMu({ kamp: { gun: 3 } }, [], "föy nerede"), "");
  assert.equal(destekZorMu({ kamp: { telafi: 1 } }, [], "selam"), "blok");
  assert.equal(destekZorMu({ kamp: {} }, [], "paramı geri istiyorum"), "konu");
  assert.equal(destekZorMu({ kamp: {} }, [{ r: "a", t: "ilettim", i: "x" }], "tamam"), "");
  const az = new Date(Date.now() - 60e3).toISOString();
  assert.equal(destekZorMu({ kamp: {} }, [{ r: "a", t: "Program'dan dokun", at: az }], "bulamadım ya"), "takip");
  assert.equal(destekZorMu({ kamp: {} }, [{ r: "a", t: "Program'dan dokun", at: az }], "tamam teşekkürler"), "");
  const cagir = t => async model => ({ text: model === DESTEK_MODEL ? t : "Sonnet\n[ETIKET: program]", usage: {} });
  assert.equal((await destekYanit(cagir("Kolay.\n[ETIKET: uygulama]"), { kamp: {} }, [], "soru")).model, DESTEK_MODEL);
  const z = await destekYanit(cagir("[ZOR]"), { kamp: {} }, [], "soru");
  assert.equal(z.model, DESTEK_ZOR_MODEL); assert.equal(z.yc.cevap, "Sonnet"); assert.equal(z.denemeler.length, 2);
  assert.equal((await destekYanit(cagir(""), { kamp: {} }, [], "soru")).neden, "bos");
});

test("şiddet, acil beden durumu ve ters ibraz güçlü modele gider; günlük sözler gitmez", () => {
  for (const t of ["babam beni dövüyor", "panik atak geçiriyorum nefes alamıyorum", "bankaya ters ibraz yapacağım"]) assert.equal(destekZorMu({}, [], t), "konu", t);
  for (const t of ["soru bankası nerde", "videoya bayıldım"]) assert.ok(!destekZorMu({}, [], t), t);
});

test("program bağlamı: gün ayrıntısı, notlar, test sonucu, bitmeyenler, yarın, konu haritası, Temel Atma", () => {
  const P = [
    { gun: 1, blok: 1, tip: "A", baslik: "G1", ozet: ["Matematik · A"], giris: "İlk gün.", b: [{ d: "Matematik · A", n: "Sağlam bitir.", a: [["Video: A", 40], ["Kitap · A: 2 test", 30], ["bilgi", 0]] }] },
    { gun: 2, blok: 1, tip: "B", baslik: "G2", ozet: ["Fizik · B"], b: [{ d: "Fizik · B", a: [["Föy: B", 10], ["Kitap · B: 2 test", 30]] }] },
    { gun: 3, blok: 1, tip: "D", baslik: "1. Durak", ozet: [], b: [{ d: "Yetişmeyen dersler", a: [["Bitmeyenleri bitir", 60]] }] }];
  const t = destekBaglam({ name: "Ali Veli", kamp: { gun: 2, durum: "mezun", adim: { 1: { "0-0": 1 }, 2: { "0-1": { t: 2, d: 30, y: 8, b: 2 } } } } }, P);
  assert.match(t, /1\. bloğun geçmiş günlerinde bitmeyen adımlar \(1\):\n1\. gün · Matematik · A: Kitap · A: 2 test/);
  assert.match(t, /\[Fizik · B\]\n  ☐ Föy: B \(10 dk\)\n  ✓ Kitap · B: 2 test \(30 dk\) · sonuç 2 test, 30D 8Y 2B/);
  assert.match(t, /Yarın \(3\. gün\): durak günü/);
  const d = destekGunDetay(P[0], {}); assert.match(d, /Günün giriş notu: İlk gün\./); assert.match(d, /\[Matematik · A\] Hoca'nın notu: Sağlam bitir\./); assert.match(d, /\(bilgi satırı\) bilgi/);
  const h = destekHarita(P); assert.match(h, /1\. gün: Matematik · A/); assert.match(h, /3\. gün · 1\. DURAK: yeni konu yok/);
  assert.equal(destekHarita([]), "");
  const T = [{ gun: 1, baslik: "Toplama", b: [{ d: "Paragraf", a: [["20 soru", 30]] }] }];
  const tt = destekBaglam({ name: "Ece", kamp: { temel: { gun: 1, adim: { 1: { "0-0": 1 } } } } }, [], T);
  assert.match(tt, /Temel Atma bugünün ayrıntısı/); assert.match(tt, /✓ 20 soru \(30 dk\)/); assert.match(tt, /1\. gün: Toplama \[bugün\]/);
});

test("kaynak listesi ve gün süresi programdan çıkar", async () => {
  const { destekKaynaklar } = await import("../functions/destek.js");
  const P = [{ gun: 1, b: [{ d: "Okulda · Matematik · A", a: [["Acil Matematiğin İlacı · A: 2 test", 60], ["Problem 20 · 345 TYT Matematik SB: 2 test", 30]] },
    { d: "Evde · Kimya", a: [["Orbital TYT Kimya SB · X: 15 dakika tarama", 15], ["MEB YKS Çıkmış Sorular TYT kitabından bu bloğun soruları", 50, "https://ogmmateryal.eba.gov.tr/x"], ["Video: Y", 40, "https://youtu.be/abc"]] }] }];
  const k = destekKaynaklar(P);
  assert.ok(k.some(x => /Acil Matematiğin İlacı \(matematik soru kitabı/.test(x))); assert.ok(k.includes("345 TYT Matematik SB")); assert.ok(k.includes("Orbital TYT Kimya SB")); assert.ok(k.some(x => /^MEB YKS Çıkmış Sorular TYT/.test(x)));
  const d = destekGunDetay(P[0], {});
  assert.match(d, /Günün toplam süresi: 3 sa 15 dk \(Okulda kısmı 1 sa 30 dk, Evde kısmı 1 sa 45 dk\)/);
  assert.match(d, /\[YouTube videosu, adımda açılır\]/); assert.match(d, /"Aç" düğmesi bağlantıyı açar: ogmmateryal\.eba\.gov\.tr/);
  assert.match(destekHarita([{ gun: 1, ozet: ["Mat A"] }], k), /PROGRAMDA KULLANILAN SORU BANKALARI VE KİTAPLAR[\s\S]*- 345 TYT Matematik SB/);
});

test("sorunun andığı günler bağlama girer", async () => {
  const { destekIlgiliGunler } = await import("../functions/destek.js");
  const G = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ({ gun: n, blok: 1, tip: n === 9 ? "D" : "A", ozet: n === 7 ? ["Kimya · Periyodik Sistem"] : n === 3 ? ["Matematik · Asal Sayılar"] : ["X"], b: [{ d: "Bölüm", a: [["adım " + n, 10]] }] }));
  assert.deepEqual(destekIlgiliGunler(G, "7. gün ne var", 3), [7]);
  assert.deepEqual(destekIlgiliGunler(G, "dünkü föyü bitiremedim", 5), [4]);
  assert.deepEqual(destekIlgiliGunler(G, "durakta ne var", 5), [9]);
  assert.deepEqual(destekIlgiliGunler(G, "periyodik sistem ne zaman", 2), [7]);
  assert.deepEqual(destekIlgiliGunler(G, "asal sayılar hangi gün", 3), []); /* bugünse tekrar eklenmez */
  const t = destekBaglam({ name: "Ali", kamp: { gun: 2, adim: {} } }, G, [], "periyodik sistem ne zaman");
  assert.match(t, /Sorunun andığı 7\. gün \(henüz gelmedi\):[\s\S]*adım 7/);
});
test("konu adıyla gün bulma kısa eşleşmelere takılmaz", async () => {
  const { destekIlgiliGunler } = await import("../functions/destek.js");
  const G = [{ gun: 1, ozet: ["Türkçe · Ses Bilgisi"] }, { gun: 2, ozet: ["Kimya · Mol"] }, { gun: 3, ozet: ["Fizik · Basınç"] }, { gun: 4, ozet: ["Matematik · Basit Eşitsizlik"] }];
  assert.deepEqual(destekIlgiliGunler(G, "türev var mı", 9), []);
  assert.deepEqual(destekIlgiliGunler(G, "mol hangi gün", 9), [2]);
  assert.deepEqual(destekIlgiliGunler(G, "basınç kaçıncı gün", 9), [3]);
  assert.deepEqual(destekIlgiliGunler(G, "föy nasıl açılır", 9), []);
});
