/* Koç Kamp paneli listesi (20 Aralık 2026, 2000 öğrenciye hazırlık): tam kayıt yerine hafif özet.
   Yalnız büyüyen alanlar çıkarılır (günlük adım işaretleri, geçişler, oturumlar, kronometre defteri, giriş günleri...);
   geri kalan her şey aynen kalır, böylece listenin kullandığı alanlardan biri unutulmuş olmaz. Ayrıntı sayfası tam kaydı ayrıca okur. */
const UST_AGIR = ["oturum", "krono", "kronoUyg", "kronoKirli", "gunluk", "sayacIslenen", "sayacBekleyen", "sayacBekci", "girisGun", "denemeler", "topics", "weeks", "plan", "bildirim", "kampDuzen", "veli", "timerSon"];
const KAMP_AGIR = ["adim", "gecis"], TEMEL_AGIR = ["adim", "gecis"];
export function kampOzetCikar(id, x){
  x = x || {}; const o = { id, _ozet: true };
  for (const [k, v] of Object.entries(x)) if (!UST_AGIR.includes(k)) o[k] = v;
  if (x.kamp && typeof x.kamp === "object") { const K = {}; for (const [k, v] of Object.entries(x.kamp)) if (!KAMP_AGIR.includes(k)) K[k] = v;
    if (K.temel && typeof K.temel === "object") { const T = {}; for (const [k, v] of Object.entries(K.temel)) if (!TEMEL_AGIR.includes(k)) T[k] = v; K.temel = T; }
    o.kamp = K; }
  return o;
}
