/* Tek dokunuşla giriş bağlantısı (20 Aralık 2026): https://app.zekacademy.com/?g=<anahtar>
   Bağlantı şifre yerine geçtiği için: tek kullanımlık, 7 gün geçerli; sunucuda anahtarın kendisi değil SHA-256 özeti saklanır
   (girisBag/{özet}); uygulama kullanıcıya özel bir giriş jetonu alır (createCustomToken). Öğrenci ilk girişte yine kendi şifresini belirler. */
import { randomBytes, createHash } from "node:crypto";
export const BAG_GUN = 7;
export const yeniBag = () => randomBytes(24).toString("base64url");
export const bagOzet = t => createHash("sha256").update(String(t)).digest("hex");
export const bagBicim = t => typeof t === "string" && /^[A-Za-z0-9_-]{32}$/.test(t);
export const bagUrl = t => `https://app.zekacademy.com/?g=${t}`;
/* Döner: null (kullanılabilir) ya da öğrenciye gösterilecek sebep */
export function bagSorun(d, simdi){
  if (!d || !d.uid) return "Bu giriş bağlantısı geçersiz.";
  if (d.kullanildi) return "Bu giriş bağlantısı daha önce kullanılmış.";
  if (!(Number(d.son) > simdi)) return "Bu giriş bağlantısının süresi dolmuş.";
  return null;
}
