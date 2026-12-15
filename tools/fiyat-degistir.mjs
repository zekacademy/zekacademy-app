/* Kamp fiyatını her yerde birlikte değiştirir: ödeme (functions/fiyat.json), satış sitesi ve hukuki metinler.
   Kullanım: node tools/fiyat-degistir.mjs 2990          (indirimli fiyat)
             node tools/fiyat-degistir.mjs 2990 6990     (indirimli + liste fiyatı)
   Sonra: testler (tests/fiyat.test.js) her yerin aynı fiyatı gösterdiğini denetler. */
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const yeni = Number(process.argv[2]), yeniListe = process.argv[3] ? Number(process.argv[3]) : null;
if (!Number.isInteger(yeni) || yeni < 100 || yeni > 100000) { console.error("Fiyatı tam sayı TL olarak yaz: node tools/fiyat-degistir.mjs 2990"); process.exit(1); }
const tl = n => n.toLocaleString("tr-TR");
const fp = "functions/fiyat.json", f = JSON.parse(readFileSync(fp, "utf8"));
const eski = f.tutar, eskiListe = f.liste, liste = yeniListe ?? eskiListe;
const site = "kamp-site/public/index.html"; let s = readFileSync(site, "utf8");
s = s.split(`${tl(eski)} TL`).join("\u0000ESKI\u0000").split(`${tl(eskiListe)} TL`).join(`${tl(liste)} TL`).split("\u0000ESKI\u0000").join(`${tl(yeni)} TL`);
const ind = Math.round((1 - yeni / liste) * 100);
s = s.replace(/%\d+ indirim/g, `%${ind} indirim`);
writeFileSync(site, s);
writeFileSync(fp, JSON.stringify({ ...f, tutar: yeni, liste }, null, 2) + "\n");
execFileSync("python3", ["kamp-site/yasal-kaynak/build.py", "kamp-site/public/yasal"], { stdio: "inherit" });
console.log(`Fiyat ${tl(eski)} TL → ${tl(yeni)} TL (liste ${tl(liste)} TL, %${ind} indirim). Site, hukuki metinler ve ödeme güncellendi.`);
