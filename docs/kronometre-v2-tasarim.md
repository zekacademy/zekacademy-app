# Kronometre v2 — tasarım (19 Aralık 2026, onay bekliyor)

## Koça kısa anlatım

**Bugünkü yapının sorunu:** Süre "olay olunca ekle" mantığıyla tutuluyor ("durdurdu → güne 45 dk ekle"). Olay iki kez gelirse süre iki kez yazılıyor, hiç gelmezse kayboluyor, geç gelirse çöpe gidiyordu. Sayaç da öğrencinin dev kaydının bir parçası; telefon, bilgisayar, koç ve sunucu aynı kayda yazıp birbirini eziyordu. Bunu önlemek için üst üste yamalar eklendi ve her yama yeni bir açık doğurdu.

**Yeni yapı — "defter" mantığı:**
1. Her çalışma oturumu öğrencinin kaydında **tek satırlık bir defter kaydı** olur: "13:05'te başladı, Geometri görevi, telefondan".
2. Durdurunca aynı satıra **"14:40'ta bitti"** eklenir. Hiçbir zaman toplam süreye "ekleme" yapılmaz.
3. **Günün süresi her seferinde defterden baştan hesaplanır.** Bir kayıt iki kez gelse, geç gelse, iki cihazdan gelse de sonuç aynı ve doğru çıkar. Aynı saatler iki kez sayılamaz: telefonla bilgisayarın üst üste binen dakikaları tek sayılır.
4. **Tek sayaç, bütün cihazlar:** Açık oturum sunucudadır. Telefondan başlatıp bilgisayarı açan öğrenci aynı sayacı akarken görür. Referans **ilk başlatılan an**dır. Hangi cihazdan "Durdur"a basılırsa basılsın oturum her yerde biter; **ilk basılan "Durdur" geçerlidir**.
5. **Unutulan sayaç:** 4 saat dolunca sayaç durur, kaydı silinmez. Öğrenciye "4 saati geçti, unuttun mu?" sorulur, öğrenci seçer ya da yazar. İnternetsiz telefonun gerçek "Durdur" bilgisi sonradan gelirse o geçerli olur ve soru kendiliğinden kalkar.
6. **Eski sürümde kalan uygulama:** Kendini yeniler (Ctrl+R gibi). Yenilenene kadar sunucu eski usul kayıtları yeni deftere çevirir.
7. **Hiçbir yazma başka bir yazmayı ezemez:** Başlat, durdur, bekçi ve cevap defterin ayrı hücrelerine yazılır.

**Mevcut veriler:** Geçişten önceki bütün günlerin süreleri olduğu gibi "taban" olarak dondurulur; yeni günler defterden hesaplanır. Geçiş gecesi 03.30 yedeğinden sonra yapılır. Ardından her öğrencinin her günü eski ve yeni hesapla karşılaştırılır; 1 dakika fark çıkarsa geri alınır.

## Doğrulanan teknik gerçekler (Firebase belgeleri)
- İstemci işlemleri (transaction) **internet yokken başarısız olur**. Bu yüzden başlat/durdur istemcide transaction kullanmaz; düz alan yazımıdır ve internetsizken kuyruğa girer.
- İnternetsiz yazımlar bağlanınca gönderilir; aynı alana iki yazımda **son yazan kazanır**. Bu yüzden her cihaz kendi hücresine yazar (`bitis.{cihaz}`), hücreler çakışmaz.
- Sunucu fonksiyonları transaction kullanabilir. Günün toplamı (önbellek) sunucuda transaction içinde, kaydın en güncel hâlinden hesaplanır; sıra dışı tetiklenme eski değer yazamaz.

## Veri yapısı
```
students/{uid} (ve kamp/{uid}):
  krono: {
    "<startMs>": {
      b: startMs, cihaz: "tel"|"pc"|"tab", cid,          // başlatan
      g: görevId?, gd: görevGünü?, d: ders?,              // neye çalıştı
      bitis: { "<cid>": stopMs },                         // her cihaz kendi hücresi; geçerli = en küçüğü
      bekci: atMs?,                                       // tavanı aştı, süre bekliyor
      cevap: { dk, at }?,                                 // öğrencinin "unuttun mu?" cevabı
      elle: { dk } | { s: bitişMs }?                      // elle eklenen çalışma
    } }
  kronoTaban: { "<gün>": dk }      // geçişten önceki günlerin donmuş toplamı
  kronoDuzelt: { "<gün>": {dk, at} }  // "günün toplamını düzelt"
  gunluk: { "<gün>": dk }          // SADECE sunucunun yazdığı önbellek (veli, ödül, bonus okur)
```
- Oturumun sayılan aralığı: `[b, min(geçerli bitiş, b + tavan)]`. Bitiş yoksa ve süre dolmamışsa: canlı. Bitiş yok ve tavan dolduysa: cevap varsa `cevap.dk`, yoksa 0 (soru bekler).
- Gün toplamı = `taban[gün] + düzeltme + (o güne düşen aralıkların BİRLEŞİMİNİN uzunluğu) + saatsiz elle dakikalar`. 04.00 sınırını geçen aralık iki güne bölünür.
- 120 günden eski oturumlar sunucuda transaction içinde tabana katlanıp silinir (kayıt büyümesin).

## Kurallar
- `krono` alanını uygulamanın genel "fark yazıcısı" hiç yazmaz; yalnız özel fonksiyonlar tek tek hücre yazar (`updateDoc(FieldPath("krono", key, "bitis", cid), ms)`).
- Başlatırken açık oturum görünüyorsa yenisi açılmaz, mevcut gösterilir. İki cihaz internetsizken ayrı ayrı başlattıysa birleşim hesabı çift sayımı önler; ilk başlayan sayaç olarak gösterilir, "Durdur" hepsini kapatır.
- Görev süresi (`dk`) oturumlardan hesaplanır; program verisine (`weeks`) sunucu yazmaz.
- Başlangıç zamanı sunucu saatine göre düzeltilmiş istemci saatidir; güvenlik kuralı geleceğe (5 dk'dan fazla) başlangıcı reddeder.
- Uygulama öne geldiğinde ve kronometre düğmelerinde sürüm denetimi; eskiyse sayfa yenilenir.

## Hata senaryoları ve sonuçları
| Senaryo | Eski yapı | Yeni yapı |
|---|---|---|
| İki cihazdan aynı anda durdur | anahtar ile korunuyordu | en erken durdurma geçerli, tek sayım |
| Telefonda başlat, bilgisayarda devam/durdur | çoğu zaman çalışıyordu | aynı oturum, bilgisayardan durdur |
| İki cihaz internetsiz ayrı başlattı | süre kaybı ("ezildi") | birleşim: üst üste dakikalar bir kez |
| Durdur kaydı geç geldi (internetsiz) | bekçiden sonra atılıyordu | geçerli olur, soru kalkar |
| Durdur kaydı hiç gelmedi | kayıp | 4 saatte soru, öğrenci yazar |
| Uygulama eski sürümde | hatalı yazım | kendini yeniler; sunucu çevirir |
| Sunucu tetikleyicisi iki kez/sıra dışı çalıştı | çift ekleme riski | baştan hesap, aynı sonuç |
| Koç programı düzenlerken öğrenci durdurdu | birbirini ezme riski | farklı alanlar, çakışma yok |
| Gece 04.00'ı geçen çalışma | bölünüyordu | bölünür (aynı) |
| Saat yanlış telefon | düzeltmeli | düzeltmeli + kural denetimi |

## Test planı
- Birim: gün toplamı hesabı (birleşim, 04.00, tavan, cevap, elle, düzeltme, taban), geçiş dönüştürücüsü, eski usul kayıt çevirici, 120 gün katlama.
- Tarayıcı senaryoları (gerçek Firebase emülatörüyle, birden çok tarayıcı penceresi): telefon+bilgisayar aynı sayaç, internetsiz başlat/durdur, uygulamayı kapatıp açma, eski sürüm, unutma + geç gelen durdur, iki cihaz internetsiz başlat.
- Geçiş provası: canlı verinin salt okunur kopyasıyla her öğrencinin her günü eski = yeni.
- Pilot: birkaç gönüllü öğrenci, 2–3 gün; sonra herkes.
