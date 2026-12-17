/* Kronometre bekçisi (17 Aralık 2026) */
import test from "node:test";
import assert from "node:assert/strict";
import { bekciKarar, bekciTavan } from "../functions/bekci.js";
const S = Date.parse("2026-12-16T17:13:58Z"), saat = 36e5;
test("tavan + 30 dk geçmiş takılı sayaç süre yazılmadan kapanır", () => {
  const u = bekciKarar({ timer: { start: S, task: { id: "x" } } }, S + 21 * saat, 240);
  assert.deepEqual(u, { timer: null, [`sayacIslenen.${S}`]: S + 21 * saat, kronOto: "2026-12-16", kronOtoSifir: true });
  assert.equal(Object.keys(u).some(k => k.startsWith("gunluk")), false);
});
test("yeni sayaca, kapanmakta olana ve sayaçsız kayda dokunmaz", () => {
  assert.equal(bekciKarar({ timer: { start: S } }, S + 4.4 * saat, 240), null);
  assert.equal(bekciKarar({ timer: { start: S }, sayacBekleyen: { [S]: {} } }, S + 21 * saat, 240), null);
  assert.equal(bekciKarar({ timer: null }, S + 21 * saat, 240), null);
  assert.equal(bekciKarar({}, S, 240), null);
});
test("koçun tavan ayarı geçerliyse kullanılır", () => { assert.equal(bekciTavan({ kronTavanDk: 360 }), 360); assert.equal(bekciTavan({ kronTavanDk: 5 }), 240); assert.equal(bekciTavan(), 240); });
