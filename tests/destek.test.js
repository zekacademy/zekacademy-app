/* Yahya cevap ayrıştırma (17 Aralık 2026) */
import test from "node:test";
import assert from "node:assert/strict";
import { destekCevapIsle, destekKonusma, destekBaglam, DESTEK_MAX } from "../functions/destek.js";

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
  assert.match(t, /telafi günü/); assert.doesNotMatch(t, /Bugünün adımları/);
});
test("çıktı sınırı düşünmeye yer bırakır", () => { assert.ok(DESTEK_MAX >= 2000); });
