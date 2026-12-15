// Ekran gezgini: demo modunda öğrenci ve koç olarak her sayfayı açar, içindeki düğmelere basar;
// JS hatası, "Sayfa açılamadı" ekranı ve yatay taşma arar. Çalıştırma: node tests/e2e/tarama.mjs
// Gerçek veriye dokunmaz: yalnız tarayıcı içi demo verisi kullanılır, dış ağ kapalıdır.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const KOK = fileURLToPath(new URL("../../public/", import.meta.url));
const TUR = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".webmanifest": "application/manifest+json", ".ttf": "font/ttf", ".woff2": "font/woff2" };
const sunucu = createServer(async (q, r) => {
  try { let p = decodeURIComponent(new URL(q.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
    const f = normalize(join(KOK, p)); if (!f.startsWith(KOK)) throw 0;
    const b = await readFile(f); r.writeHead(200, { "content-type": TUR[extname(f)] || "application/octet-stream" }); r.end(b);
  } catch { r.writeHead(404); r.end(); }
});
await new Promise(ok => sunucu.listen(0, ok));
const ADRES = `http://localhost:${sunucu.address().port}/?demo=1`;

const OGRENCI = ["home", "program", "ders", "dersd", "analiz", "konular", "cetele", "sorular", "videolar", "kronometre", "grup", "mesaj", "socoz", "bildirim", "daha", "havuz", "kitap", "hizli"];
const KAMP = ["home", "kprogram", "kronometre", "grup", "daha", "socoz", "sorular", "kitap", "bildirim", "ders", "analiz", "konular", "cetele", "videolar", "hizli", "havuz"]; /* 45 Günde TYT kampı öğrencisi (12 Aralık 2026) */
const KOC = ["ozet", "sinif", "gruplar", "ogrenciler", "program", "gorusme", "gmod", "mesajlar", "socoz", "aipanel", "bildirim", "daha", "ayarlar", "odeme", "gelir", "basvuru", "giris", "havuz", "kitap", "hikaye", "kamp"];
/* Gezinme ve görünüm düğmeleri: veriyi değiştirmeyenler */
const GEZ = new Set(["kmpg", "kmekstum", "go", "open", "dtab", "sheet", "pmode", "wk", "gwk", "btab", "day", "gday", "mode", "amode", "ex", "mx", "dersac", "dsf", "dtur", "grsekme", "grgor", "grsec", "grfiltre", "hkyac", "hktarih", "hkytema", "hktema", "hkduzen", "hkmod", "htg", "htk", "htd", "htgit", "calw", "sb", "msgsohbet", "msgogr", "odulgor", "cksec", "kders", "yan", "hgun", "kitapac", "szmod", "q", "hvb", "hvk", "hvs", "ileri", "geri", "dyk", "avsek", "avcins"]);

const bulgular = new Map(), sayac = { ekran: 0, tik: 0 };
const ekle = (tur, yer, ayrinti) => { const k = `${tur}|${yer}|${ayrinti}`.slice(0, 400); if (!bulgular.has(k)) bulgular.set(k, { tur, yer, ayrinti }); };

async function oturum(b, { rol, en, boy, koyu }) {
  const ctx = await b.newContext({ viewport: { width: en, height: boy }, timezoneId: "Europe/Istanbul", locale: "tr-TR" });
  await ctx.route(u => !u.href.startsWith("http://localhost"), r => r.abort());
  await ctx.addInitScript(k => { try { localStorage.setItem("zk-theme", JSON.stringify({ v: 2, mode: k ? "dark" : "light", accent: "green" })); } catch {} }, koyu);
  const pg = await ctx.newPage(), etiket = `${rol}·${en}px·${koyu ? "koyu" : "açık"}`;
  let yer = "giriş";
  pg.on("pageerror", e => ekle("JS hatası", `${etiket} · ${yer}`, String(e.message).split("\n")[0]));
  pg.on("console", m => { if (m.type() === "error" && !/Failed to load resource|net::ERR|favicon/i.test(m.text())) ekle("Konsol hatası", `${etiket} · ${yer}`, m.text().slice(0, 200)); });
  pg.on("dialog", d => d.dismiss().catch(() => {}));
  await pg.goto(ADRES); await pg.waitForTimeout(800);
  const g = await pg.$$("input"); await g[0].fill(rol === "koc" ? "zekacademy" : rol === "kamp" ? "kamp" : "demo"); await g[1].fill(rol === "koc" ? "demo1234" : "123456"); await pg.keyboard.press("Enter");
  await pg.waitForTimeout(1500);
  if (!(await pg.$(".nb"))) ekle("Giriş olmadı", etiket, (await pg.evaluate(() => document.body.innerText.slice(0, 120))).replace(/\s+/g, " "));
  const sakin = async () => { await pg.evaluate(() => { document.querySelectorAll(".turov").forEach(e => e.remove()); }); };
  const git = v => pg.evaluate(v => { const e = document.createElement("button"); e.dataset.act = "go"; e.dataset.v = v; document.body.appendChild(e); e.click(); e.remove(); }, v);
  const kapat = () => pg.evaluate(() => { const l = document.querySelector("#layer"); if (l) l.innerHTML = ""; });
  const denetle = async () => {
    const d = await pg.evaluate(() => { const W = innerWidth, el = document.scrollingElement;
      const tasan = el.scrollWidth > W + 1 ? [...document.querySelectorAll("body *")].filter(x => { const r = x.getBoundingClientRect(); return r.width > 0 && r.right > W + 2 && getComputedStyle(x).position !== "fixed"; }).slice(-1).map(x => (x.className && typeof x.className === "string" ? "." + x.className.split(" ").join(".") : x.tagName) + ` (${Math.round(x.getBoundingClientRect().right)}px)`)[0] : null;
      return { tasan, acilmadi: /Sayfa açılamadı/.test(document.body.innerText) ? (document.querySelector(".page")?.innerText || "").slice(0, 200).replace(/\s+/g, " ") : null }; });
    if (d.tasan) ekle("Ekrandan taşma", `${etiket} · ${yer}`, d.tasan);
    if (d.acilmadi) ekle("Sayfa açılamadı", `${etiket} · ${yer}`, d.acilmadi);
  };
  return { ctx, pg, sakin, git, kapat, denetle, setYer: y => { yer = y; } };
}

async function gez(b, ayar) {
  const o = await oturum(b, ayar), { pg } = o, liste = ayar.rol === "koc" ? KOC : ayar.rol === "kamp" ? [...KAMP] : OGRENCI;
  if (ayar.rol === "koc") { // önce bir öğrencinin detayına gir (detay sekmeleri de taransın)
    await o.git("ogrenciler"); await pg.waitForTimeout(400);
    await pg.evaluate(() => document.querySelector('[data-act="open"]')?.click()); await pg.waitForTimeout(600);
    liste.splice(1, 0, "detay");
  }
  for (const v of liste) {
    o.setYer(v); await o.git(v); await pg.waitForTimeout(300); await o.sakin(); await o.denetle(); sayac.ekran++;
    if (!ayar.derin) continue;
    const n = await pg.evaluate(G => [...document.querySelectorAll("#root [data-act]")].filter(e => G.includes(e.dataset.act)).length, [...GEZ]);
    for (let i = 0; i < Math.min(n, 30); i++) {
      const ad = await pg.evaluate(([G, i]) => { const L = [...document.querySelectorAll("#root [data-act]")].filter(e => G.includes(e.dataset.act)); const e = L[i]; if (!e) return null; const t = `${e.dataset.act}${e.dataset.v ? "=" + e.dataset.v : ""}`; e.click(); return t; }, [[...GEZ], i]);
      if (!ad) break;
      o.setYer(`${v} → ${ad}`); sayac.tik++; await pg.waitForTimeout(200); await o.sakin(); await o.denetle();
      await o.kapat(); if (ad.startsWith("go=") || ad.startsWith("open")) { await o.git(v); await pg.waitForTimeout(150); }
    }
  }
  await o.ctx.close();
}

const b = await chromium.launch();
const t0 = Date.now();
for (const ayar of [
  { rol: "ogrenci", en: 390, boy: 844, koyu: false, derin: true },
  { rol: "koc", en: 390, boy: 844, koyu: false, derin: true },
  { rol: "ogrenci", en: 390, boy: 844, koyu: true },
  { rol: "koc", en: 390, boy: 844, koyu: true },
  { rol: "ogrenci", en: 1440, boy: 900, koyu: false },
  { rol: "koc", en: 1440, boy: 900, koyu: false },
  { rol: "kamp", en: 390, boy: 844, koyu: false, derin: true },
  { rol: "kamp", en: 390, boy: 844, koyu: true },
  { rol: "kamp", en: 1440, boy: 900, koyu: false },
]) if (!process.env.TARAMA_ROL || process.env.TARAMA_ROL.split(",").includes(ayar.rol)) await gez(b, ayar); /* CI'da roller paralel taranır */
await b.close(); sunucu.close();

const L = [...bulgular.values()];
console.log(`Ekran taraması: ${sayac.ekran} ekran, ${sayac.tik} düğme; ${L.length} bulgu (${Math.round((Date.now() - t0) / 1000)} sn)`);
for (const x of L) console.log(`- [${x.tur}] ${x.yer}: ${x.ayrinti}`);
if (process.env.GITHUB_ACTIONS) for (const x of L) console.log(`::error title=${x.tur}::${x.yer}: ${x.ayrinti}`.replace(/\n/g, " "));
process.exit(L.length && process.env.TARAMA_KATI !== "0" ? 1 : 0);
