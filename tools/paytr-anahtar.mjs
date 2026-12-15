/* GitHub sırlarındaki PayTR mağaza bilgilerini Firestore system/paytr belgesine yazar (istemciler okuyamaz). Bilgileri asla ekrana yazmaz.
   (Sırlar eklendikten sonra main'e gelen ilk yayında sunucuya yazılır; yeniden çalıştırılan eski iş sırları görmez.)
   PAYTR_CANLI "1" olmadıkça ödemeler TEST modunda alınır (gerçek para çekilmez). */
import { createRequire } from "node:module";
const require = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const id = (process.env.PAYTR_MERCHANT_ID || "").trim(), key = (process.env.PAYTR_MERCHANT_KEY || "").trim(), salt = (process.env.PAYTR_MERCHANT_SALT || "").trim();
const canli = (process.env.PAYTR_CANLI || "").trim() === "1";
initializeApp({ projectId: process.env.PROJE });
const ref = getFirestore().doc("system/paytr");
if (!id || !key || !salt) {
  await ref.set({ test: !canli, guncelleme: new Date().toISOString() }, { merge: true });
  console.log("::notice::PayTR sırları (PAYTR_MERCHANT_ID, PAYTR_MERCHANT_KEY, PAYTR_MERCHANT_SALT) henüz eklenmemiş; ödeme kapalı kalır."); process.exit(0); }
if (!/^\d+$/.test(id)) { console.log("::error::PAYTR_MERCHANT_ID yalnız rakam olmalı (Mağaza No)."); process.exit(1); }
await ref.set({ merchant_id: id, merchant_key: key, merchant_salt: salt, test: !canli, guncelleme: new Date().toISOString() }, { merge: true });
console.log(`::notice::PayTR mağaza bilgileri sunucuya yazıldı (mağaza no son 3 hane: ${id.slice(-3)}) · mod: ${canli ? "CANLI" : "TEST"}`);
