// Kronometre v2 (defter): sunucu functions/krono.js = public/krono.js
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kronoIsle, kronoKatki, kronoBekleyen, kronoAciklar, kronoUnutulanlar, kronoAcikMi, oturumDurum } from "../functions/krono.js";

const SIL = { sil: true };
const ms = s => Date.parse(s + "+03:00");
const SIMDI = ms("2026-12-20T20:00:00");
const H = (simdi = SIMDI) => ({ inc: n => ({ inc: n }), sil: () => SIL, simdi });
/* Firestore aynı güncellemede bir alanı ve onun alt alanını birlikte kabul etmez: bunu da denetle */
function cakismaYok(u){ const K = Object.keys(u || {}); K.forEach(a => K.forEach(b => { if(a !== b && b.startsWith(a + ".")) throw new Error(`çakışan alanlar: ${a} / ${b}`); })); }
function uygula(x, u){ cakismaYok(u); x = JSON.parse(JSON.stringify(x)); Object.entries(u || {}).forEach(([k, v]) => { const p = k.split("."); let o = x; p.slice(0, -1).forEach(s => { o[s] = o[s] && typeof o[s] === "object" ? o[s] : {}; o = o[s]; }); const s = p[p.length - 1];
  if (v === SIL) delete o[s]; else if (v && v.inc !== undefined) o[s] = (o[s] || 0) + v.inc; else o[s] = JSON.parse(JSON.stringify(v)); }); return x; }
/* sunucu: bir kez işle, sonra ikinci kez işle → değişiklik olmamalı */
function isle(x, once = null, simdi = SIMDI, opt = { cevir: true }){ const y = uygula(x, kronoIsle(x, once, H(simdi), opt)); assert.equal(kronoIsle(y, x, H(simdi), opt), null, "ikinci işlem bir şey değiştirmemeli"); return y; }
const ogr = () => ({ gunluk: { "2026-12-20": 100 }, weeks: { "2026-12-14": { "6": [{ id: "p", t: "Problem", dk: 10 }, { id: "q", t: "Paragraf" }] } } });

test("sunucu ve telefon aynı mantığı kullanır (dosyalar birebir aynı)", () => {
  assert.equal(readFileSync(new URL("../functions/krono.js", import.meta.url), "utf8"), readFileSync(new URL("../public/krono.js", import.meta.url), "utf8"));
});

test("açık oturum süreye yazılmaz, ayna timer kurulur; durdurunca gün ve görev süresine bir kez eklenir", () => {
  const b = ms("2026-12-20T14:00:00");
  let x = { ...ogr(), krono: { [b]: { b, cid: "A", cihaz: "tel", t: 240, g: "p", gd: "2026-12-20", d: "mat" } } };
  x = isle(x, null, b + 10 * 60000);
  assert.equal(x.gunluk["2026-12-20"], 100); assert.deepEqual(x.timer, { start: b, cid: "A", cihaz: "tel", ders: "mat", task: { id: "p", date: "2026-12-20" } });
  assert.equal(kronoBekleyen(x, b + 10 * 60000).canliGun["2026-12-20"], 10);
  x.krono[b].bitis = { A: b + 40 * 60000 };
  x = isle(x, null, b + 41 * 60000);
  assert.equal(x.gunluk["2026-12-20"], 140); assert.equal(x.weeks["2026-12-14"]["6"][0].dk, 50); assert.equal(x.timer, null);
  assert.deepEqual(x.kronoUyg[b], { p: { "2026-12-20": 40 }, g: "p", gm: 40 });
  assert.deepEqual(x.oturum["2026-12-20"][b], { b, s: b + 40 * 60000, d: "mat", g: "p" });
  assert.deepEqual(kronoBekleyen(x, b + 41 * 60000).gun, {});
});

test("iki cihaz durdurursa en erken durdurma geçerli; erken olan geç gelirse fark düşülür", () => {
  const b = ms("2026-12-20T14:00:00");
  let x = { ...ogr(), krono: { [b]: { b, cid: "A", bitis: { B: b + 60 * 60000 } } } };
  x = isle(x); assert.equal(x.gunluk["2026-12-20"], 160);
  x.krono[b].bitis.A = b + 45 * 60000; /* internetsiz telefonun durdurması sonradan geldi */
  x = isle(x); assert.equal(x.gunluk["2026-12-20"], 145);
  x.krono[b].bitis.C = b + 90 * 60000; /* daha geç bir durdurma hiçbir şey değiştirmez */
  x = isle(x); assert.equal(x.gunluk["2026-12-20"], 145);
});

test("iki cihaz internetsiz ayrı oturum açtı: üst üste binen dakikalar bir kez sayılır", () => {
  const a = ms("2026-12-20T14:00:00"), c = ms("2026-12-20T14:30:00");
  let x = { ...ogr(), krono: { [a]: { b: a, bitis: { A: a + 60 * 60000 } }, [c]: { b: c, bitis: { B: c + 60 * 60000 } } } };
  x = isle(x); assert.equal(x.gunluk["2026-12-20"], 100 + 90);
  assert.equal(x.oturum["2026-12-20"][c].b, a + 60 * 60000); /* ikincinin yalnız örtüşmeyen kısmı */
});

test("gece 04.00'ı geçen oturum iki güne bölünür", () => {
  const b = ms("2026-12-20T03:30:00");
  let x = { gunluk: {}, krono: { [b]: { b, bitis: { A: b + 60 * 60000 } } } };
  x = isle(x, null, b + 2 * 3600e3); assert.deepEqual(x.gunluk, { "2026-12-19": 30, "2026-12-20": 30 });
});

test("unutulan oturum: tavan dolunca süre yazılmaz, sorulur; cevap yazılır; sonradan gelen gerçek durdurma cevabın yerine geçer", () => {
  const b = ms("2026-12-20T10:00:00"), s1 = b + 5 * 3600e3;
  let x = { ...ogr(), krono: { [b]: { b, t: 240, g: "p", gd: "2026-12-20" } } };
  x = isle(x, null, b + 3600e3); assert.ok(x.timer);
  x = isle(x, null, s1); assert.equal(x.timer, null); assert.equal(x.gunluk["2026-12-20"], 100);
  assert.deepEqual(kronoUnutulanlar(x, s1).map(o => o.k), [String(b)]);
  x.krono[b].cevap = { dk: 120, at: s1 }; x = isle(x, null, s1);
  assert.equal(x.gunluk["2026-12-20"], 220); assert.deepEqual(kronoUnutulanlar(x, s1), []);
  assert.deepEqual(x.oturum["2026-12-20"][b], { m: 120, d: null, g: "p", saatsiz: true }); assert.equal(x.weeks["2026-12-14"]["6"][0].dk, 130);
  x.krono[b].bitis = { A: b + 90 * 60000 }; x = isle(x, null, s1); /* gerçek durdurma geldi */
  assert.equal(x.gunluk["2026-12-20"], 190); assert.equal(x.weeks["2026-12-14"]["6"][0].dk, 100);
  assert.deepEqual(x.oturum["2026-12-20"][b], { b, s: b + 90 * 60000, d: null, g: "p" });
});

test("tavandan sonra basılan durdurma da unutulmuş sayılır (koç kuralı: sorulur)", () => {
  const b = ms("2026-12-20T10:00:00");
  assert.equal(oturumDurum(String(b), { bitis: { A: b + 241 * 60000 }, t: 240 }, SIMDI).tip, "unutuldu");
  assert.equal(oturumDurum(String(b), { bitis: { A: b + 240 * 60000 }, t: 240 }, SIMDI).tip, "bitti");
});

test("tavan oturum başlarken saklanır: koç ayarı sonradan değişse geçmiş oturumlar değişmez", () => {
  const b = ms("2026-12-20T10:00:00");
  let x = { gunluk: {}, krono: { [b]: { b, t: 240, bitis: { A: b + 200 * 60000 } } } };
  x = isle(x, null, SIMDI, { cevir: true, tavanDk: 240 }); assert.equal(x.gunluk["2026-12-20"], 200);
  assert.equal(kronoIsle(x, null, H(), { cevir: true, tavanDk: 120 }), null);
});

test("eski sürüm: timer ile başlatılan sayaç deftere geçer; bekleyen kayıtla durdurulan bitirilir", () => {
  const b = ms("2026-12-20T14:00:00");
  let x = { ...ogr(), timer: { start: b, cid: "E", cihaz: "pc", task: { id: "p", date: "2026-12-20" } } };
  x = isle(x, null, b + 60000); assert.equal(x.krono[b].g, "p"); assert.equal(x.krono[b].t, 240); assert.equal(x.timer.start, b);
  x.sayacBekleyen = { [b]: { parca: { "2026-12-20": 40 }, gorev: { id: "p", date: "2026-12-20" }, at: b + 40 * 60000 } }; x.timer = null;
  x = isle(x, null, b + 41 * 60000);
  assert.equal(x.gunluk["2026-12-20"], 140); assert.equal(x.weeks["2026-12-14"]["6"][0].dk, 50); assert.deepEqual(x.sayacBekleyen, {}); assert.equal(x.timer, null);
});

test("eski sürüm: bekleyen kaydı yeni cihazın durdurmasıyla aynı oturumda birleşir (çift sayılmaz)", () => {
  const b = ms("2026-12-20T14:00:00");
  let x = { ...ogr(), krono: { [b]: { b, bitis: { A: b + 30 * 60000 } } } };
  x = isle(x); assert.equal(x.gunluk["2026-12-20"], 130);
  x.sayacBekleyen = { [b]: { parca: { "2026-12-20": 35 }, at: b + 35 * 60000 } };
  x = isle(x); assert.equal(x.gunluk["2026-12-20"], 130);
});

test("eski sürüm: sayacBekci (tavanda kapattı) sorulacak oturuma döner", () => {
  const b = ms("2026-12-20T10:00:00");
  let x = { ...ogr(), sayacBekci: { [b]: { at: b + 245 * 60000, d: "2026-12-20", g: "p", gd: "2026-12-20" } } };
  x = isle(x); assert.deepEqual(x.sayacBekci, {}); assert.deepEqual(kronoUnutulanlar(x, SIMDI).map(o => [o.k, o.g]), [[String(b), "p"]]);
  assert.equal(x.gunluk["2026-12-20"], 100);
});

test("eski sürüm: çalışan sayacın üstüne yenisi başlatıldı, ezilen oturum yenisinin başladığı anda biter", () => {
  const a = ms("2026-12-20T14:00:00"), c = ms("2026-12-20T14:50:00");
  const once = { ...ogr(), timer: { start: a } }; let x = { ...ogr(), timer: { start: c } };
  x = isle(x, once, c + 60000); assert.equal(x.gunluk["2026-12-20"], 150); assert.equal(x.timer.start, c);
});

test("eski düzende işlenmiş sayaç (sayacIslenen) yeniden sayılmaz", () => {
  const b = ms("2026-12-20T14:00:00");
  let x = { ...ogr(), timer: { start: b }, sayacIslenen: { [b]: SIMDI - 1000 }, sayacBekleyen: { [b]: { parca: { "2026-12-20": 40 }, at: b + 40 * 60000 } } };
  x = isle(x); assert.equal(x.gunluk["2026-12-20"], 100); assert.equal(x.timer, null); assert.equal(x.krono, undefined);
});

test("cevir kapalıyken (deneme dışı) eski alanlara dokunulmaz", () => {
  const b = ms("2026-12-20T14:00:00"), x = { ...ogr(), sayacBekleyen: { [b]: { parca: { "2026-12-20": 40 } } } };
  assert.equal(kronoIsle(x, null, H(), { cevir: false }), null);
});

test("saklama süresi dolan oturum silinir, süre gunluk'ta kalır; sonradan gelen eski hücre süre eklemez", () => {
  const b = ms("2026-12-01T14:00:00"); let x = { gunluk: { "2026-12-01": 300 }, krono: { [b]: { b, bitis: { A: b + 60 * 60000 } } }, kronoUyg: { [b]: { p: { "2026-12-01": 60 }, g: null, gm: 0 } } };
  x = isle(x); assert.equal(x.gunluk["2026-12-01"], 300); assert.deepEqual(x.krono, {}); assert.deepEqual(x.kronoUyg, {});
  x.krono = { [b]: { bitis: { B: b + 30 * 60000 } } }; x = isle(x); assert.equal(x.gunluk["2026-12-01"], 300); assert.deepEqual(x.krono, {});
});

test("görev programda yoksa görev süresi yazılmaz; günün süresi yine yazılır", () => {
  const b = ms("2026-12-20T14:00:00");
  let x = { ...ogr(), krono: { [b]: { b, g: "yok", bitis: { A: b + 30 * 60000 } } } };
  x = isle(x); assert.equal(x.gunluk["2026-12-20"], 130); assert.deepEqual(x.kronoUyg[b], { p: { "2026-12-20": 30 }, g: "yok", gm: 0 });
});

test("kronoKirli işaretini temizler; ayar okuyucu", () => {
  const x = { kronoKirli: true }; const u = kronoIsle(x, null, H(), { cevir: true }); assert.deepEqual(u, { kronoKirli: SIL });
  assert.equal(kronoAcikMi({}, "a"), false); assert.equal(kronoAcikMi({ kronoMod: "herkes" }, "a"), true);
  assert.equal(kronoAcikMi({ kronoMod: "pilot", kronoPilot: ["a"] }, "a"), true); assert.equal(kronoAcikMi({ kronoMod: "pilot", kronoPilot: ["b"] }, "a"), false);
});

test("açık oturum listesi: en erken başlayan ekrandaki sayaçtır", () => {
  const a = ms("2026-12-20T19:00:00"), c = ms("2026-12-20T19:10:00");
  const x = { krono: { [c]: { b: c }, [a]: { b: a } } };
  assert.deepEqual(kronoAciklar(x, SIMDI).map(([k]) => k), [String(a), String(c)]);
});

/* Rastgele sınama: olaylar (başlat, durdur, cevap, eski sürüm kayıtları) rastgele sırayla, tekrarlı ve gecikmeli gelir;
   sunucu rastgele anlarda (bazen iki kez) çalışır. Sonunda günün toplamı = defterin doğrudan hesabı olmalı. */
test("rastgele sırada, tekrarlı ve gecikmeli olaylar: sonuç her zaman defterin doğrudan hesabına eşit", () => {
  let tohum = 12345; const r = () => (tohum = (tohum * 1103515245 + 12345) % 2147483648) / 2147483648, sec = L => L[Math.floor(r() * L.length)];
  for (let tur = 0; tur < 3000; tur++) {
    const g0 = ms("2026-12-20T02:00:00"), olaylar = [], n = 1 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) { const b = g0 + Math.floor(r() * 600) * 60000, sure = Math.floor(r() * 320) * 60000;
      olaylar.push({ tip: "bas", b }); const cihazlar = Math.floor(r() * 3);
      for (let j = 0; j < cihazlar; j++) olaylar.push({ tip: "dur", b, kim: sec(["A", "B", "C"]), t: b + sure + Math.floor(r() * 20) * 60000 });
      if (r() < 0.3) olaylar.push({ tip: "cevap", b, dk: Math.floor(r() * 300) });
      if (r() < 0.2) olaylar.push({ tip: "eskiDur", b, t: b + sure }); }
    for (let i = olaylar.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [olaylar[i], olaylar[j]] = [olaylar[j], olaylar[i]]; }
    const son = g0 + 15 * 3600e3; let x = { gunluk: { "2026-12-19": 50, "2026-12-20": 70 } };
    const tavan = 240;
    for (const o of olaylar) {
      const k = String(o.b); x.krono = x.krono || {};
      if (o.tip === "bas") x.krono[k] = { ...(x.krono[k] || {}), b: o.b, t: tavan };
      else if (o.tip === "dur") { x.krono[k] = x.krono[k] || {}; x.krono[k].bitis = { ...(x.krono[k].bitis || {}), [o.kim]: o.t }; }
      else if (o.tip === "cevap") { x.krono[k] = x.krono[k] || {}; x.krono[k].cevap = { dk: o.dk, at: 1 }; }
      else { x.sayacBekleyen = { ...(x.sayacBekleyen || {}), [k]: { at: o.t } }; }
      if (r() < 0.6) { x = uygula(x, kronoIsle(x, null, H(son), { cevir: true, tavanDk: tavan })); if (r() < 0.3) x = uygula(x, kronoIsle(x, null, H(son), { cevir: true, tavanDk: tavan })); }
    }
    x = uygula(x, kronoIsle(x, null, H(son), { cevir: true, tavanDk: tavan }));
    assert.equal(kronoIsle(x, null, H(son), { cevir: true, tavanDk: tavan }), null);
    /* beklenen: defterin doğrudan hesabı (yalnız kapanmış oturumlar) */
    const KT = kronoKatki(x.krono, son, tavan), bek = { "2026-12-19": 50, "2026-12-20": 70 };
    Object.values(KT).forEach(z => { if (z.tip !== "canli") Object.entries(z.p).forEach(([d, m]) => { bek[d] = (bek[d] || 0) + m; }); });
    Object.keys(bek).forEach(d => assert.equal(x.gunluk[d] || 0, bek[d], `tur ${tur} gün ${d}`));
    Object.keys(x.gunluk).forEach(d => assert.equal(x.gunluk[d], bek[d] || 0, `tur ${tur} gün ${d}`));
    /* sayılan süre gerçek duvar saatini geçemez: birleşim */
    const top = Object.values(KT).filter(z => z.tip !== "canli").reduce((a, z) => a + z.top, 0); assert.ok(top <= 15 * 60 + 5, "birleşim aşıldı");
  }
});
