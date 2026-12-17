/* Tanı: Yahya modelinin cevap kesilmesi. Yalnız sayıları yazar (içerik değil). */
import { DESTEK_SISTEM, DESTEK_MODEL } from "../../functions/destek.js";
const KEY = process.env.ANTHROPIC_API_KEY;
const sorular = ["telafi günü ne demek bugün yeni konu yok mu", "yarın apandisit ameliyatı olucam 5 gün hastanedeyim programa ne olcak", "kırmızı oldum ve yeni bloğa geçemiyorum bu ne ya", "slm", "föyü nasıl indiririm"];
for (const max of [700, 2000]) for (const q of sorular) {
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: DESTEK_MODEL, max_tokens: max, system: [{ type: "text", text: DESTEK_SISTEM }, { type: "text", text: "ÖĞRENCİNİN DURUMU\nAd: Test · Mezun\nBugün kampın 10. günü." }], messages: [{ role: "user", content: q }] }) });
  const j = await r.json();
  const tipler = (j.content || []).map(c => c.type + ":" + (c.text || c.thinking || "").length).join(",");
  console.log(`max=${max} durum=${r.status} stop=${j.stop_reason} cikis=${j.usage && j.usage.output_tokens} bloklar=[${tipler}] hata=${j.error ? j.error.type : "-"}`);
}
