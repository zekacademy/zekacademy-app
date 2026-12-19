# Kronometre v2 · "defter" (20 Aralık 2026)

## Koça kısa anlatım

**Eski yapının sorunu:** Süre "olay olunca ekle" mantığıyla tutuluyordu ("durdurdu → güne 45 dk ekle"). Olay iki kez gelince süre iki kez yazılıyordu. Hiç gelmeyince kayboluyor, geç gelince çöpe gidiyordu. Sayaç da öğrencinin büyük kaydının bir parçasıydı: telefon, bilgisayar, koç ve sunucu aynı alana yazıp birbirini eziyordu.

**Yeni yapı:**
1. Her çalışma oturumu öğrencinin kaydında **tek bir satırdır**: "13:05'te başladı, Geometri görevi, telefondan".
2. Her cihaz satırın **yalnız kendi hücresine** yazar: telefon kendi "durdurdum" anını, bilgisayar kendi anını yazar. Hücreler çakışmaz, kimse kimseyi ezemez.
3. **Tek sayaç, bütün cihazlar:** Açık oturum herkesin ekranında aynı sayaç olarak akar. Hangi cihazdan "Durdur"a basılırsa basılsın oturum her yerde biter. **İlk basılan "Durdur" geçerlidir.**
4. **Makbuz:** Sunucu her kapanan oturumu günlük süreye bir kez işler. "Bu oturumdan 45 dk ekledim" diye bir makbuz bırakır. Aynı kayıt tekrar gelirse makbuza bakar, fark yoksa hiçbir şey eklemez. Geç gelen bir "Durdur" süreyi değiştirirse yalnız farkı ekler ya da çıkarır.
5. **İki cihaz internetsiz ayrı ayrı başlattıysa** üst üste binen dakikalar bir kez sayılır.
6. **Unutulan sayaç (koçun kuralı):**
   - 4 saat dolunca süre yazılmaz. Öğrenciye "Kronometren 4 saati geçti, unuttun mu?" diye sorulur; öğrenci seçer ya da yazar.
   - İnternetsiz telefonun gerçek "Durdur"u sonradan gelirse o geçerli olur. Cevap geri alınır, süre çift sayılmaz.
7. **Eski sürümde kalan uygulama:**
   - Eski telefonun başlattığı ya da durdurduğu sayacı sunucu yeni deftere çevirir. Telefon ve bilgisayar farklı sürümde olsa da aynı sayacı görür.
   - Bunun dışında uygulama öne gelince sürümüne bakar ve kendini yeniler.
8. **Mevcut veriler:**
   - Günlük süreler, görev süreleri, elle eklenenler ve koçun düzeltmeleri olduğu gibi kalır; toplu taşıma yok.
   - Defter sadece açıldığı andan sonraki oturumları işler.
9. **Aç/kapa:**
   - Koç ayarlarında "Kronometre altyapısı (yeni)" bölümü vardır: Kapalı (varsayılan) / Sadece seçtiklerim / Herkese açık.
   - "Kapalı"ya alınırsa her şey eski düzene döner. Açık sayaç eski düzende durdurulur ve süresi bir kez yazılır.

## Doğrulanan teknik gerçekler (Firebase belgeleri)
- İstemcide işlem (transaction) **internet yokken başarısız olur**. Bu yüzden başlat/durdur/cevap düz alan yazımıdır; internetsizken kuyruğa girer, bağlanınca gider.
- Aynı alana iki yazımda son yazan kazanır. Bu yüzden her cihaz kendi hücresine yazar (`krono.<oturum>.bitis.<cihaz>`).
- Sunucu fonksiyonları işlem kullanır. Defterin hesabı her zaman kaydın en güncel hâlinden, işlem içinde yapılır.

## Veri yapısı
```
students/{uid} ve kamp/{uid}:
  krono.<başlangıç ms> = { b, cid, cihaz, t (tavan dk, başlarken), g (görev), gd, d (ders), km (kamp adımı),
                           bitis: { <cihaz>: ms },     // geçerli olan EN ERKENİ
                           cevap: { dk, at } }         // "unuttun mu?" cevabı
  kronoUyg.<başlangıç ms> = { p: {gün: dk}, g, gm }    // makbuz: sunucu bu oturumdan ne işledi (yalnız sunucu/koç yazar)
  kronoKirli: true                                     // istemci yazdı, sunucu hesaplasın (sunucu siler)
  timer                                                // sunucunun aynası: açık oturum (eski sürümler ve koç ekranı okur)
  gunluk, oturum, weeks[..].dk                         // eskisi gibi; sunucu makbuz farkı kadar ARTIRIR/AZALTIR
```
- Oturum durumu:
  - **bitti:** en erken bitiş ≤ b + tavan
  - **cevap:** bitiş yok ya da tavanı aşmış, cevap var
  - **unutuldu:** tavan dolmuş, cevap yok
  - **canlı**
- Sayılan aralık:
  - bitti: [b, bitiş]
  - cevap: [b, b + cevap]
  - unutuldu: hiç
- Oturumlar başlangıca göre sıralanır; önceki oturumlarla çakışan kısım sayılmaz (birleşim). Gece 04.00'ı geçen kısım ertesi güne yazılır.
- Kapanan oturum ve makbuzu 14 gün tutulur, sonra silinir; süre gunluk'ta kalır. 14 günden eski bir hücre sonradan gelirse süre eklemez.
- Tavan oturum başlarken saklanır: koç ayarı sonradan değişse de geçmiş oturumların süresi değişmez.

## Dosyalar
- `public/krono.js` = `functions/krono.js`: bütün hesap (birebir aynı; CI denetler). Sunucu: `kronoTx` (tetikleyici + bekçi). Telefon: `sayacBaslat`, `kronoDurdur`, `kronoTik`, `kronSoruCevap`.
- `writeDoc` defter alanlarını hiç yazmaz; açık öğrencide `timer` alanını da yazmaz.
- Kurallar:
  - `kronoUyg` yalnız koç ve sunucu yazar.
  - Öğrenci defterden oturum silemez.
- Bekçi (30 dk):
  - Açık öğrencide tavanı dolan oturumun aynasını kapatır.
  - `kronoKirli` kalmış kayıtları yeniden hesaplar.
  - Kapalı öğrencide eskisi gibi çalışır.

## Hata senaryoları
| Senaryo | Sonuç |
|---|---|
| İki cihazdan durdur | En erken durdurma geçerli, tek sayım |
| Telefonda başlat, bilgisayarda durdur | Aynı oturum, her yerde durur |
| İki cihaz internetsiz ayrı başlattı | Birleşim: üst üste dakikalar bir kez |
| Durdur kaydı geç geldi | Geçerli olur, cevap/soru kendiliğinden düzelir |
| Durdur kaydı hiç gelmedi | 4 saatte soru, öğrenci yazar |
| Sunucu iki kez/sıra dışı çalıştı | Makbuz: fark yok, değişiklik yok |
| Sunucu bir kez çalışamadı | `kronoKirli` kalır; bekçi 30 dk içinde hesaplar |
| Eski sürüm başlattı/durdurdu/tavanda kapattı | Sunucu deftere çevirir |
| Koç ayarı kapattı | Eski düzen; açık sayaç eski yolla bir kez yazılır |
| Koç tavanı değiştirdi | Geçmiş oturumlar değişmez |

## Testler
- `tests/krono.test.js` (19 test). Bunlardan biri 3000 turluk rastgele sınama: olaylar rastgele sırada, tekrarlı ve gecikmeli gelir; sonuç her seferinde defterin doğrudan hesabına eşit çıkar. Kasıtlı hata eklenince testler yakalıyor.
- `tests/e2e/senaryo.mjs` (7 yeni senaryo, demo modunda):
  - iki cihaz aynı sayaç
  - iki cihaz internetsiz ayrı başlattı (birleşim)
  - unutma + cevap + geç gelen durdurma
  - "Hiç çalışmadım"
  - eski sürümün açtığı sayaç
  - eski sürümün bekleyen kaydı
  - koç ayarı kapatınca geri dönüş
- `tests/rules.test.js`: defter hücreleri yazılır; makbuz yazılamaz; oturum silinemez.

## Açılış planı
1. Yayın: ayar "Kapalı" kalır, öğrenci tarafında hiçbir şey değişmez.
2. Koç 2–3 gönüllü öğrenciyi "Sadece seçtiklerim"e alır; 2–3 gün izlenir. Öncesinde canlı verinin salt okunur kopyasıyla prova yapılır: sunucunun ilk çalışmada ne yapacağına bakılır.
3. Gece 03.30–04.00 arası "Herkese açık".
