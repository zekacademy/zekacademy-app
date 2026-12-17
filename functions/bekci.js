/* Kronometre bekçisi (17 Aralık 2026, koçun kararı): öğrencinin uygulaması kapatamadığı için takılı kalan kronometreyi sunucu kapatır.
   Süre YAZILMAZ; öğrenciye "çalıştığın süreyi ekle" kartı çıkar (kronOto + kronOtoSifir). Uygulamanın kendi 4 saat kuralı
   (öğrenci cihazında, 4 saat yazar) önce çalışır; bekçi ancak tavan + 30 dakika geçmiş ve kapanış kaydı bırakılmamışsa devreye girer. */
import { trGun } from "./sayac.js";
export const BEKCI_PAY_DK = 30;
export function bekciTavan(settings){ const v = Number((settings || {}).kronTavanDk || 0); return v >= 60 && v <= 720 ? v : 240; }
export function bekciKarar(x, simdi, tavanDk){
  const T = x && x.timer; if(!T || typeof T.start !== "number" || !isFinite(T.start)) return null;
  if(simdi - T.start <= (tavanDk + BEKCI_PAY_DK) * 60000) return null;
  const key = String(T.start);
  if((x.sayacBekleyen || {})[key] || (x.sayacIslenen || {})[key]) return null; /* öğrenci zaten kapatıyor ya da kapatmış: normal yol işler */
  return { timer: null, [`sayacIslenen.${key}`]: simdi, kronOto: trGun(T.start), kronOtoSifir: true };
}
