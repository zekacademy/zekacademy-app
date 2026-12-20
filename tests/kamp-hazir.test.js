// Kamp: 4. güne kadar başlamayana "Hazır mısın?" (20 Aralık 2026)
import { test } from "node:test";
import assert from "node:assert/strict";
import { kampHazirKarar, hazirBildirim, hazirEposta } from "../functions/kamp-hazir.js";

const at = "2026-12-17T09:00:00.000Z"; /* 17 Aralık 12.00 (TR) ödeme → 1. gün 17, 4. gün 20 Aralık */
test("4. günden önce gönderilmez, 4. gün gönderilir", () => {
  assert.equal(kampHazirKarar({ at }, "2026-12-19"), null);
  assert.deepEqual(kampHazirKarar({ at }, "2026-12-20"), { tur: "giris", n: 4 });
});
test("başlamış (kamp ya da Temel Atma), iade, silinmiş, test ödemesi ve daha önce gönderilmiş olana gitmez", () => {
  for (const x of [{ at, kamp: { bas: "2026-12-18" } }, { at, kamp: { temel: { bas: "2026-12-18", gun: 2 } } }, { at, aktif: false }, { at, iade: "x" }, { at, silindi: true }, { at, testOdeme: true }, { at, kampUyari: { hazir: "2026-12-20" } }])
    assert.equal(kampHazirKarar(x, "2026-12-25"), null);
});
test("giriş yapmamış / kitap bekliyor / girmiş ama başlamamış ayrımı", () => {
  assert.equal(kampHazirKarar({ at }, "2026-12-20").tur, "giris");
  assert.equal(kampHazirKarar({ at, ilkGiris: "2026-12-17T10:00:00Z", kamp: { kitapBekle: true } }, "2026-12-20").tur, "kitap");
  assert.equal(kampHazirKarar({ at, ilkGiris: "2026-12-17T10:00:00Z", kamp: {} }, "2026-12-20").tur, "basla");
});
test("gece 04.00'ten önce ödeme bir önceki güne sayılır", () => {
  assert.equal(kampHazirKarar({ at: "2026-12-18T00:30:00.000Z" }, "2026-12-20").n, 4); /* 18 Ara 03.30 TR → 17'si sayılır → 20'si 4. gün */
  assert.equal(kampHazirKarar({ at: "2026-12-18T01:30:00.000Z" }, "2026-12-20"), null); /* 18 Ara 04.30 TR → 18'i 1. gün → 20'si 3. gün */
});
test("metinler: koç ağzından, şifre yazmaz, yasak sözcük yok", () => {
  const e = hazirEposta("Ayşe Yılmaz", "ayseyilmaz", { tur: "giris" });
  assert.match(e.text, /Merhaba Ayşe/); assert.match(e.text, /ayseyilmaz/); assert.doesNotMatch(e.text, /şifren:|İlk şifre/);
  for (const t of [e.text, hazirBildirim({ tur: "basla" }), hazirBildirim({ tur: "kitap" })]) assert.doesNotMatch(t, /koçun|sistem|otomatik|yapay zek/i);
});
