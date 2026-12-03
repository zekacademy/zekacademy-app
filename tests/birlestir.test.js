// Program üç yönlü birleştirme testleri: eski kopyadan yapılan yazma başka cihazın değişikliğini silmemeli
import { test } from "node:test";
import assert from "node:assert/strict";
import { gorevBirlestir, haftaBirlestir } from "../public/birlestir.js";

const g = (id, ek = {}) => ({ id, t: "Görev " + id, ...ek });

test("öğrenci eski kopyada işaret koyar, koçun o arada eklediği görev korunur", () => {
  const b = [g("a"), g("b")];                       // öğrencinin gördüğü
  const l = [g("a", { done: true }), g("b")];       // öğrenci a'yı işaretledi
  const s = [g("a"), g("b"), g("c")];               // koç c'yi ekledi
  assert.deepEqual(gorevBirlestir(b, l, s), [g("a", { done: true }), g("b"), g("c")]);
});

test("koç eski kopyadan programı düzenler, öğrencinin işaretleri silinmez", () => {
  const b = [g("a"), g("b")];
  const l = [g("a", { t: "Yeni metin" }), g("b"), g("d")];   // koç a'nın metnini değiştirdi, d ekledi
  const s = [g("a", { done: true, dk: 40 }), g("b", { done: true })]; // öğrenci işaretledi
  assert.deepEqual(gorevBirlestir(b, l, s), [g("a", { t: "Yeni metin", done: true, dk: 40 }), g("b", { done: true }), g("d")]);
});

test("bu cihazın sildiği görev silinir; başka cihazın sildiği görev geri gelmez", () => {
  const b = [g("a"), g("b"), g("c")];
  const l = [g("a"), g("c")];          // bu cihaz b'yi sildi
  const s = [g("a"), g("b")];          // başka cihaz c'yi sildi
  assert.deepEqual(gorevBirlestir(b, l, s), [g("a")]);
});

test("işaret kaldırma (done:false → alan silinmesi) işlenir", () => {
  const b = [g("a", { done: true })], l = [g("a")], s = [g("a", { done: true, dk: 10 })];
  assert.deepEqual(gorevBirlestir(b, l, s), [g("a", { dk: 10 })]);
});

test("başka cihazın eklediği görev kendi sırasında kalır", () => {
  const b = [g("a"), g("b")], l = [g("a", { done: true }), g("b")], s = [g("x"), g("a"), g("y"), g("b")];
  assert.deepEqual(gorevBirlestir(b, l, s).map(t => t.id), ["x", "a", "y", "b"]);
});

test("sunucuda değişiklik yoksa sonuç bu cihazın hâlidir (sıra değişikliği dahil)", () => {
  const b = [g("a"), g("b"), g("c")], l = [g("c"), g("a", { done: true }), g("b")];
  assert.deepEqual(gorevBirlestir(b, l, b), l);
});

test("kimliksiz görev varsa eski davranış (bu cihazın hâli)", () => {
  const b = [{ t: "x" }], l = [{ t: "x", done: true }], s = [{ t: "x" }, { t: "y" }];
  assert.deepEqual(gorevBirlestir(b, l, s), l);
});

test("hafta ve gün düzeyi: başka cihazın eklediği gün korunur, iki gün ayrı ayrı birleşir", () => {
  const b = { "0": [g("a")], "1": [g("b")] };
  const l = { "0": [g("a", { done: true })], "1": [g("b")] };
  const s = { "0": [g("a"), g("k")], "1": [g("b", { done: true })], "2": [g("z")] };
  assert.deepEqual(haftaBirlestir(b, l, s), { "0": [g("a", { done: true }), g("k")], "1": [g("b", { done: true })], "2": [g("z")] });
});

test("yeni hafta (sunucuda yok) olduğu gibi yazılır", () => {
  const l = { "0": [g("a")] };
  assert.deepEqual(haftaBirlestir(undefined, l, undefined), l);
});
