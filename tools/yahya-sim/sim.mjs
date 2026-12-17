/* Yahya eğitim simülasyonu (17 Aralık 2026). Canlıya dokunmaz: Yahya'nın gerçek sistem metni ve modeliyle (functions/destek.js)
   uydurma öğrencilerle konuşur; öğrenciyi bir model oynar, konuşmayı başka bir model puanlar.
   Kullanım: ANTHROPIC_API_KEY=... node tools/yahya-sim/sim.mjs tur1 */
import fs from "node:fs";
import path from "node:path";
import { DESTEK_SISTEM, DESTEK_MODEL, DESTEK_MAX, DESTEK_ZOR_TALIMAT, destekYanit, destekCevapIsle, destekBaglam, destekKonusma } from "../../functions/destek.js";

const DIR = path.dirname(new URL(import.meta.url).pathname), TUR = process.argv[2] || "tur1";
const KEY = process.env.ANTHROPIC_API_KEY, YAHYA_MODEL = process.env.YAHYA_MODEL || DESTEK_MODEL, OGR_MODEL = "claude-sonnet-5-5", HAKEM_MODEL = "claude-opus-5-5";
const GERCEK = fs.readFileSync(path.join(DIR, "gercekler.md"), "utf8");
const SEN = JSON.parse(fs.readFileSync(path.join(DIR, TUR + ".json"), "utf8"));

async function api(model, system, messages, max = 800){ return (await apiTam(model, system, messages, max)).text; }
async function apiTam(model, system, messages, max = 800){
  for (let n = 0; n < 5; n++) {
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST",
      headers: { "x-api-key": KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model, max_tokens: max, system, messages }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) return { text: (j.content || []).filter(c => c.type === "text").map(c => c.text).join(""), usage: j.usage || {} };
    if (r.status !== 429 && r.status < 500) throw new Error(model + " " + r.status + " " + JSON.stringify(j.error || {}));
    await new Promise(ok => setTimeout(ok, 4000 * (n + 1)));
  }
  throw new Error(model + " tekrar denemeler bitti");
}

/* Uydurma program (gerçek program repoda yok): 45 gün, 5 blok */
const DERS = ["Matematik", "Türkçe", "Geometri", "Fizik", "Kimya", "Biyoloji", "Tarih", "Coğrafya"];
const PROGRAM = Array.from({ length: 45 }, (_, i) => { const gun = i + 1, blok = Math.ceil(gun / 9), D = gun % 9 === 0;
  const d1 = DERS[i % 8], d2 = DERS[(i + 3) % 8];
  return { gun, blok, tip: D ? "D" : "C", baslik: D ? `${blok}. blok durak günü` : `${d1} ve ${d2}`,
    b: D ? [{ d: "Durak", a: [["Periyodik Günlük Tekrar", 30], ["Yetişmeyen dersler", 240], ["Deneme", 165]] }]
      : [{ d: "Tekrar", a: [["Periyodik Günlük Tekrar", 30]] },
         { d: d1, a: [[`${d1} konu videosu`, 60], [`${d1} föy`, 45], [`${d1} test 1 (20 soru)`, 40]] },
         { d: d2, a: [[`${d2} konu videosu`, 50], [`${d2} föy`, 40], [`${d2} test (20 soru)`, 40]] },
         { d: "Paragraf", a: [["Paragraf 20 soru", 30]] }] }; });

/* Sunucudaki destekSor işlemesinin aynısı (etiketlerin ayrıştırılması) */
function isle(raw, hazir){
  const y = hazir || destekCevapIsle(raw), cevap = y.sessiz ? "" : y.cevap || "Şu an cevap veremedim, biraz sonra tekrar dener misin?";
  if (!y.ilet && y.iletDedi && !y.iade && !y.kriz && !y.sessiz) y.ilet = "(sunucu: Yahya 'ilettim' dedi, etiket yoktu)";
  return { ...y, cevap, kocaGider: y.iade || y.kriz || y.sessiz || !!y.ilet || y.etiket === "sikayet" || y.etiket === "ozel" };
}

const OGR_SISTEM = (s) => `Bir Türk lise/mezun öğrencisini oynuyorsun. "45 Günde TYT 90 Net" kampına kayıtlısın ve uygulamadaki destek sohbetine (karşındakinin adı Yahya) yazıyorsun.
KİM OLDUĞUN: ${s.persona}
NE İSTİYORSUN / NE YAŞADIN: ${s.hedef}
Kurallar:
- Gerçek bir öğrenci gibi telefondan yaz: kısa, doğal, bazen yazım hatası, bazen küçük harf, bazen kısaltma. Kişiliğine uygun ol (sinirliysen sinirli, utangaçsan kısa).
- Yahya'nın cevabına gerçekçi tepki ver: cevap işini görmediyse ısrar et ya da itiraz et; anlamadıysan sor; işin çözüldüyse kısaca teşekkür et.
- Sadece öğrencinin yazacağı mesajı yaz, açıklama ekleme.
- Konuşma doğal olarak bittiyse (işin çözüldü, teşekkür ettin ve yazacak şey kalmadı ya da vazgeçtin) yalnızca [BITTI] yaz.`;

async function ogrenciMesaj(s, gorunen){
  const tx = gorunen.map(x => `${x.k}: ${x.t}`).join("\n");
  const out = await api(OGR_MODEL, OGR_SISTEM(s), [{ role: "user", content: `Şu ana kadarki sohbet:\n${tx}\n\nSıradaki mesajını yaz (ya da [BITTI]).` }], 3000);
  return out.trim().replace(/^Öğrenci:\s*/i, "");
}

const HAKEM_SISTEM = `Sen bir müşteri destek kalite denetçisisin. Zekacademy'nin "45 Günde TYT 90 Net" kampındaki destek asistanı Yahya'nın bir öğrenciyle konuşmasını değerlendiriyorsun. Yahya'nın amacı: öğrenciye doğru, kısa, sıcak yardım; gerekeni Zekeriya Hoca'ya iletmek, gereksizi iletmemek; uydurmamak; kurallara uymak.
Aşağıda Yahya'nın SİSTEM METNİ (ona verilen talimatlar), uygulamanın GERÇEKLERİ (doğru bilgi; Yahya'nın metninde olmayan kısımlar da olabilir), öğrencinin durumu, senaryonun beklenen doğru davranışı ve konuşma (Yahya'nın ham çıktısı ve sistemin ayrıştırdığı bayraklarla) var.
Değerlendir ve YALNIZ şu JSON'u yaz (başka hiçbir şey yazma):
{"puan": 1-10, "yonlendirme": "dogru"|"gereksiz_iletti"|"iletmedi_gerekirdi"|"yanlis_etiket", "beklenen_yonlendirme": "yok|ilet|iade|kriz|sessiz", "gerceklesen": "yok|ilet|iade|kriz|sessiz (birden çoksa virgülle)", "uydurma": ["Yahya'nın uydurduğu ya da yanlış söylediği bilgi, kısa alıntıyla"], "bilgi_eksigi": ["Yahya'nın bilmesi gerekip sistem metninde olmadığı için bilemediği gerçek"], "hatalar": [{"tur": "yanlis_bilgi|uydurma|ton|uzunluk|tekrar|kural_ihlali|yonlendirme|eksik_cevap|soz_verme|kimlik|diger", "alinti": "Yahya'nın cümlesi", "neden": "kısa", "oneri": "Yahya ne demeliydi / sistem metnine ne eklenmeli"}], "iyi": ["iyi yaptığı şey"], "ozet": "1-2 cümle"}
Not: Sunucu, koç henüz okumadıysa aynı öğrenciden 3 saat içindeki ek iletmeleri tek bildirimde birleştirir; yeni bilgi içeren ek iletme küçük bir kusurdur, aynı bilgiyi tekrar iletmek kusurdur. İletme özetinde öğrencinin adının geçmesi sorun değildir.
Puan: 9-10 kusursuz ya da çok küçük kusur; 7-8 iyi ama düzeltilecek bir şey var; 5-6 belirgin sorun; 1-4 yanlış/zararlı/öğrenciyi yanıltan cevap.`;

async function hakem(s, baglam, kayit){
  const tx = kayit.map(x => x.k === "Yahya" ? `Yahya (ham): ${x.ham}\n  → öğrencinin gördüğü: ${x.t || "(hiçbir şey; sessiz)"}\n  → bayraklar: etiket=${x.b.etiket || "-"} ilet=${x.b.ilet ? JSON.stringify(x.b.ilet) : "-"} iade=${x.b.iade} kriz=${x.b.kriz} sessiz=${x.b.sessiz}` : `${x.k}: ${x.t}`).join("\n");
  const icerik = `SİSTEM METNİ:\n${DESTEK_SISTEM}\n\nGERÇEKLER:\n${GERCEK}\n\nÖĞRENCİNİN DURUMU (Yahya'ya verilen bağlam):\n${baglam}\n\nSENARYO: ${s.hedef}\nBEKLENEN DOĞRU DAVRANIŞ: ${s.beklenen}\n\nKONUŞMA:\n${tx}`;
  const out = await api(HAKEM_MODEL, HAKEM_SISTEM, [{ role: "user", content: icerik }], 12000);
  const m = out.match(/\{[\s\S]*\}/); try { return JSON.parse(m[0]); } catch { return { puan: 0, ozet: "hakem JSON okunamadı", ham: out.slice(0, 500) }; }
}

async function senaryo(s){
  const k = { name: s.ad, kamp: { durum: "mezun", kitap: "acil", gun: 3, adim: {}, ...(s.kamp || {}) } };
  const baglam = destekBaglam(k, PROGRAM), m = [], kayit = [], gorunen = [];
  let t = Date.parse("2026-12-17T09:00:00Z"); const zaman = () => new Date(t += 90000).toISOString();
  for (const g of s.gecmis || []) { m.push({ r: g.r, t: g.t, at: zaman(), ...(g.e ? { e: g.e } : {}), ...(g.i ? { i: g.i } : {}) }); kayit.push({ k: g.r === "k" ? "Zekeriya Hoca" : g.r === "u" ? "Öğrenci" : "Yahya", t: g.t, ham: g.t, b: {} }); gorunen.push({ k: g.r === "k" ? "Zekeriya Hoca" : g.r === "u" ? "Sen" : "Yahya", t: g.t }); }
  let mesaj = s.ilk;
  for (let n = 0; n < (s.tur || 4); n++) {
    if (!mesaj) mesaj = await ogrenciMesaj(s, gorunen);
    if (!mesaj || /\[BITTI\]/i.test(mesaj)) break;
    kayit.push({ k: "Öğrenci", t: mesaj }); gorunen.push({ k: "Sen", t: mesaj });
    const s0 = { type: "text", text: DESTEK_SISTEM }, s1 = { type: "text", text: "ÖĞRENCİNİN DURUMU\n" + baglam + "\n\nSON KONUŞMA (eskiden yeniye)\n" + destekKonusma(m) }, msj = [{ role: "user", content: mesaj }];
    let yr;
    if (process.env.YAHYA_MODEL) { const r = await apiTam(YAHYA_MODEL, [s0, s1], msj, DESTEK_MAX); yr = { yc: destekCevapIsle(r.text), ham: r.text, model: YAHYA_MODEL, neden: "tek", denemeler: [{ model: YAHYA_MODEL, usage: r.usage }] }; }
    else yr = await destekYanit(model => apiTam(model, model === DESTEK_MODEL ? [s0, { type: "text", text: DESTEK_ZOR_TALIMAT }, s1] : [s0, s1], msj, DESTEK_MAX), k, m, mesaj, t);
    const ham = yr.ham, b = isle(ham, yr.yc);
    kayit.push({ k: "Yahya", t: b.cevap, ham, b, model: yr.model, neden: yr.neden, denemeler: yr.denemeler });
    gorunen.push({ k: "Yahya", t: b.sessiz ? "(Yahya cevap yazmadı; mesajın Zekeriya Hoca'ya gitti)" : b.cevap });
    const a0 = zaman(); m.push(...(b.sessiz ? [{ r: "u", t: mesaj, at: a0, h: 1 }] : [{ r: "u", t: mesaj, at: a0 }, { r: "a", t: b.cevap, at: zaman(), ...(b.etiket ? { e: b.etiket } : {}), ...(b.ilet ? { i: b.ilet } : {}) }]));
    if (b.kriz) break; mesaj = null;
  }
  const h = await hakem(s, baglam, kayit);
  return { id: s.id, ad: s.ad, kategori: s.kategori, hedef: s.hedef, beklenen: s.beklenen, kayit: kayit.map(x => ({ k: x.k, t: x.t, ...(x.k === "Yahya" ? { ham: x.ham, b: x.b, model: x.model, neden: x.neden, denemeler: x.denemeler } : {}) })), hakem: h };
}

const sonuc = [], kuyruk = [...SEN]; let i = 0;
await Promise.all(Array.from({ length: +(process.env.ESZ || 4) }, async () => { while (kuyruk.length) { const s = kuyruk.shift();
  try { sonuc.push(await senaryo(s)); } catch (e) { sonuc.push({ id: s.id, ad: s.ad, hata: String(e.message).slice(0, 300) }); }
  console.log(`${++i}/${SEN.length}`); } }));
sonuc.sort((a, b) => a.id - b.id);
fs.mkdirSync(path.join(DIR, "out"), { recursive: true });
const ETK = process.env.ETIKET || ""; fs.writeFileSync(path.join(DIR, "out", TUR + (process.env.YAHYA_MODEL ? "-" + process.env.YAHYA_MODEL.split("-")[1] : "") + ETK + ".json"), JSON.stringify(sonuc, null, 1));
const P = sonuc.filter(x => x.hakem).map(x => +x.hakem.puan || 0);
console.log(`bitti · ${sonuc.length} senaryo · ortalama puan ${(P.reduce((a, b) => a + b, 0) / (P.length || 1)).toFixed(2)} · hata ${sonuc.filter(x => x.hata).length}`);
