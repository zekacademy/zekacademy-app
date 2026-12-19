// Kronometre kayıtlarının tam bir kez işlenmesi (sunucu: functions/sayac.js = public/sayac-isle.js)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sayacIsle, sayacParca, bekleyenGunDk, bekleyenGorevDk } from "../functions/sayac.js";

const SIL = { sil: true }, H = (simdi = Date.parse("2026-12-01T15:00:00+03:00")) => ({ inc: n => ({ inc: n }), sil: () => SIL, simdi });
const ms = s => Date.parse(s + "+03:00");
/* güncellemeyi belgeye uygula (sunucunun yapacağı gibi) */
function uygula(x, u){ x = JSON.parse(JSON.stringify(x)); Object.entries(u || {}).forEach(([k, v]) => { const p = k.split("."); let o = x; p.slice(0, -1).forEach(s => { o[s] = o[s] && typeof o[s] === "object" ? o[s] : {}; o = o[s]; }); const s = p[p.length - 1];
  if (v === SIL) delete o[s]; else if (v && v.inc !== undefined) o[s] = (o[s] || 0) + v.inc; else o[s] = v; }); return x; }
const ogr = () => ({ gunluk: { "2026-12-01": 100 }, weeks: { "2026-11-30": { "1": [{ id: "p", t: "Problem", dk: 10 }, { id: "q", t: "Paragraf" }] } } });

test("sunucu ve telefon aynı mantığı kullanır (dosyalar birebir aynı)", () => {
  assert.equal(readFileSync(new URL("../functions/sayac.js", import.meta.url), "utf8"), readFileSync(new URL("../public/sayac-isle.js", import.meta.url), "utf8"));
});

test("bekleyen kayıt günün ve görevin süresine eklenir, sayaç kapanır", () => {
  const bas = ms("2026-12-01T14:00:00");
  const x = { ...ogr(), timer: { start: bas, task: { id: "p", date: "2026-12-01" } }, sayacBekleyen: { [bas]: { parca: { "2026-12-01": 40 }, gorev: { id: "p", date: "2026-12-01" } } } };
  const y = uygula(x, sayacIsle(x, null, H()));
  assert.equal(y.gunluk["2026-12-01"], 140); assert.equal(y.weeks["2026-11-30"]["1"][0].dk, 50); assert.equal(y.timer, null);
  assert.deepEqual(y.sayacBekleyen, {}); assert.ok(y.sayacIslenen[String(bas)]);
});

test("aynı sayacı iki cihaz kapatırsa süre bir kez eklenir", () => {
  const bas = ms("2026-12-01T14:00:00"), rec = { parca: { "2026-12-01": 40 } };
  let x = { ...ogr(), timer: { start: bas }, sayacBekleyen: { [bas]: rec } };
  x = uygula(x, sayacIsle(x, null, H()));
  x.sayacBekleyen = { [bas]: rec }; /* ikinci cihazın gecikmeli kaydı */
  x = uygula(x, sayacIsle(x, null, H()));
  assert.equal(x.gunluk["2026-12-01"], 140); assert.deepEqual(x.sayacBekleyen, {});
});

test("işlenecek bir şey yoksa yazma yapılmaz (sonsuz tetiklenme olmaz)", () => {
  assert.equal(sayacIsle({ ...ogr(), timer: { start: 5 } }, { timer: { start: 5 } }, H()), null);
  assert.equal(sayacIsle(ogr(), null, H()), null);
});

test("başka sayacın bekleyen kaydı yeni çalışan sayacı kapatmaz", () => {
  const eski = ms("2026-12-01T09:00:00"), yeni = ms("2026-12-01T14:00:00");
  const x = { ...ogr(), timer: { start: yeni }, sayacBekleyen: { [eski]: { parca: { "2026-12-01": 30 } } } };
  const y = uygula(x, sayacIsle(x, { timer: { start: eski } }, H())); /* kayıt yazıldığında eski sayaç açıktı, yeni sayaç hemen ardından yazıldı */
  assert.equal(y.timer.start, yeni); assert.equal(y.gunluk["2026-12-01"], 130);
});

test("eski kopyadan 'Başla' çalışan sayacın üstüne yazarsa ezilen sayacın süresi kurtarılır", () => {
  const eski = ms("2026-12-01T13:00:00"), yeni = ms("2026-12-01T14:00:00");
  const once = { ...ogr(), timer: { start: eski, task: { id: "q", date: "2026-12-01" } } }, x = { ...ogr(), timer: { start: yeni } };
  const y = uygula(x, sayacIsle(x, once, H()));
  assert.equal(y.gunluk["2026-12-01"], 160); assert.equal(y.weeks["2026-11-30"]["1"][1].dk, 60); assert.equal(y.timer.start, yeni);
  /* aynı olay ikinci kez gelirse yeniden eklenmez */
  assert.equal(sayacIsle(y, once, H()), null);
});

test("durdurup hemen yenisini başlatınca (kayıt var) ezilme sayılmaz, süre bir kez eklenir", () => {
  const eski = ms("2026-12-01T13:00:00"), yeni = ms("2026-12-01T14:00:00");
  const once = { ...ogr(), timer: { start: eski } }, x = { ...ogr(), timer: { start: yeni }, sayacBekleyen: { [eski]: { parca: { "2026-12-01": 60 } } } };
  const y = uygula(x, sayacIsle(x, once, H()));
  assert.equal(y.gunluk["2026-12-01"], 160); assert.equal(y.timer.start, yeni);
});

test("gün 04.00'te değişir (Türkiye saati): gece yarısı bölünmez, 04.00'ü geçen kısım yeni güne yazılır, tavan uygulanır", () => {
  assert.deepEqual(sayacParca(ms("2026-11-30T23:20:00"), ms("2026-12-01T01:00:00")), { "2026-11-30": 100 });
  assert.deepEqual(sayacParca(ms("2026-12-01T03:20:00"), ms("2026-12-01T05:00:00")), { "2026-11-30": 40, "2026-12-01": 60 });
  assert.deepEqual(sayacParca(ms("2026-12-01T03:20:00"), ms("2026-12-01T09:00:00"), 240), { "2026-11-30": 40, "2026-12-01": 200 });
});

test("sayaç başka yolla zaten kapatılmışsa (eski sürüm) geç gelen kayıt süreyi ikinci kez eklemez", () => {
  const bas = ms("2026-12-04T14:48:00");
  /* eski sürüm süreyi kendisi ekleyip sayacı kapattı; sonra yeni sürüm (eski ekran) aynı sayaç için kayıt yazdı */
  const x = { ...ogr(), timer: null, sayacBekleyen: { [bas]: { parca: { "2026-12-01": 240 } } } };
  const y = uygula(x, sayacIsle(x, { ...ogr(), timer: null }, H()));
  assert.equal(y.gunluk["2026-12-01"], 100); assert.deepEqual(y.sayacBekleyen, {}); assert.ok(y.sayacIslenen[String(bas)]);
});

test("çevrimdışı durdurulup sonra gönderilen kayıt (sayaç hâlâ açık) eklenir", () => {
  const bas = ms("2026-12-01T13:00:00");
  const x = { ...ogr(), timer: { start: bas }, sayacBekleyen: { [bas]: { parca: { "2026-12-01": 55 } } } };
  assert.equal(uygula(x, sayacIsle(x, { timer: { start: bas } }, H())).gunluk["2026-12-01"], 155);
});

test("bozuk kayıt değerleri yok sayılır", () => {
  const x = { ...ogr(), timer: { start: 1 }, sayacBekleyen: { "1": { parca: { "bozuk": 30, "2026-12-01": -5, "2026-12-02": "abc" } }, "2": null } };
  const y = uygula(x, sayacIsle(x, null, H()));
  assert.equal(y.gunluk["2026-12-01"], 100); assert.deepEqual(y.sayacBekleyen, {});
});

test("14 günden eski işlenmiş anahtarlar temizlenir", () => {
  const x = { ...ogr(), sayacIslenen: { "1": Date.parse("2026-11-01"), "2": Date.parse("2026-11-30") }, sayacBekleyen: { "3": { parca: {} } } };
  const y = uygula(x, sayacIsle(x, null, H()));
  assert.deepEqual(Object.keys(y.sayacIslenen).sort(), ["2", "3"]);
});

test("ekranda bekleyen süre gösterilir, işlenince çift sayılmaz", () => {
  const x = { sayacBekleyen: { "7": { parca: { "2026-12-01": 25 }, gorev: { id: "p" } } }, sayacIslenen: {} };
  assert.equal(bekleyenGunDk(x, "2026-12-01"), 25); assert.equal(bekleyenGorevDk(x, "p"), 25);
  x.sayacIslenen["7"] = 1; assert.equal(bekleyenGunDk(x, "2026-12-01"), 0);
});

test("oturum kaydı: sayacın başlangıç/bitiş saati, dersi ve görevi güne yazılır (saat kadranı)", () => {
  const bas = ms("2026-12-01T14:00:00");
  const x = { ...ogr(), timer: { start: bas, task: { id: "p", date: "2026-12-01" } }, sayacBekleyen: { [bas]: { parca: { "2026-12-01": 40 }, gorev: { id: "p", date: "2026-12-01" }, ders: "mat" } } };
  const y = uygula(x, sayacIsle(x, null, H()));
  assert.deepEqual(y.oturum["2026-12-01"][String(bas)], { b: bas, s: bas + 40 * 60000, d: "mat", g: "p" });
  /* ikinci kez işlenmez, oturum tekrar yazılmaz */
  y.sayacBekleyen = { [bas]: x.sayacBekleyen[bas] }; const u2 = sayacIsle(y, null, H());
  assert.ok(!Object.keys(u2).some(k => k.startsWith("oturum.2026-12-01.")));
});

test("oturum kaydı: gün sınırını geçen sayaç iki güne iki parça olarak yazılır, ders yoksa null", () => {
  const bas = ms("2026-12-02T03:30:00"), parca = sayacParca(bas, ms("2026-12-02T04:45:00"));
  const x = { gunluk: {}, timer: { start: bas }, sayacBekleyen: { [bas]: { parca } } };
  const y = uygula(x, sayacIsle(x, null, H(ms("2026-12-02T05:00:00"))));
  const a = y.oturum["2026-12-01"][String(bas)], b = y.oturum["2026-12-02"][String(bas)];
  assert.equal((a.s - a.b) / 60000, 30); assert.equal((b.s - b.b) / 60000, 45); assert.equal(b.b, ms("2026-12-02T04:00:00")); assert.equal(a.d, null);
});

test("oturum kaydı: ezilen sayacın oturumu da kurtarılır; eski oturum günleri temizlenir", () => {
  const a = ms("2026-12-01T10:00:00"), b = ms("2026-12-01T11:00:00");
  const once = { gunluk: {}, timer: { start: a, ders: "fiz" } }, x = { gunluk: {}, timer: { start: b }, oturum: { "2026-07-01": { "1": { b: 1, s: 2 } } } };
  const u = sayacIsle(x, once, H(ms("2026-12-01T11:00:00"))), y = uygula(x, u);
  assert.equal(y.oturum["2026-12-01"][String(a)].d, "fiz"); assert.equal(y.gunluk["2026-12-01"], 60);
  assert.equal(u["oturum.2026-07-01"], SIL, "120 günden eski oturum günü silinir");
});

/* 19 Aralık 2026: bekçinin süre yazmadan kapattığı sayaç (sayacBekci); internetsiz telefondan gelen gerçek kayıt yine işlenir */
test("bekçinin kapattığı sayacın sonradan gelen gerçek kaydı işlenir, bir kez", () => {
  const H = { sil: () => "SIL", inc: n => ({ inc: n }), simdi: Date.parse("2026-12-18T14:00:00Z") };
  const k = String(Date.parse("2026-12-18T08:00:00Z")), x = { timer: null, sayacBekci: { [k]: { at: H.simdi - 3600e3, d: "2026-12-18" } }, sayacBekleyen: { [k]: { parca: { "2026-12-18": 223 } } } };
  const u = sayacIsle(x, { timer: null }, H);
  assert.deepEqual(u["gunluk.2026-12-18"], { inc: 223 }); assert.equal(u[`sayacBekci.${k}`], "SIL"); assert.equal(u[`sayacIslenen.${k}`], H.simdi);
  const x2 = { timer: null, sayacIslenen: { [k]: H.simdi }, sayacBekleyen: { [k]: { parca: { "2026-12-18": 223 } } } };
  assert.equal((sayacIsle(x2, { timer: null }, H) || {})["gunluk.2026-12-18"], undefined, "ikinci kez eklenmez");
});
test("bekçi kaydı olmayan, kapanmış sayacın geç kaydı eskisi gibi eklenmez", () => {
  const H = { sil: () => "SIL", inc: n => ({ inc: n }), simdi: Date.parse("2026-12-18T14:00:00Z") }, k = "1797500000000";
  const u = sayacIsle({ timer: null, sayacBekleyen: { [k]: { parca: { "2026-12-18": 60 } } } }, { timer: null }, H);
  assert.equal(u["gunluk.2026-12-18"], undefined);
});
test("eski bekçi kayıtları 14 günde temizlenir", () => {
  const H = { sil: () => "SIL", inc: n => ({ inc: n }), simdi: Date.parse("2026-12-30T00:00:00Z") };
  const u = sayacIsle({ sayacBekci: { "1": { at: Date.parse("2026-12-01T00:00:00Z"), d: "2026-12-01" }, "2": { at: H.simdi - 864e5, d: "2026-12-29" } } }, {}, H);
  assert.equal(u["sayacBekci.1"], "SIL"); assert.equal(u["sayacBekci.2"], undefined);
});
