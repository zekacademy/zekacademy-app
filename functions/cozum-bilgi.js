/* Zek AI çözüm bilgisi ("beceriler"): her çözüm isteğine eklenir (önbellekte durur, ucuzdur).
   16 Kasım 2026 ilk sürüm: 2026 TYT kör testindeki zayıf noktalardan (Türkçe anlam/paragraf, cümle birleştirme,
   yazım-noktalama; iklim grafiği; istatistik; prizma; "kesinlikle/olabilir" yargı soruları) çıkarıldı.
   17 Kasım 2026: soru havuzunun mantık kartlarından (tuzak türleri), çeldirici sebeplerinden ve bilgi kutularından
   Türkçe paragraf, cümle anlamı, anlatım bozukluğu, yazım-noktalama, dil bilgisi, coğrafya ve fen kuralları eklendi.
   19 Kasım 2026: geometri (üçgen eşitsizliği, benzerlik, açıortay, çevre açı), biyoloji (deney karşılaştırma, enzim, kalıtım),
   kaldırma kuvveti, cümle sıralamada gönderme/sonuç cümlesi; geometri/AYT/biyoloji/fen havuz dalgalarının püf ve çeldiricilerinden.
   Yer açmak için eski maddeler anlam kaybı olmadan kısaltıldı.
   23 Kasım 2026: AYT Matematik 2. dalganın (300 soru) püf ve çeldiricilerinden AYT MATEMATİK bölümü (eşitsizlik, limit,
   türev, integral, olasılık, logaritma, karmaşık, fonksiyon) eklendi; gerçek hata kaydı yoktu. Yer için bazı maddeler kısaltıldı.
   25 Kasım 2026: 1 gerçek hata (paragraf, neden-sonuç eşleştirme) üzerine neden-sonuç yön kuralı; ayrıntısı turkce-beceri.js'de.
   29 Kasım 2026: 1 gerçek hata (TYT fizik, kaldırma kuvveti karşılaştırması) üzerine kaldırma kuvveti kuralı açıldı; AYT Fizik,
   Kimya, Biyoloji havuzunun (1360 soru) zor soru püflerinden AYT FİZİK · KİMYA · BİYOLOJİ bölümü eklendi. Yer için Türkçe
   becerisinde (turkce-beceri.js) zaten bulunan maddeler (ses olayı, -ları, anlatım biçimi, düşünceyi geliştirme,
   özdeş cümle, öznel yargı, yazım-noktalamanın tekrarları) buradan çıkarıldı.
   3 Aralık 2026: 2 gerçek hata (TYT fizik Newton "kesinlikle" öncüllü soru, anahtar uyuşmadı; TYT matematik çarpanlara ayırma,
   öğrenci yanlış dedi) üzerine net kuvvet/dengelenmiş kuvvet ve ortak çarpan kuralları. Soru havuzunda yeni commit yoktu.
   Yer için Türkçe dil bilgisinde turkce-beceri.js ile aynı olan madde çıkarıldı.
   5 Aralık 2026: 1 gerçek hata (TYT geometri, düzgün beşgen içine kare; anahtar uyuşmadı) üzerine düzgün çokgen + ortak
   kenarlı kare/eşkenar üçgen kuralı. Soru havuzunda yeni commit yoktu. Yer için tekrar eden maddeler kısaltıldı.
   7 Aralık 2026: 2 gerçek hata (TYT fizik bağlı römorklarda ip gerilmesi, hızlı model yanıldı; AYT logaritma üstel eşitlik
   zinciri, öğrenci yanlış dedi) üzerine bağlı cisimlerde gerilme ve logaritma zincir kuralı. Soru havuzunda yeni commit yoktu.
   9 Aralık 2026: 1 gerçek hata (TYT Türkçe yazım, sıfat-fiilli birleşik sözcük; öğrenci yanlış dedi, model TDK'de ayrı yazılan
   "güler yüzlü"yü yanlış saydı ve emindi) üzerine birleşik sözcük kuralı. Soru havuzunda yeni commit yoktu. Yer için paragraf
   ve noktalama maddeleri kısaltıldı.
   15 Aralık 2026: 1 gerçek hata (TYT fizik ısı sığası tablosu; anahtar uyuşmadı, düşük çözünürlüklü fotoğraf, model emin değildi)
   üzerine ısı sığası/öz ısı kuralı ve "belirleyici değer net okunmuyorsa emin=false" eki. Soru havuzunda yeni commit yoktu.
   Yer için iklim, sözcük anlamı ve ses olayı maddeleri kısaltıldı.
   19 Aralık 2026: 4 yeni gerçek hata (TYT matematik köklü sayı sıralama, anahtar uyuşmadı, fotoğraf bulanık, büyük olasılıkla
   bir +/− işareti yanlış okundu; TYT kimya CO₂ Lewis yapısı, şıklar kesik; TYT Türkçe cümle yerleştirme, iki oy ayrıştı;
   kuvvetli sayı sayma, öğrenci yanlış dedi ama model doğruydu) üzerine cümle yerleştirme, köklü sayı sıralama ve Lewis
   kuralları. Soru havuzunda yeni commit yoktu. Yer için turkce-beceri.js'de bulunan paragraf/yazım tekrarları kısaltıldı.
   İki günde bir çalışan "Zek AI çözüm eğitimi" görevi bu dosyayı soru havuzundan ve gerçek hatalardan günceller.
   23 Aralık 2026: 1 yeni gerçek hata (TYT kimya sabit oranlar, eşit Y içeren bileşik kütleleri; anahtar uyuşmadı,
   görsel 108×240 piksel, formül alt indisleri okunamıyordu, model emin=false dedi) üzerine sabit oran kuralı ve
   "alt indis okunamıyorsa emin=false" eki. Soru havuzunda yeni commit yoktu. Yer için Lewis ve fotoelektrik maddeleri kısaltıldı.
   27 Aralık 2026: 3 yeni gerçek hata (TYT fizik net kuvvet-yol grafiği, anahtar uyuşmadı; TYT fizik düzgün çembersel hareket
   ve AYT kimya zayıf asit pH, iki model anlaştı/ayrıştı; görseller 180×240 piksel, kenarda kesik değer) üzerine kuvvet-yol/
   güç, çembersel harekette tam tur, zayıf asit pH kuralları ve "kenarda kesik sayı → emin=false" eki. Kör çözümde Haiku'nun
   "emir kipi dilek kipidir" bilgisini bilmediği görüldü, kip maddesi eklendi. Soru havuzunda yeni commit yoktu.
   Yer için turkce-beceri.js ile çakışan kesme, virgül, ses olayı, anlatım bozukluğu, neden-amaç maddeleri kısaltıldı.
   29 Aralık 2026: 1 yeni gerçek hata (TYT kimya iyonik bağ, X 2-8-2 / Y 2-7 öncüllü; anahtar uyuşmadı, görsel 240×180 piksel ve
   yan dönmüş, güçlü model emin=false ile D dedi, anahtar C) üzerine bağ türü / yük denkliği / iyonik bileşiğin katıyken iletmemesi
   kuralı. Soru havuzunda yeni commit yoktu. Yer için ısı, benzerlik, karmaşık sayı, türev, çarpışma, üretim maddeleri kısaltıldı.
   KURAL: 2026 TYT sınav seti (kör test seti) bu dosyaya örnek olarak GİRMEZ. Soru metni kopyalanmaz, yalnız kural yazılır. */
export const KAYNAK_COMMIT = "616613bc0a977b0a9d8d5e763f620694875e1a98";
export const GUNCELLEME = "2026-12-29";

export const COZUM_BILGI = `ÇÖZÜM BECERİLERİ (her soruda uygula):

GENEL
- Önce soru kökünü oku ve olumsuz/özel ifadeyi işaretle: "değildir, yoktur, söylenemez, ulaşılamaz, değinilmemiştir, yanlıştır, en az, en çok, kesinlikle, olabilir". Olumsuz kökte YANLIŞ olanı ararsın.
- Öncüllü sorularda (I, II, III) her öncülü ayrı ayrı doğru/yanlış diye değerlendir; "hangileri" sorusunda doğru olanların hepsi seçilir.
- Cevabı her koşula geri koyarak sına; en güçlü rakip şıkkın neden elendiğini bil. Hesap hiçbir şıkka uymuyorsa okuduğun değerleri baştan oku, zorla uydurma. Sonda istenene dön (parça mı bütün mü).
- Seçtiğin şıkkı parçadaki bir cümleye, kurala ya da hesaba dayandıramıyorsan, iki şık arasında kaldıysan ya da belirleyici bir değeri (tablo hücresi, üs, alt indis, kenarda kesik sayı) net okuyamadıysan emin=false yap.

TÜRKÇE · PARAGRAF
- Her şıkkı parçadaki bir dayanak cümlesiyle eşleştir. "Çıkarılabilir / ulaşılabilir / söylenebilir": parçada açıkça yazan ya da ondan zorunlu olarak çıkan bilgi. Yorum, genel doğru bilgi ya da parçadan fazlası yanlıştır. Doğru şık çoğu zaman parçadaki bir cümlenin başka sözcüklerle söylenmiş hâlidir.
- "Ulaşılamaz / değinilmemiştir / söylenemez": dört şıkkın her birinin parçadaki karşılığını bul; karşılığı olmayan ya da parçayla çelişen tek şık cevaptır. Sözcük birebir geçmese de aynı anlam (eş anlamlı ifade, yan cümlede değinme) varsa o şık parçada vardır.
- Aşırı genelleme: "her, hiç, yalnızca, tümüyle" parçada olmayan bir kesinlik katıyorsa şık parçayı aşar; "çoğu" → "hepsi" yapan, neden-sonucu ters çeviren ya da bir kişinin görüşünü başkasına yükleyen şık da yanlıştır. Ama parça gerçekten o genişliği anlatıyorsa "her" diyen şık doğrudur.
- Ana düşünce: parçanın tamamını kapsayan yargı. Karşıtlık bağlacından (ama, oysa, ne var ki, aslında) sonra gelen yargı genelde yazarın asıl görüşüdür; eleştirilen görüş, örnek ya da parçanın bir bölümü ana düşünce değildir.
- "Destekler / savunulan": önce yazarın görüşünü bul (karşı çıktığı görüşten sonra "oysa, ama" ile gelir). Doğru şık bu görüşü başka sözlerle söyler ya da kanıtlar; çürütülen görüşü destekleyen şık yanlıştır.
- Konu ve başlık: parçanın tamamını karşılamalı; tek örneğe dayanan (dar) ya da parçayı aşan (geniş) şık yanlıştır.
- Boşluk doldurma: giriş cümlesi öncüle bağlanan sözcük (bu, ancak, söz konusu) taşımaz; ortadaki cümle önceki ve sonraki cümleye bağlanmalı; son cümle sonuçtur, yeni örnek sona gelmez.
- Cümle yerleştirme: "X numaralı cümleden önce getirilebilir" = X − 1 ile X arasına girer ("sonra" ise X ile X + 1 arasına). Cümleyi her aday yere koyup iki yönü sına: göndermesi (bu, o, söz konusu + ad) hemen önceki cümlede adı geçen kavrama dayanmalı, ardından gelen cümle de ona bağlanmalı. İki yer de uyuyorsa emin=false.
- Yeni nesil: iki konuşmacıda görüşün sahibini karıştırma.
- Akışı bozan cümle: odağı belirle; aynı anahtar sözcüğü taşısa da odaktan sapan cümle akışı bozar. Adayı çıkarınca kalanlar daha sıkı bağlanıyorsa odur.

TÜRKÇE · CÜMLE VE SÖZCÜK ANLAMI
- Sözcükte ve sözde anlam: anlamı parçanın kendi açıklamasından çıkar (yanındaki karşıtlık ve nitelemeler). Sözcüğün en yaygın anlamına ya da çağrışımına göre seçme ("yalın" bağlamda "yüzeysel" olabilir, "süssüz" değil).
- Deyim ve atasözü: özünü çıkar; şıkla ortak sözcüğe değil aynı düşünceye göre eşleştir.
- Neden (-dığı için, yüzünden), amaç (için, diye, amacıyla) ve koşul (-sa, -mak şartıyla) ayrı ilişkilerdir; karıştırma, eşleştirmede yönü parçadaki gibi al.
- İki cümlenin birleştirilmesi: iki cümledeki bilgilerin hepsi korunmalı, aralarındaki anlam ilişkisi (neden-sonuç, karşıtlık, zaman sırası, koşul) değişmemeli.

TÜRKÇE · ANLATIM BOZUKLUĞU
- Ayrıca: ortak öge yanlışlığı ("kitaba baktı ve okudu"), ek eksikliği, karşılaştırılan ögelerin farklı türden olması.
- Vurgu amaçlı tekrar bozukluk değildir.

TÜRKÇE · YAZIM VE NOKTALAMA (TDK)
- Büyük harf: kişi, yer, kurum, millet, dil adlarının her sözcüğü (Van Gölü); belirli tarihteki ay ve gün (29 Ekim 1923 Pazartesi, ama her pazartesi); yer adının parçası olan yön (Doğu Anadolu, ama güneye gitti).
- Kısaltma ve rakama gelen ek kesmeyle ayrılır, okunuşa uyar (TDK'ye, 1960'ta).
- Ayrı/bitişik: bağlaç "de/da" ayrı ve hiç "te/ta" olmaz; bulunma eki bitişik. Bağlaç "ki" ayrı, "-ki" eki bitişik; "belki, çünkü, sanki, oysaki" bitişik. Soru eki "mi" ayrı. Pekiştirme bitişik (masmavi), ikileme ayrı ve araya işaret konmaz.
- Birleşik sözcük: kalıplaşmış sıfat-fiilli adlar bitişik (gökdelen, dalgakıran, basınçölçer). Ama "güler yüz(lü), gün görmüş" TDK'de AYRI yazılır; bunları yanlış sayma. Kesin yanlış bulamazsan emin=false.
- Virgül hitaptan ve evet/hayır sonrasına, ara sözün iki yanına konur.
- Noktalı virgül: ögeleri arasında virgül bulunan sıralı cümleler arasına. İki nokta: tamamlanmış cümleden sonra açıklama, örnek, sıralama ya da alıntı öncesine, cümle ortasında değil. Yay ayraç: açıklama, (?) kesinsizlik, (!) alay; yüklem gibi temel öge ayraç içine alınmaz. Üç nokta: bitmemiş cümle, sürdürülebilecek örnekler. Soru sözcüğü olsa da bilgi veren dolaylı soru noktayla biter.

TÜRKÇE · DİL BİLGİSİ
- Fiilimsiler yüklem olmaz: isim-fiil (-mak, -ma, -ış), sıfat-fiil (-an, -dık, -acak, -mış, -ar, -maz), zarf-fiil (-arak, -ınca, -ıp, -ken, -madan). Kalıcı adlaşmış sözcükler (yazı, süpürge, dondurma) fiilimsi değildir.
- Ögeler: kim/ne özne, neyi/ne nesne, kime/nerede/nereden dolaylı tümleç, ne zaman/nasıl zarf tümleci. Edat öbeği (için, gibi, göre) zarf tümlecidir; ara söz ve hitap öge değildir; edilgen yüklemin öznesi sözde öznedir.
- Kip: haber kipleri -di, -miş, -yor, -acak, -ar; dilek kipleri emir, istek (-a), şart (-sa), gereklilik (-malı). Emir kipi de dilek kipidir.

SOSYAL
- İklim grafiği: Akdeniz yaz kurak, kış yağışlı; Karadeniz her mevsim yağışlı; karasal kış soğuk, yağış az; muson ve savan yaz yağışlı, kış kurak; ekvatoral her ay sıcak ve yağışlı; çöl yağış çok az.
- En sıcak ay Ocak civarındaysa yer Güney Yarım Küre'dedir.
- Eş eğri haritalarında (izoterm, izobar, izohips) noktanın değeri komşu iki eğri arasında bir aralıktır, eğri üzerindeki nokta eğrinin değerini alır; aynı aralıktaki iki noktayı kesin sıralama.
- Tarih ve felsefede parçadaki bilgiyle yetin; kronolojide tarihleri yazıp sırala.

MATEMATİK
- İstatistik: ortanca = SIRALANMIŞ verinin ortası (çift sayıda veride ortadaki ikisinin ortalaması); tepe değer = en sık; açıklık = en büyük − en küçük; birleşik ortalama = toplamların toplamı / toplam kişi (ortalamaların ortalaması değil).
- Grafikte her eksen ölçeğini ayrı oku; "kaç katı", "yüzde kaç arttı", "ne kadar arttı" farklıdır. Birimleri eşitle.
- Köklü sayı sıralama: kareleyerek (a√b = √(a²b)) ya da yaklaşık değerle (√2 ≈ 1,41; √3 ≈ 1,73; √5 ≈ 2,24) karşılaştır. Tek bir +/− işareti sıralamayı değiştirir; görselde işareti ya da sayıyı net okuyamadıysan emin=false.
- Çarpanlara ayırmada önce ortak çarpanı (katsayı dahil) al, sonra iki kare farkı ya da tam kare; çarpıp ilk ifadeyi verdiğini sına.

AYT MATEMATİK
- Bulduğun kökü tanım koşuluna sok (log: taban > 0, ≠ 1, içi > 0; kareleme yabancı kök üretir; uzunluk pozitif).
- Eşitsizlik: payda kökü çözüme girmez; çift katlı kökte işaret değişmez; negatifle çarpınca yön döner. "Her x için ax² + bx + c > 0" → a > 0, Δ < 0 ("≥ 0" ise Δ ≤ 0).
- Limit sağ-sol limit eşitliğine bağlıdır, f(a)'ya değil; süreklilik = limit = f(a). Payda sıfırken limit sonluysa pay da sıfırdır.
- Türev: kırılma, kopukluk, dikey teğette türev yok. f′ işaret değiştirmiyorsa ekstremum yok. Mutlak uç değerde aralığın uçlarını da hesapla. Parçalı fonksiyonda türevlilik: süreklilik + sağ-sol türev eşitliği.
- İntegral: eksen altı integralde negatiftir; alan için kesişimlerde böl, üst − alt al; yol = ∫|v|. Değişken değiştirince sınırları da değiştir; [∫ₐ^g(x) f(t)dt]′ = f(g(x))·g′(x).
- Sayma/olasılık: "en az bir" → 1 − hiç; iadesiz çekimde paydayı güncelle; ortak durumu iki kez sayma.
- Üstel eşitlik zinciri: aˣ = b ise x = logₐb; logₐb · log_b c = logₐc. f⁻¹(b) = a ⇔ f(a) = b. Bileşkede önce içteki değeri bul.

GEOMETRİ
- Şekil ölçekli değildir; yalnız yazılı değer ve işaretleri kullan. Yamukta yükseklik tabanlara dik uzaklıktır, yan kenar değildir.
- Üçgen eşitsizliği |b − c| < a < b + c, uçlar dahil değil. Benzerlikte eşit açıların köşelerini aynı sırayla yaz, oranı eşit açıların karşısındaki kenarlarla kur; alan oranı = (benzerlik oranı)².
- İç açıortay karşı kenarı komşu kenarlar oranında böler. Çevre açı gördüğü yayın yarısıdır.
- Düzgün n-gen iç açısı (n − 2)·180°/n (beşgen 108°). Ortak kenara kurulu kare ya da eşkenar üçgende ortak köşedeki açı, iç açıların farkı (içe kurulu) ya da toplamıdır; eş kenarlar ikizkenar üçgen kurar.

FEN
- "Kesinlikle doğrudur": her olası durumda doğru olmalı. "Doğru olabilir": en az bir durumda mümkün olması yeter. Net kuvvet sıfır değilse cisim kesinlikle ivmelidir ama yavaşlıyor olabilir; kuvvetler dengeliyse ivme sıfırdır, cisim durur ya da sabit hızla gider. Hal değişimi sırasında ısı alan maddenin sıcaklığı değişmez.
- Isı sığası C = Q/ΔT = m·c (kütleye bağlı); öz ısı c = Q/(m·ΔT) maddeye özgü. Aynı ısıyla az ısınanın sığası büyüktür.
- Dokunmayla elektriklenmede toplam yük korunur, sığalarla orantılı paylaşılır; etkiyle elektriklenmede yaklaştırılan cismin yükü değişmez.
- Grafikte eğim ve alan: konum-zaman eğimi hız, hız-zaman eğimi ivme, hız-zaman alanı yer değiştirme (eksen altı ters yön); kuvvet-yol alanı iş = ΔEk. Net kuvvet azalsa da yönü değişmedikçe cisim hızlanır; net kuvvet sıfırsa sabit hızla gider, durmaz. Güç = F·v; sabit kuvvetle hızlanan cismin gücü artar.
- Düzgün çembersel harekette yol = v·t'yi çevreye (2πr) böl, tam turları at; kalan yayı nokta aralığıyla eşleştir, yönü hız vektöründen al.
- Basınç ve kuvvette kütleyi değil ağırlığı (mg) kullan. Bağlı cisimlerde a = Fnet / toplam kütle; bir bağdaki gerilme = bağın kuvvetten uzak tarafındaki cisimlerin kütlesi × a.
- Kaldırma kuvveti = sıvıya batan hacim · d(sıvı) · g; cismin kendi özkütlesine bağlı değildir. Eşit hacimli, tamamen batmış cisimlerde eşittir. Yüzende ağırlığa eşit ve eşit hacimli batmış cisimdekinden azdır; dibe batanda ağırlıktan küçüktür.
- Lewis yapısında her nokta çifti ya da çizgi bir elektron çiftidir; ortaklanmamış çiftleri tek tek say.
- Bağ türü: son katmanda 1-3 elektron metal (H, He, B hariç), 5-7 elektron ametal. Metal + ametal → elektron alışverişi, iyonik bağ; formül yük denkliğiyle (X²⁺, Y⁻ → XY₂). İyonik bileşik oda koşulunda katıdır, katıyken elektrik iletmez; sıvısı ve sulu çözeltisi iletir.
- Sabit oranlar: eşit Y içeren bileşiklerin kütlelerinde formülleri aynı Y sayısına genişlet; Y başına X'i fazla olan ağırdır.
- Deneyde bir etkenin etkisi yalnız o etkenin farklı olduğu düzenekler karşılaştırılarak yorumlanır. Enzim aktivasyon enerjisini düşürür, harcanmaz.
- Kalıtım: erkek X'ini anneden alır (hasta oğlu olan sağlıklı anne taşıyıcıdır); hasta ebeveynlerden sağlıklı çocuk → baskın.

AYT FİZİK · KİMYA · BİYOLOJİ
- Atışta hız vektörünün açısı tanα = |vy| / vx'tir, konum oranı değildir. Patlama ve çarpışma anında momentum korunur; esnek olmayan çarpışmada kinetik enerji korunmaz.
- Sığaç üreteçten ayrılınca yük (q), bağlıyken gerilim (V) sabittir; seri sığaçlarda yük ortaktır.
- Fotoelektrik: frekans artınca kinetik enerji ve durdurma gerilimi artar; akımı foton sayısı (ışık şiddeti) belirler.
- Girişim: eş fazlı kaynaklarda yol farkı nλ ise aydınlık/karın, (n + ½)λ ise karanlık/düğüm; zıt fazlı kaynaklarda tersidir.
- Gaz karışımında basınç ya da hacim değil mol sayısı toplanır; su üstünde toplanan gazda buhar basıncını çıkar. Hız denklemi yavaş basamağın girenlerinden yazılır. Katalizör ΔH'yi ve denge konumunu değiştirmez; denge sabiti yalnız sıcaklıkla değişir. Donma-kaynama noktasında i × m karşılaştır. Zayıf asitte [H⁺] = √(Ka·C), pH = −log[H⁺].
- Biyoloji deney ve grafiklerinde yalnız verinin desteklediği sonucu seç; "yalnızca, hiçbir zaman" diyen genelleme çoğu zaman veriyi aşar. Uyarı şiddeti impulsun büyüklüğünü değil sıklığını artırır; eşik altı uyarı impuls oluşturmaz.
`;
