import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { FIYAT, KAMP_TUTAR, sepet } from "../functions/odeme.js";

const tl = n => n.toLocaleString("tr-TR") + " TL";
const site = readFileSync("kamp-site/public/index.html", "utf8");

test("ödeme tutarı fiyat dosyasından gelir", () => {
  assert.equal(KAMP_TUTAR, FIYAT.tutar * 100);
  assert.equal(JSON.parse(Buffer.from(sepet(), "base64").toString())[0][1], FIYAT.tutar.toFixed(2));
});
test("satış sitesindeki bütün fiyatlar fiyat dosyasıyla aynı", () => {
  const hepsi = [...site.matchAll(/\b(\d{1,3}(?:\.\d{3})+) TL/g)].map(m => m[1] + " TL");
  assert.ok(hepsi.includes(tl(FIYAT.tutar)), "indirimli fiyat sitede yok");
  for (const x of hepsi) assert.ok([tl(FIYAT.tutar), tl(FIYAT.liste)].includes(x), `sitede beklenmeyen fiyat: ${x}`);
  assert.match(site, new RegExp(`Ödemeye geç · ${tl(FIYAT.tutar).replace(".", "\\.")}`));
});
test("hukuki metinlerdeki fiyat fiyat dosyasıyla aynı (sayfalar güncel)", () => {
  for (const f of readdirSync("kamp-site/public/yasal")) {
    const h = readFileSync("kamp-site/public/yasal/" + f, "utf8");
    for (const m of h.matchAll(/(?<![\d.])(\d{1,3}(?:\.\d{3})+) TL/g)) if (Number(m[1].replace(/\./g, "")) < 100000) assert.equal(m[0], tl(FIYAT.tutar), `${f}: ${m[0]}`); /* 100.000 TL üstü: hakem heyeti sınırı gibi yasal tutarlar */
  }
  for (const f of readdirSync("kamp-site/yasal-kaynak").filter(x => x.endsWith(".md")))
    assert.doesNotMatch(readFileSync("kamp-site/yasal-kaynak/" + f, "utf8"), /(?<![\d.])\d{1,2}\.\d{3} TL/, `${f}: fiyat elle yazılmış, {{FIYAT}} kullan`);
});
