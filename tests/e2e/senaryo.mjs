// Senaryo testleri: son haftalarda yaşanan veri hatalarının tekrar etmediğini demo modunda dener.
// "Sunucu" = localStorage'daki demo veritabanı; "eski kopya" = sayfanın bellekteki verisi değişikliği henüz görmemiş hâli.
// Çalıştırma: node tests/e2e/senaryo.mjs
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const KOK = fileURLToPath(new URL("../../public/", import.meta.url));
const TUR = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png" };
const sunucu = createServer(async (q, r) => {
  try { let p = decodeURIComponent(new URL(q.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
    const f = normalize(join(KOK, p)); if (!f.startsWith(KOK)) throw 0;
    const veri = await readFile(f); r.writeHead(200, { "content-type": TUR[extname(f)] || "application/octet-stream" }); r.end(veri);
  } catch { r.writeHead(404); r.end(); }
});
await new Promise(ok => sunucu.listen(0, ok));
const ADRES = `http://localhost:${sunucu.address().port}/?demo=1`, K = "students/demo1";
const b = await chromium.launch();
const sonuc = [];
const sina = async (ad, fn) => { try { const m = await fn(); sonuc.push([ad, true, m || ""]); } catch (e) { sonuc.push([ad, false, String(e.message || e)]); } };
const esit = (x, y, m) => { if (JSON.stringify(x) !== JSON.stringify(y)) throw new Error(`${m}: beklenen ${JSON.stringify(y)}, gelen ${JSON.stringify(x)}`); };

async function ac(ctx) {
  const pg = await (ctx || await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Istanbul", locale: "tr-TR" })).newPage();
  await pg.context().route(u => !u.href.startsWith("http://localhost"), r => r.abort());
  const hata = []; pg.on("pageerror", e => hata.push(e.message));
  await pg.goto(ADRES); await pg.waitForTimeout(700);
  const g = await pg.$$("input"); if (g.length >= 2) { await g[0].fill("demo"); await g[1].fill("123456"); await pg.keyboard.press("Enter"); }
  await pg.waitForTimeout(1500); await pg.evaluate(() => document.querySelectorAll(".turov").forEach(e => e.remove()));
  pg.hata = hata; return pg;
}
const act = (pg, a, ek = {}) => pg.evaluate(([a, ek]) => { const e = document.createElement("button"); e.dataset.act = a; Object.assign(e.dataset, ek); document.body.appendChild(e); e.click(); e.remove(); }, [a, ek]);
/* Uygulamanın günü 04.00'te değişir (15 Aralık 2026): "bugün" ve günün başlangıcı buna göre */
const bugun = pg => pg.evaluate(() => { const x = new Date(Date.now() - 4 * 3600e3); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); });
const sunucuOku = (pg) => pg.evaluate(K => JSON.parse(localStorage.getItem("mockDb"))[K], K);
/* sunucuda değiştir ama sayfaya haber verme (başka cihaz yazdı, bu cihaz henüz görmedi) */
const sessizYaz = (pg, fn) => pg.evaluate(([K, fn]) => { const d = window.__db[K]; new Function("d", fn)(d); localStorage.setItem("mockDb", JSON.stringify(window.__db)); }, [K, fn]);
const bildir = pg => pg.evaluate(() => (window.__fsl || []).forEach(l => l()));
const sayacBaslat = async (pg, dkOnce, gece) => { await act(pg, "tstart"); await pg.waitForTimeout(900);
  await pg.evaluate(([K, dk, gece]) => { const g0 = new Date(Date.now() - 4 * 3600e3); g0.setHours(4, 0, 0, 0); window.__db[K].timer.start = (gece ? g0.getTime() : Date.now()) - dk * 60000; localStorage.setItem("mockDb", JSON.stringify(window.__db)); window.__fsl.forEach(l => l()); }, [K, dkOnce, !!gece]);
  await pg.waitForTimeout(900); };

await sina("Kronometre: başka cihazın eklediği süre silinmez", async () => {
  const pg = await ac(), t = await bugun(pg); await sayacBaslat(pg, 30);
  const g0 = ((await sunucuOku(pg)).gunluk || {})[t] || 0;
  await sessizYaz(pg, `d.gunluk=d.gunluk||{}; d.gunluk["${t}"]=(d.gunluk["${t}"]||0)+100;`);
  await act(pg, "tstop"); await pg.waitForTimeout(1500);
  esit((await sunucuOku(pg)).gunluk[t], g0 + 130, "günün toplamı"); await pg.context().close();
});

await sina("Kronometre: iki cihaz aynı sayacı kapatınca süre bir kez eklenir", async () => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Istanbul", locale: "tr-TR" });
  const p1 = await ac(ctx), t = await bugun(p1); await sayacBaslat(p1, 50);
  await p1.evaluate(() => localStorage.setItem("zk-cihaz", "ikinci-cihaz")); /* ikinci sayfa başka bir cihaz olsun */
  const p2 = await ac(ctx); const g0 = ((await sunucuOku(p1)).gunluk || {})[t] || 0;
  await act(p1, "tstop"); await p1.waitForTimeout(1500);
  await p2.evaluate(() => { window.__db = JSON.parse(localStorage.getItem("mockDb")); });
  await act(p2, "tstop"); await p2.waitForTimeout(1500);
  const s = await sunucuOku(p2); esit(s.gunluk[t], g0 + 50, "günün toplamı"); esit(s.timer, null, "sayaç"); await ctx.close();
});

await sina("Kronometre: durdurup uygulamayı hemen kapatınca kayıt kaybolmaz, sayaç geri gelmez", async () => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Istanbul", locale: "tr-TR" });
  const pg = await ac(ctx), t = await bugun(pg); await sayacBaslat(pg, 40);
  const g0 = ((await sunucuOku(pg)).gunluk || {})[t] || 0;
  await pg.evaluate(() => { window.__txAsili = true; }); /* sunucuya soran işlem hiç bitmesin */
  await act(pg, "tstop"); await pg.waitForTimeout(300); await pg.close(); /* hemen kapat */
  const p2 = await ac(ctx); const s = await sunucuOku(p2);
  esit([s.gunluk[t], s.timer], [g0 + 40, null], "süre ve sayaç"); await ctx.close();
});

await sina("Program: işaretleyip uygulamayı hemen arka plana atınca işaret kaybolmaz", async () => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Istanbul", locale: "tr-TR" });
  const pg = await ac(ctx); await act(pg, "go", { v: "program" }); await pg.waitForTimeout(800);
  const h = await pg.evaluate(() => { const e = document.querySelector('[data-act="tick"]'); return { id: e.dataset.id, date: e.dataset.date, on: e.getAttribute("aria-pressed") === "true" }; });
  const yer = await pg.evaluate(([K, id]) => { const W = window.__db[K].weeks; for (const w in W) for (const i in W[w]) if ((W[w][i] || []).some(x => x.id === id)) return [w, i]; }, [K, h.id]);
  await act(pg, "tick", h);
  await pg.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
  await pg.waitForTimeout(150); await pg.close(); /* yarım saniyelik bekleme dolmadan kapandı */
  const p2 = await ac(ctx); const it = (await sunucuOku(p2)).weeks[yer[0]][yer[1]].find(x => x.id === h.id);
  esit(!!it.done, !h.on, "işaret"); await ctx.close();
});

await sina("Kronometre: aynı bilgisayarda iki sekme aynı sayacı kapatınca süre bir kez eklenir", async () => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Istanbul", locale: "tr-TR" });
  const p1 = await ac(ctx), t = await bugun(p1); await sayacBaslat(p1, 35); const p2 = await ac(ctx);
  const g0 = ((await sunucuOku(p1)).gunluk || {})[t] || 0;
  await act(p1, "tstop"); await p1.waitForTimeout(800);
  await p2.evaluate(() => { window.__db = JSON.parse(localStorage.getItem("mockDb")); }); /* p2'nin ekranı hâlâ eski: sayaç çalışıyor */
  await act(p2, "tstop"); await p2.waitForTimeout(1200);
  const s = await sunucuOku(p2); esit([s.gunluk[t], s.timer], [g0 + 35, null], "süre ve sayaç"); await ctx.close();
});

await sina("Kronometre: eski kopyadan 'Başla'ya basınca çalışan sayacın süresi kaybolmaz", async () => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Istanbul", locale: "tr-TR" });
  const p2 = await ac(ctx); /* telefon: sayaç başlamadan önce açılmış, sonra güncelleme almamış (eski kopya) */
  await p2.evaluate(() => localStorage.setItem("zk-cihaz", "bilgisayar"));
  const p1 = await ac(ctx), t = await bugun(p1); await sayacBaslat(p1, 45);
  const g0 = ((await sunucuOku(p1)).gunluk || {})[t] || 0, eski = (await sunucuOku(p1)).timer.start;
  if (await p2.evaluate(K => !!window.__db[K].timer, K)) throw new Error("test kurulamadı: telefon sayacı görüyor");
  await act(p2, "tstart"); await p2.waitForTimeout(1500);
  const s = await sunucuOku(p2);
  if (!s.timer || s.timer.start === eski) throw new Error("yeni sayaç başlamadı");
  esit(s.gunluk[t], g0 + 45, "ezilen sayacın süresi"); await ctx.close();
});

await sina("Kronometre: sunucu kaydı geç işlese de ekrandaki süre düşmez, sonra çift sayılmaz", async () => {
  const pg = await ac(), t = await bugun(pg); await sayacBaslat(pg, 50);
  const ekran = () => pg.evaluate(() => { const e = document.createElement("button"); e.dataset.act = "go"; e.dataset.v = "kronometre"; document.body.appendChild(e); e.click(); e.remove(); return (document.querySelector("#root") || document.body).innerText; });
  await pg.evaluate(() => { window.__sunucuYok = true; }); /* sunucu henüz işlemedi (ör. internet yok) */
  const g0 = ((await sunucuOku(pg)).gunluk || {})[t] || 0;
  await act(pg, "tstop"); await pg.waitForTimeout(800); await bildir(pg); await pg.waitForTimeout(600);
  const s1 = await sunucuOku(pg); esit([s1.gunluk[t] || 0, Object.keys(s1.sayacBekleyen || {}).length, s1.timer && s1.timer.start ? "açık" : null], [g0, 1, "açık"], "sunucu henüz işlemedi");
  const once = await ekran();
  if (/çalışıyorsun/.test(once)) throw new Error("ekranda sayaç hâlâ çalışıyor görünüyor");
  await pg.evaluate(K => { window.__sunucuYok = false; window.__sunucuIsle(K); }, K); await pg.waitForTimeout(800);
  const s2 = await sunucuOku(pg); esit([s2.gunluk[t], Object.keys(s2.sayacBekleyen || {}).length, s2.timer], [g0 + 50, 0, null], "işlenince");
  const sonra = await ekran(); const sure = x => (x.match(/\d+s \d+dk|\d+dk/g) || []).join("|");
  esit(sure(sonra), sure(once), "ekrandaki süreler (işlenmeden önce ve sonra aynı olmalı)"); await pg.context().close();
});

await sina("Kronometre: cihaz saati 3 saat geri olsa da süre doğru hesaplanır", async () => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Istanbul", locale: "tr-TR" });
  await ctx.addInitScript(() => { const gercek = Date.now.bind(Date); Date.now = () => gercek() - 3 * 3600e3; });
  const pg = await ac(ctx); await pg.waitForTimeout(800);
  const t = await pg.evaluate(() => { const x = new Date(Date.now() + 3 * 3600e3 - 4 * 3600e3); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); });
  await act(pg, "tstart"); await pg.waitForTimeout(900);
  const g0 = ((await sunucuOku(pg)).gunluk || {})[t] || 0;
  await pg.evaluate(K => { window.__db[K].timer.start = Date.now() + 3 * 3600e3 - 30 * 60000; localStorage.setItem("mockDb", JSON.stringify(window.__db)); window.__fsl.forEach(l => l()); }, K);
  await pg.waitForTimeout(800); await act(pg, "tstop"); await pg.waitForTimeout(1200);
  const s = await sunucuOku(pg); const dk = (s.gunluk[t] || 0) - g0;
  if (Math.abs(dk - 30) > 1) throw new Error(`kaydedilen ${dk} dk, beklenen 30`); await ctx.close();
});

await sina("Kronometre: görev sayacı 'Bitirdim' ile kapanınca görevin süresi ve işareti doğru yazılır", async () => {
  const pg = await ac(), t = await bugun(pg); await act(pg, "go", { v: "program" }); await pg.waitForTimeout(800);
  const h = await pg.evaluate(() => { const e = document.querySelector('[data-act="tgbasla"]'); return e ? { id: e.dataset.id, date: e.dataset.date } : null; });
  if (!h) return "başlatılabilir görev yok, atlandı";
  const yer = await pg.evaluate(([K, id]) => { const W = window.__db[K].weeks; for (const w in W) for (const i in W[w]) if ((W[w][i] || []).some(x => x.id === id)) return [w, i]; }, [K, h.id]);
  const s0 = await sunucuOku(pg), dk0 = (s0.weeks[yer[0]][yer[1]].find(x => x.id === h.id).dk) || 0, g0 = (s0.gunluk || {})[t] || 0;
  await act(pg, "tgbasla", h); await pg.waitForTimeout(900);
  await pg.evaluate(K => { window.__db[K].timer.start = Date.now() - 25 * 60000; localStorage.setItem("mockDb", JSON.stringify(window.__db)); window.__fsl.forEach(l => l()); }, K);
  await pg.waitForTimeout(800); await act(pg, "tgbitir", { v: "bitti" }); await pg.waitForTimeout(1500);
  const s = await sunucuOku(pg), it = s.weeks[yer[0]][yer[1]].find(x => x.id === h.id);
  esit([it.dk, !!it.done, s.gunluk[t], s.timer], [dk0 + 25, true, g0 + 25, null], "görev süresi, işaret, gün, sayaç"); await pg.context().close();
});

await sina("Deneme: pencere açıkken uygulamadan çıkıp dönünce de deneme kaydedilir", async () => {
  const pg = await ac(); const n0 = ((await sunucuOku(pg)).denemeler || []).length;
  await act(pg, "sheet", { v: "deneme" }); await pg.waitForTimeout(600);
  await pg.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await pg.waitForTimeout(1200); /* kayıt sunucudan tazelendi */
  await (await pg.$("input[data-dy]")).fill("20"); await pg.fill("#dn-yayin", "Test Yayını");
  await pg.evaluate(() => [...document.querySelectorAll("#layer button")].find(x => /Kaydet/.test(x.textContent)).click()); await pg.waitForTimeout(1500);
  esit(((await sunucuOku(pg)).denemeler || []).length, n0 + 1, "deneme sayısı"); await pg.context().close();
});

await sina("Kronometre: gün sınırını (04.00) geçen süre iki güne bölünür", async () => {
  const pg = await ac(), t = await bugun(pg);
  const dun = await pg.evaluate(t => { const x = new Date(t + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10); }, t);
  const g0 = { ...((await sunucuOku(pg)).gunluk || {}) }; await sayacBaslat(pg, 40, true);
  const bugunDk = await pg.evaluate(() => { const g = new Date(Date.now() - 4 * 3600e3); g.setHours(4, 0, 0, 0); return Math.min(200, Math.round((Date.now() - g.getTime()) / 60000)); });
  await act(pg, "tstop"); await pg.waitForTimeout(1500); const s = await sunucuOku(pg);
  /* 17 Aralık 2026: 4 saati aşan (unutulmuş) sayaca süre yazılmaz; test saatine göre bu yol da sınanır */
  if (40 + bugunDk >= 240) { esit([s.gunluk[dun] || 0, s.gunluk[t] || 0], [g0[dun] || 0, g0[t] || 0], "4 saati aşan sayaca süre yazılmadı"); await pg.context().close(); return; }
  esit(s.gunluk[dun], (g0[dun] || 0) + 40, "dünkü kısım");
  if (Math.abs(s.gunluk[t] - ((g0[t] || 0) + bugunDk)) > 1) throw new Error(`bugünkü kısım: ${s.gunluk[t]} / beklenen ${(g0[t] || 0) + bugunDk}`);
  await pg.context().close();
});

await sina("Öğrenci uygulamayı öne getirince başka cihazdaki süre görünür", async () => {
  const pg = await ac(), t = await bugun(pg); await act(pg, "go", { v: "program" }); await pg.waitForTimeout(800);
  await sessizYaz(pg, `d.gunluk=d.gunluk||{}; d.gunluk["${t}"]=137;`);
  if (await pg.evaluate(() => document.body.innerText.includes("2s 17dk"))) throw new Error("test kurulamadı");
  await pg.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await pg.waitForTimeout(1200);
  if (!(await pg.evaluate(() => document.body.innerText.includes("2s 17dk")))) throw new Error("tazelenmedi"); await pg.context().close();
});

await sina("Program: eski kopyada görev işaretlemek koçun yeni eklediği görevi silmez", async () => {
  const pg = await ac(); await act(pg, "go", { v: "program" }); await pg.waitForTimeout(800);
  const h = await pg.evaluate(() => { const e = document.querySelector('[data-act="tick"]'); return e ? { id: e.dataset.id, date: e.dataset.date } : null; });
  if (!h) throw new Error("işaretlenecek görev bulunamadı");
  const yer = await pg.evaluate(([K, id]) => { const W = window.__db[K].weeks; for (const w in W) for (const i in W[w]) if ((W[w][i] || []).some(x => x.id === id)) return [w, i]; return null; }, [K, h.id]);
  await sessizYaz(pg, `d.weeks["${yer[0]}"]["${yer[1]}"].push({id:"kocyeni1", t:"Koçun yeni görevi"});`);
  await act(pg, "tick", h); await pg.waitForTimeout(1500);
  const L = (await sunucuOku(pg)).weeks[yer[0]][yer[1]];
  if (!L.some(x => x.id === "kocyeni1")) throw new Error("koçun görevi silindi");
  if (!L.find(x => x.id === h.id).done === undefined) throw new Error("işaret yazılmadı");
  const ekran = await pg.evaluate(() => document.body.innerText.includes("Koçun yeni görevi"));
  await pg.context().close(); return ekran ? "ekranda da görünüyor" : "sunucuda korundu";
});

await sina("Program: aynı günün iki görevi art arda işaretlenince ikisi de yazılır (koçun görevi de korunur)", async () => {
  const pg = await ac(); await act(pg, "go", { v: "program" }); await pg.waitForTimeout(800);
  const L0 = await pg.evaluate(() => [...document.querySelectorAll('[data-act="tick"]')].map(e => ({ id: e.dataset.id, date: e.dataset.date, on: e.getAttribute("aria-pressed") === "true" })));
  const ayni = L0.filter(x => x.date === L0[0].date); if (ayni.length < 2) return "aynı günde iki görev yok, atlandı";
  const yer = await pg.evaluate(([K, id]) => { const W = window.__db[K].weeks; for (const w in W) for (const i in W[w]) if ((W[w][i] || []).some(x => x.id === id)) return [w, i]; }, [K, ayni[0].id]);
  await sessizYaz(pg, `d.weeks["${yer[0]}"]["${yer[1]}"].push({id:"kocyeni2", t:"Koçun ikinci görevi"});`);
  await act(pg, "tick", { id: ayni[0].id, date: ayni[0].date }); await act(pg, "tick", { id: ayni[1].id, date: ayni[1].date });
  await pg.waitForTimeout(2500);
  const L = (await sunucuOku(pg)).weeks[yer[0]][yer[1]], a = L.find(x => x.id === ayni[0].id), c = L.find(x => x.id === ayni[1].id);
  esit([!!a.done, !!c.done, L.some(x => x.id === "kocyeni2")], [!ayni[0].on, !ayni[1].on, true], "iki işaret + koçun görevi"); await pg.context().close();
});

await sina("Program: işaret kaldırma da birleşmeyle doğru yazılır", async () => {
  const pg = await ac(); await act(pg, "go", { v: "program" }); await pg.waitForTimeout(800);
  const h = await pg.evaluate(() => { const e = document.querySelector('[data-act="tick"]'); return { id: e.dataset.id, date: e.dataset.date, on: e.getAttribute("aria-pressed") === "true" }; });
  const yer = await pg.evaluate(([K, id]) => { const W = window.__db[K].weeks; for (const w in W) for (const i in W[w]) if ((W[w][i] || []).some(x => x.id === id)) return [w, i]; }, [K, h.id]);
  await act(pg, "tick", h); await pg.waitForTimeout(1200); await act(pg, "tick", h); await pg.waitForTimeout(1200);
  const it = (await sunucuOku(pg)).weeks[yer[0]][yer[1]].find(x => x.id === h.id);
  esit(!!it.done, h.on, "iki kez işaretleyince ilk hâline dönmeli"); await pg.context().close();
});

const KARNE_ORNEK = t => ({ okunabildi: true, belgeTuru: "karne", uyarilar: [], denemeler: [{ tur: "TYT", yayin: "3D", sinavAdi: "", tarih: t, kaynak: "ana", bolumler: { mat: { d: 37, y: 2 } }, toplam: 36.5, konudan: false, altDersler: {}, puan: null, siralama: "", emin: true, notlar: [],
  yanlislar: [{ ders: "Matematik", konu: "Sayı Problemleri", eslesen: "Sayı Problemleri", durum: "yanlis" }, { ders: "Matematik", konu: "Sayı problemleri (rutin)", eslesen: null, durum: "bos" },
    { ders: "Geometri", konu: "Garip Bir Başlık", eslesen: null, durum: "yanlis" }] }] });
const cetele = async pg => (await sunucuOku(pg)).topics || {};
const karneYukle = async (pg, ornek, kopuk) => { await pg.evaluate(([o, k]) => { window.__karneOrnek = o; window.__karneKopuk = k; }, [ornek, kopuk || 0]);
  await act(pg, "sheet", { v: "deneme" }); await pg.waitForTimeout(500);
  await pg.setInputFiles("#krn-file", { name: "karne.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 deneme") }); };

await sina("Karne: yanlış + boş çeteleye EKLENİR (5 → 7), listede olmayan konu en yakın konuya yerleşir, öğrenci değiştirebilir", async () => {
  const pg = await ac(), t = await bugun(pg);
  await sessizYaz(pg, `d.topics=d.topics||{}; d.topics["prob|Sayı Problemleri"]={...(d.topics["prob|Sayı Problemleri"]||{}), y:5};`); await bildir(pg); await pg.waitForTimeout(400);
  const g0 = ((await cetele(pg))["geo|Üçgende Açılar"] || {}).y || 0;
  await karneYukle(pg, KARNE_ORNEK(t)); await pg.waitForTimeout(2500);
  const ozet = await pg.evaluate(() => document.querySelector(".krnyk summary")?.innerText || "");
  if (!/3 eksik \(2 yanlış \+ 1 boş\) · 3 tanesi çeteleye eklenecek/.test(ozet)) throw new Error("özet: " + ozet);
  const otomatik = await pg.evaluate(() => document.querySelector('select[data-krel="0"][data-j="0"]').value);
  if (!/^geo\|/.test(otomatik)) throw new Error("listede olmayan konu en yakın geometri konusuna yerleşmedi: " + otomatik);
  await pg.selectOption('select[data-krel="0"][data-j="0"]', "geo|Üçgende Açılar"); /* öğrenci değiştirebilir */
  await act(pg, "krkaydet"); await pg.waitForTimeout(1500);
  const c = await cetele(pg); esit([c["prob|Sayı Problemleri"].y, c["geo|Üçgende Açılar"].y], [7, g0 + 1], "çetele (sayı problemleri 5+1 yanlış+1 boş, elle seçilen +1)");
  esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Karne: okurken bağlantı koparsa (telefon uyudu) sonuç sunucudan gelir, kaybolmaz", async () => {
  const pg = await ac(), t = await bugun(pg);
  await karneYukle(pg, KARNE_ORNEK(t), 2500); await pg.waitForTimeout(800);
  const bek = await pg.evaluate(() => document.querySelector(".krnload")?.innerText || "");
  if (!/okuma sürüyor/.test(bek)) throw new Error("bekleme yazısı: " + bek);
  await pg.waitForTimeout(3000);
  const acik = await pg.evaluate(() => !!document.querySelector('[data-act="krkaydet"]'));
  esit(acik, true, "sonuç ekranı açıldı"); esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Karne: sonuç beklenirken uygulama kapanıp açılırsa sonuç yine gösterilir", async () => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Istanbul", locale: "tr-TR" });
  const pg = await ac(ctx), t = await bugun(pg);
  await karneYukle(pg, KARNE_ORNEK(t), 4000); await pg.waitForTimeout(500); await pg.close(); /* uygulamayı kapat */
  const p2 = await ac(ctx); /* sunucu yazdığında p2 açık değil: belgeyi yazacak sayfa kapandı, elle yaz */
  await p2.evaluate(o => { const u = JSON.parse(localStorage.getItem("mockUser")); const j = JSON.parse(localStorage.getItem("zk-karne-is")); const db = window.__db = JSON.parse(localStorage.getItem("mockDb")); db["karneSonuc/" + u.uid] = { isId: j.isId, durum: "hazir", out: o }; localStorage.setItem("mockDb", JSON.stringify(db)); window.__fsl.forEach(l => l()); }, KARNE_ORNEK(t));
  await p2.waitForTimeout(1500);
  esit(await p2.evaluate(() => !!document.querySelector('[data-act="krkaydet"]')), true, "yeniden açınca sonuç ekranı"); esit(p2.hata, [], "JS hatası"); await ctx.close();
});

const zekCoz = async pg => { await pg.evaluate(() => { const db = window.__db = JSON.parse(localStorage.getItem("mockDb")); db["settings/main"].ai = { ...(db["settings/main"].ai || {}), acik: "herkes" }; localStorage.setItem("mockDb", JSON.stringify(db)); (window.__fsl || []).forEach(l => l()); });
  await act(pg, "go", { v: "socoz" }); await pg.waitForTimeout(500);
  await pg.fill("#szMetin", "Test sorusu: 2+2 kaçtır?"); await act(pg, "szkey", { v: "A" }); await act(pg, "szgonder"); await pg.waitForTimeout(1800); await act(pg, "szhepsi"); await pg.waitForTimeout(300); };
const sorularOku = pg => pg.evaluate(() => Object.entries(JSON.parse(localStorage.getItem("mockDb"))).filter(([k]) => k.startsWith("sorular/")).map(([k, v]) => ({ id: k.split("/")[1], ...v })));

/* tanıtım penceresi/animasyon tıklamayı kesmesin: olay doğrudan düğmeye gider; düğme yoksa hata */
const tikla = (pg, sel) => pg.evaluate(x => { const e = document.querySelector(x); if (!e) throw new Error("düğme yok: " + x); e.click(); }, sel);
const gunEkle = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const soruYaz = (pg, id, alan) => pg.evaluate(([id, alan]) => { const db = window.__db = JSON.parse(localStorage.getItem("mockDb")); Object.assign(db["sorular/" + id], alan); localStorage.setItem("mockDb", JSON.stringify(db)); (window.__fsl || []).forEach(l => l()); }, [id, alan]);

await sina("Hata Defteri (koçluk): ZEK AI sorusu zorlukla eklenir; zor 1-14-30-60, hepsi çözülünce öğrenildi", async () => {
  const pg = await ac(), t = await bugun(pg); await act(pg, "turbitir"); await pg.waitForTimeout(300); await zekCoz(pg);
  esit(await pg.evaluate(() => document.querySelectorAll('[data-act="szsoruekle"]').length), 3, "zor/orta/kolay düğmeleri");
  await act(pg, "szsoruekle", { v: "zor" }); await pg.waitForTimeout(800);
  const L = (await sorularOku(pg)).filter(q => q.zekId); esit(L.length, 1, "soru eklendi"); const q = L[0];
  esit([q.zorluk, q.tekrarGunler, q.tekrarTarih, q.tekrarAsama], ["zor", [1, 14, 30, 60], gunEkle(t, 1), 0], "ilk tekrar ertesi gün");
  let bas = t; for (const [asama, gun] of [[1, 14], [2, 30], [3, 60]]) {
    const onceki = [1, 14, 30][asama - 1]; bas = gunEkle(t, -onceki); /* takvim günü geldi */
    await soruYaz(pg, q.id, { tekrarBas: bas, tekrarTarih: t }); await pg.waitForTimeout(300); await act(pg, "go", { v: "home" }); await pg.waitForTimeout(300);
    await tikla(pg, `.bsk .bskq[data-id="${q.id}"]`); await pg.waitForTimeout(500);
    if (await pg.$('[data-act="sqtekrar"]')) throw new Error("çözüme bakmadan sonuç soruluyor");
    await tikla(pg, '[data-act="dfcoz"]'); await pg.waitForTimeout(500); if (!(await pg.$(".dfc .szstep"))) throw new Error("çözüm defterde açılmadı");
    await tikla(pg, '[data-act="sqtekrar"][data-v="1"]'); await pg.waitForTimeout(500);
    const x = (await sorularOku(pg)).find(y => y.id === q.id); esit([x.tekrarAsama, x.tekrarTarih, x.durum], [asama, gunEkle(bas, gun), "bekliyor"], `${asama + 1}. tekrar ${gun}. gün`); }
  await soruYaz(pg, q.id, { tekrarTarih: t }); await pg.waitForTimeout(300); await act(pg, "go", { v: "sorular" }); await pg.waitForTimeout(300); await tikla(pg, '[data-act="dfbugun"]'); await pg.waitForTimeout(300); await tikla(pg, '[data-act="dfcoz"]'); await pg.waitForTimeout(400); await tikla(pg, '[data-act="sqtekrar"][data-v="1"]'); await pg.waitForTimeout(500);
  const son = (await sorularOku(pg)).find(y => y.id === q.id); esit([son.durum, son.tekrarTarih], ["cozuldu", null], "dört tekrar sonrası öğrenildi");
  esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Hata Defteri (koçluk): 'yine yapamadım' baştan başlatır; çözüm ZEK AI'da ve geçmişten açılır", async () => {
  const pg = await ac(), t = await bugun(pg); await act(pg, "turbitir"); await pg.waitForTimeout(300); await zekCoz(pg); await act(pg, "szsoruekle", { v: "orta" }); await pg.waitForTimeout(800);
  const q = (await sorularOku(pg)).find(x => x.zekId); esit(q.tekrarGunler, [4, 24, 60], "orta günleri");
  await soruYaz(pg, q.id, { tekrarTarih: t, tekrarAsama: 1 }); await pg.waitForTimeout(300); await act(pg, "sheet", { v: "soru", id: q.id }); await pg.waitForTimeout(400);
  await tikla(pg, '[data-act="dfcoz"]'); await pg.waitForTimeout(400); await tikla(pg, '[data-act="sqtekrar"][data-v="0"]'); await pg.waitForTimeout(500);
  const q2 = (await sorularOku(pg)).find(x => x.id === q.id); esit([q2.tekrarAsama, q2.tekrarTarih], [0, gunEkle(t, 4)], "baştan");
  await act(pg, "sheet", { v: "soru", id: q.id }); await pg.waitForTimeout(400); await tikla(pg, '[data-act="dfcoz"]'); await pg.waitForTimeout(400); await tikla(pg, `[data-act="szgac"][data-v="${q.zekId}"]`); await pg.waitForTimeout(800);
  const acik = await pg.evaluate(() => ({ adim: document.querySelectorAll(".szstep").length, banner: document.querySelector(".szgecmis")?.innerText || "" })); if (!acik.adim || !/çözdürdün/.test(acik.banner)) throw new Error("çözüm açılmadı: " + JSON.stringify(acik));
  await act(pg, "szdon"); await pg.waitForTimeout(300); esit(await pg.evaluate(() => !!document.querySelector(".dfk")), true, "geri dönünce aynı sayfa");
  await act(pg, "go", { v: "socoz" }); await pg.waitForTimeout(900); if (await pg.evaluate(() => document.querySelectorAll('.szgl [data-act="szgac"]').length) < 1) throw new Error("çözdürdüğüm sorular listesi boş");
  esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Hata Defteri (koçluk): eski soru kendiliğinden değişmez, zorluk seçilince takvime girer; fotoğraf ZEK AI'a gider ve çözüm deftere bağlanır", async () => {
  const pg = await ac(), t = await bugun(pg); await act(pg, "turbitir"); await pg.waitForTimeout(300); await zekCoz(pg);
  const foto = await pg.evaluate(() => { const c = document.createElement("canvas"); c.width = 300; c.height = 200; c.getContext("2d").fillRect(20, 20, 100, 50); return c.toDataURL("image/jpeg"); });
  await pg.evaluate(foto => { const db = window.__db = JSON.parse(localStorage.getItem("mockDb")), u = JSON.parse(localStorage.getItem("mockUser")).uid; db["soruFoto/eski1"] = { sid: u, data: foto }; db["sorular/eski1"] = { sid: u, ders: "Matematik", konu: "Türev", at: "2026-11-01T10:00:00.000Z", durum: "bekliyor", thumb: foto }; localStorage.setItem("mockDb", JSON.stringify(db)); (window.__fsl || []).forEach(l => l()); }, foto);
  await pg.waitForTimeout(300); await act(pg, "go", { v: "sorular" }); await pg.waitForTimeout(300); await tikla(pg, '.dfno [data-id="eski1"]'); await pg.waitForTimeout(500);
  esit((await sorularOku(pg)).find(x => x.id === "eski1").tekrarTarih, undefined, "açmak veriyi değiştirmez");
  await tikla(pg, '[data-act="dfzor"][data-v="kolay"]'); await pg.waitForTimeout(400);
  const k = (await sorularOku(pg)).find(x => x.id === "eski1"); esit([k.zorluk, k.tekrarGunler, k.tekrarTarih], ["kolay", [30, 60], gunEkle(t, 30)], "kolay günleri");
  await tikla(pg, '[data-act="dfcoz"]'); await pg.waitForTimeout(300); await tikla(pg, '[data-act="dfzek"]'); await pg.waitForTimeout(700); await act(pg, "szkey", { v: "yok" }); await act(pg, "szgonder"); await pg.waitForTimeout(2000);
  const z = (await sorularOku(pg)).filter(x => x.id === "eski1" && x.zekId); esit(z.length, 1, "çözüm soruya bağlandı"); esit(z[0].tekrarTarih, gunEkle(t, 30), "takvim aynı kaldı");
  esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Hata Defteri (kamp): kitap görünümü açılır, tekrar günleri 1-7-14 kalır", async () => {
  const pg = await (await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Istanbul", locale: "tr-TR" })).newPage(); await pg.context().route(u => !u.href.startsWith("http://localhost"), r => r.abort());
  const hata = []; pg.on("pageerror", e => hata.push(e.message)); await pg.goto(ADRES); await pg.waitForTimeout(700);
  const g = await pg.$$("input"); await g[0].fill("kamp"); await g[1].fill("123456"); await pg.keyboard.press("Enter"); await pg.waitForTimeout(1600); const t = await bugun(pg);
  await zekCoz(pg); await act(pg, "szsoruekle", { v: "zor" }); await pg.waitForTimeout(800);
  const q = (await sorularOku(pg)).find(x => x.zekId); esit([q.tekrarGunler, q.tekrarTarih], [[1, 7, 14], gunEkle(t, 1)], "kamp zor günleri");
  await soruYaz(pg, q.id, { tekrarBas: gunEkle(t, -1), tekrarTarih: t }); await pg.waitForTimeout(300); await act(pg, "go", { v: "ders" }); await pg.waitForTimeout(300); await tikla(pg, ".dfbtn"); await pg.waitForTimeout(800);
  esit(await pg.evaluate(() => /Soruyu deftere ekle/.test(document.querySelector(".dfr")?.innerText || "")), true, "rehber ilk açılışta gelir"); for (const i of [1, 2, 3, 4]) { await tikla(pg, `[data-act="dfrehber"][data-v="${i}"].pri`); await pg.waitForTimeout(150); if(process.env.CEK) await pg.screenshot({ path: `${process.env.CEK}/r${i}.png` }); } await tikla(pg, ".dfr [data-close]"); await pg.waitForTimeout(100);
  await act(pg, "go", { v: "ders" }); await act(pg, "go", { v: "sorular" }); await pg.waitForTimeout(700); esit(await pg.evaluate(() => !!document.querySelector(".dfr")), false, "rehber ikinci kez kendiliğinden gelmez");
  await tikla(pg, '[data-act="dfbugun"]'); await pg.waitForTimeout(300); await tikla(pg, '[data-act="dfcoz"]'); await pg.waitForTimeout(400); await tikla(pg, '[data-act="sqtekrar"][data-v="1"]'); await pg.waitForTimeout(500);
  const x = (await sorularOku(pg)).find(y => y.id === q.id); esit([x.tekrarAsama, x.tekrarTarih], [1, gunEkle(t, 6)], "ikinci tekrar 7. gün");
  /* fotoğraf her derste isteğe bağlı, ama fotoğraf yoksa hangi soru olduğu yazılmalı */
  const adet = async () => (await sorularOku(pg)).length, n0 = await adet(), kaydet = async () => { await tikla(pg, "#sq-kaydet"); await pg.waitForTimeout(500); };
  await act(pg, "sheet", { v: "soruekle" }); await pg.waitForTimeout(300); await kaydet(); esit(await adet(), n0, "ne fotoğraf ne yazı varsa kaydedilmez"); await pg.fill("#sq-not", "345 Matematik, sayfa 42"); await kaydet(); esit(await adet(), n0 + 1, "her derste fotoğrafsız eklenir"); await act(pg, "sheet", { v: "soruekle" }); await pg.waitForTimeout(300);
  await pg.selectOption("#sq-ders", "Paragraf"); await pg.fill("#sq-not", ""); await kaydet(); esit(await adet(), n0 + 1, "paragrafta yazı yoksa kaydedilmez"); if (process.env.CEK) await pg.screenshot({ path: process.env.CEK + "/ekle.png" });
  await pg.fill("#sq-not", "Paragrafın Ritmi, sayfa 42, 7. soru"); await kaydet(); const pq = (await sorularOku(pg)).find(y => y.ders === "Paragraf"); esit([pq && pq.fotosuz, pq && pq.tekrarTarih], [true, gunEkle(t, 1)], "paragraf fotoğrafsız eklendi");
  await act(pg, "sheet", { v: "soru", id: pq.id }); await pg.waitForTimeout(400); esit(await pg.evaluate(() => document.querySelector(".dfyer b")?.innerText), "Paragrafın Ritmi, sayfa 42, 7. soru", "defterde hangi soru olduğu yazar");
  /* kalemle çözme ve test (30 Aralık 2026): kâğıt açılır, yarım test durur, yalnız günü gelen sorular deftere işlenir */
  await pg.evaluate(() => document.querySelector("#layer [data-close]")?.click()); const bas2 = gunEkle(t, -1), onc = (await sorularOku(pg)).find(y => /345 Mat/.test(y.not || "")); await soruYaz(pg, pq.id, { tekrarBas: bas2, tekrarTarih: t }); await pg.waitForTimeout(300);
  await tikla(pg, '[data-act="dfkalem"]'); await pg.waitForSelector("#ktgor .ktpdf", { state: "attached", timeout: 6000 }); await tikla(pg, "#ktgor [data-kapat]"); await tikla(pg, '[data-act="dfkapat"]'); await pg.waitForTimeout(200);
  await tikla(pg, '[data-act="dftkur"]'); await pg.waitForTimeout(200); await tikla(pg, '[data-act="dftne"][data-v="hepsi"]'); await pg.waitForTimeout(150); await tikla(pg, '[data-act="dftbasla"]'); await pg.waitForTimeout(500); esit(await pg.evaluate(() => document.querySelectorAll(".dfts").length), 3, "testte üç soru");
  await tikla(pg, `[data-act="dftsec"][data-id="${pq.id}"][data-v="C"]`); await act(pg, "dftkapat"); await pg.waitForTimeout(150); await tikla(pg, '[data-act="dftac"]'); await pg.waitForTimeout(200); esit(await pg.evaluate(id => document.querySelector(`[data-act="dftsec"][data-id="${id}"][data-v="C"]`).getAttribute("aria-pressed"), pq.id), "true", "yarım test kaldığı yerden sürer");
  await tikla(pg, '[data-act="dftbitir"]'); await pg.waitForTimeout(150); await tikla(pg, '[data-act="dftbitir2"]'); await pg.waitForTimeout(300); esit(await pg.evaluate(() => !!document.querySelector('[data-act="dftisle"]')), false, "cevabı kontrol edilmeyen soru varken işlenmez");
  await tikla(pg, `[data-act="dftdyb"][data-id="${pq.id}"][data-v="d"]`); await pg.waitForTimeout(150); await tikla(pg, '[data-act="dftisle"]'); await pg.waitForTimeout(400); const S2 = await sorularOku(pg), p2 = S2.find(y => y.id === pq.id), o2 = S2.find(y => y.id === onc.id);
  esit(p2.tekrarAsama, 1, "doğru soru sonraki tekrara geçti"); esit([o2.tekrarAsama, o2.tekrarTarih], [onc.tekrarAsama, onc.tekrarTarih], "günü gelmeyen soru değişmedi");
  esit(hata, [], "JS hatası"); await pg.context().close();
});

await sina("Koç: AI panelinde öğrencinin sorusuna dokununca çözümü salt okunur açılır", async () => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Istanbul", locale: "tr-TR" });
  const pg = await ac(ctx); await zekCoz(pg); await pg.close(); /* aynı tarayıcı (aynı demo verisi), öğrenci çıkış yapar, koç girer */
  const kp = await ctx.newPage(); const hata = []; kp.on("pageerror", e => hata.push(e.message));
  await kp.goto(ADRES); await kp.evaluate(() => localStorage.removeItem("mockUser")); await kp.reload(); await kp.waitForTimeout(700);
  const g = await kp.$$("input"); await g[0].fill("zekacademy"); await g[1].fill("demo1234"); await kp.keyboard.press("Enter"); await kp.waitForTimeout(1500);
  await kp.evaluate(() => document.querySelectorAll(".turov").forEach(e => e.remove()));
  await act(kp, "go", { v: "aipanel" }); await kp.waitForTimeout(1200);
  const id = await kp.evaluate(() => document.querySelector('.aip-q[data-act="szgac"]')?.dataset.v); if (!id) throw new Error("panelde tıklanır soru yok");
  await kp.click(`.aip-q[data-v="${id}"]`); await kp.waitForTimeout(900);
  const d = await kp.evaluate(() => ({ adim: document.querySelectorAll(".szstep").length, anlamadim: document.querySelectorAll('[data-act="szadim"]').length, sor: !!document.querySelector("#szSor"), banner: document.querySelector(".szgecmis")?.innerText || "" }));
  esit([d.adim > 0, d.anlamadim, d.sor, /çözdürdü/.test(d.banner)], [true, 0, false, true], "koç salt okunur görür");
  esit(hata, [], "JS hatası"); await ctx.close();
});

const pilotAc = (pg, ac_ = true) => pg.evaluate(a => { const db = window.__db = JSON.parse(localStorage.getItem("mockDb")), u = JSON.parse(localStorage.getItem("mockUser")).uid; db["settings/main"].calismaMod = "pilot"; db["settings/main"].calismaPilot = a ? [u] : []; db["students/" + u].oturum = {}; /* demodaki örnek oturumlar testi karıştırmasın */ localStorage.setItem("mockDb", JSON.stringify(db)); (window.__fsl || []).forEach(l => l()); }, ac_);

await sina("Yeni çalışma ekranı yalnız deneme öğrencisinde görünür", async () => {
  const pg = await ac(); await pilotAc(pg, false); await pg.waitForTimeout(400); await act(pg, "go", { v: "kronometre" }); await pg.waitForTimeout(400);
  esit(await pg.evaluate(() => !!document.querySelector("#kadran")), false, "deneme öğrencisi değilken kadran yok");
  await pilotAc(pg); await pg.waitForTimeout(500); await act(pg, "go", { v: "kronometre" }); await pg.waitForTimeout(400);
  esit(await pg.evaluate(() => !!document.querySelector("#kadran svg")), true, "deneme öğrencisinde kadran var");

  esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Kadran: kronometre oturumu dersiyle kaydedilir; en uzun odak ve ders dağılımı görünür", async () => {
  const pg = await ac(), t = await bugun(pg); await pilotAc(pg); await pg.waitForTimeout(400);
  await act(pg, "go", { v: "kronometre" }); await act(pg, "kders", { v: "mat" }); await sayacBaslat(pg, 50);
  await act(pg, "tstop"); await pg.waitForTimeout(1800);
  const o = Object.values(((await sunucuOku(pg)).oturum || {})[t] || {}); esit([o.length, o[0] && o[0].d, o[0] && Math.round((o[0].s - o[0].b) / 60000)], [1, "mat", 50], "oturum");
  await act(pg, "go", { v: "kronometre" }); await pg.waitForTimeout(500);
  const v = await pg.evaluate(() => ({ yay: document.querySelectorAll("#kadran svg path").length, mini: document.querySelector(".kdmini")?.innerText.replace(/\s+/g, " "), dd: document.querySelector(".ddleg")?.innerText || "" }));
  if (!v.yay || !/50 ?dk en uzun odak/.test(v.mini) || !/Matematik/.test(v.dd)) throw new Error(JSON.stringify(v));
  esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Elle çalışma: dün 10:00–11:30 Fizik eklenir (günün toplamına +90), çakışan eklenemez, silinince geri alınır", async () => {
  const pg = await ac(), t = await bugun(pg), dun = await pg.evaluate(t => { const x = new Date(t + "T12:00:00"); x.setDate(x.getDate() - 1); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); }, t);
  pg.on("dialog", d => d.accept()); await pilotAc(pg); await pg.waitForTimeout(400);
  const g0 = ((await sunucuOku(pg)).gunluk || {})[dun] || 0;
  const ekle = async (bas, bit) => { await act(pg, "sheet", { v: "otekle", date: dun }); await pg.waitForTimeout(300); await act(pg, "otmod", { v: "aralik" }); await pg.waitForTimeout(300); await act(pg, "otders", { v: "fiz" });
    await pg.fill('input[name="bas"]', bas); await pg.fill('input[name="bit"]', bit); await pg.click("#layer .sheet button.pri:not([data-act])"); await pg.waitForTimeout(800); };
  await ekle("10:00", "11:30");
  let x = await sunucuOku(pg), ot = Object.entries((x.oturum || {})[dun] || {});
  esit([x.gunluk[dun], ot.length, ot[0][1].elle, ot[0][1].d], [g0 + 90, 1, true, "fiz"], "elle eklendi");
  await ekle("11:00", "12:00"); const hata = await pg.evaluate(() => document.querySelector("#serr")?.innerText || "");
  if (!/zaten kayıtlı/.test(hata)) throw new Error("çakışma yakalanmadı: " + hata);
  await pg.evaluate(() => { const l = document.querySelector("#layer"); if (l) l.innerHTML = ""; });
  await act(pg, "otsil", { v: ot[0][0], date: dun }); await pg.waitForTimeout(800);
  x = await sunucuOku(pg); esit([x.gunluk[dun] || 0, Object.keys((x.oturum || {})[dun] || {}).length], [g0, 0], "silindi");
  esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Masa modu: kronometre çalışırken açılır; durdurunca kapanır ve süre kaydedilir", async () => {
  const pg = await ac(), t = await bugun(pg); await pilotAc(pg); await pg.waitForTimeout(400); await act(pg, "go", { v: "kronometre" }); await sayacBaslat(pg, 20);
  const g0 = ((await sunucuOku(pg)).gunluk || {})[t] || 0;
  await act(pg, "masaac"); await pg.waitForTimeout(1300);
  esit(await pg.evaluate(() => /odak rekoru|rekorunu/.test(document.querySelector("#masa")?.innerText || "")), true, "masa modu açık");
  await pg.click("#masa .msdur"); await pg.waitForTimeout(1800);
  esit([await pg.evaluate(() => !!document.querySelector("#masa")), (await sunucuOku(pg)).gunluk[t]], [false, g0 + 20], "kapandı, kaydedildi");
  esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Yeni çalışma ekranı varsayılan olarak herkese açık; koç kapatınca kimse görmez", async () => {
  const pg = await ac(); await pg.evaluate(() => { const db = window.__db = JSON.parse(localStorage.getItem("mockDb")); delete db["settings/main"].calismaMod; db["settings/main"].calismaPilot = []; localStorage.setItem("mockDb", JSON.stringify(db)); (window.__fsl || []).forEach(l => l()); });
  await pg.waitForTimeout(400); await act(pg, "go", { v: "kronometre" }); await pg.waitForTimeout(400);
  esit(await pg.evaluate(() => !!document.querySelector("#kadran svg")), true, "herkese açık");
  await pg.evaluate(() => { const db = window.__db = JSON.parse(localStorage.getItem("mockDb")); db["settings/main"].calismaMod = "kapali"; localStorage.setItem("mockDb", JSON.stringify(db)); (window.__fsl || []).forEach(l => l()); });
  await pg.waitForTimeout(400); await act(pg, "go", { v: "kronometre" }); await pg.waitForTimeout(400);
  esit(await pg.evaluate(() => !!document.querySelector("#kadran")), false, "kapalı"); esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Elle çalışma: 'Sadece süre' + 'Karışık' hazır seçili; saatsiz süre toplamda ve listede görünür, silinebilir", async () => {
  const pg = await ac(), t = await bugun(pg); pg.on("dialog", d => d.accept()); await pilotAc(pg); await pg.waitForTimeout(400);
  const g0 = ((await sunucuOku(pg)).gunluk || {})[t] || 0;
  await act(pg, "go", { v: "kronometre" }); await pg.waitForTimeout(300); await act(pg, "sheet", { v: "otekle", date: t }); await pg.waitForTimeout(400);
  const v = await pg.evaluate(() => ({ ilk: document.querySelector('#layer [data-act="otders"]')?.innerText.trim(), secili: document.querySelector('#layer [data-act="otders"].pri')?.dataset.v, mod: document.querySelector('#layer [data-act="otmod"][aria-pressed="true"]')?.dataset.v }));
  esit([v.ilk, v.secili, v.mod], ["Karışık", "kar", "sure"], "varsayılanlar");
  await act(pg, "otq", { v: "90" }); await pg.click("#layer .sheet button.pri:not([data-act])"); await pg.waitForTimeout(800);
  const x = await sunucuOku(pg), o = Object.entries((x.oturum || {})[t] || {}).find(([, o]) => o.saatsiz);
  esit([x.gunluk[t], o && o[1].m, o && o[1].d], [g0 + 90, 90, "kar"], "saatsiz süre eklendi");
  await act(pg, "go", { v: "kronometre" }); await pg.waitForTimeout(400);
  if (!/saati girilmeden eklendi/.test(await pg.evaluate(() => document.querySelector("#kadran")?.innerText || ""))) throw new Error("kadranda not yok");
  await act(pg, "otsil", { v: o[0], date: t }); await pg.waitForTimeout(800);
  esit(((await sunucuOku(pg)).gunluk || {})[t] || 0, g0, "silinince geri alındı"); esit(pg.hata, [], "JS hatası"); await pg.context().close();
});


/* ===== 45 Günde TYT kampı (12 Aralık 2026) ===== */
async function kampAc(ctx) {
  const pg = await (ctx || await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Istanbul", locale: "tr-TR" })).newPage();
  await pg.context().route(u => !u.href.startsWith("http://localhost"), r => r.abort());
  const hata = []; pg.on("pageerror", e => hata.push(e.message));
  await pg.goto(ADRES); await pg.waitForTimeout(700);
  const g = await pg.$$("input"); await g[0].fill("kamp"); await g[1].fill("123456"); await pg.keyboard.press("Enter"); await pg.waitForTimeout(1600);
  pg.hata = hata; return pg; }
const kampOku = pg => pg.evaluate(() => JSON.parse(localStorage.getItem("mockDb"))["kamp/kamp1"]);
const kampYaz = (pg, fn) => pg.evaluate(fn => { const db = window.__db = JSON.parse(localStorage.getItem("mockDb")); new Function("x", fn)(db["kamp/kamp1"]); localStorage.setItem("mockDb", JSON.stringify(db)); (window.__fsl || []).forEach(l => l()); }, fn);

await sina("Kamp: öğrenci kendi kamp ekranını görür, koçluk kaydı oluşmaz; adım ve test sonucu kaydedilir", async () => {
  const pg = await kampAc();
  esit(await pg.evaluate(() => !!document.querySelector(".kmozet") && /6\. Gün/.test(document.querySelector(".kmhead")?.innerText || "")), true, "Bugün kartı 6. gün");
  esit(await pg.evaluate(() => !!JSON.parse(localStorage.getItem("mockDb"))["students/kamp1"]), false, "koçluk kaydı yok");
  await act(pg, "kmisle", { g: "6", id: "2-1" }); await pg.waitForTimeout(500); /* föy: doğrudan işaretlenir */
  await act(pg, "kmisle", { g: "6", id: "2-2" }); await pg.waitForTimeout(400); /* test: sonuç sorulur */
  await pg.fill('#layer input[name="d"]', "18"); await pg.fill('#layer input[name="y"]', "4"); await pg.fill('#layer input[name="b"]', "2"); await pg.click("#sheetForm button[type=submit]"); await pg.waitForTimeout(700);
  const a = (await kampOku(pg)).kamp.adim[6]; esit([a["2-1"], a["2-2"]], [1, { d: 18, y: 4, b: 2, t: 2 }], "işaretler");
  await act(pg, "kmisle", { g: "6", id: "2-1" }); await pg.waitForTimeout(500); esit((await kampOku(pg)).kamp.adim[6]["2-1"], undefined, "işaret kaldırıldı");
  esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Kamp: gün bitmeden geçerken uyarı çıkar, onaylanınca sonraki gün açılır; program kendiliğinden ilerlemez", async () => {
  const pg = await kampAc(); await act(pg, "kmgec"); await pg.waitForTimeout(400);
  if (!/adım bitmedi/.test(await pg.evaluate(() => document.querySelector("#layer")?.innerText || ""))) throw new Error("uyarı yok");
  esit((await kampOku(pg)).kamp.gun, 6, "onaysız geçmedi");
  await pg.click("#sheetForm button[type=submit]"); await pg.waitForTimeout(700);
  const k = (await kampOku(pg)).kamp; esit([k.gun, !!(k.gecis || {})[6]], [7, true], "7. güne geçti"); esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Kamp: durakta renk sabitlenir, bloğun hata defteri açılır; sarı telafi günü, kırmızı 'Bitirdim'e kadar yeni blok açılmaz", async () => {
  const pg = await kampAc();
  await pg.evaluate(() => { const db = window.__db = JSON.parse(localStorage.getItem("mockDb")); db["sorular/hb1"] = { sid: "kamp1", ders: "Kimya", at: new Date().toISOString(), durum: "bekliyor", zorluk: "orta", tekrarGunler: [3, 14], tekrarAsama: 0, tekrarTarih: "2099-01-01" }; localStorage.setItem("mockDb", JSON.stringify(db)); });
  await kampYaz(pg, `x.kamp.gun = 9; x.kamp.blok = {};`); await pg.waitForTimeout(600);
  if (!/Bu bloğun hata defteri/.test(await pg.evaluate(() => document.body.innerText))) throw new Error("durakta hata defteri açılmadı");
  const r = (await kampOku(pg)).kamp.blok[1]; if (!r || r.renk !== "sari") throw new Error("sarı bekleniyordu: " + JSON.stringify(r));
  if (!/Rengin: Sarı/.test(await pg.evaluate(() => document.querySelector(".kmrenk")?.innerText || ""))) throw new Error("renk kartı yok");
  await act(pg, "kmgec"); await pg.waitForTimeout(300); await pg.click("#sheetForm button[type=submit]").catch(() => {}); await pg.waitForTimeout(600);
  let k = (await kampOku(pg)).kamp; esit([k.gun, k.telafi], [10, 1], "telafi günü");
  if (!/Telafi günü/.test(await pg.evaluate(() => document.querySelector(".kmhead")?.innerText || ""))) throw new Error("telafi ekranı yok");
  await act(pg, "kmeksbitir"); await pg.waitForTimeout(300); await pg.click("#sheetForm button[type=submit]").catch(() => {}); await pg.waitForTimeout(600);
  k = (await kampOku(pg)).kamp; esit([k.gun, k.telafi], [10, null], "telafi bitti");
  /* kırmızı: 2. blok neredeyse boş */
  await kampYaz(pg, `x.kamp.gun = 18; for (let g = 10; g <= 17; g++) delete x.kamp.adim[g];`); await pg.waitForTimeout(600);
  esit((await kampOku(pg)).kamp.blok[2].renk, "kirmizi", "kırmızı");
  await act(pg, "kmgec"); await pg.waitForTimeout(300); await pg.click("#sheetForm button[type=submit]").catch(() => {}); await pg.waitForTimeout(600);
  k = (await kampOku(pg)).kamp; esit([k.gun, k.kirmizi], [19, 2], "kırmızı bekliyor");
  if (!/Bitirdim/.test(await pg.evaluate(() => document.querySelector(".kmpage, .page")?.innerText || ""))) throw new Error("Bitirdim butonu yok");
  esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Kamp: hata defteri zor soru ertesi gün, sonra 1 hafta ve 2 hafta sonra gelir", async () => {
  const pg = await kampAc(), t = await bugun(pg);
  await pg.evaluate(t => { const db = window.__db = JSON.parse(localStorage.getItem("mockDb")); db["sorular/hk1"] = { sid: "kamp1", ders: "Fizik", at: t + "T10:00:00Z", durum: "bekliyor", zorluk: "zor", tekrarGunler: [1, 7, 14], tekrarAsama: 0, tekrarBas: t, tekrarTarih: t }; localStorage.setItem("mockDb", JSON.stringify(db)); (window.__fsl || []).forEach(l => l()); }, t);
  await pg.waitForTimeout(600);
  esit(await pg.evaluate(() => !!document.querySelector(".bsk")), true, "Bugün bakılacak sorular kartı");
  await act(pg, "sqtekrar", { id: "hk1", v: "1" }); await pg.waitForTimeout(600);
  const q = await pg.evaluate(() => JSON.parse(localStorage.getItem("mockDb"))["sorular/hk1"]);
  const ekle = (d, n) => { const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  esit([q.tekrarAsama, q.tekrarTarih], [1, ekle(t, 7)], "1 hafta sonra"); esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Kamp: koç panelinde kamp öğrencisi görünür, koçluk listesine karışmaz", async () => {
  const pg = await ac(); await act(pg, "logout"); await pg.waitForTimeout(700);
  const g = await pg.$$("input"); await g[0].fill("zekacademy"); await g[1].fill("demo1234"); await pg.keyboard.press("Enter"); await pg.waitForTimeout(1500);
  esit(await pg.evaluate(() => [...document.querySelectorAll("body")].some(x => /Kemal Demo/.test(x.innerText))), false, "koçluk özetinde yok");
  await act(pg, "go", { v: "kamp" }); await pg.waitForTimeout(800);
  if (!/Kemal Demo/.test(await pg.evaluate(() => document.body.innerText))) throw new Error("kamp panelinde yok");
  esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Kamp: son gün eksikli bitirilince telafi/kırmızı açılmaz; kırmızı kilitte Program'dan yeni gün işaretlenemez", async () => {
  const pg = await kampAc();
  await kampYaz(pg, "x.kamp.gun = 45; x.kamp.adim = {};"); await pg.waitForTimeout(500);
  await act(pg, "kmgec"); await pg.waitForTimeout(400); await pg.click("#sheetForm button[type=submit]"); await pg.waitForTimeout(700);
  let k = (await kampOku(pg)).kamp; esit([k.gun, k.kirmizi || null, k.telafi || null], [46, null, null], "kamp bitti, kilit yok");
  if (!/45 günü tamamladın/.test(await pg.evaluate(() => document.body.innerText))) throw new Error("bitiş ekranı yok");
  await kampYaz(pg, "x.kamp.gun = 10; x.kamp.kirmizi = 1; x.kamp.adim = {};"); await pg.waitForTimeout(500);
  await act(pg, "go", { v: "kprogram" }); await pg.waitForTimeout(500);
  const acik = await pg.evaluate(() => [...document.querySelectorAll('.kmck')].filter(b => !b.disabled && b.dataset.g === "10").length);
  esit(acik, 0, "10. gün kilitli"); esit(pg.hata, [], "JS hatası"); await pg.context().close();
});

await sina("Kamp: Temel Atma'da 'Matematikte bu aşamayı geç' onayla 45 günlük kampın 1. gününe geçirir (17 Ara 2026)", async () => {
  const pg = await kampAc();
  await kampYaz(pg, "x.kamp = { durum:'mezun', kitap:'acil', surum:'mezun_acil', matNet:3, temel:{ gun:3, bas:'2026-12-15', adim:{}, gecis:{} } }; delete x.kamp.bas; delete x.kamp.gun;");
  await pg.reload(); await pg.waitForTimeout(1500);
  esit(await pg.locator("[data-act=kmtatla]").count(), 1, "buton görünür");
  await pg.click("[data-act=kmtatla]"); await pg.waitForTimeout(400);
  esit((await kampOku(pg)).kamp.temel.bitti, undefined, "onaysız geçmedi");
  await pg.click(".sheet button[type=submit], form button[type=submit]"); await pg.waitForTimeout(600);
  const k = (await kampOku(pg)).kamp; esit([!!k.temel.atla, !!k.temel.bitti, k.gun, !!k.bas], [true, true, 1, true], "45 günlük kamp başladı");
  esit(await pg.locator("[data-act=kmtatla]").count(), 0, "buton kayboldu");
  if (pg.hata.length) throw new Error(pg.hata.join(" | "));
});
await sina("Kronometre: eksik kaydedilmiş sayaç (görev tarihi yok) Durdur ile kapanır ve süresi yazılır (17 Ara 2026, Burak)", async () => {
  const pg = await ac(); const bas = Date.now() - 25 * 60000;
  await pg.evaluate(bas => { const db = JSON.parse(localStorage.getItem("mockDb")); db["students/demo1"].timer = { start: bas, task: { id: "yokboyle" } }; localStorage.setItem("mockDb", JSON.stringify(db)); }, bas);
  await pg.reload(); await pg.waitForTimeout(1800);
  await act(pg, "tstop"); await pg.waitForTimeout(2500);
  const x = await pg.evaluate(() => JSON.parse(localStorage.getItem("mockDb"))["students/demo1"]);
  if (x.timer) throw new Error("sayaç kapanmadı: " + JSON.stringify(x.timer));
  const k = String(bas); if (!((x.sayacIslenen || {})[k] || (x.sayacBekleyen || {})[k])) throw new Error("kapanış kaydı yok");
});
await sina("Kronometre: çalışan sayaç değiştirilince sunucuya bütün olarak yazılır, alanları düşmez", async () => {
  const pg = await ac();
  await act(pg, "tstart"); await pg.waitForTimeout(1200); await act(pg, "tstop"); await pg.waitForTimeout(300); await act(pg, "tstart"); await pg.waitForTimeout(2500);
  const x = await pg.evaluate(() => JSON.parse(localStorage.getItem("mockDb"))["students/demo1"]);
  if (!x.timer || !x.timer.cid || !x.timer.cihaz) throw new Error("sayaç eksik: " + JSON.stringify(x.timer));
});
await sina("Kronometre: 4 saatten uzun unutulan sayaç kapanır, uygulama 'kaç dakika çalıştın?' diye sorar, cevap süreye yazılır (19 Ara 2026)", async () => {
  const pg = await ac(); const bas = Date.now() - 6 * 3600e3;
  const gun = await pg.evaluate(b => { const g = new Date(b - 4 * 3600e3); return g.getFullYear() + "-" + String(g.getMonth()+1).padStart(2,"0") + "-" + String(g.getDate()).padStart(2,"0"); }, bas);
  const g0 = await pg.evaluate(gun => (JSON.parse(localStorage.getItem("mockDb"))["students/demo1"].gunluk || {})[gun] || 0, gun);
  await pg.evaluate(bas => { const db = JSON.parse(localStorage.getItem("mockDb")); db["students/demo1"].timer = { start: bas, cihaz: "telefon", cid: "baska" }; localStorage.setItem("mockDb", JSON.stringify(db)); }, bas);
  await pg.reload(); await pg.waitForTimeout(3000);
  let x = await pg.evaluate(() => JSON.parse(localStorage.getItem("mockDb"))["students/demo1"]);
  if (x.timer) throw new Error("sayaç kapanmadı");
  esit(((x.gunluk || {})[gun] || 0), g0, "cevaptan önce süre yazılmadı");
  esit(!!(x.sayacBekci || {})[String(bas)], true, "bekçi kaydı");
  esit(await pg.locator(".kronsoru").count(), 1, "soru ekranı görünür");
  esit(/kaydedilmedi/.test(await pg.locator(".kronsoru").innerText()), true, "süre kaydedilmedi açıkça yazıyor");
  esit(await pg.locator(".kronsoru [data-act=kronsorusec]").count(), 4, "4 seçenek (4, 3, 2, 1 saat)");
  esit(await pg.locator(".kronsoru [data-act=kronsoru0]").innerText(), "Hiç çalışmadım, kronometreyi açık unuttum", "düğme metni");
  await pg.fill(".kronsoru [name=sa]", "1"); await pg.fill(".kronsoru [name=dk]", "30"); await pg.press(".kronsoru [name=dk]", "Enter"); await pg.waitForTimeout(1500);
  x = await pg.evaluate(() => JSON.parse(localStorage.getItem("mockDb"))["students/demo1"]);
  esit(((x.gunluk || {})[gun] || 0), g0 + 90, "cevap süreye yazıldı");
  esit(Object.keys(x.sayacBekci || {}).length, 0, "bekçi kaydı temizlendi");
  esit(await pg.locator(".kronsoru").count(), 0, "soru kapandı");
  if (pg.hata && pg.hata.length) throw new Error(pg.hata.join(" | "));
});
await sina("Kronometre: unutulan sayaç sorusu 'O gün başka çalışmadım' ile süre eklemeden kapanır; eski karttaki gün de sorulur", async () => {
  const pg = await ac();
  await pg.evaluate(() => { const db = JSON.parse(localStorage.getItem("mockDb")); const x = db["students/demo1"]; x.kronOto = "2026-12-18"; x.kronOtoSifir = true; x.timer = null; localStorage.setItem("mockDb", JSON.stringify(db)); });
  await pg.reload(); await pg.waitForTimeout(2000);
  esit(await pg.locator(".kronsoru").count(), 1, "eski kart günü de soruluyor");
  const g0 = await pg.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem("mockDb"))["students/demo1"].gunluk || {}));
  await pg.click(".kronsoru [data-act=kronsoru0]"); await pg.waitForTimeout(1200);
  const x = await pg.evaluate(() => JSON.parse(localStorage.getItem("mockDb"))["students/demo1"]);
  esit(JSON.stringify(x.gunluk || {}), g0, "süre eklenmedi"); esit([x.kronOto || null, x.kronOtoSifir || null], [null, null], "bayraklar temizlendi");
  esit(await pg.locator(".kronsoru").count(), 0, "soru kapandı");
});

await sina("Kronometre: 4 saati geçen sayaçta öğrenci 'Hepsinde çalıştım'ı seçerse 4 saat yazılır, görev adı ekranda görünür", async () => {
  const pg = await ac(); const bas = Date.now() - 5 * 3600e3;
  const gun = await pg.evaluate(b => { const g = new Date(b - 4 * 3600e3); return g.getFullYear() + "-" + String(g.getMonth()+1).padStart(2,"0") + "-" + String(g.getDate()).padStart(2,"0"); }, bas);
  const bilgi = await pg.evaluate(({bas, gun}) => { const db = JSON.parse(localStorage.getItem("mockDb")), x = db["students/demo1"]; let it = null;
    for (const w in x.weeks || {}) for (const g in x.weeks[w]) for (const t of x.weeks[w][g] || []) if (!it && t.t) it = t;
    x.timer = { start: bas, cihaz: "telefon", cid: "baska", task: it ? { id: it.id, date: gun } : null }; localStorage.setItem("mockDb", JSON.stringify(db)); return { g0: (x.gunluk || {})[gun] || 0 }; }, {bas, gun});
  await pg.reload(); await pg.waitForTimeout(3000);
  esit(await pg.locator(".kronsoru").count(), 1, "soru ekranı");
  esit(/unuttun mu/.test(await pg.locator(".kronsoru h3").innerText()), true, "başlık 'unuttun mu?'");
  await pg.locator(".kronsoru [data-act=kronsorusec]").first().evaluate(e => e.click()); await pg.waitForTimeout(1500);
  const x = await pg.evaluate(() => JSON.parse(localStorage.getItem("mockDb"))["students/demo1"]);
  esit(((x.gunluk || {})[gun] || 0) - bilgi.g0, 240, "4 saat eklendi");
  esit(Object.keys(x.sayacBekci || {}).length, 0, "bekçi kaydı temizlendi");
  esit(await pg.locator(".kronsoru").count(), 0, "soru kapandı");
});

/* ===================== Kronometre v2 · defter (20 Aralık 2026) ===================== */
const v2Ac = async (ctx, mod = "herkes") => { const pg = await ac(ctx);
  await pg.evaluate(mod => { const db = JSON.parse(localStorage.getItem("mockDb")); db["settings/main"] = { ...(db["settings/main"] || {}), kronoMod: mod }; localStorage.setItem("mockDb", JSON.stringify(db)); window.__db = db; }, mod);
  await pg.reload(); await pg.waitForTimeout(2000); await pg.evaluate(() => document.querySelectorAll(".turov").forEach(e => e.remove())); return pg; };
const dbOku = pg => pg.evaluate(() => JSON.parse(localStorage.getItem("mockDb"))["students/demo1"]);
const dbYaz = (pg, fn, arg) => pg.evaluate(([fn, arg]) => { const db = JSON.parse(localStorage.getItem("mockDb")); new Function("x", "arg", fn)(db["students/demo1"], arg); localStorage.setItem("mockDb", JSON.stringify(db)); window.__db = db; }, [fn, arg]);
const sunucuCalis = pg => pg.evaluate(() => window.__sunucuIsle("students/demo1"));
const gunOf = (pg, ms) => pg.evaluate(b => { const g = new Date(b - 4 * 3600e3); return g.getFullYear() + "-" + String(g.getMonth()+1).padStart(2,"0") + "-" + String(g.getDate()).padStart(2,"0"); }, ms);
const calisiyor = pg => pg.evaluate(() => { const e = document.createElement("button"); e.dataset.act = "go"; e.dataset.v = "kronometre"; document.body.appendChild(e); e.click(); e.remove(); return new Promise(ok => setTimeout(() => ok(!!document.querySelector("[data-act=tstop], [data-act=tgbitir]")), 400)); });

await sina("Kronometre v2: telefonda başlatılan görev sayacı bilgisayarda aynı sayaç olarak görünür; bilgisayardan durdurulunca her yerde durur, süre bir kez yazılır", async () => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Istanbul", locale: "tr-TR" });
  const p1 = await v2Ac(ctx), t = await bugun(p1);
  const g = await p1.evaluate(t => { const x = JSON.parse(localStorage.getItem("mockDb"))["students/demo1"]; for (const w in x.weeks || {}) for (const i in x.weeks[w]) for (const it of x.weeks[w][i] || []) if (it && it.t && !it.done) return { id: it.id, w, i, t: it.t }; return null; }, t);
  if (!g) throw new Error("demo görevi yok");
  await act(p1, "tgbasla", { id: g.id, date: t }); await p1.waitForTimeout(1500);
  let x = await dbOku(p1); const k = Object.keys(x.krono || {})[0];
  if (!k) throw new Error("defter satırı açılmadı"); esit([x.krono[k].g, x.krono[k].t, !!x.krono[k].cid], [g.id, 240, true], "satır: görev, tavan, cihaz");
  esit(x.timer && x.timer.start, +k, "sunucu aynası (eski sürümler için)");
  if (/mat|geo|fiz|kim|biy|türk|parag|tarih|coğ|edeb/i.test(g.t)) esit(!!x.krono[k].d, true, "görev sayacının dersi kaydedildi (Ders dağılımı)");
  /* oturum 50 dk önce başlamış olsun */
  const b0 = Date.now() - 50 * 60000; await dbYaz(p1, `const o = x.krono[arg.k]; delete x.krono[arg.k]; o.b = arg.b0; x.krono[String(arg.b0)] = o; x.timer = null;`, { k, b0 });
  await sunucuCalis(p1); const g0 = ((await dbOku(p1)).gunluk || {})[t] || 0, dk0 = await p1.evaluate(g => JSON.parse(localStorage.getItem("mockDb"))["students/demo1"].weeks[g.w][g.i].find(y => y.id === g.id).dk || 0, g);
  await p1.reload(); await p1.waitForTimeout(2000);
  await p1.evaluate(() => localStorage.setItem("zk-cihaz", "bilgisayar"));
  const p2 = await ac(ctx); await p2.waitForTimeout(1000);
  esit(await calisiyor(p2), true, "bilgisayar aynı sayacı görüyor");
  await act(p2, "tgbitir", { v: "ara" }); await p2.waitForTimeout(1500);
  x = await dbOku(p2);
  esit(Object.keys(x.krono[String(b0)].bitis || {}), ["bilgisayar"], "durdurma bilgisayarın hücresine yazıldı");
  esit((x.gunluk[t] || 0) - g0, 50, "50 dk bir kez"); esit(x.timer, null, "ayna kapandı");
  esit((x.weeks[g.w][g.i].find(y => y.id === g.id).dk || 0) - dk0, 50, "görevin süresi");
  await p1.evaluate(() => { window.__db = JSON.parse(localStorage.getItem("mockDb")); }); await bildir(p1); await p1.waitForTimeout(800); esit(await calisiyor(p1), false, "telefonda da durdu");
  await act(p1, "tstop"); await p1.waitForTimeout(1500); /* telefon da geç bastı: değişmez */
  x = await dbOku(p1); esit((x.gunluk[t] || 0) - g0, 50, "ikinci durdurma süreyi değiştirmedi");
  for (const p of [p1, p2]) if (p.hata.length) throw new Error(p.hata.join(" | "));
  await ctx.close();
});

await sina("Kronometre v2: iki cihaz internetsiz ayrı sayaç açtı; üst üste binen dakikalar bir kez sayılır", async () => {
  const pg = await v2Ac(), t = await bugun(pg), n = Date.now(), a = n - 90 * 60000, c = n - 60 * 60000;
  const g0 = ((await dbOku(pg)).gunluk || {})[t] || 0;
  await dbYaz(pg, `x.krono = { ...(x.krono||{}), [arg.a]: { b: arg.a, t: 240, bitis: { A: arg.a + 60*60000 } }, [arg.c]: { b: arg.c, t: 240, bitis: { B: arg.c + 50*60000 } } };`, { a, c });
  await sunucuCalis(pg);
  esit(((await dbOku(pg)).gunluk[t] || 0) - g0, 80, "14.00-15.00 ∪ 14.30-15.20 = 80 dk");
});

await sina("Kronometre v2: unutulan sayaç sorulur, cevap yazılır; internetsiz telefonun gerçek durdurması sonradan gelirse o geçerli olur", async () => {
  const pg = await v2Ac(), bas = Date.now() - 5 * 3600e3, gun = await gunOf(pg, bas), k = String(bas);
  await dbYaz(pg, `x.krono = { ...(x.krono||{}), [arg]: { b: +arg, t: 240, cid: "baska" } };`, k);
  const g0 = ((await dbOku(pg)).gunluk || {})[gun] || 0;
  await pg.reload(); await pg.waitForTimeout(2500);
  esit(await pg.locator(".kronsoru").count(), 1, "soru ekranı");
  esit(/unuttun mu/.test(await pg.locator(".kronsoru h3").innerText()), true, "başlık");
  esit(await calisiyor(pg), false, "sayaç çalışıyor görünmüyor");
  await pg.locator(".kronsoru [data-act=kronsorusec]", { hasText: "2 saat" }).evaluate(e => e.click()); await pg.waitForTimeout(1500);
  let x = await dbOku(pg); esit(x.krono[k].cevap.dk, 120, "cevap hücresi"); esit((x.gunluk[gun] || 0) - g0, 120, "2 saat yazıldı");
  esit(await pg.locator(".kronsoru").count(), 0, "soru kapandı");
  await dbYaz(pg, `x.krono[arg].bitis = { tel: +arg + 90*60000 };`, k); await sunucuCalis(pg);
  x = await dbOku(pg); esit((x.gunluk[gun] || 0) - g0, 90, "gerçek durdurma (90 dk) cevabın yerine geçti");
  if (pg.hata.length) throw new Error(pg.hata.join(" | "));
});

await sina("Kronometre v2: 'Hiç çalışmadım' süre yazmaz, soru kapanır", async () => {
  const pg = await v2Ac(), bas = Date.now() - 6 * 3600e3, gun = await gunOf(pg, bas), k = String(bas);
  await dbYaz(pg, `x.krono = { ...(x.krono||{}), [arg]: { b: +arg, t: 240 } };`, k);
  const g0 = ((await dbOku(pg)).gunluk || {})[gun] || 0; await pg.reload(); await pg.waitForTimeout(2500);
  await pg.click(".kronsoru [data-act=kronsoru0]"); await pg.waitForTimeout(1500);
  const x = await dbOku(pg); esit(x.krono[k].cevap.dk, 0, "cevap 0"); esit((x.gunluk[gun] || 0), g0, "süre yazılmadı");
  esit(await pg.locator(".kronsoru").count(), 0, "soru kapandı");
});

await sina("Kronometre v2: eski sürümün açtığı sayaç (timer) görünür, deftere geçer, durdurulunca bir kez sayılır", async () => {
  const pg = await v2Ac(), t = await bugun(pg), bas = Date.now() - 30 * 60000;
  await dbYaz(pg, `x.timer = { start: arg, cihaz: "tel", cid: "eski-telefon" };`, bas);
  const g0 = ((await dbOku(pg)).gunluk || {})[t] || 0; await pg.reload(); await pg.waitForTimeout(3000);
  esit(await calisiyor(pg), true, "sayaç görünüyor");
  esit(!!((await dbOku(pg)).krono || {})[String(bas)], true, "sunucu deftere geçirdi");
  await act(pg, "tstop"); await pg.waitForTimeout(1500);
  const x = await dbOku(pg); esit((x.gunluk[t] || 0) - g0, 30, "30 dk bir kez"); esit(x.timer, null, "kapandı");
  await sunucuCalis(pg); esit(((await dbOku(pg)).gunluk[t] || 0) - g0, 30, "tekrar işlemek değiştirmez");
});

await sina("Kronometre v2: eski sürüm (başka telefon) bekleyen kayıtla durdurur; yeni düzende bir kez sayılır", async () => {
  const pg = await v2Ac(), t = await bugun(pg), bas = Date.now() - 40 * 60000, k = String(bas);
  await dbYaz(pg, `x.krono = { ...(x.krono||{}), [arg]: { b: +arg, t: 240, cid: "A" } };`, k); await sunucuCalis(pg);
  const g0 = ((await dbOku(pg)).gunluk || {})[t] || 0;
  await dbYaz(pg, `x.sayacBekleyen = { [arg.k]: { parca: { [arg.t]: 40 }, at: +arg.k + 40*60000 } }; x.timer = null;`, { k, t }); await sunucuCalis(pg);
  const x = await dbOku(pg); esit((x.gunluk[t] || 0) - g0, 40, "40 dk bir kez"); esit(Object.keys(x.sayacBekleyen || {}).length, 0, "bekleyen temizlendi");
});

await sina("Kronometre v2: koç ayarı kapatınca (geri dönüş) açık sayaç eski düzende durdurulur, süre bir kez yazılır", async () => {
  const pg = await v2Ac(), t = await bugun(pg), bas = Date.now() - 20 * 60000, k = String(bas);
  await dbYaz(pg, `x.krono = { ...(x.krono||{}), [arg]: { b: +arg, t: 240, cid: "A" } };`, k); await sunucuCalis(pg);
  esit(((await dbOku(pg)).timer || {}).start, bas, "ayna");
  await pg.evaluate(() => { const db = JSON.parse(localStorage.getItem("mockDb")); db["settings/main"].kronoMod = "kapali"; localStorage.setItem("mockDb", JSON.stringify(db)); window.__db = db; });
  const g0 = ((await dbOku(pg)).gunluk || {})[t] || 0; await pg.reload(); await pg.waitForTimeout(2000);
  esit(await calisiyor(pg), true, "eski düzende sayaç görünüyor");
  await act(pg, "tstop"); await pg.waitForTimeout(1500); await sunucuCalis(pg);
  const x = await dbOku(pg); esit((x.gunluk[t] || 0) - g0, 20, "20 dk bir kez"); esit(x.timer, null, "kapandı");
});

await b.close(); sunucu.close();
let kotu = 0; for (const [ad, ok, m] of sonuc) { if (!ok) kotu++; console.log(`${ok ? "✓" : "✗"} ${ad}${m ? " — " + m : ""}`); if (!ok && process.env.GITHUB_ACTIONS) console.log(`::error title=Senaryo testi::${ad}: ${m}`); }
console.log(`Senaryo testleri: ${sonuc.length - kotu}/${sonuc.length} geçti`);
process.exit(kotu ? 1 : 0);
