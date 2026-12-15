/* Tek seferlik (15 Aralık 2026): gün 04.00'te başlamaya geçerken (14→15 Aralık gecesi) eski sürüm, gece 00.00–04.00 arasındaki
   kronometre süresini 15 Aralık'a yazdı. Yeni kurala göre bu süre 14 Aralık'a aittir.
   KIP=denetim (varsayılan): yalnız okur, kaç öğrencide kaç dakika taşınacağını yazar (öğrenci adı yazılmaz; depo herkese açık).
   KIP=uygula: önce system/gun0400-yedek'e yedek alır, sonra 15 Aralık'taki 04.00 öncesi kısmı 14 Aralık'a taşır (gunluk + oturum).
   Saatsiz elle eklenen süreler taşınmaz (hangi güne ait olduğu bilinemez). Uygulama bir kez çalışır (system/temizlik). */
import { createRequire } from "node:module";
const require = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldPath, FieldValue } = require("firebase-admin/firestore");
const KIP = process.env.KIP === "uygula" ? "uygula" : "denetim", ANAHTAR = "gun0400-2026-12-15";
const D14 = "2026-12-14", D15 = "2026-12-15", T00 = Date.parse("2026-12-14T21:00:00Z"), T04 = Date.parse("2026-12-15T01:00:00Z");
const db = getFirestore(initializeApp({ projectId: process.env.PROJE }, "gun0400")), isaret = db.doc("system/temizlik");
if (KIP === "uygula" && ((await isaret.get()).data() || {})[ANAHTAR]) { console.log("::notice::04.00 düzeltmesi daha önce uygulanmış; atlandı."); process.exit(0); }
const dk = ms => Math.round(ms / 60000);
export function plan(x) {
  const o15 = ((x.oturum || {})[D15]) || {}, o14 = ((x.oturum || {})[D14]) || {}, tas = [];
  for (const [k, o] of Object.entries(o15)) {
    if (!o || o.saatsiz || typeof o.b !== "number" || typeof o.s !== "number" || !(o.b < T04) || !(o.s > o.b)) continue;
    const son = Math.min(o.s, T04), m = dk(son - Math.max(o.b, T00)); if (m <= 0) continue;
    tas.push({ k, o, m, son, ortak: o14[k] && typeof o14[k].s === "number" && o14[k].s >= o.b - 60000 ? o14[k] : null });
  }
  const bek = Object.entries(x.sayacBekleyen || {}).filter(([k, r]) => Number(k) < T04 && r && r.parca && r.parca[D15]).length;
  return { tas, m: tas.reduce((t, a) => t + a.m, 0), bek };
}
let ogr = 0, top = 0, otr = 0, bekT = 0, en = 0; const satir = [], yedek = {};
for (const kol of ["students", "kamp"]) {
  const q = await db.collection(kol).get();
  for (const d of q.docs) {
    const x = d.data(), p = plan(x); bekT += p.bek;
    if (!p.tas.length) continue;
    if ((((x.gunluk || {})[D15]) || 0) < p.m) { satir.push(`${kol === "kamp" ? "kamp" : "ogr"}-${d.id.slice(0, 4)}: ATLANDI · 15 Ara toplamı (${(x.gunluk || {})[D15] || 0} dk) taşınacak süreden (${p.m} dk) az; süre zaten başka güne yazılmış olabilir, dokunulmadı`); continue; }
    ogr++; top += p.m; otr += p.tas.length; en = Math.max(en, p.m);
    satir.push(`${kol === "kamp" ? "kamp" : "ogr"}-${d.id.slice(0, 4)}: ${p.m} dk (${p.tas.length} oturum) · 14 Ara ${(x.gunluk || {})[D14] || 0} → ${((x.gunluk || {})[D14] || 0) + p.m} dk · 15 Ara ${(x.gunluk || {})[D15] || 0} → ${((x.gunluk || {})[D15] || 0) - p.m} dk`);
    if (KIP !== "uygula") continue;
    yedek[`${kol}_${d.id}`] = { gunluk: { [D14]: (x.gunluk || {})[D14] ?? null, [D15]: (x.gunluk || {})[D15] ?? null }, oturum: { [D14]: ((x.oturum || {})[D14]) || {}, [D15]: ((x.oturum || {})[D15]) || {} } };
    await db.doc("system/gun0400-yedek").set({ [`${kol}_${d.id}`]: yedek[`${kol}_${d.id}`], at: new Date().toISOString() }, { merge: true });
    const args = [new FieldPath("gunluk", D14), FieldValue.increment(p.m), new FieldPath("gunluk", D15), FieldValue.increment(-p.m)];
    for (const a of p.tas) {
      const parca = { ...a.o, b: Math.max(a.o.b, T00), s: a.son };
      const yeni14 = a.ortak ? { ...a.ortak, b: Math.min(a.ortak.b, parca.b), s: Math.max(a.ortak.s, parca.s) } : parca;
      args.push(new FieldPath("oturum", D14, a.k), yeni14);
      args.push(new FieldPath("oturum", D15, a.k), a.o.s > T04 ? { ...a.o, b: T04 } : FieldValue.delete());
    }
    await d.ref.update(...args);
  }
}
console.log(`::notice::04.00 ${KIP}: ${ogr} öğrenci, ${otr} oturum, toplam ${top} dk 15 Aralık'tan 14 Aralık'a ${KIP === "uygula" ? "taşındı" : "taşınacak"} (en fazla ${en} dk). Bekleyen eski kayıt: ${bekT}.`);
satir.forEach(s => console.log(s));
if (KIP === "uygula") await isaret.set({ [ANAHTAR]: new Date().toISOString() }, { merge: true });
