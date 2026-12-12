/* Salt okuma teşhis (12 Aralık 2026): bir öğrencinin program haftaları. Hiçbir şey yazmaz.
   Öğrenci adın ilk kelimesinin sha256 özetiyle bulunur (repoda ad yok). Günlüğe yalnız tarih ve sayı yazılır. */
import { createRequire } from "node:module"; import { createHash } from "node:crypto";
import { pStart, addDays } from "../functions/logic.js";
const require = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp } = require("firebase-admin/app"); const { getFirestore } = require("firebase-admin/firestore");
const db = getFirestore(initializeApp({ projectId: process.env.PROJE }, "teshis"));
const OZET = "afb2c62a4b96b1a6", oz = n => createHash("sha256").update(String(n||"").trim().split(/\s+/)[0].toLocaleLowerCase("tr")).digest("hex").slice(0,16);
const bugun = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
const S = await db.collection("students").get();
for (const d of S.docs) { const s = d.data(); if (oz(s.name) !== OZET) continue;
  const c = (await db.doc(`coachNotes/${d.id}`).get()).data() || {};
  const W = s.weeks || {}, keys = Object.keys(W).sort(), w = pStart(s, bugun);
  console.log(`TESHIS bugün ${bugun} · pStart ${w} · donem ${JSON.stringify((s.donem||[]).slice().sort().slice(-6))} · programYeni ${JSON.stringify(s.programYeni ?? null)} · silindi ${!!s.silindi}`);
  console.log(`TESHIS duzen ${JSON.stringify(c.duzen || null)} · lastSeen ${s.lastSeen||"-"} · sonGiris ${s.sonGiris||"-"} · surum ${s.surum||s.appSurum||"-"}`);
  console.log(`TESHIS hafta anahtarları (son 8): ${keys.slice(-8).map(k => k + "[" + Object.entries(W[k]||{}).map(([i,L]) => i + ":" + (L||[]).length + (Array.isArray(L) && L.some(t=>t.done)?"✓":"")).join(",") + "]").join("  ")}`);
  console.log(`TESHIS plan anahtarları (son 6): ${Object.keys(s.plan||{}).sort().slice(-6).join(", ")}`);
  for (const k of keys.slice(-3)) for (const [i, L] of Object.entries(W[k]||{})) (L||[]).forEach((t, j) => { if (j < 2) console.log(`TESHIS ${k} gün${i} #${j} done=${!!t.done} doneAt=${t.doneAt||"-"} tekrar=${!!t.tekrar} uzunluk=${String(t.t||"").length}`); });
  const Y = (await db.collection("yedek_program").where("sid", "==", d.id).get()).docs.map(x => x.data()).sort((a,b) => a.an.localeCompare(b.an));
  for (const y of Y) console.log(`TESHIS yedek ${y.an.slice(0,16)} · donem ${JSON.stringify((y.donem||[]).slice().sort().slice(-3))} · ${Object.keys(y.weeks||{}).sort().map(k => k + "[" + Object.values(y.weeks[k]||{}).map(L => (L||[]).length).join(",") + "]").join(" ")}`);
}
