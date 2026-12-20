// Koç Kamp paneli özet listesi (20 Aralık 2026)
import { test } from "node:test";
import assert from "node:assert/strict";
import { kampOzetCikar } from "../functions/kamp-ozet.js";
test("liste alanları kalır, büyüyen alanlar çıkar", () => {
  const adim = {}; for (let d = 1; d <= 45; d++) { adim[d] = {}; for (let s = 0; s < 20; s++) adim[d][`0-${s}`] = true; }
  const x = { name: "Ayşe", kullanici: "ayse", aktif: true, kaynak: "odeme", hosgeldin: "t", iade: null, ilkGiris: "t", sonGiris: "t", lastSeen: "2027-01-01", ilkSifre: false, siparis: "S1", aiHak: 300, oda: "oda1", avatar: { ten: 1 },
    kamp: { surum: "mezun_acil", durum: "mezun", kitap: "acil", gun: 30, bas: "2027-01-01", kirmizi: 0, telafi: false, blok: { 1: { renk: "yesil", uyum: 90 } }, kitapBekle: false, matNet: 3, blokNot: { mat: 1 }, adim, gecis: { 1: "t" }, temel: { gun: 10, bas: "x", bitti: true, adim: { 1: {} }, gecis: {} } },
    oturum: { a: 1 }, krono: { b: 2 }, kronoUyg: {}, gunluk: { "2027-01-01": 300 }, girisGun: { a: 1 }, sayacIslenen: {}, bildirim: { t: 1 } };
  const o = kampOzetCikar("u1", x);
  assert.equal(o.id, "u1"); assert.equal(o._ozet, true);
  for (const k of ["name", "kullanici", "aktif", "kaynak", "hosgeldin", "ilkGiris", "sonGiris", "lastSeen", "ilkSifre", "siparis", "aiHak", "oda", "avatar"]) assert.deepEqual(o[k], x[k], k);
  for (const k of ["surum", "durum", "kitap", "gun", "bas", "kirmizi", "telafi", "blok", "kitapBekle", "matNet", "blokNot"]) assert.deepEqual(o.kamp[k], x.kamp[k], "kamp." + k);
  assert.deepEqual(o.kamp.temel, { gun: 10, bas: "x", bitti: true });
  for (const k of ["oturum", "krono", "kronoUyg", "gunluk", "girisGun", "sayacIslenen", "bildirim"]) assert.equal(o[k], undefined, k);
  assert.equal(o.kamp.adim, undefined); assert.equal(o.kamp.gecis, undefined);
  assert.ok(JSON.stringify(o).length < JSON.stringify(x).length / 5, "özet küçük");
  assert.equal(x.kamp.adim[1]["0-0"], true, "asıl kayıt değişmedi");
});
