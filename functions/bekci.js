/* Kronometre bekçisi (17 Aralık 2026, koçun kararı): öğrencinin uygulaması kapatamadığı için takılı kalan kronometreyi sunucu kapatır.
   Süre YAZILMAZ; sayaç sayacBekci'ye girer, öğrenciye uygulamada "kaç dakika çalıştın?" sorulur (19 Aralık 2026). Uygulamanın kendi 4 saat kuralı
   (öğrenci cihazında, 4 saat yazar) önce çalışır; bekçi ancak tavan + 30 dakika geçmiş ve kapanış kaydı bırakılmamışsa devreye girer. */
import { trGun } from "./sayac.js";
export const BEKCI_PAY_DK = 30;
export function bekciTavan(settings){ const v = Number((settings || {}).kronTavanDk || 0); return v >= 60 && v <= 720 ? v : 240; }
export function bekciKarar(x, simdi, tavanDk){
  const T = x && x.timer; if(!T || typeof T.start !== "number" || !isFinite(T.start)) return null;
  if(simdi - T.start <= (tavanDk + BEKCI_PAY_DK) * 60000) return null;
  const key = String(T.start);
  if((x.sayacBekleyen || {})[key] || (x.sayacIslenen || {})[key] || (x.sayacBekci || {})[key]) return null; /* öğrenci zaten kapatıyor ya da kapatmış: normal yol işler */
  /* 19 Aralık 2026: işlenmiş sayılmaz; sayacBekci'ye yazılır. Öğrenciye "kaç dakika çalıştın?" sorulur; internetsiz telefondan gerçek kayıt gelirse o işlenir. */
  const tk = T.task && T.task.id ? { g: String(T.task.id), gd: T.task.date || trGun(T.start) } : {};
  return { timer: null, [`sayacBekci.${key}`]: { at: simdi, d: trGun(T.start), ...tk } };
}
