// Tek dokunuşla giriş bağlantısı (20 Aralık 2026)
import { test } from "node:test";
import assert from "node:assert/strict";
import { yeniBag, bagOzet, bagBicim, bagUrl, bagSorun, BAG_GUN } from "../functions/tek-giris.js";
import { girisEpostasi, bagEpostasi } from "../functions/odeme.js";
import { hazirEposta } from "../functions/kamp-hazir.js";

test("bağlantı: tahmin edilemez, biçimi denetlenir, sunucuda yalnız özeti tutulur", () => {
  const a = yeniBag(), b = yeniBag();
  assert.notEqual(a, b); assert.equal(bagBicim(a), true); assert.equal(a.length, 32);
  for (const k of ["", "kısa", "a".repeat(33), "../../x".padEnd(32, "x"), null, 5]) assert.equal(bagBicim(k), false);
  assert.equal(bagOzet(a).length, 64); assert.notEqual(bagOzet(a), a); assert.equal(bagOzet(a), bagOzet(a));
  assert.equal(bagUrl(a), `https://app.zekacademy.com/?g=${a}`); assert.equal(BAG_GUN, 7);
});
test("tek kullanımlık ve süreli", () => {
  const simdi = Date.now();
  assert.equal(bagSorun({ uid: "u", son: simdi + 1000 }, simdi), null);
  assert.match(bagSorun({ uid: "u", son: simdi + 1000, kullanildi: true }, simdi), /kullanılmış/);
  assert.match(bagSorun({ uid: "u", son: simdi - 1 }, simdi), /süresi dolmuş/);
  assert.match(bagSorun(undefined, simdi), /geçersiz/);
});
test("e-postalar bağlantıyı taşır; bağlantı yoksa eskisi gibi", () => {
  const L = bagUrl(yeniBag());
  assert.match(girisEpostasi("Ayşe Y", "ayse", "123456", L).html, new RegExp(L.replace(/[?]/g, "\\?"))); assert.match(girisEpostasi("Ayşe Y", "ayse", "123456", L).text, /tek kullanımlık/);
  assert.doesNotMatch(girisEpostasi("Ayşe Y", "ayse", "123456").html, /\?g=/);
  const b = bagEpostasi("Ayşe Y", "ayse", L); assert.match(b.html, /Tek dokunuşla kampa gir/); assert.doesNotMatch(b.text, /şifren:/);
  assert.match(hazirEposta("Ali", "ali", { tur: "giris" }, L).html, /\?g=/);
});
