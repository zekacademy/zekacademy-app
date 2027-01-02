/* Zekacademy koçluk uygulaması */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, initializeAuth, inMemoryPersistence, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, setPersistence, browserLocalPersistence, browserSessionPersistence, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { yolAl, esit, haftaBirlestir } from "./birlestir.js";
import { sayacParca, bekleyenGunDk, bekleyenGorevDk, SAYAC_TAVAN_DK, GUN_BAS_SAAT, trGun, gunSonu as gunSinirMs, gunBasi, bekleyenler } from "./sayac-isle.js";
import { kronoAcikMi, kronoAciklar, kronoUnutulanlar, kronoBekleyen, kronoKatki, kronoTimer, esitDeger as kronoEsit } from "./krono.js";
import { getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, setDoc as fsSetDoc, updateDoc as fsUpdateDoc, deleteDoc as fsDeleteDoc, deleteField, increment, FieldPath, collection, onSnapshot, query, where, getDoc, getDocs, getDocFromServer, runTransaction } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getMessaging, getToken, isSupported as messagingSupported } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-functions.js";
import { firebaseConfig, vapidKey } from "./firebase-config.js";
import { ZEK, zekRng, zekGun, KAMP_ZEK, kampZekGun } from "./zek.js";
const fbApp = initializeApp(firebaseConfig);
/* Koçun "Demo öğrenci" önizlemesi açıkken hiçbir şey veritabanına yazılmaz */
const onzYok = () => Promise.resolve();
const setDoc = (...a) => window.ZK_ONZ ? onzYok() : fsSetDoc(...a);
const updateDoc = (...a) => window.ZK_ONZ ? onzYok() : fsUpdateDoc(...a);
const deleteDoc = (...a) => window.ZK_ONZ ? onzYok() : fsDeleteDoc(...a);

/* ---------- Müfredat (Zekacademy şablonundan) ---------- */
const CUR = {"TYT": [{"k": "tr", "n": "Türkçe", "g": "Türkçe", "t": ["Sözcükte Anlam", "Söz Yorumu", "Deyimler ve Atasözleri", "Cümlede Anlam", "Ses Bilgisi", "Sözcükte Yapı/Ekler", "Sözcük Türleri", "Fiiller-Fiilimsiler-Ek Fiiller-Çatı", "Sözcük Grupları", "Cümlenin Ögeleri", "Cümle Türleri", "Anlatım Bozukluğu", "Yazım Kuralları", "Noktalama İşaretleri"]}, {"k": "mat", "n": "Matematik · İlk 12 Konu", "g": "Matematik", "t": ["Temel Kavramlar", "Rasyonel Sayılar", "Sayı Basamakları", "Bölme ve Bölünebilme", "Ebob – ekok", "Basit Eşitsizlikler", "Mutlak Değer", "Üslü Sayılar", "Köklü Sayılar", "Çarpanlara Ayırma", "Oran Orantı", "Denklem Çözme"]}, {"k": "prob", "n": "Matematik · Problemler", "g": "Matematik", "t": ["Sayı Problemleri", "Kesir Problemleri", "Yaş Problemleri", "Hareket Hız Problemleri", "İşçi Emek Problemleri", "Yüzde Problemleri", "Kar Zarar Problemleri", "Karışım Problemleri", "Grafik Problemleri", "Rutin Olmayan Problemleri"]}, {"k": "matd", "n": "Matematik · Diğer Konular", "g": "Matematik", "t": ["Kümeler-Kartezyen Çarpım", "Mantık", "Fonksiyonlar", "Polinomlar", "2.Dereceden Denklemler", "Permütasyon ve Kombinasyon", "Olasılık", "Veri – İstatistik"]}, {"k": "geo", "n": "Geometri", "g": "TYT/AYT", "t": ["Temel Kavramlar", "Doğruda Açılar", "Üçgende Açılar", "Özel Üçgenler", "Dik Üçgen", "İkizkenar Üçgen", "Eşkenar Üçgen", "Açıortay", "Kenarortay", "Eşlik ve Benzerlik", "Üçgende Alan", "Üçgende Benzerlik", "Açı Kenar Bağıntıları", "Çokgenler", "Özel Dörtgenler", "Dörtgenler", "Deltoid", "Paralelkenar", "Eşkenar Dörtgen", "Dikdörtgen", "Kare", "Yamuk", "Çemberde Açı", "Çemberde Uzun", "Dairede Çevre ve Alan", "Noktanın Analitiği", "Doğrunun Analitiği", "Dönüşüm Geometrisi", "Çemberin Analitiği", "Katı Cisimler", "Prizmalar", "Küp", "Silindir", "Piramit", "Koni", "Küre"]}, {"k": "tar", "n": "Tarih", "g": "Sosyal", "t": ["TYT Tarih", "Tarih ve Zaman", "İnsanlığın İlk Dönemleri", "Ortaçağ’da Dünya", "İlk ve Orta Çağlarda Türk Dünyası", "İslam Medeniyetinin Doğuşu", "İlk Türk İslam Devletleri", "Yerleşme ve Devletleşme Sürecinde Selçuklu Türkiyesi", "Beylikten Devlete Osmanlı Siyaseti(1300-1453)", "Dünya Gücü Osmanlı Devleti (1453-1600)", "Yeni Çağ Avrupa Tarihi", "Yakın Çağ Avrupa Tarihi", "Osmanlı Devletinde Arayış Yılları", "18. Yüzyılda Değişim ve Diplomasi", "En Uzun Yüzyıl", "Osmanlı Kültür ve Medeniyeti", "20. Yüzyılda Osmanlı Devleti", "I. Dünya Savaşı", "Mondros Ateşkesi, İşgaller ve Cemiyetler", "Kurtuluş Savaşına Hazırlık Dönemi", "I. TBMM Dönemi", "Kurtuluş Savaşı ve Antlaşmalar", "II. TBMM Dönemi ve Çok Partili Hayata Geçiş", "Türk İnkılabı", "Atatürk İlkeleri", "Atatürk Dönemi Türk Dış Politikası"]}, {"k": "cog", "n": "Coğrafya", "g": "Sosyal", "t": ["Doğa ve İnsan", "Dünya’nın Şekli ve Hareketleri", "Coğrafi Konum", "Harita Bilgisi", "Atmosfer ve Sıcaklık", "İklimler", "Basınç ve Rüzgarlar", "Nem, Yağış ve Buharlaşma", "İç Kuvvetler / Dış Kuvvetler", "Su – Toprak ve Bitkiler", "Nüfus", "Göç", "Yerleşme", "Türkiye’nin Yer Şekilleri", "Ekonomik Faaliyetler", "Bölgeler", "Uluslararası Ulaşım Hatları", "Çevre ve Toplum", "Doğal Afetler"]}, {"k": "fel", "n": "Felsefe", "g": "Sosyal", "t": ["Felsefenin Konusu", "Bilgi Felsefesi", "Varlık Felsefesi", "Ahlak Felsefesi", "Sanat Felsefesi", "Din Felsefesi", "Siyaset Felsefesi", "Bilim Felsefesi"]}, {"k": "fiz", "n": "Fizik", "g": "Fen", "t": ["Fizik Bilimine Giriş", "Madde ve Özellikleri", "Sıvıların Kaldırma Kuvveti", "Basınç", "Isı, Sıcaklık ve Genleşme", "Hareket ve Kuvvet", "Dinamik", "İş, Güç ve Enerji", "Elektrik", "Manyetizma", "Dalgalar", "Optik"]}, {"k": "kim", "n": "Kimya", "g": "Fen", "t": ["Kimya Bilimi", "Atom ve Yapısı", "Periyodik Sistem", "Kimyasal Türler Arası Etkileşimler", "Maddenin Halleri", "Kimyanın Temel Kanunları", "Kimyasal Hesaplamalar", "Karışımlar", "Asitler, Bazlar ve Tuzlar", "Endüstride ve Canlılarda Enerji", "Kimya Her Yerde"]}, {"k": "bio", "n": "Biyoloji", "g": "Fen", "t": ["Canlıların Ortak Özellikleri", "Canlıların Temel Bileşenleri", "Hücre ve Organeller – Madde Geçişleri", "Canlıların Sınıflandırılması", "Hücrede Bölünme – Üreme", "Kalıtım", "Ekosistem"]}], "AYT": [{"k": "amat", "n": "Matematik", "g": "SAY · EA", "t": ["Polinomlar", "Fonksiyonlar", "2.Dereceden Denklemler", "Permütasyon ve Kombinasyon", "Binom ve Olasılık", "İstatistik", "Karmaşık Sayılar", "Eşitsizlikler", "Parabol", "Trigonometri", "Logaritma", "Diziler", "Limit", "Türev", "İntegral"], "a": ["SAY", "EA"]}, {"k": "afiz", "n": "Fizik", "g": "SAY", "t": ["Vektörler", "Bağıl Hareket", "Newton’un Hareket Yasaları", "Bir Boyutta Sabit İvmeli Hareket", "Atışlar", "Enerji ve Hareket", "İtme ve Momentum", "Tork Denge", "Kütle ve Ağırlık Merkezi", "Basit Makineler", "Düzgün Çembersel Hareket", "Eylemsizlik ve Açısal Momentum", "Kütle Çekim Kuvveti", "Basit Harmonik Hareket", "Dalga Mekaniği", "Elektrik Alan ve Potansiyel", "Paralel Levhalar ve Sığa", "Manyetik Alan ve Manyetik Kuvvet", "İndüksiyon, Alternatif Akım ve Transformatörler", "Atom Modelleri", "Büyük Patlama ve Parçacık Fiziği", "Radyoaktivite", "Özel Görelilik", "Kara Cisim Işıması", "Fotoelektrik Olay ve Compton Olayı", "Modern Fiziğin Teknolojideki Uygulamaları"], "a": ["SAY"]}, {"k": "akim", "n": "Kimya", "g": "SAY", "t": ["Modern Atom Teorisi", "Gazlar", "Sıvı Çözeltiler", "Kimyasal Tepkimelerde Enerji", "Kimyasal Tepkimelerde Hız", "Kimyasal Tepkimelerde Denge", "Asit-Baz Dengesi", "Çözünürlük Dengesi", "Kimya ve Elektrik", "Organik Kimyaya Giriş", "Hidrokarbonlar (Alkan, Alken, Alkin)", "Aromatik Bileşikler", "Alkoller ve Eterler", "Karbonil Bileşikleri (Aldehit ve Keton)", "Karboksilik Asitler ve Esterler", "Organik Tepkimeler ve İzomeri", "Enerji Kaynakları ve Bilimsel Gelişmeler"], "a": ["SAY"]}, {"k": "abio", "n": "Biyoloji", "g": "SAY", "t": ["Sinir Sistemi", "Endokrin Sistem", "Duyu Organları", "Destek ve Hareket Sistemi", "Sindirim Sistemi", "Dolaşım ve Bağışıklık Sistemi", "Solunum Sistemi", "Boşaltım Sistemi", "Üreme Sistemi ve Embriyonik Gelişim", "Komünite ve Popülasyon Ekolojisi", "Genetik Şifre-Protein Sentezi", "Fotosentez – Kemosentez", "Hücresel Solunum", "Bitki Biyolojisi", "Canlılar ve Çevre"], "a": ["SAY"]}, {"k": "aede", "n": "Edebiyat", "g": "EA · SÖZ", "t": ["Güzel Sanatlar ve Edebiyat", "Metinlerin Sınıflandırılması", "Şiir Bilgisi", "Edebi Sanatlar", "Türk Edebiyatı Dönemleri", "İslamiyet Öncesi Türk Edebiyatı ve Geçiş Dönemi", "Halk Edebiyatı", "Divan Edebiyatı", "Tanzimat Edebiyatı", "Servet-i Fünun Edebiyatı", "Fecr-i Ati Edebiyatı", "Milli Edebiyat", "Cumhuriyet Dönemi Edebiyatı", "Edebiyat Akımları", "Dünya Edebiyatı"], "a": ["EA", "SÖZ"]}, {"k": "atar", "n": "Tarih", "g": "EA · SÖZ", "t": ["Tarih ve Zaman", "İnsanlığın İlk Dönemleri", "Ortaçağ’da Dünya", "İlk ve Orta Çağlarda Türk Dünyası", "İslam Medeniyetinin Doğuşu", "İlk Türk İslam Devletleri", "Yerleşme ve Devletleşme Sürecinde Selçuklu Türkiyesi", "Beylikten Devlete Osmanlı Siyaseti(1300-1453)", "Dünya Gücü Osmanlı Devleti (1453-1600)", "Yeni Çağ Avrupa Tarihi", "Yakın Çağ Avrupa Tarihi", "Osmanlı Devletinde Arayış Yılları", "18. Yüzyılda Değişim ve Diplomasi", "En Uzun Yüzyıl", "Osmanlı Kültür ve Medeniyeti", "20. Yüzyılda Osmanlı Devleti", "I. Dünya Savaşı", "Mondros Ateşkesi, İşgaller ve Cemiyetler", "Kurtuluş Savaşına Hazırlık Dönemi", "I. TBMM Dönemi", "Kurtuluş Savaşı ve Antlaşmalar", "II. TBMM Dönemi ve Çok Partili Hayata Geçiş", "Türk İnkılabı", "Atatürk İlkeleri", "Atatürk Dönemi Türk Dış Politikası", "Atatürk Sonrası Dış Politika ve Güncel Olaylar"], "a": ["EA", "SÖZ"]}, {"k": "acog", "n": "Coğrafya", "g": "EA · SÖZ", "t": ["Biyoçeşitlilik", "Enerji Akışı ve Madde Döngüleri", "Nüfus Politikaları", "Şehirlerin Fonksiyonları", "Türkiyede Yerleşmeler", "Ekonomik Faaliyetler", "Türkiyede Tarım", "Türkiyede Hayvancılık", "Türkiyede Madenler", "Türkiyede Enerji Kaynakları", "Türkiyede Sanayi", "Kültür Bölgeleri", "Küresel Ticaret", "Küresel ve Bölgesel Örgütler", "Çevre Sorunları ve Ekstrem Doğa Olayları", "Küresel İklim Değişikliği", "Kalkınma Projeleri", "Türkiyede Ulaşım", "Türkiyede Ticaret", "Türkiyede Turizm", "Jeopolitik Konum", "Ülkeler Arası Etkileşimler", "Çatışma Bölgeleri", "Çevre Sorunları"], "a": ["EA", "SÖZ"]}, {"k": "afel", "n": "Felsefe Grubu", "g": "SÖZ", "t": ["Felsefe", "Psikoloji", "Sosyoloji", "Mantık", "Din"], "a": ["SÖZ"]}]};
/* ---------- Sabitler ---------- */
/* ---------- Sabitler ---------- */
/* ---------- Sabitler ---------- */
/* ---------- Sabitler ---------- */
/* ---------- Sabitler ---------- */
/* ---------- Sabitler ---------- */
const ALANLAR = ["SAY","EA","SÖZ","DGS"]; /* DGS: AYT konuları görünmez; Matematik, Geometri, Türkçe (TYT konuları) */
const SINIFLAR = ["9. sınıf","10. sınıf","11. sınıf","12. sınıf","Mezun"];
const DERSLER = ["TYT Türkçe","Paragraf","TYT Matematik","Problemler","Geometri","TYT Fizik","TYT Kimya","TYT Biyoloji","TYT Tarih","TYT Coğrafya","TYT Felsefe","TYT Din","AYT Matematik","AYT Fizik","AYT Kimya","AYT Biyoloji","AYT Edebiyat","AYT Tarih","AYT Coğrafya","AYT Felsefe Grubu","TYT Deneme","AYT Deneme","Branş Denemesi","Konu Tekrarı","Diğer"];
const SURELER = [20,30,40,45,60,75,90,120,150,180];
const TYTF = [["turkce","Türkçe",40,"Tr"],["sosyal","Sosyal Bilimler",20,"Sos"],["mat","Temel Matematik",40,"Mat"],["fen","Fen Bilimleri",20,"Fen"]];
const AYTF = [["mat","Matematik",40,"Mat"],["fen","Fen Bilimleri",40,"Fen"],["sos1","Edebiyat-Sosyal 1",40,"TDE"],["sos2","Sosyal Bilimler 2",40,"Sos2"]];
const GUN = ["Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi","Pazar"];
const GUNK = ["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"];
const MON = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const DEF_SABAH = [
"Hayırlı sabahlar {Ad}, sabahın bereketini yakalamanı istiyorum. Bugün sağlam bir gün seni bekliyor.",
"Hayırlı sabahlar {Ad}, bugün senden sağlam bir kronometre bekliyorum.",
"Hayırlı sabahlar {Ad}, bugün ciddi anlamda sağlam bir çalışma bekliyorum.",
"Hayırlı sabahlar {Ad}, bugün programımızı eksiksiz tamamlamaya çalışalım.",
"Hayırlı sabahlar {Ad}, erken başlayan günün bereketi başka olur. Hadi ilk görevle açalım.",
"Hayırlı sabahlar {Ad}, bugün programdaki her satırı tek tek kapatalım inşallah.",
"Hayırlı sabahlar {Ad}, bugün odaklı ve verimli bir gün geçirmeni istiyorum.",
"Hayırlı sabahlar {Ad}, dünü geride bıraktık. Bugün yeni ve sağlam bir sayfa açıyoruz.",
"Hayırlı sabahlar {Ad}, bugün kronometreyi erkenden başlatmanı bekliyorum.",
"Hayırlı sabahlar {Ad}, hedefe bir gün daha yaklaşıyoruz. Bugünü boş geçirmeyelim.",
"Hayırlı sabahlar {Ad}, bugün paragrafla güne başlayalım, gerisi kendiliğinden gelir.",
"Hayırlı sabahlar {Ad}, bugün senden disiplinli bir çalışma bekliyorum. Sana güveniyorum.",
"Hayırlı sabahlar {Ad}, bugün emek verdiğin her saat haziranda karşılığını verecek inşallah.",
"Hayırlı sabahlar {Ad}, telefonu bir kenara koyup sağlam bir ilk oturumla başlayalım.",
"Hayırlı sabahlar {Ad}, bugün programı eksiksiz bitirip akşam rahat bir kafayla yatalım.",
"Hayırlı sabahlar {Ad}, bugün yanlışlarımızdan öğrenip netlerimizi büyüteceğiz.",
"Hayırlı sabahlar {Ad}, bugün sağlam bir tempo tutturmanı istiyorum. Hadi bakalım.",
"Hayırlı sabahlar {Ad}, sabahın ilk saatleri en verimli saatler. Onları iyi değerlendirelim.",
"Hayırlı sabahlar {Ad}, bugün hedef saatini doldurmanı bekliyorum.",
"Hayırlı sabahlar {Ad}, bugün de azimle çalışalım. Emeğimiz boşa gitmeyecek inşallah.",
"Hayırlı sabahlar {Ad}, bugün branş denemeni ciddiyetle çöz, analizini de ihmal etme.",
"Hayırlı sabahlar {Ad}, bugünün programı hazır. Sana düşen tek şey başlamak.",
"Hayırlı sabahlar {Ad}, bugün dünden daha iyi bir kronometre görmek istiyorum.",
"Hayırlı sabahlar {Ad}, bugün yavaş da olsa istikrarlı ilerleyelim. Asıl kazanç istikrarda.",
"Hayırlı sabahlar {Ad}, hayalindeki bölüm için bugün de sağlam bir adım atalım.",
"Hayırlı sabahlar {Ad}, bugün dikkatini dağıtacak her şeyi uzak tutup programa odaklanalım.",
"Hayırlı sabahlar {Ad}, bugün zorlandığın konunun üstüne gitmeni istiyorum. Üstesinden gelirsin.",
"Hayırlı sabahlar {Ad}, Allah kolaylık versin. Bugün de verimli bir gün olsun inşallah.",
"Hayırlı sabahlar {Ad}, bugün yapılacakları bitirip akşam kendinle gurur duyalım.",
"Hayırlı sabahlar {Ad}, yeni bir gün, yeni bir fırsat. Bugün de sağlam bir çalışma bekliyorum."];
const DEF_AKSAM_LIST = [
"Hayırlı akşamlar {Ad}, eğer kronometreyi ve programı hâlâ girmediysek mutlaka uygulamaya kaydedelim inşallah.",
"Hayırlı akşamlar {Ad}, bugün yoğun bir gündü. Ne kadar çalışırsak çalışalım, takip açısından kronometremizi ve yaptıklarımızı uygulamaya kaydedelim; sadece 1 dakika sürer.",
"Hayırlı akşamlar {Ad}, günü kapatmadan programdaki tamamladığın görevleri işaretleyelim.",
"Hayırlı akşamlar {Ad}, bugünkü çalışma süreni henüz göremiyorum. Yatmadan önce kronometreye kaydedelim.",
"Hayırlı akşamlar {Ad}, bugünün emeği kayıtlara geçsin. Programı ve süreyi girmeyi unutmayalım.",
"Hayırlı akşamlar {Ad}, az ya da çok fark etmez; bugün yaptıklarını mutlaka uygulamaya işleyelim.",
"Hayırlı akşamlar {Ad}, programda işaretlenmemiş görevlerin görünüyor. Bitirdiklerini işaretleyip günü kapatalım.",
"Hayırlı akşamlar {Ad}, kronometreyi kullanmadıysan sorun değil; bugünkü süreni elle ekleyelim, 1 dakikanı alır.",
"Hayırlı akşamlar {Ad}, takibimizi düzenli yapalım ki yarın programı daha doğru planlayalım. Bugünü kaydetmeyi unutma.",
"Hayırlı akşamlar {Ad}, bugünü kayda geçirip iyi bir uykuya dalalım. Yarın yeni bir gün inşallah."];
const dayNo = d => Math.floor(new Date(d+"T12:00:00").getTime()/864e5);
const strHash = x => [...String(x)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0, 7);
const fillName = (m, s) => m.replace("{Ad}", firstName(s.name));
const DEF_AKSAM = {sure:[DEF_AKSAM_LIST[3],DEF_AKSAM_LIST[7]], gorev:[DEF_AKSAM_LIST[2],DEF_AKSAM_LIST[6]], ikisi:[0,1,4,5,8,9].map(i=>DEF_AKSAM_LIST[i])};
const hm = x => { const [h,m] = String(x||"0:0").split(":").map(Number); return (h||0)*60+(m||0); };
const nowMin = () => { const d = new Date(); return d.getHours()*60+d.getMinutes(); };
function morningMsg(s, id){ const c = cfg(); if(!c.sabahAcik || nowMin() < hm(c.sabahSaat)) return null; const L = c.sabah.filter(Boolean); if(!L.length) return null; return fillName(L[(dayNo(today()) + strHash(id)) % L.length], s); }
function eveningMsg(s){
  const c = cfg(); if(!c.aksamAcik || nowMin() < hm(c.aksamSaat)) return null;
  const tl = dayTasks(s, today()), missTasks = tl.some(x=>!x.done), missTime = minutes(s, today())===0;
  if(!missTasks && !missTime) return null;
  const pool = (missTasks && missTime ? c.aksam.ikisi : missTime ? c.aksam.sure : c.aksam.gorev).filter(Boolean);
  const any = pool.length ? pool : [...c.aksam.ikisi, ...c.aksam.sure, ...c.aksam.gorev].filter(Boolean); if(!any.length) return null;
  return {text: fillName(any[dayNo(today()) % any.length], s), missTasks, missTime};
}
const ADMIN_U = "zekacademy";

/* ---------- İkonlar ---------- */
const IC = {
  download:'<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  pause:'<path d="M8 5v14M16 5v14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  chat:'<path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  phone:'<path fill-rule="evenodd" d="M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 2.5v13h8v-13zm3 15h2v1.5h-2z"/><path d="M11 6.5h2v4h2l-3 3.5-3-3.5h2z"/>',
 home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
 chart:'<path d="M5 20V11M12 20V4M19 20v-6"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21a2 2 0 0 1 2-2h13"/>',
 more:'<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>',
 bell:'<path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 check:'<path d="M5 12.5 10 17 19 7"/>', checkc:'<circle cx="12" cy="12" r="9"/><path d="M8 12.4 10.9 15.3 16.2 9.4"/>',
 flame:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 chev:'<path d="m9 6 6 6-6 6"/>',
 back:'<path d="m15 6-6 6 6 6"/>',
 play:'<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
 stop:'<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
 moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 logout:'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
 timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4M9 2h6"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
 note:'<path d="M5 4h14v12l-4 4H5z"/><path d="M15 20v-4h4"/>',
 palette:'<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.3"/><circle cx="12" cy="7.5" r="1.3"/><circle cx="16" cy="10" r="1.3"/>',
 eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 grad:'<path d="M2 9 12 4l10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
 trend:'<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>'
};
const LOGO = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="16" cy="67" r="6" fill="#fff"/><path d="M27 54 L43 35 L56 66 L76 41" fill="none" stroke="#fff" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M84.75 30.07 L84.59 47.88 L67.41 34.13 Z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`;
const icon = (n, c="") => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||""}</svg>`;

/* ---------- Yardımcılar ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => Math.random().toString(36).slice(2,10) + Date.now().toString(36).slice(-4);
/* Bu cihazın kalıcı kimliği: kronometreyi başlatan cihaz onu kendisi durdurunca kayıt anında (çevrimdışı kuyruğa) yazılır */
/* Cihaz saati yanlışsa (ör. telefonun saati ileri/geri) kronometre yanlış hesaplanmasın: sitenin saatine göre fark (1 Aralık) */
let SAAT_FARKI = 0; const simdi = () => Date.now() + SAAT_FARKI;
/* Saat farkı (17 Aralık 2026): benzersiz adres, Age başlığı, 3 ölçümün ortancası; ölçümler tutarsızsa ya da hiç gelmezse eski değer korunur */
async function saatOlc(){ const R = [];
  for(let i = 0; i < 3; i++){ try{ const t0 = Date.now(), r = await fetch("/manifest.webmanifest?s=" + t0 + i, {method:"HEAD", cache:"no-store"}), t1 = Date.now(), h = r.headers.get("date");
    if(!h || t1 - t0 > 3000) continue; const d = Date.parse(h); if(!isFinite(d)) continue; R.push(d + (Number(r.headers.get("age")) || 0) * 1000 + 500 - (t0 + t1) / 2); }catch(e){} }
  if(R.length < 2) return null; R.sort((a, b) => a - b); if(R[R.length-1] - R[0] > 30000) return null; const f = R[Math.floor(R.length / 2)]; return Math.abs(f) > 60000 ? f : 0; }
async function saatEsitle(){ const f = await saatOlc(); if(f !== null) SAAT_FARKI = f; }
saatEsitle();
/* 17 Aralık 2026 · yalnız KOÇ ekranı: koçun telefonunda saat farkı önbellekteki eski bir yanıttan ölçülüp saatlerce geri kalmış,
   sınıftaki kronometreler 00:00 ve unutulmuş sayaçlar "çalışıyor" görünmüştü. Koç için ayrı, sağlam ölçüm: benzersiz adres, Age,
   3 ölçümün ortancası, tutarsızsa yok sayılır. Öğrencilerin saat hesabına dokunulmaz (öğrenci ekranında simdiG = simdi). */
let KOC_FARK = null, kocOlcuyor = false;
async function saatEsitleKoc(){ if(kocOlcuyor) return; kocOlcuyor = true; try{ const R = [];
  for(let i = 0; i < 3; i++){ const t0 = Date.now(), r = await fetch("/manifest.webmanifest?k=" + t0 + i, {method:"HEAD", cache:"no-store"}), t1 = Date.now(), h = r.headers.get("date");
    if(!h || t1 - t0 > 3000) continue; const d = Date.parse(h); if(!isFinite(d)) continue; R.push(d + (Number(r.headers.get("age")) || 0) * 1000 + 500 - (t0 + t1) / 2); }
  if(R.length >= 2){ R.sort((a, b) => a - b); if(R[R.length-1] - R[0] <= 30000){ const f = R[Math.floor(R.length / 2)]; KOC_FARK = Math.abs(f) > 60000 ? f : 0; } }
  }catch(e){} finally{ kocOlcuyor = false; } }
const simdiG = () => { if(typeof S === "undefined" || S.role !== "admin") return simdi(); if(KOC_FARK === null) saatEsitleKoc(); return Date.now() + (KOC_FARK || 0); };
const kronTavan = () => { const v = Number((typeof S!=="undefined" && S.settings && S.settings.kronTavanDk) || 0); return v >= 60 && v <= 720 ? v : SAYAC_TAVAN_DK; };
const CIHAZ = (()=>{ try{ let c = localStorage.getItem("zk-cihaz"); if(!c){ c = uid(); localStorage.setItem("zk-cihaz", c); } return c; }catch(e){ return uid(); } })();
const num = v => { if(v===""||v==null) return null; const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
const fmt = n => n == null ? "—" : (Math.round(n*100)/100).toLocaleString("tr-TR");
const iso = d => { const x = new Date(d); if(isNaN(x)) return ""; x.setMinutes(x.getMinutes()-x.getTimezoneOffset()); return x.toISOString().slice(0,10); }; /* bozuk tarih ekranı çökertmesin */
/* Uygulamanın "bugün"ü 04.00'te değişir (11 Aralık 2026): gece 01.00'de hâlâ dünün görevleri ve süresi. takvimGunu: gerçek takvim (mesaj saatleri gibi) */
const today = () => iso(new Date(Date.now() - GUN_BAS_SAAT*3600e3));
const takvimGunu = () => iso(new Date());
const gunOfMs = ms => iso(new Date(ms - GUN_BAS_SAAT*3600e3));
const monday = d => { const x = new Date(typeof d==="string"? d+"T12:00:00" : d); x.setHours(12,0,0,0); const w = (x.getDay()+6)%7; x.setDate(x.getDate()-w); return iso(x); };
const addDays = (s,n) => { const x = new Date(s+"T12:00:00"); x.setDate(x.getDate()+n); return iso(x); };
const dIdx = s => (new Date(s+"T12:00:00").getDay()+6)%7;
const dNum = s => new Date(s+"T12:00:00").getDate();
const trDate = s => { if(!s) return "—"; const d = new Date(s+"T12:00:00"); return d.getDate()+" "+MON[d.getMonth()]+" "+d.getFullYear(); };
const shortDate = s => { const d = new Date(s+"T12:00:00"); return d.getDate()+" "+MON[d.getMonth()].slice(0,3); };
const longToday = () => { const t = today(); return dNum(t)+" "+MON[new Date().getMonth()]+", "+GUN[dIdx(t)]; };
const initials = n => (n||"?").split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toLocaleUpperCase("tr")).join("");
const tkey = (sk, name) => sk + "|" + name;
const normU = u => String(u||"").trim().toLocaleLowerCase("tr").replace(/ı/g,"i").replace(/ş/g,"s").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ö/g,"o").replace(/ç/g,"c");
const normName = n => normU(n).replace(/\s+/g," ");
const fmtMin = m => { m = Math.round(m||0); if(m<60) return m+"dk"; const h=Math.floor(m/60), r=m%60; return h+"s"+(r?" "+r+"dk":""); };
const addMin = (hhmm, m) => { if(!hhmm) return ""; const [h,mi] = hhmm.split(":").map(Number); const t = h*60+mi+(+m||0); return String(Math.floor(t/60)%24).padStart(2,"0")+":"+String(t%60).padStart(2,"0"); };
const firstName = n => (n||"").split(" ")[0];
const nowISO = () => new Date().toISOString();
const ago = isoStr => { if(!isoStr) return ""; const m = Math.round((Date.now()-new Date(isoStr))/60000); if(m<1) return "şimdi"; if(m<60) return m+" dk önce"; const h=Math.round(m/60); if(h<24) return h+" sa önce"; const d=Math.round(h/24); return d+" gün önce"; };
function sha256(str){
  const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const b=[...unescape(encodeURIComponent(str))].map(c=>c.charCodeAt(0));
  const l=b.length*8; b.push(0x80); while(b.length%64!==56) b.push(0);
  for(let i=7;i>=0;i--) b.push(Math.floor(l/Math.pow(2,i*8))&255);
  let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const r=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let o=0;o<b.length;o+=64){
    const w=new Array(64);
    for(let i=0;i<16;i++) w[i]=(b[o+4*i]<<24)|(b[o+4*i+1]<<16)|(b[o+4*i+2]<<8)|b[o+4*i+3];
    for(let i=16;i<64;i++){ const s0=r(w[i-15],7)^r(w[i-15],18)^(w[i-15]>>>3), s1=r(w[i-2],17)^r(w[i-2],19)^(w[i-2]>>>10); w[i]=(w[i-16]+s0+w[i-7]+s1)|0; }
    let [a,bb,c,d,e,f,g,h]=H;
    for(let i=0;i<64;i++){ const S1=r(e,6)^r(e,11)^r(e,25), ch=(e&f)^(~e&g), t1=(h+S1+ch+K[i]+w[i])|0, S0=r(a,2)^r(a,13)^r(a,22), mj=(a&bb)^(a&c)^(bb&c), t2=(S0+mj)|0; h=g; g=f; f=e; e=(d+t1)|0; d=c; c=bb; bb=a; a=(t1+t2)|0; }
    H=[H[0]+a,H[1]+bb,H[2]+c,H[3]+d,H[4]+e,H[5]+f,H[6]+g,H[7]+h].map(x=>x|0);
  }
  return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}

/* ---------- Tema ---------- */
const THEME = (()=>{ try{ return JSON.parse(localStorage.getItem("zk-theme")||"{}"); }catch(e){ return {}; } })();
if(!THEME.v){ THEME.mode = "light"; THEME.accent = "green"; THEME.v = 2; } /* yeni varsayılan: açık mod, yeşil */
THEME.mode = THEME.mode || "light"; THEME.accent = THEME.accent || "green";
function applyTheme(){
  const r = document.documentElement;
  r.classList.toggle("m-light", THEME.mode==="light"); r.classList.toggle("m-dark", THEME.mode==="dark");
  r.setAttribute("data-accent", THEME.accent);
  setBarColor();
  try{ localStorage.setItem("zk-theme", JSON.stringify(THEME)); }catch(e){}
}
/* Telefonun üst çubuğu: açık modda tema rengi, koyu modda koyu zemin */
function setBarColor(){ const dark = THEME.mode==="dark" || (THEME.mode==="system" && matchMedia("(prefers-color-scheme: dark)").matches);
  const c = dark ? "#0A0B0E" : ({green:"#1E9E4A", blue:"#2563EB", red:"#DC2F3C"}[THEME.accent] || "#1E9E4A");
  const m = document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute("content", c);
  /* Android alt gezinme çubuğu: sayfanın renk şemasına ve kök zemine bakar */
  const cs = document.querySelector('meta[name="color-scheme"]'); if(cs) cs.setAttribute("content", dark ? "dark" : "light");
  document.documentElement.style.background = dark ? "#0A0B0E" : ""; }
try{ matchMedia("(prefers-color-scheme: dark)").addEventListener("change", setBarColor); }catch(e){}
/* ---------- Ses efektleri (Web Audio ile üretilir, dosya yok; Görünüm'den kapatılabilir) ---------- */
const SES = { acik: (()=>{ try{ return localStorage.getItem("zk-ses")!=="0"; }catch(e){ return true; } })(), ctx:null };
function sesCtx(){ try{ if(!SES.ctx){ const C = window.AudioContext || window.webkitAudioContext; if(!C) return null; SES.ctx = new C(); } if(SES.ctx.state==="suspended") SES.ctx.resume(); return SES.ctx; }catch(e){ return null; } }
function sesNota(c, f, t0, sure, vol, tip, f2){ const o = c.createOscillator(), g = c.createGain(); o.type = tip || "sine"; o.frequency.setValueAtTime(f, t0); if(f2) o.frequency.exponentialRampToValueAtTime(f2, t0+sure);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0+0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0+sure); o.connect(g).connect(c.destination); o.start(t0); o.stop(t0+sure+0.03); }
function sesCal(tur){ if(!SES.acik) return; const c = sesCtx(); if(!c) return; const t = c.currentTime + 0.005;
  try{ if(tur==="tik") sesNota(c, 480, t, 0.035, 0.018, "sine", 360);
    else if(tur==="basari"){ sesNota(c, 659, t, 0.12, 0.045, "triangle"); sesNota(c, 880, t+0.09, 0.16, 0.045, "triangle"); sesNota(c, 1175, t+0.18, 0.24, 0.035, "triangle"); } }catch(e){} }
/* Ses ve dalga sadece gerçek düğmelerde; satırlar, kartlar ve listeler sessiz ve sabit */
const DUGME = ".btn, .iconbtn, .nb, .tog, .chip, .seg button, .szkeys button, label.btn, .temabtn, .og4 button, .kis button, .oyd, .bksik button, .kasik button, .vdc button";
const DALGA = ".btn, .tog, .chip, .seg button, label.btn, .og4 button, .kis button, .bksik button, .vdc button";
document.addEventListener("pointerdown", e=>{ const b = e.target.closest && e.target.closest(DUGME); if(!b || b.disabled || b.matches('[data-act="tick"]')) return; sesCal("tik");
  const d = e.target.closest(DALGA); if(!d || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const r = d.getBoundingClientRect(), z = Math.max(r.width, r.height);
  const sp = document.createElement("span"); sp.className = "dalga"; sp.style.cssText = `width:${z}px;height:${z}px;left:${e.clientX - r.left - z/2}px;top:${e.clientY - r.top - z/2}px`; d.appendChild(sp); setTimeout(()=>sp.remove(), 520); }, {passive:true});
/* Ana sayfadaki küçük açık/koyu geçiş butonu */
const koyuMu = () => THEME.mode==="dark" || (THEME.mode==="system" && matchMedia("(prefers-color-scheme: dark)").matches);
const temaBtn = () => { const k = koyuMu(); return `<button class="temabtn" data-act="temagec" aria-label="${k?"Açık moda geç":"Koyu moda geç"}" title="${k?"Açık mod":"Koyu mod"}">${icon(k?"sun":"moon","xs")}</button>`; };
applyTheme();

/* ---------- Durum ---------- */
const S = { students:new Map(), cnotes:new Map(), notifs:new Map(), gorus:new Map(), settings:{examDate:"2027-06-19", tahmini:false},
  ready:false, role:null, me:null, auth:"login", authRole:"student",
  view:"home", cur:null, dtab:"ozet", week:monday(new Date()), day:today(), pmode:"gun", ex:"TYT", aytAll:false, q:"" };
const A = () => S.role === "admin";
function cfg(){ const x = S.settings; return {
  kurum: x.kurum || "Zekacademy",
  odemeAcik: x.odemeAcik !== false, odemeSaat: x.odemeSaat || "18:00", odemeMesaj: x.odemeMesaj || DEF_ODEME_MESAJ, gorusmeHatirlat: x.gorusmeHatirlat !== false,
  sabahAcik: x.sabahAcik !== false, sabahSaat: x.sabahSaat || "08:30", sabah: x.sabah || DEF_SABAH,
  aksamAcik: x.aksamAcik !== false, aksamSaat: x.aksamSaat || "22:00", aksam: x.aksam || DEF_AKSAM,
  kaynak: x.kaynak || DEF_KAYNAK,
  paketler: Array.isArray(x.paketler) && x.paketler.length ? x.paketler : DEF_PAKET,
  sureler: x.sureler || DEF_SURELER, quick: x.quick || DEF_QUICK, hedefDers: x.hedefDers || DEF_HEDEF_DERS }; }
const CURX = () => S.settings.cur || CUR;
const st = () => S.students.get(A() ? S.cur : S.me);
const sid = () => A() ? S.cur : S.me;
const OGR_ID = new WeakMap(), KB_ON = new WeakMap(), CEVIR_SON = {}; /* kronometre v2: öğrenci nesnesi → kimliği (yerinde() doldurur), bekleyen süre önbelleği, çeviri isteği zamanı */
/* Kamp (12 Aralık 2026): kamp öğrencisinin kendi kaydı "kamp" koleksiyonunda durur; koçluk listesine karışmaz. Koç hep "students" görür. */
let OGR = "students";
const KOL = (id) => (S.role==="student" && OGR==="kamp" && (id==null || id===S.me)) ? "kamp" : "students";
const KAMP = () => S.role==="student" && OGR==="kamp";
function blank(f){
  return { name:f.name, alan:f.alan, sinif:f.sinif, okul:f.sinif==="Mezun"?"":(f.okul||""), createdAt:today(), kullanici:f.kullanici||"",
    baslangic:{tarih:today(), tyt:f.tyt??null, ayt:f.ayt??null, tytYok:!!f.tytYok, aytYok:!!f.aytYok}, hedef:{tarih:"", tyt:null, ayt:null},
    topics:{}, weeks:{}, denemeler:[], gunluk:{}, timer:null, koctanNot:null, notSeen:"", lastSeen:"" };
}

/* ---------- Depolama ve giriş (Firebase) ---------- */
/* Uygulama hafızası: veriler telefonda saklanır, sonraki açılışta önce oradan gelir, sunucudan yalnız değişenler iner */
function fsAc(){ try{ if(sessionStorage.getItem("zk-bellek")==="1") return getFirestore(fbApp); }catch(e){} /* açılış yardımındaki "Hafızasız aç": telefonun hafızası takılıysa doğrudan sunucudan */
  try{ return initializeFirestore(fbApp, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }catch(e){ console.warn("yerel hafıza açılamadı", e); return getFirestore(fbApp); } }
const auth = getAuth(fbApp), fdb = fsAc();
const COACH_EMAIL = "zekacademy@app.zekacademy.com";
const EMAIL_DOMAIN = "app.zekacademy.com";
const emailOf = u => `${u}@${EMAIL_DOMAIN}`;
const dirty = new Set(), timers = {}, bekleyen = {}; let chain = Promise.resolve(); let unsubs = [];
const MAPS = { students:()=>S.students, kamp:()=>S.students, notifs:()=>S.notifs, coachNotes:()=>S.cnotes, gorusmeler:()=>S.gorus };
/* Sunucudaki son hâl (base) ile yereldeki farkı alan alan yazar; böylece koç ve öğrenci aynı anda farklı yerleri değiştirince birbirinin değişikliğini silmez. */
const BASE = new Map();
const isObj = x => x && typeof x === "object" && !Array.isArray(x);
const SIL = Symbol("sil"); /* diffPaths: alan silinecek (yazarken deleteField() olur) */
function diffPaths(a, b, path=[], out=[], depth=0){
  if(depth < 4 && isObj(a) && isObj(b)){
    for(const k of new Set([...Object.keys(a), ...Object.keys(b)])){
      if(!(k in b)) out.push([[...path,k], SIL]);
      else if(!(k in a)) out.push([[...path,k], b[k]]);
      else diffPaths(a[k], b[k], [...path,k], out, depth+1);
    }
  } else if(JSON.stringify(a) !== JSON.stringify(b)) out.push([path, b === undefined ? SIL : b]);
  return out;
}
/* Program (weeks) üç yönlü birleştirme — 30 Kasım 2026.
   Bir günün görev listesi tek parça yazıldığı için eski kopyadan yapılan tek bir işaret, koçun o arada yazdığı programı ezebiliyordu
   (ya da koçun düzenlemesi öğrencinin işaretlerini siliyordu). Yazarken sunucudaki güncel liste okunur; yalnız bu cihazın
   değiştirdiği görevler (kimliğiyle) ve alanlar işlenir, başka cihazın eklediği/değiştirdiği görevler korunur. */
async function writeDoc(coll, id, data){
  const ref = doc(fdb, coll, id), key = coll+"/"+id, base = BASE.get(key);
  if(!data){ await deleteDoc(ref); BASE.delete(key); return; }
  const clean = JSON.parse(JSON.stringify(data));
  if(!base){ await setDoc(ref, clean); BASE.set(key, clean); return; }
  let changes = diffPaths(base, clean); if(!changes.length) return;
  /* Kronometre v2 (20 Aralık 2026): defteri (krono) yalnız kronometrenin kendi hücre yazımları ve sunucu yazar; timer sunucunun aynasıdır, bu uygulama yazmaz */
  changes = changes.filter(([segs]) => !["krono","kronoUyg","kronoKirli"].includes(segs[0]) && !(segs[0]==="timer" && (coll==="students" || coll==="kamp") && kronoV2(id)));
  if(!changes.length){ BASE.set(key, clean); return; }
  /* Kronometre (timer) her zaman BÜTÜN olarak yazılır (17 Aralık 2026): alan alan yazılırken sunucu aynı anda sayacı kapatırsa
     eksik bir sayaç oluşuyordu (görev tarihi ve cihaz bilgisi düşüyor, sonra durdurulamıyordu). */
  if(changes.some(([segs]) => segs[0]==="timer")){ changes = changes.filter(([segs]) => segs[0]!=="timer"); changes.push([["timer"], clean.timer === undefined ? SIL : clean.timer]); }
  const haftaVar = coll==="students" && !window.ZK_ONZ && document.visibilityState!=="hidden" /* arka planda: sunucuya sormadan düz yaz, kuyruğa girsin */ && changes.some(([segs, v]) => segs[0]==="weeks" && v !== SIL);
  if(haftaVar){
    let birlesik = null;
    try{
      birlesik = await runTransaction(fdb, async tx => { const sv = (await tx.get(ref)).data() || {}, args = [], out = [];
        changes.forEach(([segs, v]) => { let y = v === SIL ? deleteField() : v;
          if(segs[0]==="weeks" && v !== SIL){ y = haftaBirlestir(yolAl(base, segs), v, yolAl(sv, segs)); out.push([segs, y]); }
          args.push(new FieldPath(...segs), y); });
        tx.update(ref, ...args); return out; });
    }catch(e){ if(e && e.code === "permission-denied") throw e; console.warn("program birleştirme yapılamadı, doğrudan yazılıyor", e); }
    if(birlesik){ /* birleşmiş hâli yerel kopyaya ve BASE'e işle (ekranda da güncel liste görünsün) */
      const yaz = (o, segs, v) => { let x = o; segs.slice(0,-1).forEach(k => { if(!x[k] || typeof x[k] !== "object") x[k] = {}; x = x[k]; }); x[segs[segs.length-1]] = JSON.parse(JSON.stringify(v)); };
      const yerel = MAPS[coll]().get(id); birlesik.forEach(([segs, v]) => { const once = yolAl(clean, segs); yaz(clean, segs, v);
        /* yazma sürerken bu cihazda aynı gün yeniden değiştiyse (ör. art arda iki işaret) yeni değişikliği koru, sunucunun eklediklerini de al */
        if(yerel){ const simdi = yolAl(yerel, segs); yaz(yerel, segs, esit(simdi, once) ? v : haftaBirlestir(once, simdi, v)); } });
      BASE.set(key, clean); if(birlesik.some(([segs, v]) => !esit(v, yolAl(data, segs)))) render(true); return; }
  }
  const args = []; changes.forEach(([segs, v])=>{ args.push(new FieldPath(...segs), v === SIL ? deleteField() : v); });
  await updateDoc(ref, ...args); BASE.set(key, clean);
}
function persistDoc(coll, id, delay=500){
  if(!id || window.ZK_ONZ) return;
  const key = coll+"/"+id; dirty.add(key);
  clearTimeout(timers[key]); bekleyen[key] = [coll, id];
  timers[key] = setTimeout(()=>{ delete bekleyen[key];
    const data = MAPS[coll]().get(id);
    chain = chain.then(()=> writeDoc(coll, id, data))
      .then(()=>{ dirty.delete(key); if(coll===KOL() && S.role==="student") canliSenk(); })
      .catch(e=>{ dirty.delete(key); console.error(e); toast(e && e.code==="permission-denied" ? "Bu değişikliği kaydetme yetkin yok" : "Kaydedilemedi, internet bağlantını kontrol et"); });
  }, delay);
}
const save = () => persistDoc(A() ? "students" : KOL(), sid());
/* Uygulama arka plana geçerken bekleyen yazmaları hemen başlat: telefon sayfayı dondurmadan önce Firestore kuyruğuna girsin (1 Aralık) */
document.addEventListener("visibilitychange", ()=>{ if(document.visibilityState!=="hidden") return; Object.values(bekleyen).forEach(([coll, id])=>persistDoc(coll, id, 0)); });
let setTimer = null, setDirty = false;
function saveSettings(delay=0){ setDirty = true; clearTimeout(setTimer); setTimer = setTimeout(()=>{ chain = chain.then(()=>setDoc(doc(fdb,"settings","main"), JSON.parse(JSON.stringify(S.settings)))).then(()=>{ setDirty=false; }).catch(()=>{ setDirty=false; toast("Ayarlar kaydedilemedi"); }); }, delay); }
function notify(type, data){ const id = uid(); S.notifs.set(id, {type, at:nowISO(), read:false, ...data}); persistDoc("notifs", id, 0); }

const loaded = {}, sunucu = {}; /* sunucu: o koleksiyon sunucudan (hafızadan değil) en az bir kez geldi */
const sunucudan = (k, snap) => { if(!snap || !snap.metadata || !snap.metadata.fromCache) sunucu[k] = true; };
function applySnap(coll, snap){
  const m = MAPS[coll](), seen = new Set();
  snap.docs.forEach(d=>{ seen.add(d.id); if(!dirty.has(coll+"/"+d.id)){ const v = JSON.parse(JSON.stringify(d.data())); if(coll==="students") sayacNormal(v, d.id); yerinde(m, d.id, v); BASE.set(coll+"/"+d.id, JSON.parse(JSON.stringify(v))); } });
  [...m.keys()].forEach(k=>{ if(!seen.has(k) && !dirty.has(coll+"/"+k) && k!==ONZ_ID) m.delete(k); });
}
function watchColl(coll, need){
  unsubs.push(onSnapshot(collection(fdb, coll), snap=>{ applySnap(coll, snap); sunucudan(coll, snap); loaded[coll]=true; checkReady(need); render(true); if(coll==="students" && A()) setTimeout(otoSinif, 0); },
    e=>{ console.error(coll, e); loaded[coll]=true; checkReady(need); render(); }));
}
function watchSettings(need){
  unsubs.push(onSnapshot(doc(fdb,"settings","main"), s=>{ sunucudan("settings", s); S.setYuklu = true; if(s.exists() && !setDirty){ S.settings = {...S.settings, ...JSON.parse(JSON.stringify(s.data()))}; } if(A() && S.settings.tahmini && S.settings.examDate==="2027-06-19"){ S.settings.tahmini=false; saveSettings(); } /* 19 Haziran 2027 kesinleşti */ loaded.settings=true; checkReady(need); render(true); },
    e=>{ console.error("settings", e); loaded.settings=true; checkReady(need); render(); }));
}
/* Bir kerelik düzeltme: Drive aktarımında kitap sütununa karışan saat çizelgesi satırlarını temizle */
const ORGANIK = ["Organik Kimyaya Giriş", "Hidrokarbonlar (Alkan, Alken, Alkin)", "Aromatik Bileşikler", "Alkoller ve Eterler", "Karbonil Bileşikleri (Aldehit ve Keton)", "Karboksilik Asitler ve Esterler", "Organik Tepkimeler ve İzomeri"];
function organikBol(){ if(!A() || !S.setYuklu || S.settings.duzeltme?.organik) return; let n = 0;
  const ak = S.settings.cur?.AYT?.find(x=>x.k==="akim"); if(ak && ak.t.includes("Organik Kimya")){ const k = ak.t.indexOf("Organik Kimya"); ak.t.splice(k, 1, ...ORGANIK); }
  S.students.forEach((x,id)=>{ const o = (x.topics||{})["akim|Organik Kimya"]; if(!o) return; ORGANIK.forEach(t=>{ const kk = "akim|"+t; if(!x.topics[kk]) x.topics[kk] = {...o}; }); delete x.topics["akim|Organik Kimya"]; n++; persistDoc("students", id, 0); });
  S.settings.duzeltme = {...(S.settings.duzeltme||{}), organik: nowISO()}; saveSettings(); if(n) console.log("organik bölündü:", n); }
function kitapAyir(){ if(!A() || !S.setYuklu || S.settings.duzeltme?.kitapAyir) return; let n = 0;
  S.students.forEach((x,id)=>{ const K = x.kitaplar; if(!K) return; let deg = false;
    Object.keys(K).forEach(d=>{ if(d.includes("|") || !ikiSinavli(x,d) || K[d+"|AYT"]) return; const p = String(K[d]).split(/\s+·\s+/); if(p.length < 2) return; K[d] = p[0]; K[d+"|AYT"] = p.slice(1).join(" + "); deg = true; });
    if(deg){ n++; persistDoc("students", id, 0); } });
  S.settings.duzeltme = {...(S.settings.duzeltme||{}), kitapAyir: nowISO()}; saveSettings(); if(n) console.log("kitap TYT/AYT ayrıldı:", n); }
function kitapCizelgeTemizle(){ if(!A() || !S.setYuklu || S.settings.duzeltme?.kitapCizelge) return; const saat = /\d{1,2}[.:]\d{2}\s*-\s*\d{1,2}[.:]\d{2}|^ara\b/i; let n = 0;
  S.students.forEach((x,id)=>{ const K = x.kitaplar; if(!K) return; let deg = false;
    Object.keys(K).forEach(d=>{ const parca = String(K[d]).split(/\s+·\s+/), kal = parca.filter(p=>!saat.test(p.trim())); if(kal.length !== parca.length){ deg = true; if(kal.length) K[d] = kal.join(" · "); else delete K[d]; } });
    if(deg){ n++; persistDoc("students", id, 0); } });
  S.settings.duzeltme = {...(S.settings.duzeltme||{}), kitapCizelge: nowISO()}; saveSettings(); if(n) console.log("kitap çizelge temizliği:", n); }
/* Koç bakım düzeltmeleri yalnız sunucudaki güncel veriyle çalışır (hafızadaki eski kopyayla değil) */
function bakimBekle(need, n=0){ if(!S.ready || S.role!=="admin") return; if(!need.every(k=>sunucu[k]) && n < 40){ setTimeout(()=>bakimBekle(need, n+1), 500); return; } if(!need.every(k=>sunucu[k])) return;
  setTimeout(()=>{ duzenSabitle(); kitapCizelgeTemizle(); organikBol(); setTimeout(kitapAyir, 800); }, 1500); }
function checkReady(need){ if(!S.ready && need.every(k=>loaded[k])){ S.ready = true; geriKoruma(); if(S.role==="admin"){ bakimBekle(need); setTimeout(()=>watchSorular(query(collection(fdb,"sorular"), where("durum","==","bekliyor"))), 1200); } if(S.role==="student") startStudent(S.me); openDeepLink(); render(); pushSupported().then(()=>{ refreshPush(); render(); }); } }
function openDeepLink(){ const v = new URLSearchParams(location.search).get("ac"); if(!v) return; if(v==="program"){ S.view="program"; S.pmode="gun"; S.day=today(); if(st()) S.week=curStart(st()); } else if(v==="bildirim") S.view="bildirim"; else if(v==="sorular" && !A()){ S.view="sorular"; S.sqf="bekliyor"; } else if(v==="hikaye" && A()) S.view="hikaye"; else if(v==="karne" && !A()){ S.view="daha"; setTimeout(()=>openSheet("hkarne"), 300); } else if(v==="grup" && !A()) S.view="grup"; else if(v==="socoz"){ S.view="socoz"; setTimeout(szKullanimYukle, 1500); } else if(v==="mesaj"){ S.view = A() ? "mesajlar" : "mesaj"; } else if(v.startsWith("sohbet-") && A()){ S.msgSid = v.slice(7); S.view = "sohbet"; } else if(v==="ayarlar" && A()) S.view="ayarlar"; else if(v==="kamp" && A()) S.view="kamp"; else if(v==="destek" && !A()) S.view="destek"; history.replaceState(null, "", "/"); }
function stopWatching(){ OGR = "students"; KD.nesil = (KD.nesil||0) + 1; KD.m = null; KD.kalan = null; KD.yuk = false; KD.sahip = ""; if(KD.un){ KD.un(); KD.un = null; } KD.srv = null; KD.ozet = null; if(KY.un){ KY.un(); KY.un = null; } if(KY.tun){ KY.tun(); KY.tun = null; } KY.L = null; KY.m = null; KY.tuid = ""; msgKapat(); S.sohbet = new Map(); unsubs.forEach(u=>{ try{ u(); }catch(e){} }); unsubs = []; for(const k in SQK) delete SQK[k]; S.sorular = new Map(); BASE.clear(); for(const k in loaded) delete loaded[k]; for(const k in sunucu) delete sunucu[k]; S.students.clear(); S.notifs.clear(); S.cnotes.clear(); S.gorus.clear(); grupTemizle(); S.ready = false; }

/* Öğrencinin kaydı hangi koleksiyonda: koçluk (students) mı kamp mı. İkisi de varsa kamp adresinde kamp açılır (12 Aralık 2026). */
const KAMP_HOST = /^kamp\./.test(location.hostname) || new URLSearchParams(location.search).get("kamp")==="1";
async function kolBelirle(uid_){ const var_ = async k => { try{ return (await getDoc(doc(fdb,k,uid_))).exists(); }catch(e){ return null; } };
  const bak = async () => { const [ko, ka] = await Promise.all([var_("students"), var_("kamp")]); if(ko===null && ka===null) return null; return (ka && (!ko || KAMP_HOST)) ? "kamp" : "students"; };
  let ipucu = null; try{ ipucu = localStorage.getItem("zk-kol-"+uid_); }catch(e){}
  if(ipucu==="students" || ipucu==="kamp"){ /* açılış gecikmesin: önceki sonuçla hemen aç, arkada doğrula; değiştiyse yenile */
    bak().then(k=>{ if(k && k!==ipucu){ try{ localStorage.setItem("zk-kol-"+uid_, k); }catch(e){} location.reload(); } }); return ipucu; }
  const k = (await bak()) || "students"; try{ localStorage.setItem("zk-kol-"+uid_, k); }catch(e){} return k; }
let authResolved = false;
function init(){
  onAuthStateChanged(auth, user=>{
    authResolved = true; stopWatching();
    if(!user){ S.role=null; S.me=null; render(); return; }
    if(user.email === COACH_EMAIL){
      S.role = "admin"; S.me = null; S.view = "ozet";
      const need = ["students","notifs","coachNotes","gorusmeler","settings"]; need.slice(0,4).forEach(c=>watchColl(c, need)); watchSettings(need); unsubs.push(onSnapshot(doc(fdb,"koc","form"), d=>{ S.formDurum = d.exists() ? d.data() : null; render(true); }, e=>console.warn("form durumu", e))); msgIzle(); grupIzle();
    } else {
      S.role = "student"; S.me = user.uid; S.view = "home";
      const need = ["students","settings"], benim = user.uid;
      kolBelirle(benim).then(kol=>{ if(auth.currentUser?.uid !== benim) return; OGR = kol;
      unsubs.push(onSnapshot(doc(fdb,kol,user.uid), s=>{ if(!dirty.has(kol+"/"+user.uid)){ if(s.exists()){ const v = sayacNormal(JSON.parse(JSON.stringify(s.data())), user.uid); yerinde(S.students, user.uid, v); BASE.set(kol+"/"+user.uid, JSON.parse(JSON.stringify(v))); } else S.students.delete(user.uid); } loaded.students=true; checkReady(need); render(true); },
        e=>{ console.error(e); loaded.students=true; checkReady(need); render(); }));
      if(kol!=="kamp") msgIzle(); grupIzle(); });
      watchSettings(need); watchSorular(query(collection(fdb,"sorular"), where("sid","==",user.uid))); 
    }
    render();
  });
}
/* Takıldığım sorular: sorular/{id} (bilgi + küçük resim), soruFoto/{id} (büyük resim, açınca yüklenir) */
S.sorular = new Map(); const SQK = {};
/* Birden çok dinleyici (koç: bekleyenler + açtığı öğrencinin tüm soruları); sonuçlar birleştirilir */
function watchSorular(q, key="ana"){ if(SQK[key]) return; SQK[key] = {m:new Map()};
  const un = onSnapshot(q, snap=>{ SQK[key].m = new Map(snap.docs.map(d=>[d.id, d.data()])); S.sorular = new Map(Object.values(SQK).flatMap(x=>[...x.m])); render(true); }, e=>console.error("sorular", e));
  SQK[key].un = un; unsubs.push(un); }
function sorularOgrenci(sid_){ if(A()) watchSorular(query(collection(fdb,"sorular"), where("sid","==",sid_)), "o:"+sid_); }
const soruList = sid_ => [...S.sorular.entries()].filter(([,q])=>q.sid===sid_).sort((a,b)=>(b[1].at||"").localeCompare(a[1].at||""));
async function resimKucult(file, max, limit){ const img = await new Promise((res,rej)=>{ const i = new Image(); i.onload=()=>res(i); i.onerror=rej; i.src = URL.createObjectURL(file); });
  const k = Math.min(1, max/Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width*k); c.height = Math.round(img.height*k);
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0,0,c.width,c.height); g.drawImage(img, 0, 0, c.width, c.height);
  let q = .85, data = c.toDataURL("image/jpeg", q); while(data.length > limit && q > .45){ q -= .1; data = c.toDataURL("image/jpeg", q); }
  /* hâlâ büyükse (çok detaylı fotoğraf) boyutu da küçült; öğrenciye uyarı göstermeden sığdır */
  let w = c.width, h = c.height; while(data.length > limit && w > 480){ w = Math.round(w*.85); h = Math.round(h*.85); const c2 = document.createElement("canvas"); c2.width = w; c2.height = h; const g2 = c2.getContext("2d"); g2.fillStyle = "#fff"; g2.fillRect(0,0,w,h); g2.drawImage(c, 0, 0, w, h); data = c2.toDataURL("image/jpeg", .6); }
  return data; }
function startStudent(id){
  S.me=id; S.view="home"; S.day=today(); S.week=S.students.get(id) ? curStart(S.students.get(id)) : monday(new Date());
  girisKaydet(); setTimeout(ilkGunTekrar, 800); karneBekleyenBak();
}
/* Program asla boş görünmesin: bu haftanın boş kalan her günü (görüşme günü dahil) geçen haftanın AYNI GÜNÜNDEKİ görevlerle, işaretsiz dolar.
   Koçun yazdığı günlere dokunulmaz. Öğrenci açınca ve koç programı açınca çalışır (günde bir kez). */
const HAFTA_TAMAMLA_ACIK = false; /* 28 Kasım 2026: kapatıldı — eski önbellekle koçun yeni programının üzerine yazdı */
function haftaTamamla(){ if(!HAFTA_TAMAMLA_ACIK) return; const s = st(), t = today(), anahtar = (A() ? S.cur : S.me) + "|" + t; if(!s || S.tekrarK === anahtar) return; S.tekrarK = anahtar;
  const w = curStart(s), gunler = pDays(s, w), plan = [];
  gunler.forEach((d,i)=>{ if(dayTasks(s, d).length) return; for(const k of [7,14]){ const sd = addDays(d,-k), L = dayTasks(s, sd); if(L.length){ const sw = pStart(s, sd), sv = ((s.plan||{})[sw]||{}).saat?.[dDiff(sw, sd)]; plan.push([i, L, sv]); break; } } });
  if(!plan.length) return;
  mutate(x=>{ x.weeks = x.weeks||{}; x.weeks[w] = x.weeks[w]||{}; const P = ensurePlan(x, w); P.saat = P.saat||{};
    plan.forEach(([i, L, sv])=>{ if((x.weeks[w][i]||[]).length) return; x.weeks[w][i] = L.map(g=>{ const k = {...g, id:uid(), done:false, doneAt:null, tekrar:true}; delete k.dk; return k; }); if(sv!=null && sv!=="" && (P.saat[i]==null || P.saat[i]==="")) P.saat[i] = sv; }); });
  render(); }
const ilkGunTekrar = haftaTamamla;
/* Öğrencinin girişini kaydeder: son giriş saati + son 30 günün giriş günleri (15 dakikada en fazla bir yazma) */
function girisKaydet(){ if(S.role!=="student" || !S.me) return; const s = S.students.get(S.me); if(!s) return;
  const t = today(), son = Date.parse(s.sonGiris||"") || 0; if(s.lastSeen===t && Date.now()-son < 15*60e3) return;
  const gg = {...(s.girisGun||{})}; gg[t] = (gg[t]||0) + 1; const sinir = addDays(t,-30); Object.keys(gg).forEach(d=>{ if(d < sinir) delete gg[d]; });
  if(KOL()==="kamp" && !s.ilkGiris) s.ilkGiris = nowISO();
  s.sonGiris = nowISO(); s.lastSeen = t; s.girisGun = gg; persistDoc(KOL(), S.me); }
document.addEventListener("visibilitychange", ()=>{ if(document.visibilityState==="visible"){ saatEsitle(); if(S.role==="admin") saatEsitleKoc(); surumBak(); kendiniTazele().finally(girisKaydet); karneBekleyenBak(); } });
/* Eski sürümde kalan telefonlar (uygulama günlerce tam kapatılmayınca bellekte eski kod kalıyor) yeni sürümü alsın — 4 Aralık.
   Yayın her seferinde surum.json'a yeni sürüm numarasını yazar; uygulama öne gelince bakar, farklıysa güvenli bir anda kendini yeniler. */
let SURUM = null, SURUM_YENI = false;
async function surumBak(){ try{ const r = await fetch("/surum.json", {cache:"no-store"}); if(!r.ok) return; const v = (await r.json()).v; if(!v) return;
  if(SURUM === null){ SURUM = v; return; } if(v !== SURUM){ SURUM_YENI = true; surumYenile(); } }catch(e){} }
function surumYenile(){ if(!SURUM_YENI) return;
  const mesgul = ($("#layer") && $("#layer").innerHTML.trim()) || $("#svb") || KTGOR_KAPAT || dirty.size || Object.keys(bekleyen).length || SUNUCU_ISI > 0 || (document.activeElement && (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.isContentEditable)) || document.visibilityState !== "visible";
  if(mesgul){ setTimeout(surumYenile, 5000); return; } /* açık pencere, yazılmamış değişiklik ya da yazı yazılırken yenileme */
  location.reload(); }
if("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", e => { if(!e.data || e.data.zk!=="yeni-surum") return; /* zayıf internette son kopyayla açıldı, yenisi arkadan geldi */
  try{ if(sessionStorage.getItem("zk-yenilendi")) return; sessionStorage.setItem("zk-yenilendi","1"); }catch(x){ return; } SURUM_YENI = true; surumYenile(); });
surumBak(); /* önce tazele: giriş kaydı yazılırken tazeleme atlanmasın */
/* Öğrenci: uygulama öne gelince kendi kaydını sunucudan tazele (telefon arka plandan eski kopyayla açılmasın; ör. laptopta kaydedilen süre hemen görünsün) — 30 Kasım 2026 */
async function kendiniTazele(){ if(!S.role || A() || !S.me || window.ZK_ONZ) return; const key = KOL()+"/"+S.me; if(dirty.has(key)) return;
  try{ const d = await getDocFromServer(doc(fdb,KOL(),S.me)); if(!d.exists() || dirty.has(key)) return; const v = sayacNormal(JSON.parse(JSON.stringify(d.data())), S.me);
    yerinde(S.students, S.me, v); BASE.set(key, JSON.parse(JSON.stringify(v))); render(true); }catch(e){ /* çevrimdışı: dinleyici bağlanınca zaten gelir */ } }
window.addEventListener("online", ()=>kendiniTazele());
/* Koçun başka bir öğrenciye hesap açabilmesi için ikinci bir Firebase örneği (koçun oturumu etkilenmez) */
let secAuth = null;
function secondaryAuth(){ if(!secAuth){ const app2 = initializeApp(firebaseConfig, "ikincil"); secAuth = initializeAuth(app2, {persistence: inMemoryPersistence}); } return secAuth; }
async function createStudentAccount(u, p){
  const a = secondaryAuth(); const cred = await createUserWithEmailAndPassword(a, emailOf(u), p); const id = cred.user.uid; await signOut(a); return id;
}
const authMsg = e => ({ "auth/email-already-in-use":"Bu kullanıcı adı alınmış, başka bir tane dene.", "auth/invalid-credential":"Kullanıcı adı veya şifre hatalı.", "auth/wrong-password":"Kullanıcı adı veya şifre hatalı.", "auth/user-not-found":"Kullanıcı adı veya şifre hatalı.", "auth/too-many-requests":"Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.", "auth/network-request-failed":"İnternet bağlantısı yok gibi görünüyor.", "auth/weak-password":"Şifre en az 6 karakter olmalı.", "auth/requires-recent-login":"Güvenlik için çıkış yapıp tekrar girmen gerekiyor." }[e && e.code] || ("Bir sorun oldu: " + (e && (e.code || e.message) || e)));

/* ---------- Telefon bildirimleri ---------- */
const fns = getFunctions(fbApp, "europe-west3");
let SUNUCU_ISI = 0; /* süren sunucu işi (yükleme, karne okuma, soru çözme…): sürüm yenilemesi bunları kesmesin */
const isTakip = p => { SUNUCU_ISI++; return p.finally(()=>{ SUNUCU_ISI--; }); };
const callFn = (name, data) => window.ZK_ONZ && name!=="havuzGetir" ? Promise.reject(new Error("Önizlemede kullanılamaz")) : isTakip(httpsCallable(fns, name, name==="destekSor" ? { timeout: 120000 } : undefined)(data)).then(r => r.data);
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
let pushOk = null;
async function pushSupported(){ if(pushOk !== null) return pushOk; try{ pushOk = !!vapidKey && "Notification" in window && "serviceWorker" in navigator && await messagingSupported(); }catch(e){ pushOk = false; } return pushOk; }
/* Bildirim kartının durumu: "hazir" (açık), "ac" (izin istenebilir), "ios" (önce ana ekrana eklenmeli), "red" (reddedilmiş), null (desteklenmiyor) */
function pushState(){
  if(!vapidKey) return null;
  if(isIOS() && !isStandalone()) return "ios";
  if(!("Notification" in window) || pushOk === false) return null;
  if(Notification.permission === "denied") return "red";
  if(Notification.permission === "granted") return pushKayitli() ? "hazir" : "ac"; /* izin var ama cihaz bağlanmamışsa yine göster */
  return "ac";
}
const pushKayitli = () => { try{ return !!localStorage.getItem("zk-push"); }catch(e){ return true; } };
async function enablePush(){
  if(!(await pushSupported())){ toast("Bu tarayıcı bildirimleri desteklemiyor"); return; }
  const perm = await Notification.requestPermission();
  if(perm !== "granted"){ toast("Bildirim izni verilmedi"); render(); return; }
  try{
    const reg = await navigator.serviceWorker.register("/sw.js");
    const token = await getToken(getMessaging(fbApp), { vapidKey, serviceWorkerRegistration: reg });
    if(!token) throw new Error("token yok");
    if(A()){ await setDoc(doc(fdb, "coachDevices", token.slice(-40).replace(/[^A-Za-z0-9_-]/g,"_")), { token, at: nowISO(), ua: navigator.userAgent.slice(0,120) }); }
    else { const s = st(); s.bildirim = s.bildirim || {}; s.bildirim.tokens = {...(s.bildirim.tokens||{}), [token]: nowISO()}; s.bildirim.izin = "granted"; save(); }
    try{ localStorage.setItem("zk-push", token); }catch(e){}
    toast("Bildirimler açıldı"); render();
  }catch(e){ console.error(e); toast("Bildirimler açılamadı, biraz sonra tekrar dene"); }
}
/* İzin daha önce verildiyse cihaz anahtarını sessizce tazele */
async function refreshPush(){
  try{ if(!(await pushSupported()) || Notification.permission !== "granted") return;
    const reg = await navigator.serviceWorker.register("/sw.js");
    const token = await getToken(getMessaging(fbApp), { vapidKey, serviceWorkerRegistration: reg }); if(!token) return;
    let yeni = false; try{ yeni = localStorage.getItem("zk-push") !== token; localStorage.setItem("zk-push", token); }catch(e){}
    if(A()) await setDoc(doc(fdb, "coachDevices", token.slice(-40).replace(/[^A-Za-z0-9_-]/g,"_")), { token, at: nowISO(), ua: navigator.userAgent.slice(0,120) });
    else { const s = st(); if(s && !(s.bildirim && s.bildirim.tokens && s.bildirim.tokens[token])){ s.bildirim = s.bildirim || {}; s.bildirim.tokens = {...(s.bildirim.tokens||{}), [token]: nowISO()}; s.bildirim.izin = "granted"; save(); } }
    if(yeni) render(true);
  }catch(e){ console.warn("push yenileme", e); }
}
function pushCard(){
  const k = pushState(); if(!k || k === "hazir") return "";
  if(k === "ios") return `<div class="card" style="background:var(--acs);border:0"><h3>${icon("bell","sm")} Bildirimleri almak için</h3><p class="muted small" style="margin:6px 0 0">iPhone’da önce uygulamayı ana ekrana ekle: Safari’de alttaki <b>Paylaş</b> simgesine dokun → <b>Ana Ekrana Ekle</b>. Sonra uygulamayı ana ekrandaki simgeden aç.</p></div>`;
  if(k === "red") return `<div class="card"><h3>${icon("bell","sm")} Bildirimler kapalı</h3><p class="muted small" style="margin:6px 0 0">Bildirim izni reddedilmiş. Açmak için telefonun ayarlarından bu uygulamanın bildirim iznini aç.</p></div>`;
  return `<div class="card pushbar"><span class="pbi">${icon("bell","sm")}</span><div style="min-width:0;flex:1"><b>Bildirimler kapalı</b><div class="small muted">${A()?"Yeni başvuru ve ödeme bildirimleri bu cihaza gelsin.":KAMP()?"Zekeriya Hoca'nın mesajları ve hatırlatmalar telefonuna gelsin.":"Koçunun mesajları ve hatırlatmalar telefonuna gelsin."}</div></div><button class="btn sm pri" data-act="pushon">Aç</button></div>`;
}

/* ---------- Hesaplar ---------- */
const netOf = v => v==null ? null : typeof v==="number" ? v : typeof v==="object" ? ((num(v.d)||0)-(num(v.y)||0)/4) : num(v);
const tytTotal = d => TYTF.reduce((a,[k])=>a+(netOf(d[k])||0),0);
const aytTotal = d => AYTF.reduce((a,[k])=>a+(netOf(d[k])||0),0);
const totalOf = d => d.tur==="TYT" ? tytTotal(d) : aytTotal(d);
const exams = (s, tur) => (s.denemeler||[]).filter(d=>d.tur===tur).sort((a,b)=>a.tarih<b.tarih?-1:a.tarih>b.tarih?1:0);
function topicScore(t){ if(!t) return 0; return ((t.r>0?1:0)+(t.s1?1:0)+(t.s2?1:0))/3; }
function subjPct(s, sub){ let sum=0; sub.t.forEach(n=>sum+=topicScore(s.topics[tkey(sub.k,n)])); return sub.t.length? sum/sub.t.length : 0; }
function aytSubjects(s, all){ return CURX().AYT.filter(x=> all || !ALANLAR.includes(s.alan) ? true : x.a.includes(s.alan)); }
function examPct(s, ex){ const list = ex==="TYT"? CURX().TYT : aytSubjects(s,false); let sum=0,c=0; list.forEach(sub=>sub.t.forEach(n=>{sum+=topicScore(s.topics[tkey(sub.k,n)]);c++;})); return c? sum/c : 0; }
/* Program dönemleri: hafta başı = son "yeni görüşme" günü. Görüşme yoksa Pazartesi. */
const dDiff = (a,b) => Math.round((new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/864e5);
const anchors = s => (s.donem||[]).slice().sort();
function pStart(s, d){ const an = anchors(s).filter(a=>a<=d); if(!an.length) return monday(d); const a = an[an.length-1]; return addDays(a, Math.floor(dDiff(a,d)/7)*7); }
function pLen(s, st){ const nx = anchors(s).find(a=>a>st); return nx ? Math.min(7, dDiff(st,nx)) : 7; }
const pDays = (s, st) => [...Array(pLen(s,st))].map((_,i)=>addDays(st,i));
const pIdx = (s, d) => dDiff(pStart(s,d), d);
const pEnd = (s, st) => addDays(st, pLen(s,st)-1);
const pPrev = (s, st) => pStart(s, addDays(st,-1));
const pNext = (s, st) => addDays(st, pLen(s,st));
const curStart = s => pStart(s, today());
const dayTasks = (s, date) => ((s.weeks||{})[pStart(s,date)]||{})[pIdx(s,date)] || [];
function setDayTasks(s, date, list){ const w = pStart(s,date); s.weeks = s.weeks||{}; s.weeks[w] = s.weeks[w]||{}; s.weeks[w][pIdx(s,date)] = list; }
function timerMin(s){ return s.timer && typeof s.timer.start==="number" ? Math.max(0, Math.min(kronTavan(), (simdi()-s.timer.start)/60000)) : 0; } /* tavan: ayarlardan (varsayılan 4 saat) */
/* Çalışan kronometrenin süresini günlere böler: gün sınırını (04.00) geçen kısım yeni güne yazılır. {gün: dakika} döner; 4 saat tavanı korunur. */
function timerGunler(s, bitis){ const T = s.timer; if(!T || typeof T.start!=="number" || !isFinite(T.start)) return {};
  const bas = T.start, son = Math.min(bitis||simdi(), bas + kronTavan()*60000), out = {}; let t = bas;
  while(t < son){ const d = trGun(t); if(!d) break; const k = Math.min(son, gunSinirMs(t)); out[d] = (out[d]||0) + (k-t)/60000; t = k; }
  return out; }
function minutes(s, date, live=true){ let m = ((s.gunluk||{})[date]||0) + bekGun(s, date); /* sunucunun henüz işlemediği kronometre kayıtları da sayılır */
  const kb = kronoBek(s); if(kb){ if(live){ m += kb.canliGun[date]||0; if(s.timer && s.timer.start && !(s.krono||{})[String(s.timer.start)]) m += timerGunler(s)[date]||0; } return m; } /* v2: açık oturumlar defterden */
  if(live && s.timer && s.timer.start) m += timerGunler(s)[date]||0; return m; }
/* gecen=true: uyum gün bitince (04.00) skorlanır — sadece biten günler (haftanın başından dünkü güne kadar) sayılır; çalışma süresi bugün dahil. "hepsi": haftanın tüm görevleri */
function weekStats(s, w, gecen=false){ let all=0,done=0,min=0,hepsi=0; const t = today(); for(const d of pDays(s,w)){ const l=dayTasks(s,d); hepsi += l.length; if(gecen && d > t) continue; min+=minutes(s,d); if(gecen && d===t) continue; all+=l.length; done+=l.filter(x=>x.done).length; } return {all,done,min,hepsi,pct: all? done/all : null}; }
function active(s, d){ return minutes(s,d,false)>0 || dayTasks(s,d).some(t=>t.done) || (s.timer && trGun(s.timer.start)===d); }
function streak(s){ let c=0, d=today(); if(!active(s,d)) d=addDays(d,-1); while(active(s,d) && c<400){ c++; d=addDays(d,-1); } return c; }
/* ---------- Giriş takibi (koç) ---------- */
function girisGunleri(s){ const g = new Set(Object.keys(s.girisGun||{})); if(s.lastSeen) g.add(s.lastSeen);
  Object.entries(s.gunluk||{}).forEach(([d,m])=>{ if(m>0) g.add(d); }); return g; }
function girisDurum(s){ const son = s.sonGiris || "", gun = s.lastSeen || ([...girisGunleri(s)].sort().pop() || "");
  if(!son && !gun) return {k:"hic", gun:null, yazi:"Hiç girmedi"};
  const g = son ? gunOfMs(new Date(son).getTime()) : gun, fark = Math.round((new Date(today()+"T12:00:00")-new Date(g+"T12:00:00"))/864e5);
  const saat = son && gunOfMs(new Date(son).getTime())===g ? " "+new Date(son).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"}) : "";
  const yazi = fark<=0 ? "Bugün"+saat : fark===1 ? "Dün"+saat : `${fark} gün önce`;
  return {k: fark<=1 ? "iyi" : fark<3 ? "orta" : "kotu", gun:fark, yazi}; }
function girisHatirlat(x, d){ const ad = ilkAd(x.name);
  return d.k==="hic" ? girisMesaj(x) : `Merhaba ${ad} 👋 ${d.gun} gündür Zekacademy uygulamasına girmediğini gördüm. Bugünkü görevlerine bir göz atıp çalıştıklarını işaretler misin? Bir sorun varsa yaz, birlikte çözelim 💪`; }
function cGiris(){ const t = today(), gunler = [...Array(14)].map((_,i)=>addDays(t, i-13));
  const L = sortedStudents().map(([id,x])=>({id, x, d:girisDurum(x)}));
  const sira = {hic:0, kotu:1, orta:2, iyi:3}; L.sort((a,b)=> sira[a.d.k]-sira[b.d.k] || (b.d.gun??0)-(a.d.gun??0) || a.x.name.localeCompare(b.x.name,"tr"));
  const bugun = L.filter(r=>r.d.gun===0).length, kotu = L.filter(r=>r.d.k==="kotu").length, hic = L.filter(r=>r.d.k==="hic").length;
  const satir = ({id,x,d}) => { const G = girisGunleri(x), uyar = d.k==="kotu" || d.k==="hic";
    return `<div class="gtrow"><button class="gtad" data-act="open" data-id="${id}"><b>${esc(x.name)}</b><span class="small muted">@${esc(x.kullanici||"—")}${x.ilkSifre?" · ilk şifre değişmedi":""}</span></button>
      <div class="gtsag"><span class="gtdur ${d.k}">${d.yazi}</span><div class="gtserit" aria-label="Son 14 gün">${gunler.map(g=>`<i class="${G.has(g)?"on":""} ${g===t?"bug":""}" title="${trDate(g)}${G.has(g)?" · girdi":""}"></i>`).join("")}</div></div>
      ${uyar && x.tel ? `<a class="btn sm" href="${esc(waLink(x.tel, girisHatirlat(x,d)))}" target="_blank" rel="noopener" title="WhatsApp'tan hatırlat">${icon("chat","xs")}</a>` : `<span class="gtbos"></span>`}</div>`; };
  return `${topbar(`<h1 class="ttl">Giriş takibi</h1>`, "", `<button class="iconbtn" data-act="go" data-v="daha" aria-label="Geri">${icon("back")}</button>`)}
  <div class="page wide">
    <div class="kpis kp3">${tile("t-g","users",`${bugun}/${L.length}`,"Bugün giren")}${tile("t-r","flame",kotu,"3+ gündür girmeyen")}${tile("t-w","eye",hic,"Hiç girmeyen")}</div>
    <div class="card" style="padding:0">${L.length ? L.map(satir).join("") : `<div class="empty">Henüz öğrenci yok.</div>`}</div>
    <p class="faint small" style="text-align:center">Şeritte son 14 gün var; dolu kutular öğrencinin uygulamayı açtığı günler. Saat bilgisi bu güncellemeden sonraki girişlerde görünür.</p>
  </div>`; }
function lastActivity(s){
  let best = s.lastSeen || "";
  Object.entries(s.gunluk||{}).forEach(([d,m])=>{ if(m>0 && d>best) best=d; });
  Object.values(s.weeks||{}).forEach(w=>Object.values(w).forEach(l=>(l||[]).forEach(t=>{ if(t.doneAt && t.doneAt>best) best=t.doneAt; })));
  return best;
}
function coachMetrics(s){
  const w = weekStats(s, curStart(s), true);
  const t = exams(s,"TYT"), last = t[t.length-1], prev = t[t.length-2];
  const lt = last ? tytTotal(last) : null, dlt = last && prev ? tytTotal(last)-tytTotal(prev) : null;
  const la = lastActivity(s); const idle = la ? Math.round((new Date(today()+"T12:00:00")-new Date(la+"T12:00:00"))/864e5) : null;
  const flags = [];
  /* "Program uyumu düşük": sadece biten günlere bakılır (bugün sayılmaz) ve öğrenci hedef süresinin %70'ini çalıştıysa uyarı verilmez (görevi işaretlemeyi unutan ama iyi çalışan öğrenci) */
  { const t0 = today(), gd = pDays(s, curStart(s)).filter(d=>d < t0); let all=0, done=0, dk=0, hed=0;
    gd.forEach(d=>{ const l = dayTasks(s,d); all += l.length; done += l.filter(x=>x.done).length; dk += minutes(s,d,false); hed += (dayTarget(s,d)||0)*60; });
    if(gd.length>=2 && all && done/all<0.5 && !(hed && dk >= hed*0.7)) flags.push(["bad","Program uyumu düşük"]); }
  if(idle==null) flags.push(["warn","Henüz hareket yok"]); else if(idle>=3) flags.push(["bad",idle+" gündür hareket yok"]);
  if(dlt!=null && dlt<0) flags.push(["warn","Son TYT’de düşüş"]);
  if(w.hepsi===0) flags.push(["warn","Bu hafta programı yok"]);
  const score = flags.reduce((a,f)=>a+(f[0]==="bad"?2:1),0);
  return {w, lt, dlt, idle, flags, score, streak:streak(s)};
}
const accountOf = id => { const x = S.students.get(id); return x && x.kullanici ? {u:x.kullanici} : null; };
const examDays = () => Math.max(0, Math.ceil((new Date(S.settings.examDate+"T10:00:00") - new Date())/864e5));

/* ---------- Ortak parçalar ---------- */
function ring(p, label){
  const r=32, c=2*Math.PI*r;
  return `<div class="ring"><svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="7"/><circle cx="38" cy="38" r="${r}" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-(p||0))}"/></svg><b>${label}</b></div>`;
}
const tile = (cls, ic, val, lbl, id="", act="") => act ? `<button class="tile ${cls} tbtn" ${act}><div class="ic">${icon(ic,"sm")}</div><b class="num" ${id?`id="${id}"`:""}>${val}</b><span>${lbl}</span></button>`
  : `<div class="tile ${cls}"><div class="ic">${icon(ic,"sm")}</div><b class="num" ${id?`id="${id}"`:""}>${val}</b><span>${lbl}</span></div>`;
function topbar(title, right="", left=""){
  return `<header class="top ${A()?"wide":""}"><div class="topin">${left}${title}<span class="spacer"></span>${right}</div></header>`;
}
function bellBtn(count){ return `<button class="iconbtn" data-act="${A()?"go":"bell"}" data-v="bildirim" aria-label="Bildirimler">${icon("bell")}${count?`<span class="dot">${count}</span>`:""}</button>`; }

/* ---------- Ana render ---------- */
let lastRenderKey = "";
let snapZ = 0; /* art arda gelen veri güncellemelerini tek çizime topla */
function render(fromSnap){
  if(fromSnap === true && S.ready){ if(!snapZ) snapZ = setTimeout(()=>{ snapZ = 0; render("snap"); }, 40); return; }
  if(snapZ && !fromSnap){ clearTimeout(snapZ); snapZ = 0; }
  const root = $("#root");
  if(!S.role){
    if(!authResolved){ root.innerHTML = `<div class="auth"><div class="apanel" style="align-items:center;padding-top:30vh"><div class="lm" style="width:56px;height:56px;border-radius:16px">${LOGO}</div><p class="muted">Panelin açılıyor…</p></div></div>`; return; }
    if(fromSnap && $("#root .auth form") && root.contains(document.activeElement)){ const b = $("#root .auth form .btn.pri"); if(b && b.disabled){ b.disabled=false; b.textContent=b.dataset.label; } return; }
    renderAuth(); if(window.acilisBitir) window.acilisBitir(); if(window.zkHazir) window.zkHazir(); return;
  }
  if(!S.ready){ root.innerHTML = `<div class="auth"><div class="apanel" style="align-items:center;padding-top:30vh"><div class="lm" style="width:56px;height:56px;border-radius:16px">${LOGO}</div><p class="muted">Panelin açılıyor…</p></div></div>`; return; }
  if(S.role==="student" && !S.students.has(S.me)){ root.innerHTML = `<div class="auth"><div class="apanel" style="padding-top:20vh"><h2>Kaydın bulunamadı</h2><p class="muted">Hesabına ait öğrenci kaydı silinmiş olabilir. Koçunla iletişime geç.</p><button class="btn" data-act="logout">Çıkış yap</button></div></div>`; return; }
  if(S.role==="student" && st().ilkSifre){ renderFirstPassword(); if(window.zkHazir) window.zkHazir(); return; }
  if(fromSnap && document.activeElement && root.contains(document.activeElement) && document.activeElement.matches("input[type=text],input[type=number],textarea,select")) return;
  if(fromSnap && [...root.querySelectorAll("audio")].some(a => !a.paused && !a.ended)) return; /* çalan sesli mesaj kesilmesin */
  const y = window.scrollY, acik = new Set([...root.querySelectorAll("details[data-key][open]")].map(d=>d.dataset.key));
  root.innerHTML = A() ? coachShell() : studentShell();
  if(window.acilisBitir) window.acilisBitir(); if(window.zkHazir) window.zkHazir();
  tlBoyut(root);
  if(acik.size) root.querySelectorAll("details[data-key]").forEach(d=>{ if(acik.has(d.dataset.key)) d.open = true; }); /* açık bölümler dokununca kapanmasın */
  const sayfa = [S.role, S.view, S.dtab, S.cur, S.gday, S.pmode, S.ex, S.mx, S.btab].join("|"); /* sayfa değişince hafif geçiş */
  if(!fromSnap && sayfa !== S._sayfa){ const sh = root.querySelector(".shell"); if(sh && S._sayfa) sh.classList.add("pgin"); }
  S._sayfa = sayfa;
  window.scrollTo(0, y);
  ksahGozle(root); animAzUygula();
}
/* Sınıf animasyonu yalnız ekranda görünen masalarda oynar (eski telefonda kasmasın): görünür olana "gor" sınıfı */
let KSAH_IO = null;
function ksahGozle(root){ const L = root.querySelectorAll(".ksah.on"); if(!L.length) return;
  if(!("IntersectionObserver" in window)) return; /* desteklemeyen eski tarayıcıda hiç oynamaz */
  if(!KSAH_IO) KSAH_IO = new IntersectionObserver(E => { E.forEach(e => e.target.classList.toggle("gor", e.isIntersecting)); if(E.some(e => e.isIntersecting)) setTimeout(animOlc, 1200); }, {rootMargin:"40px"});
  L.forEach(el => KSAH_IO.observe(el)); }
/* Akıcı mı hafif mi? Sınıf ekranında hareketli masa görünürken 3 saniye kare süresi ölçülür; telefon zorlanıyorsa (saniyede 45 kareden az)
   hafif moda geçilir: animasyonlar ekran kartında akmaz, saniyede 2 adımla oynar (kasmaz). Karar 7 gün hatırlanır. */
const ANIM_AZ_K = "zk-anim-az";
let ANIM_AZ = (() => { try{ const v = JSON.parse(localStorage.getItem(ANIM_AZ_K) || "null"); return !!(v && Date.now() - v.t < 7*864e5 && v.az); }catch(e){ return false; } })(), ANIM_OLC = false;
const animAzUygula = () => document.body && document.body.classList.toggle("animaz", ANIM_AZ);
function animOlc(){ if(ANIM_AZ || ANIM_OLC || document.hidden || !document.querySelector(".ksah.on.gor")) return; ANIM_OLC = true; const t = [];
  const f = n => { t.push(n); if(n - t[0] < 3000) requestAnimationFrame(f); else { const ort = (t[t.length-1] - t[0]) / Math.max(1, t.length - 1);
    if(document.hidden){ ANIM_OLC = false; return; } ANIM_AZ = ort > 22; try{ localStorage.setItem(ANIM_AZ_K, JSON.stringify({az: ANIM_AZ, t: Date.now()})); }catch(e){} animAzUygula(); } };
  requestAnimationFrame(f); }
/* Hafif mod: 9 saniyelik döngü, yarım saniyelik 18 adım (katmanlara transform yazılır, yeniden çizim yok denecek kadar az) */
const AZ_BAS = ((d1, d2, d3) => [d1,d1,d2,d2,d3,d3,d2,d1,d1,d2,d3,"translateY(2%)","","","translateY(2%)",d2,d1,d1])("translateY(3.8%) rotate(-1.5deg)", "translateY(4.8%) rotate(1.2deg)", "translateY(4.1%) rotate(-.5deg)");
const AZ_GOZX = [-3.2, -1.8, -.4, 1, 2.5, -2.2], AZ_KALEM = ["", "translate(-6.7%,3.6%)", "translate(-11.4%,1.4%)"];
const AZ_HAREKET = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
setInterval(() => { if(!ANIM_AZ || document.hidden || (AZ_HAREKET && AZ_HAREKET.matches)) return; const L = document.querySelectorAll(".ksah.on.gor"); if(!L.length) return;
  const t = Math.floor(Date.now()/500), st = (el, v) => { if(el && el.style.transform !== v) el.style.transform = v; };
  L.forEach(k => { const f = t + (+k.dataset.fh || 0), f18 = f % 18, kalk = f18 >= 11 && f18 <= 13;
    st(k.querySelector(".kbasA"), AZ_BAS[f18]); st(k.querySelector(".kgozS"), kalk ? "" : `translate(${AZ_GOZX[f % 6]}%,6%)`); st(k.querySelector(".kgozA"), f % 9 === 8 ? "scaleY(.1)" : "");
    st(k.querySelector(".mkalem"), AZ_KALEM[f % 3]); st(k.querySelector(".msol"), f18 === 15 ? "translate(50%,-15%)" : f18 === 16 ? "translate(100%,-19%)" : "");
    st(k.querySelector(".msayfa"), f18 === 16 ? "scaleX(.1)" : f18 === 17 ? "scaleX(-1)" : ""); st(k.querySelector(".mtus1"), f % 2 ? "translateY(-12%)" : ""); st(k.querySelector(".mtus2"), f % 2 ? "" : "translateY(-12%)"); }); }, 500);

function navHTML(items){
  const nb = ([v,ic,l,fab,cnt,canli]) => `<button class="nb ${fab?"fab":""} ${canli?"canli":""}" data-act="go" data-v="${v}" aria-current="${S.view===v || (v==="ders" && !A() && (dersGorunum(S.view) || S.view==="dersd" || S.view==="hizli")) ?"page":"false"}" ${fab?`aria-label="${l}"`:""}>${fab?`<span class="bub">${canli?`<b class="num fabt" data-tlive>${clock(timerMin(st())*60)}</b>`:icon(ic)}</span>`:icon(ic)}<span class="l">${l}</span>${cnt?`<span class="cnt">${cnt}</span>`:""}</button>`;
  return `<nav class="nav" aria-label="Menü"><div class="navin"><div class="navpill">${items.filter(x=>!x[3]).map(nb).join("")}</div>${items.filter(x=>x[3]).map(nb).join("")}</div></nav>`;
}

/* ---------- Öğrenci ---------- */
function studentNotices(s){
  const out = [];
  if(s.koctanNot && s.koctanNot.text && (s.koctanNot.date||"") > (s.notSeen||"")) out.push(["note","Koçundan yeni not", s.koctanNot.text.slice(0,90)]);
  if(s.programYeni && s.programYeni > (s.programSeen||"")) out.push(["cal","Yeni haftalık programın hazır", `Koçun ${GUN[dIdx(curStart(s))]} gününden başlayan yeni programını hazırladı.`]);
  const ev = eveningMsg(s); if(ev) out.push(["moon","Akşam hatırlatması", ev.text]);
  const mm = morningMsg(s, S.me); if(mm) out.push(["sun","Günün mesajı", mm]);
  return out;
}
/* ---------- İlk açılışta uygulama tanıtımı (öğrenci) ---------- */
const SINIF_ADIM = [
  {view:"grup", nav:"grup", ic:"user", b:"Yeni: Sınıf 🏫", t:"Alttaki menüde artık “Sınıf” var. Burası Zekeriya Hoca’nın öğrencilerinin birlikte çalıştığı sanal çalışma salonu. Herkesin bir masası var; kim şu an çalışıyor, kim molada, bugün kim kaç saat çalıştı, hepsini canlı görürsün."},
  {view:"grup", nav:"grup", ic:"flame", b:"Zekeriya Hoca bu sınıfı neden kurdu?", t:"YKS uzun bir maraton ve evde tek başına çalışırken insan çok çabuk “bugün de olmadı” diyebiliyor. Kütüphanede ya da etüt salonunda yanındaki herkes çalışırken sen de kalkmak istemezsin, değil mi? Zekeriya Hoca o ortamı telefonuna taşıdı: aynı hedefe koşan arkadaşlarını masalarında görünce sen de oturup başlayasın, yalnız olmadığını bilesin ve birbirinizi yukarı çekesiniz diye."},
  {view:"grup", nav:"grup", ic:"timer", b:"Nasıl çalışır?", t:"Kronometreyi ya da görevinin ▶ sayacını başlattığın an masanda yeşil ışık yanar ve hangi derse çalıştığın görünür. Durdurunca “Mola”ya geçersin; bugün hiç başlamadıysan “Gelmedi” yazar. Her masanın altında o günün toplam süresi var. “Sıralama” sekmesinde bugünün ve bu haftanın sıralamasını görürsün."},
  {view:"grup", nav:"grup", ic:"target", b:"Ligler ve alev 🔥", t:"Üst üste her gün 4+ saat çalışırsan Bronz, 5+ saatle Gümüş, 6+ saatle Altın, 7+ saatle Elmas lige yükselirsin; masan da ligine göre değişir. Bir gün 7 saati geçersen masanda alev yanar. Seriyi bozarsan lig düşer, o yüzden her gün az da olsa otur!"},
  {view:"grup", nav:"grup", ic:"user", b:"Gerçek adın görünmez", t:"Sınıfta herkes birbirini sadece takma adı ve karakteriyle görür; gerçek adın, okulun, netlerin kimseye görünmez. Sadece ne kadar çalıştığın görünür. Şimdi karakterini oluşturup masana oturalım!", sinifSon:true} ];
const DERS_ADIM = [
  {view:"ders", nav:"ders", ic:"book", b:"Ders bölümü yenilendi ✨", t:"Alttaki “Ders” artık tek sayfa: en üstte son denemenin neti ve net grafiğin, altında kaldığın video, takıldığın sorular, Öğrenme Merkezi ve derslerin. Ne çalışacağını aramadan buradan başla."},
  {view:"ders", nav:"ders", ic:"chart", b:"Deneme grafiğin", t:"Grafikte son denemelerinin netleri ve kesikli çizgiyle hedefin var. Karta dokununca Deneme analizi açılır; “Karneden ekle” ile karnenin fotoğrafını yükle, netler kendiliğinden dolsun."},
  {view:"videolar", nav:"ders", ic:"grad", b:"Yeni: Öğrenme Merkezi 🎓", t:"Koyu yeşil “Öğrenme Merkezi” kartında tüm derslerin konu anlatımları var: TYT, AYT ve 9-10-11 Maarif kampları, hoca hoca. Önce kendi hocanın videoları gelir; istersen başka hocadan da izleyebilirsin. Kaldığın yer kaydedilir."},
  {view:"ders", nav:"ders", ic:"list", b:"Derslerim ve konular", t:"Bir derse dokun: konuların listelenir. Yeşil nokta bitti, sarı devam ediyor, boş başlanmadı. “Eksiklerim” ile sadece eksik konularını gör. Konunun yanındaki ▶ videoyu açar; konunun adına dokununca tekrar, soru bankası ve yanlışlarını işaretlersin."},
  {view:"ders", nav:"ders", ic:"camera", b:"Hata Defteri", t:"Yanlış yaptığın ya da çözemediğin sorunun fotoğrafını ekle, zor, orta ya da kolay diye seç. Ders sayfasındaki kırmızı butonda bugün kaç sorunun beklediğini görürsün."} ];
const ODUL_ADIM = [
  {view:"grup", nav:"grup", ic:"flame", b:"Yeni: Ödül ve Sıralama Sistemi 🏆", t:"Yarış bugün başlıyor! Bundan sonra her sabah sınıfın dünkü birincisi, her pazartesi sabahı da haftanın ilk 5'i açıklanacak. İlk birinci yarın sabah, ilk 5 gelecek pazartesi belli olacak. Sıralama, kronometreyle kaydettiğin çalışma süresine göre; sınıftaki herkes yarışta."},
  {view:"grup", nav:"grup", ic:"target", b:"Günün birincisi ★", t:"Dün sınıfta en çok çalışan birinci olur: masasında bütün gün bir yıldız parlar ve Zekeriya Hoca'dan tebrik mesajı alır. Herkese de “Dünün birincisi” duyurusu gider."},
  {view:"grup", nav:"grup", ic:"chart", b:"Haftanın ilk 5'i 👑", t:"Pazartesi sabahı geçen haftanın ilk 5'i kürsüye çıkar. 1. bir hafta boyunca masasında altın taç taşır; 2. ve 3. madalya, 4. ve 5. kupa alır. Hepsi bir hafta masalarında durur ve hepsine Zekeriya Hoca'dan tebrik gelir."},
  {view:"grup", nav:"grup", ic:"timer", b:"Nasıl birinci olursun?", t:"Çalışmaya başlarken kronometreyi ya da görevinin ▶ sayacını aç, bitince durdur. Sayılan sadece kaydettiğin süre. Her gün az da olsa otur; hem serin büyür hem kürsüye yaklaşırsın. Bu hafta taç senin olsun!"} ];
const TUR = [
  {view:"home", ic:"grad", b:"Hoş geldin {Ad}! 👋", t:"Bu uygulama koçunla senin ortak defterin: programın, hedeflerin, denemelerin ve çalışma sürelerin hep burada. Yaptığın her şeyi koçun anında görür. Şimdi 2 dakikada her bölümü sırayla gezelim; her adımda arkada o sayfa açılacak."},
  {view:"home", ic:"phone", b:"Önce telefonuna kur", t:"Tarayıcıdan değil, uygulama gibi kullan: Android’de Chrome menüsünden (⋮) “Uygulamayı yükle”, iPhone’da Safari’de Paylaş (□↑) → “Ana Ekrana Ekle”. Böylece tek dokunuşla açılır ve bildirimler gelir.", kosul:"kurulmamis"},
  {view:"home", nav:"home", ic:"home", b:"Ana sayfa: bugünün görevleri", t:"Koçunun bugün için yazdığı görevler sırayla burada. Görevi bitirince solundaki yuvarlağa dokun, yeşil olsun. Üstteki şeritte haftanın günlerini ve kaç görevin bittiğini görürsün.", ornek:"gorev"},
  {view:"home", nav:"home", ic:"timer", b:"Görev sayacı ▶", t:"Bir göreve başlarken yanındaki ▶ düğmesine bas; sayaç başlar. Ara verirken “Durdur”a bas, süren kendiliğinden kaydedilir. Böylece hangi derse ne kadar çalıştığın ayrı ayrı tutulur.", ornek:"sayac"},
  {view:"home", nav:"home", ic:"target", b:"Görevin altındaki küçük yazı", t:"Her dersin altında o hafta bitireceğin konu 🎯, takip edeceğin kitap 📖 ve izleyeceğin hoca 👥 yazar. Ne çalışacağını düşünmene gerek yok, hepsi görevin altında.", ornek:"hedef"},
  {view:"program", nav:"program", ic:"cal", b:"Haftalık Program", t:"Alttaki ortadaki yeşil düğme. Üstteki günlere dokunarak başka günlere geç; “Haftalık” sekmesinde bütün haftayı tek ekranda görürsün. Koçun her görüşmeden sonra yeni haftanı buraya yazar."},
  {view:"program", nav:"program", ic:"target", b:"Bu haftanın hedefleri", t:"Programın altında her ders için bu hafta bitirmen gereken konular var. Konuyu bitirince hedefin yanındaki yuvarlağı işaretle; koçun hangi hedefin tamamlandığını buradan takip eder."},
  ...SINIF_ADIM.slice(0,-1).map(x=>({...x, b:x.b.replace("Yeni: ","")})),
  ...ODUL_ADIM.slice(1,3),
  {view:"kronometre", nav:"daha", ic:"timer", b:"Kronometre ve çalışma süresi", t:"Daha Fazla → Kronometre. Görev dışı çalışmalarında da sayacı başlat, ders seç, bitince durdur. Unuttuysan süreyi elle de yazabilirsin. Günlük hedef sürene ne kadar yaklaştığını burada görürsün.", ornek:"sure"},
  ...DERS_ADIM.map(x=>({...x, b:x.b.replace(/^Yeni: /,"").replace(" yenilendi ✨","")})),
  {view:"analiz", nav:"ders", ic:"cal", b:"Deneme takvimi", t:"Deneme analizi sayfasının üstündeki takvim simgesinde yaklaşan Türkiye geneli denemeler var. Ana sayfada da sıradaki deneme hatırlatılır."},
  {view:"konular", nav:"ders", ic:"book", b:"Ders: konu ilerlemesi", t:"Ders → Konu ilerlemesi. Tüm TYT ve AYT konuların burada. Bir konuyu tekrar ettikçe tekrar sayısını artır, 1. ve 2. soru bankasını bitirince işaretle. Üçü tamamlanan konu yeşil olur; koçun eksik konularını buradan görür.", ornek:"konu"},
  {view:"cetele", nav:"ders", ic:"list", b:"Ders: yanlış çetelesi", t:"Ders → Yanlış çetelesi. Soru çözerken yanlış yaptığın konuya +1 ekle; örneğin Basınç’tan 3 yanlış → +3. Yanlışı çok olan konular programına tekrar olarak gelir."},
  {view:"socoz", nav:"daha", ic:"search", b:"Soru Çözüm (Zek AI)", t:"Takıldığın sorunun fotoğrafını çek; yapay zekâ adım adım çözsün. Ana sayfadaki “Soru Çözüm” kartından ya da Daha Fazla’dan açılır. Önce kendin dene, sonra bak!", kosul:"ai"},
  {view:"sorular", nav:"ders", ic:"note", b:"Ders: Hata Defteri", t:"Ders → Hata Defteri. Soruların test kitabı gibi ders ders sıralanır. Tekrar günü gelen soruyu önce kendin çöz, sonra çözümüne bak. Fotoğrafla ya da ZEK AI'dan soru ekleyebilirsin."},
  {view:"bildirim", nav:"daha", ic:"bell", b:"Bildirimler", t:"Sabah günün mesajı, akşam eksik görev hatırlatması ve görüşme hatırlatması gelir. Telefon izin isterse mutlaka “İzin ver”e bas. Koçunun sana yazdığı notlar da burada."},
  {view:"daha", nav:"daha", ic:"palette", b:"Daha Fazla", t:"Görünüm’den açık/koyu modu ve tema rengini seçebilirsin. Bu tanıtımı da istediğin zaman “Uygulamayı tanı”dan tekrar açabilirsin."},
  {view:"home", ic:"check", b:"Hazırsın! 🎯", t:"Her gün: görevlerini işaretle, sayacı kullan. Her deneme sonrası: netlerini gir. Her hafta: hedeflerini bitir. Kolay gelsin {Ad}!"} ];
/* Mevcut öğrencilere bir kerelik "Yenilikler" tanıtımı (sürüm değişince yeniden çıkar) */
const YENILIK_SURUM = "2026-11-18";
const YENILIK = [
  {nav:null, ic:"flame", b:"Uygulamada yenilikler var! 🎉", t:"{Ad}, Ders bölümüne iki yenilik geldi: soru çözüm asistanın ZEK AI ve konu konu çözebileceğin SORU HAVUZU. Kısaca göstereyim.", kosul:"zekai"},
  {nav:null, ic:"flame", b:"Uygulamada yenilikler var! 🎉", t:"{Ad}, Ders bölümüne SORU HAVUZU geldi: TYT ve AYT sorularını konu konu, çözümleriyle çözebilirsin. Kısaca göstereyim.", kosul:"zekaiyok"},
  {view:"ders", nav:"ders", ic:"search", b:"Yeni: ZEK AI 🤖", t:"Soru çözüm asistanın ZEK AI geldi! Ders ekranında, deneme grafiğinin hemen altındaki büyük mor ZEK AI butonunu gör.", kosul:"zekai"},
  {view:"socoz", nav:"ders", ic:"note", b:"Takıldığın soruyu fotoğrafla 📷", t:"Sorunun fotoğrafını çek, cevap anahtarındaki şıkkı seç; ZEK AI adım adım birlikte çözsün. Anlamadığın adımda “Bu adımı anlamadım”a dokun, daha basit anlatsın. Önce kendin dene, takıldığın yerde sor!", kosul:"zekai"},
  {view:"ders", nav:"ders", ic:"book", b:"Yeni: SORU HAVUZU 📚", t:"Ders bölümünde ZEK AI'ın altındaki turuncu SORU HAVUZU butonuna dokun. Ders ve konu seç, şıkkı işaretle: doğru mu yanlış mı hemen görürsün. Yanlışsa çözüm adım adım açılır, “Benzer soruyu dene” ile aynı konudan yeni bir soruya geçersin."},
  ...ODUL_ADIM.map(x=>({...x, kosul:"oduleski"})),
  ...DERS_ADIM.map(x=>({...x, kosul:"derseski"})),
  ...SINIF_ADIM.slice(0, -1).map(x=>({...x, kosul:"sinifyok"})),
  {...SINIF_ADIM[SINIF_ADIM.length-1], b:"Son olarak: karakterin 🎨", kosul:"sinifyok"},
  {nav:null, ic:"check", b:"Hepsi bu kadar 👍", t:"Kolay gelsin {Ad}! Tanıtımı Daha Fazla → “Uygulamayı tanı”dan tekrar açabilirsin.", kosul:"sinifvar"} ];
const turKosul = a => !a.kosul || (a.kosul==="kurulmamis" ? !isStandalone() : a.kosul==="ai" ? aiAcik(S.me) : a.kosul==="derseski" ? !(st() && (st().yenilik||"") >= "2026-11-13") : a.kosul==="zekai" ? !!(aiAcik(S.me) && zkGoster()) : a.kosul==="zekaiyok" ? !(aiAcik(S.me) && zkGoster()) : a.kosul==="oduleski" ? !(st() && (st().yenilik||"") >= "2026-11-16") : a.kosul==="sinifyok" ? !(st() && profilVar(st())) : a.kosul==="sinifvar" ? !!(st() && profilVar(st())) : true);
const turListe = () => (S.turListe==="yeni" ? YENILIK : TUR).filter(turKosul);
function turOrnek(k){
  if(k==="sayac") return `<div class="tasks turex"><div class="task"><span class="tick">${icon("check","sm")}</span><div><div class="tt" style="font-weight:600">TYT Kimya Çalışması (1,5 saat)</div></div><div class="tright"><span class="pill">${icon("clock","xs")}1,5 saat</span><span class="tplay">${icon("play","xs")}</span></div></div><div class="task running"><span class="tick">${icon("check","sm")}</span><div><div class="tt" style="font-weight:600">AYT Fizik Çalışması (2 saat)</div><div class="trun"><span class="tlive num">24:10</span><span class="btn sm">${icon("stop","xs")} Durdur</span></div></div><span></span></div></div>`;
  if(k==="hedef2") return `<div class="tasks turex"><div class="task"><span class="tick">${icon("check","sm")}</span><div><div class="tt" style="font-weight:600">AYT Matematik Çalışması (2 saat)</div><div class="thd"><span>${icon("target","xs")}Türev</span><span>${icon("book","xs")}Apotemi + Bilgi Sarmal</span><span>${icon("users","xs")}Mert Hoca</span></div></div><span></span></div></div>`;
  if(k==="yanlis") return `<div class="turex" style="padding:8px 10px"><div class="dykr on"><span>Basınç</span><span class="mini">−</span><b class="num">2</b><span class="mini">+</span></div><div class="dykr"><span>Paragrafta Anlam</span><span class="mini">−</span><b class="num">0</b><span class="mini">+</span></div></div>`;
  if(k==="gorev") return `<div class="tasks turex"><div class="task done"><span class="tick" aria-pressed="true">${icon("check","sm")}</span><div><div class="tt" style="font-weight:600">Paragraf 20 soru</div></div><span></span></div><div class="task"><span class="tick">${icon("check","sm")}</span><div><div class="tt" style="font-weight:600">TYT Matematik Çalışması (2,5 saat)</div></div><span class="pill">${icon("clock","xs")}2,5 saat</span></div></div>`;
  if(k==="hedef") return `<div class="tasks turex"><div class="task"><span class="tick">${icon("check","sm")}</span><div><div class="tt" style="font-weight:600">AYT Fizik Konu Soru Çalışması (2 saat)</div><div class="thd"><span>${icon("target","xs")}Basit Harmonik Hareket</span><span>${icon("book","xs")}345 + Bilgi Sarmal</span><span>${icon("users","xs")}Özcan Aykın</span></div></div><span></span></div></div>`;
  if(k==="sure") return `<div class="turex turbig"><b class="num">5 sa 30 dk</b><span class="muted small">bugün çalıştın · hedef 7,5 saat</span></div>`;
  if(k==="konu") return `<div class="turex turkonu"><span>Basınç</span><span class="pill">2 tekrar</span><span class="pill ac">SB1 ✓</span><span class="pill ac">SB2 ✓</span></div>`;
  return ""; }
const karakterSor = s => !A() && !window.ZK_ONZ && GR.list.size>0 && !profilVar(s);
function turHTML(s){ const L = turListe(), i = S.tur, a = L[i]; if(!a) return "";
  return `<div class="turov" role="dialog" aria-modal="true" aria-label="Uygulama tanıtımı"><div class="turkart">
    <div class="turust"><span class="turic">${icon(a.ic)}</span><span class="faint small">${i+1} / ${L.length}</span><button class="link small" data-act="turbitir">Atla</button></div>
    <h2>${esc(a.b.replaceAll("{Ad}", ilkAd(s.name)))}</h2><p>${esc(a.t.replaceAll("{Ad}", ilkAd(s.name)))}</p>${a.ornek?turOrnek(a.ornek):""}
    <div class="turnok">${L.map((_,k)=>`<i class="${k===i?"on":""}"></i>`).join("")}</div>
    <div class="acts">${i?`<button class="btn" data-act="tur" data-v="${i-1}">Geri</button>`:""}<button class="btn pri" data-act="${i===L.length-1?"turbitir":"tur"}" data-v="${i+1}">${i===L.length-1?(karakterSor(s)?"Karakterimi oluştur":S.turListe==="yeni"?"Tamam":"Başlayalım"):"İleri"}</button></div></div></div>`; }
function studentShell(){
  const s = st(); if(!s) return ""; if(KAMP()) return kampShell(); if(S.tekrarK !== S.me+"|"+today()) setTimeout(haftaTamamla, 0);
  if(S.tur==null && !s.tanitim && !S.turKapandi){ S.turListe = "tur"; S.tur = 0; }
  else if(S.tur==null && s.tanitim && s.yenilik!==YENILIK_SURUM && !S.turKapandi){ S.turListe = "yeni"; S.tur = 0; }
  if(S.tur!=null){ const ad = turListe()[S.tur]; if(ad && ad.view) S.view = ad.view; }
  const pages = {home:sHome, mesaj:sMesaj, socoz:pSoruCoz, program:()=>pProgram(s,false), analiz:()=>dersSayfa(s,"analiz"), konular:()=>dersSayfa(s,"konular"), daha:sMore, cetele:()=>dersSayfa(s,"cetele"), kronometre:()=>pCalisma(s), grup:()=>pGrup(s), bildirim:sBell, sorular:()=>DFT.acik ? pDfTest(s) : DF.acik ? pDefter(s) : dersSayfa(s,"sorular"), videolar:()=>dersSayfa(s,"videolar"), ders:()=>pDersAna(s), dersd:()=>pDersDetay(s), havuz:cHavuz, kitap:pKitap, hizli:pHizli};
  const nots = studentNotices(s).length;
  if(S.view==="mesaj") return `<div class="shell msgshell">${sMesaj()}</div>`;
  return (window.ZK_ONZ ? `<div class="onzbar"><span>${icon("eye","xs")} Öğrenci gözünden · kaydedilmez</span><button class="btn sm" data-act="onzkapat">Koç paneline dön</button></div>` : "") + `<div class="shell">${(pages[S.view]||sHome)(s)}</div>` + kronSoruHTML(s) + navHTML([["home","home","Ana Sayfa"],["ders","book","Ders"],["program",(s.timer&&s.timer.start)?"timer":"cal",(s.timer&&s.timer.start)?"Çalışıyorsun":"Haftalık Program",true,0,!!(s.timer&&s.timer.start)],["grup","user","Sınıf", false, 0],["daha","more","Daha Fazla", false, 0]]).replace(/(data-v="([a-z]+)")/g, (m, a, v)=> S.tur!=null && turListe()[S.tur]?.nav===v ? a+' data-tur="1"' : a) + (S.tur!=null ? turHTML(s) : "");
}
/* ---------- Ders: Deneme analizi + Konu ilerlemesi (öğrenci alt menüsünde tek bölüm) ---------- */
const DERS_SEK = [["analiz","chart","Deneme analizi"],["konular","book","Konu ilerlemesi"],["cetele","list","Yanlış çetelesi"],["sorular","note","Hata Defteri"],["videolar","play","Video Kütüphanesi"]];
const dersGorunum = v => DERS_SEK.some(x=>x[0]===v);
const DERS_BASLIK = {analiz:"Deneme Analizi", konular:"Konu İlerlemesi", cetele:"Yanlış Çetelesi", sorular:"Hata Defteri", videolar:"Öğrenme Merkezi"};
function dersSayfa(s, v){ let h = v==="videolar" ? (KAMP() ? kmVideolar(s) : pVideoKutuphane(s)) : v==="analiz" ? pAnaliz(s) : v==="konular" ? pKonular(s) : v==="cetele" ? pCetele(s) : pSorular(s, S.me);
  const geri = `<button class="iconbtn" data-act="go" data-v="ders" aria-label="Ders'e dön">${icon("back")}</button>`;
  h = h.replace(/<button class="iconbtn" data-act="go" data-v="(daha|ogren|home)" aria-label="Geri">[\s\S]*?<\/button>/, "");
  h = h.replace(/<h1 class="ttl">[^<]*<\/h1>/, `${geri}<h1 class="ttl">${KAMP() && v==="videolar" ? "Kampın Videoları" : DERS_BASLIK[v]}</h1>`);
  return h; }
/* ---------- Ders ana sayfası (öğrenci): deneme, kaldığın yer, takıldığım sorular, Öğrenme Merkezi, derslerim ---------- */
const dersListesi = (s, tur) => isMaarif(s) ? [] : tur==="TYT" ? CURX().TYT : aytSubjects(s, false);
function pDersAna(s){ const tur = S.ex, L = exams(s, tur), last = L[L.length-1], prev = L[L.length-2];
  const tot = last ? totalOf(last) : null, dl = last && prev ? tot - totalOf(prev) : null, hedef = num((s.hedef||{})[tur.toLowerCase()]);
  const son = vSon(), bek = soruList(S.me).filter(([,q])=>q.durum!=="cozuldu").length, subs = dersListesi(s, tur);
  const head = topbar(`<h1 class="ttl">Ders</h1>`, `<div class="seg dsseg"><button data-act="ex" data-v="TYT" aria-pressed="${tur==="TYT"}">TYT</button><button data-act="ex" data-v="AYT" aria-pressed="${tur==="AYT"}">AYT</button></div>`);
  const deneme = `<button class="card dsden" data-act="go" data-v="analiz">
    ${last ? `<div class="dsdh"><div><small>Son ${tur} denemen · ${esc(last.yayin||"")}</small><div class="dsnet"><b class="num">${fmt(tot)}</b>${dl!=null?`<span class="${dl>=0?"up":"down"}">${dl>0?"↑ ":dl<0?"↓ ":""}${fmt(Math.abs(dl))} net</span>`:""}</div></div></div>
      <div class="dsgr">${netChart(s, tur)}</div>`
    : `<div class="dsdh"><div><small>${tur} denemeleri</small><div class="dsnet"><b style="font-size:18px">Henüz deneme yok</b></div></div></div><p class="muted small" style="margin:6px 0 0">İlk denemeni karnenin fotoğrafıyla ekle; grafik burada oluşur.</p>`}
    <span class="dsalt"><span class="muted">${last ? (hedef!=null && tot!=null ? `Hedefine <b>${fmt(Math.max(0, hedef-tot))}</b> net kaldı` : `${L.length} deneme`) : "Karneden ya da elle ekle"}</span><span class="dsgit">Deneme analizi ${icon("chev","xs")}</span></span></button>`;
  const ikili = `<div class="dsikili">
    ${son && son.v ? `<button class="card dsk" data-vk="son"><span class="dski koyu">${icon("play","sm")}</span><span><b>${esc(son.baslik||son.v[1])}</b><small>Kaldığın yer${son.v && vIz()[son.v[0]] && vIz()[son.v[0]][1] ? ` · ${Math.max(1, Math.round((vIz()[son.v[0]][1]-vIz()[son.v[0]][0])/60))} dk kaldı` : ""}</small></span></button>`
      : `<button class="card dsk" data-act="go" data-v="videolar"><span class="dski koyu">${icon("play","sm")}</span><span><b>Videoya başla</b><small>Konu anlatımları</small></span></button>`}
    <button class="card dsk" data-act="sheet" data-v="soruekle"><span class="dski sari">${icon("camera","sm")}</span><span><b>Soru ekle</b><small>Hata Defteri'ne kaydet</small></span></button></div>`;
  const om = `<button class="dsom" data-act="go" data-v="videolar"><span class="dsomi">${icon("grad","sm")}</span><span><b>${KAMP() ? "Kampın videoları" : "Öğrenme Merkezi"}</b><small>${KAMP() ? "Programındaki videolar · ders ders, hoca hoca" : "Konu anlatımları · TYT, AYT, Maarif"}</small></span>${icon("chev","xs")}</button>`;
  const dersler = subs.length ? `<div class="card dsl"><div class="dslh"><b>Derslerim</b><span class="faint small">%${Math.round(examPct(s, tur)*100)} tamam</span></div>${subs.map(sub=>{ const p = subjPct(s, sub);
      return `<button class="dsr" data-act="dersac" data-v="${esc(sub.k)}"><span class="dsra">${esc(sub.n)}</span><span class="dsrb"><i style="width:${p*100}%"></i></span><span class="num faint small">%${Math.round(p*100)}</span>${icon("chev","xs")}</button>`; }).join("")}</div>`
    : `<button class="card dsl dsr" data-act="go" data-v="konular"><span class="dsra">Konu ilerlemesi</span>${icon("chev","xs")}</button>`;
  /* ZEK AI butonu: deneme grafiğinin hemen altında, tek başına tüm satırı kaplar (koç ZEK AI'ı öğrencilere açınca görünür) */
  const zkBtn = aiAcik(S.me) && zkGoster() ? `<button class="zkders" data-act="go" data-v="socoz"><img src="/zekai-cozuyor.webp" alt="" width="84" height="84"><span><b>ZEK AI <i>(Türkiye 1.si)</i></b><em>SORU ÇÖZÜM ASİSTANI</em></span>${icon("chev")}</button>` : "";
  const hvBtn = `<button class="zkders hvbtn" data-act="go" data-v="havuz"><img src="/soru-havuzu.webp" alt="" width="84" height="84"><span><b>SORU HAVUZU</b><em>TYT · AYT · KONU KONU ÇÖZ</em></span>${icon("chev")}</button>`;
  const htBtn = `<button class="zkders htbtn" data-act="go" data-v="hizli"><img src="/hizli-tekrar.svg" alt="" width="84" height="84"><span><b>HIZLI TEKRAR</b><em>SAYISAL VE SÖZEL · TYT · AYT GEOMETRİ</em></span>${icon("chev")}</button>`;
  const dfN = dfBugun().length, dfBtn = `<button class="zkders dfbtn" data-act="go" data-v="sorular"><img src="/hata-defteri.svg" alt="" width="84" height="84"><span><b>HATA DEFTERİ</b><em>${dfN ? `BUGÜN ${dfN} TEKRAR` : bek ? `${bek} SORU DEFTERİNDE` : "YANLIŞLARINI BİRİKTİR, YENİDEN ÇÖZ"}</em></span>${dfN ? `<i class="dfrz num">${dfN}</i>` : ""}${icon("chev")}</button>`;
  return `${head}<div class="page dsana">${deneme}<div class="dsust">${zkBtn}${dfBtn}${hvBtn}${htBtn}</div>${kitapKart()}${ikili}${KAMP()?"":om+dersler}
    ${KAMP()?"":`<div class="dslink"><button class="link small" data-act="go" data-v="cetele">${icon("list","xs")} Yanlış çetelesi</button><button class="link small" data-act="go" data-v="konular">${icon("book","xs")} Tüm konular</button></div>`}</div>`; }
/* Ders sayfası: konular, durum noktası, ▶ video; konuya dokununca alt pencere */
function dersBul(s, k){ return [...CURX().TYT, ...CURX().AYT].find(x=>x.k===k) || null; }
const konuDurum = t => topicScore(t) >= 1 ? "bitti" : ((t.r||0) || t.s1 || t.s2) ? "devam" : "yok";
function konuAlt(s, sub, t){ const sb = (s.sbAd||{})[sub.k]||[], P = [];
  if(t.r) P.push(`${t.r} tekrar`); if(t.s1) P.push(`${sb[0]||"SB1"} ✓`); if(t.s2) P.push(`${sb[1]||"SB2"} ✓`);
  const y = t.y ? `<span class="dsyn">${t.y} yanlış</span>` : "";
  return (P.length ? esc(P.join(" · ")) : "Başlanmadı") + (y ? " · " + y : ""); }
function pDersDetay(s){ const sub = dersBul(s, S.dsk); if(!sub){ S.view = "ders"; return pDersAna(s); }
  const tur = CURX().TYT.includes(sub) ? "TYT" : "AYT", d = vdersOf(sub), hk = d ? vHocaAdi(s, d) : "";
  const T = sub.t.map(n=>{ const k = tkey(sub.k, n), t = s.topics[k]||{}; return {n, k, t, du: konuDurum(t)}; });
  const bitti = T.filter(x=>x.du==="bitti").length, eksik = T.filter(x=>x.du!=="bitti" || (x.t.y||0)>0), F = S.dsf==="eksik" ? eksik : T;
  const head = topbar(`<button class="iconbtn" data-act="go" data-v="ders" aria-label="Ders'e dön">${icon("back")}</button><div class="dstt"><h1 class="ttl">${tur} ${esc(sub.n)}</h1><span class="faint small">${bitti} / ${T.length} konu bitti${hk?` · Videolar: ${esc(hk)}`:""}</span></div>`);
  return `${head}<div class="page">
    <div class="seg"><button data-act="dsf" data-v="tum" aria-pressed="${S.dsf!=="eksik"}">Tüm konular · ${T.length}</button><button data-act="dsf" data-v="eksik" aria-pressed="${S.dsf==="eksik"}">Eksiklerim · ${eksik.length}</button></div>
    <div class="card dskl">${F.map(x=>`<div class="dsko"><button class="dskb" data-act="konud" data-k="${esc(x.k)}"><i class="dsn ${x.du}" aria-hidden="true"></i><span><b>${esc(x.n)}</b><small>${konuAlt(s, sub, x.t)}</small></span></button>${vKonuBtn(x.k, sub)}</div>`).join("") || `<p class="muted small" style="padding:14px">Eksik konun yok, harika! 🎯</p>`}</div>
  </div>`; }
function konuDetaySheet(k){ const s = st(), sk = k.split("|")[0], sub = dersBul(s, sk), ad = k.split("|").slice(1).join("|"), t = s.topics[k]||{}, sb = (s.sbAd||{})[sk]||[];
  const tur = sub && CURX().TYT.includes(sub) ? "TYT" : "AYT", d = sub && vdersOf(sub), hk = d ? vHocaAdi(s, d) : "";
  sheet(`<div class="kdust"><div><small class="faint">${tur} ${esc(sub ? sub.n : "")}</small><h3 style="margin:2px 0 0">${esc(ad)}</h3></div><button type="button" class="iconbtn" data-close aria-label="Kapat">${icon("x")}</button></div>
    ${d && d.id!=="din" ? `<button type="button" class="kdvid" data-vk="konu" data-k="${esc(k)}"><span class="dski koyu">${icon("play","sm")}</span><span><b>Konu anlatımı</b><small>${hk?esc(hk):"Videoyu izle"}</small></span><span class="btn sm pri">İzle</span></button>` : ""}
    <div class="kdkut">
      <div class="kdsat"><span>Tekrar</span><span class="stepper"><button type="button" data-act="kdsay" data-f="r" data-k="${esc(k)}" data-d="-1" aria-label="Azalt">−</button><span class="num" id="kd-r">${t.r||0}</span><button type="button" data-act="kdsay" data-f="r" data-k="${esc(k)}" data-d="1" aria-label="Artır">+</button></span></div>
      <div class="kdsat"><span>Soru bankası</span><span class="kdsb"><button type="button" class="tog" data-act="kdsb" data-f="s1" data-k="${esc(k)}" aria-pressed="${!!t.s1}">${esc(sb[0]||"SB1")}</button><button type="button" class="tog" data-act="kdsb" data-f="s2" data-k="${esc(k)}" aria-pressed="${!!t.s2}">${esc(sb[1]||"SB2")}</button></span></div>
      <div class="kdsat"><span>Yanlış</span><span class="stepper yan"><button type="button" data-act="kdsay" data-f="y" data-k="${esc(k)}" data-d="-1" aria-label="Azalt">−</button><span class="num" id="kd-y">${t.y||0}</span><button type="button" data-act="kdsay" data-f="y" data-k="${esc(k)}" data-d="1" aria-label="Artır">+</button></span></div>
    </div>
    <div class="kdalt"><button type="button" class="btn" data-act="go" data-v="sorular">Hata Defteri</button>${d && d.id!=="din" ? `<button type="button" class="btn" data-vk="ders" data-d="${d.id}">Başka hocadan izle</button>` : ""}</div>`); }
/* ---------- Deneme takvimi (Ayarlar'dan düzenlenir) + öğrencinin yazılıları ---------- */
const DEF_TAKVIM = [{"bas":"2026-09-18","bit":"2026-09-19","yayin":"ÖZDEBİR","ad":"TYT İlk Prova"},{"bas":"2026-10-02","bit":"2026-10-05","yayin":"4K Yayınları","ad":"TYT Türkiye Geneli 1"},{"bas":"2026-10-16","bit":"2026-10-19","yayin":"ÖZDEBİR","ad":"YKS Türkiye Geneli 1"},{"bas":"2026-10-23","bit":"2026-10-26","yayin":"3D Yayınları","ad":"TYT Türkiye Geneli 1"},{"bas":"2026-11-09","bit":"2026-11-15","yayin":"MEBİ","ad":"YKS Denemesi 3"},{"bas":"2026-12-04","bit":"2026-12-07","yayin":"ÖZDEBİR","ad":"YKS Türkiye Geneli 2"},{"bas":"2026-12-10","bit":"2026-12-13","yayin":"Supara","ad":"TYT-AYT Türkiye Geneli 1"},{"bas":"2026-12-11","bit":"2026-12-14","yayin":"4K Yayınları","ad":"TYT Türkiye Geneli 2"},{"bas":"2026-12-14","bit":"2026-12-20","yayin":"MEBİ","ad":"YKS Denemesi 4"},{"bas":"2026-12-25","bit":"2026-12-28","yayin":"3D Yayınları","ad":"TYT Türkiye Geneli 2"},{"bas":"2027-01-08","bit":"2027-01-11","yayin":"ÖZDEBİR","ad":"YKS Türkiye Geneli 3"},{"bas":"2027-01-08","bit":"2027-01-11","yayin":"4K Yayınları","ad":"Maarif TYT"},{"bas":"2027-01-11","bit":"2027-01-17","yayin":"MEBİ","ad":"YKS Denemesi 5"},{"bas":"2027-02-15","bit":"2027-02-21","yayin":"MEBİ","ad":"YKS Denemesi 6"},{"bas":"2027-02-19","bit":"2027-02-22","yayin":"Hız ve Renk","ad":"TYT-AYT Türkiye Geneli 1"},{"bas":"2027-02-26","bit":"2027-03-01","yayin":"ÖZDEBİR","ad":"YKS Türkiye Geneli 4"},{"bas":"2027-03-15","bit":"2027-03-21","yayin":"MEBİ","ad":"YKS Denemesi 7"},{"bas":"2027-03-26","bit":"2027-03-29","yayin":"3D Yayınları","ad":"TYT-AYT Türkiye Geneli 3"},{"bas":"2027-04-02","bit":"2027-04-05","yayin":"ÖZDEBİR","ad":"YKS Türkiye Geneli 5"},{"bas":"2027-04-09","bit":"2027-04-12","yayin":"4K Yayınları","ad":"TYT-AYT Türkiye Geneli 3"},{"bas":"2027-04-12","bit":"2027-04-18","yayin":"MEBİ","ad":"YKS Denemesi 8"},{"bas":"2027-04-16","bit":"2027-04-19","yayin":"Hız ve Renk","ad":"TYT-AYT Türkiye Geneli 2"},{"bas":"2027-05-07","bit":"2027-05-10","yayin":"ÖZDEBİR","ad":"YKS Türkiye Geneli 6"},{"bas":"2027-05-10","bit":"2027-05-16","yayin":"MEBİ","ad":"YKS Denemesi 9"},{"bas":"2027-05-17","bit":"2027-05-23","yayin":"MEBİ","ad":"YKS Denemesi 10"},{"bas":"2027-05-28","bit":"2027-05-31","yayin":"3D Yayınları","ad":"TYT-AYT Türkiye Geneli 4"},{"bas":"2027-05-31","bit":"2027-06-06","yayin":"MEBİ","ad":"YKS Denemesi 11"},{"bas":"2027-06-04","bit":"2027-06-07","yayin":"ÖZDEBİR","ad":"YKS Türkiye Geneli 7"},{"bas":"2027-06-07","bit":"2027-06-10","yayin":"4K Yayınları","ad":"TYT-AYT Türkiye Geneli 4"},{"bas":"2027-06-07","bit":"2027-06-13","yayin":"MEBİ","ad":"YKS Denemesi 12"},{"bas":"2027-06-08","bit":"2027-06-11","yayin":"Supara","ad":"TYT-AYT Türkiye Geneli 2"}];
const takvim = () => (Array.isArray(S.settings.takvim) ? S.settings.takvim : DEF_TAKVIM).filter(x=>x && x.bas).slice().sort((a,b)=>a.bas.localeCompare(b.bas));
function yaklasan(s, gun){ const t = today(), son = addDays(t, gun); const L = takvim().filter(x=>(x.bit||x.bas) >= t && x.bas <= son).map(x=>({...x, tip:"deneme"}));
  Object.values(s.plan||{}).forEach(p=>(p.yazilar||[]).forEach(y=>{ if(y.tarih && y.tarih >= t && y.tarih <= son) L.push({bas:y.tarih, bit:y.tarih, yayin:"Yazılı", ad:y.ders, tip:"yazili"}); }));
  return L.sort((a,b)=>a.bas.localeCompare(b.bas)); }
const tarihAralik = x => x.bit && x.bit!==x.bas ? `${shortDate(x.bas)} – ${shortDate(x.bit)}` : shortDate(x.bas);
function takvimSatir(x){ const t = today(), aktif = x.bas <= t && (x.bit||x.bas) >= t, kalan = gunFark(x.bas, t);
  return `<div class="tkr ${x.tip==="yazili"?"yz":""} ${aktif?"akt":""}"><span class="tkd"><b class="num">${new Date(x.bas+"T12:00:00").getDate()}</b><small>${AYK[new Date(x.bas+"T12:00:00").getMonth()]}</small></span>
    <div style="min-width:0;flex:1"><b>${x.tip==="yazili"?"📝 "+esc(x.ad)+" yazılısı":esc(x.yayin)+" · "+esc(x.ad)}</b><div class="small muted">${tarihAralik(x)}${aktif?` · <b style="color:var(--ac)">bu günlerde</b>`:kalan>0?` · ${kalan} gün kaldı`:""}</div></div></div>`; }
function takvimKart(s, gun, baslik){ const L = yaklasan(s, gun); if(!L.length) return "";
  return `<div class="card"><div class="sech"><h3>${baslik||"Yaklaşan denemeler"}</h3><button class="link" data-act="sheet" data-v="takvim">Tüm takvim</button></div><div class="tkl">${L.slice(0,4).map(takvimSatir).join("")}</div></div>`; }
function sHome(s){
  if(GR.list.size && !profilVar(s) && !S.profilSoruldu && S.tur==null && !S.view_ilk){ S.profilSoruldu = true; setTimeout(()=>{ if(!$("#layer .ov") && S.view==="home") { openSheet("takma"); } }, 600); }
  const t = today(), tl = dayTasks(s,t), done = tl.filter(x=>x.done).length;
  const w = weekStats(s, curStart(s), true);
  const lt = exams(s,"TYT").pop();
  const h = new Date().getHours();
  const nots = studentNotices(s);
  const msg = !tl.length ? "Bugün için görev yok, kronometreyle çalışmanı kaydedebilirsin." : done===tl.length ? "Bugünün tüm görevleri tamam. Harikasın!" : done ? `${done} görevi tamamladın, devam!` : "Hadi ilk görevle başlayalım.";
  const ev = eveningMsg(s), mm = ev ? null : morningMsg(s, S.me);
  const PD = pDays(s, curStart(s)), tyt = exams(s,"TYT").slice(-5), tmx = Math.max(60, ...tyt.map(tytTotal));
  return `<header class="hhead"><div class="hhin">
      <div class="hrow"><span class="hav">${esc(initials(s.name))}</span><div class="hname"><span>Merhaba <b>${esc(firstName(s.name))}</b></span><small>${longToday()}</small></div><span class="spacer"></span>
        <span class="hchip" title="Çalışma serisi">${icon("flame","xs")}<b class="num">${streak(s)}</b></span>${temaBtn()}${msgBtn()}${bellBtn(nots.length)}</div>
      <div class="wstrip">${PD.map(d=>{ const l = dayTasks(s,d), dn = l.filter(x=>x.done).length;
        return `<button class="dbtn ${d===t?"today":""}" data-act="hgun" data-v="${d}" style="--p:${l.length?Math.round(dn/l.length*100):0}">${GUNK[dIdx(d)]}<b class="num">${dNum(d)}</b>${l.length?`<i class="${dn===l.length?"":"p"}"></i>`:""}</button>`; }).join("")}</div>
    </div></header>
  <div class="page">${bugunSorularKart()}${odulHomeKart()}
    ${GR.list.size && !profilVar(s) ? `<button class="card ghome" data-act="sheet" data-v="takma"><span class="ghomek">${karakterSVG(CINS_ORNEK.e, true)}</span><div><b>Sınıfın seni bekliyor</b><small>Karakterini ve takma adını oluştur, arkadaşlarınla birlikte çalış.</small></div>${icon("chev","sm")}</button>` : ""}
    ${pushCard()}
    ${yaziliKart(s, curStart(s), false)}
    ${ev?`<div class="card evening"><div class="sech"><h3>${icon("moon","sm")} Koçundan akşam hatırlatması</h3></div><p style="margin:8px 0 12px;font-weight:600">${esc(ev.text)}</p><div class="pills">${ev.missTasks?`<button class="btn sm pri" data-act="go" data-v="program">${icon("check","xs")} Görevleri işaretle</button>`:""}${ev.missTime?`<button class="btn sm ${ev.missTasks?"":"pri"}" data-act="go" data-v="kronometre">${icon("timer","xs")} Süremi gir</button>`:""}</div></div>`:""}
    ${mm?`<div class="card morning"><div class="sech"><h3>${icon("sun","sm")} Günün mesajı</h3><span class="faint small">Koçundan</span></div><p style="margin:8px 0 0;font-weight:600;font-size:16px;line-height:1.5">${esc(mm)}</p></div>`:""}
    ${aiAcik(S.me) && !zkGoster() ? `<button class="szhome" data-act="go" data-v="socoz">${zkGoster() ? `<span class="szhi zkav"><img src="/zekai.webp" alt="ZEK AI" width="48" height="48"></span>` : `<span class="szhi">${icon("search")}</span>`}<span><b>${zkGoster() ? "ZEK AI · Soru Çözüm" : "Soru Çözüm"}</b><small>Takıldığın soruyu fotoğrafla, adım adım birlikte çözelim</small></span>${s.aiBonus && s.aiBonus.at > (s.aiBonusGoruldu||"") ? `<span class="szyeni">🎉 Bonus</span>` : icon("chev","sm")}</button>` : ""}
    <div class="duo">
      <div class="dcard2"><button class="dch" data-act="go" data-v="program"><b>Bugünkü Program</b>${icon("chev","sm")}</button><p>${msg}</p>
        <div class="dil">${ring(tl.length?done/tl.length:0, `${done}/${tl.length}`)}</div>
        <button class="btn pri full" data-act="go" data-v="program">${done && done===tl.length ? "Programa bak" : "Göreve başla"}</button></div>
      <div class="dcard2"><button class="dch" data-act="go" data-v="analiz"><b>Denemelerim</b>${icon("chev","sm")}</button><p>${lt?`Son TYT <b class="num">${fmt(tytTotal(lt))}</b> net`:"İlk denemeni ekle, gelişimini birlikte izleyelim."}</p>
        <div class="dil"><div class="mbars">${tyt.length ? tyt.map((d,i)=>`<i style="height:${Math.max(12,tytTotal(d)/tmx*100)}%" class="${i===tyt.length-1?"son":""}"><em class="num">${fmt(tytTotal(d))}</em></i>`).join("") : `<span class="mbos">${icon("chart")}</span>`}</div></div>
        <div class="krnikili"><label class="btn pri">${icon("camera","sm")} Karneden ekle<input type="file" class="krn-in" accept="image/*,application/pdf" multiple hidden></label><button class="btn" data-act="sheet" data-v="deneme">${icon("plus","sm")} Elle ekle</button></div></div>
    </div>
    <div class="sec">Araçlar</div>
    <div class="arac">
      <button data-act="go" data-v="kronometre"><span>${icon("timer")}</span>Kronometre</button>
      <button data-act="go" data-v="sorular"><span>${icon("search")}</span>Hata Defteri</button>
      <button data-act="go" data-v="cetele"><span>${icon("list")}</span>Çetele</button>
      <button data-act="go" data-v="konular"><span>${icon("book")}</span>Konular</button>
    </div>
    <div class="card" id="gorevler"><div class="sech"><h3>Bugünün Görevleri</h3><button class="link" data-act="go" data-v="program">Tümünü gör</button></div>
      <div class="tasks" style="margin-top:6px">${tl.length? tl.map(x=>taskRow(x,t,{canTick:true, s})).join("") : `<div class="empty">Koçun bugüne görev eklemedi.</div>`}</div></div>
    <div class="tiles">
      ${tile("t-g","clock",fmtMin(minutes(s,t)),dayTarget(s,t)?`Bugün çalışma · hedef ${fmtH(dayTarget(s,t))}`:"Bugün çalışma","liveMin",`data-act="git" data-v="kronometre" data-hedef="calisma"`)}
      ${tile("t-a","check",`${done}/${tl.length}`,"Görev tamamlandı","",`data-act="kaydir" data-hedef="gorevler"`)}
      ${tile("t-w","target",w.pct==null?"—":"%"+Math.round(w.pct*100),"Haftalık program uyumu","",`data-act="git" data-v="program" data-mod="hafta"`)}
      ${tile("t-r","clock",fmtMin(w.min),"Bu hafta toplam çalışma")}
    </div>
    ${goalsCard(s, curStart(s), {compact:true})}
    ${takvimKart(s, 45)}
    ${s.koctanNot&&s.koctanNot.text?`<div class="card note"><span class="av">${icon("grad","sm")}</span><div style="min-width:0"><div class="sech"><b>Koçundan not</b><span class="faint small">${s.koctanNot.date?shortDate(s.koctanNot.date.slice(0,10)):""}</span></div><p style="margin:4px 0 0;white-space:pre-wrap">${esc(s.koctanNot.text)}</p></div></div>`:""}
    ${karneHomeKart(s)}
  </div>`;
}
function sBell(s){
  const n = studentNotices(s);
  if(s.koctanNot && s.koctanNot.date && s.koctanNot.date > (s.notSeen||"")){ s.notSeen = s.koctanNot.date; save(); }
  return `${topbar(`<h1 class="ttl">Bildirimler</h1>`, "", `<button class="iconbtn" data-act="go" data-v="home" aria-label="Geri">${icon("back")}</button>`)}
  <div class="page"><div class="card">${n.length? n.map(([ic,t,d])=>`<div class="row"><span class="ri">${icon(ic,"sm")}</span><div style="min-width:0"><div class="rt">${esc(t)}</div><div class="rs">${esc(d)}</div></div></div>`).join("") : `<div class="empty">Şimdilik yeni bir şey yok.</div>`}</div>
  <p class="faint small" style="text-align:center">Bildirimleri açtıysan hatırlatmalar telefonuna da gelir.</p></div>`;
}
/* ---------- Hata Defteri (koçluk ve kamp öğrencisi, 22 Aralık 2026): test kitabı görünümü ----------
   Kapak + içindekiler (ders ders soru numaraları) → numaraya dokununca soru sayfası → "Çözümü gör" → sonuç. Fark yalnız tekrar günlerinde: KO_TEKRAR / KM_TEKRAR. */
const DF = { acik:false, ids:[], i:0, coz:false, sec:"", tur:"", foto:{}, cz:{} };
const DF_RENK = { mat:"#2563EB", geo:"#7C3AED", fiz:"#0891B2", kim:"#D97706", bio:"#16A34A", tr:"#DB2777", ede:"#BE185D", tar:"#B45309", cog:"#0D9488", fel:"#6D28D9", din:"#4D7C0F" };
const dfRenk = ders => DF_RENK[dersKodu(ders||"")] || "#475569";
const dfZorYazi = z => (KAMP() ? { zor:"1 gün, 7 gün ve 14 gün sonra", orta:"3 gün ve 14 gün sonra", kolay:"14 gün sonra" } : { zor:"1 gün, 14 gün, 30 gün ve 60 gün sonra", orta:"4 gün, 24 gün ve 60 gün sonra", kolay:"30 gün ve 60 gün sonra" })[z];
const dfListe = () => soruList(S.me);
const dfBugun = () => dfListe().filter(([,q]) => tekrarGunu(q)).sort((a,b) => String(a[1].tekrarTarih).localeCompare(String(b[1].tekrarTarih)));
function dfAc(ids, i, tur){ DFT.acik = false; ids = (ids||[]).filter(x => S.sorular.has(x)); if(!ids.length) return; Object.assign(DF, {acik:true, ids, i:Math.max(0, Math.min(i||0, ids.length-1)), coz:false, sec:"", tur:tur||""}); S.view = "sorular"; closeSheet(); dfYukle(); render(); window.scrollTo(0,0); }
function dfGit(i){ if(i < 0 || i >= DF.ids.length) return; DF.i = i; DF.coz = false; DF.sec = ""; dfYukle(); render(); window.scrollTo(0,0); }
function dfKapat(){ DF.acik = false; DF.coz = false; DF.sec = ""; render(); window.scrollTo(0,0); }
/* Büyük fotoğraf ve kayıtlı çözüm sayfa açılınca yüklenir */
function dfYukle(){ const id = DF.ids[DF.i], q = S.sorular.get(id); if(!q) return; const ciz = () => { if(DF.acik && DF.ids[DF.i]===id && S.view==="sorular") render(true); };
  if(q.fotosuz) DF.foto[id] = {yok:true}; else if(!DF.foto[id]){ DF.foto[id] = {}; getDoc(doc(fdb,"soruFoto",id)).then(r => { DF.foto[id] = r.exists() ? {src:r.data().data} : {yok:true}; ciz(); }).catch(() => { delete DF.foto[id]; }); }
  if(q.zekId && !DF.cz[q.zekId]){ DF.cz[q.zekId] = {yuk:true}; getDoc(doc(fdb,"aiCozumler",q.zekId)).then(r => { DF.cz[q.zekId] = r.exists() ? {d:r.data().cozum || {}} : {yok:true}; ciz(); }).catch(() => { delete DF.cz[q.zekId]; ciz(); }); } }
function dfKapak(s){ setTimeout(dfRehberIlk, 350); const L = dfListe(), bug = dfBugun(), ogr = L.filter(([,q]) => q.durum==="cozuldu").length, f = S.sqf==="cozuldu" ? "cozuldu" : "bekliyor";
  const G = L.filter(([,q]) => f==="cozuldu" ? q.durum==="cozuldu" : q.durum!=="cozuldu"), D = {}; [...G].reverse().forEach(x => { const d = x[1].ders || "Diğer"; (D[d] = D[d] || []).push(x); });
  const dersler = Object.keys(D).sort((a,b) => D[b].length - D[a].length || a.localeCompare(b,"tr"));
  const head = topbar(`<h1 class="ttl">Hata Defteri</h1>`, `<button class="iconbtn" data-act="sheet" data-v="soruekle" aria-label="Soru ekle">${icon("plus")}</button>`);
  return `${head}<div class="page dfp">
    <div class="dfkapak"><span class="dfspiral" aria-hidden="true">${"<i></i>".repeat(7)}</span><div class="dfkic"><small>${esc(ilkAd(s.name))}</small><b>Hata Defterim</b>
      <div class="dfsay"><span><b class="num">${L.length-ogr}</b>bekleyen</span><span><b class="num">${bug.length}</b>bugün</span><span><b class="num">${ogr}</b>öğrenildi</span></div>
      ${bug.length ? `<button class="dfbas" data-act="dfbugun">Bugünün ${bug.length} sorusunu çöz ${icon("chev","xs")}</button>` : `<p>${L.length ? "Bugün tekrar günü gelen soru yok." : "Takıldığın ilk soruyu ekle, defterin dolmaya başlasın."}</p>`}</div></div>
    <div class="dfekle"><button class="card" data-act="sheet" data-v="soruekle"><span>${icon("camera","sm")}</span><b>Soru ekle</b><small>Fotoğrafla ya da yazarak</small></button>
      ${aiAcik(S.me) ? `<button class="card" data-act="go" data-v="socoz"><span class="zk"><img src="/zekai.webp" alt="" width="34" height="34"></span><b>${zkAd()}'dan ekle</b><small>Çözdürdüğün sorulardan seç</small></button>` : ""}</div>
    <button class="link small dfnas" data-act="dfrehber" data-v="0">Hata Defteri nasıl çalışır?</button>
    ${(T => T ? `<button class="card dftk1" data-act="dftac"><span>📝</span><div><b>${T.son ? "Test sonucun duruyor" : "Yarım kalan testin var"}</b><small>${T.ids.length} soru · kaldığın yerden devam et</small></div>${icon("chev")}</button>` : L.length > 1 ? `<button class="card dftk1" data-act="dftkur"><span>📝</span><div><b>Test yap</b><small>Hata defterindeki sorulardan sana özel test</small></div>${icon("chev")}</button>` : "")(dftOku())}
    ${L.length ? `<div class="seg dfseg"><button data-act="sqf" data-v="bekliyor" aria-pressed="${f==="bekliyor"}">Bekleyen ${L.length-ogr}</button><button data-act="sqf" data-v="cozuldu" aria-pressed="${f==="cozuldu"}">Öğrenilen ${ogr}</button></div>
    <div class="card dfic"><h3>İçindekiler</h3>${f==="bekliyor" && bug.length ? `<small class="dfbn">Turuncu numaraların tekrar günü geldi.</small>` : ""}${dersler.length ? dersler.map(d => { return `<section style="--c:${dfRenk(d)}"><div class="dfdh"><b>${esc(d)}</b><i></i><span class="num">${D[d].length} soru</span></div><div class="dfno">${D[d].map(([id,q],n) => `<button class="num ${tekrarGunu(q)?"bug":q.durum==="cozuldu"?"ok":""}" data-act="dfac" data-ders="${esc(d)}" data-id="${id}" aria-label="${esc(d)} ${n+1}. soru${q.konu?`, ${esc(q.konu)}`:""}${tekrarGunu(q)?", bugün tekrar":""}">${n+1}</button>`).join("")}</div></section>`; }).join("") : `<div class="empty">${f==="cozuldu" ? "Henüz öğrenilen soru yok." : "Bekleyen soru kalmadı 🎉"}</div>`}</div>` : ""}
  </div>`; }
/* "Nasıl çalışır?" rehberi (koç, 22 Aralık 2026): defter ilk açıldığında bir kez kendiliğinden, sonra kapaktaki düğmeden */
let dfRehberGoruldu = false;
function dfRehberIlk(){ if(dfRehberGoruldu || A() || window.ZK_ONZ || S.tur!=null) return; try{ if(localStorage.getItem("zk-df-rehber")===S.me){ dfRehberGoruldu = true; return; } }catch(e){}
  if(($("#layer")||{}).innerHTML || S.view!=="sorular" || DF.acik || DFT.acik) return; dfRehber(0); }
function dfRehber(i){ dfRehberGoruldu = true; try{ localStorage.setItem("zk-df-rehber", S.me); }catch(e){}
  const T = KAMP() ? KM_TEKRAR : KO_TEKRAR, son = Math.max(...Object.values(T).flat());
  const yol = z => `<div class="dfry"><b>${KM_ZOR_AD[z]}</b><span class="dfrc">${T[z].map(g => `<i style="left:${6 + g/son*88}%">${g}</i>`).join("")}</span></div>`;
  const P = [
    ["Soruyu deftere ekle", `<p>Yanlış yaptığın ya da çözemediğin soruyu iki yoldan ekleyebilirsin:</p><ul><li><b>Kendin ekle:</b> dersini seç; sorunun fotoğrafını çek ya da kitabını, sayfasını ve soru numarasını yaz.</li><li><b>${zkAd()}'dan:</b> soruyu çözdür, çözümün altında zorluğunu seç. Soru, çözümüyle birlikte deftere gelir.</li></ul>`],
    ["Zorluğu sen seçersin, günler ona göre gelir", `<p>Eklediğin günden kaç gün sonra tekrar soracağım:</p><div class="dfryol">${["zor","orta","kolay"].map(yol).join("")}</div><p class="faint small">Kendi başına hiç çözemediysen Zor, yarım kaldıysan Orta, dikkat hatasıysa Kolay seç.</p>`],
    ["Günü gelince önce kendin çöz", `<p>Tekrar günü gelen soru içindekilerde <span class="dfrt num">3</span> turuncu görünür. Soruyu aç, kâğıtta çöz, sonra “Çözümü gör”e dokun.</p>${KAMP() ? `<p>Durak günlerinde bloğun bütün soruları bir kez daha gelir.</p>` : ""}`],
    ["Kalemle çöz, test yap", `<p><b>Kalemle çöz</b> düğmesi soruyu beyaz bir kâğıda açar. Parmağınla ya da tablet kalemiyle altına yazarak çözersin; tekrar günü geldiğinde kâğıt yine boş gelir.</p><p><b>Test yap</b> düğmesi defterindeki sorulardan sana özel test hazırlar. Şıkları işaretler, bitince sonucunu görürsün.</p>`],
    ["Dürüst işaretle", `<div class="dfrs"><div class="ok"><b>Çözebildim</b><span>Soru bir sonraki tekrar gününe geçer. Son tekrarı da çözersen “Öğrenilen” olur.</span></div><div class="yan"><b>Yine yapamadım</b><span>Soru başa döner, tekrar günleri bugünden yeniden başlar.</span></div></div><p class="faint small">Çözüme bakıp “anladım” demek çözmek değildir. Kendin çözdüysen “Çözebildim” de.</p>`] ];
  const n = P.length, [b, h] = P[i = Math.max(0, Math.min(n-1, i))];
  sheet(`<div class="dfr"><small class="faint">Hata Defteri nasıl çalışır? · ${i+1}/${n}</small><h3>${b}</h3>${h}<div class="acts">${i ? `<button type="button" class="btn" data-act="dfrehber" data-v="${i-1}">Geri</button>` : `<button type="button" class="btn" data-close>Kapat</button>`}${i < n-1 ? `<button type="button" class="btn pri" data-act="dfrehber" data-v="${i+1}">İleri</button>` : `<button type="button" class="btn pri" data-close>Anladım</button>`}</div></div>`); }
function dfZorSec(id, q){ return `<div class="dfzor"><b class="small">${q.zorluk ? "Zorluğunu değiştir" : "Bu soru senin için ne kadar zor?"}</b><div class="kmzor">${["zor","orta","kolay"].map(z => `<button class="btn sm ${q.zorluk===z?"pri":""}" data-act="dfzor" data-id="${id}" data-v="${z}">${KM_ZOR_AD[z]}</button>`).join("")}</div><small class="faint">${["zor","orta","kolay"].map(z => `<span><b>${KM_ZOR_AD[z]}:</b> ${dfZorYazi(z)}</span>`).join("")}</small></div>`; }
function dfCozum(id, q){ const c = q.zekId ? DF.cz[q.zekId] : null, d = c && c.d;
  if(q.zekId && (!c || c.yuk)) return `<p class="muted small">Çözüm yükleniyor…</p>`;
  if(!d) return `<div class="dfbos"><b>Bu sorunun kayıtlı çözümü yok</b><p class="muted small">${q.fotosuz ? "Kitabının cevap anahtarından kontrol et." : `Kitabının çözümüne bak ya da ${zkAd()}'a çözdür; çözüm bu sayfaya kaydedilir.`}</p>${aiAcik(S.me) && DF.foto[id] && DF.foto[id].src ? `<button class="btn" data-act="dfzek" data-id="${id}">${zkAd()}'a çözdür</button>` : ""}</div>`;
  const cv = d.cevap || {}, dg = String(cv.sik||"").trim().toUpperCase().charAt(0);
  return `${dg ? `<div class="szans"><span class="szbig">${esc(dg)}</span><div><small>Cevap</small><b>${esc(cv.deger || dg+" şıkkı")}</b>${DF.sec ? `<span class="dfsn ${DF.sec===dg?"ok":"yan"}">${DF.sec===dg ? "Doğru işaretledin" : `Sen ${esc(DF.sec)} işaretledin`}</span>` : ""}</div></div>` : ""}
    ${(d.bilgi||[]).filter(x => x && x.ifade).map(x => `<div class="szfact"><small>📌 ${esc(x.ad||"Kullanacağımız bilgi")}</small><div class="szf">${szSatir(x.ifade)}</div></div>`).join("")}
    <div class="szsteps">${(d.adimlar||[]).map((a,i) => `<div class="szstep"><span class="szn">${i+1}</span><div class="szsb"><h4>${szInline(a.baslik||("Adım "+(i+1)))}</h4>${a.aciklama?`<p>${szInline(a.aciklama)}</p>`:""}${a.islem?`<div class="szf">${szSatir(a.islem)}</div>`:""}</div></div>`).join("")}</div>
    ${d.puf ? `<div class="sztip"><span>💡</span><div><small>Püf noktası</small><p>${szInline(d.puf)}</p></div></div>` : ""}
    <button class="link small" data-act="szgac" data-v="${esc(q.zekId)}" data-don="sorular">Anlamadığın adımı ${zkAd()}'a sor</button>`; }
function pDefter(s){ DF.ids = DF.ids.filter(x => S.sorular.has(x)); if(!DF.ids.length){ DF.acik = false; return dersSayfa(s, "sorular"); } DF.i = Math.min(DF.i, DF.ids.length-1);
  const id = DF.ids[DF.i], q = S.sorular.get(id), n = DF.ids.length, F = DF.foto[id] || {}, c = q.zekId ? DF.cz[q.zekId] : null, d = (c && c.d) || null, gun = tekrarGunu(q), sik = d && /^[A-E]/i.test(String((d.cevap||{}).sik||""));
  const G = tGun(q), as = Math.min((q.tekrarAsama||0)+1, G.length);
  const resim = F.src || q.thumb, metin = !F.src && d && d.soru;
  const durum = q.durum==="cozuldu" ? "Öğrenildi" : gun ? `Bugün tekrar · ${as}/${G.length}` : q.tekrarTarih ? `Sonraki tekrar ${trDate(q.tekrarTarih)} · ${as}/${G.length}` : "Tekrar günü yok";
  const head = topbar(`<button class="iconbtn" data-act="dfkapat" aria-label="Deftere dön">${icon("back")}</button><h1 class="ttl">${DF.tur==="bugun" ? "Bugünün soruları" : DF.tur==="blok" ? "Bloğun soruları" : esc(q.ders||"Soru")}</h1>`, `<span class="dfsy num">${DF.i+1} / ${n}</span>`);
  return `${head}<div class="page wide dfk" style="--c:${dfRenk(q.ders)}"><div class="dfyay ${DF.coz?"iki":""}">
    <article class="dfs"><header><span class="dfsno num">${DF.i+1}</span><div><b>${esc(q.ders||"Soru")}</b>${q.konu?`<span>${esc(q.konu)}</span>`:""}</div>${q.zorluk?`<em>${KM_ZOR_AD[q.zorluk]||""}</em>`:""}</header>
      ${metin ? `<p class="szqt dfmetin">${szInline(d.soru)}</p>${d.siklar && typeof d.siklar==="object" ? `<div class="szqo">${Object.keys(d.siklar).map(k => `<span><b>${esc(k)})</b> ${esc(d.siklar[k])}</span>`).join("")}</div>` : ""}` : resim ? `<div class="dfimg ${F.src?"":"yuk"}"><img src="${resim}" alt="Soru" ${F.src?`data-act="sqac"`:""}></div>` : q.fotosuz ? `<div class="dfyer"><small>Soruyu kitabından aç</small><b>${esc(q.not)}</b></div>` : `<div class="dfimg bos">${icon("note")}</div>`}
      ${q.not && !q.fotosuz && !/^ZEK AI ile çözdüm/.test(q.not) ? `<p class="dfnot">${esc(q.not)}</p>` : ""}${q.kocNot ? `<p class="dfnot koc"><b>Zekeriya Hoca'nın notu:</b> ${esc(q.kocNot)}</p>` : ""}
      ${sik ? `<div class="dfopt" role="group" aria-label="Cevabını işaretle">${["A","B","C","D","E"].map(k => { const dg = String(d.cevap.sik).trim().toUpperCase().charAt(0); return `<button data-act="dfsec" data-v="${k}" aria-pressed="${DF.sec===k}" class="${DF.coz ? (k===dg?"ok":DF.sec===k?"yan":"") : ""}" ${DF.coz?"disabled":""}>${k}</button>`; }).join("")}</div>` : ""}
      <footer><span>${durum}</span></footer></article>
    ${DF.coz ? `<article class="dfs dfc"><header><b>Çözüm</b></header>${dfCozum(id, q)}</article>` : ""}</div>
    <button class="btn full dfgor dfkal" data-act="dfkalem">✏️ Kalemle çöz</button>
    ${DF.coz ? (gun ? `<div class="dfson"><b>Bu sefer çözebildin mi?</b><div><button class="btn pri" data-act="sqtekrar" data-id="${id}" data-v="1">${icon("check","xs")} Çözebildim</button><button class="btn" data-act="sqtekrar" data-id="${id}" data-v="0">Yine yapamadım</button></div></div>` : "") : `<button class="btn pri full dfgor" data-act="dfcoz">Çözümü gör</button>`}
    ${!q.zorluk && q.durum!=="cozuldu" ? `<div class="card">${dfZorSec(id, q)}</div>` : ""}
    <nav class="dfnav"><button class="btn" data-act="dfgit" data-v="${DF.i-1}" ${DF.i?"":"disabled"}>← Önceki</button><button class="btn" data-act="dfgit" data-v="${DF.i+1}" ${DF.i<n-1?"":"disabled"}>Sonraki →</button></nav>
    <details class="card dfduz"><summary>Soruyu düzenle</summary>${q.zorluk && q.durum!=="cozuldu" ? dfZorSec(id, q) : ""}<div class="pills"><button class="btn sm" data-act="sqdurum" data-id="${id}">${q.durum==="cozuldu"?"Bekleyene al":"Öğrendim, tekrar sorma"}</button><button class="btn sm" data-act="sqsil" data-id="${id}">${icon("trash","xs")} Sil</button></div></details>
  </div>`; }
function dfZorluk(id, z){ const q = S.sorular.get(id); if(!q || !KM_TEKRAR[z]) return; const y = kmTekrarAlan(z, today()); S.sorular.set(id, {...q, ...y});
  updateDoc(doc(fdb,"sorular",id), ...Object.entries(y).flatMap(([k,v]) => [new FieldPath(k), v])).catch(() => toast("Kaydedilemedi")); render(); toast(`${KM_ZOR_AD[z]} · ${trDate(y.tekrarTarih)} tarihinde tekrar soracağım`); }
/* Defterdeki soruyu ZEK AI'a çözdür: fotoğraf hazır gelir, öğrenci anahtarı seçip kendisi gönderir; çözüm bu soruya bağlanır */
function dfZek(id){ const src = (DF.foto[id]||{}).src; if(!src || SZ.busy) return; try{ const [b, v] = src.split(","), ham = atob(v), u = new Uint8Array(ham.length); for(let i=0;i<ham.length;i++) u[i] = ham.charCodeAt(i);
    const k = SZ.kalan, tp = SZ.toplam; SZ = SZ_BOS(); SZ.kalan = k; SZ.toplam = tp; SZ.bagla = id; SZ.don = "sorular"; S.view = "socoz"; szKullanimYukle(); szFotoSec(new File([u], "soru.jpg", {type:(b.match(/data:([^;]+)/)||[])[1] || "image/jpeg"})); window.scrollTo(0,0); }catch(e){ toast("Fotoğraf açılamadı"); } }
function dfBagla(){ const id = SZ.bagla, q = id && S.sorular.get(id); if(!q || !SZ.id || !SZ.data || SZ.data.okunabildi===false) return; S.sorular.set(id, {...q, zekId:SZ.id}); updateDoc(doc(fdb,"sorular",id), new FieldPath("zekId"), SZ.id).catch(() => toast("Çözüm deftere bağlanamadı")); }
/* ---------- Hata Defteri: kâğıt üzerinde kalemle çözme ve test formu (öğrenci isteği, 30 Aralık 2026) ----------
   Kâğıt, Kitaplığım'ın kalemli görüntüleyicisinde (kitapGoster) açılır; her soru bir sayfa: üstte soru, altta çözüm alanı.
   Yazılanlar yalnız bu cihazda durur; tekrar günü gelince kâğıt temizdir (anahtar tekrar aşamasını içerir). */
const DFT = { acik:false, t:null, kur:null, z:0 };
const dftAnahtar = () => `zk-df-test-${S.me}`;
function dftOku(){ if(DFT.t && DFT.t.kim===S.me) return DFT.t; DFT.t = null; try{ const t = JSON.parse(localStorage.getItem(dftAnahtar()) || "null"); if(t && Array.isArray(t.ids)) DFT.t = {...t, kim:S.me}; }catch(e){} return DFT.t; }
function dftYaz(){ try{ DFT.t ? localStorage.setItem(dftAnahtar(), JSON.stringify(DFT.t)) : localStorage.removeItem(dftAnahtar()); }catch(e){} }
const dfNotKey = id => { const q = S.sorular.get(id) || {}; return `df|${S.me}|${id}|${q.tekrarBas||""}|${q.tekrarAsama||0}`; };
async function dfFotoAl(id){ const q = S.sorular.get(id); if(!q) return ""; if(q.fotosuz) return ""; if(DF.foto[id] && DF.foto[id].src) return DF.foto[id].src;
  try{ const r = await getDoc(doc(fdb,"soruFoto",id)); if(r.exists()){ DF.foto[id] = {src:r.data().data}; return DF.foto[id].src; } }catch(e){} return q.thumb || ""; }
async function dfCozAl(id){ const z = (S.sorular.get(id)||{}).zekId; if(!z || (DF.cz[z] && !DF.cz[z].yuk)) return; try{ const r = await getDoc(doc(fdb,"aiCozumler",z)); DF.cz[z] = r.exists() ? {d:r.data().cozum || {}} : {yok:true}; }catch(e){} }
const dfDogru = id => { const z = (S.sorular.get(id)||{}).zekId, c = z && DF.cz[z], k = c && c.d ? String((c.d.cevap||{}).sik||"").trim().toUpperCase().charAt(0) : ""; return /^[A-E]$/.test(k) ? k : ""; };
const DF_KW = 600, DF_KH = 852; /* kâğıt ölçüsü */
function dfSatir(g, t, w){ const L = []; let s = ""; for(const k of String(t).split(/\s+/)){ const y = s ? s+" "+k : k; if(g.measureText(y).width > w && s){ L.push(s); s = k; } else s = y; } if(s) L.push(s); return L; }
async function dfKagitCiz(g, o, k, no){ const q = S.sorular.get(k) || {}, src = await dfFotoAl(k), F = '"Plus Jakarta Sans",system-ui,sans-serif'; g.save(); g.scale(o, o); g.fillStyle = "#fff"; g.fillRect(0,0,DF_KW,DF_KH);
  g.fillStyle = "#E11D48"; g.beginPath(); g.rect(20,18,38,32); g.fill(); g.fillStyle = "#fff"; g.font = `800 19px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(no), 39, 35);
  g.textAlign = "left"; g.fillStyle = "#14181F"; g.font = `800 17px ${F}`; g.fillText(q.ders||"Soru", 70, q.konu ? 27 : 35); if(q.konu){ g.fillStyle = "#5E6573"; g.font = `500 13px ${F}`; g.fillText(dfSatir(g, q.konu, 440)[0]||"", 70, 45); }
  let y = 66; if(src){ const im = new Image(); const ok = await new Promise(r => { im.onload = () => r(true); im.onerror = () => r(false); im.src = src; }); if(ok){ const b = Math.min(560/im.naturalWidth, 520/im.naturalHeight), w = im.naturalWidth*b, h = im.naturalHeight*b; g.drawImage(im, 20, y, w, h); y += h + 14; } }
  else { const c = q.zekId && DF.cz[q.zekId], t = q.fotosuz ? `Soruyu kitabından aç: ${q.not||""}` : c && c.d && c.d.soru ? String(c.d.soru).replace(/[*_$`]/g,"") : (q.not || "Soru"); g.fillStyle = "#14181F"; g.font = `500 17px ${F}`; g.textBaseline = "top"; for(const s of dfSatir(g, t, 556).slice(0,18)){ g.fillText(s, 20, y); y += 25; }
    const sk = c && c.d && c.d.siklar; if(sk && typeof sk==="object" && !q.fotosuz) for(const h of Object.keys(sk).slice(0,5)){ g.fillText(dfSatir(g, `${h}) ${sk[h]}`, 556)[0]||"", 20, y); y += 25; } y += 10; }
  g.fillStyle = "#D5DBE3"; for(let a = Math.max(y+10, 90); a < DF_KH-16; a += 22) for(let x = 24; x < DF_KW-14; x += 22) g.fillRect(x, a, 1.6, 1.6); g.restore(); }
async function dfKagit(ids, no, baslik){ if(document.getElementById("ktgor")) return; const L = ids.filter(x => S.sorular.has(x)); if(!L.length) return; await Promise.all(L.map(dfCozAl));
  const K = L.map(dfNotKey), kagit = { numPages:L.length, getPage: async i => ({ getViewport: ({scale}) => ({width:DF_KW*scale, height:DF_KH*scale, scale}), render: ({canvasContext, viewport}) => ({promise: dfKagitCiz(canvasContext, viewport.scale, L[i-1], no + i - 1)}) }) };
  await kitapGoster({ getDocument: () => ({promise: Promise.resolve(kagit)}) }, null, baslik, "Hata Defteri", { oku: async () => { const o = {}; await Promise.all(K.map(async (k,i) => { const v = await notOku(k); if(Array.isArray(v)) o[i] = v; })); return o; }, yaz: o => { Object.keys(o).forEach(i => { if(K[i]) notYaz(K[i], o[i]); }); }, arac:"kalem" }); }
/* Test kur: hangi sorular, kaç tane */
function dftHavuz(){ const k = DFT.kur, B = dfListe().filter(([,q]) => q.durum!=="cozuldu"); const L = k.ne==="bugun" ? dfBugun() : k.ne==="hepsi" ? B : k.ne==="ogrenilen" ? dfListe().filter(([,q]) => q.durum==="cozuldu") : B.filter(([,q]) => (q.ders||"Diğer")===k.ne); return L.map(x => x[0]); }
function dftKur(ne){ const bug = dfBugun().length, L = dfListe(), B = L.filter(([,q]) => q.durum!=="cozuldu"), ogr = L.length - B.length, D = {}; B.forEach(([,q]) => { const d = q.ders||"Diğer"; D[d] = (D[d]||0) + 1; });
  DFT.kur = {ne: ne || (DFT.kur && DFT.kur.ne) || (bug ? "bugun" : B.length ? "hepsi" : "ogrenilen"), n:(DFT.kur && DFT.kur.n) || 10}; const top = dftHavuz().length, sec = [...(bug ? [["bugun","Bugünün tekrarları",bug]] : []), ...(B.length ? [["hepsi","Bekleyenlerin hepsi",B.length]] : []), ...Object.keys(D).sort((a,b) => D[b]-D[a]).map(d => [d,d,D[d]]), ...(ogr ? [["ogrenilen","Öğrendiklerim",ogr]] : [])];
  sheet(`<h3>Test yap</h3><p class="muted small" style="margin:0">Defterindeki sorular karışık sırayla test olur. Kalemle çöz, şıkkını işaretle, bitince sonucunu gör.</p>
    <div class="f"><span>Hangi sorular?</span><div class="pills">${sec.map(([v,a,n]) => `<button type="button" class="btn sm ${DFT.kur.ne===v?"pri":""}" data-act="dftne" data-v="${esc(v)}">${esc(a)} · ${n}</button>`).join("")}</div></div>
    <div class="f"><span>Kaç soru?</span><div class="pills">${[5,10,15,20].map(n => `<button type="button" class="btn sm ${DFT.kur.n===n?"pri":""}" data-act="dftn" data-v="${n}">${n}</button>`).join("")}</div>${top < DFT.kur.n ? `<small class="faint">Burada ${top} soru var, test ${top} soru olur.</small>` : ""}</div>
    <div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button type="button" class="btn pri" data-act="dftbasla">Testi başlat</button></div>`); }
function dftBasla(){ const L = dftHavuz(); if(!L.length) return; for(let i = L.length-1; i > 0; i--){ const j = Math.floor(Math.random()*(i+1)); [L[i],L[j]] = [L[j],L[i]]; }
  DFT.t = {kim:S.me, ids:L.slice(0, DFT.kur.n), cev:{}, bas:Date.now(), son:0, dyb:{}, coz:{}, isl:false}; dftYaz(); dftAc(); }
function dftAc(){ if(!dftOku()) return; DFT.acik = true; DF.acik = false; S.view = "sorular"; closeSheet(); render(); window.scrollTo(0,0); const T = DFT.t; T.ids.forEach(id => Promise.all([dfFotoAl(id), dfCozAl(id)]).then(() => { if(DFT.acik && DFT.t===T && S.view==="sorular") render(true); })); }
function dftKapat(){ DFT.acik = false; render(); window.scrollTo(0,0); }
const dftSure = ms => { const s = Math.max(0, Math.floor(ms/1000)); return `${s >= 3600 ? Math.floor(s/3600)+":" : ""}${String(Math.floor(s/60)%60).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`; };
setInterval(() => { const e = document.getElementById("dft-sure"); if(e && DFT.t && !DFT.t.son) e.textContent = dftSure(Date.now() - DFT.t.bas); }, 1000);
/* Bitir: cevabı kayıtlı sorular kendiliğinden, diğerleri öğrencinin kontrolüyle D/Y/B olur */
function dftBitir(){ const T = DFT.t; if(!T || T.son) return; T.son = Date.now(); T.ids.forEach(id => { const k = dfDogru(id), c = T.cev[id]; if(!c) T.dyb[id] = "b"; else if(k) T.dyb[id] = k===c ? "d" : "y"; }); dftYaz(); closeSheet(); render(); window.scrollTo(0,0); }
/* Tekrar günü gelmiş sorular deftere işlenir: doğru → sonraki tekrar, yanlış/boş → baştan */
function dftIsle(){ const T = DFT.t; if(!T || T.isl) return; T.isl = true; dftYaz(); let n = 0; T.ids.forEach(id => { const q = S.sorular.get(id), r = T.dyb[id]; if(q && r && tekrarGunu(q)){ tekrarSonuc(id, r==="d", true); n++; } }); DFT.t = null; dftYaz(); DFT.acik = false; render(); window.scrollTo(0,0); toast(n ? `${n} sorunun tekrarı deftere işlendi` : "Test bitti, defterine döndün"); }
function pDfTest(s){ const T = dftOku(); if(T) T.ids = T.ids.filter(x => S.sorular.has(x)); if(!T || !T.ids.length){ DFT.acik = false; DFT.t = null; dftYaz(); return dersSayfa(s, "sorular"); }
  const bit = !!T.son, isa = T.ids.filter(x => T.cev[x]).length, say = r => T.ids.filter(x => T.dyb[x]===r).length, bek = T.ids.filter(x => !T.dyb[x]).length;
  const head = topbar(`<button class="iconbtn" data-act="dftkapat" aria-label="Deftere dön">${icon("back")}</button><h1 class="ttl">${bit ? "Test sonucu" : "Hata testi"}</h1>`, `<span class="dfsy num" ${bit?"":`id="dft-sure"`}>${dftSure((T.son||Date.now()) - T.bas)}</span>`);
  const soru = (id, n) => { const q = S.sorular.get(id), F = DF.foto[id]||{}, src = F.src || q.thumb, c = q.zekId ? DF.cz[q.zekId] : null, d = c && c.d, k = bit ? dfDogru(id) : "", r = T.dyb[id];
    return `<article class="dfts ${bit ? ({d:"d",y:"y",b:"b"})[r]||"" : ""}"><header><span class="num">${n+1}</span><b>${esc(q.ders||"Soru")}</b>${bit && r ? `<em>${({d:"Doğru",y:"Yanlış",b:"Boş"})[r]}</em>` : `<button class="btn sm" data-act="dftkalem" data-v="${n}">✏️ ${bit?"Kâğıdım":"Kalemle çöz"}</button>`}</header>
      ${src ? `<img src="${src}" alt="${n+1}. soru" data-act="dftkalem" data-v="${n}">` : q.fotosuz ? `<div class="dfyer"><small>Soruyu kitabından aç</small><b>${esc(q.not)}</b></div>` : d && d.soru ? `<p class="szqt dfmetin">${szInline(d.soru)}</p>${d.siklar && typeof d.siklar==="object" ? `<div class="szqo">${Object.keys(d.siklar).map(x => `<span><b>${esc(x)})</b> ${esc(d.siklar[x])}</span>`).join("")}</div>` : ""}` : `<p class="muted small">Soru yükleniyor…</p>`}
      <div class="dfopt" role="group" aria-label="${n+1}. sorunun cevabı">${["A","B","C","D","E"].map(x => `<button data-act="dftsec" data-id="${id}" data-v="${x}" aria-pressed="${T.cev[id]===x}" class="${bit ? (x===k?"ok":T.cev[id]===x && r==="y"?"yan":"") : ""}" ${bit?"disabled":""}>${x}</button>`).join("")}</div>
      ${bit ? `${!r ? `<div class="dftk"><small>Cevap anahtarından kontrol et:</small><button class="btn sm" data-act="dftdyb" data-id="${id}" data-v="d">Doğru</button><button class="btn sm" data-act="dftdyb" data-id="${id}" data-v="y">Yanlış</button></div>` : ""}<button class="link small" data-act="dftcoz" data-id="${id}">${T.coz[id] ? "Çözümü kapat" : "Çözümü gör"}</button>${T.coz[id] ? `<div class="dftc">${dfCozum(id, q)}</div>` : ""}` : ""}</article>`; };
  return `${head}<div class="page wide dftp">${bit ? `<div class="card dftoz"><div><span class="d"><b class="num">${say("d")}</b>doğru</span><span class="y"><b class="num">${say("y")}</b>yanlış</span><span><b class="num">${say("b")}</b>boş</span></div>${bek ? `<p class="small muted">${bek} sorunun cevabı kayıtlı değil. Aşağıda kendin kontrol edip işaretle.</p>` : `<button class="btn pri full" data-act="dftisle">Bitir ve deftere işle</button><small class="faint">Tekrar günü gelen sorularda doğrular sonraki tekrara geçer, yanlış ve boşlar baştan başlar. Diğer soruların günü değişmez.</small>`}</div>`
      : `<div class="dftust"><button class="btn pri" data-act="dftkalem" data-v="0">✏️ Bütün testi kalemle çöz</button><span class="small muted">${isa}/${T.ids.length} işaretlendi</span></div>`}
    <div class="dftl">${T.ids.map(soru).join("")}</div>
    ${bit ? "" : `<button class="btn pri full dfgor" data-act="dftbitir">Testi bitir</button><button class="link small dfnas" data-act="dftsil">Testi bırak</button>`}</div>`; }
/* ---------- Hata Defteri listesi (koç görünümü) ---------- */
function soruKart(id, q){ return `<button class="sqk ${q.durum==="cozuldu"?"ok":""}" data-act="sheet" data-v="soru" data-id="${id}">${q.thumb?`<img src="${q.thumb}" alt="">`:`<span class="sqph">${icon("note")}</span>`}
  <span class="sqm"><b data-c="${dersKodu(q.ders||"")}">${esc(q.ders||"Soru")}</b>${q.konu?`<span>${esc(q.konu)}</span>`:""}<small>${tekrarGunu(q)?`<b class="sqbugun">🔁 Bugün tekrar</b> · `:""}${shortDate((q.at||"").slice(0,10))}${q.durum==="cozuldu"?" · ✓ çözüldü":""}${q.kocNot?" · 💬":""}${q.zekId?" · ZEK AI":""}</small></span></button>`; }
function pSorular(s, sid_){ if(!A()) return dfKapak(s); const L = soruList(sid_), f = S.sqf || "bekliyor", G = L.filter(([,q])=> f==="tum" || (f==="cozuldu" ? q.durum==="cozuldu" : q.durum!=="cozuldu"));
  const bek = L.filter(([,q])=>q.durum!=="cozuldu").length;
  return `<div class="page wide" style="padding:0;max-width:none;width:100%">
    <div class="seg" style="width:100%;max-width:520px;align-self:center"><button data-act="sqf" data-v="bekliyor" aria-pressed="${f==="bekliyor"}">Bekleyen ${bek}</button><button data-act="sqf" data-v="cozuldu" aria-pressed="${f==="cozuldu"}">Çözülen ${L.length-bek}</button><button data-act="sqf" data-v="tum" aria-pressed="${f==="tum"}">Tümü</button></div>
    ${G.length ? `<div class="sqgrid">${G.map(([id,q])=>soruKart(id,q)).join("")}</div>` : `<div class="empty">${L.length ? "Bu filtrede soru yok." : "Öğrenci henüz soru eklemedi."}</div>`}
  </div>`; }
function sMore(s){
  return `${topbar(`<h1 class="ttl">Daha Fazla</h1>`)}
  <div class="page">
    <div class="card note"><span class="av">${esc(initials(s.name))}</span><div><b>${esc(s.name)}</b><div class="muted small">${esc(s.alan)} · ${esc(s.sinif)}${s.okul?" · "+esc(s.okul):""}</div><div class="faint small">@${esc(s.kullanici||"")}</div></div></div>
    <div class="card">
      <button class="row" data-act="go" data-v="kronometre"><span class="ri">${icon("timer","sm")}</span><div><div class="rt">Kronometre ve çalışma süresi</div><div class="rs">Bugün ${fmtMin(minutes(s,today()))}</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="go" data-v="analiz"><span class="ri">${icon("chart","sm")}</span><div><div class="rt">Analiz ve denemeler</div><div class="rs">Netlerin, deneme takvimi ve yanlış konular</div></div><span class="rx">${icon("chev","sm")}</span></button>
      ${GR.list.size ? (n=>`<button class="row" data-act="go" data-v="grup"><span class="ri" style="background:var(--goods);color:var(--good)">${icon("user","sm")}</span><div><div class="rt">Sınıf</div><div class="rs">${n?`${n} arkadaşın şu an çalışıyor`:"Gruptakiler ne kadar çalıştı, gör"}</div></div><span class="rx">${icon("chev","sm")}</span></button>`)(grUyeler(GR.list.has(GR.sec)?GR.sec:[...GR.list.keys()][0]).filter(x=>x.canli&&!x.ben).length) : ""}
      ${aiAcik(S.me) ? `<button class="row" data-act="go" data-v="socoz">${zkGoster() ? `<span class="ri zkav"><img src="/zekai.webp" alt="" width="36" height="36"></span>` : `<span class="ri" style="background:var(--acs);color:var(--ac)">${icon("search","sm")}</span>`}<div><div class="rt">${zkGoster() ? "ZEK AI · Soru Çözüm" : "Soru Çözüm"}</div><div class="rs">Fotoğrafla, ${zkGoster() ? "ZEK AI" : "yapay zekâ"} adım adım çözsün</div></div><span class="rx">${icon("chev","sm")}</span></button>` : ""}
      <button class="row" data-act="go" data-v="sorular"><span class="ri">${icon("note","sm")}</span><div><div class="rt">Hata Defteri</div><div class="rs">${(n=>n?`${n} soru bekliyor`:"Çözemediğin soruların fotoğrafını biriktir")(soruList(S.me).filter(([,q])=>q.durum!=="cozuldu").length)}</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="go" data-v="kitap"><span class="ri" style="background:#E8F0FD;color:#1F6FD8">${icon("note","sm")}</span><div><div class="rt">Kitaplığım</div><div class="rs">Adım adım çözümlü soru bankaları</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="go" data-v="cetele"><span class="ri">${icon("list","sm")}</span><div><div class="rt">Yanlış çetelesi</div><div class="rs">Konu konu yanlışlarını işaretle</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="sheet" data-v="hkarne"><span class="ri" style="background:var(--goods);color:var(--good)">${icon("chart","sm")}</span><div><div class="rt">Haftalık karnem</div><div class="rs">${(s.karnePay||{})[karneBas()]?"Velinle paylaştın ✓":"Dilersen velinle WhatsApp'tan paylaş"}</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="go" data-v="mesaj"><span class="ri" style="background:var(--acs);color:var(--ac)">${icon("chat","sm")}</span><div><div class="rt">Koçuma yaz</div><div class="rs">${msgOkunmadi(S.me)?`${msgOkunmadi(S.me)} yeni mesaj`:"Uygulamadan koçunla mesajlaş"}</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="go" data-v="bildirim"><span class="ri">${icon("bell","sm")}</span><div><div class="rt">Bildirimler</div><div class="rs">Hatırlatmalar ve koçundan notlar</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="tur" data-v="0" data-l="tur"><span class="ri">${icon("grad","sm")}</span><div><div class="rt">Uygulamayı tanı</div><div class="rs">Kısa tanıtımı tekrar izle</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="tur" data-v="0" data-l="yeni"><span class="ri">${icon("flame","sm")}</span><div><div class="rt">Yenilikler</div><div class="rs">Son eklenen özellikler</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="sheet" data-v="tema"><span class="ri">${icon("palette","sm")}</span><div><div class="rt">Görünüm</div><div class="rs">Açık / koyu mod ve tema rengi</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="logout"><span class="ri">${icon("logout","sm")}</span><div><div class="rt">Çıkış yap</div><div class="rs">“Beni hatırla” bu cihazda sıfırlanır</div></div></button>
    </div>
    <p class="proto">Zekacademy</p>
    ${[...GR.list.values()].some(zekVar) ? `<p class="faint" style="font-size:11px;text-align:center;margin:2px 12px 0;opacity:.75">Hakkında: Premium Sınıf'ta motivasyon için Zek AI çalışma arkadaşları da yer alır.</p>` : ""}
  </div>`;
}

/* =====================================================================
   45 Günde TYT Kampı · öğrenci tarafı (12 Aralık 2026)
   Kayıt kamp/{uid}: s.kamp = { durum:"mezun"|"12", kitap:"acil"|"bs", surum, bas (Gün 1 tarihi), gun (şu anki program günü),
     adim:{ gun:{ "bi-ai": 1 | {t,d,y,b} } }, gecis:{ gun: iso }, blok:{ n:{ uyum, renk, zayif, at } }, telafi:n|null, kirmizi:n|null, notSay:{ ders:n } }
   Program kampProgram/{surum} (koç yükler; repoda yok). Program kendiliğinden ilerlemez: öğrenci "Sonraki güne geç" der (koç, 12 Ara).
   Renk (koç, 8 Ara): yeşil ≥%80 · sarı %50–80 → 1 telafi günü · kırmızı <%50 → bitmeyenler bitene ya da "Bitirdim" denene kadar yeni blok açılmaz.
   ===================================================================== */
const KM_SURUM = { "mezun|acil":"mezun_acil", "mezun|bs":"mezun_bs", "12|acil":"12_acil", "12|bs":"12_bs" };
const KM_DERSLER = ["Matematik","Geometri","Fizik","Kimya","Biyoloji","Türkçe","Coğrafya","Sosyal"];
const KM_RENK = { yesil:{ad:"Yeşil", r:"var(--good)", bg:"var(--goods)"}, sari:{ad:"Sarı", r:"var(--warn)", bg:"var(--warns)"}, kirmizi:{ad:"Kırmızı", r:"var(--bad)", bg:"var(--bads)"} };
const KM_RENK_NOT = { yesil:"", sari:"", kirmizi:"" }; /* renk notları koçun yüklediği not havuzundan gelir (repoda durmaz) */
const KP = { surum:null, gunler:null, notlar:null, yuk:false, hata:"" };
const kmK = s => (s && s.kamp) || {};
/* Temel Atma (16 Aralık 2026): mat neti 5 altı → önce 10 gün yalnız matematik (kampProgram/temel), bitince 45 günün 1. günü */
const KM_TEMEL_NET = 5, kmTemelAktif = K => !!(K && K.temel && !K.temel.bitti && !K.bas);
function kmProgramYukle(surum){ if(!surum || (KP.surum===surum && (KP.gunler || KP.yuk || (KP.hata && Date.now() - (KP.hataAt||0) < 20000)))) return; /* hata varsa 20 sn sonra yeniden dener */
  KP.surum = surum; KP.gunler = null; KP.notlar = null; KP.yuk = true; KP.hata = "";
  const ck = "zk-kp-"+surum; let c = null; try{ c = JSON.parse(localStorage.getItem(ck)||"null"); }catch(e){}
  if(c && Array.isArray(c.gunler)){ KP.gunler = c.gunler; KP.notlar = c.notlar || null; KP.yuk = false; }
  getDoc(doc(fdb,"kampProgram","foy")).then(f => { if(f.exists()){ try{ KP.foy = JSON.parse(f.data().harita); if(KAMP()) render(true); }catch(e){} } }).catch(()=>{});
  Promise.all([getDoc(doc(fdb,"kampProgram",surum)), getDoc(doc(fdb,"kampProgram","notlar")).catch(()=>null)]).then(([d, n])=>{
    if(!d.exists()){ KP.gunler = null; try{ localStorage.removeItem(ck); }catch(e){} KP.hata = "Programın henüz yüklenmedi. Koçun yükleyince burada görünecek."; KP.hataAt = Date.now(); return; }
    const x = d.data(), nv = n && n.exists() ? n.data() : null, v = (x.v||"") + "|" + ((nv && nv.v) || "");
    if(c && c.v===v && KP.gunler) return;
    let G = null; try{ G = JSON.parse(x.gunler); }catch(e){} if(!Array.isArray(G)){ if(!KP.gunler){ KP.hata = "Program dosyasında bir sorun var. Koçuna haber ver."; KP.hataAt = Date.now(); } return; }
    KP.gunler = G; KP.notlar = nv && nv.havuz ? JSON.parse(nv.havuz) : null;
    try{ localStorage.setItem(ck, JSON.stringify({v, gunler:KP.gunler, notlar:KP.notlar})); }catch(e){}
  }).catch(()=>{ if(!KP.gunler){ KP.hata = "Program açılamadı. İnternet bağlantını kontrol et."; KP.hataAt = Date.now(); } })
    .finally(()=>{ KP.yuk = false; if(KAMP()) render(true); }); }
const kmGunVeri = n => (KP.gunler || []).find(g => +g.gun === +n) || null;
const kmSonGun = () => (KP.gunler || []).reduce((m,g)=>Math.max(m, g.gun), 0) || 45;
const kmBlokGunleri = b => (KP.gunler || []).filter(g => g.blok === b).map(g => g.gun);
const kmTur = m => /^(Video|Soru çözümü|Kamp Videosu)/i.test(m) ? "video" : /^Föy/i.test(m) ? "foy" : /(\btest|tarama|çıkmış|soru havuzu|sıradaki 20 soru|soruları (yeniden )?çöz|yeniden çöz)/i.test(m) ? "test" : "diger";
const kmBlokAdi = d => String(d||"").replace(/^(Okulda|Evde) · /, "");
function kmDers(blok, m){ const ilk = kmBlokAdi(blok).split(" · ")[0];
  if(KM_DERSLER.includes(ilk)) return ilk;
  if(/^(Paragraf|İkinci paragraf)/.test(ilk)) return "Türkçe";
  if(/^Problem 20/.test(ilk)) return "Matematik";
  if(/^Gece okuması/.test(ilk)) return "Sosyal";
  if(/Fizik/.test(m)) return "Fizik"; if(/Kimya|Orbital/.test(m)) return "Kimya"; if(/Biyoloji|Biyotik/.test(m)) return "Biyoloji";
  if(/Geometri/.test(m+ilk)) return "Geometri"; if(/Matematik|Problem|Acil|Bilgi Sarmal TYT Mat/.test(m+ilk)) return "Matematik";
  if(/Dil Bilgisi|Paragraf|Türkçe/.test(m+ilk)) return "Türkçe"; if(/Coğrafya/.test(m)) return "Coğrafya"; if(/Tarih|Felsefe|Din /.test(m)) return "Sosyal";
  return ""; }
/* Bir günün işaretlenebilen adımları (süresi 0 olanlar bilgi satırıdır, uyuma sayılmaz) */
const kmAdimlar = g => !g || !Array.isArray(g.b) ? [] : g.b.flatMap((b,bi) => (Array.isArray(b && b.a) ? b.a : []).filter(a => Array.isArray(a)).map((a,ai) => ({ id:bi+"-"+ai, bi, ai, metin:a[0], dk:+a[1]||0, url:a[2]||null, blok:b.d, gun:g.gun, tur:kmTur(a[0]), ders:kmDers(b.d, a[0]) }))).filter(x => x.dk > 0);
const kmIsaret = (s, gun, id) => ((kmK(s).adim || {})[gun] || {})[id];
const kmBitti = (s, gun, id) => !!kmIsaret(s, gun, id);
function kmGunUyum(s, gun){ const L = kmAdimlar(kmGunVeri(gun)), top = L.reduce((t,x)=>t+x.dk, 0), bit = L.filter(x=>kmBitti(s, gun, x.id)).reduce((t,x)=>t+x.dk, 0);
  return { top, bit, oran: top ? bit/top : 0, adet:L.length, biten:L.filter(x=>kmBitti(s, gun, x.id)).length }; }
function kmGunlerUyum(s, gunler){ let top = 0, bit = 0; gunler.forEach(g => { const u = kmGunUyum(s, g); top += u.top; bit += u.bit; }); return top ? bit/top : 0; }
const kmRenk = o => o >= .8 ? "yesil" : o >= .5 ? "sari" : "kirmizi";
const kmCalismaGunleri = b => (KP.gunler || []).filter(g => g.blok === b && g.tip !== "D").map(g => g.gun);
/* En zayıf ders: girilen testlerde doğru oranı en düşük ders; test girişi yoksa uyumu en düşük ders */
function kmZayif(s, gunler){ const T = {}, U = {};
  gunler.forEach(gun => kmAdimlar(kmGunVeri(gun)).forEach(x => { if(!x.ders || x.ders==="Sosyal") return; const i = kmIsaret(s, gun, x.id);
    U[x.ders] = U[x.ders] || {top:0, bit:0}; U[x.ders].top += x.dk; if(i) U[x.ders].bit += x.dk;
    if(i && typeof i === "object" && ((i.d||0)+(i.y||0)) > 0){ T[x.ders] = T[x.ders] || {d:0, n:0}; T[x.ders].d += i.d||0; T[x.ders].n += (i.d||0)+(i.y||0)+(i.b||0); } }));
  const t = Object.entries(T).filter(([,v]) => v.n >= 10).sort((a,b) => a[1].d/a[1].n - b[1].d/b[1].n);
  if(t.length) return t[0][0];
  const u = Object.entries(U).filter(([,v]) => v.top > 0).sort((a,b) => a[1].bit/a[1].top - b[1].bit/b[1].top);
  return u.length ? u[0][0] : ""; }
/* Bloğun bitmeyen adımları, öneri sırasıyla: zayıf dersin testleri → diğer testler → föyler → videolar (koç, 12 Ara) */
function kmEksikler(s, blok){ const zayif = (kmK(s).blok || {})[blok]?.zayif || "", sira = {test:0, diger:1, foy:2, video:3};
  return kmCalismaGunleri(blok).flatMap(gun => kmAdimlar(kmGunVeri(gun)).filter(x => !kmBitti(s, gun, x.id)))
    .filter(x => !/^Periyodik Günlük Tekrar|^Gün sonu|^Gece okuması/.test(kmBlokAdi(x.blok)))
    .sort((a,b) => ((zayif && a.ders===zayif && a.tur==="test") ? -1 : sira[a.tur]) - ((zayif && b.ders===zayif && b.tur==="test") ? -1 : sira[b.tur]) || a.gun - b.gun); }
function kmDersCumle(s, ders){ const H = (KP.notlar && KP.notlar.ders && KP.notlar.ders[ders]) || []; if(!H.length) return "";
  const n = ((kmK(s).blokNot || {})[ders]) || 0; return H[n % H.length]; }
/* Durak günü ilk açılınca bloğun rengi sabitlenir (sonradan kapatılan eksikler rengi değiştirmez, telafi/kırmızı ekranını kısaltır) */
const kmBlokSonuc0 = (s, blok) => (kmK(s).blok || {})[blok] || null; /* yalnız okur (sabitlenmiş renk) */
function kmBlokSonuc(s, blok){ const K = kmK(s), B = (K.blok || {})[blok]; if(B) return B;
  const gunler = kmCalismaGunleri(blok); if(!gunler.length) return null;
  const uyum = kmGunlerUyum(s, gunler), zayif = kmZayif(s, gunler), notNo = ((K.blokNot||{})[zayif]) || 0;
  const r = { uyum:Math.floor(uyum*100), renk:kmRenk(uyum), zayif, notNo, at:nowISO() };
  if(!window.ZK_ONZ){ s.kamp = {...K, blok:{...(K.blok||{}), [blok]:r}, blokNot:{...(K.blokNot||{}), ...(zayif ? {[zayif]:notNo+1} : {})}}; persistDoc(KOL(), S.me); }
  return r; }
const kmTarih = (s, gun) => kmK(s).bas ? addDays(kmK(s).bas, gun-1) : null;
function kmTakvimGun(s){ const b = kmK(s).bas; return b ? Math.max(1, dDiff(b, today()) + 1) : 1; }

/* ---------- Ekranlar ---------- */
function kampShell(){ const s = st(); if(!s) return ""; const K = kmK(s);
  /* Ders sekmesi koçluk ekranlarını kullanır; kamp kaydında olmayan alanları yalnız bellekte boş değerle tamamla */
  const bos = { topics:{}, denemeler:[], gunluk:{}, weeks:{}, hedef:{tarih:"", tyt:null, ayt:null}, baslangic:{tarih:K.bas||today(), tyt:null, ayt:null} };
  for(const k in bos) if(s[k]==null) s[k] = bos[k];
  if(K.surum) kmProgramYukle(K.surum);
  const pages = { home:kmBugun, kprogram:kmProgram, kronometre:()=>pCalisma(s), grup:()=>pGrup(s), daha:kmDaha, socoz:pSoruCoz, sorular:()=>DFT.acik ? pDfTest(s) : DF.acik ? pDefter(s) : dersSayfa(s,"sorular"), kitap:pKitap, havuz:cHavuz, bildirim:sBell,
    destek:kmDestek, ders:()=>pDersAna(s), dersd:()=>pDersDetay(s), analiz:()=>dersSayfa(s,"analiz"), konular:()=>dersSayfa(s,"konular"), cetele:()=>dersSayfa(s,"cetele"), videolar:()=>dersSayfa(s,"videolar"), hizli:pHizli };
  if(!K.surum || S.kmSecim) return kmTanisma(s);
  if(kmTemelAktif(K)){ pages.home = kmTemel; pages.kprogram = kmTemel; }
  const calisiyor = !!(s.timer && s.timer.start);
  return `<div class="shell">${(pages[S.view] || kmBugun)(s)}</div>` + kronSoruHTML(s) + navHTML([[calisiyor ? "kronometre" : "kprogram", calisiyor?"timer":"cal", calisiyor?"Çalışıyorsun":"Program", true, 0, calisiyor],["home","home","Bugün"],["grup","user","Sınıf"],["ders","book","Ders"],["daha","more","Daha Fazla"]]);
}
/* Tanışma ekranı: programda kullanılan soru bankaları (koç, 21 Ara). Liste repoda durmaz; programdan (veritabanı) okunur.
   Bütün sürümlerde aynı; yalnız matematik kitabı nete göre değişir (Acil / Bilgi Sarmal; Temel Atma'da 345 Start Matematik). */
const KSB = { L:null, yuk:false };
const kmSbDers = x => /Geometri/.test(x) ? "Geometri" : /Matematik|^Acil|^Bilgi Sarmal$/.test(x) ? "Matematik" : /Paragraf|Dil Bilgisi|Türkçe/.test(x) ? "Türkçe" : /Fizik/.test(x) ? "Fizik" : /Kimya/.test(x) ? "Kimya" : /Biyoloji/.test(x) ? "Biyoloji" : "Diğer";
const KM_SB_RE = /\bSB\b|Soru Bankası|Paragrafın Ritmi|1 Haftada TYT Dil Bilgisi|Acil Matematiğin İlacı|^Bilgi Sarmal$|345 Start Matematik/;
function kmSbCikar(G){ const say = new Map(); (Array.isArray(G) ? G : []).forEach(g => (g && Array.isArray(g.b) ? g.b : []).forEach(b => (Array.isArray(b && b.a) ? b.a : []).forEach(a => {
    if(!Array.isArray(a) || !+a[1]) return; const x = String(a[0]||"").split(/\s·\s|:/).map(y => y.trim()).find(y => y && y.length < 45 && KM_SB_RE.test(y)); if(x) say.set(x, (say.get(x)||0) + 1); })));
  return [...say.keys()].filter(x => !/^(Acil Matematiğin İlacı|Bilgi Sarmal|345 Start Matematik)$/.test(x)); }
function kmSbYukle(){ if(KSB.L || KSB.yuk) return; KSB.yuk = true;
  try{ const c = JSON.parse(localStorage.getItem("zk-ksb")||"null"); if(Array.isArray(c) && c.length) KSB.L = c; }catch(e){}
  getDoc(doc(fdb,"kampProgram","mezun_acil")).then(d => { if(!d.exists()) return; const L = kmSbCikar(JSON.parse(d.data().gunler)); if(L.length){ KSB.L = L; try{ localStorage.setItem("zk-ksb", JSON.stringify(L)); }catch(e){} } })
    .catch(() => {}).finally(() => { KSB.yuk = false; if(KAMP() && !kmK(st()||{}).surum) render(true); }); }
const kmMatTur = n => n === "" || n == null || !(+n >= 0) ? "" : +n < KM_TEMEL_NET ? "temel" : +n <= 16 ? "acil" : "bs";
function kmSbListe(net){ kmSbYukle(); if(!KSB.L) return "";
  const t = kmMatTur(net), mat = (tur, ad) => `<li data-kmmat="${tur}" ${t === tur || (!t && tur === "acil") ? "" : "hidden"}><span>Matematik</span><b>${ad}</b></li>`;
  const sira = ["Matematik","Geometri","Türkçe","Fizik","Kimya","Biyoloji","Diğer"], G = {}; KSB.L.forEach(x => (G[kmSbDers(x)] = G[kmSbDers(x)] || []).push(x));
  return `<p class="faint" style="margin:12px 0 6px"><b style="color:var(--fg)">Soru bankaları</b> · testleri bunlardan çözeceksin. Matematik kitabın netine göre seçilir:</p>
    <ul class="kmhoca kmsb">${mat("temel","345 Start Matematik <small>(Temel Atma)</small>")}${mat("acil","Acil Matematiğin İlacı")}${mat("bs","Bilgi Sarmal TYT Matematik")}${sira.flatMap(d => (G[d]||[]).map(x => `<li><span>${d}</span><b>${esc(x)}</b></li>`)).join("")}</ul>
    <p class="faint small" style="margin:6px 0 0">Elinde aynı kalitede başka bir soru bankası varsa onunla da devam edebilirsin; adını Yahya'ya yaz, Zekeriya Hoca'ya iletsin. MEB'in çıkmış sorular kitabı ücretsiz, durak günlerinde bağlantısı açılır.</p>`; }
/* Kampa giriş: "Hangisisin?" + TYT matematik neti; kitap netten seçilir (16 ve altı Acil, üstü Bilgi Sarmal) */
const kmNetKitap = n => (+n <= 16 ? "acil" : "bs");
function kmTanisma(s){ const K = kmK(s), d = S.kmTd || K.durum || "", net = S.kmTnet ?? (K.matNet ?? ""), ad = s.name ? esc(firstName(s.name)) : "";
  const sec = (deger, emo, baslik, alt) => `<button type="button" class="kmsec2 ${d===deger?"on":""}" data-act="kmtsec" data-k="d" data-v="${deger}" aria-pressed="${d===deger}"><span class="kme">${emo}</span><b>${baslik}</b><small>${alt}</small><i class="kmok">${icon("check","xs")}</i></button>`;
  const hazir = d && net !== "" && +net >= 0 && +net <= 40;
  return `<div class="kmtanw"><div class="kmtan2">
    <div class="kmhero"><div class="kmhb"></div><img src="/zekeriya.jpg" alt="Zekeriya Hoca" width="88" height="88"><span class="kmtag">45 Günde TYT 90 Net</span>
      <h1>${K.bas ? "Programını güncelleyelim" : `Kampa hoş geldin${ad?`, ${ad}`:""}!`}</h1>
      <p>45 günün her gününü senin için ben yazdım. Sen sadece uygula, gerisini birlikte hallederiz.</p><small class="kmimza">Zekeriya Hoca</small>
      <div class="kmfx"><span><b>45</b> gün</span><span><b>5</b> blok</span><span>Hedef: <b>90</b> Net</span></div></div>
    <div class="kmadimlar">
      <div class="kmsoru"><span class="kmno">1</span><h3>Hangisisin?</h3></div>
      <div class="kmsecs2">${sec("mezun","🎓","Mezunum","Günde yaklaşık 9 saat")}${sec("12","🏫","12. sınıfım","Okulda 3–4 saat, evde 5–6 saat")}</div>
      <div class="kmsoru"><span class="kmno">2</span><h3>TYT Matematik netin kaç?</h3></div>
      <label class="kmnet"><input type="number" inputmode="decimal" min="0" max="40" step="0.25" data-km="net" value="${esc(String(net))}" placeholder="Örn. 14"><span>/ 40</span></label>
      <p class="kmipucu">Son birkaç denemendeki ortalama netini yaz. Matematik programını buna göre ayarlayacağım.</p>
      ${K.bas || K.temel ? "" : `<div class="kmtemelbilgi" data-kmtemel ${net !== "" && +net < KM_TEMEL_NET ? "" : "hidden"}>🧱 <span>Netin 5'in altında. Önce <b>10 günlük Temel Atma Kampı</b> başlar: matematiği sıfırdan kuruyoruz, her gün 20 paragraf sorusu da var. 10. günü bitirince 45 günlük kampın 1. gününe geçersin.</span></div>`}
      <button class="btn pri big kmgo" data-act="kmbasla" ${hazir?"":"disabled"}>${K.bas ? "Kaydet" : "Kampa başla"} ${icon("chev","sm")}</button>
      ${K.bas ? `<button class="btn big" data-act="kmsecvazgec">Vazgeç</button><p class="faint small" style="text-align:center;margin:0">Günün değişmez. Programın değişirse işaretlerin sıfırlanır.</p>` : `<p class="faint small" style="text-align:center;margin:0" data-kmtemel-yok ${net !== "" && +net < KM_TEMEL_NET ? "hidden" : ""}>Bugün 1. Gün olur. Seçimini sonra Daha Fazla bölümünden değiştirebilirsin.</p><p class="faint small" style="text-align:center;margin:0" data-kmtemel ${net !== "" && +net < KM_TEMEL_NET ? "" : "hidden"}>Bugün Temel Atma'nın 1. günü olur.</p>
      <div class="kmkitapnot"><b>📚 Kampa başlamadan elinde olsun</b><p>Her dersten <b>bir adet konu anlatım kitabı</b> mutlaka elinde olsun: <b>TYT Matematik, Geometri, Fizik, Kimya ve Biyoloji</b>.</p><p class="faint" style="margin-bottom:6px">Kampta konuları bu hocalardan izleyeceksin; kitabını da onlardan seçersen video ile kitap aynı sırada ilerler:</p><ul class="kmhoca"><li data-kmtemel-yok ${net !== "" && +net < KM_TEMEL_NET ? "hidden" : ""}><span>Matematik</span><b>SML Matematik</b></li><li data-kmtemel ${net !== "" && +net < KM_TEMEL_NET ? "" : "hidden"}><span>Matematik</span><b>Şenol Hoca · 345 Start Matematik</b></li><li><span>Geometri</span><b>Kenan Kara</b></li><li><span>Fizik</span><b>Ertan Sinan Şahin</b></li><li><span>Kimya</span><b>Celal Hoca</b></li><li><span>Biyoloji</span><b>Biosem</b></li><li><span>Coğrafya</span><b>Coğrafyanın Kodları</b></li></ul>${kmSbListe(net)}</div>
      ${K.kitapBekle ? `<div class="kmbekle">📦 <span>Kitaplarını bekliyorsun. Geldiğinde <b>Kampa başla</b>'ya bas; 1. gün o gün başlar.</span></div>` : `<button type="button" class="btn big kmbekbtn" data-act="kmkitapbekle">Kitaplarım henüz gelmedi</button>`}`}
    </div></div></div>`; }
const KTM = { gunler:null, yuk:false, hata:"", key:"" };
/* 12. sınıf: kampProgram/temel_12 (okulda/evde etiketli); yoksa temel */
function kmTemelYukle(K){ const key = K && K.durum === "12" ? "temel_12" : "temel"; if(KTM.key !== key){ KTM.key = key; KTM.gunler = null; KTM.hata = ""; }
  if(KTM.gunler || KTM.yuk) return; KTM.yuk = true; KTM.hata = "";
  let c = null; try{ c = JSON.parse(localStorage.getItem("zk-kp-" + key)||"null"); }catch(e){} if(c && Array.isArray(c)) KTM.gunler = c;
  const oku = k => getDoc(doc(fdb,"kampProgram",k)).then(d => d.exists() ? JSON.parse(d.data().gunler) : null);
  oku(key).then(G => G || (key !== "temel" ? oku("temel") : null)).then(G => { if(!Array.isArray(G)){ if(!KTM.gunler) KTM.hata = "Temel Atma programı henüz yüklenmedi. Koçun yükleyince burada görünecek."; return; }
    KTM.gunler = G; try{ localStorage.setItem("zk-kp-" + key, JSON.stringify(G)); }catch(e){} })
    .catch(e => { if(!KTM.gunler) KTM.hata = "Program okunamadı, bağlantını kontrol et."; }).finally(() => { KTM.yuk = false; render(true); }); }
function kmTemel(s){ const K = kmK(s); kmTemelYukle(K); const T = K.temel || {}, gun = Math.min(10, +T.gun || 1), sec = Math.min(gun, S.kmTg || gun), G = KTM.gunler || [], g = G.find(x => +x.gun === sec);
  const A = (T.adim || {})[sec] || {}, L = g ? g.b.flatMap((b, bi) => b.a.map((a, ai) => ({id:`${bi}-${ai}`, dk:+a[1]||0}))).filter(x => x.dk > 0) : [], bit = L.filter(x => A[x.id]).length;
  const yuzde = L.length ? Math.round(L.reduce((t, x) => t + (A[x.id] ? x.dk : 0), 0) / L.reduce((t, x) => t + x.dk, 0) * 100) : 0;
  const nokta = Array.from({length:10}, (_, i) => { const n = i + 1; return `<button type="button" class="kmtg ${n===sec?"on":""} ${n<gun?"ok":""} ${n===5||n===10?"ek":""}" ${n>gun?"disabled":""} data-act="kmtgun" data-v="${n}" aria-label="${n}. gün">${n<gun ? "✓" : n}</button>`; }).join("");
  const adim = (a, bi, ai) => { const id = `${bi}-${ai}`, ok = !!A[id], yt = kmYtId(a[2]), href = a[2] && /^https:\/\//.test(a[2]) ? esc(a[2]) : "", bilgi = !(+a[1] > 0);
    if(bilgi) return `<div class="kmadim kmbilgi"><div class="kmat"><span>${esc(a[0])}</span></div></div>`;
    return `<div class="kmadim ${ok?"ok":""}"><button class="kmck" ${sec===gun?"":"disabled"} data-act="kmtisle" data-id="${id}" role="checkbox" aria-checked="${ok}" aria-label="${esc(a[0])}"></button>
      <div class="kmat">${href ? `<a class="kmmt" href="${href}" target="_blank" rel="noopener"${yt ? ` data-kmv="${yt}" data-t="${esc(a[0])}" data-dk="${+a[1]||0}"` : ""}>${esc(a[0])}</a>` : `<span>${esc(a[0])}</span>`}${yt && href ? `<a class="kmkapak" href="${href}" target="_blank" rel="noopener" data-kmv="${yt}" data-t="${esc(a[0])}" data-dk="${+a[1]||0}" aria-label="Videoyu aç"><img src="https://i.ytimg.com/vi/${yt}/mqdefault.jpg" alt="" loading="lazy" width="160" height="90" onerror="this.remove()"><span>${icon("play","sm")}</span></a>` : ""}${/hata defter/i.test(a[0]) ? `<button type="button" class="kmvid kmhd" data-act="go" data-v="sorular">${icon("checkc","xs")} Hata defterini aç</button>` : /zek ai/i.test(a[0]) ? `<button type="button" class="kmvid" data-act="go" data-v="socoz">${icon("sparkle","xs")} ZEK AI'a sor</button>` : ""}</div><div class="kmsag"><em>${fmtMin(+a[1])}</em></div></div>`; };
  return `${kmUstBar(s, "Temel Atma Kampı", `${gun}. gün / 10 · matematik + paragraf`)}<div class="page kmpage">
    <div class="card kmtemelust"><div class="kmtgs">${nokta}</div><p class="small muted" style="margin:10px 0 0">10 gün boyunca matematiğin temelini sıfırdan kuruyoruz; her gün 20 paragraf sorusuyla başlıyoruz. 5. ve 10. gün eksik kapatma günü. 10. günü bitirince <b>45 Günde TYT</b> kampının 1. gününe geçersin.</p><button type="button" class="btn sm kmtatla" data-act="kmtatla">Matematikte bu aşamayı geç</button></div>
    ${pushCard()}
    ${kmYahyaKart()}
    ${!g ? `<div class="card"><p class="muted" style="margin:0">${esc(KTM.hata || "Program yükleniyor…")}</p></div>` : `
    <div class="card"><div class="kmtgbas"><div><small>${sec}. gün${g.tip==="D" ? " · eksik kapatma" : ""}</small><h2>${esc(g.baslik)}</h2></div><div class="kmtyz"><b>%${yuzde}</b><small>${bit}/${L.length} adım</small></div></div>${g.giris ? `<p class="small muted" style="margin:6px 0 0">${esc(g.giris)}</p>` : ""}</div>
    ${g.b.map((b, bi) => `<div class="card kmblok"><h3 class="kogh">${/^(Okulda|Evde) · /.test(b.d||"") ? `<span class="kmyer ${/^Okulda/.test(b.d)?"ok":"ev"}">${/^Okulda/.test(b.d)?"Okulda":"Evde"}</span> ` : ""}${esc(kmBlokAdi(b.d))}</h3>${b.a.map((a, ai) => adim(a, bi, ai)).join("")}${b.n ? `<div class="kmnot"><img src="/zekeriya.jpg" alt="" width="28" height="28"><p><b>Zekeriya Hoca:</b> ${esc(b.n)}</p></div>` : ""}</div>`).join("")}
    ${sec === gun ? `<button type="button" class="btn pri big kmgo" data-act="kmtgec">${gun === 10 ? "Temel Atma bitti · 45 Günde TYT'ye geç" : "Sonraki güne geç"} ${icon("chev","sm")}</button>` : `<button type="button" class="btn big" data-act="kmtgun" data-v="${gun}">Bugüne dön (${gun}. gün)</button>`}`}
  </div>`; }
function kmTemelIsle(id){ kmYaz(K => { const T = K.temel; if(!T) return; const g = +T.gun || 1; T.adim = T.adim || {}; const A = T.adim[g] = T.adim[g] || {}; if(A[id]) delete A[id]; else A[id] = 1; }); }
function kmTemelGec(s){ const K = kmK(s), T = K.temel || {}, gun = +T.gun || 1, g = (KTM.gunler || []).find(x => +x.gun === gun);
  const L = g ? g.b.flatMap((b, bi) => b.a.map((a, ai) => +a[1] > 0 ? `${bi}-${ai}` : null)).filter(Boolean) : [], A = (T.adim || {})[gun] || {}, kalan = L.filter(id => !A[id]).length;
  const yap = () => { kmYaz(K2 => { const T2 = K2.temel; if(!T2) return; T2.gecis = T2.gecis || {}; T2.gecis[gun] = nowISO();
      if(gun >= 10){ T2.bitti = today(); K2.bas = today(); K2.gun = 1; } else T2.gun = gun + 1; }); S.kmTg = null; window.scrollTo(0,0);
    toast(gun >= 10 ? "Temel Atma bitti! 45 Günde TYT'nin 1. günü başladı." : `${gun + 1}. gün başladı`); };
  if(kalan) return kmOnay("Bugün bitmedi", `${kalan} adım işaretlenmedi. Yine de ${gun >= 10 ? "45 günlük kampa" : "sonraki güne"} geçmek istiyor musun? Eksiklerini ${gun < 5 ? "5." : gun < 10 ? "10." : "kampın ilk"} gün${gun < 10 ? "ündeki eksik kapatmada" : "lerinde"} tamamlayabilirsin.`, "Geç", yap);
  yap(); }
function kmUstBar(s, baslik, alt){ return `<header class="kmhead"><div class="kmhin"><div><small>${esc(alt||"45 Günde TYT")}</small><h1>${baslik}</h1></div><span class="spacer"></span>${temaBtn()}${bellBtn(studentNotices(s).length)}</div></header>`; }
function kmAdimHTML(s, x, gun, duzenle){ const i = kmIsaret(s, gun, x.id), ok = !!i, dyb = i && typeof i === "object" ? i : null;
  const yt = kmYtId(x.url), href = x.url && /^https:\/\//.test(x.url) ? esc(x.url) : "";
  const kapak = yt && !href ? `<button type="button" class="kmkapak" data-act="kmdemovid" aria-label="Videoyu aç"><img src="https://i.ytimg.com/vi/${yt}/mqdefault.jpg" alt="" loading="lazy" width="160" height="90" onerror="this.remove()"><span>${icon("play","sm")}</span></button>`
    : yt ? `<a class="kmkapak" href="${href}" target="_blank" rel="noopener" data-kmv="${yt}" data-t="${esc(x.metin)}" data-dk="${x.dk}" aria-label="Videoyu aç"><img src="https://i.ytimg.com/vi/${yt}/mqdefault.jpg" alt="" loading="lazy" width="160" height="90" onerror="this.remove()"><span>${icon("play","sm")}</span></a>` : "";
  const foy = kmFoyDosyalar(x.metin);
  const video = !x.url || yt ? "" : /^demo:/.test(x.url) ? `<button type="button" class="kmvid" data-act="kmdemovid">${icon("play","xs")} Aç</button>` /* demo programında gerçek video yok */
    : href ? `<a class="kmvid" href="${href}" target="_blank" rel="noopener">${icon("play","xs")} Aç</a>` : "";
  const foyBtn = foy.map((f, i) => `<button type="button" class="kmvid kmfoy" data-act="kmfoyac" data-v="${esc(f)}" data-t="${esc(x.metin)}">${icon("book","xs")} ${foy.length > 1 ? `${i+1}. kısım` : "Föyü aç"}</button><button type="button" class="kmvid kmfoy kmfoyin" data-act="kmfoyindir" data-v="${esc(f)}" aria-label="Föyü indir${foy.length > 1 ? ` (${i+1}. kısım)` : ""}">${icon("download","xs")} İndir</button>`).join("");
  const metin = yt && !href ? `<button type="button" class="kmmt" data-act="kmdemovid">${esc(x.metin)}</button>` : href ? `<a class="kmmt" href="${href}" target="_blank" rel="noopener"${yt ? ` data-kmv="${yt}" data-t="${esc(x.metin)}" data-dk="${x.dk}"` : ""}>${esc(x.metin)}</a>` : foy.length ? `<button type="button" class="kmmt" data-act="kmfoyac" data-v="${esc(foy[0])}" data-t="${esc(x.metin)}">${esc(x.metin)}</button>` : `<span>${esc(x.metin)}</span>`;
  return `<div class="kmadim ${ok?"ok":""}"><button class="kmck" ${duzenle?"":"disabled"} data-act="kmisle" data-g="${gun}" data-id="${x.id}" role="checkbox" aria-checked="${ok}" aria-label="${esc(x.metin)}"></button>
    <div class="kmat">${metin}${dyb ? `<small class="kmdyb">${dyb.t?dyb.t+" test · ":""}${dyb.d||0} D · ${dyb.y||0} Y · ${dyb.b||0} B</small>` : ""}${kapak}${video}${foyBtn ? `<div class="kmfoyl">${foyBtn}</div>` : ""}${/hata defter/i.test(x.metin) ? `<button type="button" class="kmvid kmhd" data-act="go" data-v="sorular">${icon("checkc","xs")} Hata defterini aç</button>` : /soru havuz/i.test(x.metin) ? `<button type="button" class="kmvid" data-act="go" data-v="havuz">${icon("book","xs")} Soru havuzunu aç</button>` : ""}</div><div class="kmsag"><em>${fmtMin(x.dk)}</em>${kmSayacBtn(s, x, gun, ok)}</div></div>`; }
/* Adımın yanında kronometre: yalnız bugünün bitmemiş adımlarında (koçluktaki görev sayacı gibi) */
/* YouTube kapak görseli: youtu.be/ID ya da watch?v=ID */
function kmYtId(u){ const d = String(u||"").match(/^demo:video:([A-Za-z0-9_-]{11})$/); if(d) return d[1];
  const m = String(u||"").match(/^https:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([A-Za-z0-9_-]{11})/); return m ? m[1] : ""; }
/* Föy adımının PDF'leri: koçun yüklediği eşleme (kampProgram/foy), "Föy: <ad>" → ["foy-fiz/01-1-....pdf"] */
/* Föy dosyası → Hızlı Tekrar konusu: foy-mat/04-ebob-ekok.pdf → tyt-mat "04"; foy-fiz/03-2-….pdf → tyt-fiz "3-2" (föyler bu kitaptan) */
const KM_FOY_HT = {"foy-mat":"tyt-mat","foy-geo":"geo","foy-fiz":"tyt-fiz","foy-kim":"tyt-kim","foy-bio":"tyt-bio","foy-tar":"tyt-tar","foy-cog":"tyt-cog","foy-fel":"tyt-fel","foy-din":"tyt-din"};
/* 13 Aralık 2026 kontrolü: 237 föyün 222'si Hızlı Tekrar sayfasıyla birebir aynı (başlık ve öğrenme hedefi). Coğrafya 14-15 harita atlası,
   Türkçe dil bilgisinin sayfası yok: bunlar PDF açılır. Geometri: TYT-NN → NN, AYT-NN → 19+NN. */
function kmFoyKonu(kod, dosya){ const ders = KM_FOY_HT[kod]; if(!ders) return null; dosya = String(dosya);
  let id; const g = dosya.match(/^(TYT|AYT)-(\d{2})-/);
  if(ders === "geo"){ if(!g) return null; id = String(+g[2] + (g[1] === "AYT" ? 19 : 0)).padStart(2, "0"); }
  else { const m = dosya.match(/^(\d{2})-(?:(\d{1,2})-)?/); if(!m) return null; id = m[2] ? `${+m[1]}-${+m[2]}` : m[1]; }
  if(ders === "tyt-cog" && +id >= 14) return null;
  if(HT.index){ const d = HT.index.dersler.find(x => x.kod === ders); if(!d || !d.uniteler.some(u => u.hedefler.some(h => h.id === id))) return null; }
  return {ders, id}; }
/* Föy adımı: "Föy: X" ya da gece okuması "Sosyal: Tarih Hızlı Tekrar, 1. bölüm (…). Oku…" → kamp_foy eşlemesindeki dosyalar */
function kmFoyDosyalar(m){ if(!KP.foy) return []; m = String(m||""); let k = null;
  if(/^Föy: /.test(m)) k = m.slice(5); else { const r = m.match(/^Sosyal: (.+?\))(?=\.|\s|$)/); if(r) k = r[1]; }
  return k ? (KP.foy[k] || []).filter(f => /^foy-[a-z]+\/[A-Za-z0-9][A-Za-z0-9-]*\.pdf$/.test(f)) : []; }
const KM_DERS_KOD = { "Türkçe":"tr", "Matematik":"mat", "Geometri":"geo", "Fizik":"fiz", "Kimya":"kim", "Biyoloji":"bio", "Coğrafya":"cog" };
function kmSayacBtn(s, x, gun, ok){ const K = kmK(s); if(ok || window.ZK_ONZ) return ""; if(K.kirmizi || K.telafi ? !kmEksikler(s, K.kirmizi || K.telafi).some(y => y.gun===gun && y.id===x.id) : gun !== (+K.gun || 1)) return "";
  const T = s.timer && s.timer.start ? s.timer : null;
  if(T && T.km && T.km.gun===gun && T.km.id===x.id) return `<button type="button" class="kmtp on" data-act="go" data-v="kronometre" aria-label="Kronometreye dön"><span class="kmtpd"></span>Çalışıyorsun</button>`;
  return `<button type="button" class="kmtp" data-act="kmtbasla" data-g="${gun}" data-id="${x.id}" aria-label="Bu adım için kronometreyi başlat" title="Kronometreyi başlat">${icon("play","xs")}</button>`; }
/* sec: yalnız istenen bölümler (durakta kamp videosu, kalanlar listesinin üstünde ayrı çizilir) */
const kmVidBolum = b => /^Kamp videosu$/i.test(kmBlokAdi(b && b.d));
function kmBolumHTML(s, g, duzenle, sec){ return (Array.isArray(g.b) ? g.b : []).map((b, bi) => { if(sec && !sec(b)) return ""; const L = (Array.isArray(b && b.a) ? b.a : []).filter(a => Array.isArray(a)).map((a, ai) => ({ id:bi+"-"+ai, metin:a[0], dk:+a[1]||0, url:a[2]||null }));
    const aktif = L.filter(x=>x.dk>0), bit = aktif.filter(x=>kmBitti(s, g.gun, x.id)).length;
    return `<section class="kmbol ${aktif.length && bit===aktif.length?"tam":""}"><div class="kmbh"><b>${/^(Okulda|Evde) · /.test(b.d||"") ? `<span class="kmyer ${/^Okulda/.test(b.d)?"ok":"ev"}">${/^Okulda/.test(b.d)?"Okulda":"Evde"}</span> ${esc(kmBlokAdi(b.d))}` : esc(b.d)}</b>${b.etiket?`<span class="kmet">⭐ ${esc(b.etiket)}</span>`:""}<span class="spacer"></span><small>${aktif.length?`${bit}/${aktif.length} · `:""}${fmtMin(aktif.reduce((t,x)=>t+x.dk,0))}</small></div>
      ${L.map(x => x.dk > 0 ? kmAdimHTML(s, {...x, tur:kmTur(x.metin)}, g.gun, duzenle) : `<div class="kmbilgi">${icon("clock","xs")} ${esc(x.metin)}</div>`).join("")}
      ${b.n ? `<div class="kmnot"><img src="/zekeriya.jpg" alt="" width="28" height="28" loading="lazy"><div><b>Zekeriya Hoca:</b> ${esc(b.n)}</div></div>` : ""}</section>`; }).join(""); }
function kmBugun(s){ const K = kmK(s);
  if(KP.hata && !KP.gunler) return kmUstBar(s, "Bugün") + `<div class="page"><div class="card empty">${esc(KP.hata)}<br><button class="btn sm" style="margin-top:10px" data-act="kmyeniden">Yeniden dene</button></div></div>`;
  if(!KP.gunler) return kmUstBar(s, "Bugün") + `<div class="page"><div class="card empty">Programın açılıyor…</div></div>`;
  if(K.kirmizi) return kmUstBar(s, "Bloğu tamamlayalım", `${K.kirmizi}. blok`) + `<div class="page kmpage">${kmIstatistik(s, +K.gun || 1)}${pushCard()}${kmYahyaKart()}${bugunSorularKart()}${kmEksikEkran(s, K.kirmizi, "kirmizi")}</div>`;
  if(K.telafi) return kmUstBar(s, "Telafi günü", `${K.telafi}. bloğun eksikleri`) + `<div class="page kmpage">${kmIstatistik(s, +K.gun || 1)}${pushCard()}${kmYahyaKart()}${bugunSorularKart()}${kmEksikEkran(s, K.telafi, "sari")}</div>`;
  const gun = +K.gun || 1, g = kmGunVeri(gun);
  if(!g) return gun > kmSonGun() ? kmUstBar(s, "Kamp tamamlandı") + `<div class="page">${kmBitisKart(s)}</div>` : kmUstBar(s, `${gun}. Gün`) + `<div class="page"><div class="card empty">Bu günün programı bulunamadı. Yahya'ya yaz, Zekeriya Hoca'ya iletsin.</div></div>`;
  const u = kmGunUyum(s, gun), tk = kmTakvimGun(s), ad = g.tip==="D" ? `${gun}. Gün · ${esc(g.baslik)}` : `${gun}. Gün`;
  const alt = g.tip==="D" ? `${g.blok}. blok sonu` : `${g.blok}. blok · ${g.tip} günü`;
  const toplamU = Math.round(kmGunlerUyum(s, Array.from({length:gun}, (_,i)=>i+1)) * 100);
  return kmUstBar(s, ad, alt) + `<div class="page kmpage">
    <div class="card kmozet"><div class="kmring" style="--p:${Math.round(u.oran*100)}"><b>%${Math.round(u.oran*100)}</b><small>bugün</small></div>
      <div class="kmoz"><b>${g.tip==="D" ? "Durak günü" : esc(g.baslik)}</b><span class="muted small">${u.biten}/${u.adet} adım · ${fmtMin(u.bit)} / ${fmtMin(u.top)}${g.okul!=null ? ` · okul ${fmtMin(g.okul)}, ev ${fmtMin(g.ev)}` : ""}</span>
        <span class="small">Kamp uyumun <b>%${toplamU}</b></span>${tk > gun ? `<span class="faint small">Kampa başlayalı ${tk} gün oldu, sen ${gun}. gündesin.</span>` : ""}</div></div>
    ${kmBlokKart(s, g, gun)}
    ${kmIstatistik(s, gun)}
    ${pushCard()}
    ${kmYahyaKart()}
    ${g.giris ? `<p class="kmgiris">${esc(g.giris)}</p>` : ""}
    ${g.tip==="D" ? kmBolumHTML(s, g, true, kmVidBolum) + kmDurakKart(s, g.blok) + kmBlokHataKart(s, g.blok) : ""}
    ${bugunSorularKart()}
    ${kmBolumHTML(s, g, true, g.tip==="D" ? b => !kmVidBolum(b) : null)}
    ${kmGecisKart(s, g, u)}
  </div>`; }
/* Bugün ekranı: bloğun gün gün durumu ve şu anki rengi */
function kmBlokKart(s, g, gun){ const blok = g.blok, G = (KP.gunler||[]).filter(x=>x.blok===blok), durak = G.find(x=>x.tip==="D");
  const cal = G.filter(x=>x.tip!=="D" && x.gun<gun).map(x=>x.gun), o = cal.length ? kmGunlerUyum(s, cal) : 0, R = cal.length ? KM_RENK[kmRenk(o)] : null, F = kmBlokSonuc0(s, blok);
  const kalan = durak ? durak.gun - gun : 0, blokSay = new Set((KP.gunler||[]).map(x=>x.blok)).size;
  const kutu = G.map(x => { const cls = x.gun===gun ? "bu" : x.gun>gun ? "ile" : x.tip==="D" ? (kmBlokSonuc(s, blok)?.renk || "") : kmRenk(kmGunUyum(s, x.gun).oran);
    return `<button type="button" class="kmdk ${cls} ${x.tip==="D"?"d":""}" data-act="kmpgac" data-v="${x.gun}" aria-label="${x.gun}. gün">${x.tip==="D" ? "D" : x.gun}</button>`; }).join("");
  return `<div class="card kmblk"><div class="kmbkh"><div><small>${blok}. blok · ${blokSay} bloktan</small><b>${g.tip==="D" ? "Bugün durak günü" : kalan===1 ? "Yarın durak günü" : `Durağa ${kalan} gün var`}</b></div>
      ${F ? `<span class="kmbkr" style="--r:${KM_RENK[F.renk].r};--rb:${KM_RENK[F.renk].bg}"><i></i>${KM_RENK[F.renk].ad} · %${F.uyum}</span>` : R ? `<span class="kmbkr" style="--r:${R.r};--rb:${R.bg}"><i></i>${R.ad} · %${Math.floor(o*100)}</span>` : `<span class="kmbkr" style="--r:var(--muted);--rb:var(--sunk)"><i></i>Blok başladı</span>`}</div>
    <div class="kmdks">${kutu}</div>
    <p class="muted small" style="margin:0">${g.tip==="D" ? "Bugün bloğu toparlıyoruz: önce kalanları bitir, sonra bloğun hata defterini çöz." : !cal.length ? "Bloğun ilk günü. Günleri tam bitirdikçe rengin yeşil kalır." : o>=.8 ? "Böyle devam edersen bloğu yeşil kapatırsın." : o>=.5 ? "Bloğu sarı kapatırsan durağın ardından 1 telafi günü gelir. Biraz hızlanırsan yeşile çıkarsın." : "Şu an kırmızıdasın: durakta bloğu bitirmeden yeni bloğa geçilmez. Bugünü tam bitirmeye çalış."}</p></div>`; }
function kmIstatistik(s, gun){ const bugun = minutes(s, today()), top = Object.values(s.gunluk||{}).reduce((t,m)=>t+(+m||0), 0) + (s.timer && s.timer.start ? (timerGunler(s)[today()]||0) : 0);
  const hd = [...S.sorular.values()].filter(q=>q.sid===S.me), tk = hd.filter(q=>tekrarGunu(q)).length, run = !!(s.timer && s.timer.start);
  let seri = kmGunUyum(s, gun).oran >= .999 && kmGunVeri(gun)?.tip !== "D" ? 1 : 0; for(let d = gun-1; d >= 1; d--){ const v = kmGunVeri(d); if(!v) break; if(v.tip==="D") continue; if(kmGunUyum(s, d).oran >= .999) seri++; else break; }
  const son = kmSonGun();
  return `<div class="kmist">
    <button class="card kmis ${run?"run":""}" data-act="go" data-v="kronometre"><small>${icon("timer","xs")} Bugün çalıştın</small><b class="num">${fmtMin(bugun)}</b><span>${run ? `<i class="kmtpd"></i> Kronometre çalışıyor` : `${icon("play","xs")} Başlat`}</span></button>
    <button class="card kmis" data-act="go" data-v="kprogram"><small>${icon("cal","xs")} Kamp</small><b class="num">${gun}<em>/${son}</em></b><span>${seri ? `🔥 ${seri} gün üst üste tam` : `Toplam ${fmtMin(top)}`}</span></button>
    <button class="card kmis" data-act="go" data-v="sorular"><small>${icon("checkc","xs")} Hata defteri</small><b class="num">${hd.length}</b><span>${tk ? `Bugün ${tk} soru tekrar` : hd.length ? "Bugün tekrar yok" : "Yanlışını ekle"}</span></button>
  </div>`; }
function kmGecisKart(s, g, u){ const kalan = u.adet - u.biten, son = g.gun >= kmSonGun();
  const not = son ? "Bitmeyenler kamp uyumunu düşürür." : g.tip==="D" ? "Durakta kalanları bitirirsen blok rengin yükselmez ama eksiğin kalmaz; sarı ya da kırmızı kapattıysan ve eksiğin kalırsa geçince önce onları tamamlarsın." : "Bitirmeden de geçebilirsin, ama bitmeyenler blok uyumunu düşürür ve durak günündeki “Yetişmeyen dersler” saatine kalır.";
  return `<div class="card kmgec ${kalan?"":"tam"}">${kalan ? `<b>${kalan} adım kaldı</b><p class="muted small">${not}</p>` : `<b>Bugünü bitirdin 🎉</b><p class="muted small">${son ? "Kampın son gününü tamamladın." : "Hazırsan sonraki güne geçebilirsin."}</p>`}
    <button class="btn ${kalan?"":"pri"} big" data-act="kmgec">${son ? "Kampı bitir" : g.tip==="D" ? "Sonraki bloğa geç" : "Sonraki güne geç"}</button></div>`; }
function kmDurakKart(s, blok){ const r = kmBlokSonuc(s, blok); if(!r) return ""; const R = KM_RENK[r.renk], ns = (KP.notlar && KP.notlar.renk && KP.notlar.renk[r.renk]) || KM_RENK_NOT[r.renk];
  const H = (KP.notlar && KP.notlar.ders && KP.notlar.ders[r.zayif]) || [], dc = H.length ? H[(r.notNo||0) % H.length] : "";
  const eks = kmEksikler(s, blok), dk = eks.reduce((t,x)=>t+x.dk, 0);
  return `<div class="card kmrenk" style="--r:${R.r};--rb:${R.bg}"><div class="kmrh"><span class="kmrb" style="--p:${r.uyum}"><b>%${r.uyum}</b></span><div><small>${blok}. blok sonu</small><b>Rengin: ${R.ad}</b><span class="muted small">Bloğun görevlerinin %${r.uyum}'ini bitirdin${r.renk==="sari" ? " · geçince 1 telafi günü gelecek" : r.renk==="kirmizi" ? " · geçince önce bu bloğun eksiklerini bitireceğiz" : ""}</span></div></div>
    ${ns || dc ? `<div class="kmrnot"><img src="/zekeriya.jpg" alt="" width="34" height="34"><div><small>Zekeriya Hoca · blok sonu notu</small>${esc(ns)}${ns && dc ? "<br>" : ""}${esc(dc)}</div></div>` : ""}
    ${eks.length ? `<div class="kmeksb"><b>Bu bloktan kalanlar · ${eks.length} adım · ${fmtMin(dk)}</b><p class="muted small">Önce bunları bitir. Sıra önerimdir: önce ${r.zayif ? esc(r.zayif)+" testleri, sonra " : ""}diğer testler, föyler, en son videolar. Vaktin yetmezse videonun yerine föyü oku.</p>
      ${eks.slice(0, S.kmEksTum ? 999 : 6).map(x => kmEksikSatir(s, x)).join("")}${eks.length > 6 && !S.kmEksTum ? `<button class="btn sm" data-act="kmekstum">Hepsini göster (${eks.length})</button>` : ""}</div>` : `<p class="kmtamam">${icon("check","xs")} Bu bloğun bütün adımlarını bitirdin.</p>`}
  </div>`; }
const kmEksikSatir = (s, x) => `<div class="kmeks">${kmAdimHTML(s, x, x.gun, true).replace('<div class="kmat">', `<div class="kmat"><small class="faint">${x.gun}. gün · ${esc(kmBlokAdi(x.blok))}</small>`)}</div>`;
/* Durakta bloğun hata defteri yeniden açılır (koç, 12 Ara): bu blokta eklenen bütün sorular, zorluk tekrarından bağımsız */
let KM_BLOK_HD = []; /* durakta sırayla açılacak sorular */
function kmBlokHataKart(s, blok){ const K = kmK(s), oncekiDurak = (KP.gunler || []).filter(g => g.tip==="D" && g.blok < blok).map(g => g.gun).pop();
  const bas = (oncekiDurak && (K.gecis || {})[oncekiDurak]) || (K.bas ? new Date(K.bas + "T00:00:00").toISOString() : "");
  const L = soruList(S.me).filter(([,q]) => q.tekrarGunler && String(q.at||"") >= bas); KM_BLOK_HD = L.map(x => x[0]); if(!L.length) return "";
  return `<section class="bsk" aria-label="Bu bloğun hata defteri"><div class="bskh"><span class="bski" aria-hidden="true">📒</span><div class="bskt"><b>Bu bloğun hata defteri</b><small>Durakta hepsini çözüme bakmadan yeniden çöz</small></div><span class="bskn num">${L.length}</span></div>
    <div class="bsks">${L.map(([id,q])=>`<button class="bskq" data-act="sheet" data-v="soru" data-don="blok" data-id="${id}"><span class="bskimg">${q.thumb?`<img src="${q.thumb}" alt="" loading="lazy">`:`<span class="sqph">${icon("note")}</span>`}</span><span class="bskm"><b data-c="${dersKodu(q.ders||"")}">${esc(q.ders||"Soru")}</b>${q.konu?`<span>${esc(q.konu)}</span>`:""}<i>${KM_ZOR_AD[q.zorluk]||""}${q.durum==="cozuldu"?" · çözüldü":""}</i></span></button>`).join("")}</div>
    <button class="btn pri full bskgo" data-act="sheet" data-v="soru" data-don="blok" data-id="${L[0][0]}">Sırayla çöz →</button></section>`; }
function kmEksikEkran(s, blok, renk){ const eks = kmEksikler(s, blok), R = KM_RENK[renk], dk = eks.reduce((t,x)=>t+x.dk, 0), son = blok >= Math.max(...(KP.gunler||[{blok}]).map(g=>g.blok));
  const sinir = kmK(s).durum==="12" ? 300 : 480; let t = 0, n = 0; for(const x of eks){ if(n && t + x.dk > sinir) break; t += x.dk; n++; }
  const goster = S.kmEksTum ? eks : eks.slice(0, n);
  return `<div class="card kmrenk" style="--r:${R.r};--rb:${R.bg}"><p>${renk==="kirmizi" ? "Yeni bloğa geçmeden önce bu bloğun bitmeyenlerini tamamlıyoruz. Hepsi bitince ya da hazır olduğunda “Bitirdim” de; yeni blok o zaman başlar." : "Bugün yeni konu yok. Geçen bloğun bitmeyen adımlarını tamamlıyoruz. Bitince ya da hazır olduğunda “Telafiyi bitirdim” de; yeni blok o zaman başlar."}</p>
    ${eks.length ? `<b>Kalan ${eks.length} adım · ${fmtMin(dk)}</b>${eks.length > goster.length ? `<p class="muted small">Hepsi bir güne sığmaz. Bugün öncelik sırasıyla şu ${goster.length} adıma (${fmtMin(goster.reduce((a,x)=>a+x.dk,0))}) odaklan.</p>` : ""}${goster.map(x => kmEksikSatir(s, x)).join("")}${eks.length > goster.length ? `<button class="btn sm" data-act="kmekstum">Hepsini göster (${eks.length})</button>` : ""}` : `<p class="kmtamam">${icon("check","xs")} Hepsini bitirdin${son ? "." : ", yeni bloğa geçebilirsin."}</p>`}
    <button class="btn ${eks.length?"":"pri"} big" data-act="kmeksbitir">${son ? "Kampı bitir" : renk==="kirmizi" ? "Bitirdim, yeni bloğa geç" : "Telafiyi bitirdim, yeni bloğa geç"}</button></div>`; }
function kmBitisKart(s){ const toplam = Math.round(kmGunlerUyum(s, (KP.gunler||[]).map(g=>g.gun))*100);
  return `<div class="card kmrenk" style="--r:var(--good);--rb:var(--goods)"><h2>45 günü tamamladın</h2><p>Kamp boyunca uyumun <b>%${toplam}</b>. Hata defterin ve Kitaplığın sınava kadar burada.</p></div>`; }
function kmProgram(s){ const K = kmK(s), gun = +K.gun || 1, sec = S.kmPg || gun, g = kmGunVeri(sec), kilit = !!(K.kirmizi || K.telafi);
  if(!KP.gunler) return kmUstBar(s, "Program") + `<div class="page"><div class="card empty">${esc(KP.hata || "Programın açılıyor…")}</div></div>`;
  const bloklar = [...new Set(KP.gunler.map(x=>x.blok))];
  return kmUstBar(s, "Program", "45 günün haritası") + `<div class="page kmpage">
    <div class="card kmyol">${bloklar.map((b, bi) => { const G = KP.gunler.filter(x=>x.blok===b), R = (K.blok||{})[b], ilk = G[0].gun, son = G[G.length-1].gun;
      const aktif = gun >= ilk && gun <= son, gecti = gun > son, acik = S.kmBl != null ? S.kmBl === b : (g ? g.blok === b : aktif);
      const cal = G.filter(x=>x.tip!=="D" && x.gun<gun).map(x=>x.gun), o = cal.length ? kmGunlerUyum(s, cal) : 0;
      const renk = R ? R.renk : (aktif || gecti) && cal.length ? kmRenk(o) : "", yuzde = R ? R.uyum : Math.floor(o*100);
      const etiket = renk ? `<span class="kmbkr" style="--r:${KM_RENK[renk].r};--rb:${KM_RENK[renk].bg}"><i></i>${KM_RENK[renk].ad} · %${yuzde}</span>` : "";
      const alt = aktif ? (gun===son ? "Bugün durak günü" : `Durağa ${son-gun} gün · bugün ${gun}. gün`) : gecti ? (kilit && (K.kirmizi===b || K.telafi===b) ? `${ilk}–${son}. gün · eksikleri tamamlanıyor` : `${ilk}–${son}. gün · tamamlandı`) : `${ilk}–${son}. gün${bi===bloklar.length-1 ? " · 🏆 Final" : ` · ${bi}. durak sonrası açılır`}`;
      const gunler = acik ? `<div class="kmych">${G.map(x => { const u = x.gun < gun ? kmGunUyum(s, x.gun) : null, tam = u && u.oran >= .999;
          const cls = x.gun===gun ? "bu" : x.gun>gun ? "ile" : x.tip==="D" ? (R ? R.renk : "yesil") : kmRenk(u.oran);
          return `<button type="button" class="kmyg ${cls} ${x.tip==="D"?"d":""} ${x.gun===sec?"sec":""}" data-act="kmpg" data-v="${x.gun}" aria-label="${x.gun}. gün${u?`, %${Math.round(u.oran*100)}`:""}">${tam ? icon("check","xs") : x.tip==="D" ? "🏁" : x.gun}</button>`; }).join("")}</div>` : "";
      return `<div class="kmyb ${aktif?"aktif":""} ${gecti?"gecti":""}"><span class="kmyn" style="${renk?`--r:${KM_RENK[renk].r}`:""}">${gecti && renk==="yesil" ? icon("check","xs") : b}</span>
        <button type="button" class="kmyh" data-act="kmbl" data-v="${b}" aria-expanded="${acik}"><b>${b}. blok</b>${etiket}<span class="spacer"></span>${icon("chev","xs")}</button><div class="muted small">${alt}</div>${gunler}</div>`; }).join("")}</div>
    <div class="kmlej"><span><i class="kmyg yesil">${icon("check","xs")}</i>Tam</span><span><i class="kmyg yesil"></i>%80+</span><span><i class="kmyg sari"></i>%50–80</span><span><i class="kmyg kirmizi"></i>%50 altı</span><span><i class="kmyg bu"></i>Bugün</span></div>
    ${g ? `<h2 class="kmpgh" id="kmgunbas">${sec}. Gün · ${esc(g.baslik)}<small>${g.tip==="D" ? "Durak günü" : "Çalışma günü"}${g.saat ? " · " + fmtMin(Math.round(g.saat*60)) : ""}</small></h2>
      ${sec > gun || (kilit && sec >= gun) ? `<p class="muted small" style="margin:0 4px">${kilit && sec >= gun ? "Önce geçen bloğun eksiklerini bitir; bu gün sonra açılacak." : "Bu gün henüz açılmadı; neler olduğunu görebilirsin, işaretlemeyi o gün yaparsın."}</p>` : ""}${kmBolumHTML(s, g, kilit ? sec < gun : sec <= gun)}` : ""}
  </div>`; }
function kmYahyaKart(){ kdIzle(); const y = KD.ozet && KD.ozet.ogrYeni;
  return `<button class="card kmdesk ${y?"kmdyeni":""}" data-act="go" data-v="destek"><img src="/yahya.jpg" alt="" width="42" height="42" class="kmdesi"><div><b>Yahya'ya sor <span class="kmdesb">Kamp asistanı</span></b><small>${y ? `<b style="color:var(--good)">Zekeriya Hoca sana yazdı</b> · okumak için dokun` : "Programın ya da uygulamayla ilgili takıldığın her şeyi sor. Konuşmaları Zekeriya Hoca da görür."}</small></div>${y ? `<span class="kybadge">${y}</span>` : icon("chev","sm")}</button>`; }
/* Destek asistanı (Claude): sohbet bu cihazda saklanır, son 10 mesaj bağlam olarak gider */
const KD = { m:null, yuk:false, kalan:null, srv:null, ozet:null, un:null };
/* Öğrenci: Yahya konuşması sunucuda (destekMesaj/{uid}); koçun yazdıkları da buradan gelir */
function kdIzle(){ if(KD.un || !S.me || A()) return;
  const u1 = onSnapshot(doc(fdb,"destekMesaj",S.me), d => { KD.srv = d.exists() ? (d.data().m || []) : []; if(!KD.yuk && (S.view==="destek" || S.view==="home")) render(true); }, ()=>{});
  const u2 = onSnapshot(doc(fdb,"destek",S.me), d => { KD.ozet = d.exists() ? d.data() : null;
    if(S.view==="destek" && KD.ozet && KD.ozet.ogrYeni) updateDoc(doc(fdb,"destek",S.me), new FieldPath("ogrYeni"), 0).catch(()=>{});
    if(!KD.yuk && S.view==="home") render(true); }, ()=>{});
  KD.un = () => { u1(); u2(); }; }
/* Sohbet bu cihazda kişi ve role göre ayrı saklanır (koç ve öğrenci aynı cihazda girse de karışmaz) */
const kdAnahtar = () => "zk-destek-" + (A() ? "koc" : "ogr") + "-" + (S.me || "");
function kdYukle(){ if(KD.m && KD.sahip === kdAnahtar()) return; KD.sahip = kdAnahtar(); try{ KD.m = JSON.parse(localStorage.getItem(KD.sahip) || "[]"); }catch(e){ KD.m = []; } if(!Array.isArray(KD.m)) KD.m = []; KD.kalan = null; }
function kdKaydet(){ try{ localStorage.setItem(KD.sahip || kdAnahtar(), JSON.stringify(KD.m.slice(-40))); }catch(e){} }
/* Asistan cevaplarını balonlara böl (gönderirken görünen balonlarla aynı) */
const kdGenis = L => L.flatMap(m => m.r==="a" ? kdBol(m.t).map(t => ({...m, t})) : [m]);
function kdListe(L, koc, ogrAd){ const sonU = L.map(y => y.r).lastIndexOf("u");
  return L.map((m, x) => m.r==="k" ? `<div class="kddm a kdkoc"><img src="/zekeriya.jpg" alt="" width="30" height="30"><div><small class="kdkim">Zekeriya Hoca</small>${m.ses ? kdSesHTML(m) : ""}${m.t ? esc(m.t).replace(/\n/g,"<br>") : ""}${ogrAd && m.at ? `<small class="kdsaat">${esc(kdSaat(m.at))}</small>` : ""}</div></div>`
    : `<div class="kddm ${m.r}">${m.r==="a" ? `<img src="/yahya.jpg" alt="" width="30" height="30">` : ""}<div>${ogrAd && m.r==="u" ? `<small class="kdkim">${esc(ogrAd)}</small>` : ""}${esc(m.t).replace(/\n/g,"<br>")}${ogrAd && m.at ? `<small class="kdsaat">${esc(kdSaat(m.at))}</small>` : ""}</div></div>${m.r==="u" && m.h ? `<small class="kdgor kdhoca">${ogrAd ? "Sana yazdı" : "Zekeriya Hoca'ya gitti"}</small>` : m.r==="u" && !ogrAd && (m.gor || !KD.yuk) && x === sonU ? `<small class="kdgor">Görüldü</small>` : ""}`).join(""); }
/* Koçun sesli mesajı: ses ayrı belgede (destekSes/{id}); konuşmada yalnız kimliği durur, açılınca bir kez indirilir */
const KDSES = {};
function kdSesHTML(m){ const u = KDSES[m.ses];
  if(u === undefined){ KDSES[m.ses] = null; getDoc(doc(fdb,"destekSes",m.ses)).then(d => { KDSES[m.ses] = d.exists() ? d.data().url : ""; render(true); }).catch(() => { KDSES[m.ses] = ""; render(true); }); }
  return `<div class="msgses kdses"><span class="msgsesic">${MIK_SVG}</span>${u ? `<audio controls preload="metadata" src="${u}"></audio>` : `<span class="small muted" style="flex:1">${u === "" ? "Ses açılamadı" : "Sesli mesaj yükleniyor…"}</span>`}${m.sn ? `<small class="num">${clock(m.sn)}</small>` : ""}</div>`; }
/* Koç: Yahya konuşmasında öğrenciye sesli mesaj (mesajlaşmadaki kayıtla aynı ayarlar, en fazla 2 dk) */
const KYSES = { kayit:null, gonderiyor:false };
async function kySesBasla(){ if(KYSES.kayit || KYSES.gonderiyor) return;
  if(!navigator.mediaDevices || !window.MediaRecorder){ toast("Bu cihazda ses kaydı desteklenmiyor"); return; }
  let akis; try{ akis = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true}}); }catch(e){ toast("Mikrofon izni verilmedi"); return; }
  const tip = ["audio/webm;codecs=opus","audio/mp4","audio/webm","audio/ogg;codecs=opus"].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || "";
  const rec = new MediaRecorder(akis, {...(tip?{mimeType:tip}:{}), audioBitsPerSecond:24000}), parca = [];
  rec.ondataavailable = e => { if(e.data && e.data.size) parca.push(e.data); };
  KYSES.kayit = {rec, akis, parca, bas:Date.now(), sn:0, tip:rec.mimeType||tip||"audio/webm", uid:KY.uid};
  KYSES.kayit.zam = setInterval(() => { if(!KYSES.kayit) return; KYSES.kayit.sn = Math.floor((Date.now()-KYSES.kayit.bas)/1000); const el = $("#kySure"); if(el) el.textContent = clock(KYSES.kayit.sn); if(KYSES.kayit.sn >= SES_MAX) kySesBitir(true); }, 250);
  rec.start(1000); render(); }
function kySesBitir(gonder){ const k = KYSES.kayit; if(!k) return; KYSES.kayit = null; clearInterval(k.zam);
  k.rec.onstop = async () => { k.akis.getTracks().forEach(t => t.stop()); render();
    if(!gonder) return; const sn = Math.max(1, Math.round((Date.now()-k.bas)/1000));
    const blob = new Blob(k.parca, {type:k.tip}); if(blob.size > 650000){ toast("Kayıt çok uzun, daha kısa bir mesaj kaydet"); return; }
    const url = await new Promise((ok,no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
    KYSES.gonderiyor = true; render();
    try{ await callFn("kocDestekYaz", {uid:k.uid, metin:"", ses:{url, sn}}); toast("Sesli mesaj gönderildi"); }catch(e){ toast("Sesli mesaj gönderilemedi: " + (e.message||"")); }
    KYSES.gonderiyor = false; render(); setTimeout(kdAsagi, 80); };
  try{ k.rec.stop(); }catch(e){ k.akis.getTracks().forEach(t => t.stop()); render(); } }
const kdSaat = s => { const d = new Date(s); if(isNaN(d)) return ""; const g = iso(d) === takvimGunu() ? "" : d.toLocaleDateString("tr-TR",{day:"numeric",month:"short"})+" "; return g + d.toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"}); };
/* Koç: Yahya gelen kutusu (öğrenci bazlı konuşmalar) ve kişisel asistan sekmesi */
const KY = { L:null, un:null, m:null, tun:null, uid:"", sekme:"ogr" };
function kyIzle(){ if(KY.un) return; KY.un = onSnapshot(collection(fdb,"destek"), q => { KY.L = q.docs.map(d => ({id:d.id, ...d.data()})).filter(x => x.at).sort((a,b) => (b.at||"").localeCompare(a.at||"")); if(/^yahya|^ozet$|^kamp$/.test(S.view)) render(true); }, ()=>{ KY.L = []; }); }
const KY_ET = {program:"Program", uygulama:"Uygulama", motivasyon:"Motivasyon", teknik:"Teknik", sikayet:"Şikâyet", ozel:"Özel", iade:"İade", kriz:"Kriz", diger:"Diğer"};
function kyYahya(){ kyIzle(); const L = KY.L || [], yeni = L.reduce((t,x) => t + (+x.kocYeni||0), 0);
  const ust = topbar(`<button class="iconbtn" data-act="go" data-v="kamp" aria-label="Geri">${icon("back")}</button><img src="/yahya.jpg" alt="" width="34" height="34" class="kdav"><div class="kdbas"><h1 class="ttl">Yahya</h1><small>Öğrenci konuşmaları ve kişisel asistanın</small></div>`);
  const seg = `<div class="seg kyseg"><button data-act="kysekme" data-v="ogr" aria-pressed="${KY.sekme!=="asistan"}">Öğrenci konuşmaları${yeni?` <span class="kybadge">${yeni}</span>`:""}</button><button data-act="kysekme" data-v="asistan" aria-pressed="${KY.sekme==="asistan"}">Yahya'ya sor</button></div>`;
  if(KY.sekme==="asistan") return kmDestek({name:"Zekeriya"}).replace('<div class="page kmdes">', `<div class="page kmdes">${seg}`);
  const satir = x => { const onem = x.onemli && x.onemli >= (x.kocOkudu || ""), et = x.sonEtiket && KY_ET[x.sonEtiket];
    return `<button class="kyrow ${x.kocYeni?"yeni":""}" data-act="kyac" data-v="${esc(x.id)}"><span class="kyav">${esc((x.name||"?").trim().charAt(0).toUpperCase())}</span>
      <div class="kytx"><div class="kyh"><b>${esc(x.name||"Öğrenci")}</b>${onem ? `<span class="kyonem">Önemli</span>` : ""}<span class="kyzaman">${esc(kdSaat(x.at))}</span></div>
      <div class="kys"><span>${x.sonR==="k" ? "Sen: " : ""}${esc(x.sonMesaj||"")}</span>${et ? `<em class="kmket">${et}</em>` : ""}${x.kocYeni ? `<span class="kybadge">${x.kocYeni}</span>` : ""}</div></div></button>`; };
  return `${ust}<div class="page kmdes kyg">${seg}
    ${KY.L == null ? `<p class="muted small">Yükleniyor…</p>` : L.length ? `<div class="card kyliste">${L.map(satir).join("")}</div>` : `<div class="card empty">Henüz Yahya ile konuşan öğrenci yok.</div>`}
    <p class="faint small" style="text-align:center;margin:0">Bir konuşmaya dokununca öğrencinin Yahya ile bütün yazışmasını görürsün; istersen sen de yazabilirsin. Senin mesajın öğrencide senin fotoğrafınla görünür.</p></div>`; }
function kyKonusma(){ kyIzle(); if(!KMK.ogr && !KMK.yuk) kmkYukle(); const id = KY.uid, x = (KY.L||[]).find(o => o.id===id) || {}, ad = x.name || "Öğrenci";
  if(KY.tuid !== id){ if(KY.tun) KY.tun(); KY.m = null; KY.tuid = id; KY.tun = onSnapshot(doc(fdb,"destekMesaj",id), d => { KY.m = d.exists() ? (d.data().m||[]) : []; if(S.view==="yahyaogr") render(true); setTimeout(kdAsagi, 50); }, ()=>{ KY.m = []; }); }
  if(x.kocYeni) updateDoc(doc(fdb,"destek",id), new FieldPath("kocYeni"), 0, new FieldPath("kocOkudu"), nowISO()).catch(()=>{});
  return `${topbar(`<button class="iconbtn" data-act="go" data-v="yahya" aria-label="Geri">${icon("back")}</button><span class="kyav">${esc(ad.trim().charAt(0).toUpperCase())}</span><div class="kdbas"><h1 class="ttl">${esc(ad)}</h1><small>Yahya ile konuşması</small></div>`, `<button class="btn sm" data-act="kmkdetay" data-id="${esc(id)}">Kart</button>`)}
  <div class="page kmdes">
    ${KY.m == null ? `<p class="muted small">Yükleniyor…</p>` : KY.m.length ? kdListe(kdGenis(KY.m), true, firstName(ad)) : `<div class="card empty">Henüz mesaj yok.</div>`}
    ${KYSES.kayit ? `<div class="kdform kykayit"><button type="button" class="iconbtn" data-act="kysesiptal" aria-label="Kaydı iptal et">${icon("trash","sm")}</button><span class="kayitnokta"></span><b class="num" id="kySure">${clock(KYSES.kayit.sn||0)}</b><span class="faint small" style="flex:1">Kaydediliyor… (en fazla 2 dk)</span><button type="button" class="btn pri" data-act="kysesgonder">Gönder</button></div>`
      : `<form class="kdform" data-kd="koc"><textarea name="t" rows="2" maxlength="1500" placeholder="${esc(firstName(ad))}'e yaz… (senin fotoğrafınla görünür)"></textarea><button type="button" class="iconbtn kymik" data-act="kysesbasla" aria-label="Sesli mesaj kaydet" title="Sesli mesaj" ${KYSES.gonderiyor?"disabled":""}>${MIK_SVG}</button><button class="btn pri" ${KYSES.gonderiyor?"disabled":""}>${KYSES.gonderiyor ? "Gönderiliyor…" : "Gönder"}</button></form>`}
  </div>`; }
async function kyGonder(t){ t = String(t||"").trim(); if(!t || !KY.uid) return;
  try{ await callFn("kocDestekYaz", {uid:KY.uid, metin:t}); toast("Gönderildi"); }catch(e){ toast("Gönderilemedi: " + (e.message||"")); } }
function kmDestek(s){ kdYukle(); const koc = A(); if(!koc){ kdIzle(); if(KD.ozet && KD.ozet.ogrYeni){ KD.ozet.ogrYeni = 0; updateDoc(doc(fdb,"destek",S.me), new FieldPath("ogrYeni"), 0).catch(()=>{}); } }
  const oneri = koc ? ["Bugün kimlerin önemli bir sorunu var?", "Kırmızı ya da telafideki öğrenciler kim?", "Son günlerde en çok neye takılıyorlar?", "Kimler birkaç gündür ilerlemiyor?"] : ["Bugün neler kaldı, hangisinden başlayayım?", "Sarı blok ne demek, telafi günü nasıl işliyor?", "Föyü nasıl açarım?", "Hata defterine soru nasıl eklerim?"];
  const son = [...KD.m].reverse().find(m => m.r==="u");
  return `${topbar(`<button class="iconbtn" data-act="go" data-v="${koc?"kamp":"home"}" aria-label="Geri">${icon("back")}</button><img src="/yahya.jpg" alt="" width="34" height="34" class="kdav"><div class="kdbas"><h1 class="ttl">Yahya</h1><small>${koc ? "Kişisel kamp asistanın" : "Kamp Programı Destek Asistanı"}</small></div>`, koc && KD.m.length ? `<button class="btn sm" data-act="kdtemizle">Temizle</button>` : "")}
  <div class="page kmdes">
    ${koc ? "" : `<p class="kdgiz">${icon("eye","xs")} Bu konuşmaları Zekeriya Hoca da okur ve sorunlarınla bizzat ilgilenir.</p>`}
    <div class="kddm a"><img src="/yahya.jpg" alt="" width="30" height="30"><div>${koc ? `Merhaba Hocam! Kamp öğrencilerinin durumunu ve bana anlattıkları sorunları takip ediyorum. Kimin takıldığını, kimin geride kaldığını ya da bir öğrencinin ne sorduğunu sorabilirsin. Önemli bir şey olduğunda sana bildirim de gönderiyorum.` : `Merhaba${s.name?`, ${esc(firstName(s.name))}`:""}! Ben <b>Yahya</b>. Programla, bloklarla, föylerle ya da uygulamayla ilgili takıldığın her şeyi bana yazabilirsin. Soru çözümü için ZEK AI'ı kullan.`}</div></div>
    ${kdListe(koc ? KD.m : (KD.yuk || !KD.srv ? KD.m : kdGenis(KD.srv)), koc)}
    ${KD.yuk && KD.yazi ? `<div class="kddm a kdyz"><img src="/yahya.jpg" alt="" width="30" height="30"><div><span class="kdnok"><i></i><i></i><i></i></span><small>Yahya yazıyor…</small></div></div>` : ""}
    ${!(koc ? KD.m : (KD.srv || KD.m)).length ? `<div class="pills">${oneri.map(o => `<button type="button" class="btn sm" data-act="kdoneri" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div>` : ""}
    
    <form class="kdform" data-kd="form"><textarea name="t" rows="2" maxlength="1000" placeholder="${koc ? "Yahya'ya sor…" : "Sorunu yaz…"}" ${KD.yuk?"disabled":""}></textarea><button class="btn pri" ${KD.yuk?"disabled":""}>Gönder</button></form>
    ${KD.kalan != null && !koc ? `<p class="faint small" style="text-align:center;margin:0">Bugün ${KD.kalan} soru hakkın kaldı</p>` : ""}
  </div>`; }
/* Gerçekçi akış: mesaj önce "görüldü", sonra "yazıyor…"; uzun cevap 2-4 balona bölünür, her balon boyuna göre gecikir */
const kdBekle = ms => new Promise(ok => setTimeout(ok, ms));
const kdSure = t => { const n = String(t).length, r = Math.random(); return n < 90 ? 3000 + r*2000 : n < 200 ? 6000 + r*4000 : Math.min(20000, 12000 + r*8000); };
function kdBol(t){ const P = String(t).split(/\n\s*\n/).map(x => x.trim()).filter(Boolean); const out = [];
  /* Cümle sonu: nokta/ünlem/soru + boşluk + büyük harf ya da tırnak ("9. gün", "1. blok" gibi sıra sayıları bölünmez) */
  for(const p of P){ const C = p.replace(/([.!?…]["”']?)\s+(?=["“'(]?[A-ZÇĞİÖŞÜ])/g, "$1\u0001").split("\u0001").filter(Boolean); /* DİKKAT: (?<=…) yazma; iOS 16.4 öncesinde uygulamanın TAMAMI açılmaz (30 Aralık 2026) */ if(C.length <= 3) out.push(p); else for(let k = 0; k < C.length; k += 2) out.push(C.slice(k, k+2).join(" ").trim()); }
  while(out.length > 4){ const a = out.pop(); out[out.length-1] += " " + a; } return out.length ? out : [String(t)]; }
async function kdGonder(t){ t = String(t||"").trim(); if(!t || KD.yuk) return; kdYukle();
  if(!A() && KD.srv) KD.m = kdGenis(KD.srv).map(m => ({r:m.r, t:m.t, at:m.at}));
  const u = {r:"u", t}; KD.m.push(u); KD.yuk = true; KD.yazi = false; kdKaydet(); render(); kdAsagi();
  const bas = Date.now(); let cevap; const nesil = KD.nesil = (KD.nesil||0) + 1, gitti = () => KD.nesil !== nesil || !KD.m;
  const koc = A();
  let sessiz = false;
  const istek = callFn(koc ? "yahyaKoc" : "destekSor", {mesajlar: KD.m.filter(m => m.r!=="k").slice(-10).map(m => ({r:m.r, t:m.t}))}).then(r => { cevap = r.cevap; sessiz = !!r.sessiz; KD.kalan = r.kalan; })
    .catch(e => { cevap = e && e.message && !/internal/i.test(e.message) ? e.message : "Şu an bağlanamadım. Biraz sonra tekrar dener misin?"; });
  await kdBekle(900 + Math.random()*1200); if(gitti()) return; u.gor = 1; KD.yazi = true; render(); kdAsagi();
  await istek; if(gitti()) return;
  if(sessiz){ u.h = 1; KD.yuk = false; KD.yazi = false; kdKaydet(); render(); kdAsagi(); return; } /* Hoca'ya yazılmış: Yahya araya girmez */
  const parca = koc ? [cevap] : kdBol(cevap); /* koça bekleme yok, tek balon */
  for(const [k, p] of parca.entries()){
    const sure = koc ? 0 : kdSure(p) - (k === 0 ? Date.now() - bas : 0); if(k > 0){ KD.yazi = false; render(); await kdBekle(600 + Math.random()*900); KD.yazi = true; render(); kdAsagi(); }
    if(sure > 0) await kdBekle(k === 0 ? sure : Math.min(sure, 2000 + Math.random()*4000));
    if(gitti()) return; KD.m.push({r:"a", t:p}); kdKaydet(); render(); kdAsagi(); }
  KD.yuk = false; KD.yazi = false; kdKaydet(); render(); kdAsagi(); }
function kdAsagi(){ setTimeout(()=>window.scrollTo({top:document.body.scrollHeight, behavior:"smooth"}), 30); }
function kmDaha(s){ const K = kmK(s);
  return `${topbar(`<h1 class="ttl">Daha Fazla</h1>`)}<div class="page">
    <div class="card note"><span class="av">${esc(initials(s.name||"?"))}</span><div><b>${esc(s.name||"")}</b><div class="muted small">45 Günde TYT · ${K.durum==="12"?"12. sınıf":"Mezun"} · ${K.kitap==="bs"?"Bilgi Sarmal":"Acil Matematiğin İlacı"}</div><div class="faint small">@${esc(s.kullanici||"")}</div></div></div>
    ${kmYahyaKart()}
    ${pushCard()}
    <div class="card">
      ${aiAcik(S.me) ? `<button class="row" data-act="go" data-v="socoz"><span class="ri zkav"><img src="/zekai.webp" alt="" width="36" height="36"></span><div><div class="rt">ZEK AI soru çözüm</div><div class="rs">Takıldığın sorunun fotoğrafını çek</div></div><span class="rx">${icon("chev","sm")}</span></button>` : ""}
      <button class="row" data-act="go" data-v="kronometre"><span class="ri">${icon("timer","sm")}</span><div><div class="rt">Kronometre</div><div class="rs">Çalışma süreni tut, haftalık grafiğini gör</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="go" data-v="sorular"><span class="ri" style="background:var(--goods);color:var(--good)">${icon("checkc","sm")}</span><div><div class="rt">Hata defteri</div><div class="rs">Yanlışların zor, orta, kolay diye birikir ve zamanı gelince geri gelir</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="go" data-v="kitap"><span class="ri" style="background:var(--acs);color:var(--ac)">${icon("book","sm")}</span><div><div class="rt">Kitaplığım</div><div class="rs">Hediye e-kitapların</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="go" data-v="havuz"><span class="ri" style="background:var(--acs);color:var(--ac)">${icon("note","sm")}</span><div><div class="rt">Soru havuzu</div><div class="rs">Durak günlerindeki karışık sorular için</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="go" data-v="grup"><span class="ri" style="background:var(--goods);color:var(--good)">${icon("user","sm")}</span><div><div class="rt">Sanal sınıf</div><div class="rs">Birlikte çalış, haftanın ilk 5'i</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="kmsurum"><span class="ri">${icon("edit","sm")}</span><div><div class="rt">Durum ve kitap seçimi</div><div class="rs">${K.durum==="12"?"12. sınıf":"Mezun"} · ${K.kitap==="bs"?"Bilgi Sarmal":"Acil Matematiğin İlacı"}</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="sheet" data-v="tema"><span class="ri">${icon("palette","sm")}</span><div><div class="rt">Görünüm</div><div class="rs">Açık / koyu mod ve tema rengi</div></div><span class="rx">${icon("chev","sm")}</span></button>
      <button class="row" data-act="logout"><span class="ri">${icon("logout","sm")}</span><div><div class="rt">Çıkış yap</div><div class="rs">“Beni hatırla” bu cihazda sıfırlanır</div></div></button>
    </div><p class="proto">Zekacademy · 45 Günde TYT</p></div>`; }

/* ---------- İşlemler ---------- */
function kmYaz(f){ const s = st(); if(!s) return; s.kamp = JSON.parse(JSON.stringify(kmK(s))); f(s.kamp); persistDoc(KOL(), S.me); render(); }
function kmIsle(gun, id, deger){ kmYaz(K => { K.adim = K.adim || {}; K.adim[gun] = K.adim[gun] || {}; if(deger) K.adim[gun][id] = deger; else delete K.adim[gun][id]; }); }
function kmAct(a, b, v){ const s = st(); if(!s || !KAMP()) return false;
  switch(a){
    case "kmtsec": if(b.dataset.k==="d") S.kmTd = v; else S.kmTk = v; render(); return true;
    case "kmbasla": { const d = S.kmTd || kmK(s).durum, nt = S.kmTnet ?? kmK(s).matNet, k = nt !== undefined && nt !== "" ? kmNetKitap(nt) : (S.kmTk || kmK(s).kitap); if(!d || !k) return true; const K0 = kmK(s), ilk = !K0.bas && !K0.temel, yeni = KM_SURUM[d+"|"+k], temel = ilk && nt !== undefined && nt !== "" && +nt < KM_TEMEL_NET;
      const yaz = (sifirla) => { kmYaz(K => { K.durum = d; K.kitap = k; K.surum = yeni; if(nt !== undefined && nt !== "") K.matNet = +nt; if(ilk && temel){ K.temel = {gun:1, bas:today(), adim:{}, gecis:{}}; } else if(ilk){ K.bas = today(); K.gun = 1; } if(sifirla){ K.adim = {}; } }); S.kmSecim = false; KP.surum = null; S.view = "home"; window.scrollTo(0,0); toast(ilk && temel ? "Temel Atma'nın 1. günü başladı. Kolay gelsin!" : ilk ? "1. Gün başladı. Kolay gelsin!" : "Programın güncellendi"); };
      if(!ilk && K0.surum && K0.surum !== yeni && Object.keys(K0.adim||{}).length) return kmOnay("Programın değişecek", `Yeni programda adımlar farklı olduğu için bugüne kadarki işaretlerin sıfırlanır. ${+K0.gun||1}. günde kalırsın.`, "Değiştir", () => yaz(true)), true;
      yaz(false); return true; }
    case "kmsurum": S.kmTd = kmK(s).durum; S.kmTk = kmK(s).kitap; S.kmSecim = true; window.scrollTo(0,0); render(); return true; /* seçim yalnız bellekte açılır; kayda "Kampa başla"/"Kaydet" ile yazılır */
    case "kmsecvazgec": S.kmSecim = false; render(); return true;
    case "kmtisle": kmTemelIsle(b.dataset.id); return true;
    case "kmtgun": S.kmTg = +b.dataset.v || null; render(); window.scrollTo(0,0); return true;
    case "kmvd": S.kmvd = b.dataset.v; S.kmvh = ""; render(); return true;
    case "kmvh": S.kmvh = b.dataset.v; render(); return true;
    case "kmtgec": kmTemelGec(s); return true;
    case "kmtatla": kmOnay("Temel Atma'yı geç", "Temel Atma'yı bırakıp 45 Günde TYT kampının 1. gününe geçiyorsun. Bu geri alınamaz. Matematik netin gerçekten 5'in altındaysa önce Temel Atma'yı bitirmeni öneririm.", "Geç", () => { kmYaz(K2 => { const T2 = K2.temel; if(!T2) return; T2.bitti = today(); T2.atla = today(); K2.bas = today(); K2.gun = 1; }); S.kmTg = null; window.scrollTo(0,0); toast("45 Günde TYT'nin 1. günü başladı."); }); return true; /* 17 Ara 2026: netini yanlış girenler için (koç) */
    case "kmkitapbekle": kmYaz(K => { if(!K.kitapBekle) K.kitapBekle = nowISO(); }); toast("Tamam. Kitapların gelince Kampa başla'ya bas, 1. gün o gün başlar."); return true;
    case "kmyeniden": KP.hataAt = 0; KP.surum = null; render(); return true;
    case "kmfoyindir": { const [kod, dosya] = String(v||"").split("/"); if(kod && dosya) kmFoyIndir(kod, dosya); return true; }
    case "kmfoyac": { const [kod, dosya] = String(v||"").split("/"), bas = String(b.dataset.t||"").replace(/^Föy: /, "").replace(/^Sosyal: (.+?\)).*$/s, "$1"); if(!kod || !dosya) return true;
      /* Föyün konusu Hızlı Tekrar'da varsa uygulama sayfası olarak açılır (koçluktaki gibi); PDF "Föyü aç (PDF)" düğmesinde. Yoksa PDF açılır. */
      const k = kmFoyKonu(kod, dosya); if(k){ HT.foy = {kod, dosya, baslik:bas, ders:k.ders, don:S.view, y:window.scrollY}; HT.ders = k.ders; htAc(); S.view = "hizli"; htHedef(k.id); return true; }
      toast("Föyün hazırlanıyor…"); kitapIndir(kod, dosya, bas); return true; }
    case "kmtbasla": { const gun = +b.dataset.g, id = b.dataset.id, x = kmAdimlar(kmGunVeri(gun)).find(y => y.id===id); if(!x) return true;
      const s0 = st(); if(s0 && s0.timer){ const r = sayacDurdur(false); if(r.added>0) toast(`Önceki sayaç durdu · +${fmtMin(r.added)}`); }
      const kod = KM_DERS_KOD[x.ders] || "";
      sayacBaslat({start:Math.round(simdi()), cihaz:cihazTur(), cid:CIHAZ, ...(kod?{ders:kod}:{}), km:{gun, id}}); render(); toast("Kronometre başladı · bitince adımı işaretlemeyi unutma"); return true; }
    case "kmisle": { const gun = +b.dataset.g, id = b.dataset.id, x = kmAdimlar(kmGunVeri(gun)).find(y => y.id===id); if(!x) return true;
      const i = kmIsaret(s, gun, id);
      if(i && typeof i === "object"){ sheet(`<h3>Test sonucun</h3><p class="muted small" style="margin:0">${esc(x.metin)}</p><p>${i.t?i.t+" test · ":""}${i.d||0} doğru · ${i.y||0} yanlış · ${i.b||0} boş</p>${i.y ? `<button type="button" class="btn full kmhdbtn" data-act="kmhdgit">${icon("checkc","sm")} Hata Defteri'ne git</button>` : ""}<div class="acts"><button type="button" class="btn" data-act="kmisaretsil" data-g="${gun}" data-id="${id}">İşareti kaldır</button><button type="button" class="btn pri" data-act="kmtestduzen" data-g="${gun}" data-id="${id}">Düzenle</button></div>`); return true; }
      if(i){ kmIsle(gun, id, null); return true; }
      if(x.tur==="test"){ openSheet("kmtest", b); return true; }
      kmSayacKapat(gun, id); kmIsle(gun, id, 1); return true; }
    case "kmhdgit": closeSheet(); DF.acik = false; DFT.acik = false; S.view = "sorular"; render(); window.scrollTo(0,0); return true;
    case "kmisaretsil": closeSheet(); kmIsle(+b.dataset.g, b.dataset.id, null); return true;
    case "kmtestduzen": closeSheet(); setTimeout(()=>openSheet("kmtest", b), 0); return true;
    case "kmtestatla": closeSheet(); kmSayacKapat(+b.dataset.g, b.dataset.id); kmIsle(+b.dataset.g, b.dataset.id, 1); return true;
    case "kmpg": S.kmPg = +v; S.kmBl = null; render(); setTimeout(()=>{ const h = document.getElementById("kmgunbas"); if(h) h.scrollIntoView({behavior:"smooth", block:"start"}); }, 30); return true;
    case "kmbl": { const su = S.kmBl != null ? S.kmBl : (kmGunVeri(S.kmPg || kmK(s).gun || 1) || {}).blok; S.kmBl = su === +v ? -1 : +v; if(S.kmBl > 0){ const ilk = (KP.gunler||[]).find(g => g.blok === S.kmBl); const gun0 = +kmK(s).gun || 1; if(ilk) S.kmPg = ilk.blok === (kmGunVeri(gun0)||{}).blok ? gun0 : ilk.gun; } render(); return true; }
    case "kmpgac": S.kmPg = +v; S.kmBl = null; S.view = "kprogram"; render(); window.scrollTo(0,0); return true;
    case "kmekstum": S.kmEksTum = true; render(); return true;
    case "kmdemovid": sheet(`<h3>Demo program</h3><p class="muted">Bu demodaki program örnek. Gerçek kampta bu buton, o adımın YouTube videosunu (programda yazan hoca ve süreyle) doğrudan açar.</p><div class="acts"><button type="button" class="btn pri" data-close>Tamam</button></div>`); return true;
    case "kmgec": { const K = kmK(s), gun = K.gun || 1, g = kmGunVeri(gun), u = kmGunUyum(s, gun);
      const gec = () => { const sonraki = gun + 1, r = g && g.tip==="D" ? kmBlokSonuc(s, g.blok) : null, eks = r ? kmEksikler(s, g.blok).length : 0;
        const son = gun >= kmSonGun(), durum = son ? "" : r && eks && r.renk==="kirmizi" ? "kirmizi" : r && eks && r.renk==="sari" ? "sari" : "";
        kmYaz(X => { X.gecis = {...(X.gecis||{}), [gun]: nowISO()}; X.gun = sonraki; if(durum==="kirmizi") X.kirmizi = g.blok; else if(durum==="sari") X.telafi = g.blok; });
        S.kmEksTum = false; S.kmPg = null; window.scrollTo(0,0);
        toast(son ? "Kampı tamamladın, tebrikler!" : durum==="kirmizi" ? "Önce bu bloğun eksiklerini bitiriyoruz" : durum==="sari" ? "Bugün telafi günü" : g && g.tip==="D" ? "Yeni blok başladı" : `${sonraki}. Gün açıldı`); };
      if(u.adet - u.biten > 0) return kmOnay(`${u.adet - u.biten} adım bitmedi`, g && g.tip==="D" ? "Yine de geçersen kalanlar eksik olarak kalır." : "Yine de geçersen bugünün bitmeyenleri blok uyumunu düşürür ve durak günündeki “Yetişmeyen dersler” saatine kalır.", "Yine de geç", gec, "Günü bitirmeye dön"), true;
      gec(); return true; }
    case "kmeksbitir": { const K = kmK(s), blok = K.kirmizi || K.telafi, kalan = kmEksikler(s, blok).length;
      const bitir = () => { kmYaz(X => { X.kirmizi = null; X.telafi = null; }); S.kmEksTum = false; window.scrollTo(0,0); toast(kmGunVeri(+K.gun||1) ? "Yeni blok başladı" : "Kampı tamamladın, tebrikler!"); };
      if(kalan) return kmOnay(`${kalan} adım kaldı`, "Bu bloğun bitmeyenleri var. Yine de yeni bloğa geçebilirsin, ama eksikler kapanmadan geçmemeni öneririm.", "Yine de geç", bitir), true;
      bitir(); return true; }
  }
  return false; }
function kmOnay(baslik, metin, buton, f, geri){ sheet(geri ? `<h3>${esc(baslik)}</h3><p class="muted">${esc(metin)}</p><div class="acts"><button type="submit" class="btn">${esc(buton)}</button><button type="button" class="btn pri" data-close>${esc(geri)}</button></div>` : `<h3>${esc(baslik)}</h3><p class="muted">${esc(metin)}</p><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button type="submit" class="btn pri">${esc(buton)}</button></div>`, ()=>{ closeSheet(); f(); }); }
/* Adımın kronometresi açıksa durdurur ve süreyi kaydeder (adım bitti işaretlenince) */
function kmSayacKapat(gun, id){ const s = st(); if(s && s.timer && s.timer.km && s.timer.km.gun===gun && s.timer.km.id===id){ const r = sayacDurdur(false); if(r.added>0) toast(`+${fmtMin(r.added)} kaydedildi`); } }
function kmTestSheet(el){ const gun = +el.dataset.g, id = el.dataset.id, x = kmAdimlar(kmGunVeri(gun)).find(y => y.id===id); if(!x) return;
  const n = (x.metin.match(/ortalama (\d+) test/) || [])[1], o = kmIsaret(st(), gun, id), e = o && typeof o === "object" ? o : {};
  sheet(`<h3>Test sonucun</h3><p class="muted small" style="margin:0">${esc(x.metin)}</p>
    <div class="kmdybf">${n ? `<label>Kaç test<input name="t" type="number" min="1" max="20" inputmode="numeric" value="${e.t || n}"></label>` : ""}<label>Doğru<input name="d" type="number" min="0" max="400" inputmode="numeric" placeholder="0" value="${e.d ?? ""}"></label><label>Yanlış<input name="y" type="number" min="0" max="400" inputmode="numeric" placeholder="0" value="${e.y ?? ""}"></label><label>Boş<input name="b" type="number" min="0" max="400" inputmode="numeric" placeholder="0" value="${e.b ?? ""}"></label></div>
    <p class="faint small" style="margin-bottom:0">Kaydettikten sonra yanlışlarını Hata Defteri'ne eklersin.</p>
    <div class="acts"><button type="button" class="btn" data-act="kmtestatla" data-g="${gun}" data-id="${id}">Sonuç girmeden işaretle</button><button type="submit" class="btn pri">Kaydet</button></div>`,
    fd => { const v = k => Math.max(0, Math.min(400, Math.round(num(fd.get(k))||0))); const r = { d:v("d"), y:v("y"), b:v("b") }; if(n) r.t = Math.min(20, v("t")) || +n;
      const ust = (r.t || +n || 3) * 40; if(r.d + r.y + r.b > ust){ toast(`Toplam ${r.d+r.y+r.b} soru çok fazla görünüyor; sayıları kontrol et`); return; }
      closeSheet(); kmSayacKapat(gun, id); kmIsle(gun, id, r.d+r.y+r.b ? r : 1);
      if(r.y > 0) setTimeout(() => kmHataDefteriSor(r.y), 350); }); }
/* Test sonucunda yanlış varsa: Hata Defteri'ne geçiş (yanlışları fotoğrafıyla eklemek için) */
function kmHataDefteriSor(y){ sheet(`<div class="kmhds"><span class="kmhdi">${icon("checkc")}</span><h3>${y} yanlışın var</h3><p class="muted">Yanlışlarını şimdi Hata Defteri'ne ekle; zamanı gelince Periyodik Günlük Tekrar'da karşına çıkar. Çözemediğini ZEK AI'a sorabilirsin.</p></div>
  <div class="acts"><button type="button" class="btn" data-close>Sonra</button><button type="button" class="btn pri" data-act="kmhdgit">Hata Defteri'ne ekle</button></div>`); }

/* ---------- 45 Günde TYT · koç paneli (12 Aralık 2026) ----------
   Program dosyaları (mezun_acil.json, mezun_bs.json, 12_acil.json, 12_bs.json) ve blok notu havuzu (BLOK_NOTU_HAVUZU.md) buradan yüklenir.
   Kamp öğrencileri kamp/{uid} koleksiyonunda; koçluk listesine karışmaz. Liste koç açınca bir kez okunur (2000 öğrencide sürekli dinleme yok). */
const KMK = { prog:null, ogr:null, yuk:false, q:"" };
const KM_DOSYA = ["mezun_acil","mezun_bs","12_acil","12_bs"];
function kmkYukle(){ if(KMK.yuk) return; KMK.yuk = true;
  Promise.all([Promise.all([...KM_DOSYA, "temel", "temel_12", "notlar", "foy"].map(k => getDoc(doc(fdb,"kampProgram",k)).then(d => [k, d.exists() ? d.data() : null]))), kmkListeOku()])
    .then(([P, Q]) => { KMK.prog = Object.fromEntries(P.map(([k,d]) => [k, d ? {gun:d.gun||0, adim:d.adim||0, at:d.at||"", v:d.v||""} : null])); KMK.ogr = Q;
      const f = (P.find(([k]) => k === "foy") || [])[1]; try{ const H = f && f.harita ? JSON.parse(f.harita) : null; KMK.foyBek = H ? [...new Set(Object.values(H).flat().filter(x => /^foy-[a-z]+\/[A-Za-z0-9][A-Za-z0-9-]*\.pdf$/.test(x)))].sort() : null; }catch(e){ KMK.foyBek = null; }
      KMK.foyVar = null; kmkFoyDurum(); })
    .catch(e => { console.warn("kamp paneli", e); KMK.prog = KMK.prog || {}; KMK.ogr = KMK.ogr || []; toast("Kamp verileri okunamadı"); })
    .finally(() => { KMK.yuk = false; if(S.view==="kamp") render(true); }); }
/* Kamp satışları (16 Aralık 2026): siteden gelen her ödeme denemesi; koç yalnızca okur */
function kmkSatisYukle(){ if(KMK.satisYuk) return; KMK.satisYuk = true;
  getDocs(collection(fdb,"kampSiparis")).then(q => { KMK.satis = q.docs.map(d => ({id:d.id, ...d.data()})).sort((a,b) => String(b.at||"").localeCompare(String(a.at||""))); })
    .catch(e => { console.warn("kamp satışları", e); KMK.satis = KMK.satis || []; }).finally(() => { KMK.satisYuk = false; if(S.view==="kamp") render(true); }); }
function kmkSatisDurum(x){ const d = x.durum, eski = Date.now() - Date.parse(x.at||0) > 30*60e3;
  if(x.iade || d==="iade") return ["İade edildi", "#6B7280"];
  if(d==="hesap" || d==="odendi") return x.hesapHata ? ["Ödedi · hesap açılamadı", "#DC2626"] : ["Ödedi ✓", "var(--good)"];
  if(d==="basarisiz") return ["Ödeme olmadı", "#DC2626"];
  if(d==="hata") return ["Ödeme sayfası açılmadı", "#DC2626"];
  return eski ? ["Yarım bıraktı", "#D97706"] : ["Şu an ödüyor…", "#3B82F6"]; }
function kmkSatislar(){ if(KMK.satis === undefined) kmkSatisYukle(); const L = (KMK.satis || []).filter(x => KMK.satisTest || !x.test), bugun = today();
  const odendi = L.filter(x => ["hesap","odendi"].includes(x.durum) && !x.iade), yarim = L.filter(x => kmkSatisDurum(x)[0] === "Yarım bıraktı");
  const tl = n => (n/100).toLocaleString("tr-TR") + " TL", tarih = a => { const t = new Date(a); return isNaN(t) ? "" : t.toLocaleString("tr-TR", {day:"numeric", month:"short", hour:"2-digit", minute:"2-digit"}); };
  const tel = t => { const d = String(t||"").replace(/\D/g,""); return d.startsWith("0") ? "9"+d : d.length===10 ? "90"+d : d; };
  const satir = x => { const [ad, r] = kmkSatisDurum(x), ogr = x.uid && (KMK.ogr||[]).some(o => o.id === x.uid);
    return `<div class="kmksat"><div style="min-width:0;flex:1"><b>${esc(x.ad||"—")}</b>${x.test ? ` <span class="pill">test</span>` : ""}<div class="small muted">${esc(tarih(x.at))} · ${esc(x.tel||"")}${x.hata && x.durum!=="hesap" ? ` · ${esc(String(x.hata).slice(0,60))}` : ""}</div></div>
      <div class="kmksag"><span class="kmkdur" style="--k:${r}">${ad}</span>${ogr ? `<button type="button" class="btn sm" data-act="kmkdetay" data-id="${esc(x.uid)}">Öğrenci</button>` : x.tel && !["hesap","odendi"].includes(x.durum) ? `<a class="btn sm" href="https://wa.me/${esc(tel(x.tel))}" target="_blank" rel="noopener">WhatsApp</a>` : ""}</div></div>`; };
  return `<h3 class="msec">Satışlar <span class="kmktem" style="color:var(--muted);text-decoration:none">sitedeki ödeme formu</span></h3>
    <div class="card kmksatc">${KMK.satis === undefined ? `<div class="empty">Yükleniyor…</div>` : `
      <div class="kmksoz"><div><b>${odendi.filter(x => String(x.odemeAt||x.at).slice(0,10)===bugun).length}</b><small>bugün ödeyen</small></div><div><b>${odendi.length}</b><small>toplam ödeyen</small></div><div><b>${tl(odendi.reduce((t,x) => t + (+x.odenen || +x.tutar || 0), 0))}</b><small>toplam tahsilat</small></div><div><b style="color:#D97706">${yarim.length}</b><small>yarım bırakan</small></div></div>
      ${L.length ? L.slice(0, KMK.satisHepsi ? 500 : 8).map(satir).join("") : `<div class="empty">Henüz siteden ödeme denemesi yok.</div>`}
      <div class="kmkleg faint small">${odendi.length || L.some(x => x.iade) ? `<button type="button" class="kmktem" data-act="kmkfatura">Fatura listesini indir</button> · ` : ""}${L.length > 8 && !KMK.satisHepsi ? `<button type="button" class="kmktem" data-act="kmksat" data-v="hepsi">Tümünü göster (${L.length})</button> · ` : ""}<b>Yarım bıraktı</b>: formu doldurdu ama ödemeyi bitirmedi; WhatsApp'tan yazabilirsin. · <button type="button" class="kmktem" data-act="kmksat" data-v="test">${KMK.satisTest ? "Test ödemelerini gizle" : "Test ödemelerini de göster"}</button></div>`}</div>`; }
/* Fatura listesi (20 Aralık 2026): ödenen ve iade edilen siparişler (test hariç), Excel'de açılan dosya; muhasebeye verilir */
function kmkFaturaIndir(){ const L = (KMK.satis || []).filter(x => !x.test && (["hesap","odendi"].includes(x.durum) || x.iade || x.durum === "iade"));
  if(!L.length){ toast("Faturalanacak ödeme yok"); return; }
  const tl = n => ((+n || 0)/100).toFixed(2).replace(".", ","), gun = a => { const t = new Date(a); return isNaN(t) ? "" : t.toLocaleString("tr-TR", {timeZone:"Europe/Istanbul", day:"2-digit", month:"2-digit", year:"numeric", hour:"2-digit", minute:"2-digit"}); };
  const h = v => { v = String(v == null ? "" : v); return /[";\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
  const satir = [["Ödeme tarihi","Ad soyad","Telefon","E-posta","Tutar (TL)","Durum","İade tarihi","İade tutarı (TL)","Sipariş no"]];
  L.slice().sort((a,b) => String(a.odemeAt||a.at).localeCompare(String(b.odemeAt||b.at))).forEach(x => { const i = x.iade && typeof x.iade === "object" ? x.iade : null;
    satir.push([gun(x.odemeAt || x.at), x.ad, x.tel, x.eposta, tl(x.odenen || x.tutar), i || x.durum === "iade" ? "İade edildi" : "Ödendi", i ? gun(i.at) : "", i ? tl(i.tutar || x.odenen || x.tutar) : "", x.id]); });
  const csv = "\ufeff" + satir.map(r => r.map(h).join(";")).join("\r\n"), a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], {type:"text/csv;charset=utf-8"})); a.download = `kamp-fatura-listesi-${today()}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast(`${L.length} satırlık liste indirildi`); }
/* Ödemeyle gelen öğrenci (15 Aralık 2026): koç WhatsApp'tan hoş geldin mesajını tek dokunuşla gönderir */
KMK.sip = {};
function kmkHosgeldin(x){ if(x.kaynak !== "odeme" || !x.siparis) return "";
  const sp = KMK.sip[x.siparis];
  if(sp === undefined){ KMK.sip[x.siparis] = null; getDoc(doc(fdb,"kampSiparis",x.siparis)).then(d => { KMK.sip[x.siparis] = d.exists() ? d.data() : {}; if(S.view==="kmogr") render(true); }).catch(() => { KMK.sip[x.siparis] = {}; }); }
  if(!sp) return `<div class="card"><p class="muted small" style="margin:0">Sipariş bilgisi yükleniyor…</p></div>`;
  const tel = String(sp.tel||x.tel||"").replace(/\D/g,""), wa = tel.startsWith("0") ? "9"+tel : tel.length===10 ? "90"+tel : tel, ilk = String(x.name||"").trim().split(" ")[0];
  const metin = `Merhaba ${ilk}, ben Zekeriya Hoca. 45 Günde TYT kampına hoş geldin! 🎯\n\nGiriş: app.zekacademy.com\nKullanıcı adın: ${x.kullanici}\n${x.ilkSifre && sp.sifre ? `İlk şifren: ${sp.sifre}\n` : ""}\nÖnce uygulamayı telefonuna kur, sonra kendini tanıt. Hazır olduğunda "Kampa başla"ya bas. Gerisini birlikte götürüyoruz.`;
  const sat = (ad, v) => `<div class="kmkod"><span>${ad}</span><b>${v}</b></div>`, iade = x.iade || sp.durum === "iade";
  return `<div class="card kmkodc ${x.hosgeldin || iade ? "" : "yeni"}"><h3 class="kogh">Ödeme${sp.test ? ` <span class="pill">test</span>` : ""}${iade ? ` <span class="pill" style="color:var(--bad)">iade edildi</span>` : ""}</h3>
    ${sat("Ödenen", sp.odenen ? (sp.odenen/100).toLocaleString("tr-TR") + " TL" : "—")}${sat("E-posta", esc(sp.eposta||"—"))}${sat("Telefon", esc(sp.tel||x.tel||"—"))}
    ${sat("Giriş e-postası", sp.epostaGitti ? "gönderildi ✓" : `<span style="color:var(--warn)">gitmedi</span>`)}${sat("Hoş geldin mesajı", x.hosgeldin ? `gönderildi ✓ · ${esc(kmkTarih(String(x.hosgeldin).slice(0,10)))}` : `<span style="color:var(--warn)">henüz gönderilmedi</span>`)}
    ${sp.onay && sp.onay.yas18alti ? sat("Yaş", "18 yaş altı · veli onayı beyan etti") : ""}${iade ? sat("İade", esc(kmkTarih(String(x.iade || "").slice(0,10)) || "yapıldı")) : ""}
    ${iade ? "" : `<div class="kmkis">
      <a class="btn ${x.hosgeldin ? "sm" : "pri"}" href="https://wa.me/${esc(wa)}?text=${encodeURIComponent(metin)}" target="_blank" rel="noopener" data-act="kmkwa" data-id="${esc(x.id)}">${x.hosgeldin ? "WhatsApp'tan yeniden yaz" : "WhatsApp'tan hoş geldin gönder"}</a>
      ${sp.durum==="hesap" ? `<button type="button" class="btn sm" data-act="kmkeposta" data-id="${esc(x.id)}">Giriş e-postasını ${sp.epostaGitti ? "yeniden " : ""}gönder</button>` : ""}
      <button type="button" class="btn sm" style="color:var(--bad)" data-act="kmkis" data-id="${esc(x.id)}" data-v="iade">Ödemeyi iade et</button></div>`}</div>`; }
/* Koç: öğrencinin ödemeden 1. güne kadarki yolu (16 Aralık 2026) */
function kmkAsama(x){ const K = x.kamp || {}, girdi = x.ilkGiris || x.sonGiris || x.lastSeen;
  if(x.iade) return {k:"iade", t:"iade edildi"}; if(K.bas) return {k:"basladi", t:""};
  if(!girdi) return {k:"girmedi", t:"henüz uygulamaya girmedi"}; if(K.kitapBekle) return {k:"kitap", t:"kitaplarını bekliyor"};
  return {k:"girdi", t: x.ilkSifre ? "girdi, şifresini belirlemedi" : "girdi, Kampa başla'ya basmadı"}; }
function kmkYol(x){ const K = x.kamp || {}, sp = x.siparis ? (KMK.sip[x.siparis] || {}) : null, odeme = x.kaynak === "odeme";
  const zt = a => { const t = new Date(a); return a && !isNaN(t) ? t.toLocaleString("tr-TR", {day:"numeric", month:"short", hour:"2-digit", minute:"2-digit"}) : ""; };
  const ilk = x.ilkGiris || (Object.keys(x.girisGun||{}).sort()[0]) || x.sonGiris || "";
  const A = [];
  if(odeme){ A.push({ad:"Ödeme alındı", ok:!!(sp && (sp.odemeAt || sp.hesapAt)), z:zt(sp && (sp.odemeAt || sp.at))});
    A.push({ad:"Giriş e-postası gitti", ok:!!(sp && sp.epostaGitti), z: sp && sp.epostaGitti ? zt(sp.hesapAt) : "", uyar: sp && sp.durum === "hesap" && !sp.epostaGitti ? "Gitmedi: Ödeme kartından yeniden gönder" : ""}); }
  else A.push({ad:"Hesabı açıldı", ok:true, z:zt(x.at)});
  A.push({ad:"Uygulamaya ilk giriş", ok:!!ilk, z: ilk.length === 10 ? kmkTarih(ilk) : zt(ilk)});
  A.push({ad:"Kendi şifresini belirledi", ok:!x.ilkSifre});
  if(K.kitapBekle || (!K.bas && !K.temel && ilk)) A.push({ad:"Kitaplar", ok:!!(K.bas || K.temel), z: K.kitapBekle ? "bekliyor · " + zt(K.kitapBekle) : "", bilgi: K.kitapBekle && !K.bas && !K.temel ? "Kitaplarının gelmesini bekliyor" : ""});
  if(K.temel) A.push({ad:"Temel Atma (10 gün, net 5 altı)", ok:!!K.temel.bitti, z: K.temel.atla ? `öğrenci atladı · ${kmkTarih(K.temel.atla)}` : K.temel.bitti ? `bitti · ${kmkTarih(K.temel.bitti)}` : `${kmkTarih(K.temel.bas)} başladı · şu an ${+K.temel.gun||1}. gün`});
  A.push({ad:"Kampa başladı", ok:!!K.bas, z: K.bas ? `${kmkTarih(K.bas)} · şu an ${K.gun||1}. gün` : ""});
  const cur = A.findIndex(a => !a.ok && !a.yumusak);
  return `<div class="card"><h3 class="kogh">Başlangıç yolu</h3><p class="muted small" style="margin:-4px 0 10px">${cur < 0 ? "Bütün adımlar tamam, kampta." : `Şu an: <b>${esc(A[cur].ad)}</b> adımında`}</p><ol class="kmkyol">${A.map((a, i) => `<li class="${a.ok ? "ok" : i === cur ? "su" : a.yumusak ? "yum" : ""}"><span class="kmkyi">${a.ok ? "✓" : i === cur ? "●" : ""}</span><div><b>${esc(a.ad)}</b>${a.z ? `<small>${esc(a.z)}</small>` : !a.ok ? `<small>${i === cur ? "bekleniyor" : a.yumusak ? "gönderilmedi" : "—"}</small>` : ""}${a.uyar ? `<small style="color:var(--bad)">${esc(a.uyar)}</small>` : ""}${a.bilgi ? `<small style="color:#D97706">${esc(a.bilgi)}</small>` : ""}</div></li>`).join("")}</ol></div>`; }
/* Koç: kamp öğrencisinin sayfası (14 Aralık 2026): özet, 45 günlük ilerleme haritası, çalışma süresi, kullanım, düzenleme */
KMK.pg = {}; /* öğrencinin program sürümü → günler (ilerleme haritası için) */
function kmkProgram(surum){ if(!surum) return null; const c = KMK.pg[surum]; if(c) return c === "yuk" ? null : c;
  KMK.pg[surum] = "yuk"; getDoc(doc(fdb,"kampProgram",surum)).then(d => { let G = null; try{ G = d.exists() ? JSON.parse(d.data().gunler) : null; }catch(e){} KMK.pg[surum] = Array.isArray(G) ? G : []; })
    .catch(() => { KMK.pg[surum] = []; }).finally(() => { if(S.view==="kmogr") render(true); }); return null; }
function kmkGunUyum(x, G, gun){ const g = G.find(o => +o.gun === gun), L = kmAdimlar(g), A0 = ((x.kamp||{}).adim||{})[gun] || {};
  const top = L.reduce((t,o)=>t+o.dk, 0), bit = L.filter(o => A0[o.id]).reduce((t,o)=>t+o.dk, 0); return { g, top, bit, o: top ? bit/top : 0, n:L.length, nb:L.filter(o => A0[o.id]).length }; }
function kmkEk(id){ if(KMK.ekId === id) return KMK.ek; KMK.ekId = id; KMK.ek = null;
  Promise.all([getDoc(doc(fdb,"aiKullanim","kamp_"+id)).then(d => d.exists() ? +d.data().kullanilan || 0 : 0).catch(() => null),
    getDocs(query(collection(fdb,"sorular"), where("sid","==",id))).then(q => q.size).catch(() => null),
    getDoc(doc(fdb,"destek",id)).then(d => d.exists() ? d.data() : null).catch(() => null)])
    .then(([ai, hd, ds]) => { if(KMK.ekId === id){ KMK.ek = {ai, hd, ds}; if(S.view==="kmogr") render(true); } }); return null; }
const kmkTarih = d => d ? new Date(d+"T12:00:00").toLocaleDateString("tr-TR",{day:"numeric",month:"short"}) : "—";
/* Liste: sunucudan hafif özet (kampListe); çalışmazsa eskisi gibi tam kayıtlar. Ayrıntı sayfası öğrencinin tam kaydını ayrıca okur. */
async function kmkListeOku(){ try{ const r = await callFn("kampListe", {}); if(r && Array.isArray(r.L)) return r.L; }catch(e){ console.warn("kampListe", e && e.message); }
  const Q = await getDocs(collection(fdb,"kamp")); return Q.docs.map(d => ({id:d.id, ...d.data()})); }
function kmkTamOku(id){ if(KMK.tamYuk === id) return; KMK.tamYuk = id;
  getDoc(doc(fdb,"kamp",id)).then(d => { KMK.tamYuk = null; if(!d.exists() || !KMK.ogr) return; const i = KMK.ogr.findIndex(o => o.id === id); if(i >= 0) KMK.ogr[i] = {id, ...d.data()}; if(S.view==="kmogr") render(true); })
    .catch(e => { KMK.tamYuk = null; console.warn("kamp kaydı", e); toast("Öğrenci kaydı okunamadı"); }); }
function kmkOgrSayfa(){ const id = KMK.sec, x = (KMK.ogr||[]).find(o => o.id === id);
  const ust = (t, sag="") => topbar(`<button class="iconbtn" data-act="go" data-v="kamp" aria-label="Geri">${icon("back")}</button><h1 class="ttl">${t}</h1>`, sag);
  if(!KMK.ogr){ kmkYukle(); return `${ust("Öğrenci")}<div class="page"><p class="muted small">Yükleniyor…</p></div>`; }
  if(!x) return `${ust("Öğrenci")}<div class="page"><div class="card empty">Öğrenci bulunamadı.</div></div>`;
  if(x._ozet){ kmkTamOku(id); return `${ust(esc(x.name||"Öğrenci"))}<div class="page"><p class="muted small">Yükleniyor…</p></div>`; }
  const K = x.kamp || {}, B = K.blok || {}, G = kmkProgram(K.surum), ek = kmkEk(id), gun = +K.gun || 1;
  const takvim = K.bas ? Math.round((Date.parse(today()+"T12:00:00") - Date.parse(K.bas+"T12:00:00"))/864e5) + 1 : null, geri = takvim && K.bas ? takvim - gun : 0;
  const gd = girisDurum(x), bilgi = (k, v) => `<div class="kogb"><small>${k}</small><b>${v}</b></div>`;
  /* 45 günlük harita */
  let harita = `<p class="muted small">${K.surum ? "Program yükleniyor…" : "Öğrenci henüz kampa başlamadı."}</p>`;
  if(G && G.length){ harita = [1,2,3,4,5].map(b => { const gunler = G.filter(o => o.blok === b).map(o => +o.gun).sort((p,q)=>p-q), r = B[b];
      return `<div class="koghs"><span class="koghb">${b}. blok</span><div class="koghr">${gunler.map(n => { const u = kmkGunUyum(x, G, n), d = u.g && u.g.tip==="D", gec = n < gun, bu = n === gun;
          const ren = !gec && !bu ? "" : u.o >= .8 ? "y" : u.o >= .5 ? "s" : u.o > 0 ? "k" : "b";
          return `<button type="button" class="kogg ${ren} ${d?"d":""} ${bu?"bu":""} ${n>gun?"ile":""}" data-act="kmkgun" data-id="${esc(id)}" data-v="${n}" aria-label="${n}. gün %${Math.round(u.o*100)}"><b>${n}</b>${gec||bu ? `<small>%${Math.round(u.o*100)}</small>` : ""}</button>`; }).join("")}</div>
        ${r ? `<span class="pill kogp" style="background:${KM_RENK[r.renk].bg};color:${KM_RENK[r.renk].r}">%${r.uyum}</span>` : `<span class="kogp"></span>`}</div>`; }).join("")
      + `<div class="koglej"><span><i class="y"></i>%80+</span><span><i class="s"></i>%50–80</span><span><i class="k"></i>%50 altı</span><span><i class="b"></i>hiç</span><span><i class="dd"></i>durak</span></div>`; }
  else if(G) harita = `<p class="muted small">Bu öğrencinin programı (${esc(K.surum||"")}) yüklenmemiş.</p>`;
  /* çalışma süresi: kamp başından bugüne, son 14 gün grafiği */
  const gl = x.gunluk || {}, gunTop = d => +gl[d] || 0, son14 = Array.from({length:14}, (_, i) => addDays(today(), i - 13));
  const kampG = Object.keys(gl).filter(d => !K.bas || d >= K.bas), topDk = kampG.reduce((t,d)=>t+gunTop(d), 0), maks = Math.max(60, ...son14.map(gunTop));
  const hafta = son14.slice(-7).reduce((t,d)=>t+gunTop(d), 0), gunSay = takvim ? Math.max(1, Math.min(takvim, 45)) : Math.max(1, kampG.length);
  const sa = dk => dk >= 60 ? `${Math.floor(dk/60)} sa${dk%60 ? " " + dk%60 + " dk" : ""}` : `${dk} dk`;
  const grafik = `<div class="kogc">${son14.map(d => `<div class="kogcb" title="${kmkTarih(d)} · ${sa(gunTop(d))}"><i style="height:${Math.round(gunTop(d)/maks*100)}%"></i><small>${+d.slice(8)}</small></div>`).join("")}</div>`;
  return `${ust(esc(x.name||"Öğrenci"), `<button class="btn sm" data-act="kmkduzenle" data-id="${esc(id)}">${icon("edit","xs")} Düzenle</button>`)}
  <div class="page kogs">
    <div class="card"><div class="kogust"><span class="av">${esc(initials(x.name||"?"))}</span><div><b>${esc(x.name||"")}</b><small>@${esc(x.kullanici||"—")}${x.aktif===false ? ` · <span style="color:var(--bad)">hesap kapalı</span>` : ""}</small></div></div>
      <div class="kogbl">${bilgi("Durum", K.surum ? (K.durum==="12" ? "12. sınıf" : "Mezun") : "Başlamadı")}${bilgi("Kitap", K.kitap ? (K.kitap==="bs" ? "Bilgi Sarmal" : "Acil") : "—")}${bilgi("Mat neti", K.matNet ?? "—")}
        ${bilgi("Kamp günü", kmTemelAktif(K) ? `Temel Atma ${+K.temel.gun||1} / 10` : K.surum ? `${gun} / 45` : "—")}${bilgi("Başladı", K.bas ? kmkTarih(K.bas) : "—")}${bilgi("Takvime göre", takvim ? (geri > 0 ? `<span style="color:var(--warn)">${geri} gün geride</span>` : geri < 0 ? `${-geri} gün önde` : "yerinde") : "—")}
        ${bilgi("Son giriş", esc(gd.yazi))}${bilgi("Durumu", K.kirmizi ? `<span style="color:var(--bad)">${K.kirmizi}. blok kırmızı</span>` : K.telafi ? `<span style="color:var(--warn)">Telafi günü</span>` : "Normal")}</div></div>
    ${K.bas && !x.iade && (+K.gun||1) > 3 ? "" : kmkYol(x)}
    ${kmkHosgeldin(x)}
    <div class="card"><h3 class="kogh">45 günlük ilerleme</h3><p class="muted small" style="margin:-4px 0 10px">Her kutu bir gün; yüzde, o günün adımlarının (dakika ağırlıklı) ne kadarının bittiği. Dokununca ayrıntı.</p>${harita}</div>
    <div class="card"><h3 class="kogh">Çalışma süresi</h3>
      <div class="kogbl">${bilgi("Bu hafta", sa(hafta))}${bilgi("Kamp boyunca", sa(topDk))}${bilgi("Günlük ortalama", sa(Math.round(topDk/gunSay)))}</div>
      ${grafik}<p class="faint small" style="margin:6px 0 0">Son 14 gün · kronometreyle tutulan süre</p></div>
    <div class="card"><h3 class="kogh">Kullanım</h3>
      <div class="kogbl">${bilgi("ZEK AI", ek && ek.ai != null ? `${ek.ai} / ${x.aiHak ?? 300} kullandı · ${Math.max(0, (x.aiHak ?? 300) - ek.ai)} kaldı` : `${x.aiHak ?? 300} hak`)}${bilgi("Hata Defteri", ek ? (ek.hd != null ? `${ek.hd} soru` : "—") : "…")}${bilgi("Yahya", ek ? (ek.ds && ek.ds.at ? `son mesaj ${kdSaat(ek.ds.at)}` : "hiç yazmadı") : "…")}</div>
      <button type="button" class="btn sm" style="margin-top:10px" data-act="kyac" data-v="${esc(id)}"><img src="/yahya.jpg" alt="" width="20" height="20" style="border-radius:50%;object-fit:cover"> Yahya ile konuşmasını aç</button></div>
    <div class="card"><h3 class="kogh">Hesap</h3><div class="kmkis" style="margin-top:0">
      <button type="button" class="btn sm" data-act="kmkis" data-id="${esc(id)}" data-v="sifre">Şifreyi 123456 yap</button>
      <button type="button" class="btn sm" data-act="kmkis" data-id="${esc(id)}" data-v="aktif" data-d="${x.aktif===false?1:0}">${x.aktif===false ? "Hesabı aç" : "Hesabı kapat"}</button>
      <button type="button" class="btn sm" style="color:var(--bad)" data-act="kmkis" data-id="${esc(id)}" data-v="sil">${icon("trash","xs")} Sil</button></div></div>
  </div>`; }
function kmkGunBilgi(id, n){ const x = (KMK.ogr||[]).find(o => o.id === id); if(!x) return; const K = x.kamp || {}, G = KMK.pg[K.surum]; if(!Array.isArray(G)) return;
  const u = kmkGunUyum(x, G, n), A0 = (K.adim||{})[n] || {}, gec = (K.gecis||{})[n];
  const L = kmAdimlar(u.g).map(o => { const r = A0[o.id], t = r && typeof r === "object" ? ` · ${+r.d||0}D ${+r.y||0}Y ${+r.b||0}B` : "";
    return `<li class="${r ? "ok" : ""}"><span>${r ? "✓" : "○"}</span><div><b>${esc(o.blok||"")}</b> ${esc(String(o.metin).slice(0,90))}<small> · ${o.dk} dk${t}</small></div></li>`; }).join("");
  sheet(`<h3>${n}. gün${u.g && u.g.tip==="D" ? " · durak" : ""}</h3><p class="muted small" style="margin:0 0 10px">${u.nb}/${u.n} adım bitti · %${Math.round(u.o*100)}${gec ? ` · ${kmkTarih(String(gec).slice(0,10))} günü geçti` : n === (+K.gun||1) ? " · bugünkü günü" : n > (+K.gun||1) ? " · henüz gelmedi" : ""}</p><ul class="kogal">${L || "<li>Adım yok</li>"}</ul><div class="acts"><button type="button" class="btn" data-close>Kapat</button></div>`); }
function kmkDuzenle(id){ const x = (KMK.ogr||[]).find(o => o.id === id); if(!x) return; const K = x.kamp || {}, bas = !!K.surum;
  const sec = (ad, v, L) => `<select name="${ad}">${L.map(([k,t]) => `<option value="${k}" ${k===v?"selected":""}>${t}</option>`).join("")}</select>`;
  sheet(`<h3>${esc(x.name||"Öğrenci")} · düzenle</h3>
    <label class="f">Ad soyad<input type="text" name="name" value="${esc(x.name||"")}" maxlength="60" required></label>
    ${bas ? `<div class="kogf2"><label class="f">Durum${sec("durum", K.durum, [["mezun","Mezun"],["12","12. sınıf"]])}</label><label class="f">Matematik kitabı${sec("kitap", K.kitap, [["acil","Acil Matematiğin İlacı"],["bs","Bilgi Sarmal"]])}</label></div>
    <div class="kogf2"><label class="f">Mat neti<input name="matNet" type="number" min="0" max="40" step="0.25" value="${K.matNet ?? ""}"></label><label class="f">Kamp günü<input name="gun" type="number" min="1" max="45" value="${+K.gun||1}"></label></div>
    <label class="f">Başlangıç tarihi<input name="bas" type="date" value="${esc(K.bas||"")}"></label>
    ${K.kirmizi ? `<label class="kogcb2"><input type="checkbox" name="kirmiziKaldir"> ${K.kirmizi}. bloğun kırmızı kilidini kaldır (yeni bloğa geçebilsin)</label>` : ""}
    ${K.telafi ? `<label class="kogcb2"><input type="checkbox" name="telafiKaldir"> Telafi gününü kaldır</label>` : ""}` : `<p class="muted small">Öğrenci kampa başlamadığı için program bilgileri henüz yok.</p>`}
    <label class="f">ZEK AI toplam hakkı (kamp boyunca; başlangıçta 300)<input name="aiHak" type="number" min="0" max="2000" value="${x.aiHak ?? 300}"></label>
    <p class="faint small">Değişmeden önceki değerler yedeklenir.</p>
    <div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button type="submit" class="btn pri">Kaydet</button></div>`, fd => {
      const v = Object.fromEntries(fd), d = {name:v.name, aiHak:+v.aiHak};
      if(bas){ Object.assign(d, {durum:v.durum, kitap:v.kitap, gun:+v.gun, bas:v.bas}); if(v.matNet !== "") d.matNet = +v.matNet; if(v.kirmiziKaldir) d.kirmiziKaldir = true; if(v.telafiKaldir) d.telafiKaldir = true; }
      const yeniS = bas ? KM_SURUM[d.durum+"|"+d.kitap] : null, sifir = yeniS && yeniS !== K.surum && Object.keys(K.adim||{}).length;
      const kaydet = async () => { closeSheet(); try{ const r = await isTakip(callFn("kampYonet", {uid:id, islem:"duzenle", deger:d}));
          if(!r.degisen){ toast("Değişiklik yok"); return; }
          KMK.ogr = null; KMK.ekId = null; kmkYukle(); toast(r.sifirlandi ? "Kaydedildi · program değişti, işaretler sıfırlandı (yedekte)" : "Kaydedildi"); render(); }
        catch(e){ toast("Kaydedilemedi: " + (e.message || "tekrar dene")); } };
      if(sifir || (bas && d.gun !== (+K.gun||1))) sheet(`<h3>Emin misin?</h3><p class="muted">${sifir ? `Durum ya da kitap değişince öğrencinin programı değişir; bugüne kadarki adım işaretleri sıfırlanır (eskileri yedeklenir). ` : ""}${bas && d.gun !== (+K.gun||1) ? `Öğrenci ${+K.gun||1}. günden ${d.gun}. güne alınacak.` : ""}</p><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button type="submit" class="btn pri">Onayla</button></div>`, kaydet);
      else kaydet(); }); }
/* Koç: kamp öğrencisi kartı (durum, ZEK AI, destek mesajları) ve yönetim işlemleri */
function kmkDetay(id){ const x = (KMK.ogr || []).find(o => o.id === id); if(!x){ toast("Öğrenci listede yok, yenile"); return; }
  const K = x.kamp || {}, B = K.blok || {};
  const blok = [1,2,3,4,5].map(b => B[b] ? `<span class="pill" style="background:${KM_RENK[B[b].renk].bg};color:${KM_RENK[B[b].renk].r}">${b}. blok · %${B[b].uyum}</span>` : "").join("");
  sheet(`<h3>${esc(x.name||"—")}${x.aktif===false ? ` <span class="pill">kapalı</span>` : ""}</h3>
    <p class="muted small" style="margin:0">@${esc(x.kullanici||"—")} · ${K.surum ? `${K.durum==="12"?"12. sınıf":"Mezun"} · ${K.kitap==="bs"?"Bilgi Sarmal":"Acil"}${K.matNet!=null?` (mat ${K.matNet} net)`:""} · ${K.gun||1}. gün${K.bas ? ` · ${esc(K.bas)} başladı` : ""}` : "henüz başlamadı"}${K.kirmizi ? ` · ${K.kirmizi}. bloğu tamamlıyor` : K.telafi ? " · telafi günü" : ""}</p>
    ${blok ? `<div class="pills" style="margin-top:8px">${blok}</div>` : ""}
    <p class="small" style="margin:10px 0 0">ZEK AI hakkı: <b>${x.aiHak ?? 300}</b> <span id="kmkai" class="muted"></span></p>
    <button type="button" class="btn sm" style="margin-top:12px" data-act="kyac" data-v="${esc(id)}"><img src="/yahya.jpg" alt="" width="20" height="20" style="border-radius:50%;object-fit:cover"> Yahya ile konuşmasını aç</button>
    <div class="kmkis">
      <button type="button" class="btn sm" data-act="kmkis" data-id="${esc(id)}" data-v="sifre">Şifreyi 123456 yap</button>
      <button type="button" class="btn sm" data-act="kmkis" data-id="${esc(id)}" data-v="hak" data-d="50">${icon("plus","xs")} 50 ZEK AI hakkı ekle</button>
      <button type="button" class="btn sm" data-act="kmkis" data-id="${esc(id)}" data-v="aktif" data-d="${x.aktif===false?1:0}">${x.aktif===false ? "Hesabı aç" : "Hesabı kapat"}</button>
      <button type="button" class="btn sm" style="color:var(--bad)" data-act="kmkis" data-id="${esc(id)}" data-v="sil">${icon("trash","xs")} Sil</button>
    </div>
    <div class="acts"><button type="button" class="btn" data-close>Kapat</button></div>`);
  getDoc(doc(fdb,"aiKullanim","kamp_"+id)).then(d => { const e = document.getElementById("kmkai"); if(e) e.textContent = `· kullandığı ${(d.exists() && d.data().kullanilan) || 0}`; }).catch(()=>{}); }
function kmkIslem(id, islem, d){ const x = (KMK.ogr || []).find(o => o.id === id) || {}, ad = x.name || "öğrenci";
  if(islem === "iade") return kmkIade(x);
  const yap = async () => { closeSheet(); try{ await isTakip(callFn("kampYonet", {uid:id, islem, deger: islem==="aktif" ? d==="1" : islem==="hak" ? +d : undefined}));
      if(islem==="sil"){ KMK.ogr = (KMK.ogr||[]).filter(o => o.id !== id); if(S.view==="kmogr") S.view = "kamp"; } else if(islem==="aktif") x.aktif = d==="1"; else if(islem==="hak") x.aiHak = (x.aiHak ?? 300) + (+d); else if(islem==="sifre") x.ilkSifre = true;
      toast({sifre:"Şifre 123456 oldu; girişte yenisini belirleyecek", aktif: d==="1" ? "Hesap açıldı" : "Hesap kapatıldı, giriş yapamaz", hak:`${d} hak eklendi`, sil:"Öğrenci silindi"}[islem]); render(true);
    }catch(e){ toast("Olmadı: " + (e.message || "tekrar dene")); } };
  const metin = {sifre:`${ad} adlı öğrencinin şifresi 123456 olacak; açık oturumları kapanır.`, aktif: d==="1" ? `${ad} yeniden giriş yapabilecek.` : `${ad} giriş yapamayacak, ZEK AI ve föyler kapanır. Verileri silinmez.`, hak:`${ad} adlı öğrenciye ${d} ZEK AI hakkı eklenecek.`, sil:`${ad} adlı öğrencinin hesabı ve kamp kaydı kalıcı olarak silinecek. Geri alınamaz.`}[islem];
  sheet(`<h3>Emin misin?</h3><p class="muted">${esc(metin)}</p><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button type="submit" class="btn pri">${islem==="sil" ? "Kalıcı sil" : "Onayla"}</button></div>`, yap); }
/* İade hatası anlaşılır dille: PayTR bakiyesi yetmezse ne yapılacağı adım adım */
function kmkIadeHata(e){ const m = String(e && e.message || ""), bakiye = /bakiye|balance|yetersiz|insufficient/i.test(m), test = /test/i.test(m);
  sheet(`<h3>İade yapılamadı</h3>${bakiye ? `<p>PayTR hesabındaki bakiye bu iadeye yetmiyor. Para gelmeden iade yapılamıyor.</p>
    <ol class="kmkadim"><li>PayTR paneline gir: <b>Finans &amp; Muhasebe → Bakiye Yükle</b></li><li>İade tutarı kadar havale/EFT yap, bankayı ve tarihi seçip bildir</li><li>Bakiye görününce buraya dön ve <b>İade et</b>'e tekrar bas</li></ol>` : test ? `<p>Bu bir <b>test ödemesi</b>; PayTR test işlemlerini iade etmez. Gerçek bir ödemede bu sorun çıkmaz.</p>` : `<p>PayTR iadeyi kabul etmedi. Öğrencinin hesabına dokunulmadı, kampı açık.</p>`}
    <p class="faint small">PayTR'nin cevabı: ${esc(m.replace(/^PayTR iadeyi yapmadı:\s*/, "") || "bilinmiyor")}</p><div class="acts"><button type="button" class="btn pri" data-close>Tamam</button></div>`); }
/* İade (15 Aralık 2026): iki kez sorulur; PayTR'de tam iade + kamp kapanır */
function kmkIade(x){ const ad = x.name || "öğrenci", sp = KMK.sip[x.siparis] || {}, tl = sp.odenen || sp.tutar ? ((sp.odenen || sp.tutar)/100).toLocaleString("tr-TR") + " TL" : "ödenen tutar";
  const yap = async () => { closeSheet(); try{ const r = await isTakip(callFn("kampYonet", {uid:x.id, islem:"iade"}));
      x.iade = nowISO(); x.aktif = false; if(KMK.sip[x.siparis]) KMK.sip[x.siparis] = {...KMK.sip[x.siparis], durum:"iade"};
      toast(`İade yapıldı: ${((r && r.tutar || 0)/100).toLocaleString("tr-TR")} TL karta dönüyor, kamp kapandı`); render(true);
    }catch(e){ kmkIadeHata(e); } };
  const ikinci = () => { closeSheet(); setTimeout(() => sheet(`<h3>Son kez soruyorum</h3><p class="muted"><b>${esc(ad)}</b> için <b>${esc(tl)}</b> şimdi PayTR'den karta iade edilecek. Bu işlem <b>geri alınamaz</b>.</p><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button type="submit" class="btn pri" style="background:var(--bad);border-color:var(--bad)">Evet, iade et</button></div>`, yap), 150); };
  sheet(`<h3>İade edilsin mi?</h3><p class="muted"><b>${esc(ad)}</b> adlı öğrencinin ödemesi (<b>${esc(tl)}</b>) tamamen iade edilecek. Ardından kampı kapanır, giriş yapamaz; verileri silinmez.</p><p class="faint small">Kısmi iade gerekiyorsa PayTR panelinden yap.</p><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button type="submit" class="btn pri">Devam</button></div>`, ikinci); }
/* Koç ana sayfası: bu ayın toplam API (Claude) harcaması; dokununca kalem kalem */
const APIH = { yuk:false, v:null, at:0 };
const apiAy = (d = today()) => d.slice(0, 7), apiOnceki = () => { const [y, m] = today().split("-").map(Number); return m === 1 ? `${y-1}-12` : `${y}-${String(m-1).padStart(2,"0")}`; };
function apiYukle(zorla){ if(APIH.yuk || (!zorla && APIH.v && Date.now() - APIH.at < 5*60e3)) return; APIH.yuk = true;
  const aylar = [apiAy(), apiOnceki()], adlar = aylar.flatMap(a => ["genel","kamp","yahya"].map(t => `${a}_${t}`));
  Promise.all([...adlar.map(id => getDoc(doc(fdb,"aiKullanim",id)).then(d => [id, d.exists() ? d.data() : {}]).catch(() => [id, {}])),
    getDoc(doc(fdb,"aiDurum","hatalar")).then(d => ["_hatalar", d.exists() ? (d.data().son || []) : []]).catch(() => ["_hatalar", []])])
    .then(L => { APIH.v = Object.fromEntries(L); APIH.at = Date.now(); }).finally(() => { APIH.yuk = false; if(S.view==="ozet") render(true); }); }
const usd = n => "$" + (Math.round((+n||0)*100)/100).toLocaleString("tr-TR", {minimumFractionDigits:2, maximumFractionDigits:2});
function apiAyOzet(a){ const V = APIH.v || {}, g = V[a+"_genel"] || {}, k = V[a+"_kamp"] || {}, y = V[a+"_yahya"] || {};
  return { koc:+g.dolar||0, kocSoru:+g.soru||0, kamp:+k.dolar||0, kampSoru:+k.soru||0, yo:+y.ogrenciDolar||0, yoM:+y.ogrenciMesaj||0, yk:+y.kocDolar||0, ykM:+y.kocMesaj||0, top:(+g.dolar||0)+(+k.dolar||0)+(+y.dolar||0) }; }
function apiKart(){ apiYukle(); const o = apiAyOzet(apiAy());
  return `<button class="card apikart" data-act="apidetay"><span class="apii">${icon("trend","sm")}</span><div><small>Bu ayki API harcaması</small><b>${APIH.v ? usd(o.top) : "…"}</b></div><span class="apiyz">ZEK AI · Kamp · Yahya</span>${icon("chev","sm")}</button>`; }
/* Son yapay zekâ hataları (aiDurum/hatalar): ZEK AI "çözemedim" derse sebebi burada görünür */
function apiHatalar(){ const H = ((APIH.v || {})._hatalar || []).slice().reverse(); if(!H.length) return `<p class="faint small" style="margin:12px 0 0">Son yapay zekâ hatası yok.</p>`;
  const ad = h => h.durum === 529 || /overloaded/.test(h.tur) ? "Anthropic aşırı yoğun" : h.durum === 429 ? "Hız sınırına takıldı" : h.durum === 401 ? "API anahtarı geçersiz" : /credit|billing/i.test(h.mesaj) ? "Anthropic kredisi bitti" : h.durum >= 500 ? "Anthropic sunucu hatası" : "İstek hatası";
  const z = a => { const t = new Date(a); return isNaN(t) ? "" : t.toLocaleString("tr-TR", {day:"numeric", month:"short", hour:"2-digit", minute:"2-digit"}); };
  return `<h4 style="margin:16px 0 6px">Son yapay zekâ hataları</h4><div class="apihata">${H.slice(0, 8).map(h => `<div><b>${esc(ad(h))}</b><small>${esc(z(h.at))} · kod ${h.durum}${h.mesaj && !/overloaded|rate/i.test(h.tur) ? " · " + esc(h.mesaj.slice(0, 90)) : ""}</small></div>`).join("")}</div>`; }
function apiDetay(){ const ay = apiAy(), o = apiAyOzet(ay), p = apiAyOzet(apiOnceki()), gun = +today().slice(8,10), gs = new Date(+ay.slice(0,4), +ay.slice(5,7), 0).getDate();
  const satir = (ad, alt, d, top) => `<div class="apis"><div><b>${ad}</b><small>${alt}</small></div><span class="apib"><i style="width:${top ? Math.max(2, d/top*100) : 0}%"></i></span><em>${usd(d)}</em></div>`;
  sheet(`<h3>API harcaması</h3><p class="muted small" style="margin:0 0 12px">Claude kullanımı, ${new Date(ay+"-01T12:00:00").toLocaleDateString("tr-TR",{month:"long",year:"numeric"})}. Ay sonu tahmini: <b>${usd(o.top / Math.max(1,gun) * gs)}</b></p>
    <div class="apitop"><small>Bu ay toplam</small><b>${usd(o.top)}</b><span>Geçen ay ${usd(p.top)}</span></div>
    ${satir("Koçluk öğrencileri · ZEK AI", `${o.kocSoru} soru çözümü, deneme karnesi okuma`, o.koc, o.top)}
    ${satir("Kamp öğrencileri · ZEK AI", `${o.kampSoru} soru çözümü`, o.kamp, o.top)}
    ${satir("Yahya · öğrencilerle", `${o.yoM} mesaj`, o.yo, o.top)}
    ${satir("Yahya · seninle", `${o.ykM} soru`, o.yk, o.top)}
    ${apiHatalar()}
    <p class="faint small" style="margin:12px 0 0">Tutarlar uygulamanın kendi hesabıdır (dolar); Anthropic faturası küçük farklarla değişebilir. Uygulama dışındaki Claude kullanımın (ör. içerik üretimi) burada görünmez.</p>
    <div class="acts"><button type="button" class="btn" data-act="go" data-v="aipanel">ZEK AI ayarları</button><button type="button" class="btn pri" data-close>Kapat</button></div>`); apiYukle(true); }
/* Kamp paneli üst kartı (koç, 21 Ara): kaç kişi kampta, bugün kaç kişi girdi, ortalama gün, son kapanan blokların renk dağılımı */
function kmkHero(T, tur){ const A0 = T.filter(x => x.aktif !== false), bas = A0.filter(x => (x.kamp||{}).surum), bg = today();
  const girdi = A0.filter(x => String(x.lastSeen || x.sonGiris || "").slice(0,10) === bg).length;
  const gunOrt = bas.filter(x => !kmTemelAktif(x.kamp)).length ? Math.round(bas.filter(x => !kmTemelAktif(x.kamp)).reduce((t,x) => t + (+x.kamp.gun||1), 0) / bas.filter(x => !kmTemelAktif(x.kamp)).length) : 0;
  const R = {yesil:0, sari:0, kirmizi:0}; bas.forEach(x => { const B = x.kamp.blok || {}, n = Object.keys(B).map(Number).filter(Boolean).sort((a,b) => b-a)[0]; if(n && B[n] && R[B[n].renk] != null) R[B[n].renk]++; });
  const rt = R.yesil + R.sari + R.kirmizi, temel = bas.filter(x => kmTemelAktif(x.kamp)).length;
  return `<div class="kmkhero"><div class="kmkh1"><small>45 Günde TYT · Kamp paneli</small><b>${KMK.ogr ? bas.length : "…"} <span>öğrenci kampta</span></b>
      <span class="kmkhs">${KMK.ogr ? `Bugün <b>${girdi}</b> kişi girdi${gunOrt ? ` · ortalama <b>${gunOrt}.</b> gün` : ""}${temel ? ` · <b>${temel}</b> Temel Atma'da` : ""}` : "Yükleniyor…"}</span></div>
    <div class="kmkh2"><small>Son kapanan blokların rengi</small>${rt ? `<div class="kmkrb">${["yesil","sari","kirmizi"].filter(k => R[k]).map(k => `<i style="flex:${R[k]};background:${KM_RENK[k].r}"></i>`).join("")}</div><div class="kmkrl">${["yesil","sari","kirmizi"].map(k => `<span><i style="background:${KM_RENK[k].r}"></i>${KM_RENK[k].ad} <b>${R[k]}</b></span>`).join("")}</div>` : `<p>Henüz kapanan blok yok. İlk renkler 9. günde gelir.</p>`}</div></div>`; }
/* Föy PDF'leri durumu (koç, 21 Ara): föy eşlemesindeki dosyalardan kaçı depoda var; eksikler ve son yüklemenin hataları görünür kalır */
function kmkFoyDurum(){ if(KMK.foyVar || KMK.foyVarYuk || !KMK.foyBek) return; KMK.foyVarYuk = true;
  callFn("kitapDurum", {}).then(r => { KMK.foyVar = new Set((r && r.dosyalar) || []); }).catch(() => { KMK.foyVar = "hata"; })
    .finally(() => { KMK.foyVarYuk = false; if(S.view === "kamp") render(true); }); }
const kmkFoyEksik = () => KMK.foyBek && KMK.foyVar instanceof Set ? KMK.foyBek.filter(x => !KMK.foyVar.has(x)) : null;
const kmkFoyEksikMi = () => !!((kmkFoyEksik() || []).length || (KMK.foySonuc && KMK.foySonuc.hata.length));
const kmkFoyOzet = () => { const E = kmkFoyEksik(); return E ? `${KMK.foyBek.length - E.length}/${KMK.foyBek.length}` : ""; };
function kmkFoyDurumHTML(){ if(!KMK.foyBek) return `<p class="small muted" style="margin:0">Föy eşlemesi (kamp_foy.json) yüklenince burada kaç föyün yüklü olduğu görünür.</p>`;
  const E = kmkFoyEksik(), S0 = KMK.foySonuc, n = KMK.foyBek.length;
  const ust = KMK.foyVar === "hata" ? `<div class="kmkfd uyari">Föy durumu okunamadı. <button type="button" class="kmktem" data-act="kmkfoydurum">Tekrar dene</button></div>`
    : !E ? `<div class="kmkfd">Föyler kontrol ediliyor…</div>`
    : `<div class="kmkfd ${E.length ? "uyari" : "tamam"}"><span class="kmkfb"><i style="width:${Math.round((n - E.length) / n * 100)}%"></i></span><b>Föy PDF'leri: ${n - E.length}/${n} yüklü</b>${E.length ? `<span>${E.length} föy eksik. Öğrenci bu föyleri açamaz; klasörü yeniden seçersen yalnız eksikler yüklenir.</span>` : `<span>Hepsi yüklü, öğrenciler bütün föyleri açabilir.</span>`}<button type="button" class="kmktem" data-act="kmkfoydurum">Yenile</button></div>
      ${E.length ? `<details class="kmkfe"><summary class="small">Eksik föyleri göster (${E.length})</summary><ul>${E.slice(0, 300).map(x => `<li>${esc(x)}</li>`).join("")}</ul></details>` : ""}`;
  const son = S0 ? `<div class="kmkfd ${S0.hata.length ? "hata" : "tamam"}"><b>Son yükleme (${esc(S0.at)})</b><span>${S0.ok} föy yüklendi${S0.var ? ` · ${S0.var} zaten vardı` : ""}${S0.hata.length ? ` · <b>${S0.hata.length} föy yüklenemedi</b>` : ""}</span></div>${S0.hata.length ? `<ul class="kmkfh">${S0.hata.slice(0, 100).map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}` : "";
  return ust + son; }
function cKamp(){ if(!KMK.prog && !KMK.yuk) kmkYukle();
  const T = KMK.ogr || [], tur = x => x.aktif===false ? "kapali" : x.kaynak==="odeme" && !x.hosgeldin ? "yeni" : (x.kamp||{}).kirmizi ? "kirmizi" : !(x.kamp||{}).surum ? "baslamadi" : "aktif";
  const say = t => T.filter(x => tur(x) === t).length, F = KMK.f || "";
  const P = KMK.prog || {}, O = T.filter(x => (!F || tur(x) === F) && (!KMK.q || trLow((x.name||"")+" "+(x.kullanici||"")).includes(trLow(KMK.q)))).sort((a,b) => (tur(b)==="yeni") - (tur(a)==="yeni") || (a.name||"").localeCompare(b.name||"","tr"));
  const kutu = (v, ad, n, renk, ic) => `<button type="button" class="kmks ${F===v?"on":""}" data-act="kmkf" data-v="${v}" aria-pressed="${F===v}"${renk ? ` style="--k:${renk}"` : ""}><span class="kmksi">${icon(ic,"sm")}</span><b>${KMK.ogr ? n : "…"}</b><small>${ad}</small></button>`;
  const yuklu = [...KM_DOSYA, "temel", "temel_12", "notlar", "foy"].filter(k => P[k]).length;
  const surumAd = {mezun_acil:"Mezun · Acil", mezun_bs:"Mezun · Bilgi Sarmal", "12_acil":"12. sınıf · Acil", "12_bs":"12. sınıf · Bilgi Sarmal", temel:"Temel Atma · mezun", temel_12:"Temel Atma · 12. sınıf", notlar:"Blok notu havuzu", foy:"Föy eşlemesi"};
  const renk = r => r ? `<i class="kmkr" style="background:${KM_RENK[r.renk].r}" title="${KM_RENK[r.renk].ad} · %${r.uyum}"></i>` : `<i class="kmkr"></i>`;
  return `${topbar(`<button class="iconbtn" data-act="go" data-v="daha" aria-label="Geri">${icon("back")}</button><h1 class="ttl">45 Günde TYT</h1>`, `<button class="iconbtn" data-act="kmkyenile" aria-label="Yenile">${icon("trend")}</button>`)}
  <div class="page wide">
    ${kmkHero(T, tur)}
    <div class="kmkoz">${kutu("", "Tüm öğrenciler", T.length, "", "users")}${kutu("yeni", "Hoş geldin bekliyor", say("yeni"), "var(--good)", "check")}${kutu("kirmizi", "Kırmızı blokta", say("kirmizi"), "#DC2626", "alert")}${kutu("baslamadi", "Henüz başlamadı", say("baslamadi"), "#D97706", "clock")}</div>
    <h3 class="msec">Öğrenciler${F ? ` · ${{yeni:"hoş geldin bekleyenler", kirmizi:"kırmızı blokta", baslamadi:"henüz başlamayanlar", kapali:"kapalı hesaplar"}[F]} <button type="button" class="kmktem" data-act="kmkf" data-v="">filtreyi kaldır</button>` : ""}</h3>
    <div class="card"><div class="kmkara"><input type="search" placeholder="Ara: ad ya da kullanıcı adı" value="${esc(KMK.q)}" data-km="ara"><button class="btn pri" data-act="kmkekle">${icon("plus","xs")} Öğrenci ekle</button></div>
      ${!KMK.ogr ? `<div class="empty">Yükleniyor…</div>` : !O.length ? `<div class="empty">${KMK.q || F ? "Bu filtrede öğrenci yok." : "Henüz kamp öğrencisi yok."}</div>` : O.slice(0, 300).map(x => { const K = x.kamp || {}, B = K.blok || {};
        const ilerle = K.surum && !kmTemelAktif(K) ? Math.min(1, ((+K.gun||1) - 1) / 45) : kmTemelAktif(K) ? ((+K.temel.gun||1) - 1) / 10 : 0, t0 = tur(x);
        return `<button type="button" class="kmkrow" data-act="kmkdetay" data-id="${esc(x.id)}"><span class="kmkav ${t0}" aria-hidden="true">${esc(initials(x.name||"?"))}</span><div style="min-width:0;flex:1"><b>${esc(x.name||"—")}</b>${x.kaynak==="odeme" && !x.hosgeldin ? ` <span class="pill good">Yeni · hoş geldin bekliyor</span>` : ""}${x.aktif===false ? ` <span class="pill">kapalı</span>` : ""}<div class="small muted">@${esc(x.kullanici||"—")} · ${K.surum && kmTemelAktif(K) ? `${K.durum==="12"?"12. sınıf":"Mezun"} · <b style="color:#7C3AED">Temel Atma · ${+K.temel.gun||1}/10</b>` : K.surum ? `${K.durum==="12"?"12. sınıf":"Mezun"} · ${K.kitap==="bs"?"BS":"Acil"} · ${K.kirmizi ? `<b style="color:#DC2626">${K.kirmizi}. bloğu tamamlıyor</b>` : K.telafi ? `<b style="color:#D97706">telafi günü</b>` : `${K.gun||1}. gün`}` : `<b style="color:${kmkAsama(x).k==="girmedi"?"#DC2626":"#D97706"}">${kmkAsama(x).t}</b>`}${K.bas ? ` · başladı ${esc(K.bas)}` : ""}</div>${K.surum ? `<span class="kmkpb" aria-hidden="true"><i style="width:${Math.round(ilerle*100)}%;${kmTemelAktif(K) ? "background:#7C3AED" : ""}"></i></span>` : ""}</div>
          <span class="kmkbl">${[1,2,3,4,5].map(b => renk(B[b])).join("")}</span></button>`; }).join("")}
      ${O.length ? `<p class="faint small kmkleg">Sağdaki 5 çizgi: 1–5. blokların rengi (yeşil iyi, sarı orta, kırmızı eksik, gri henüz yok).${say("kapali") ? ` <button type="button" class="kmktem" data-act="kmkf" data-v="kapali">${say("kapali")} kapalı hesap</button>` : ""}</p>` : ""}
      ${O.length > 300 ? `<p class="muted small">İlk 300 gösteriliyor, aramayla daralt.</p>` : ""}
    </div>
    ${kmkSatislar()}
    <button class="card kmdesk" data-act="go" data-v="yahya"><img src="/yahya.jpg" alt="" width="42" height="42" class="kmdesi"><div><b>Yahya <span class="kmdesb">Kişisel asistanın</span></b><small>Öğrencilerin Yahya ile konuşmaları, yazdıkları sorunlar ve senin sorduğun her şey.</small></div>${(kyIzle(), (KY.L||[]).reduce((t,x)=>t+(+x.kocYeni||0),0)) ? `<span class="kybadge">${(KY.L||[]).reduce((t,x)=>t+(+x.kocYeni||0),0)}</span>` : icon("chev","sm")}</button>
    <details class="card kmkdos"${(yuklu < 8 && KMK.prog) || KMK.foyIlerle || kmkFoyEksikMi() ? " open" : ""}><summary><span class="kmkdi">${icon("book","sm")}</span><b>Program ve föy dosyaları</b><small class="muted">${KMK.prog ? `Program ${yuklu}/8${kmkFoyOzet() ? ` · Föy ${kmkFoyOzet()}` : ""}` : "…"}</small></summary>
    <div class="kmkprog">
      ${[...KM_DOSYA, "temel", "temel_12", "notlar", "foy"].map(k => `<div class="kmkpr"><span class="kmkok ${P[k]?"ok":""}">${P[k] ? "✓" : ""}</span><b>${surumAd[k]}</b><span class="spacer"></span><small class="muted">${P[k] ? (k==="notlar" ? "yüklü" : k==="foy" ? `${P[k].adim} föy adımı` : `${P[k].gun} gün`) + ` · ${esc(String(P[k].at||"").slice(0,10))}` : KMK.prog ? "yüklenmedi" : "…"}</small></div>`).join("")}
      <p class="muted small">Kamp klasöründeki <b>onay/surum</b> içindeki 4 json dosyasını, <b>temel.json</b> ve <b>temel_12.json</b>'u, <b>BLOK_NOTU_HAVUZU.md</b>'yi ve <b>app_foy/kamp_foy.json</b>'u seç. Yeniden yüklersen öğrencilerin işaretleri korunur, kartları yenisiyle değişir.</p>
      <label class="btn pri">${icon("plus","xs")} Dosyaları seç ve yükle<input type="file" accept=".json,.md,application/json,text/markdown,text/plain" multiple data-km="yukle" hidden></label>
      </div>
    <div class="kmkprog"><b class="small">Föy PDF'leri</b>
      <p class="muted small" style="margin-top:0">İndirilenler içindeki <b>YKS FÖYLERİ</b> klasörünü seç. Konular klasörlerindeki PDF'ler yüklenir, öğrenci açarken adıyla damgalanır. Yüklü olanlar atlanır.${KMK.foyIlerle ? `<br><b>${esc(KMK.foyIlerle)}</b>` : ""}</p>
      ${kmkFoyDurumHTML()}
      <label class="btn ${KMK.foyIlerle?"":"pri"}">${icon("plus","xs")} YKS FÖYLERİ klasörünü seç<input type="file" webkitdirectory multiple data-km="foyklasor" hidden ${KMK.foyIlerle?"disabled":""}></label>
      </div>
    </details>
  </div>`; }
/* "## Ders" başlıkları altındaki "- " satırları ders cümleleri; "### Yeşil/Sarı/Kırmızı" altındakiler renk notu */
function kmNotHavuzu(md){ const H = {renk:{}, ders:{}}; let ders = null, renk = null;
  String(md).split(/\r?\n/).forEach(l => { const h3 = l.match(/^###\s+(Yeşil|Sarı|Kırmızı)/i), h2 = l.match(/^##\s+(.+?)\s*$/), li = l.match(/^\s*[-*]\s+(.+?)\s*$/);
    if(h3){ renk = {yeşil:"yesil", sarı:"sari", kırmızı:"kirmizi"}[trLow(h3[1])]; ders = null; return; }
    if(h2){ renk = null; const d = h2[1].trim(); ders = KM_DERSLER.includes(d) ? d : null; return; }
    if(li && renk){ H.renk[renk] = li[1]; return; }
    if(li && ders) (H.ders[ders] = H.ders[ders] || []).push(li[1]); });
  return H; }
/* Föy PDF'leri: "YKS FÖYLERİ/NN Ders/Konular/dosya.pdf" → depoda kitaplar/foy-<ders>/dosya.pdf (kitapYukle ile, koç) */
const KM_FOY_KOD = {"01":"foy-mat","02":"foy-geo","03":"foy-fiz","04":"foy-kim","05":"foy-bio","06":"foy-tar","07":"foy-cog","08":"foy-fel","09":"foy-din","10":"foy-dil"};
function kmkFoyYukle(files){ return isTakip(kmkFoyYukle_(files)); }
async function kmkFoyYukle_(files){ const L = [...files].map(f => { const p = String(f.webkitRelativePath || f.name).split("/"), n = p.length;
    const kod = n >= 3 && p[n-2] === "Konular" ? KM_FOY_KOD[(p[n-3].match(/^(\d{2}) /)||[])[1]] : null;
    return kod && /^[A-Za-z0-9][A-Za-z0-9-]*\.pdf$/.test(f.name) ? {f, kod} : null; }).filter(Boolean);
  if(!L.length){ toast("Klasörde föy PDF'i bulunamadı (…/NN Ders/Konular/*.pdf)"); return; }
  let var_ = new Set(); try{ var_ = new Set((await callFn("kitapDurum", {})).dosyalar || []); }catch(e){}
  const yeni = L.filter(x => !var_.has(`${x.kod}/${x.f.name}`)); let ok = 0; const hata = [];
  for(const [i, x] of yeni.entries()){ KMK.foyIlerle = `Yükleniyor: ${i+1} / ${yeni.length}`; if(S.view==="kamp") render(true);
    try{ const b = new Uint8Array(await x.f.arrayBuffer()); let s = ""; for(let j=0;j<b.length;j+=0x8000) s += String.fromCharCode.apply(null, b.subarray(j, j+0x8000));
      await callFn("kitapYukle", {kod:x.kod, dosya:x.f.name, veri:btoa(s)}); ok++; }catch(e){ hata.push(`${x.kod}/${x.f.name}: ${(e && e.message) || "yüklenemedi"}`); } }
  KMK.foyIlerle = ""; KMK.foySonuc = {at:new Date().toLocaleTimeString("tr-TR", {hour:"2-digit", minute:"2-digit"}), ok, var:L.length - yeni.length, hata}; KMK.foyVar = null; kmkFoyDurum(); render(true);
  toast(`${ok} föy yüklendi${L.length - yeni.length ? ` · ${L.length - yeni.length} zaten vardı` : ""}${hata.length ? ` · ${hata.length} hata` : ""}`); }
async function kmkDosyalar(files){ const sonuc = [], hata = [];
  for(const f of files){ const ad = f.name.replace(/\.[^.]+$/, ""), metin = await f.text();
    try{
      if(/\.md$/i.test(f.name) || /NOTU/i.test(ad)){ const H = kmNotHavuzu(metin); if(!Object.keys(H.ders).length) throw new Error("ders cümlesi bulunamadı");
        await setDoc(doc(fdb,"kampProgram","notlar"), { havuz:JSON.stringify(H), v:nowISO(), at:nowISO() }); sonuc.push("blok notları"); continue; }
      if(ad.toLowerCase()==="kamp_foy"){ const F = JSON.parse(metin), H = F && F.harita; if(!H || typeof H !== "object" || !Object.keys(H).length) throw new Error("föy eşlemesi boş");
        await setDoc(doc(fdb,"kampProgram","foy"), { harita:JSON.stringify(H), adim:Object.keys(H).length, v:String(F.v||nowISO()), at:nowISO() }); sonuc.push("föy eşlemesi"); continue; }
      const k = [...KM_DOSYA, "temel", "temel_12"].find(x => ad.toLowerCase() === x); if(!k) throw new Error("dosya adı tanınmadı (mezun_acil, mezun_bs, 12_acil, 12_bs, temel, temel_12, kamp_foy olmalı)");
      const G = JSON.parse(metin); if(!Array.isArray(G) || !G.length || !G.every(g => g && g.gun && Array.isArray(g.b) && g.b.every(b => b && Array.isArray(b.a) && b.a.every(a => Array.isArray(a) && typeof a[0]==="string" && isFinite(+a[1]))))) throw new Error("program biçimi beklenen gibi değil");
      if(!G.every((g, i) => +g.gun === i + 1)) throw new Error("günler 1'den başlayıp sırayla gitmiyor");
      const ham = JSON.stringify(G); if(ham.length > 900000) throw new Error("dosya çok büyük");
      await setDoc(doc(fdb,"kampProgram",k), { gunler:ham, gun:G.length, v:nowISO(), at:nowISO() }); sonuc.push(k);
    }catch(e){ hata.push(`${f.name}: ${e.message}`); } }
  KMK.prog = null; kmkYukle();
  if(hata.length) sheet(`<h3>Bazı dosyalar yüklenmedi</h3>${sonuc.length?`<p>Yüklenen: ${esc(sonuc.join(", "))}</p>`:""}<ul class="small">${hata.map(h=>`<li>${esc(h)}</li>`).join("")}</ul><div class="acts"><button type="button" class="btn pri" data-close>Tamam</button></div>`);
  else toast(`Yüklendi: ${sonuc.join(", ")}`); }
function kmkEkleSheet(){ const p = String(100000 + Math.floor(Math.random()*900000));
  sheet(`<h3>Kamp öğrencisi ekle</h3><p class="muted small" style="margin:0">Ödeme sayfası gelene kadar hesabı buradan açarsın. Öğrenci ilk girişte şifresini değiştirir, sonra durumunu ve kitabını seçer.</p>
    <label class="f">Ad soyad<input type="text" name="ad" required autocomplete="off"></label><label class="f">Kullanıcı adı<input type="text" name="u" required autocomplete="off" autocapitalize="none" placeholder="örn. ayseyilmaz"></label>
    <label class="f">İlk şifre<input type="text" name="p" value="${p}" autocomplete="off"></label>
    <div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button type="submit" class="btn pri">Hesabı aç</button></div>`,
    async (fd, form) => { const ad = String(fd.get("ad")||"").trim(), u = trLow(String(fd.get("u")||"").trim()).replace(/[^a-z0-9._-]/g, ""), pw = String(fd.get("p")||"").trim();
      if(!ad || !u){ toast("Ad ve kullanıcı adı gerekli"); return; } if(pw.length < 6){ toast("Şifre en az 6 karakter olmalı"); return; }
      const bt = form.querySelector("[type=submit]"); bt.disabled = true; bt.textContent = "Açılıyor…";
      try{ const id = await createStudentAccount(u, pw);
        await setDoc(doc(fdb,"kamp",id), { name:ad, kullanici:u, ilkSifre:true, aiHak:300, kamp:{}, at:nowISO(), kaynak:"koc" });
        closeSheet(); KMK.ogr = null; KMK.prog = null; kmkYukle(); sheet(`<h3>Hesap açıldı</h3><p>Öğrenciye gönder:</p><pre class="grpre">${esc(`45 Günde TYT kampına hoş geldin! 🎯\nGiriş: ${location.origin}/\nKullanıcı adın: ${u}\nİlk şifren: ${pw}\nİlk girişte şifreni değiştir, sonra durumunu ve kitabını seç.`)}</pre><div class="acts"><button type="button" class="btn pri" data-close>Tamam</button></div>`); }
      catch(e){ bt.disabled = false; bt.textContent = "Hesabı aç"; toast(authMsg(e)); } }); }

/* ---------- Paylaşılan sayfalar ---------- */
/* ---------- Program: haftalık hedefler + günlük plan ---------- */
const DEF_HEDEF_DERS = ["Matematik","Geometri","Fizik","Kimya","Biyoloji","Türkçe","Tarih","Coğrafya","Felsefe","Edebiyat","Din Kültürü"];
const DEF_QUICK = ["Problem 20 soru","Paragraf 20 soru","TYT Matematik Branş x1","Türkçe Branş x1","Fen Branş x1","Sos Branş x1","AYT Matematik Branş x1","AYT Fen Branş x1","AYT Genel Deneme + Analiz","AYT Matematik Çalışması (2,5 saat)","AYT Fizik Çalışması (2 saat)","AYT Kimya Çalışması (2 saat)","AYT Biyoloji Çalışması (2 saat)","TYT Geometri Çalışması (2 saat)","TYT Genel Deneme + Analiz","AYT Fen O Hafta Tekrar (2 saat)"];
const taskText = t => t.d ? [t.d, t.t, t.soru ? t.soru+" soru" : ""].filter(Boolean).join(" · ") : (t.t||"");
/* Koçun ortalama süreleri: satırda süre yazmıyorsa kullanılır. Kelimeler satırda geçmeli (kısaltma olabilir: "mat" → "Matematik"); xN ile çarpılır. */
const DEF_SURELER = [{k:"ayt genel deneme",dk:210},{k:"genel deneme",dk:180},{k:"ayt fen branş",dk:90},{k:"ayt mat branş",dk:120},{k:"mat branş",dk:60},{k:"türkçe branş",dk:60},{k:"fen branş",dk:30},{k:"sos branş",dk:30}];
const trWords = x => String(x||"").toLocaleLowerCase("tr").split(/[^a-zçğıöşü0-9]+/).filter(Boolean);
function ruleFor(text){
  const toks = trWords(text);
  return cfg().sureler.filter(r=>r.k && r.dk).map(r=>({r, w:trWords(r.k)})).filter(x=>x.w.length && x.w.every(w=>toks.some(t=>t.startsWith(w)))).sort((a,b)=>b.w.length-a.w.length)[0]?.r || null;
}
function parseHours(text){
  const t = String(text||"");
  let h = 0; const m1 = t.match(/(\d+(?:[.,]\d+)?)\s*(saat|sa)\b/i); if(m1) h += parseFloat(m1[1].replace(",","."));
  const m2 = t.match(/(\d+)\s*(dk|dakika)\b/i); if(m2) h += (+m2[1])/60;
  if(h) return h;
  const rule = ruleFor(t); if(!rule) return 0;
  const low = t.toLocaleLowerCase("tr"), x = low.match(/\bx\s*(\d+)\b/) || low.match(/\b(\d+)\s*x\b/);
  return (+rule.dk/60) * (x ? Math.max(1, +x[1]) : 1);
}
const plan = (s,w) => ((s.plan||{})[w]) || {};
function ensurePlan(s,w){ s.plan = s.plan||{}; s.plan[w] = s.plan[w]||{}; const p = s.plan[w]; p.saat = p.saat||{}; p.hedef = p.hedef||{}; return p; }
const autoHours = (s,d) => dayTasks(s,d).reduce((a,t)=>a+parseHours(taskText(t)),0);
function dayTarget(s,d){ const v = (plan(s,pStart(s,d)).saat||{})[pIdx(s,d)]; return v!=null && v!=="" ? +v : autoHours(s,d); }
const fmtH = h => h ? (Math.round(h*10)/10).toLocaleString("tr-TR")+" saat" : "—";
function weekGoals(s,w){ const h = plan(s,w).hedef||{}; const list = cfg().hedefDers.filter(d=>h[d] && h[d].konu); return {list, h, done:list.filter(d=>h[d].done).length}; }
const kitap = (s,d) => (s.kitaplar||{})[d] || "";
const hoca = (s,d) => (s.hocalar||{})[d] || "";
/* TYT ve AYT kitapları ayrı tutulan dersler (öğrencinin alanına göre); AYT kitabı "Ders|AYT" anahtarında */
const AYT_DERS = {SAY:["Matematik","Fizik","Kimya","Biyoloji"], EA:["Matematik","Tarih","Coğrafya"], "SÖZ":["Tarih","Coğrafya","Felsefe","Din Kültürü"]};
const ikiSinavli = (s, d) => !!s && (AYT_DERS[s.alan]||[]).includes(d);
const kitapK = (s, d, ex) => (s.kitaplar||{})[ex==="AYT" ? d+"|AYT" : d] || "";
/* Takip edilen kitap ve hocalar (ayarlardan düzenlenir). "# Başlık" satırları grup başlığıdır. */
/* Koçun kendi listesi + piyasada öne çıkan kaynaklar (TYT/AYT ayrı); "M:" ile başlayanlar Maarif (9–11. sınıf) listeleri */
const DEF_KAYNAK = {"Matematik":{"kitap":["# Sıfırdan başlayan","345 Start","Antremanlarla Matematik","Acil Matematiğin İlacı","Mikroorijinal","# Orta","345","Bilgi Sarmal","3D","Orijinal","Acil","# Üst düzey","Ergi","Apotemi","Barış","# Öne çıkanlar · TYT","Acil Matematik","345","Bilgi Sarmal","3D","Orijinal","Karekök","Apotemi","Endemik","Hız ve Renk","Yarı Çap","# Öne çıkanlar · AYT","Acil","Orijinal","Bilgi Sarmal","3D","Limit","Karekök","Apotemi","Endemik","345","Birey B"],"hoca":["# Senin listen","Mert Hoca","Bıyıklı Matematik","Rehber Matematik","Şenol Hoca","Eyüp B","SML Matematik","Yaşar Hoca","Mathman","# Öne çıkanlar · TYT","Şenol Hoca","Rehber Matematik","Mert Hoca","Eyüp B","Bıyıklı Matematik","Hocalara Geldik","Matematik Kafası","Ceyhun Hoca","Sıfırdan Sonsuza Matematik","Tonguç Akademi","# Öne çıkanlar · AYT","Mert Hoca","Şenol Hoca","Rehber Matematik","Eyüp B","Matematik Kafası","Selim Yavuz","Mete Ekol Hoca","Hocalara Geldik","Atlas Akademi","Şifreli Matematik"]},"M:Matematik":{"kitap":["# Maarif · öne çıkanlar","Acil","Orijinal (Mikro MÖF)","Palme","Paraf","Çap / Yarıçap","Bilgi Sarmal","Hız ve Renk","Karekök","Limit","Full Matematik"],"hoca":["# Maarif · öne çıkanlar","Şenol Hoca","Rehber Matematik","Mert Hoca","Eyüp B","Bıyıklı Matematik","Matematik Kafası","Sıfırdan Sonsuza Matematik","Hocalara Geldik","Tonguç Akademi","Kampüs"]},"Geometri":{"kitap":["# Sıfırdan başlayan","Geometrinin İlacı","Mikroorijinal","# Orta","345","Bilgi Sarmal","3D","Orijinal","Acil","# Öne çıkanlar · TYT ve AYT","Acil Geometri","345","Bilgi Sarmal","3D","Orijinal","Karekök","Apotemi","Endemik","Kenan Kara Geometri","Hız ve Renk"],"hoca":["# Senin listen","Mert Hoca","Bıyıklı Matematik","Rehber Matematik","Şenol Hoca","Eyüp B","SML Matematik","Yaşar Hoca","Mathman","# Öne çıkanlar · TYT ve AYT","Kenan Kara","Şenol Hoca","Rehber Matematik","Eyüp B","Mert Hoca","Bıyıklı Matematik","Hocalara Geldik","Mete Ekol Hoca","Atlas Akademi","Farklı Ders"]},"M:Geometri":{"kitap":["# Maarif · öne çıkanlar","Acil","Orijinal","Palme","Çap / Yarıçap","Bilgi Sarmal","Hız ve Renk","Karekök","Limit","Aydın","Paraf"],"hoca":["# Maarif · öne çıkanlar","Kenan Kara","Şenol Hoca","Rehber Matematik","Eyüp B","Bıyıklı Matematik","Hocalara Geldik","Tonguç Akademi","Kampüs"]},"Fizik":{"kitap":["# Senin listen","345","Bilgi Sarmal","3D","# Öne çıkanlar · TYT","345","Bilgi Sarmal","3D","Palme","Hız ve Renk","Esen","Aydın","Nihat Bilgin","Limit","Orijinal","# Öne çıkanlar · AYT","345","Bilgi Sarmal","3D","Palme","Esen","Aydın","Nihat Bilgin","Kafadengi","Limit","Acil"],"hoca":["# Senin listen","Özcan Aykın","Altuğ Güneş","VIP Fizik","Umut Öncül","# Öne çıkanlar · TYT","Özcan Aykın","Umut Öncül","Altuğ Güneş","VIP Fizik","Fizikle Barış (Barış Akıncıoğlu)","Ertan Sinan Şahin","Hocalara Geldik","Kolay Fizik","Papatya Hoca","Tonguç Akademi","# Öne çıkanlar · AYT","Özcan Aykın","Umut Öncül","Altuğ Güneş","VIP Fizik","Fizikle Barış (Barış Akıncıoğlu)","Ertan Sinan Şahin","Hocalara Geldik","Fizik Okulu","Kolay Fizik","Yener Hoca (Öğreten Olsa)"]},"M:Fizik":{"kitap":["# Maarif · öne çıkanlar","Orijinal","Aydın","Palme","Paraf","Çap","ENS","Bilgi Sarmal","Hız ve Renk","Limit","Karekök"],"hoca":["# Maarif · öne çıkanlar","Umut Öncül","Özcan Aykın","Fizikle Barış (Barış Akıncıoğlu)","Kolay Fizik","Papatya Hoca","Hocalara Geldik","Tonguç Akademi","Kampüs"]},"Kimya":{"kitap":["# Senin listen","Orbital","345","Bilgi Sarmal","3D","# Öne çıkanlar · TYT","Orbital","345","Bilgi Sarmal","3D","Palme","Hız ve Renk","Aydın","Miray","Limit","Ferrum","# Öne çıkanlar · AYT","Orbital","345","Bilgi Sarmal","3D","Palme","Ferrum","Miray","Aydın","Kafadengi","Esen"],"hoca":["# Senin listen","Görkem Şahin","Ferrum","Kimya Dersleri","# Öne çıkanlar · TYT ve AYT","Görkem Şahin","Kimya Adası","Kimya Özel","Hocalara Geldik","Ferrum","Kimya Dersleri","Bizim Hocalar Kimya","Atlas Akademi","Tonguç Akademi","Kampüs"]},"M:Kimya":{"kitap":["# Maarif · öne çıkanlar","Orijinal","Aydın","Palme","Paraf","Çap","ENS","Bilgi Sarmal","Hız ve Renk","Limit","Orbital"],"hoca":["# Maarif · öne çıkanlar","Görkem Şahin","Kimya Adası","Kimya Özel","Hocalara Geldik","Tonguç Akademi","Kampüs"]},"Biyoloji":{"kitap":["# Senin listen","Biyotik","345","Bilgi Sarmal","3D","# Öne çıkanlar · TYT","Biyotik","345","Bilgi Sarmal","3D","Palme","Hız ve Renk","Limit","Aydın","Esen","Orijinal","# Öne çıkanlar · AYT","Biyotik","345","Bilgi Sarmal","3D","Palme","Limit","Esen","Aydın","Kafadengi","Hız ve Renk"],"hoca":["# Senin listen","Betül Biyoloji","Biosem","Dr. Biyoloji","# Öne çıkanlar · TYT ve AYT","Dr. Biyoloji","Selin Hoca","Betül Biyoloji","Biosem","OnBilim Biyoloji","FUNDAmentals Biyoloji","Hocalara Geldik","Benim Hocam Biyoloji","Bekir Avşar","Barış Hoca Biyoloji"]},"M:Biyoloji":{"kitap":["# Maarif · öne çıkanlar","Biyotik","Orijinal","Aydın","Palme","Paraf","Çap","ENS","Bilgi Sarmal","Hız ve Renk","Limit"],"hoca":["# Maarif · öne çıkanlar","Dr. Biyoloji","Selin Hoca","OnBilim Biyoloji","Biosem","Hocalara Geldik","Tonguç Akademi","Kampüs"]},"Türkçe":{"kitap":["# Senin listen","345 1 Haftada Dil Bilgisi","Bilgi Sarmal","Limit","3D","# Öne çıkanlar · TYT","345","Bilgi Sarmal","3D","Limit","Palme","Hız ve Renk","Apotemi","ENS","Tümler","Paragrafik"],"hoca":["# Senin listen","Rüştü Hoca","Aker Hoca","Deniz Hoca","Emek Taştan","# Öne çıkanlar · TYT","Rüştü Hoca","Önder Hoca","Fulya Hoca","Harun Ardıç","Aker Hoca","Deniz Hoca","Emek Taştan","Benim Hocam Türkçe","Hocalara Geldik","Tonguç Akademi"]},"M:Türkçe":{"kitap":["# Maarif · öne çıkanlar","Limit","Bilgi Sarmal","Palme","Çap","ENS","Paraf","Hız ve Renk","Aydın","Tümler","Yediiklim"],"hoca":["# Maarif · öne çıkanlar","Rüştü Hoca","Önder Hoca","Fulya Hoca","Harun Ardıç","Hocalara Geldik","Tonguç Akademi","Kampüs"]},"Edebiyat":{"kitap":["# Senin listen","Limit","Bilgi Sarmal","# Öne çıkanlar · AYT","Limit","Bilgi Sarmal","345","3D","Palme","Hız ve Renk","Benim Hocam","Kültür","FDD","Yediiklim"],"hoca":["# Senin listen","Rüştü Hoca","Aker Hoca","Deniz Hoca","Emek Taştan","# Öne çıkanlar · AYT","Rüştü Hoca","Önder Hoca","Fulya Hoca","Harun Ardıç","Benim Hocam Edebiyat","Hocalara Geldik","Tonguç Akademi","Aker Hoca","Deniz Hoca","Emek Taştan"]},"M:Edebiyat":{"kitap":["# Maarif · öne çıkanlar","Limit","Bilgi Sarmal","Palme","Çap","ENS","Paraf","Hız ve Renk","Aydın","Tümler","Yediiklim"],"hoca":["# Maarif · öne çıkanlar","Rüştü Hoca","Önder Hoca","Fulya Hoca","Harun Ardıç","Hocalara Geldik","Tonguç Akademi","Kampüs"]},"Tarih":{"kitap":["# Senin listen","Zeduva","Limit","Bilgi Sarmal","# Öne çıkanlar · TYT ve AYT","Zeduva","Limit","Bilgi Sarmal","345","3D","Yediiklim","Kültür","Benim Hocam","Hız ve Renk","Palme"],"hoca":["# Senin listen","Tarihin Kodları","Soner Ardıç","# Öne çıkanlar · TYT ve AYT","Tarihin Kodları","Soner Ardıç","KR Akademi (Burak Ünsur)","Sadettin Akyayla","Selami Yalçın","Hocalara Geldik","Atlas Akademi","Online Derslerim","Tonguç Akademi","Kampüs"]},"M:Tarih":{"kitap":["# Maarif · öne çıkanlar","Limit","Bilgi Sarmal","Zeduva","Palme","Çap","ENS","Paraf","Hız ve Renk","Yediiklim","Aydın"],"hoca":["# Maarif · öne çıkanlar","Tarihin Kodları","KR Akademi (Burak Ünsur)","Sadettin Akyayla","Hocalara Geldik","Tonguç Akademi","Kampüs"]},"Coğrafya":{"kitap":["# Senin listen","Zeduva","Limit","Bilgi Sarmal","Haritalar Kitabı (Coğrafyanın Kodları)","# Öne çıkanlar · TYT ve AYT","Zeduva","Limit","Bilgi Sarmal","345","3D","Yediiklim","Benim Hocam","Haritalar Kitabı (Coğrafyanın Kodları)","Hız ve Renk","Palme"],"hoca":["# Senin listen","Coğrafyanın Kodları","# Öne çıkanlar · TYT ve AYT","Coğrafyanın Kodları","Bayram Meral","Yavuz Tuna","Sosyal Hocam","Coğrafya Cepte","Hocalara Geldik","Atlas Akademi","Tonguç Akademi","Kampüs","Limit Yayınları"]},"M:Coğrafya":{"kitap":["# Maarif · öne çıkanlar","Limit","Bilgi Sarmal","Zeduva","Palme","Çap","ENS","Paraf","Hız ve Renk","Yediiklim","Aydın"],"hoca":["# Maarif · öne çıkanlar","Coğrafyanın Kodları","Bayram Meral","Yavuz Tuna","Hocalara Geldik","Tonguç Akademi","Kampüs"]},"Felsefe":{"kitap":["# Senin listen","Bilgi Sarmal","Limit","# Öne çıkanlar · TYT ve AYT","Bilgi Sarmal","Limit","345","3D","Palme","Yediiklim","Benim Hocam","Hız ve Renk","Kültür","Zeduva"],"hoca":["# Senin listen","Felsefe Atölyesi","# Öne çıkanlar · TYT ve AYT","Felsefe Atölyesi","Can Köni","Sosyal Hocam","Kampüs","Sevgi Bilgin (Bi Ders Anlatımı)","Hocalara Geldik","Tonguç Akademi","Benim Hocam"]},"M:Felsefe":{"kitap":["# Maarif · öne çıkanlar","Limit","Bilgi Sarmal","Palme","Çap","Paraf","Hız ve Renk","Yediiklim"],"hoca":["# Maarif · öne çıkanlar","Felsefe Atölyesi","Can Köni","Sosyal Hocam","Hocalara Geldik","Tonguç Akademi","Kampüs"]},"Din Kültürü":{"kitap":["# Öne çıkanlar · TYT ve AYT","Bilgi Sarmal","Limit","345","3D","Yediiklim","Palme"],"hoca":["# Öne çıkanlar · TYT ve AYT","Hocalara Geldik","Tonguç Akademi","Benim Hocam"]},"M:Din Kültürü":{"kitap":["# Maarif · öne çıkanlar","Limit","Bilgi Sarmal","Palme","Çap","Yediiklim"],"hoca":["# Maarif · öne çıkanlar","Hocalara Geldik","Tonguç Akademi","Kampüs"]},"_brans":{"kitap":["345 Branş Deneme","Bilgi Sarmal Branş Deneme","3D Branş Deneme","Orijinal Branş Deneme"]}}
;
const kaynakListe = (d, k, mx) => { const K = S.settings.kaynak || DEF_KAYNAK, al = key => (K[key]||DEF_KAYNAK[key]||{})[k];
  if(mx){ const m = al("M:"+d); if(m && m.length) return m; } return al(d) || []; };
const kaynakBol = v => [...new Set(String(v||"").split(/\s+[+·]\s+/).map(x=>x.trim()).filter(Boolean))];
let KYS = [], DYK = {};
function linesToTasks(old, text){
  const pool = old.slice();
  return text.split("\n").map(x=>x.trim()).filter(Boolean).map(line=>{
    const i = pool.findIndex(o=>taskText(o)===line);
    if(i>=0){ const o = pool.splice(i,1)[0]; return {id:o.id, t:line, done:!!o.done, doneAt:o.doneAt||null, ...(o.dk?{dk:o.dk}:{})}; }
    return {id:uid(), t:line, done:false, doneAt:null};
  });
}

/* Görevin dersine ait bu haftaki hedef konu, kitap ve hoca (öğrenci ekranında görevin altında küçük yazı) */
function gorevHedef(s, date, text){ if(!s) return ""; const lt = trLow(text);
  if(/problem/.test(lt)){ /* Matematik hedefinde Problemler bölümünden seçilen (ya da adında "problem" geçen) konular problem görevinin altında görünür */
    const pt = new Set(((CURX().TYT||[]).find(x=>x.k==="prob")||{}).t||[]), mk = splitKonu((((plan(s, pStart(s,date)).hedef)||{})["Matematik"]||{}).konu);
    const pr = mk.filter(x=>pt.has(x) || /problem/i.test(x));
    return `<div class="thd">${pr.length?`<span>${icon("target","xs")}${esc(pr.join(", "))}</span>`:""}<span>${icon("flame","xs")}Günlük rutin</span></div>`; }
  if(/paragraf/.test(lt)) return `<div class="thd"><span>${icon("flame","xs")}Günlük rutin</span></div>`; const kod = dersKodu(text); if(!kod || kod==="den" || kod==="oku") return "";
  const d = cfg().hedefDers.find(x=>dersKodu(x)===kod); if(!d) return "";
  const hd = ((plan(s, pStart(s,date)).hedef)||{})[d] || {}, hc = hoca(s,d), sx0 = /\bAYT\b/i.test(text) ? "AYT" : /\bTYT\b/i.test(text) ? "TYT" : "";
  const kt = ikiSinavli(s,d) ? (sx0 ? kitapK(s,d,sx0) : [kitapK(s,d,"TYT") && (kitapK(s,d,"AYT") ? "TYT: " : "")+kitapK(s,d,"TYT"), kitapK(s,d,"AYT") && "AYT: "+kitapK(s,d,"AYT")].filter(Boolean).join(" · ")) : kitap(s,d);
  let konu = hd.konu || ""; const sx = /\bAYT\b/i.test(text) ? "AYT" : /\bTYT\b/i.test(text) ? "TYT" : "";
  if(sx && konu){ konu = splitKonu(konu).filter(n=>{ const e = konuEx(s,d,n); return !e || e==="ORT" || e===sx; }).join(", "); } /* AYT görevinde sadece AYT konuları, TYT'de TYT */
  if(d==="Matematik" && konu){ const pt = new Set(((CURX().TYT||[]).find(x=>x.k==="prob")||{}).t||[]), kalan = splitKonu(konu).filter(x=>!pt.has(x) && !/problem/i.test(x)); if(kalan.length) konu = kalan.join(", "); } /* problem konuları problem görevinde */
  const par = [konu ? `<span>${icon("target","xs")}${esc(konu)}</span>` : "", kt ? `<span>${icon("book","xs")}${esc(kt)}</span>` : "", hc ? `<span>${icon("users","xs")}${esc(hc)}</span>` : ""].filter(Boolean);
  return par.length ? `<div class="thd">${par.join("")}</div>` : ""; }
function taskRow(t, date, opts={}){
  const h = parseHours(taskText(t)), s = opts.s, ogr = s && !A(), run = !!(s && s.timer && s.timer.task && s.timer.task.id===t.id);
  const sayac = run ? `<div class="trun"><span class="tlive num" data-tlive>${clock(timerMin(s)*60)}</span><button class="btn sm" data-act="tgbitir" data-v="ara">${icon("stop","xs")} Durdur</button></div>` : "";
  const sag = `<div class="tright">${h?`<span class="pill">${icon("clock","xs")}${fmtH(h)}</span>`:""}${ogr && !t.done && !run && date<=today() ? `<button class="tplay" data-act="tgbasla" data-date="${date}" data-id="${t.id}" aria-label="Bu görev için sayacı başlat" title="Sayacı başlat">${icon("play","xs")}</button>`:""}</div>`;
  const sira = opts.next===t.id && !run;
  return `<div class="task ${t.done?"done":""} ${run?"running":""} ${sira?"sira":""}">
    <button class="tick" data-act="tick" data-date="${date}" data-id="${t.id}" aria-pressed="${!!t.done}" aria-label="${t.done?"Tamamlandı":"Tamamla"}">${icon("check","sm")}</button>
    <div style="min-width:0">${sira?`<span class="siratag">Seçili</span>`:""}<div class="tt" style="font-weight:600">${esc(taskText(t))}</div>${gorevHedef(s, date, taskText(t))}${(dk=>dk?`<div class="thd"><span>${icon("timer","xs")}${fmtMin(dk)} çalıştın</span></div>`:"")((t.dk||0) + (s ? bekGorev(s, t.id) : 0))}${sayac}</div>
    ${sag}
  </div>`;
}
/* Görev sayacı: başlat / bitir (bitirdim = görevi de tamamla) */
/* Kronometre süresini sunucuda ARTIRARAK yaz: telefon eski bir kopyayla açılmış olsa bile günün toplamı silinmez (30 Kasım 2026).
   Yerel değer ve BASE aynı yapılır ki alan alan yazıcı bu alanı ayrıca (mutlak değerle) yazmasın. */
/* Kronometre durdurma (1 Aralık 2026): telefon süreyi kendisi EKLEMEZ; "bekleyen kayıt" bırakır, sunucu (functions/sayac.js) tam bir kez işler.
   Kayıt anında düz yazılır: Firestore onu telefonun hafızasındaki kuyruğa alır, uygulama hemen kapansa da kaybolmaz.
   Aynı sayacı iki cihaz/iki sekme kapatsa da anahtar (sayacın başlangıcı) aynı olduğundan süre bir kez eklenir. */
function sayacKaydiGonder(id, key, rec){ const kol = KOL(id); rec = JSON.parse(JSON.stringify(rec)); /* tanımsız alan Firestore'da reddedilir */
  const isle = () => { const b = BASE.get(kol+"/"+id); if(b){ b.sayacBekleyen = {...(b.sayacBekleyen||{}), [key]: rec}; if("timer" in b) b.timer = null; } };
  if(window.ZK_ONZ){ isle(); return; }
  /* BASE yalnız sunucu kabul ettikten sonra işlenir; reddedilirse normal kayıt yolu (persistDoc) sayacın kapanışını yeniden yazar (17 Aralık 2026) */
  updateDoc(doc(fdb,kol,id), new FieldPath("sayacBekleyen", key), rec).then(isle).catch(e=>{ console.error(e); persistDoc(kol, id, 0); toast("Süre kaydedilemedi, tekrar deneniyor"); }); }
function sayacDurdur(bitti, sifir){ if(kronoAktif(st())) return kronoDurdur(bitti); let added = 0, ad = "", key = null, rec = null; const id = sid(); /* sifir: süre yazmadan kapat (unutulan sayaç) */
  mutate(s=>{ if(!s.timer) return; const T = s.timer; key = String(T.start); const parca = sifir ? {} : sayacParca(T.start, simdi(), kronTavan());
    added = Object.values(parca).reduce((a,m)=>a+m, 0);
    const tk = T.task; if(tk){ const it = dayTasks(s, tk.date).find(x=>x.id===tk.id); if(it){ ad = taskText(it); if(bitti){ it.done = true; it.doneAt = today(); } } }
    rec = {parca, gorev: tk ? {id:tk.id, ...(tk.date ? {date:tk.date} : {})} : null, at: Math.round(simdi()), ders: timerDers(s) || null};
    s.sayacBekleyen = {...(s.sayacBekleyen||{}), [key]: rec}; s.timer = null; s.timerSon = Math.round(simdi()); });
  if(rec) sayacKaydiGonder(id, key, rec);
  return {added, ad}; }
/* Sunucudan gelen kayıtta, kapanış kaydı bırakılmış sayaç artık çalışmıyor sayılır (sunucu birazdan kapatacak) */
/* Sunucudan gelen kaydı aynı nesnenin İÇİNE yaz (3 Aralık 2026): açık bir pencere (ör. deneme ekleme) kaydı açıldığı anda tutar;
   kayıt yeni bir nesneyle değiştirilirse pencere eski nesneye yazar ve "Kaydet" hiçbir şey kaydetmez. */
function yerinde(m, id, v){ const o = m.get(id); if(o && typeof o === "object" && !Array.isArray(o) && o !== v){ Object.keys(o).forEach(k=>{ if(!(k in v)) delete o[k]; }); Object.assign(o, v); OGR_ID.set(o, id); return o; } m.set(id, v); if(v && typeof v === "object") OGR_ID.set(v, id); return v; }
function sayacNormal(v, id){ if(v && kronoV2(id)){ kronoCevirBak(v, id); v.timer = kronoTimerOf(v); return v; }
  const T = v && v.timer; if(T && T.start != null){ const k = String(T.start); if((v.sayacBekleyen||{})[k] || (v.sayacIslenen||{})[k]) v.timer = null; } return v; }
/* ---------- Kronometre v2 · defter (20 Aralık 2026) ----------
   Koç ayarı kronoMod: kapali | pilot (kronoPilot) | herkes. Açık olan öğrencide her oturum kaydın krono.<başlangıç ms> satırıdır.
   Bu cihaz yalnız kendi hücresine yazar: oturumu açar, kendi durdurma anını (bitis.<cihaz>) ya da "unuttun mu?" cevabını yazar.
   Günün süresini sunucu defterden makbuzla işler (public/krono.js = functions/krono.js); timer alanı sunucunun aynasıdır, burada defterden çıkarılır.
   Kapalıyken her şey eski düzende çalışır (sayacBekleyen / sayacIsle). */
const kronoV2 = id => !!id && id !== ONZ_ID && kronoAcikMi(S.settings, id);
const kronoAktif = s => !!s && !window.ZK_ONZ && kronoV2(OGR_ID.get(s) || (!A() && s === S.students.get(S.me) ? S.me : null));
/* Ekrandaki sayaç: defterdeki en erken açık oturum; yoksa eski sürümün açıp sunucunun henüz deftere geçirmediği sayaç (tavanı aşmadıysa) */
function kronoTimerOf(v){ const now = simdi(), tv = kronTavan(), ac = kronoAciklar(v, now, tv); if(ac.length) return kronoTimer(ac[0][0], ac[0][1]);
  const T = v.timer, k = T && typeof T.start === "number" ? String(T.start) : null;
  if(k && !(v.krono||{})[k] && !(v.sayacBekleyen||{})[k] && !(v.sayacIslenen||{})[k] && !(v.sayacBekci||{})[k] && now - T.start < tv*60000) return T;
  return null; }
/* Eski sürümün bıraktığı kayıt varsa sunucudan çevirmesini iste (kronoKirli), dakikada en fazla bir kez */
function kronoCevirBak(v, id){ if(A() || id !== S.me || window.ZK_ONZ || !v || v.kronoKirli !== undefined) return; const I = v.sayacIslenen || {}, T = v.timer, k = T && typeof T.start === "number" ? String(T.start) : null;
  const eski = (k && !(v.krono||{})[k] && !(v.sayacBekleyen||{})[k] && !I[k]) || Object.keys(v.sayacBekci||{}).length || Object.keys(v.sayacBekleyen||{}).some(x => !I[x]);
  if(!eski || Date.now() - (CEVIR_SON[id]||0) < 60000) return; CEVIR_SON[id] = Date.now(); setTimeout(() => kronoYaz(id, []), 0); }
/* Yalnız verilen hücreleri yazar (alan yolu ile); internet yoksa Firestore kuyruğa alır, bağlanınca gönderir */
function kronoYaz(id, ciftler){ if(window.ZK_ONZ || !id) return; const args = []; ciftler.forEach(([segs, v]) => args.push(new FieldPath(...segs), v)); args.push(new FieldPath("kronoKirli"), true);
  updateDoc(doc(fdb, KOL(id), id), ...args).catch(e => { console.error(e); toast(e && e.code==="permission-denied" ? "Kronometre kaydedilemedi (yetki yok)" : "Kronometre kaydedilemedi, internet bağlantını kontrol et"); }); }
/* Her saniye: ekrandaki sayacı defterden yeniden çıkar (tavan doldu, başka cihaz durdurdu, ayar geç geldi) */
function kronoTik(){ const s = st(); if(!kronoAktif(s)) return false; kronoCevirBak(s, sid()); const T = kronoTimerOf(s); if(!kronoEsit(s.timer || null, T)){ s.timer = T; render(); } return true; }
function sayacBaslat(T){ const s = st(), id = sid(); if(!s) return;
  if(!kronoAktif(s)){ mutate(x=>{ x.timer = T; }); return; }
  const k = String(T.start), tk = T.task || {}, dz = T.ders || kronoGorevDers(s, tk.id, tk.date), o = {b:T.start, t:kronTavan(), cid:T.cid, cihaz:T.cihaz, ...(dz?{d:dz}:{}), ...(tk.id?{g:tk.id}:{}), ...(tk.id && tk.date?{gd:tk.date}:{}), ...(T.km?{km:T.km}:{})};
  s.krono = {...(s.krono||{}), [k]: o}; s.timer = kronoTimer(k, o); kronoYaz(id, [[["krono", k], o]]); canliSenk(); }
/* Görev sayacının dersi (Ders dağılımı için; eski düzendeki timerDers ile aynı kural) */
function kronoGorevDers(s, g, gd){ if(!s || !g) return ""; const it = dayTasks(s, gd).find(x=>x.id===g); if(!it) return ""; return (/paragraf/i.test(taskText(it)) ? "tr" : dersKodu(taskText(it))) || ""; }
/* Durdur: açık oturumların HEPSİNE bu cihazın durdurma anı yazılır (başka cihazda açılmış olsa da) */
function kronoDurdur(bitti){ const s = st(), id = sid(); let added = 0, ad = ""; if(!s) return {added, ad};
  const now = Math.round(simdi()), tv = kronTavan(), ciftler = [], K = {...(s.krono||{})}, kapat = kronoAciklar(s, now, tv).map(([k])=>k), T = s.timer;
  if(T && typeof T.start === "number" && !K[String(T.start)]){ const k = String(T.start), tk = T.task || {}; /* eski sürümün açtığı sayaç: alan alan yazılır, sunucunun çevirisiyle birleşir */
    const o = {b:T.start, t:tv, ...(T.cid?{cid:T.cid}:{}), ...(T.cihaz?{cihaz:T.cihaz}:{}), ...(T.ders?{d:T.ders}:{}), ...(tk.id?{g:tk.id}:{}), ...(tk.id && tk.date?{gd:tk.date}:{})};
    K[k] = o; Object.entries(o).forEach(([a, v]) => ciftler.push([["krono", k, a], v])); kapat.push(k); }
  kapat.forEach(k => { const dz = !K[k].d && kronoGorevDers(s, K[k].g, K[k].gd); if(dz){ K[k] = {...K[k], d:dz}; ciftler.push([["krono", k, "d"], dz]); } /* ders dağılımı için (eski düzende timerDers) */
    K[k] = {...K[k], bitis:{...(K[k].bitis||{}), [CIHAZ]: now}}; ciftler.push([["krono", k, "bitis", CIHAZ], now]); });
  const KT = kronoKatki(K, now, tv); added = kapat.reduce((a, k) => a + (KT[k] && KT[k].tip === "bitti" ? KT[k].top : 0), 0);
  const tk = T && T.task;
  mutate(x=>{ x.krono = K; x.timer = null; x.timerSon = now; if(tk){ const it = dayTasks(x, tk.date).find(y=>y.id===tk.id); if(it){ ad = taskText(it); if(bitti){ it.done = true; it.doneAt = today(); } } } });
  kronoYaz(id, ciftler); return {added, ad}; }
/* Sunucunun henüz işlemediği süre (gösterim). Önbellek: aynı defter ve 5 saniye */
function kronoBek(s){ if(!s || !s.krono || !kronoAktif(s)) return null; const t = Math.floor(simdi()/5000), c = KB_ON.get(s);
  if(c && c.t === t && c.k === s.krono && c.u === s.kronoUyg) return c.v; const v = kronoBekleyen(s, simdi(), kronTavan()); KB_ON.set(s, {t, k:s.krono, u:s.kronoUyg, v}); return v; }
const eskiBekler = s => { const K = s.krono || {}, I = s.sayacIslenen || {}; return Object.entries(s.sayacBekleyen||{}).filter(([k]) => !I[k] && !K[k]).map(([, r]) => r || {}); };
const bekGun = (s, d) => { const kb = kronoBek(s); if(!kb) return bekleyenGunDk(s, d); return (kb.gun[d]||0) + eskiBekler(s).reduce((a, r) => a + (Number((r.parca||{})[d])||0), 0); };
const bekGorev = (s, id) => { const kb = kronoBek(s); if(!kb) return bekleyenGorevDk(s, id); return (kb.gorev[id]||0) + eskiBekler(s).reduce((a, r) => a + (r.gorev && r.gorev.id === id ? Object.values(r.parca||{}).reduce((b, m) => b + (Number(m)||0), 0) : 0), 0); };
/* Unutulan (tavanı aşmış, cevapsız) oturumlar + eski sürümün sayacBekci'si (sunucu henüz çevirmediyse) */
function kronoSoruList(s){ if(!kronoAktif(s)) return []; const tv = kronTavan(), L = kronoUnutulanlar(s, simdi(), tv), var_ = new Set(L.map(o=>o.k)), K = s.krono || {};
  Object.entries(s.sayacBekci||{}).forEach(([k, b]) => { if(var_.has(k) || K[k] || (s.sayacIslenen||{})[k] || !/^\d{13}$/.test(k)) return; L.push({k, b:+k, gun:trGun(+k), g:(b && b.g) || null, gd:(b && b.gd) || null, t:tv}); });
  return L.sort((a, b) => a.b - b.b); }
function goalsCard(s, w, opts={}){
  const {list, h, done} = weekGoals(s,w);
  if(!list.length) return opts.compact ? "" : `<div class="card"><h3>Bu haftanın hedefleri</h3><div class="empty">Koçun bu hafta için hedef konu girmedi.</div></div>`;
  return `<div class="card"><div class="sech"><h3>${opts.title||"Bu haftanın hedefleri"}</h3><span class="small ${done===list.length?"up":"muted"}" style="font-weight:700">${done}/${list.length} konu</span></div>
    <div class="tasks" style="margin-top:4px">${list.map(d=>`<div class="task ${h[d].done?"done":""}"><button class="tick" data-act="gtick" data-w="${w}" data-ders="${esc(d)}" aria-pressed="${!!h[d].done}" aria-label="${esc(d)} hedefi">${icon("check","sm")}</button>
      <div style="min-width:0"><div class="ts" style="font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--ac);text-decoration:none">${esc(d)}</div><div class="tt" style="font-weight:600">${esc(h[d].konu)}</div>${kitap(s,d)||kitapK(s,d,"AYT")||hoca(s,d)?`<div class="tm">${ikiSinavli(s,d) ? [["TYT",kitapK(s,d,"TYT")],["AYT",kitapK(s,d,"AYT")]].filter(x=>x[1]).map(([e,v])=>`<span>${icon("book","xs")}<b class="exs ex-${e}">${e}</b> ${esc(v)}</span>`).join("") : (kitap(s,d)?`<span>${icon("book","xs")}${esc(kitap(s,d))}</span>`:"")}${hoca(s,d)?`<span>${icon("users","xs")}${esc(hoca(s,d))}</span>`:""}</div>`:""}</div><span></span></div>`).join("")}</div></div>`;
}
function dayFooter(s, d){
  const tg = dayTarget(s,d), m = minutes(s,d), p = tg ? Math.min(1, m/60/tg) : 0;
  return `<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:8px">
    <div class="sech small"><span class="muted" style="display:flex;gap:6px;align-items:center">${icon("clock","xs")} Çalışma süresi</span><span><b class="num">${fmtMin(m)}</b> <span class="faint">/ ${fmtH(tg)}</span></span></div>
    ${tg?`<div class="bar"><i style="width:${p*100}%;background:${p>=1?"var(--good)":"var(--ac)"}"></i></div>`:""}</div>`;
}

/* ---------- Yazılı haftası (plan[w].yazili + plan[w].yazilar [{ders, tarih}]) ---------- */
function yaziliKart(s, w, edit){ const p = plan(s,w); if(!p.yazili) return "";
  const t = today(), l = (p.yazilar||[]).map((y,i)=>({...y, i})).sort((a,b)=>(a.tarih||"").localeCompare(b.tarih||""));
  const kalan = d => { if(!d) return ""; const g = Math.round((new Date(d+"T12:00:00")-new Date(t+"T12:00:00"))/864e5); return g===0?"bugün":g===1?"yarın":g>0?`${g} gün kaldı`:"geçti"; };
  return `<div class="card yzk"><div class="sech"><h3>📝 Yazılı haftası</h3>${edit?`<button class="btn sm" data-act="yazili" data-w="${w}">Kaldır</button>`:`<span class="faint small">${l.length} yazılı</span>`}</div>
    ${l.length?`<div class="yzl">${l.map(y=>`<div class="yzr ${y.tarih===t?"bugun":y.tarih&&y.tarih<t?"gecti":""}"><b>${esc(y.ders)}</b><span class="small muted">${y.tarih?`${GUN[dIdx(y.tarih)]} ${shortDate(y.tarih)} · ${kalan(y.tarih)}`:"tarih yok"}</span>${edit?`<button class="iconbtn sm" data-act="yzsil" data-w="${w}" data-i="${y.i}" aria-label="Sil">${icon("x","sm")}</button>`:""}</div>`).join("")}</div>`:`<p class="muted small" style="margin:6px 0 0">${edit?"Yazılıları aşağıdan ekle; öğrenci ders ve tarihleri programında görür.":"Koçun bu haftayı yazılı haftası olarak işaretledi."}</p>`}
    ${edit?`<div class="yzadd"><input type="text" id="yz-ders" placeholder="Ders (ör. Matematik)" list="yz-dersler"><datalist id="yz-dersler">${["Matematik","Fizik","Kimya","Biyoloji","Türk Dili ve Edebiyatı","Tarih","Coğrafya","Felsefe","Din Kültürü","İngilizce","Arapça","Geometri"].map(x=>`<option value="${x}">`).join("")}</datalist><input type="date" id="yz-tarih" value="${(l.length && l[l.length-1].tarih) || (today() >= w ? today() : w)}"><button class="btn sm pri" data-act="yzekle" data-w="${w}">${icon("plus","xs")} Ekle</button></div>`:""}</div>`; }
const yaziliGun = (s, d) => ((plan(s, pStart(s,d)).yazili && plan(s, pStart(s,d)).yazilar) || []).filter(y=>y.tarih===d).map(y=>y.ders);

function pProgram(s, edit){ return edit ? planEditor(s) : studentProgram(s); }

function weekNav(s){ const w = S.week, an = (s.donem||[]).includes(w);
  return `<div class="wknav"><button class="iconbtn" data-act="wk" data-d="-1" aria-label="Önceki hafta">${icon("back","sm")}</button><b>${shortDate(w)} – ${shortDate(pEnd(s,w))}${w===curStart(s)?` <span class="pill ac">Bu hafta</span>`:""}${an?`<div class="faint small" style="font-weight:600">Görüşme: ${GUN[dIdx(w)]} ${shortDate(w)}</div>`:""}</b><button class="iconbtn" data-act="wk" data-d="1" aria-label="Sonraki hafta">${icon("chev","sm")}</button></div>`; }

/* ---------- Çalışma kartı: program + kronometre bir arada (bugün) ---------- */
function siradaki(s, d){ return dayTasks(s,d).find(x=>!x.done) || null; }
function halka(p){ const r = 46, c = 2*Math.PI*r, o = c*(1-Math.min(1,Math.max(0,p)));
  return `<svg class="halka" viewBox="0 0 108 108" aria-hidden="true"><circle cx="54" cy="54" r="${r}" class="hz"/><circle cx="54" cy="54" r="${r}" class="hd" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${o.toFixed(1)}" transform="rotate(-90 54 54)"/></svg>`; }
function calismaKart(s, sira){
  const t = today(), run = !!(s.timer && s.timer.start), m = minutes(s,t), tg = dayTarget(s,t), p = tg ? m/60/tg : 0;
  const l = dayTasks(s,t), dn = l.filter(x=>x.done).length, kalan = tg ? Math.max(0, tg*60 - m) : 0;
  const ozet = `<div class="ckozet"><div class="ckh">${halka(p)}<span class="ckp num">%${Math.round(Math.min(1,p)*100)}</span></div>
    <div class="ckm"><div class="ckb"><b class="num" id="liveMin">${fmtMin(m)}</b>${tg?` <span>/ ${fmtH(tg)}</span>`:""}</div>
    <div class="cks">${tg ? (kalan ? `Bugünkü hedefe ${fmtMin(kalan)} kaldı` : "Bugünün süre hedefi tamam 🎉") : "Bugün çalıştığın süre"}${l.length?` · ${dn}/${l.length} görev`:""}</div></div></div>`;
  if(run){ const it = s.timer.task ? dayTasks(s, s.timer.task.date).find(x=>x.id===s.timer.task.id) : null, ders = timerDers(s);
    return `<div class="card ck run">
      <div class="ckust"><span class="ckdot"></span>${it ? "Göreve çalışıyorsun" : ders ? esc(dersEt(ders))+" çalışıyorsun" : "Serbest çalışıyorsun"}</div>
      <div class="ckclock num" data-tlive>${clock(timerMin(s)*60)}</div>
      ${it ? `<div class="ckgorev">${esc(taskText(it))}</div>` : ""}
      <div class="ckbtns">${it ? `<button class="ckbtn ara" data-act="tgbitir" data-v="ara">${icon("pause","sm")} Ara ver</button><button class="ckbtn bitti" data-act="tgbitir" data-v="bitti">${icon("check","sm")} Bitirdim</button>`
        : `<button class="ckbtn bitti" data-act="tstop">${icon("stop","sm")} Bitir ve kaydet</button>`}</div>
      ${ozet}</div>`; }
  return `<div class="card ck">
    ${ozet}
    ${sira ? (()=>{ const acik = l.filter(x=>!x.done), sec = acik.find(x=>x.id===S.ckSec) || sira, cok = acik.length > 1;
      return `<div class="cksec"><span class="cksl">${cok ? "Hangi göreve çalışacaksın?" : "Sıradaki görev"}</span>
        <div class="cklist" role="radiogroup" aria-label="Görev seç">${acik.map(x=>`<button class="ckg ${x.id===sec.id?"on":""}" role="radio" aria-checked="${x.id===sec.id}" data-act="cksec" data-v="${x.id}"><i></i><span>${esc(taskText(x))}</span></button>`).join("")}</div>
        <button class="ckbtn go full" data-act="tgbasla" data-date="${t}" data-id="${sec.id}">${icon("play","sm")} Başla</button></div>`; })()
      : `<div class="cksira"><div class="ckst">${l.length ? "Bugünün görevlerini bitirdin 💪" : "Bugün için görev yok"}</div></div>`}
    <button class="cklink" data-act="tstart">${icon("timer","xs")} Görev seçmeden serbest çalış</button></div>`; }
function studentProgram(s){
  const w = S.week, t = today(), ws = weekStats(s,w), g = weekGoals(s,w);
  const PD = pDays(s,w); let tgW = 0; PD.forEach(d=>tgW += dayTarget(s, d));
  const strip = `<div class="strip">${PD.map(d=>{ const x=GUNK[dIdx(d)], l=dayTasks(s,d), all=l.length&&l.every(y=>y.done);
    return `<button class="dbtn ${d===t?"today":""}" data-act="day" data-v="${d}" aria-pressed="${S.pmode==="gun"&&S.day===d}" style="--p:${l.length?Math.round(l.filter(y=>y.done).length/l.length*100):0}">${x}<b class="num">${dNum(d)}</b>${l.length?`<i class="${all?"":"p"}"></i>`:""}</button>`; }).join("")}</div>`;
  const hero = `<div class="hero goal" style="display:flex"><div class="goalrow"><span class="ic2">${icon("target")}</span><div style="flex:1"><h3>Haftalık durum</h3><p>${ws.all?`${ws.done}/${ws.all} görev`:"Görev yok"}${g.list.length?` · ${g.done}/${g.list.length} hedef konu`:""} · ${fmtMin(ws.min)}${tgW?` / ${fmtH(tgW)}`:""}</p></div><b class="num" style="font-size:20px">%${ws.pct==null?0:Math.round(ws.pct*100)}</b></div><div class="bar"><i style="width:${(ws.pct||0)*100}%"></i></div></div>`;
  let body;
  if(S.pmode==="gun"){
    const d = S.day && PD.includes(S.day) ? S.day : (PD.includes(t) ? t : w);
    const l = dayTasks(s,d), dn = l.filter(x=>x.done).length, sira = d===t ? (l.find(x=>!x.done && x.id===S.ckSec) || siradaki(s,t)) : null;
    body = `${d===t?calismaKart(s, sira):""}<div class="card"><div class="sech"><h3>${GUN[dIdx(d)]}, ${shortDate(d)}${yaziliGun(s,d).map(x=>` <span class="pill warn">${esc(x)} yazılısı</span>`).join("")}</h3><span class="small ${dn===l.length&&l.length?"up":"muted"}" style="font-weight:700">${l.length?`${dn}/${l.length}`:""}</span></div>
      <div class="tasks" style="margin-top:4px">${l.length? l.map(x=>taskRow(x,d,{s, next:sira&&sira.id})).join("") : `<div class="empty">Bu gün için görev yok.</div>`}</div>${d===t?"":dayFooter(s,d)}
      ${d===t?`<button class="btn full" style="margin-top:12px" data-act="go" data-v="kronometre">${icon("chart","sm")} Haftalık çalışma grafiğim</button>`:""}</div>
      ${goalsCard(s,w)}`;
  } else {
    let rows = "";
    for(const d of PD){ const l=dayTasks(s,d), dn=l.filter(x=>x.done).length, m=minutes(s,d), tg=dayTarget(s,d);
      rows += `<tr class="${d===t?"today":""}"><td>${GUNK[dIdx(d)]} <span class="faint">${dNum(d)}</span></td><td class="r num">${l.length?`${dn}/${l.length}`:"—"}</td><td class="r num faint">${tg?fmtH(tg).replace(" saat","s"):"—"}</td><td class="r num" style="${tg&&m/60>=tg?"color:var(--good)":""}">${m?fmtMin(m):"—"}</td></tr>`; }
    body = `${goalsCard(s,w)}<div class="card"><h3>Günlük tablo</h3><div class="wrapx"><table class="wtable" style="margin-top:8px"><thead><tr><th>Gün</th><th class="r">Görev</th><th class="r">Hedef</th><th class="r">Yapılan</th></tr></thead><tbody>${rows}</tbody>
      <tfoot><tr><td>Toplam</td><td class="r num">${ws.done}/${ws.all}</td><td class="r num faint">${tgW?fmtH(tgW).replace(" saat","s"):"—"}</td><td class="r num">${fmtMin(ws.min)}</td></tr></tfoot></table></div></div>`;
  }
  return `${topbar(`<h1 class="ttl">Programım</h1>`, `<button class="iconbtn" data-act="wk" data-d="0" aria-label="Bu haftaya dön">${icon("cal")}</button>`)}
  <div class="page">
    <div class="seg"><button data-act="pmode" data-v="gun" aria-pressed="${S.pmode==="gun"}">Günlük</button><button data-act="pmode" data-v="hafta" aria-pressed="${S.pmode==="hafta"}">Haftalık</button></div>
    ${weekNav(s)}${yaziliKart(s, w, false)}${S.pmode==="gun"?strip:""}${S.pmode==="gun" && (S.day && PD.includes(S.day) ? S.day : (PD.includes(t) ? t : w))===t ? "" : hero}${body}
    <p class="faint small" style="text-align:center">Programını koçun hazırlıyor. Bitirdiğin satırı ve hedef konuyu işaretle; koçun anında görür.</p>
  </div>`;
}

function planEditor(s){
  if(S.week === curStart(s) && S.tekrarK !== S.cur+"|"+today()) setTimeout(haftaTamamla, 0);
  const w = S.week, p = plan(s,w), h = p.hedef||{}, ws = weekStats(s,w), g = weekGoals(s,w);
  const goals = `<div class="card"><div class="sech"><h3>Haftalık hedefler</h3><span class="faint small">${g.list.length?`Öğrenci ${g.done}/${g.list.length} işaretledi`:"Boş bırakılan ders öğrenciye görünmez"}</span></div>
    <div class="glist">${cfg().hedefDers.map(d=>hedefSatir(s, w, h, d)).join("")}</div>
    <p class="faint small" style="margin:10px 0 0">Kitap ve hocalar haftadan haftaya otomatik taşınır; sadece değiştiğinde güncellemen yeterli. Listeleri Ayarlar → Kitaplar ve hocalar’dan düzenleyebilirsin.</p></div>`;
  const days = pDays(s,w).map((d,i)=>{ const g = GUN[dIdx(d)], l = dayTasks(s,d), dn = l.filter(x=>x.done).length, auto = autoHours(s,d), sv = (p.saat||{})[i];
    return `<div class="dcard ${d===today()?"today":""}"><div class="dch"><b>${g}</b>${yaziliGun(s,d).map(x=>`<span class="pill warn">${esc(x)} yazılısı</span>`).join("")}<span class="faint small">${shortDate(d)}</span></div>
      <div class="tl" id="tl-${i}" data-i="${i}">${l.map(x=>tlSatir(taskText(x), x.done)).join("")}${tlSatir("", false, true)}</div>
      <div class="pbar" ${(S.pano||[]).length?"":"hidden"}><button type="button" class="btn sm" data-act="tyapistir" data-date="${d}">📋 Yapıştır <b>${(S.pano||[]).length>1?(S.pano.length+" görev"):esc((S.pano||[])[0]||"")}</b></button><button type="button" class="tx" data-act="ptemizle" aria-label="Panoyu temizle" title="Panoyu temizle">×</button></div>
      <textarea id="pl-${i}" data-plan="${d}" hidden>${esc(l.map(taskText).join("\n"))}</textarea>
      <div class="dcf"><label class="hrs">Çalışma süresi<input type="number" min="0" max="16" step="0.5" id="ps-${i}" data-hs="${i}" value="${sv!=null&&sv!==""?sv:""}" placeholder="${auto?String(Math.round(auto*10)/10).replace(".",","):"0"}"> saat</label>
        <div class="dcbtn"><button type="button" class="btn sm pri qbtn" data-act="sheet" data-v="blok" data-date="${d}" aria-label="${g} için blok ekle">${icon("plus","xs")} Blok</button><button type="button" class="btn sm qbtn" data-act="sheet" data-v="hizli" data-date="${d}" aria-label="${g} için hızlı ekle">${icon("search","xs")} Hızlı ekle</button></div></div>
      <div class="dcs"><span>${l.length?`Öğrenci <b class="num">${dn}/${l.length}</b> işaretledi`:"Henüz görev yok"} · <b class="num">${fmtMin(minutes(s,d))}</b> çalıştı</span><button class="link small" data-act="sheet" data-v="copyday" data-date="${d}">${icon("copy","xs")} Kopyala</button></div></div>`; }).join("");
  return `<div style="display:flex;flex-direction:column;gap:14px">
    ${weekNav(s)}
    <div class="pills"><button class="iconbtn sm" data-act="geri" title="Geri al (⌘Z)" aria-label="Geri al" ${(HIST[sid()]||{u:[]}).u.length?"":"disabled"}>↶</button><button class="iconbtn sm" data-act="ileri" title="İleri al (⇧⌘Z)" aria-label="İleri al" ${(HIST[sid()]||{r:[]}).r.length?"":"disabled"}>↷</button><button class="btn sm pri" data-act="sheet" data-v="gorusme">${icon("plus","xs")} Yeni görüşme</button>${plan(s,S.week).yazili?"":`<button class="btn sm" data-act="yazili" data-w="${S.week}">📝 Yazılı haftası yap</button>`}<button class="btn sm" data-act="copyweek">${icon("copy","xs")} Geçen haftayı bu haftaya kopyala</button><span class="faint small" style="align-self:center">Küçük değişiklikleri doğrudan yaz; otomatik kaydedilir.</span></div>
    ${yaziliKart(s, S.week, true)}
    ${(()=>{ const cz = cetele10(s); return cz.length ? `<div class="card czk"><div class="sech"><h3>🔁 Çetelede ${CETELE_ESIK}+ yanlış</h3><span class="faint small">${cz.length} konu</span></div>
      <div class="pills" style="margin-top:8px">${cz.slice(0,12).map(c=>`<span class="pill warn">${esc(c.n)} · <b class="num">${c.y}</b></span>`).join("")}${cz.length>12?`<span class="pill">+${cz.length-12}</span>`:""}</div>
      <p class="faint small" style="margin:8px 0 0">Bu konular günlerdeki “Hızlı ekle” penceresinde en üstte tekrar önerisi olarak çıkar.</p></div>` : ""; })()}
    ${goals}
    <div class="sech"><h3 class="sec">Günlük plan</h3><span class="faint small">${ws.all?`${ws.done}/${ws.all} görev tamamlandı`:""}</span></div>
    <details class="card" style="padding:12px 16px"><summary class="small" style="cursor:pointer;font-weight:700;color:var(--muted)">Süre yazmayan satırlar için ortalama süreler</summary>
      <div class="pills" style="margin-top:10px">${cfg().sureler.filter(r=>r.k&&r.dk).map(r=>`<span class="pill">${esc(r.k)} · <b>${fmtMin(r.dk)}</b></span>`).join("")}<button class="link small" data-act="go" data-v="ayarlar">Ayarlardan düzenle</button></div>
      <p class="faint small" style="margin:8px 0 0">Satırda “(2 saat)” gibi süre yazarsan o geçerli olur. “x2” yazarsan süre ikiyle çarpılır. Günün çalışma süresi kutusunu boş bırakırsan bu toplam kullanılır.</p></details>
    <div class="daygrid">${days}</div>
  </div>`;
}

function netChart(s, tur){
  const list = exams(s,tur).slice(-8), max = tur==="TYT"?120:160, hedef = num(s.hedef[tur.toLowerCase()]);
  if(!list.length) return `<div class="empty">Deneme eklendikçe net grafiğin burada oluşur.</div>`;
  const W=360, H=180, pl=8, pr=8, pt=20, pb=24, n=list.length, vals = list.map(totalOf);
  const ust = Math.min(max, Math.max(...vals, hedef ?? 0) + 3), alt = Math.max(0, Math.min(...vals) - 12);
  const y = v => pt + (1 - (Math.max(alt, v) - alt) / Math.max(1, ust - alt)) * (H - pt - pb);
  const x = i => n===1 ? W/2 : pl + 18 + i * (W - pl - pr - 36) / (n - 1);
  const P = vals.map((v,i)=>[x(i), y(v)]), yol = P.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");
  const gid = "ng" + tur;
  let g = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--ac)" stop-opacity=".28"/><stop offset="1" stop-color="var(--ac)" stop-opacity="0"/></linearGradient></defs>`;
  g += `<line x1="${pl}" x2="${W-pr}" y1="${H-pb}" y2="${H-pb}" stroke="var(--line)"/>`;
  if(hedef!=null){ const hy = y(hedef); g += `<line x1="${pl}" x2="${W-pr}" y1="${hy}" y2="${hy}" stroke="var(--warn)" stroke-width="1.5" stroke-dasharray="5 5"/><text x="${pl}" y="${hy-6}" font-size="10.5" font-weight="700" fill="var(--warn)">Hedef ${fmt(hedef)}</text>`; }
  if(n>1) g += `<path d="${yol} L${P[n-1][0].toFixed(1)} ${H-pb} L${P[0][0].toFixed(1)} ${H-pb} Z" fill="url(#${gid})"/><path d="${yol}" fill="none" stroke="var(--ac)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
  P.forEach(([cx,cy],i)=>{ const son = i===n-1, v = vals[i];
    g += son ? `<circle cx="${cx}" cy="${cy}" r="7" fill="var(--surface)" stroke="var(--ac)" stroke-width="3.5"/>` : `<circle cx="${cx}" cy="${cy}" r="4" fill="var(--ac)"/>`;
    const hy = hedef!=null ? y(hedef) : -99, alta = Math.abs(cy-(son?13:10)-hy) < 12 || cy < 30;
    g += `<text x="${cx}" y="${alta ? cy+(son?24:20) : cy-(son?13:10)}" text-anchor="middle" font-size="${son?12.5:10.5}" font-weight="${son?800:600}" fill="${son?"var(--fg)":"var(--muted)"}">${fmt(v)}</text>`;
    g += `<text x="${cx}" y="${H-7}" text-anchor="middle" font-size="10" fill="var(--faint)">${shortDate(list[i].tarih)}</text>`; });
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${tur} net grafiği: ${vals.map(fmt).join(", ")}${hedef!=null?`, hedef ${fmt(hedef)}`:""}">${g}</svg></div>`;
}
function pAnaliz(s){
  const tur = S.ex, F = tur==="TYT"?TYTF:AYTF, list = exams(s,tur), last = list[list.length-1], prev = list[list.length-2];
  const tot = last ? totalOf(last) : null, dl = last&&prev ? tot-totalOf(prev) : null;
  const hedef = num(s.hedef[tur.toLowerCase()]), bas = num(s.baslangic[tur.toLowerCase()]);
  const head = A() ? "" : topbar(`<h1 class="ttl">Deneme Analizi</h1>`, `<button class="iconbtn" data-act="sheet" data-v="takvim" aria-label="Deneme takvimi">${icon("cal")}</button><button class="iconbtn" data-act="sheet" data-v="deneme" aria-label="Deneme ekle">${icon("plus")}</button>`);
  return `${head}<div class="page ${A()?"wide":""}" style="${A()?"padding:0;max-width:none;width:100%":""}">
    <div class="seg"><button data-act="ex" data-v="TYT" aria-pressed="${tur==="TYT"}">TYT</button><button data-act="ex" data-v="AYT" aria-pressed="${tur==="AYT"}">AYT</button></div>
    <div class="card">
      ${last?`<div class="muted small" style="font-weight:700">Son ${tur} denemen · ${esc(last.yayin||"")} · ${trDate(last.tarih)}</div>
      <div class="bignet" style="margin-top:6px"><div><b class="num">${fmt(tot)}</b><div class="muted">net</div></div>${dl!=null?`<div class="chipd ${dl>0?"up":dl<0?"down":"eq"}"><span class="num">${dl>0?"↑ +":dl<0?"↓ ":""}${fmt(dl)}</span><small>Önceki denemeye göre</small></div>`:""}</div>`
      :`<div class="empty">Henüz ${tur} denemesi yok.</div>`}
      <div style="margin-top:12px">${netChart(s,tur)}</div>
      ${hedef!=null&&tot!=null?`<div class="small muted" style="margin-top:6px">Hedefine <b class="num" style="color:var(--fg)">${fmt(Math.max(0,hedef-tot))}</b> net kaldı${bas!=null?` · Başlangıçtan bu yana <b class="num ${tot-bas>=0?"up":"down"}">${tot-bas>=0?"+":""}${fmt(tot-bas)}</b>`:""}</div>`:""}
      ${A() ? `<button class="btn pri full" style="margin-top:14px" data-act="sheet" data-v="deneme">${icon("plus","sm")} ${tur} denemesi ekle</button>`
        : `<div class="krnikili" style="margin-top:14px"><label class="btn pri">${icon("camera","sm")} Karneden ekle<input type="file" class="krn-in" accept="image/*,application/pdf" multiple hidden></label><button class="btn" data-act="sheet" data-v="deneme">${icon("plus","sm")} Elle ekle</button></div>
          <p class="faint small" style="margin:6px 0 0;text-align:center">Karnenin fotoğrafını ya da PDF'ini seç; netler ve yanlış konular kendiliğinden dolsun.</p>`}
    </div>
    ${last?`<div class="card"><div class="sech"><h3>Ders bazlı analiz</h3><span class="faint small">Son deneme</span></div><div style="margin-top:6px">${F.map(([k,n,mx,ab])=>{ const v = netOf(last[k]); const o = last[k] && typeof last[k]==="object" ? last[k] : null; const pv = prev ? netOf(prev[k]) : null;
      return `<div class="drow"><span class="ic">${ab}</span><div style="min-width:0"><div class="n">${n}${o?` <span class="faint" style="font-weight:600">· ${o.d||0}D ${o.y||0}Y</span>`:""}</div><div class="bar"><i style="width:${Math.max(0,(v||0)/mx*100)}%"></i></div></div><div class="v num">${fmt(v)}<small> / ${mx}</small>${pv!=null&&v!=null&&v!==pv?`<div class="small ${v>pv?"up":"down"}" style="text-align:right;font-weight:700">${v>pv?"+":""}${fmt(v-pv)}</div>`:""}</div></div>`; }).join("")}</div></div>`:""}
    ${list.length?`<div class="card"><h3>Tüm ${tur} denemeleri</h3><div class="dlist" style="margin-top:6px">${list.slice().reverse().map((d,i,arr)=>{ const t=totalOf(d), p=arr[i+1]?totalOf(arr[i+1]):null;
      return `<div class="it"><div style="min-width:0"><b>${esc(d.yayin||"Deneme")}</b><div class="muted small">${trDate(d.tarih)}</div></div><div class="tot num">${fmt(t)}${p!=null?` <span class="small ${t>=p?"up":"down"}">${t>=p?"+":""}${fmt(t-p)}</span>`:""}</div><button class="mini" data-act="ddel" data-id="${d.id}" aria-label="Denemeyi sil">${icon("trash","xs")}</button>
        <div class="det">${F.map(([k,n,mx,ab])=>{ const o=d[k]; return `<span>${ab}: <b class="num">${fmt(netOf(o))}</b>${o&&typeof o==="object"?` (${o.d||0}/${o.y||0})`:""}</span>`; }).join("")}</div></div>`; }).join("")}</div></div>`:""}
  </div>`;
}
/* ---------- Türkiye Yüzyılı Maarif Modeli konu havuzu (9, 10, 11. sınıf öğrencileri) ----------
   Kaynak: MEB öğretim programları (tymm.meb.gov.tr), tema ve içerik çerçeveleri. 1. Aşama: 9-10. sınıf, 2. Aşama: 11. sınıf (12. sınıf programı 2027-28'de eklenecek). */
const MAARIF = [{"d":"Matematik","dk":"mat","s":9,"t":[["Sayılar",["Üslü ve Köklü Gösterimlerle İşlemler","Gerçek Sayı Aralıkları ve Küme Sembolleri","Sayı Kümeleri ve İşlem Özellikleri","İşlem Özelliklerini Cebirsel İfade Etme"]],["Nicelikler ve Değişimler",["Doğrusal Fonksiyonlar ve Nitel Özellikleri","Mutlak Değer Fonksiyonu ve Nitel Özellikleri","Doğrusal Denklem ve Eşitsizlik Problemleri"]],["Geometrik Şekiller",["Üçgende Açı ve Kenar Özellikleri","Üçgen Oluşturabilme Koşulları"]],["Eşlik ve Benzerlik",["Geometrik Dönüşümler","Eşlik ve Benzerlik Koşulları","Benzer Üçgenler Oluşturma","Tales, Öklid ve Pisagor Teoremleri","Eşlik ve Benzerlik Problemleri"]],["Algoritma ve Bilişim",["Algoritma Temelli Problemler","Mantık Bağlaçları ve Niceleyiciler","Bağlaç ve Niceleyicilerin Algoritmik Problemlerde Kullanımı"]],["İstatistiksel Araştırma Süreci",["Tek Nicel Değişkenli Veri Dağılımları","Hazır Veri Dağılımlarını İnceleme"]],["Veriden Olasılığa",["Deneysel Olasılık","Teorik Olasılık"]]]},{"d":"Matematik","dk":"mat","s":10,"t":[["Geometrik Şekiller",["Dik Üçgende Trigonometrik Oranlar ve Özdeşlikler","Üçgende Yardımcı Elemanlar","Üçgenin Alanı","Sinüs ve Kosinüs Teoremleri"]],["İstatistiksel Araştırma Süreci",["İki Kategorik Değişkenli Veriler","Hazır İki Kategorik Değişkenli Verileri İnceleme"]],["Sayılar",["Asal Çarpanlar ve Bölenler","EBOB ve EKOK","Bölünebilme"]],["Nicelikler ve Değişimler",["Fonksiyon Olma Şartları","Karesel Fonksiyon","Karekök Fonksiyonu","Rasyonel Fonksiyon","Ters Fonksiyonlar","Fonksiyonlarla Denklem ve Eşitsizlik Problemleri"]],["Sayma, Algoritma ve Bilişim",["Sayma Stratejileri","Cebirsel ve Fonksiyonel İşlemlerin Algoritmik Yapısı"]],["Analitik İnceleme",["Noktanın Analitik İncelenmesi","Doğrunun Analitik İncelenmesi"]],["Veriden Olasılığa",["Koşullu Olasılık","Bayes Teoremi"]]]},{"d":"Matematik","dk":"mat","s":11,"t":[["İstatistiksel Araştırma Süreci",["İki Nicel Değişkenli Veriler","Hazır İki Nicel Değişkenli Verileri İnceleme"]],["Geometrik Şekiller",["Dörtgenlerin Özellikleri","Özel Dörtgenler Arasındaki İlişkiler","Çokgenlerin Sınıflandırılması","Dışbükey Çokgenlerin Özellikleri","Çokgen Problemleri"]],["Nicelikler ve Değişimler · Trigonometri",["Trigonometrik Fonksiyonlar ve Nitel Özellikleri","Trigonometrik Denklem Problemleri"]],["Nicelikler ve Değişimler · Üstel ve Logaritma",["Üstel Fonksiyonlar","Üstel Fonksiyonların Tersi","Logaritmik Fonksiyonlar","Üstel ve Logaritmik Denklem/Eşitsizlik Problemleri"]],["Nicelikler ve Değişimler · Fonksiyonlarda İşlemler",["Fonksiyonların Bileşkesi","Fonksiyonlarda Dört İşlem"]]]},{"d":"Fizik","dk":"fiz","s":9,"t":[["Fizik Bilimi ve Kariyer Keşfi",["Fizik Bilimi","Fizik Biliminin Alt Dalları","Fizik Bilimine Yön Verenler","Fizik ile İlgili Kariyer Keşfi"]],["Kuvvet ve Hareket",["Temel ve Türetilmiş Nicelikler","Skaler ve Vektörel Nicelikler","Vektörler","Doğadaki Temel Kuvvetler","Hareket ve Hareket Türleri"]],["Akışkanlar",["Basınç","Sıvılarda Basınç","Açık Hava Basıncı","Kaldırma Kuvveti","Bernoulli İlkesi"]],["Enerji",["İç Enerji, Isı ve Sıcaklık","Öz Isı ve Isı Sığası","Hâl Değişimi","Isıl Denge","Isı Aktarım Yolları","Isı İletim Hızı"]]]},{"d":"Fizik","dk":"fiz","s":10,"t":[["Kuvvet ve Hareket",["Sabit Hızlı Hareket","Bir Boyutta Sabit İvmeli Hareket"]],["Enerji",["İş, Enerji ve Güç","Enerji Biçimleri","Mekanik Enerji","Enerji Kaynakları"]],["Elektrik",["Basit Elektrik Devreleri","Elektrik Akımı","Ohm Yasası","Dirençlerin Bağlanması","Üreteçlerin Bağlanması","Elektrik Güvenliği ve Topraklama"]],["Dalgalar",["Periyodik Hareketler","Dalgaların Temel Kavramları","Dalgaların Sınıflandırılması","Yayılma Süratini Etkileyen Etmenler","Su Dalgalarında Yansıma ve Kırılma","Rezonans ve Deprem"]]]},{"d":"Fizik","dk":"fiz","s":11,"t":[["Kuvvet ve Hareket",["Serbest Düşme","İki Boyutta Sabit İvmeli Hareket","Newton Hareket Yasaları","Sürtünme Kuvveti","Limit Hız","Çembersel Hareket"]],["Elektrik ve Manyetizma",["Elektriksel Kuvvet ve Elektriksel Alan","Manyetik Alan ve Manyetik Kuvvet","İndüksiyon Akımı","Transformatörler"]],["Optik",["Işık Şiddeti, Işık Akısı ve Aydınlanma","Düzlem Aynalar","Küresel Aynalar","Kırılma","Görünür Derinlik","Fiber Optik","Prizmalar","Mercekler"]]]},{"d":"Kimya","dk":"kim","s":9,"t":[["Etkileşim",["Günlük Hayatta Kimya ve Güvenlik","Kimyanın Alt Disiplinleri ve Kariyer","Atom Teorileri ve Atomun Yapısı","Atom Orbitalleri ve Elektron Dizilimi","Periyodik Tabloda Yer Bulma","Periyodik Özellikler"]],["Çeşitlilik",["Metalik Bağ","İyonik Bağ","Kovalent Bağ ve Lewis Yapısı","Molekül Polarlığı","Bileşiklerin Adlandırılması","Moleküller Arası Etkileşimler","Katılar (Amorf ve Kristal)","Sıvılar ve Özellikleri"]],["Sürdürülebilirlik",["Metal Nanoparçacıklar","Metal, Alaşım ve Nanoparçacıkların Çevresel Etkileri","Yeşil Kimyanın Atık Önleme İlkesi"]]]},{"d":"Kimya","dk":"kim","s":10,"t":[["Etkileşim",["Kimyasal Değişimin Göstergeleri","Kimyasal Tepkime Türleri","Mol Kavramı","Tepkime Denklemlerini Denkleştirme","Kimyasal (Stokiyometrik) Hesaplamalar","Gazlar ve Kinetik Moleküler Teori","Gaz Yasaları ve İdeal Gaz","Graham Difüzyon ve Efüzyon Yasası"]],["Çeşitlilik",["Çözünme Süreci ve Çözünebilirlik","Çözünürlük ve Etki Eden Faktörler","Çözeltilerin Sınıflandırılması","Derişim Birimleri (Molarite, ppm)","Koligatif Özellikler"]],["Sürdürülebilirlik",["Makro ve Mikro Ölçekli Deneyler","Atmosferdeki Tepkimeler ve Küresel Sorunlar"]]]},{"d":"Kimya","dk":"kim","s":11,"t":[["Etkileşim",["Tepkimelerde Enerji Değişimi","Bağ Enerjileriyle Tepkime Entalpisi","Oluşum Entalpileriyle Tepkime Entalpisi","Tepkimelerin Gerçekleşme Şartları","Ortalama Tepkime Hızı","Tepkime Hızına Etki Eden Faktörler","Hız Denklemi"]],["Çeşitlilik",["Tersinir Tepkimeler ve Denge","Denge Sabiti ve Tepkime Oranı","Dengeyi Etkileyen Faktörler","Suyun Otoiyonizasyonu ve Asit-Baz Teorileri","Asit-Baz Kuvveti ve pH","Nötralleşme ve Titrasyon","Molar Çözünürlük ve Kçç","Çözünürlüğe Etki Eden Faktörler"]],["Sürdürülebilirlik",["Fermantasyonla Yeşil Hidrojen","Nanoteknolojik Ürünler: Fayda ve Zarar","Mikroplastik ve Nanoplastikler"]]]},{"d":"Biyoloji","dk":"bio","s":9,"t":[["Yaşam",["Biyolojinin Önemi ve Gelişimi","Bilimin Doğası ve Bilimsel Araştırma","Bilim Etiği","Canlıların Ortak Özellikleri","İnorganik Moleküller (Su, Mineraller)","Karbohidratlar","Lipitler","Proteinler ve Enzimler","Nükleik Asitler","Vitaminler"]],["Organizasyon",["Prokaryot ve Ökaryot Hücre","Hücre Zarı ve Sitoplazma","Organeller ve Çekirdek","Hücre Zarından Madde Geçişleri","Sınıflandırma ve İkili Adlandırma","Bakteriler ve Arkeler","Ökaryotlar (Protist, Bitki, Mantar, Hayvan)","Biyoçeşitlilik"]]]},{"d":"Biyoloji","dk":"bio","s":10,"t":[["Enerji",["ATP ve Enerji Aktarımı","Fotosentez","Fotosentez Hızını Etkileyen Faktörler","Kemosentez","Hücre İçi ve Hücre Dışı Sindirim","İnsanda Sindirim, Emilim ve Taşınma","Hücresel Solunum","Besinlerin Solunuma Katılması","Fermantasyon","Enerji-Metabolizma İlişkisi"]],["Ekoloji",["Ekosistemin Bileşenleri","Tür İçi ve Türler Arası Etkileşimler","Süksesyon","Popülasyon Dinamikleri","Madde ve Enerji Akışı","Biyolojik Birikim","Madde Döngüleri","Ekolojik Sürdürülebilirlik"]]]},{"d":"Biyoloji","dk":"bio","s":11,"t":[["Tepki",["Canlılarda Uyaranlara Tepki","Bitkilerde Hormonlar ve Tepki","Nöronların Yapısı ve Sinyal İletimi","Sinaps","Duyu Organları","İnsan Sinir Sistemi ve Refleksler","Kemik, Eklem ve Kaslar","Kasılma Mekanizması","Bağışıklık ve Alerji"]],["Homeostazi",["Homeostazi ve Geri Bildirim","Sinir ve Endokrin Sistem ile Homeostazi","Dolaşım Sistemi ve Homeostazi","Solunum Sistemi ve Homeostazi","Boşaltım Sistemi ve Homeostazi","Sistemlerin Eş Güdümü","Homeostazi Bozuklukları"]]]},{"d":"Türk Dili ve Edebiyatı","dk":"tde","s":9,"t":[["Sözün İnceliği",["Şiir","Deneme","Betimleme Paragrafı","Mülakat","Ses Bilgisi"]],["Anlam Arayışı",["Hikâye","Anı (Hatıra)","İstiklal Marşı","Şiir Yazma"]],["Anlamın Yapı Taşları",["Hikâye: Olay Örgüsü, Anlatıcı, Bakış Açısı","Gezi Yazısı","Belgesel","Şekil Bilgisi","Söz Varlığı"]],["Dilin Zenginliği",["Roman","Tiyatro","Eleştiri","Otobiyografi","Sosyal Medya Dili","Ekler","Yazım ve Noktalama"]]]},{"d":"Türk Dili ve Edebiyatı","dk":"tde","s":10,"t":[["Sözün Ezgisi",["Koşuk","Türkü ve Koşma","Ninni ve Masal","İsim ve Sıfat","İsim ve Sıfat Tamlamaları"]],["Kelimelerin Ritmi",["Gazel ve Kaside","Saf Şiir","Söyleşi","Bilgilendirici Metin","Zamir","Edat, Bağlaç ve Ünlem"]],["Dünden Bugüne",["Destan","Halk Hikâyesi","Mesnevi","Fabl","Zarf"]],["Nesillerin Mirası",["Dede Korkut Hikâyeleri","Tanzimat Dönemi Şiiri","Servetifünun Romanı","Fecriati Şiiri","Millî Edebiyat Hikâyesi","Fiiller"]]]},{"d":"Türk Dili ve Edebiyatı","dk":"tde","s":11,"t":[["Bir Diyeceğim Var!",["Karagöz","Mektup","Dilekçe","E-posta","Fiilimsiler"]],["Kültür Yolculuğu",["Türk Dünyası Edebiyatı","Orhun Abideleri","Dîvânu Lugâti't-Türk ve Kutadgu Bilig","Âşık Tarzı Halk Şiiri","Fiilde Kip ve Çatı"]],["Yaşamın İzinde",["Roman","Biyografi","Tezkire","Radyo Tiyatrosu","Cümlenin Ögeleri"]],["Hayatın Aynası",["Tiyatro","Küçürek Hikâye","Belgesel","Afiş","Cümle Türleri"]]]},{"d":"Tarih","dk":"tar","s":9,"t":[["Geçmişin İnşa Sürecinde Tarih",["Tarih Öğrenmenin Faydaları","Tarihin Doğası","Tarihsel Bilginin Üretim Süreci","Tarih Araştırmasında Dijitalleşme"]],["Eski Çağ Medeniyetleri",["Tarım Devrimi, Yerleşme ve Ekonomi","Eski Çağda Yönetim ve Ordu","Eski Çağda Hukuk","Eski Çağda İnanç, Bilim ve Sanat","Türklerde Konargöçer Yaşam"]],["Orta Çağ Medeniyetleri",["Orta Çağda Kitlesel Göçler","Başlıca Devletlerin Yönetim ve Ordu Yapıları","Orta Çağda Ticaret Yolları","Medeniyet Havzalarında Bilim, Kültür ve Sanat"]]]},{"d":"Tarih","dk":"tar","s":10,"t":[["Türkistan'dan Türkiye'ye (1040-1299)",["Önemli Askerî Mücadeleler","Devlet ve Ordu Teşkilatında Değişim","Sosyal Yaşam ve Ekonomik Faaliyetler","Türk-İslam Medeniyetinde Bilim, Kültür ve Sanat"]],["Beylikten Devlete Osmanlı (1299-1453)",["Kuruluşa Dair Farklı Görüşler","Anadolu ve Rumeli'deki Mücadeleler","Devletleşme: Ordu, Hukuk ve Toprak Sistemi","Fethedilen Topraklarda İzlenen Politikalar","İlim ve İrfan Geleneği"]],["Cihan Devleti Osmanlı (1453-1683)",["Siyasi ve Askerî Mücadeleler","Yönetim ve Ordu Yapısındaki Değişim","Avrupa'nın Sömürgeci Politikaları","Önemli İsyanlar: Neden ve Sonuçları","Bilim, Kültür, Eğitim ve Sanat"]]]},{"d":"Tarih","dk":"tar","s":11,"t":[["Değişen Dünyada Osmanlı (1683-1789)",["Siyasi ve Askerî Mücadeleler","Lale Devri","1755 Lizbon ve 1766 İstanbul Depremleri","Sanayi Devrimi ve Etkileri"]],["Dönüşüm Sürecinde Osmanlı (1789-1908)",["Fransız İhtilali ve Etkileri","Siyasi, Askerî ve İdari Gelişmeler","Bilim, Sanat ve Teknoloji","Sanayileşme Çabaları"]],["Savaşlar Sarmalında Osmanlı (1908-1918)",["Siyasi ve Askerî Gelişmeler","Kitlesel Göç ve Salgınlar","Osmanlı'nın İnsanlık Tarihine Katkıları"]]]},{"d":"Coğrafya","dk":"cog","s":9,"t":[["Coğrafyanın Doğası",["Coğrafyanın Konusu ve Bölümleri","Niçin Coğrafya Öğrenmeliyiz?","Coğrafya Biliminin Gelişimi"]],["Mekânsal Bilgi Teknolojileri",["Haritalar","Türkiye'nin Coğrafi Konumu","Mekânsal Bilgi Teknolojilerinin Bileşenleri"]],["Doğal Sistemler ve Süreçler",["Hava Olayları","İklim Sisteminin Bileşenleri","İklim Türleri","İklim Sistemindeki Değişiklikler"]],["Beşerî Sistemler ve Süreçler",["Nüfusun Tarihsel Değişimi","Nüfusun Dağılışı ve Hareketleri","Demografik Dönüşüm ve Nüfus Piramitleri","Nüfus Politikaları"]],["Ekonomik Faaliyetler ve Etkileri",["Ekonomik Faaliyetleri Etkileyen Coğrafi Faktörler"]],["Afetler ve Sürdürülebilir Çevre",["Tehlike, Risk ve Afet","Afet Türleri","Bütüncül Afet Yönetimi"]],["Bölgeler, Ülkeler ve Küresel Bağlantılar",["Bölge ve Bölge Sınırı"]]]},{"d":"Coğrafya","dk":"cog","s":10,"t":[["Coğrafyanın Doğası",["Coğrafi Bakış"]],["Mekânsal Bilgi Teknolojileri",["CBS ve Uzaktan Algılama","Mekânsal Verilerin Haritalara Aktarılması"]],["Doğal Sistemler ve Süreçler",["Tektonik Süreçler","Aşınma ve Çözünme Süreçleri","Aşınım-Birikim ve Yeryüzü Şekilleri","Yeryüzü Şekilleri ve Beşerî Faaliyetler"]],["Beşerî Sistemler ve Süreçler",["Yerleşmelerin Kuruluşu ve Gelişimi","Yerleşmelerin Fonksiyonları"]],["Ekonomik Faaliyetler ve Etkileri",["Ekonomik Faaliyetlerin Özellikleri","Ekonomik Sektörler ve Gelişmişlik","Türkiye Ekonomisinin Sektörel Dağılımı"]],["Afetler ve Sürdürülebilir Çevre",["Afetlerle Mücadelede İyi Örnekler","Afetlere Dirençli Yaşam Alanları","Afetlerden Korunma ve Afet Bilinci"]],["Bölgeler, Ülkeler ve Küresel Bağlantılar",["Türk Kültürünün Mekânsal Özellikleri"]]]},{"d":"Coğrafya","dk":"cog","s":11,"t":[["Coğrafyanın Doğası",["Mekânsal Sorunlar ve Coğrafya"]],["Mekânsal Bilgi Teknolojileri",["Web Tabanlı CBS Uygulamaları"]],["Doğal Sistemler ve Süreçler",["Su Kaynakları","Türkiye'deki Su Kaynakları"]],["Beşerî Sistemler ve Süreçler",["Yerleşmelerin Mekânsal Organizasyonu","Yerleşmelerin Etki Alanları"]],["Ekonomik Faaliyetler ve Etkileri",["Tarım ve Gıda Güvencesi","Tarımda Sürdürülebilirlik","Stratejik ve Kritik Madenler","Enerji Kaynakları","Sanayileşmenin Mekânsal Etkileri"]],["Afetler ve Sürdürülebilir Çevre",["Gezegen Sınırı","Küresel İklim Değişikliği","Türkiye'de Suyun Sürdürülebilir Kullanımı"]],["Bölgeler, Ülkeler ve Küresel Bağlantılar",["Türkiye'nin Kültürel Hinterlandı","Tarımsal Üretim: Örnek Ülke","Sanayileşme: Örnek Ülkeler","Madencilik: Örnek Ülke","Enerji Kaynakları: Örnek Ülkeler"]]]},{"d":"Felsefe","dk":"fel","s":10,"t":[["Felsefe Üniteleri",["Felsefenin Doğası","Felsefe, Mantık ve Argümantasyon","Varlık Felsefesi","Bilgi Felsefesi","Ahlak Felsefesi","Estetik ve Sanat Felsefesi","Siyaset Felsefesi","Din Felsefesi","Bilim Felsefesi"]]]},{"d":"Felsefe","dk":"fel","s":11,"t":[["Felsefe Üniteleri",["Çevre Sorunları ve Felsefe","Teknoloji ve Hayat","Akıl ve İnanç","Edebiyat ve Felsefe","Hayatın Anlamı","Hukuk ve Felsefe"]]]}];
const MAARIF_SINIF = ["9. sınıf","10. sınıf","11. sınıf"];
const isMaarif = s => !!s && MAARIF_SINIF.includes(s.sinif);
const MAARIF_ALAN = {mat:["SAY","EA"], fiz:["SAY"], kim:["SAY"], bio:["SAY"], tde:["EA","SÖZ"], tar:["EA","SÖZ"], cog:["EA","SÖZ"], fel:["SÖZ"]};
const MAARIF_GRUP = {mat:["mat",0], fiz:["fen",0], kim:["fen",1], bio:["fen",2], tde:["tr",0], tar:["sos",0], cog:["sos",1], fel:["sos",2]};
const MAARIF_SUBS = MAARIF.flatMap(x=>x.t.map(([n,t],i)=>({k:`m${x.s}${x.dk}${i+1}`, n, ders:x.d, dk:x.dk, sinif:x.s, asama:x.s<=10?1:2, sx:x.s<=10?"TYT":"AYT", ex:`${x.s}. sınıf`, g:`${x.s}. sınıf · ${i+1}. tema`, t, a:MAARIF_ALAN[x.dk]})));
function maarifList(s, asama, all){ return MAARIF_SUBS.filter(x=>x.asama===asama && (asama===1 || all || !ALANLAR.includes(s.alan) || x.a.includes(s.alan))); }
/* Maarif: 9–10. sınıf konuları TYT, 11–12. sınıf konuları AYT olarak gösterilir (koçun kararı, 26 Kasım 2026) */
const asamaSeg = () => `<div class="seg">${[[1,"TYT · 9–10"],[2,"AYT · 11–12"]].map(([k,l])=>`<button data-act="mx" data-v="${k}" aria-pressed="${(S.mx||1)===k}">${l}</button>`).join("")}</div>`;
function pKonularMaarif(s){
  const mx = S.mx || 1, list = maarifList(s, mx, S.aytAll), CLS = subColors(list);
  let sum = 0, c = 0; list.forEach(sub=>sub.t.forEach(n=>{ sum += topicScore(s.topics[tkey(sub.k,n)]); c++; })); const pct = c ? sum/c : 0;
  const dersler = [...new Set(list.map(x=>x.ders))];
  const head = A() ? "" : topbar(`<h1 class="ttl">Konu Takibi</h1>`);
  return `${head}<div class="page ${A()?"wide":""}" style="${A()?"padding:0;max-width:none;width:100%":""}">
    ${asamaSeg()}
    <div class="card"><div class="sech"><h3>${mx===1?"TYT":"AYT"} konuları ilerlemesi${mx===2?` · ${esc(s.alan)}`:""}</h3><b class="num">%${Math.round(pct*100)}</b></div><div class="bar" style="margin-top:10px"><i style="width:${pct*100}%"></i></div>
      <p class="muted small" style="margin:10px 0 0">Maarif Modeli konuları, temalara göre. ${mx===1?"9. ve 10. sınıf temaları.":"11. sınıf temaları."} Her konuda: tekrar sayısı, 1. ve 2. soru bankası. Üçü tamamlanan konu yeşil olur.</p>
      ${mx===2?`<div class="pills" style="margin-top:10px"><button class="tog" data-act="aytall" aria-pressed="${S.aytAll}">${S.aytAll?"Tüm dersler gösteriliyor":"Tüm dersleri göster"}</button></div>`:""}</div>
    ${dersler.map(d=>{ const subs = list.map((x,i)=>[x,i]).filter(([x])=>x.ders===d); let ds=0, dc=0; subs.forEach(([x])=>x.t.forEach(n=>{ ds+=topicScore(s.topics[tkey(x.k,n)]); dc++; }));
      const dp = dc ? ds/dc : 0, kon = subs.reduce((a,[x])=>a+x.t.length,0);
      return `<details class="mders" data-ders="${esc(d)}" data-key="m:${esc(d)}" style="${CLS[subs[0][1]].split('style="')[1]||""}" ${S.mOpen && S.mOpen[d]?"open":""}><summary><span><b>${esc(d)}</b><span class="faint small">${subs.length} tema · ${kon} konu</span></span><div class="bar"><i style="width:${dp*100}%;${dp>=1?"background:var(--good)":""}"></i></div><span class="pct num">%${Math.round(dp*100)}</span></summary>
      <div class="mtemalar">${subs.map(([sub,si])=>{ const p = subjPct(s,sub);
        return `<details class="${CLS[si]}" data-key="k:${esc(sub.k)}"><summary><span><span class="sn">${esc(sub.n)}</span><span class="sg">${esc(sub.ex)}</span></span><div class="bar"><i style="width:${p*100}%;${p>=1?"background:var(--good)":""}"></i></div><span class="pct num">%${Math.round(p*100)}</span></summary>${konuSatirlari(s, sub)}</details>`; }).join("")}</div></details>`; }).join("")}
  </div>`;
}

/* ---------- Ders renkleri (Konular / Çetele) ---------- */
const DERS_GRUP = {tr:"tr",aede:"tr",mat:"mat",prob:"mat",matd:"mat",geo:"mat",amat:"mat",fiz:"fen",kim:"fen",bio:"fen",afiz:"fen",akim:"fen",abio:"fen",tar:"sos",cog:"sos",fel:"sos",atar:"sos",acog:"sos",afel:"sos"};
function subGrp(sub){ if(sub.dk && MAARIF_GRUP[sub.dk]) return MAARIF_GRUP[sub.dk][0]; if(DERS_GRUP[sub.k]) return DERS_GRUP[sub.k]; const n = trLow(sub.n);
  return /mat|geo|problem/.test(n) ? "mat" : /fiz|kim|biy|fen/.test(n) ? "fen" : /türk|edeb|dil/.test(n) ? "tr" : "sos"; }
/* Aynı gruptaki dersler aynı rengin farklı tonlarında */
function subColors(list){ const seen = {}; return list.map(sub=>{ const g = subGrp(sub), i = sub.dk && MAARIF_GRUP[sub.dk] ? MAARIF_GRUP[sub.dk][1] : (seen[g] = (seen[g]==null ? 0 : seen[g]+1));
  return `subj cl" style="--sc:color-mix(in srgb, var(--c-${g}) ${100-(i%4)*13}%, var(--fg))`; }); }
const trLow = x => String(x||"").toLocaleLowerCase("tr");

function konuSatirlari(s, sub){ return sub.t.map(n=>{ const k=tkey(sub.k,n), t=s.topics[k]||{}, full=topicScore(t)>=1;
        return `<div class="trow ${full?"full":""}"><div class="tn">${full?icon("check","xs"):""}${esc(n)}${vKonuBtn(k, sub)}</div>
          <div class="tctl"><span class="stepper lbl">Tekrar<button data-act="rep" data-k="${esc(k)}" data-d="-1" aria-label="Azalt">−</button><span class="num">${t.r||0}</span><button data-act="rep" data-k="${esc(k)}" data-d="1" aria-label="Artır">+</button></span>
          <button class="tog" data-act="sb" data-f="s1" data-k="${esc(k)}" aria-pressed="${!!t.s1}">${t.s1?icon("check","xs"):""}${esc(((s.sbAd||{})[sub.k]||[])[0]||"Soru B. 1")}</button>
          <button class="tog" data-act="sb" data-f="s2" data-k="${esc(k)}" aria-pressed="${!!t.s2}">${t.s2?icon("check","xs"):""}${esc(((s.sbAd||{})[sub.k]||[])[1]||"Soru B. 2")}</button></div>
          <input class="tnote" type="text" id="n-${esc(k)}" data-act="tnote" data-k="${esc(k)}" value="${esc(t.n||"")}" placeholder="Not ekle (ör. formülleri tekrar et)"></div>`; }).join(""); }
function pKonular(s){
  if(isMaarif(s)) return pKonularMaarif(s);
  const ex = S.ex, list = ex==="TYT" ? CURX().TYT : aytSubjects(s, S.aytAll), pct = examPct(s, ex);
  const head = A() ? "" : topbar(`<h1 class="ttl">Konu Takibi</h1>`);
  return `${head}<div class="page ${A()?"wide":""}" style="${A()?"padding:0;max-width:none;width:100%":""}">
    <div class="seg"><button data-act="ex" data-v="TYT" aria-pressed="${ex==="TYT"}">TYT</button><button data-act="ex" data-v="AYT" aria-pressed="${ex==="AYT"}">AYT</button></div>
    <div class="card"><div class="sech"><h3>${ex} ilerlemesi${ex==="AYT"?` · ${esc(s.alan)}`:""}</h3><b class="num">%${Math.round(pct*100)}</b></div><div class="bar" style="margin-top:10px"><i style="width:${pct*100}%"></i></div>
      <p class="muted small" style="margin:10px 0 0">Her konuda: tekrar sayısı, 1. ve 2. soru bankası. Üçü tamamlanan konu yeşil olur.</p>
      ${ex==="AYT"?`<div class="pills" style="margin-top:10px"><button class="tog" data-act="aytall" aria-pressed="${S.aytAll}">${S.aytAll?"Tüm AYT dersleri gösteriliyor":"Tüm AYT derslerini göster"}</button></div>`:""}</div>
    ${(cls=>list.map((sub,si)=>{ const p = subjPct(s,sub);
      return `<details class="${cls[si]}" data-key="k:${esc(sub.k)}"><summary><span><span class="sn">${esc(sub.n)}</span><span class="sg">${esc(sub.g)}</span></span><div class="bar"><i style="width:${p*100}%;${p>=1?"background:var(--good)":""}"></i></div><span class="pct num">%${Math.round(p*100)}</span></summary>
      ${konuSatirlari(s, sub)}
      </details>`; }).join(""))(subColors(list))}
  </div>`;
}
function pCetele(s){
  const MX = isMaarif(s), ex = MX ? ((S.mx||1)===2 ? "AYT" : "TYT") : S.ex, list = MX ? maarifList(s, S.mx||1, S.aytAll) : ex==="TYT" ? CURX().TYT : aytSubjects(s, S.aytAll);
  const CLS = subColors(list); let max = 1, total = 0; list.forEach(sub=>sub.t.forEach(n=>{ const y=(s.topics[tkey(sub.k,n)]||{}).y||0; max=Math.max(max,y); total+=y; }));
  const head = A() ? "" : topbar(`<h1 class="ttl">Yanlış Çetelesi</h1>`, "", `<button class="iconbtn" data-act="go" data-v="daha" aria-label="Geri">${icon("back")}</button>`);
  return `${head}<div class="page ${A()?"wide":""}" style="${A()?"padding:0;max-width:none;width:100%":""}">
    ${MX ? asamaSeg() : `<div class="seg"><button data-act="ex" data-v="TYT" aria-pressed="${ex==="TYT"}">TYT</button><button data-act="ex" data-v="AYT" aria-pressed="${ex==="AYT"}">AYT</button></div>`}
    <div class="card"><div class="sech"><h3>${ex} toplam yanlış</h3><b class="num" style="color:var(--bad);font-size:22px">${total}</b></div><p class="muted small" style="margin:6px 0 0">Deneme ve testlerden sonra yanlış yaptığın konuları burada işaretle. En çok yanlış yapılan konular koçunun özetinde görünür.</p></div>
    ${list.map((sub,si)=>{ const tot = sub.t.reduce((a,n)=>a+((s.topics[tkey(sub.k,n)]||{}).y||0),0);
      return `<details class="${CLS[si]}" data-key="c:${esc(sub.k)}" ${tot?"open":""}><summary><span><span class="sn">${esc(MX ? sub.ders+" · "+sub.n : sub.n)}</span><span class="sg">${esc(MX ? sub.ex : ex)}</span></span><span></span><span class="pct num" style="color:${tot?"var(--bad)":"var(--faint)"}">${tot}</span></summary>
      ${sub.t.map(n=>{ const k=tkey(sub.k,n), y=(s.topics[k]||{}).y||0;
        return `<div class="trow" style="flex-direction:row;align-items:center;gap:12px"><div style="flex:1;min-width:0"><div class="tn">${esc(n)}</div>${y?`<div class="wbar" style="width:${y/max*100}%"></div>`:""}</div><span class="stepper"><button data-act="yan" data-k="${esc(k)}" data-d="-1" aria-label="Azalt">−</button><span class="num cnt ${y>=5?"hot":""}">${y}</span><button data-act="yan" data-k="${esc(k)}" data-d="1" aria-label="Artır">+</button></span></div>`; }).join("")}
      </details>`; }).join("")}
  </div>`;
}
/* ---------- Yeni çalışma ekranı (11 Aralık 2026, koçun pilotu): saat kadranı, en uzun odak, elle oturum, masa modu, ders dağılımı ----------
   Yalnız ayarlardaki deneme öğrencilerine açılır (settings.calismaPilot). Oturumlar: students/{id}.oturum.<gün>.<anahtar> = {b, s, d, g, elle?} */
/* Koç 11 Aralık'ta herkese açtı. Ayarlar: calismaMod = "herkes" (varsayılan) | "pilot" (yalnız seçilenler) | "kapali" */
const calismaYeni = id => { const m = S.settings.calismaMod || "herkes"; if(m==="kapali") return false; if(m==="herkes") return true; return (S.settings.calismaPilot||[]).includes(A() ? id : S.me); };
const DRENK = {kar:"#94A3B8", mat:"#3B82F6", geo:"#6366F1", fiz:"#F97316", kim:"#14B8A6", bio:"#22C55E", tr:"#EF4444", ede:"#EC4899", tar:"#A16207", cog:"#06B6D4", fel:"#8B5CF6", din:"#84CC16", den:"#64748B", oku:"#F59E0B", "":"#94A3B8"};
const dRenk = k => DRENK[k] || DRENK[""];
/* Bir günün oturumları: sunucunun yazdıkları + henüz işlenmemiş (bekleyen) kayıtlar + şu an çalışan sayaç */
function gunOturumlari(s, d){ const L = Object.entries((s.oturum||{})[d] || {}).map(([k,o])=>({k, ...o})), var_ = new Set(L.map(o=>o.k));
  Object.entries(s.sayacBekleyen||{}).forEach(([k,r])=>{ if(var_.has(k) || (s.sayacIslenen||{})[k]) return; const m = Number((r.parca||{})[d])||0; if(m>0){ const b = Math.max(Number(k), gunBasi(d)); L.push({k, b, s:b+m*60000, d:r.ders||null, g:(r.gorev||{}).id||null, bek:true}); } });
  if(s.krono && kronoAktif(s)) Object.entries(kronoKatki(s.krono, simdi(), kronTavan())).forEach(([k, z]) => { if(z.tip !== "bitti" || var_.has(k) || !(z.p[d] > 0)) return; const b = z.seg[d][0]; L.push({k, b, s:b+z.p[d]*60000, d:z.d, g:z.g, bek:true}); }); /* v2: sunucunun henüz yazmadığı oturum */
  if(s.timer && s.timer.start && trGun(s.timer.start)<=d){ const b = Math.max(s.timer.start, gunBasi(d)), son = Math.min(simdi(), s.timer.start + kronTavan()*60000); if(son > b && trGun(b)===d) L.push({k:"canli", b, s:son, d:timerDers(s)||null, canli:true}); }
  return L.filter(o=>o.s > o.b).sort((a,b)=>a.b-b.b); }
/* Saati girilmeden eklenen elle süreler (yalnız dakika): kadranın halkasına çizilmez, toplamda ve ders dağılımında sayılır */
const saatsizler = (s, d) => Object.entries((s.oturum||{})[d] || {}).filter(([,o])=>o && o.saatsiz && o.m > 0).map(([k,o])=>({k, ...o}));
const enUzunOdak = L => L.filter(o=>!o.elle).reduce((a,o)=>Math.max(a, (o.s-o.b)/60000), 0);
function odakRekoru(s){ let r = 0; Object.keys(s.oturum||{}).forEach(d=>{ r = Math.max(r, enUzunOdak(gunOturumlari(s,d))); }); return r; }
/* Saat kadranı (SVG): tepede günün başladığı saat; yaylar ders renginde, elle eklenenler taralı */
function kadranSVG(s, d){ const L = gunOturumlari(s, d), cx = 170, cy = 170, R = 128, W = 30, G0 = gunBasi(d), top = Math.round(L.reduce((a,o)=>a+(o.s-o.b)/60000,0) + saatsizler(s,d).reduce((a,o)=>a+o.m,0));
  const ang = ms => ((ms - G0)/864e5)*2*Math.PI - Math.PI/2, P = (ms, r) => [cx + r*Math.cos(ang(ms)), cy + r*Math.sin(ang(ms))];
  let h = `<defs>${[...new Set(L.filter(o=>o.elle).map(o=>o.d||""))].map(k=>`<pattern id="tr-${k||"x"}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${dRenk(k)}" opacity=".3"/><rect width="3" height="6" fill="${dRenk(k)}"/></pattern>`).join("")}</defs>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--kdzemin,#EEF1F4)" stroke-width="${W}"/>`;
  for(let i=0;i<24;i++){ const ms = G0 + i*3600e3, uz = i%3===0, [x1,y1] = P(ms, R+W/2+3), [x2,y2] = P(ms, R+W/2+(uz?10:6)); h += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--kdcizgi,#C4CAD2)" stroke-width="${uz?2:1}"/>`;
    if(uz){ const [tx,ty] = P(ms, R+W/2+22); h += `<text x="${tx.toFixed(1)}" y="${(ty+4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--mu2,#6B7280)">${String((GUN_BAS_SAAT+i)%24).padStart(2,"0")}</text>`; } }
  L.forEach(o=>{ const a = Math.max(o.b, G0), b = Math.min(o.s, G0+864e5-1); if(b - a < 30000) return; const [x1,y1] = P(a, R), [x2,y2] = P(b, R), buyuk = (b-a) > 432e5 ? 1 : 0;
    h += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 ${buyuk} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${o.elle?`url(#tr-${o.d||"x"})`:dRenk(o.d||"")}" stroke-width="${W-4}"${o.canli?' class="kdcanli"':""}/>`; });
  if(d===today()){ const [nx,ny] = P(Date.now(), R-W/2-7); h += `<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="4" fill="var(--fg)"/>`; }
  h += `<text x="${cx}" y="${cy-6}" text-anchor="middle" font-size="36" font-weight="800" fill="var(--fg)">${top>=60?`${Math.floor(top/60)} sa ${top%60}`:`${top} dk`}</text>
    <text x="${cx}" y="${cy+18}" text-anchor="middle" font-size="13" fill="var(--mu2,#6B7280)">${d===today()?"bugün toplam":shortDate(d)}</text>
    ${GUN_BAS_SAAT ? `<text x="${cx}" y="${cy+40}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ac)">gün ${String(GUN_BAS_SAAT).padStart(2,"0")}.00'te başlar</text>` : ""}`;
  return `<svg class="kdsaat24" viewBox="-14 -4 368 348" width="100%" role="img" aria-label="Günün çalışma kadranı">${h}</svg>`; }
const saatYaz = ms => new Date(ms).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"});
function kadranKart(s){ const t = today(), d = S.kdGun && S.kdGun <= t ? S.kdGun : t, L = gunOturumlari(s, d), SZ0 = saatsizler(s, d), dersler = [...new Set(L.map(o=>o.d||""))];
  const odak = enUzunOdak(L), gercek = L.filter(o=>!o.elle), ilk = L[0], gunler = [...Array(7)].map((_,i)=>addDays(t, i-6));
  return `<div class="card kdk" id="kadran"><div class="kdgun">${gunler.map(g=>`<button data-act="kdgun" data-v="${g}" class="${g===d?"on":""}">${GUNK[dIdx(g)]}<b>${dNum(g)}</b></button>`).join("")}</div>
    ${kadranSVG(s, d)}
    ${dersler.length ? `<div class="kdlg">${dersler.map(k=>`<span style="--c:${dRenk(k)}">${esc(DERS_AD[k]||k||"Genel")}</span>`).join("")}${L.some(o=>o.elle)?`<span class="el">Elle eklenen</span>`:""}</div>` : (m0=>`<p class="faint small" style="text-align:center;margin:4px 0 0">${m0 > 0 ? `Bu gün ${fmtMin(m0)} çalışılmış; saat saat kayıt 11 Aralık'tan sonra tutuluyor.` : d===t ? "Kronometreyi başlattığında çalışmaların burada saat saat görünür." : "Bu gün kayıtlı çalışma yok."}</p>`)(Math.round(minutes(s,d,false)))}
    ${SZ0.length ? `<p class="faint small" style="text-align:center;margin:0">+ ${fmtMin(SZ0.reduce((a,o)=>a+o.m,0))} saati girilmeden eklendi</p>` : ""}
    <div class="kdmini"><div><b>${odak?fmtMin(Math.round(odak)):"—"}</b><span>en uzun odak</span></div><div><b>${gercek.length}</b><span>oturum</span></div><div><b>${ilk?saatYaz(ilk.b):"—"}</b><span>ilk başlama</span></div></div>
    ${L.length || SZ0.length ? `<details class="kdlist"><summary>Oturumlar (${L.length + SZ0.length})</summary>${SZ0.map(o=>`<div class="kdo"><i style="background:${dRenk(o.d||"")}"></i><span>saat girilmedi</span><b>${esc(DERS_AD[o.d||""]||o.d||"Genel")}</b><em>${fmtMin(o.m)} · elle</em>${A() ? "" : `<button class="iconbtn sm" data-act="otsil" data-v="${esc(o.k)}" data-date="${d}" aria-label="Bu elle eklenen çalışmayı sil">${icon("trash","xs")}</button>`}</div>`).join("")}${L.map(o=>`<div class="kdo"><i style="background:${dRenk(o.d||"")}"></i><span>${saatYaz(o.b)} – ${o.canli?"şimdi":saatYaz(o.s)}</span><b>${esc(DERS_AD[o.d||""]||o.d||"Genel")}</b><em>${fmtMin(Math.round((o.s-o.b)/60000))}${o.elle?" · elle":""}${o.canli?" · sürüyor":""}</em>${o.elle && !A() ? `<button class="iconbtn sm" data-act="otsil" data-v="${esc(o.k)}" data-date="${d}" aria-label="Bu elle eklenen çalışmayı sil">${icon("trash","xs")}</button>` : ""}</div>`).join("")}</details>` : ""}
    ${A() ? "" : `<button class="btn pri full" data-act="sheet" data-v="otekle" data-date="${d}" style="margin-top:10px">${icon("plus","sm")} Elle çalışma ekle</button>`}</div>`; }
/* Ders dağılımı (oturumlardan): halka + gün gün sütunlar */
function dersDagilimYeni(s, mod){ const t = today(), gunler = mod==="gun" ? [S.kdGun && S.kdGun<=t ? S.kdGun : t] : mod==="ay" ? [...Array(30)].map((_,i)=>addDays(t, i-29)) : [...Array(7)].map((_,i)=>addDays(t, i-6));
  const top = {}, gg = {}; gunler.forEach(d=>{ gg[d] = {}; [...gunOturumlari(s,d).map(o=>[o.d||"", (o.s-o.b)/60000]), ...saatsizler(s,d).map(o=>[o.d||"", o.m])].forEach(([k,m])=>{ top[k] = (top[k]||0)+m; gg[d][k] = (gg[d][k]||0)+m; }); });
  return {gunler, top: Object.entries(top).sort((a,b)=>b[1]-a[1]), gg}; }
function dersDagilimKartYeni(s){ const mod = S.ddMod || "hafta", {gunler, top, gg} = dersDagilimYeni(s, mod), T = top.reduce((a,[,v])=>a+v,0);
  const seg = `<div class="seg" style="margin:8px 0 4px">${[["gun","Gün"],["hafta","Son 7 gün"],["ay","Son 30 gün"]].map(([k,l])=>`<button data-act="ddmod" data-v="${k}" aria-pressed="${mod===k}">${l}</button>`).join("")}</div>`;
  if(!T) return `<div class="card"><div class="sech"><h3>Ders dağılımı</h3></div>${seg}<p class="muted small" style="margin:6px 0 0">Kronometreyi ders seçerek ya da bir görevden (▶) başlattıkça hangi derse ne kadar zaman ayrıldığı burada görünür.</p></div>`;
  let a0 = -Math.PI/2, don = ""; top.forEach(([k,v])=>{ const a1 = a0 + v/T*2*Math.PI - (top.length>1?0.02:0), buyuk = a1-a0>Math.PI?1:0, R = 62;
    if(top.length===1) don += `<circle cx="80" cy="80" r="${R}" fill="none" stroke="${dRenk(k)}" stroke-width="22"/>`; else don += `<path d="M${(80+R*Math.cos(a0)).toFixed(1)} ${(80+R*Math.sin(a0)).toFixed(1)} A${R} ${R} 0 ${buyuk} 1 ${(80+R*Math.cos(a1)).toFixed(1)} ${(80+R*Math.sin(a1)).toFixed(1)}" fill="none" stroke="${dRenk(k)}" stroke-width="22"/>`; a0 = a1 + (top.length>1?0.02:0); });
  const Ts = Math.round(T), mx = Math.max(60, ...gunler.map(d=>Object.values(gg[d]).reduce((a,b)=>a+b,0))), sira = top.map(([k])=>k);
  const sut = mod==="gun" ? "" : `<div class="ddsut">${gunler.map(d=>`<div title="${shortDate(d)}"><span>${sira.map(k=>gg[d][k]?`<i style="height:${gg[d][k]/mx*100}%;background:${dRenk(k)}"></i>`:"").join("")}</span><small>${mod==="hafta"?GUNK[dIdx(d)]:(dNum(d)%5===0?dNum(d):"")}</small></div>`).join("")}</div>`;
  return `<div class="card"><div class="sech"><h3>Ders dağılımı</h3><span class="faint small">${fmtMin(Ts)}</span></div>${seg}
    <div class="dddon"><svg viewBox="0 0 160 160" width="140">${don}<text x="80" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="var(--fg)">${Ts>=60?Math.floor(Ts/60)+" sa":Ts+" dk"}</text></svg>
    <div class="ddleg">${top.map(([k,v])=>`<div><i style="background:${dRenk(k)}"></i><span>${esc(DERS_AD[k]||k||"Genel")}</span><b>%${Math.round(v/T*100)}</b><em>${fmtMin(Math.round(v))}</em></div>`).join("")}</div></div>${sut}</div>`; }
/* Elle oturum ekle / sil: süre günün toplamına ARTIRARAK yazılır (sunucu sayacıyla çakışmaz) */
function oturumEkle(d, bas, bit, ders){ const s = st(); if(!s) return "Kayıt bulunamadı";
  let b = new Date(d+"T"+bas+":00").getTime(), e = new Date(d+"T"+bit+":00").getTime(); if(!(b>0) || !(e>0)) return "Saatleri gir.";
  if(GUN_BAS_SAAT && +bas.slice(0,2) < GUN_BAS_SAAT){ b += 864e5; } if(e <= b) e += 864e5;
  if(e - b > 12*3600e3) return "Bir seferde en fazla 12 saat eklenebilir.";
  if(e > simdi() + 60000) return "İleri bir saate çalışma eklenemez.";
  const parca = sayacParca(b, e, 12*60), key = "e"+b, cak = Object.keys(parca).some(g=>gunOturumlari(s,g).some(o=>o.b < e && o.s > b));
  if(cak) return "Bu saatlerde zaten kayıtlı bir çalışma var.";
  const id = sid(), args = [];
  Object.entries(parca).forEach(([g,m])=>{ if(!m) return; const ob = {b: Math.max(b, gunBasi(g)), s: Math.max(b, gunBasi(g)) + m*60000, d: ders||null, g:null, elle:true};
    s.gunluk = s.gunluk||{}; s.gunluk[g] = (s.gunluk[g]||0) + m; s.oturum = s.oturum||{}; s.oturum[g] = {...(s.oturum[g]||{}), [key]: ob};
    const B = BASE.get(KOL(id)+"/"+id); if(B){ B.gunluk = {...(B.gunluk||{}), [g]: s.gunluk[g]}; B.oturum = {...(B.oturum||{}), [g]: {...((B.oturum||{})[g]||{}), [key]: ob}}; }
    args.push(new FieldPath("gunluk", g), increment(m), new FieldPath("oturum", g, key), ob); });
  if(!args.length) return "Süre çok kısa.";
  if(!window.ZK_ONZ) updateDoc(doc(fdb,KOL(id),id), ...args).catch(e=>{ console.error(e); toast("Kaydedilemedi, internet bağlantını kontrol et"); });
  return ""; }
function oturumSureEkle(d, dk, ders){ const s = st(); if(!s) return "Kayıt bulunamadı"; dk = Math.round(dk);
  if(!(dk > 0)) return "Süreyi gir."; if(dk > 16*60) return "Bir günde en fazla 16 saat eklenebilir."; if(d > today()) return "İleri bir güne çalışma eklenemez.";
  const key = "e"+Date.now(), ob = {m: dk, d: ders||null, elle:true, saatsiz:true}, id = sid();
  s.gunluk = s.gunluk||{}; s.gunluk[d] = (s.gunluk[d]||0) + dk; s.oturum = s.oturum||{}; s.oturum[d] = {...(s.oturum[d]||{}), [key]: ob};
  const B = BASE.get(KOL(id)+"/"+id); if(B){ B.gunluk = {...(B.gunluk||{}), [d]: s.gunluk[d]}; B.oturum = {...(B.oturum||{}), [d]: {...((B.oturum||{})[d]||{}), [key]: ob}}; }
  if(!window.ZK_ONZ) updateDoc(doc(fdb,KOL(id),id), new FieldPath("gunluk", d), increment(dk), new FieldPath("oturum", d, key), ob).catch(e=>{ console.error(e); toast("Kaydedilemedi, internet bağlantını kontrol et"); });
  return ""; }
function oturumSil(d, key){ const s = st(), o = s && ((s.oturum||{})[d]||{})[key]; if(!o || !o.elle) return; const m = o.saatsiz ? Math.round(o.m||0) : Math.round((o.s-o.b)/60000), id = sid();
  s.gunluk[d] = Math.max(0, (s.gunluk[d]||0) - m); delete s.oturum[d][key];
  const B = BASE.get(KOL(id)+"/"+id); if(B){ B.gunluk = {...(B.gunluk||{}), [d]: s.gunluk[d]}; if(B.oturum && B.oturum[d]){ B.oturum = {...B.oturum, [d]: {...B.oturum[d]}}; delete B.oturum[d][key]; } }
  if(!window.ZK_ONZ) updateDoc(doc(fdb,KOL(id),id), new FieldPath("gunluk", d), increment(-m), new FieldPath("oturum", d, key), deleteField()).catch(()=>toast("Silinemedi")); }
/* Masa modu: ekran kilitlenmez, karanlık büyük sayaç */
let MASAMOD = null;
async function masaAc(){ const s = st(); if(!s || !s.timer) return; MASAMOD = {kilit:null};
  try{ if(navigator.wakeLock) MASAMOD.kilit = await navigator.wakeLock.request("screen"); }catch(e){}
  const o = document.createElement("div"); o.id = "masa"; o.innerHTML = `<div class="msust"><button data-act="masakapat">✕ Çık</button><span id="mskilit">${masaKilitYazi()}</span></div><div class="msor" id="msor"></div>
    <div class="msalt"><button class="msdur" data-act="${s.timer.task?"tgbitir":"tstop"}" data-v="ara" aria-label="Durdur ve kaydet">❚❚</button><small>Durdur ve kaydet</small></div>`; document.body.appendChild(o); masaCiz(); }
/* Ekranı açık tutma izni alınamazsa: telefona göre yol tarifi + "Tekrar dene" (dokunuşla istenince çoğu telefon izin verir).
   Web uygulaması telefonun Ayarlar sayfasını doğrudan açamaz. */
function masaKilitYazi(){ if(MASAMOD && MASAMOD.kilit) return "🔆 Ekran açık kalır";
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent), yol = ios
    ? "Düşük Güç Modu açıksa kapat (Denetim Merkezi'ndeki pil simgesi) ya da Ayarlar → Ekran ve Parlaklık → Otomatik Kilit → Hiçbir Zaman."
    : "Pil tasarrufu açıksa kapat ya da Ayarlar → Ekran → Ekran zaman aşımı süresini uzat.";
  return `<span class="msuy"><b>⚠️ Ekran kendiliğinden kararabilir</b> Sayaç yine de çalışmaya devam eder.<small>${yol}</small><button class="mstekrar" data-act="masakilit">Ekranı açık tutmayı tekrar dene</button></span>`; }
async function masaKilitIste(){ if(!MASAMOD) return; try{ if(navigator.wakeLock) MASAMOD.kilit = await navigator.wakeLock.request("screen"); }catch(e){}
  const el = $("#mskilit"); if(el) el.innerHTML = masaKilitYazi(); if(!MASAMOD.kilit) toast("Telefon yine izin vermedi; alttaki adımı dene."); }
function masaCiz(){ const el = $("#msor"), s = st(); if(!el) return; if(!s || !s.timer){ masaKapat(); return; }
  const sn = timerMin(s)*60, rek = Math.max(odakRekoru(s), 30), L = 2*Math.PI*116, oran = Math.min(1, sn/60/rek), ders = timerDers(s), kay = Math.floor(Date.now()/60000)%7 - 3;
  el.style.transform = `translate(${kay}px, ${-kay}px)`; /* ekranda iz kalmasın diye hafifçe kayar */
  el.innerHTML = `<svg viewBox="0 0 260 260" width="270"><circle cx="130" cy="130" r="116" fill="none" stroke="#143222" stroke-width="10"/><circle cx="130" cy="130" r="116" fill="none" stroke="#4ADE80" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(L*oran).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 130 130)"/>
    <text x="130" y="108" text-anchor="middle" fill="#8fb9a0" font-size="12" font-weight="700" letter-spacing="2">${esc((DERS_AD[ders]||"Çalışma").toLocaleUpperCase("tr-TR"))}</text>
    <text x="130" y="156" text-anchor="middle" fill="#eafff1" font-size="52" font-weight="200" style="font-variant-numeric:tabular-nums">${clock(sn)}</text>
    <text x="130" y="184" text-anchor="middle" fill="#6f9a82" font-size="12">${sn/60 >= rek ? "🔥 odak rekorunu geçtin" : `odak rekoru ${fmtMin(Math.round(rek))}`}</text></svg>
    <div class="mstop">Bugün <b>${fmtMin(Math.round(minutes(s,today())))}</b></div>`; }
function masaKapat(){ const o = $("#masa"); if(o) o.remove(); try{ MASAMOD && MASAMOD.kilit && MASAMOD.kilit.release(); }catch(e){} MASAMOD = null; }
document.addEventListener("visibilitychange", ()=>{ if(document.visibilityState==="visible" && MASAMOD && navigator.wakeLock){ navigator.wakeLock.request("screen").then(k=>{ if(MASAMOD) MASAMOD.kilit = k; }).catch(()=>{}); } });
/* Sınıfta mola: kronometreyi son 3 saat içinde durdurduysa "Mola · X dk" */
function molaYazi(x){ if(!calismaYeni(S.me) && !A()) return "Mola"; const son = Number(x.son); if(son > 0 && x.gun===today()){ const dk = Math.round((simdi()-son)/60000); if(dk >= 0 && dk < 180) return `Mola · ${dk<1?"şimdi":fmtMin(dk)}`; } return "Bugün çalıştı"; }
function pCalisma(s){
  const t = today(), run = !!(s.timer && s.timer.start), bu = curStart(s), w = S.calW && S.calW <= bu ? pStart(s, S.calW) : bu;
  const days = pDays(s,w); const mins = days.map(d=>minutes(s,d)); const mx = Math.max(60,...mins);
  const son8 = []; for(let x = bu, i = 0; i < 8; i++, x = pPrev(s, x)){ son8.push([x, pDays(s,x).reduce((a,d)=>a+minutes(s,d,false),0)]); } const mx8 = Math.max(60, ...son8.map(a=>a[1]));
  const head = A() ? "" : topbar(`<h1 class="ttl">Kronometre</h1>`, "", `<button class="iconbtn" data-act="go" data-v="home" aria-label="Geri">${icon("back")}</button>`);
  return `${head}<div class="page ${A()?"wide":""}" style="${A()?"padding:0;max-width:none;width:100%":""}">
    ${A()?"":otoKapanmaKart(s)}
    ${A()?"":`<div class="card timer"><div class="tface ${run?"run":""}"><b class="num" id="tval">${clock(run?timerMin(s)*60:0)}</b><small>${run?(timerDers(s)?esc(dersEt(timerDers(s)))+" · çalışıyorsun":"çalışıyorsun"):"hazır"}</small></div>
      ${run?"":`<div class="kders"><span class="faint small">Hangi derse çalışacaksın?</span><div class="pills">${GDERS.map(k=>`<button class="btn sm ${S.kDers===k?"pri":""}" data-act="kders" data-v="${k}">${GDERS_K[k]}</button>`).join("")}</div></div>`}
      ${run && s.timer.task ? (()=>{ const it = dayTasks(s, s.timer.task.date).find(x=>x.id===s.timer.task.id); return it ? `<div class="tgorev">${icon("target","xs")} ${esc(taskText(it))}</div>` : ""; })() : ""}
      ${run && calismaYeni(S.me) ? `<button class="masab" data-act="masaac">🌙 Masa modu</button>` : ""}<div class="tbtns">${run ? (s.timer.task ? `<button class="bigbtn stop" data-act="tgbitir" data-v="ara">${icon("stop","sm")} Durdur ve kaydet</button>` : `<button class="bigbtn stop" data-act="tstop">${icon("stop","sm")} Bitir ve kaydet</button>`) : `<button class="bigbtn" data-act="tstart">${icon("play","sm")} Çalışmaya başla</button>`}</div>
      ${run?"":`<p class="faint small" style="margin:0;text-align:center">İpucu: Ana sayfada bir görevin yanındaki ▶ ile o görev için sayaç başlatırsan süre derse göre de kaydedilir.</p>`}
      <div class="muted small">Bugün toplam: <b class="num" style="color:var(--fg)" id="ttoday">${fmtMin(minutes(s,t))}</b></div></div>`}
    ${calismaYeni(sid()) ? kadranKart(s) : ""}
    ${A()?"":grupKart(s)}
    <div class="card" id="calisma"><div class="wknav" style="margin:-4px 0 6px"><button class="iconbtn sm" data-act="calw" data-v="${pPrev(s,w)}" aria-label="Önceki hafta">${icon("back","sm")}</button><b style="font-size:14px">${w===bu?"Bu hafta":`${shortDate(w)} – ${shortDate(pEnd(s,w))}`}</b><button class="iconbtn sm" data-act="calw" data-v="${w<bu?pNext(s,w):""}" aria-label="Sonraki hafta" ${w<bu?"":"disabled"}>${icon("chev","sm")}</button></div>
      <div class="sech"><h3>${w===bu?"Bu hafta çalışma":"O hafta çalışma"}</h3><b class="num">${fmtMin(mins.reduce((a,b)=>a+b,0))}</b></div>
      <div class="bars7">${days.map((d,i)=>`<button class="b7 ${d===t?"today":""}" data-act="sheet" data-v="sure" data-date="${d}" aria-label="${GUN[dIdx(d)]} süresini düzenle"><em class="num">${mins[i]?fmtMin(mins[i]):""}</em><i style="height:${mins[i]/mx*100}%"></i><span>${GUNK[dIdx(d)]}</span></button>`).join("")}</div>
      <p class="faint small" style="margin:10px 0 0">Bir güne dokunarak süreyi elle düzeltebilirsin.</p>
      <button class="btn full" style="margin-top:10px" data-act="sheet" data-v="sure" data-date="${t}">${icon("plus","sm")} Elle süre ekle</button></div>
    <div class="card"><div class="sech"><h3>Son haftalar</h3><span class="faint small">haftalık toplam</span></div>
      <div class="sonh">${son8.map(([x,dk])=>`<button class="sonhs ${x===w?"on":""}" data-act="calw" data-v="${x===bu?"":x}"><span>${x===bu?"Bu hafta":`${shortDate(x)} – ${shortDate(pEnd(s,x))}`}</span><i><b style="width:${dk/mx8*100}%"></b></i><em class="num">${dk?fmtMin(dk):"—"}</em></button>`).join("")}</div></div>
    ${calismaYeni(sid()) ? dersDagilimKartYeni(s) : dersDagilimKart(s, w)}
  </div>`;
}
/* Bu hafta derslere göre süre (görev sayacıyla kaydedilenler) */
const DERS_AD = {kar:"Karışık", mat:"Matematik", geo:"Geometri", fiz:"Fizik", kim:"Kimya", bio:"Biyoloji", tr:"Türkçe", ede:"Edebiyat", tar:"Tarih", cog:"Coğrafya", fel:"Felsefe", din:"Din Kültürü", den:"Deneme", oku:"Kitap okuma", "":"Diğer"};
function dersDagilim(s, w){ const m = {}; pDays(s,w).forEach(d=>dayTasks(s,d).forEach(t=>{ if(t.dk){ const k = /paragraf/i.test(taskText(t)) ? "tr" : dersKodu(taskText(t)); m[k] = (m[k]||0)+t.dk; } })); return Object.entries(m).sort((a,b)=>b[1]-a[1]); }
function dersDagilimKart(s, w){ const L = dersDagilim(s, w), top = L.reduce((a,[,v])=>a+v,0), tum = pDays(s,w).reduce((a,d)=>a+minutes(s,d,false),0);
  if(!L.length) return `<div class="card"><div class="sech"><h3>Derslere göre süre</h3></div><p class="muted small" style="margin:6px 0 0">${A()?"Öğrenci görev sayacını (▶) kullandıkça bu hafta hangi derse ne kadar çalıştığı burada görünür.":"Bir görevin yanındaki ▶ ile sayacı başlatırsan hangi derse ne kadar çalıştığın burada görünür."}</p></div>`;
  const mx = L[0][1];
  return `<div class="card"><div class="sech"><h3>Derslere göre süre</h3><span class="faint small">bu hafta · ${fmtMin(top)}${tum>top?` / ${fmtMin(tum)}`:""}</span></div>
    <div class="ddl">${L.map(([k,v])=>`<div class="ddr" data-c="${k}"><span class="ddn">${DERS_AD[k]||k}</span><span class="ddb"><i style="width:${Math.max(4, v/mx*100)}%"></i></span><b class="num">${fmtMin(v)}</b></div>`).join("")}</div>
    ${tum>top?`<p class="faint small" style="margin:8px 0 0">${fmtMin(tum-top)} görev sayacı dışında kaydedildi (kronometre ya da elle).</p>`:""}</div>`; }
const clock = sec => { sec=Math.floor(sec); const h=Math.floor(sec/3600), m=Math.floor(sec%3600/60), s=sec%60; return (h?h+":":"")+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0"); };
/* ---------- Çalışma grupları (Yeol Pumta tarzı canlı kronometre) ----------
   gruplar/{gid}: {ad, uyeler:[uid], at}            → koç yazar; üye öğrenciler okur
   gruplar/{gid}/canli/{uid}: {takma, basla, ders, gun, bugunDk, gunler, at}  → öğrenci kendisininkini yazar; grup üyeleri okur
   Öğrenciler birbirini sadece takma ad + avatarla görür; koç gerçek adları görür.
   4 saatten uzun açık kalan kronometre kendiliğinden kapanır (KRON_TAVAN). */
const KRON_TAVAN = 240;
const GR = { list:new Map(), canli:new Map(), un:new Map(), sec:"", sekme:"bugun", sonImza:"", odul:new Map(), oun:new Map(), koc:new Map(), kun:new Map() };
const GDERS = ["mat","geo","fiz","kim","bio","tr","ede","tar","cog","fel","den"];
const GDERS_K = {mat:"Mat", geo:"Geo", fiz:"Fizik", kim:"Kimya", bio:"Biyo", tr:"Türkçe", ede:"Edebiyat", tar:"Tarih", cog:"Coğrafya", fel:"Felsefe", den:"Deneme"};
const takmaAd = s => (s && s.takma) || "";
const AV_RENK = ["#0F8A4B","#2563EB","#7C3AED","#DB2777","#EA580C","#0891B2","#CA8A04","#4F46E5","#059669","#DC2626","#9333EA","#0D9488"];
const avRenk = x => AV_RENK[(strHash(x)*7)%AV_RENK.length];
/* ---------- Karakter avatarlar (özgün SVG; öğrenci kendisi seçer) ---------- */
const AVK = {
  ten:["#FBD9BF","#F2C29B","#D9A274","#B57A4E","#8A5534"],
  sac:["kisa","yan","fade","dalga","uzun","omuz","kuyruk","topuz","orgu","kivircik","bere","kel","basortu","sal","uzundalga","yarimtop","ortadan","kirpi","arkaya","kakulE","etopuz","bukle","undercut","bob","kakul","ikiorgu","yuksek","daginik","pixie","puf","yandan"],
  sacR:["#1C1410","#3B2618","#5C3B24","#8A5A34","#B8925E","#6B6B6B","#2E2A27","#7A3A26","#A47148","#D6C29A"],
  basR:["#1F2937","#E7E5E4","#7F1D1D","#1E3A5F","#4D5B3A","#C2A27A","#6B4E71","#9CA3AF"],
  giy:["tisort","kapus","gomlek","kazak","forma"],
  gom:["#1E3A5F","#2F3B2F","#4A1F2A","#3F3F46","#5B4636","#1F2937","#475569","#6B5B3E","#E5E7EB","#7C2D12"],
  sakal:["yok","hafif","biyik","keci","sakal"],
  goz:["normal","badem","iri"],
  kas:["duz","kalin","kavis"],
  aks:["yok","gozluk","yuvarlak","kulaklik"],
  sacAks:["yok","toka","bant","kurdele"],
  ruh:["odakli","mutlu","kararli","heyecanli","yorgun"],
  detay:["yok","cil","ben"],
  masaR:[["#8B5E3C","#B07A4F","#5E3E27","#4A3020"],["#5B3A24","#7A5236","#3E2718","#2F1D12"],["#C9A37A","#DDBE98","#A07E58","#8C6B47"],["#D9DCE1","#F1F3F5","#B9BEC6","#A6ACB5"],["#2B2B2E","#45454A","#1C1C1F","#141416"],["#3F5A4A","#56755F","#2C4134","#22342A"]],
  masaSol:["yok","kalemlik","kitaplar"],
  masaSag:["yok","kahve","su"],
  masaOn:["yok","postit","yks"]
};
const AV_AD = {sacAks:"Saç aksesuarı", ruh:"Ruh hali", detay:"Yüz detayı", masaR:"Masa rengi", masaSol:"Sol köşe", masaSag:"Sağ köşe", masaOn:"Masanın önü", ten:"Ten", goz:"Göz", kas:"Kaş", sakal:"Sakal / bıyık", sac:"Saç / başörtüsü", sacR:"Saç rengi", basR:"Başörtüsü rengi", giy:"Kıyafet", gom:"Kıyafet rengi", aks:"Aksesuar", masa:"Masa"};
const SECENEK_AD = {kisa:"Kısa", yan:"Yandan ayrık", fade:"Kısa yanlar", dalga:"Dalgalı", uzun:"Uzun", omuz:"Omuz hizası", kuyruk:"At kuyruğu", topuz:"Topuz", orgu:"Örgü", kivircik:"Kıvırcık", bere:"Bere", kel:"Kazınmış", basortu:"Başörtüsü", sal:"Şal", uzundalga:"Uzun dalgalı", yarimtop:"Yarım toplu", toka:"Toka", bant:"Saç bandı", kurdele:"Kurdele", ortadan:"Ortadan ayrık", kirpi:"Dikleştirilmiş", arkaya:"Arkaya taranmış", kakulE:"Perçemli", etopuz:"Topuz", bukle:"Bukleli üst", undercut:"Uzun üst", bob:"Küt", kakul:"Kâküllü", ikiorgu:"İki örgü", yuksek:"Yüksek kuyruk", daginik:"Dağınık topuz", pixie:"Pixie", puf:"Afro", yandan:"Yana atılmış",
  tisort:"Tişört", kapus:"Kapüşonlu", gomlek:"Gömlek", kazak:"Kazak", forma:"Okul forması", yok:"Yok", hafif:"Hafif sakal", biyik:"Bıyık", keci:"Keçi sakalı", sakal:"Sakal",
  normal:"Normal", badem:"Badem", iri:"İri", duz:"Düz", kalin:"Kalın", kavis:"Kavisli", gozluk:"Gözlük", yuvarlak:"Yuvarlak gözlük", kulaklik:"Kulaklık", saat:"Kol saati",
  lamba:"Masa lambası", bitki:"Saksı bitkisi", kupa:"Kupa", odakli:"Odaklı", mutlu:"Mutlu", kararli:"Kararlı", heyecanli:"Heyecanlı", yorgun:"Yorgun", cil:"Çil", kalemlik:"Kalemlik", kitaplar:"Kitap yığını", kahve:"Kahve", su:"Su şişesi", saat:"Masa saati", postit:"Not kâğıdı", yks:"YKS 2027 etiketi", yildiz:"Yıldız çıkartma"};
/* Masa ödülleri: çalışarak açılır (görüntülerken de kontrol edilir, elle yazılamaz) */
const MASA_KILIT = {};
/* Lig: üst üste günlerde günlük en az şu kadar çalışma. Seri bozulunca bir alt lige iner. */
const LIGLER = [
  {k:"bronz", ad:"Bronz", ik:"🥉", gun:3,  dk:240, renk:"#B87333"},
  {k:"gumus", ad:"Gümüş", ik:"🥈", gun:5,  dk:300, renk:"#9CA3AF"},
  {k:"altin", ad:"Altın", ik:"🥇", gun:7,  dk:360, renk:"#D4A017"},
  {k:"elmas", ad:"Elmas", ik:"💎", gun:14, dk:420, renk:"#38BDF8"} ];
/* gunler: {tarih: dk} (bugün dahil). Bugün eşik henüz aşılmadıysa seri dünden sayılır (gün bitmeden düşmez). */
/* Seri ve lig için geriye bakılan gün sayısı: en uzun lig (Elmas, 14 gün) bugün henüz dolmamışken dünden geriye sayıldığında da sığsın */
const LIG_GUN = 30;
function seriSay(gunler, esik, bitenGun){ const t = today(); let n = 0, d = t; if(bitenGun || (gunler[t]||0) < esik) d = gEkle(t,-1); while((gunler[d]||0) >= esik && n < 60){ n++; d = gEkle(d,-1); } return n; }
/* Lig yalnız biten günlere bakar: bugün, gün bitmeden (04.00) sayılmaz (koçun kararı, 29 Kasım 2026) */
function ligOf(gunler){ let lig = null; for(const L of LIGLER){ if(seriSay(gunler, L.dk, true) >= L.gun) lig = L; } const i = lig ? LIGLER.indexOf(lig) : -1, sonraki = LIGLER[i+1] || null;
  return {lig, sonraki, seri: sonraki ? seriSay(gunler, sonraki.dk, true) : seriSay(gunler, lig.dk, true)}; }
const ligRozet = (x, kisa) => x.lig ? `<span class="lrz l-${x.lig.k}">${x.lig.ik}${kisa?"":" "+x.lig.ad}</span>` : `<span class="lrz l-yok">${x.seriGun ? `Seri ${x.seriGun} gün` : "Lig yok"}</span>`;
const BASORTU = new Set(["basortu","sal"]);
function masaSecim(av){ av = av||{}; const eski = Array.isArray(av.masa) ? av.masa : [];
  const g = (k, v) => (AVK[k] || []).includes(v) ? v : "yok";
  return {r:0, sol:g("masaSol", av.masaSol), sag:g("masaSag", av.masaSag), on:g("masaOn", av.masaOn)}; }
const SAC_CINS = {e:["kisa","yan","ortadan","arkaya","fade","undercut","kirpi","kakulE","dalga","bukle","kivircik","puf","uzun","etopuz","bere","kel"], k:["uzun","uzundalga","yandan","kakul","yarimtop","orgu","ikiorgu","kivircik","omuz","bob","topuz","daginik","basortu","sal"]};
const profilVar = s => !!(s && takmaAd(s) && s.avatar && s.avatar.cins);
function avVarsayilan(key){ const h = k => (Math.imul(strHash((key||"x")+":"+k), 2654435761) >>> 0) >>> 8;
  const cins = h("c")%2 ? "k" : "e", sl = SAC_CINS[cins].filter(x=>!BASORTU.has(x) && x!=="bere" && x!=="kel");
  return {cins, ten:h("t")%5, sac:sl[h("s")%sl.length], sacR:h("r")%5, basR:h("b")%8, giy:AVK.giy[h("y")%5], gom:h("g")%8, sakal:"yok", sacAks:"yok", ruh:"odakli", detay:"yok", goz:"normal", kas:AVK.kas[h("k")%3], aks:["yok","yok","gozluk","kulaklik"][h("a")%4], masa:[]}; }
function avOf(key){ const s = S.students.get(key); if(s && s.avatar) return s.avatar; for(const m of GR.canli.values()){ const c = m.get(key); if(c && c.avatar) return c.avatar; } return avVarsayilan(key); }
/* Karakter: baş merkezi (50,40); yetişkin oranlar, sade renkler */
const AV_TEMEL = {cins:"e", ten:1, sac:"kisa", sacR:0, basR:0, giy:"tisort", gom:0, sakal:"yok", goz:"normal", kas:"duz", aks:"yok", ruh:"odakli", detay:"yok", masa:[]};
function karakterSVG(av, uyanik=true, kat=false){ av = {...AV_TEMEL, ...(av||{})};
  const ten = AVK.ten[av.ten] || AVK.ten[1], sr = AVK.sacR[av.sacR] || AVK.sacR[0], gr = AVK.gom[av.gom] || AVK.gom[0], br = AVK.basR[av.basR] || AVK.basR[0], sac = av.sac || "kisa", bas = BASORTU.has(sac);
  const golge = "rgba(0,0,0,.14)", acik = "rgba(255,255,255,.22)";
  const arka = bas ? "" : {uzundalga:`<path d="M34 38c0-13 7-21 16-21s16 8 16 21c2 6-1 9 1 14s-1 8 0 11c-6 3-30 3-36 0 1-3-2-6 0-11s-1-8 1-14z" fill="${sr}"/>`, yarimtop:`<path d="M34 38c0-13 7-21 16-21s16 8 16 21v24c-5 3-27 3-32 0z" fill="${sr}"/><ellipse cx="50" cy="19.5" rx="5" ry="3.6" fill="${sr}"/>`, yandan:`<path d="M34 38c0-13 7-21 16-21s16 8 16 21v24c-5 3-27 3-32 0z" fill="${sr}"/><path d="M60 30c6 6 8 18 7 33-3 1-5 1-7 0z" fill="${sr}"/>`, kakul:`<path d="M34 38c0-13 7-21 16-21s16 8 16 21v24c-5 3-27 3-32 0z" fill="${sr}"/>`, bob:`<path d="M33 38c0-13 8-21 17-21s17 8 17 21v12c0 3-2 5-5 5H38c-3 0-5-2-5-5z" fill="${sr}"/>`,
    ikiorgu:`<g fill="${sr}">${[46,51,56,61].map(y=>`<ellipse cx="33.5" cy="${y}" rx="3.3" ry="3"/><ellipse cx="66.5" cy="${y}" rx="3.3" ry="3"/>`).join("")}<path d="M33 40v4M67 40v4" stroke="${sr}" stroke-width="5"/></g>`,
    yuksek:`<path d="M57 22c7-8 18-5 17 6-1 8-5 13-8 18-1-8-3-15-9-19z" fill="${sr}"/><circle cx="58" cy="21.5" r="2.6" fill="#334155"/>`, daginik:`<ellipse cx="50" cy="18.5" rx="8.5" ry="6.5" fill="${sr}"/><ellipse cx="45" cy="15.5" rx="4" ry="3" fill="${sr}"/><ellipse cx="55.5" cy="15" rx="3.6" ry="3" fill="${sr}"/>`,
    puf:`<circle cx="50" cy="31" r="21" fill="${sr}"/>`, etopuz:`<circle cx="50" cy="17" r="5" fill="${sr}"/>`, uzun:`<path d="M34 38c0-13 7-21 16-21s16 8 16 21v24c-5 3-27 3-32 0z" fill="${sr}"/>`, omuz:`<path d="M34 38c0-13 7-21 16-21s16 8 16 21v15c-5 3-27 3-32 0z" fill="${sr}"/>`,
    kuyruk:`<path d="M63 33c7 2 9 10 7 20-1 4-4 5-5 3 1-7 0-14-4-18z" fill="${sr}"/>`, topuz:`<ellipse cx="50" cy="20" rx="7" ry="5.5" fill="${sr}"/>`,
    orgu:`<g fill="${sr}"><path d="M62 36c4 4 5 9 4 14"/>${[46,52,58,64].map((y,i)=>`<ellipse cx="${65-i*.4}" cy="${y}" rx="3.6" ry="3.4"/>`).join("")}</g>`,
    kivircik:[36,43,50,57,64].map((x,i)=>`<circle cx="${x}" cy="${i%2?27:30}" r="7" fill="${sr}"/>`).join("") + (av.cins==="k" ? [38,45,52,59].flatMap((y,i)=>[`<circle cx="${32+(i%2)}" cy="${y}" r="5.5" fill="${sr}"/>`,`<circle cx="${68-(i%2)}" cy="${y}" r="5.5" fill="${sr}"/>`]).join("") : "")}[sac] || "";
  const on = bas ? "" : {ortadan:`<path d="M35 39c-1-13 7-20 15-20s16 7 15 20c-2-6-6-9-11-10-1 1-3 2-4 2s-3-1-4-2c-5 1-9 4-11 10z" fill="${sr}"/>`,
    kirpi:`<path d="M35 38c-1-12 6-17 15-17s16 5 15 17c-2-6-7-9-15-9s-13 3-15 9z" fill="${sr}"/><path d="M37 27l1-6 3 3 2-6 3 4 4-6 3 5 3-4 2 6 3-2 1 6c-4-3-9-4-14-4s-8 1-11 4z" fill="${sr}"/>`,
    arkaya:`<path d="M35 37c0-12 7-18 15-18s15 6 15 18c-3-5-8-7-15-7s-12 2-15 7z" fill="${sr}"/><path d="M42 22q8-2 14 1M40 25q10-2 18 1" stroke="rgba(255,255,255,.18)" stroke-width=".9" fill="none"/>`,
    kakulE:`<path d="M35 37c0-12 7-18 15-18s15 6 15 18z" fill="${sr}"/><path d="M36 30c4-3 9-4 14-4 6 0 11 2 14 5-2 2-6 3-9 2-3 2-8 3-12 1-3 1-5-1-7-4z" fill="${sr}"/>`,
    etopuz:`<path d="M35 37c0-12 7-18 15-18s15 6 15 18c-3-5-8-7-15-7s-12 2-15 7z" fill="${sr}"/>`,
    bukle:`${[40,45,50,55,60].map((x,i)=>`<circle cx="${x}" cy="${i%2?22.5:25}" r="5" fill="${sr}"/>`).join("")}<path d="M35.5 36c0 3 .4 6 1.4 8M64.5 36c0 3-.4 6-1.4 8" stroke="${sr}" stroke-width="2" opacity=".35"/>`,
    undercut:`<path d="M37 31c1-8 7-13 14-13 9 0 15 6 14 15-3-4-7-6-12-6-6 0-11 2-16 4z" fill="${sr}"/><path d="M35.6 36c0 3 .4 6 1.4 8M64.4 36c0 3-.4 6-1.4 8" stroke="${sr}" stroke-width="2.2" opacity=".35"/>`,
    bob:`<path d="M35 40c0-13 7-20 15-20s15 7 15 20c-3-7-6-10-10-10-3 2-9 2-12 0-3 2-6 5-8 10z" fill="${sr}"/>`,
    kakul:`<path d="M35 37c0-11 7-18 15-18s15 7 15 18z" fill="${sr}"/><path d="M36 30.5h28v2.8c-4 1.4-9 2-14 2s-10-.6-14-2z" fill="${sr}"/>`,
    ikiorgu:`<path d="M35 38c0-12 7-19 15-19s15 7 15 19c-3-7-8-9-15-9s-12 2-15 9z" fill="${sr}"/><path d="M50 19.5v9" stroke="rgba(0,0,0,.15)" stroke-width="1"/>`,
    yuksek:`<path d="M35 37c0-12 7-18 15-18s15 6 15 18c-3-5-8-7-15-7s-12 2-15 7z" fill="${sr}"/>`,
    daginik:`<path d="M35 38c0-12 7-19 15-19s15 7 15 19c-3-6-8-8-15-8s-12 2-15 8z" fill="${sr}"/><path d="M36 38q-2 5 0 9M64 38q2 5 0 9" stroke="${sr}" stroke-width="1.3" fill="none"/>`,
    pixie:`<path d="M35 39c-1-13 7-20 16-20s15 7 14 20c-2-6-5-9-9-10-6 3-14 4-21 10z" fill="${sr}"/>`,
    puf:`<path d="M34 38c0-13 7-20 16-20s16 7 16 20c-4-6-10-9-16-9s-12 3-16 9z" fill="${sr}"/>`,
    yandan:`<path d="M35 39c0-13 7-20 15-20s15 7 15 20c-2-5-5-8-8-9-8 0-16 3-22 9z" fill="${sr}"/>`,
    uzundalga:`<path d="M35 39c0-13 7-20 15-20s15 7 15 20c-3-6-6-9-10-9-2 1.5-8 1.5-10 0-4 0-7 3-10 9z" fill="${sr}"/>`,
    yarimtop:`<path d="M35 38c0-12 7-19 15-19s15 7 15 19c-3-7-8-9-15-9s-12 2-15 9z" fill="${sr}"/><path d="M39 27q11-4 22 0" stroke="rgba(0,0,0,.14)" stroke-width="1" fill="none"/>`,
    kisa:`<path d="M35 38c-1-13 7-19 15-19s16 6 15 19c-2-6-7-9-15-9s-13 3-15 9z" fill="${sr}"/>`,
    yan:`<path d="M35 39c-1-13 7-20 16-20s15 7 14 20c-1-5-3-8-6-9-8 1-15-1-19-4-3 3-4 7-5 13z" fill="${sr}"/><path d="M45 21.5c-1 2-1.5 4-1 6" stroke="${golge}" stroke-width="1"/>`,
    fade:`<path d="M36 37c-1-11 6-17 14-17s15 6 14 17c-3-5-8-7-14-7s-11 2-14 7z" fill="${sr}"/><path d="M35.5 36c0 4 .5 7 1.5 9M64.5 36c0 4-.5 7-1.5 9" stroke="${sr}" stroke-width="2.2" opacity=".35"/>`,
    dalga:`<path d="M35 40c-2-14 6-21 15-21s17 7 15 21c-1-5-4-8-8-8-2 2-5 2-7 0-2 2-5 2-7 0-4 0-7 3-8 8z" fill="${sr}"/>`,
    uzun:`<path d="M35 39c0-13 7-20 15-20s15 7 15 20c-4-8-9-10-15-10s-11 2-15 10z" fill="${sr}"/>`,
    omuz:`<path d="M35 39c0-13 7-20 15-20s15 7 15 20c-2-6-6-9-11-10-4 2-12 3-19 10z" fill="${sr}"/>`,
    kuyruk:`<path d="M35 38c0-12 7-19 15-19s15 7 15 19c-3-7-8-9-15-9s-12 2-15 9z" fill="${sr}"/>`,
    topuz:`<path d="M35 38c0-12 7-19 15-19s15 7 15 19c-3-7-8-9-15-9s-12 2-15 9z" fill="${sr}"/>`,
    orgu:`<path d="M35 38c0-12 7-19 15-19s15 7 15 19c-3-7-8-9-15-9s-12 2-15 9z" fill="${sr}"/>`,
    kivircik:[38,44,50,56,62].map((x,i)=>`<circle cx="${x}" cy="${i%2?24:26}" r="6" fill="${sr}"/>`).join(""),
    bere:`<path d="M34 36c0-12 7-18 16-18s16 6 16 18z" fill="#3F3F46"/><rect x="33" y="32" width="34" height="6.5" rx="3" fill="#27272A"/>`,
    kel:`<path d="M36 35c2-9 7-13 14-13s12 4 14 13c-4-5-9-7-14-7s-10 2-14 7z" fill="${sr}" opacity=".3"/>`}[sac] || "";
  /* Başörtüsü: yüzü çerçeveler, omuzlara iner */
  const basArka = bas ? `<path d="M32 42c0-16 8-25 18-25s18 9 18 25v14c0 6-3 10-6 13H38c-3-3-6-7-6-13z" fill="${br}"/>` : "";
  const basOn = bas ? `<path fill-rule="evenodd" fill="${br}" d="M32 42c0-16 8-25 18-25s18 9 18 25v14c0 6-3 10-6 13H38c-3-3-6-7-6-13zM50 26c-7.2 0-12.2 6.4-12.2 14.6 0 8.6 5.2 14.9 12.2 14.9s12.2-6.3 12.2-14.9C62.2 32.4 57.2 26 50 26z"/>
    <path d="M50 26c-7.2 0-12.2 6.4-12.2 14.6" stroke="${golge}" stroke-width="1.4" fill="none"/>
    <path d="M26 82c4-10 12-15 24-15s20 5 24 15c-7 4-16 6-24 6s-17-2-24-6z" fill="${br}"/>${sac==="sal" ? `<path d="M56 67c6 4 9 11 9 20" stroke="${golge}" stroke-width="2" fill="none"/><path d="M38 62c-4 6-5 13-4 22" stroke="${golge}" stroke-width="1.5" fill="none"/>` : `<path d="M44 67q6 4 12 0" stroke="${golge}" stroke-width="1.6" fill="none"/>`}` : "";
  /* Kıyafet */
  const kadin = av.cins==="k", govde = kadin ? `<path d="M19 100c0-19 11-32 31-32s31 13 31 32z" fill="${gr}"/><path d="M33 77c3 6 3 14 2 23M67 77c-3 6-3 14-2 23" stroke="rgba(0,0,0,.18)" stroke-width="1.2" fill="none"/>` : `<path d="M14 100c0-21 12-34 36-34s36 13 36 34z" fill="${gr}"/><path d="M30 76c4 6 4 14 3 24M70 76c-4 6-4 14-3 24" stroke="rgba(0,0,0,.18)" stroke-width="1.2" fill="none"/>`;
  const giysi = {tisort:`<path d="M42 67q8 6 16 0" stroke="${acik}" stroke-width="2" fill="none"/>`,
    kapus:`<path d="M33 70c4-6 10-8 17-8s13 2 17 8c-5 5-11 7-17 7s-12-2-17-7z" fill="${gr}" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/><path d="M46 76v10M54 76v10" stroke="${acik}" stroke-width="1.5" stroke-linecap="round"/><circle cx="46" cy="86.5" r="1.2" fill="${acik}"/><circle cx="54" cy="86.5" r="1.2" fill="${acik}"/>`,
    gomlek:`<path d="M41 66l9 9 9-9 3 6-8 6-4-3-4 3-8-6z" fill="#F8FAFC"/><path d="M50 75v25" stroke="rgba(0,0,0,.2)" stroke-width="1"/><circle cx="50" cy="82" r=".9" fill="rgba(0,0,0,.35)"/><circle cx="50" cy="90" r=".9" fill="rgba(0,0,0,.35)"/>`,
    kazak:`<path d="M41 66.5q9 6 18 0" stroke="rgba(0,0,0,.25)" stroke-width="3.2" fill="none"/>${[22,30,70,78].map(x=>`<path d="M${x} 90v10" stroke="rgba(0,0,0,.12)" stroke-width="1.2"/>`).join("")}`,
    forma:`<path d="M40 66l10 12 10-12 2 3-12 31-12-31z" fill="#F1F5F9"/><path d="M48.2 74h3.6l-.6 3 1.6 12-3 3-3-3 1.6-12z" fill="#7F1D1D"/><path d="M38 67l12 33M62 67l-12 33" stroke="rgba(0,0,0,.28)" stroke-width="1.3"/>`}[av.giy] || "";
  /* Yüz */
  const kasR = bas ? "#3B2618" : sr, ruh = av.ruh || "odakli";
  const kasD = {duz:["M40.5 36.5l5.5-.4","M54 36.1l5.5.4",1.6], kalin:["M40.3 36.6l5.9-.7","M53.8 35.9l5.9.7",2.4], kavis:["M40.5 37q2.8-2 5.6-.8","M53.9 36.2q2.8-1.2 5.6.8",1.5]}[av.kas] || ["M40.5 36.5l5.5-.4","M54 36.1l5.5.4",1.6];
  const kasT = uyanik ? ({kararli:["rotate(10 43 36.5)","rotate(-10 57 36.5)"], heyecanli:["translate(0 -1.6)","translate(0 -1.6)"], yorgun:["rotate(-8 43 36.5) translate(0 .6)","rotate(8 57 36.5) translate(0 .6)"], mutlu:["translate(0 -.6)","translate(0 -.6)"]}[ruh] || ["",""]) : ["",""];
  const kas = `<g stroke="${kasR}" stroke-width="${kasD[2]}" fill="none" stroke-linecap="round" opacity=".88"><path d="${kasD[0]}" transform="${kasT[0]}"/><path d="${kasD[1]}" transform="${kasT[1]}"/></g>`;
  const gozT = {normal:[1.7,1.9], badem:[2,1.4], iri:[2.1,2.3]}[av.goz] || [1.7,1.9];
  const goz = !uyanik ? `<path d="M41.5 41.5h4M54.5 41.5h4" stroke="#1F2937" stroke-width="1.5" stroke-linecap="round"/>`
    : ruh==="mutlu" ? `<path d="M41.4 41.6q2.1-2.2 4.2 0M54.4 41.6q2.1-2.2 4.2 0" stroke="#1F2937" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    : `<ellipse cx="43.5" cy="41" rx="${gozT[0]}" ry="${gozT[1]}" fill="#1F2937"/><ellipse cx="56.5" cy="41" rx="${gozT[0]}" ry="${gozT[1]}" fill="#1F2937"/>${ruh==="yorgun"?`<path d="M41 40.6h5M54 40.6h5" stroke="${ten}" stroke-width="2.2"/><path d="M41.2 40.4h4.6M54.2 40.4h4.6" stroke="#1F2937" stroke-width=".9"/><path d="M41.8 44q1.7.9 3.4 0M54.8 44q1.7.9 3.4 0" stroke="rgba(90,60,80,.35)" stroke-width=".9" fill="none"/>`:""}${av.goz==="badem"?`<path d="M41 39.6q2.5-1 5 0M54 39.6q2.5-1 5 0" stroke="#1F2937" stroke-width=".9" fill="none"/>`:""}${kadin?`<path d="M41.2 39.8l-1.2-1M58.8 39.8l1.2-1" stroke="#1F2937" stroke-width="1" stroke-linecap="round"/>`:""}`;
  const detay = {cil:[[39.5,46.2],[41.3,47.4],[42.6,45.8],[57.4,45.8],[58.7,47.4],[60.5,46.2]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".55" fill="#9A5B3A" opacity=".55"/>`).join(""), ben:`<circle cx="58.8" cy="48.6" r=".9" fill="#4A2A1C" opacity=".8"/>`}[av.detay] || "";
  const burun = `<path d="M50 43v4.2l-1.5.6" stroke="${golge}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  const sakal = {hafif:`<path d="M37 47c1 6 6 10 13 10s12-4 13-10c-2 3-5 4-7 4-2-1-4-1.5-6-1.5s-4 .5-6 1.5c-2 0-5-1-7-4z" fill="${sr}" opacity=".22"/>`,
    biyik:`<path d="M45 48.6q5-2 10 0q-1.6 1.6-5 1.2-3.4.4-5-1.2z" fill="${sr}"/>`,
    keci:`<path d="M45 48.6q5-2 10 0q-1.6 1.6-5 1.2-3.4.4-5-1.2z" fill="${sr}"/><path d="M46.5 53q3.5 1.2 7 0l-1 4.5q-2.5 1.2-5 0z" fill="${sr}"/>`,
    sakal:`<path d="M36 44c0 9 6 14 14 14s14-5 14-14c-2 4-5 6-8 6-2-1-4-1.6-6-1.6s-4 .6-6 1.6c-3 0-6-2-8-6z" fill="${sr}"/><path d="M45 48.6q5-2 10 0q-1.6 1.6-5 1.2-3.4.4-5-1.2z" fill="${sr}"/><path d="M46.5 51.5q3.5 1 7 0" stroke="${ten}" stroke-width="1.3" fill="none"/>`}[bas || kadin ? "yok" : av.sakal] || "";
  const agiz = av.sakal==="sakal" && !bas && !kadin ? "" : !uyanik ? `<path d="M47.5 51h5" stroke="#6B3A2E" stroke-width="1.3" stroke-linecap="round"/>`
    : ({mutlu:`<path d="M45.6 49.8q4.4 3.6 8.8 0" stroke="#6B3A2E" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
        heyecanli:`<path d="M46 49.6h8q-.4 4.6-4 4.6t-4-4.6z" fill="#5B2A22"/><path d="M47 49.8h6" stroke="#fff" stroke-width="1"/>`,
        kararli:`<path d="M46.6 51h6.8" stroke="#6B3A2E" stroke-width="1.6" stroke-linecap="round"/>`,
        yorgun:`<path d="M47 51.4q3-.8 6 0" stroke="#6B3A2E" stroke-width="1.3" fill="none" stroke-linecap="round"/>`}[ruh] || `<path d="M46.5 50.5q3.5 1.2 7 0" stroke="#6B3A2E" stroke-width="1.4" fill="none" stroke-linecap="round"/>`);
  const aks = {gozluk:`<g fill="none" stroke="#1F2937" stroke-width="1.4"><rect x="38.6" y="37.6" width="9.6" height="7" rx="2"/><rect x="51.8" y="37.6" width="9.6" height="7" rx="2"/><path d="M48.2 40.5h3.6M38.6 40l-3-.8M61.4 40l3-.8"/></g>`,
    yuvarlak:`<g fill="none" stroke="#7C5A2E" stroke-width="1.3"><circle cx="43.5" cy="41" r="4.6"/><circle cx="56.5" cy="41" r="4.6"/><path d="M48.1 40.6q1.9-1.2 3.8 0M38.9 40.5l-3.2-.8M61.1 40.5l3.2-.8"/></g>`,
    kulaklik:`<path d="M33.5 41c0-15 7-23 16.5-23S66.5 26 66.5 41" fill="none" stroke="#27272A" stroke-width="3" stroke-linecap="round"/><rect x="30.5" y="37" width="6.5" height="11" rx="3" fill="#3F3F46"/><rect x="63" y="37" width="6.5" height="11" rx="3" fill="#3F3F46"/>`,
    saat:""}[av.aks] || "";
  const sacAks = bas || av.cins!=="k" ? "" : ({toka:`<rect x="55.5" y="25" width="10" height="2.8" rx="1.4" fill="#C9A227" transform="rotate(-28 60.5 26.4)"/><rect x="56.5" y="25.6" width="8" height="1" rx=".5" fill="#F3E3A0" transform="rotate(-28 60.5 26.4)"/>`,
    bant:`<path d="M35.6 32.5c2.2-8 8-12.6 14.4-12.6s12.2 4.6 14.4 12.6" stroke="#7F1D1D" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
    kurdele:`<g transform="translate(62 24)"><path d="M0 0l-5-3.5v7zM0 0l5-3.5v7z" fill="#1F2937"/><circle r="1.6" fill="#374151"/></g>`}[av.sacAks] || "");
  const kulak = bas ? "" : `<ellipse cx="35.2" cy="42" rx="2.6" ry="3.8" fill="${ten}"/><ellipse cx="64.8" cy="42" rx="2.6" ry="3.8" fill="${ten}"/>`;
  const boyun = `<path d="M44.5 53h11v14l-5.5 3-5.5-3z" fill="${ten}"/><path d="M44.5 55q5.5 4 11 0v3q-5.5 3-11 0z" fill="${golge}"/>`;
  const yuz = `${kulak}<path d="M35 40c0-11 6.5-19 15-19s15 8 15 19c0 9-6 17-15 17s-15-8-15-17z" fill="${ten}"/>${detay}${sakal}${on}${basOn}${sacAks}${kas}`;
  if(kat){ /* sınıf salonu, çalışırken: baş, gözler ve gözlük ayrı katman; ekran kartı kaydırır (akıcı, yeniden çizim yok) */
    /* katmanlar parçanın kendi kutusu kadar (küçük katman = az yük): gövde+arka saç sabit, baş kutusu, onun içinde göz kutusu */
    const TUM = [0,0,100,100], HB = [26,4,48,58], GB = [36,33,28,15];
    const kut = (b, q) => `left:${(b[0]-q[0])/q[2]*100}%;top:${(b[1]-q[1])/q[3]*100}%;width:${b[2]/q[2]*100}%;height:${b[3]/q[3]*100}%`;
    const K = (v, b, c = "") => `<svg class="kk ${c}" viewBox="${b.join(" ")}" style="left:0;top:0;width:100%;height:100%" aria-hidden="true">${v}</svg>`;
    return `<div class="kar kkat" aria-hidden="true">${K(arka + basArka + govde + giysi + boyun, TUM)}<div class="kk kbasA" style="${kut(HB, TUM)}">${K(yuz + burun + agiz, HB)}<div class="kk kgozS" style="${kut(GB, HB)}">${K(goz, GB, "kgozA")}</div>${aks ? K(aks, HB) : ""}</div></div>`; }
  return `<svg class="kar" viewBox="0 0 100 100" aria-hidden="true">${arka}${basArka}${govde}${giysi}
    ${boyun}
    ${yuz}${goz}${burun}${agiz}${aks}</svg>`; }
/* Kişisel masa: cihaz, ders kitabı ve çalışarak açılan eşyalar */
const DERS_RENK = {mat:"#2563EB", geo:"#0EA5E9", fiz:"#7C3AED", kim:"#16A34A", bio:"#22C55E", tr:"#DC2626", ede:"#DB2777", tar:"#B45309", cog:"#0D9488", fel:"#9333EA", den:"#F59E0B"};
const LIG_MASA = {bronz:["#7A4E2D","#C98A55","#5A3820","#47301B","#B87333"], gumus:["#A9B0BA","#E5E9EE","#8D95A1","#7C8490","#D1D5DB"], altin:["#3E2718","#5B3A24","#2F1D12","#24160D","#D4A017"], elmas:["#7DD3FC","#E0F2FE","#38BDF8","#0EA5E9","#F0F9FF"]};
function masaSVG(x, kat=false){ const on = x.canli, kr = DERS_RENK[x.ders] || "#64748B", c = x.cihaz || "tel", m = masaSecim(x.av), lk = x.lig && x.lig.k, R = LIG_MASA[lk] || AVK.masaR[0];
  const izin = k => !MASA_KILIT[k] || x.onizleme || MASA_KILIT[k].ok(x);
  const cihaz = !on ? "" : c==="pc" ? `<path d="M30 63h40l-3 17H33z" fill="#CBD5E1"/><path d="M30 63h40l-3 17H33z" fill="none" stroke="#94A3B8" stroke-width="1"/><circle class="mekran" cx="50" cy="71" r="2.2" fill="#fff" opacity=".9"/><rect x="26" y="80" width="48" height="3" rx="1.5" fill="#94A3B8"/>`
    : c==="tab" ? `<rect x="58" y="66" width="18" height="15" rx="2" fill="#334155" transform="rotate(-8 67 74)"/><rect class="mekran" x="60" y="68" width="14" height="10" rx="1" fill="#60A5FA" opacity=".8" transform="rotate(-8 67 74)"/>`
    : `<rect x="64" y="70" width="9" height="13" rx="2" fill="#1F2937"/><rect class="mekran" x="65.3" y="71.5" width="6.4" height="9" rx="1" fill="#60A5FA" opacity=".85"/>`;
  const kx = c==="pc" ? 16 : 32;
  const avx = {...AV_TEMEL, ...(x.av || avOf(x.uid) || {})}, tn = AVK.ten[avx.ten] || AVK.ten[1], kl = AVK.gom[avx.gom] || AVK.gom[0];
  const el = (hx, hy, sx, sy) => `<path d="M${sx} ${sy}L${hx} ${hy}" stroke="${kl}" stroke-width="5.2" stroke-linecap="round"/><path d="M${sx} ${sy}L${hx} ${hy}" stroke="rgba(0,0,0,.12)" stroke-width="5.2" stroke-linecap="round" stroke-dasharray="0 ${Math.hypot(hx-sx,hy-sy)-2.5} 3 99"/><ellipse cx="${hx}" cy="${hy}" rx="3" ry="2.3" fill="${tn}"/>`;
  const ellerP = !on ? [] : c==="pc" ? [["mtus1", el(28,80.6,37,74)], ["mtus2", el(72,80.6,63,74)]]
    : [["msol", el(kx+6,79.6,39,74)], ["mkalem", `<path d="M${kx+17} 79.2l6.5-9" stroke="#F59E0B" stroke-width="1.7" stroke-linecap="round"/><path d="M${kx+17} 79.2l1.2-1.7" stroke="#334155" stroke-width="1.7" stroke-linecap="round"/><path d="M${kx+22.6} 71.4l.9-1.2" stroke="#F472B6" stroke-width="1.7" stroke-linecap="round"/>${el(kx+19.6,76.6,62,73)}`]];
  const eller = kat ? "" : ellerP.map(([k, v]) => `<g class="mel ${k}">${v}</g>`).join("");
  const sayfa = on ? `<path d="M${kx+12} 77l12 3v3l-12-3z" fill="#F8FAFC" stroke="#E2E8F0" stroke-width=".3"/>` : "";
  const kitap = on ? `<path d="M${kx} 80l12-3 12 3v3l-12-3-12 3z" fill="#fff"/><path d="M${kx} 80l12-3v3l-12 3z" fill="${kr}" opacity=".25"/>${kat ? "" : sayfa}<path d="M${kx+12} 77v3" stroke="${kr}" stroke-width="1.2"/>`
    : `<rect x="38" y="76" width="24" height="5" rx="1.5" fill="#64748B"/><rect x="40" y="73" width="20" height="4" rx="1.5" fill="#475569"/>`;
  const sol = !izin(m.sol) ? "" : ({lamba:`${on?`<path class="mlamba" d="M9 63l-6 19h21z" fill="#FDE68A" opacity=".2"/>`:""}<path d="M4 82h9M8.5 82v-12l5-6" stroke="#334155" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M10 60l8 3.5-2.6 4.6-8-3.5z" fill="#334155"/><circle cx="11.5" cy="66" r="1.5" fill="${on?"#FDE68A":"#64748B"}"/>`,
    kalemlik:`<path d="M6.5 70l-1-4M9 70v-5M11.5 70l1.2-4" stroke-width="1.4" stroke-linecap="round" stroke="#F59E0B"/><path d="M9 70v-5" stroke="#2563EB" stroke-width="1.4"/><rect x="4.5" y="70" width="9" height="12" rx="1.5" fill="#475569"/><rect x="4.5" y="72" width="9" height="1.4" fill="#64748B"/>`,
    kitaplar:`<rect x="2.5" y="77.5" width="15" height="4.5" rx="1" fill="#7F1D1D"/><rect x="3.5" y="73.5" width="13" height="4" rx="1" fill="#1E3A5F"/><rect x="3" y="70" width="14" height="3.5" rx="1" fill="#4D7C0F"/><path d="M4.5 79.5h11M5.5 75.5h9" stroke="rgba(255,255,255,.35)" stroke-width=".7"/>`}[m.sol] || "");
  const sag = !izin(m.sag) ? "" : ({bitki:`<path d="M84 82h10l-1.5-7h-7z" fill="#9A3412"/><path d="M89 75c-1-5-5-7-8-7 1 4 4 6 8 7zM89 75c1-6 5-9 9-9-1 5-4 8-9 9zM89 75c0-5 1-9 0-12-3 3-2 8 0 12z" fill="#4D7C0F"/>`,
    kupa:`<path d="M85 74h8v-1l1-3h-10l1 3z" fill="#D4A017"/><path d="M87.5 74v4h3v-4M86 82h6v-3h-6z" fill="#B8860B"/>`,
    kahve:`<rect x="84" y="74" width="8" height="8" rx="1.5" fill="#F5F5F4"/><path d="M92 76q3 0 3 2.2T92 80.4" stroke="#F5F5F4" stroke-width="1.4" fill="none"/><rect x="84" y="74" width="8" height="1.6" fill="#6B3A2E"/>${on?`<path d="M86.5 72q-1-1.5 0-3t0-3M89.5 72q-1-1.5 0-3t0-3" stroke="#CBD5E1" stroke-width=".8" fill="none" opacity=".8"/>`:""}`,
    su:`<rect x="86" y="69" width="6" height="13" rx="2" fill="#93C5FD" opacity=".85"/><rect x="86.8" y="66.5" width="4.4" height="3" rx="1" fill="#1D4ED8"/><rect x="86" y="74" width="6" height="3" fill="#fff" opacity=".5"/>`,
    saat:`<path d="M85.5 82l1.5-2.5M92.5 82l-1.5-2.5" stroke="#334155" stroke-width="1.3"/><circle cx="89" cy="75.5" r="5" fill="#F8FAFC" stroke="#334155" stroke-width="1.3"/><path d="M89 75.5v-3M89 75.5l2 1.2" stroke="#1F2937" stroke-width="1" stroke-linecap="round"/><circle cx="86" cy="70.6" r="1.3" fill="#334155"/><circle cx="92" cy="70.6" r="1.3" fill="#334155"/>`}[m.sag] || "");
  const onYuz = ({postit:`<g transform="rotate(-6 76 98)"><rect x="70" y="92" width="12" height="12" fill="#FDE047"/><path d="M72 96h8M72 99h6" stroke="#A16207" stroke-width=".8"/></g>`,
    yks:`<rect x="11" y="94" width="25" height="9" rx="2" fill="#16A34A"/><text x="23.5" y="100.4" text-anchor="middle" font-size="5" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">YKS 2027</text>`,
    yildiz:`<path d="M50 93l2.3 4.6 5 .7-3.6 3.5.9 5-4.6-2.4-4.6 2.4.9-5-3.6-3.5 5-.7z" fill="#FBBF24" stroke="#B45309" stroke-width=".6"/>`}[m.on] || "");
  const kenar = lk ? `<rect x="2" y="87.6" width="96" height="1.4" fill="${R[4]}"/><rect x="6" y="108.2" width="88" height="1.8" fill="${R[4]}"/>` : "";
  const plaka = lk ? `<rect x="40" y="95" width="20" height="8" rx="1.6" fill="${R[4]}" stroke="rgba(0,0,0,.25)" stroke-width=".5"/><text x="50" y="100.6" text-anchor="middle" font-size="4.6" font-weight="800" fill="${lk==="elmas"?"#0369A1":"#1F2937"}" font-family="system-ui,sans-serif">${x.lig.ad.toLocaleUpperCase("tr")}</text>` : "";
  const cam = lk==="elmas" ? `<rect x="6" y="89" width="88" height="21" fill="url(#elmasDoku)" opacity=".55"/><path d="M14 92l6 14M30 91l4 10M68 92l7 15M84 90l3 9" stroke="#fff" stroke-width=".8" opacity=".55"/>` : "";
  const taban = `<svg class="masaS" viewBox="0 60 100 50" aria-hidden="true">${lk==="elmas"?`<defs><linearGradient id="elmasDoku" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#7DD3FC" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>`:""}<rect x="2" y="82" width="96" height="7" rx="3" fill="${R[0]}"/><rect x="2" y="82" width="96" height="2" rx="1" fill="${R[1]}"/><rect x="6" y="89" width="88" height="21" fill="${R[2]}"/><rect x="6" y="89" width="88" height="3" fill="${R[3]}"/>${cam}${kenar}${plaka}${onYuz}${sol}${sag}${kitap}${c==="pc"?eller:""}${cihaz}${c==="pc"?"":eller}</svg>`;
  if(!kat || !on) return taban;
  /* Katmanlı (sınıf salonu, çalışırken): hareket eden parçalar ayrı katman; telefon onları ekran kartıyla kaydırır, yeniden çizmez */
  const KUT = {mtus1:[24,72,16,11], mtus2:[60,72,16,11], msol:[kx+2,70,43-(kx+2),13], mkalem:[kx+13,68,66-(kx+13),14], msayfa:[kx+12,76,12,8], mcihaz:[0,60,100,50]};
  const K = (k, v) => { const b = KUT[k]; return `<svg class="mk ${k}" viewBox="${b.join(" ")}" style="left:${b[0]}%;top:${(b[1]-60)*2}%;width:${b[2]}%;height:${b[3]*2}%" aria-hidden="true">${v}</svg>`; }, pcm = c==="pc";
  return `<div class="masaS mkat">${taban.replace('class="masaS"', 'class="mtaban"')}${pcm ? ellerP.map(([k, v]) => K(k, v)).join("") + K("mcihaz", cihaz) : ""}${K("msayfa", sayfa)}${pcm ? "" : ellerP.map(([k, v]) => K(k, v)).join("")}</div>`; } /* bilgisayarda kollar ekranın arkasından geçer, eller kenarda klavyede */
/* Lig arka planı (karakterin arkasında): Gümüş sertifika, Altın kitaplık, Elmas kitaplık + ışıltı */
function ligArka(x){ const lk = x.lig && x.lig.k; if(!lk || lk==="bronz") return "";
  const raf = (x0) => `<rect x="${x0}" y="4" width="22" height="58" rx="1.5" fill="#5B3A24"/>${[16,34,52].map(y=>`<rect x="${x0}" y="${y}" width="22" height="2.4" fill="#3E2718"/>`).join("")}${[4,22,40].map((y,r)=>[0,1,2,3,4].map(i=>`<rect x="${x0+1.5+i*4}" y="${y+3+(i%2)}" width="3.2" height="${12-(i%2)}" fill="${["#7F1D1D","#1E3A5F","#4D7C0F","#B45309","#6B4E71"][(i+r)%5]}"/>`).join("")).join("")}`;
  const ser = `<rect x="5" y="8" width="20" height="15" rx="1" fill="#F8FAFC" stroke="#9CA3AF" stroke-width="1.6"/><path d="M9 13h12M9 16h9" stroke="#9CA3AF" stroke-width="1"/><circle cx="20" cy="19.5" r="2" fill="#D1D5DB"/>`;
  const isil = lk==="elmas" ? [[12,10],[86,14],[20,60],[90,52],[50,4]].map(([a,b],i)=>`<path class="sp sp${i}" d="M${a} ${b-3}l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="#E0F2FE"/>`).join("") : "";
  return `<svg class="ligA" viewBox="0 0 100 92" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${lk==="gumus" ? ser : raf(1)+raf(77)}${isil}</svg>`; }
function grAvatar(ad, key, canli, cls="", av){ return `<span class="gav ${canli?"on":""} ${cls}" style="--gc:${avRenk(key||ad)}" title="${esc(ad||"")}">${karakterSVG(av || avOf(key), true)}</span>`; }
function timerDers(s){ const t = s && s.timer; if(!t) return ""; if(t.ders) return t.ders; if(t.task){ const it = dayTasks(s, t.task.date).find(x=>x.id===t.task.id); if(it) return /paragraf/i.test(taskText(it)) ? "tr" : dersKodu(taskText(it)); } return ""; }
/* Canlı mı? 4 saati geçen açık sayaç "çalışmıyor" sayılır (telefon kapalı kalsa bile) */
const canliMi = basla => typeof basla==="number" && isFinite(basla) && (simdiG()-basla) < kronTavan()*60000 && (basla-simdiG()) < 864e5; /* bozuk ya da çok ileri tarihli sayaç "çalışıyor" sayılmaz */
const gecenSn = basla => Math.max(0, Math.min(kronTavan()*60, (simdiG()-basla)/1000));
/* Bir üyenin özeti: hem öğrenci kaydından (koç) hem canli belgesinden (öğrenci) aynı biçimde */
const gEkle = (d, n) => iso(new Date(new Date(d+"T12:00:00").getTime()+n*864e5));
/* Seviye: son 7 günün toplamına göre (günde ort. <1 sa → 1 … 4+ sa → 5) */
function uyeOzet(c){ const t = today(), w = monday(t), y7 = gEkle(t,-6), canli = canliMi(c.basla), canliDk = canli ? gecenSn(c.basla)/60 : 0;
  const gece = gunBasi(t); /* gün sınırını (04.00) geçen sayaçta yalnız bugüne düşen kısım */
  const bugun = (c.gun===t ? (c.bugunDk||0) : 0) + (canli ? Math.min(canliDk, Math.max(0, (simdiG() - Math.max(c.basla, gece))/60000)) : 0);
  const tum = {}, ondort = {}; Object.entries(c.gunler||{}).forEach(([d,v])=>{ if(d<t){ ondort[d] = v; if(d>=y7) tum[d] = v; } }); tum[t] = c.gun===t ? (c.bugunDk||0) : 0; ondort[t] = bugun;
  const gunler = {}; Object.entries(tum).forEach(([d,v])=>{ if(d>=w) gunler[d] = v; });
  const hafta = Object.values(gunler).reduce((a,b)=>a+b,0) + canliDk, yedi = Object.values(tum).reduce((a,b)=>a+b,0) + canliDk;
  const lg = ligOf(ondort), seriGun = seriSay(ondort, 1);
  return {...c, canli, bugun, hafta, gunler, yedi, lig:lg.lig, sonraki:lg.sonraki, sonrakiSeri:lg.seri, seriGun}; }
function ogrOzet(id, s){ const t = today(), gunler = {}; for(let i=LIG_GUN;i>=0;i--){ const d = gEkle(t,-i); gunler[d] = Math.round(minutes(s,d,false)); }
  return uyeOzet({uid:id, ad:s.name, takma:takmaAd(s), av:s.avatar || avVarsayilan(id), basla:s.timer && s.timer.start || null, ders:timerDers(s), cihaz:s.timer && s.timer.cihaz || "", gun:t, bugunDk:gunler[t]||0, gunler, son: s.timerSon || null}); }
function canliBelge(s){ const t = today(), gunler = {}; for(let i=LIG_GUN;i>=1;i--){ const d = gEkle(t,-i), m = Math.round(minutes(s,d,false)); if(m) gunler[d] = m; }
  return {takma:takmaAd(s) || "", avatar:s.avatar || avVarsayilan(S.me), basla:s.timer && s.timer.start || null, ders:timerDers(s), cihaz:s.timer && s.timer.cihaz || "", gun:t, bugunDk:Math.round(minutes(s,t,false)), gunler, son: s.timerSon || null}; }
/* Öğrenci: kendi kaydı her kaydedildiğinde gruplardaki canlı özetini güncelle (değişmediyse yazma) */
function canliSenk(){ if(A() || !S.me || !GR.list.size) return; const s = st(); if(!s || !takmaAd(s)) return;
  const b = canliBelge(s), imza = JSON.stringify(b)+[...GR.list.keys()].join(","); if(imza===GR.sonImza) return; GR.sonImza = imza;
  GR.list.forEach((g, gid)=>{ setDoc(doc(fdb,GRK(),gid,"canli",S.me), {...b, at:Date.now()}).catch(e=>console.warn("canlı", e)); }); }
/* Kamp öğrencisinin sanal sınıfı kampOdalar'da (40 kişilik odalar, sunucu yerleştirir); koçluk grupları gruplar'da (12 Aralık 2026) */
const GRK = () => KAMP() ? "kampOdalar" : "gruplar";
function grupIzle(){ const q = A() ? collection(fdb,"gruplar") : query(collection(fdb,GRK()), where("uyeler","array-contains",S.me));
  unsubs.push(onSnapshot(q, snap=>{ if(window.ZK_ONZ){ window.ZK_ONZ.grList = new Map(snap.docs.map(d=>[d.id, d.data()])); return; } /* demo önizlemesinde örnek sınıf bozulmasın */
    GR.list = new Map(snap.docs.map(d=>[d.id, d.data()])); GR.yuklu = true; if(A()) setTimeout(otoSinif, 0);
    if(A()) GR.list.forEach((g,gid)=>{ if(GR.kun.has(gid)) return; const u = onSnapshot(doc(fdb,"gruplar",gid,"canli",KOC_UID), d=>{ GR.koc.set(gid, d.exists() ? d.data() : null); render(true); }, ()=>{}); GR.kun.set(gid, u); unsubs.push(u); });
    if(!A()){ GR.un.forEach((u,gid)=>{ if(!GR.list.has(gid)){ try{ u(); }catch(e){} GR.un.delete(gid); GR.canli.delete(gid); } });
      GR.list.forEach((g,gid)=>{ if(GR.oun.has(gid)) return; const t0 = today(), O = {gun:null, hafta:null}; GR.odul.set(gid, O); /* dünün 1.'si ve geçen haftanın ilk 5'i */
        const izle = (k, id) => { const u = onSnapshot(doc(fdb,GRK(),gid,"odul",id), d=>{ O[k] = d.exists() ? d.data() : null; render(true); }, ()=>{}); unsubs.push(u); return u; };
        GR.oun.set(gid, [izle("gun", "gun-"+gEkle(t0,-1)), izle("hafta", "hafta-"+gEkle(monday(t0),-7))]); });
      GR.list.forEach((g,gid)=>{ if(GR.un.has(gid)) return; const u = onSnapshot(collection(fdb,GRK(),gid,"canli"), sn=>{ GR.canli.set(gid, new Map(sn.docs.map(d=>[d.id, d.data()]))); render(true); }, e=>console.warn("canlı grup", e)); GR.un.set(gid, u); unsubs.push(u); });
      canliSenk(); }
    if(!GR.list.has(GR.sec)) GR.sec = [...GR.list.keys()][0] || "";
    render(true); }, e=>console.warn("gruplar", e))); }
/* Premium Sınıf: koçun bütün öğrencileri kendiliğinden bu gruba girer (koçun gruptan çıkardıkları hariç) */
const OTO_GRUP = "premium";
let otoBekle = false;
function otoSinif(){ if(!A() || window.ZK_ONZ || !GR.yuklu || !loaded.students || otoBekle || S.settings.otoSinif===false || !S.setYuklu) return;
  const g = GR.list.get(OTO_GRUP), uy = new Set(g?.uyeler||[]), haric = new Set(g?.haric||[]);
  const eksik = [...S.students.entries()].filter(([id,x])=>!x.silindi && id!==ONZ_ID && !uy.has(id) && !haric.has(id)).map(([id])=>id);
  if(g && !eksik.length) return;
  otoBekle = true; const yeni = {ad: g?.ad || "Premium Sınıf", uyeler:[...uy, ...eksik], at: g?.at || Date.now(), oto:true, haric:[...haric], ...(g && g.zek===false ? {zek:false} : {})};
  setDoc(doc(fdb,"gruplar",OTO_GRUP), yeni).then(()=>{ GR.list.set(OTO_GRUP, yeni); }).catch(e=>console.warn("premium sınıf", e)).finally(()=>{ otoBekle = false; }); }
function grupTemizle(){ GR.list = new Map(); GR.canli = new Map(); GR.un = new Map(); GR.sec = ""; GR.sonImza = ""; GR.odul = new Map(); GR.oun = new Map(); GR.koc = new Map(); GR.kun = new Map(); }
/* Öğrenci tarafında bir grubun üyeleri (sadece hâlâ üye olanlar; kendisi her zaman en güncel haliyle) */
function grUyeler(gid){ const g = GR.list.get(gid); if(!g) return []; const C = GR.canli.get(gid) || new Map(), s = st();
  const L = (g.uyeler||[]).map(u=> u===S.me ? {...ogrOzet(u, s), ben:true} : C.has(u) ? {...uyeOzet({uid:u, ...C.get(u), av:C.get(u).avatar || avVarsayilan(u)})} : null).filter(Boolean).filter(x=>x.ben || x.takma);
  L.forEach((x,i)=>{ x.sira = i*1.6; }); return zekVar(g) ? [...L, ...zekBotlar()] : KAMP() ? [...L, ...zekBotlar(KAMP_ZEK, kampZekGun, "__kzek")] : L; }
/* Zek AI çalışma arkadaşları (Premium Sınıf): cihazda, tarih + kimlikten hesaplanır; veritabanına yazılmaz. Herkes aynı anda aynı şeyi görür. */
const zekVar = g => !!(g && g.oto && g.zek !== false);
function zekBotlar(L0 = ZEK, gunF = zekGun, pfx = "__zek"){ const t = today(), gece = new Date(t+"T00:00:00").getTime(), dkNow = (Date.now() - gece)/60000; /* gün 04.00'te değiştiği için gece 01.00'de dkNow 1500 gibi olabilir */
  return L0.map((z, i)=>{ const [takma, cins, , , cihaz, , av] = z, u = pfx+i, gunler = {};
    for(let j=1;j<=13;j++){ const d = gEkle(t,-j); gunler[d] = gunF(i, d).reduce((a,[b,e])=>a+e-b, 0); }
    const O = gunF(i, t); let bitti = 0, basla = null, ders = "";
    O.forEach(([b,e,ds])=>{ if(e <= dkNow) bitti += e-b; else if(b <= dkNow){ basla = gece + b*60000; ders = ds; } });
    const temel = avVarsayilan(u), sl = SAC_CINS[cins].filter(x=>x!=="bere" && x!=="kel");
    return {...uyeOzet({uid:u, takma, av:{...temel, cins, sac: sl.includes(av.sac) ? av.sac : sl[0], ...av}, basla, ders, cihaz: basla ? cihaz : "", gun:t, bugunDk:Math.round(bitti), gunler}), zek:true, sira:i*1.6+0.8}; }); }
function grSirala(L, sekme){ const k = sekme==="hafta" ? "hafta" : "bugun"; return [...L].sort((a,b)=> sekme==="hafta" ? b.hafta-a.hafta : (b.canli-a.canli) || (b.bugun-a.bugun)); }
const dersEt = k => k ? (DERS_AD[k]||k) : "Serbest çalışma";
function grSatir(x, i, sekme, koc){ const ad = koc ? x.ad : (x.takma || "Sen"), deger = sekme==="hafta" ? x.hafta : x.bugun;
  const alt = x.canli ? `<span class="gcanli"><i></i>${esc(dersEt(x.ders))} · <span class="num" data-gb="${x.basla}">${clock(gecenSn(x.basla))}</span></span>`
    : sekme==="hafta" ? `<span class="faint">Bugün ${x.bugun ? fmtMin(x.bugun) : "başlamadı"}</span>` : `<span class="faint">${x.bugun ? "Şu an ara veriyor" : "Bugün henüz başlamadı"}</span>`;
  const bars = koc ? `<span class="g7">${pDays7().map(d=>{ const v = (x.gunler||{})[d] || 0; return `<i title="${GUNK[dIdx(d)]} ${fmtMin(v)}" style="--h:${Math.min(100, v/300*100)}%" class="${d===today()?"bg":""} ${v?"":"z"}"></i>`; }).join("")}</span>` : "";
  return `<div class="gsat ${x.ben?"ben":""} ${x.canli?"on":""} ${x.bugun>=ALEV_DK?"alev":""}"><span class="gsira num">${i+1}</span>${grAvatar(koc ? x.ad : ad, x.uid, x.canli)}<div class="gtx"><b>${esc(ad)}${x.ben?` <span class="pill ac">sen</span>`:""} ${x.lig?ligRozet(x, true):""}${koc && x.takma && !x.zek?` <span class="faint small">· ${esc(x.takma)}</span>`:""}</b><small>${alt}</small></div>${bars}${x.bugun>=ALEV_DK?`<span class="galev" title="Bugün 7 saati geçti">${ALEV_SVG}</span>`:""}<b class="gdk num" ${x.canli?`data-gt="${x.basla}" data-gb0="${deger - gecenSn(x.basla)/60}"`:""}>${fmtMin(deger)}</b></div>`; }
const pDays7 = () => { const w = monday(today()); return [0,1,2,3,4,5,6].map(i=>iso(new Date(new Date(w+"T12:00:00").getTime()+i*864e5))); };
function grSekme(){ return `<div class="seg"><button data-act="grsekme" data-v="bugun" aria-pressed="${GR.sekme!=="hafta"}">Bugün</button><button data-act="grsekme" data-v="hafta" aria-pressed="${GR.sekme==="hafta"}">Bu hafta</button></div>`; }
/* Öğrenci: Çalışma grubum */
const cihazTur = () => /iPad|Tablet|Android(?!.*Mobile)/i.test(navigator.userAgent) ? "tab" : /Mobi|iPhone|Android/i.test(navigator.userAgent) ? "tel" : "pc";
const CIHAZ_SVG = {tel:'<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>', tab:'<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M11 18h2"/></svg>', pc:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>'};
const MASA = 6;
const ALEV_DK = 420; /* bugün 7 saati geçen alev alır */
const ALEV_SVG = '<svg viewBox="0 0 24 32"><defs><linearGradient id="alv" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FF3D00"/><stop offset=".55" stop-color="#FF9100"/><stop offset="1" stop-color="#FFD54F"/></linearGradient></defs><path class="a1" fill="url(#alv)" d="M12 1c1 5 7 8 7 16a7 7 0 0 1-14 0c0-4 2-6 3-8 0 3 1 4 2 4 0-4 0-8 2-12z"/><path class="a2" fill="#FFE082" d="M12 15c.6 3 3.5 4 3.5 8a3.5 3.5 0 0 1-7 0c0-2 1-3 1.6-4 .2 1.4.8 2 1.3 2-.2-2.2-.2-4.4.6-6z"/></svg>';
/* Çalışma salonu: masalar, her masada 6 sandalye (3 üst, 3 alt). Oturma sırası grup listesindeki sıradır, böylece kimse yer değiştirmez. */
/* ---------- Sınıf ödülleri: dünün 1.'si, geçen haftanın ilk 5'i (sunucu her sabah 08:00'de yazar) ---------- */
let ODR = null; /* çizilen sınıfın ödülleri */
const TAC_SVG = '<svg viewBox="0 0 24 18" aria-hidden="true"><path d="M2 15 1 4l6 5 5-8 5 8 6-5-1 11z" fill="#F5B301" stroke="#B7791F" stroke-width="1.2" stroke-linejoin="round"/><circle cx="12" cy="9" r="1.6" fill="#E11D48"/><path d="M3 15h18v2H3z" fill="#D69E2E"/></svg>';
const MADALYA = r => `<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M5 1h4l2 7H7zM15 1h-4l-2 7h4z" fill="${r===2?"#64748B":"#B45309"}"/><circle cx="10" cy="15" r="7" fill="${r===2?"#CBD5E1":"#D97706"}" stroke="${r===2?"#94A3B8":"#92400E"}" stroke-width="1.5"/><text x="10" y="18.5" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${r}</text></svg>`;
const KUPA_SVG = '<svg viewBox="0 0 20 22" aria-hidden="true"><path d="M5 2h10v6a5 5 0 0 1-10 0z" fill="#22C55E" stroke="#15803D" stroke-width="1.2"/><path d="M5 4H2v2a3 3 0 0 0 3 3M15 4h3v2a3 3 0 0 1-3 3" fill="none" stroke="#15803D" stroke-width="1.4"/><path d="M8 13h4v4H8zM6 18h8v2H6z" fill="#15803D"/></svg>';
const UNVAN = ["Haftanın Şampiyonu", "Haftanın 2.'si", "Haftanın 3.'sü", "İlk 5", "İlk 5"];
function odulSira(uid){ const h = ODR && ODR.hafta; if(!h) return 0; const i = (h.liste||[]).findIndex(x=>x.uid===uid); return i+1; }
const odulGun = uid => !!(ODR && ODR.gun && (ODR.gun.liste||[])[0] && ODR.gun.liste[0].uid===uid);
function odulRozet(x){ const r = odulSira(x.uid), g = odulGun(x.uid); if(!r && !g) return "";
  return `<span class="kodul">${r===1?`<span class="ktac" title="Haftanın Şampiyonu">${TAC_SVG}</span>`:r>=2&&r<=3?`<span class="kmad" title="${UNVAN[r-1]}">${MADALYA(r)}</span>`:r?`<span class="kmad" title="İlk 5">${KUPA_SVG}</span>`:""}${g?`<span class="kyil" title="Dünün birincisi">★</span>`:""}</span>`; }
function odulKart(L){ const O = ODR; if(!O || (!O.gun && !O.hafta)) return ""; const bul = x => L.find(y=>y.uid===x.uid), ad = x => x.uid===S.me ? "Sen" : x.takma;
  const av = (x, cls="") => { const y = bul(x); return grAvatar(ad(x), x.uid, false, cls, y ? y.av : undefined); };
  const H = O.hafta && O.hafta.liste || [], G = O.gun && O.gun.liste || [];
  const kurs = i => H[i] ? `<div class="kp k${i+1}">${av(H[i])}<b>${esc(ad(H[i]))}</b><small class="num">${fmtMin(H[i].dk)}</small><span class="kpb">${i===0?TAC_SVG:i+1}</span></div>` : "";
  return `<div class="card odkart">
    ${G[0] ? `<div class="odgun"><span class="odyil" aria-hidden="true">★</span>${av(G[0])}<div><small>DÜNÜN BİRİNCİSİ</small><b>${esc(ad(G[0]))}</b></div><b class="num">${fmtMin(G[0].dk)}</b></div>` : ""}
    ${H.length ? `<div class="odh"><small>GEÇEN HAFTANIN İLK 5'İ</small><div class="kursu">${kurs(1)}${kurs(0)}${kurs(2)}</div>${H.length>3?`<div class="kalt">${H.slice(3).map((x,i)=>`<span><b>${i+4}.</b> ${esc(ad(x))} <small class="num">${fmtMin(x.dk)}</small></span>`).join("")}</div>`:""}</div>` : ""}
    ${(()=>{ const r = H.findIndex(x=>x.uid===S.me)+1; return r ? `<p class="odben">${r===1?"👑":"🏅"} ${UNVAN[r-1]} sensin! ${KAMP() ? (O.hafta.hak ? `${O.hafta.hak} ZEK AI soru hakkı kazandın.` : "Tebrikler!") : "Koçun sana tebrik gönderdi."}</p>` : G[0] && G[0].uid===S.me ? `<p class="odben">★ Dün sınıfın birincisi sendin!</p>` : ""; })()}
  </div>`; }
/* Ana sayfa: dünün birincisi duyurusu (günde bir kez, kapatılınca çıkmaz) */
/* Ana sayfa: Pazartesi–Çarşamba "haftalık veli özetin hazır" kartı (bildirimi kapalı olan da görsün); paylaşınca ya da kapatınca kaybolur */
function karneHomeKart(s){ if(A() || !s) return ""; const bas = karneBas(), gun = dIdx(today()); if(gun > 2 || (s.karnePay||{})[bas]) return "";
  const k = "zk-karne-"+bas; try{ if(localStorage.getItem(k)) return ""; }catch(e){}
  return `<div class="card" style="display:flex;align-items:center;gap:10px;padding:10px 14px"><span class="small" style="flex:1;min-width:0">📊 <b>Haftalık veli özetin hazır.</b> <span class="faint">İstersen veline gönder.</span></span><button class="btn sm" data-act="sheet" data-v="hkarne">Gönder</button><button class="iconbtn sm" data-act="odulkapat" data-v="${esc(k)}" aria-label="Kapat">${icon("x","sm")}</button></div>`; }
function odulHomeKart(){ if(A() || !GR.list.size) return ""; const gid = GR.list.has(GR.sec) ? GR.sec : [...GR.list.keys()][0], O = GR.odul.get(gid); const G = O && O.gun && O.gun.liste || [];
  if(!G[0]) return ""; const k = "zk-odul-"+gid+"-"+(O.gun.tarih||""); try{ if(localStorage.getItem(k)) return ""; }catch(e){}
  const ad = G[0].uid===S.me ? "Sen" : G[0].takma;
  return `<div class="card odhome" data-k="${esc(k)}"><span class="odyil" aria-hidden="true">★</span><div style="flex:1;min-width:0"><small>DÜNÜN BİRİNCİSİ</small><b>${esc(ad)} · <span class="num">${fmtMin(G[0].dk)}</span></b></div><button class="btn sm" data-act="odulgor" data-v="${esc(k)}">Sınıfa bak</button><button class="iconbtn sm" data-act="odulkapat" data-v="${esc(k)}" aria-label="Kapat">${icon("x","sm")}</button></div>`; }
/* Sınıf animasyonu (20 Aralık 2026): çalışan öğrencinin masasında kalem yazar, sayfa çevrilir, ekran ve lamba ışıldar, başının üstünde dersinin işareti belirir.
   --fz: animasyonun nerede olduğu saate bağlı (eksi gecikme); ekran yenilense de hareket baştan başlamaz, herkes aynı anda kıpırdamaz. */
const DERS_ISARET = {mat:"x²", geo:"△", fiz:"F=ma", kim:"H₂O", bio:"DNA", tr:"Aa", ede:"✒", tar:"1453", cog:"N↑", fel:"?", den:"✓"};
function animKay(uid){ return [...String(uid||"")].reduce((a,c)=>(a*31 + c.charCodeAt(0)) % 997, 7) % 18; }
function animFaz(uid){ const h = [...String(uid||"")].reduce((a,c)=>(a*31 + c.charCodeAt(0)) % 997, 7); return `-${((Date.now()/1000 + h) % 600).toFixed(2)}s`; }
function dersBalon(d){ const t = DERS_ISARET[d]; return t ? `<span class="kbalon" style="--dr:${DERS_RENK[d]||"#64748B"}" aria-hidden="true">${t}</span>` : ""; }
function salonKoltuk(x, koc){
  const ad = koc && x.zek ? x.takma+" 🤖" : koc ? ilkAd(x.ad)+(x.ad.split(/\s+/)[1] ? " "+x.ad.split(/\s+/).slice(-1)[0][0]+"." : "") : (x.takma || "Sen"), alev = x.bugun>=ALEV_DK;
  const sure = x.canli ? `<b class="num" data-gb="${x.basla}">${clock(gecenSn(x.basla))}</b>` : `<b class="num kz">00:00</b>`;
  const sahne = `<div class="ksah ${x.canli?"on":""} ${alev?"alev":""} ${x.lig?"l-"+x.lig.k:""}" style="--gc:${avRenk(x.uid)};--fz:${animFaz(x.uid)}" data-fh="${animKay(x.uid)}">${odulRozet(x)}${x.canli?dersBalon(x.ders):""}${alev?`<span class="kalev" aria-label="Bugün 7 saati geçti">${ALEV_SVG}</span>`:""}${x.canli?"":`<span class="kzz">z<small>z</small></span>`}<span class="kisik"></span>${ligArka(x)}${karakterSVG(x.av || avOf(x.uid), x.canli, x.canli)}${masaSVG(x, x.canli)}</div>`;
  const ac = koc && !x.zek && S.students.has(x.uid); /* koç: öğrenciye dokununca bilgileri açılır */
  return `<div class="kol ${x.canli?"on":""} ${x.ben?"ben":""} ${x.bugun||x.canli?"":"yok"} ${alev?"alev":""} ${x.lig?"lig l-"+x.lig.k:""} ${ac?"kac":""}" ${ac?`data-act="open" data-id="${esc(x.uid)}" role="button" tabindex="0" aria-label="${esc(x.ad)} bilgilerini aç"`:""} title="${esc(koc?x.ad+(x.takma?" · "+x.takma:""):ad)} · bugün ${fmtMin(x.bugun)} · bu hafta ${fmtMin(x.hafta)}">
    <span class="kcz ${x.canli?"on":x.bugun?"ara":""}"></span><b class="kad">${esc(ad)}${x.ben?` <em>sen</em>`:""}</b><small class="kders">${x.canli ? esc(dersEt(x.ders)) : x.bugun ? molaYazi(x) : "Gelmedi"}</small><span class="ksu">${sure}</span>${ligRozet(x)}<span class="ktop"><small>BUGÜN TOPLAM</small><b class="num" ${x.canli?`data-gt="${x.basla}" data-gb0="${x.bugun - gecenSn(x.basla)/60}"`:""}>${fmtMin(x.bugun)}</b></span>${sahne}</div>`; }
function salon(L, koc){ const F = GR.filtre || "tum", benim = L.find(x=>x.ben), bd = benim && benim.canli ? benim.ders : "";
  let G = L; if(F==="calisan") G = L.filter(x=>x.canli); else if(F==="ayni") G = L.filter(x=>x.canli && x.ders===bd);
  G = G.slice().sort((a,b)=>(b.bugun||0)-(a.bugun||0) || (b.canli?1:0)-(a.canli?1:0) || String(a.takma||a.ad||"").localeCompare(String(b.takma||b.ad||""),"tr")); /* masalar bugünkü çalışma süresine göre: en çok çalışan önde */
    const cip = (k, ad, say, kapali) => `<button class="scip ${F===k?"on":""}" data-act="grfiltre" data-v="${k}" ${kapali?"disabled":""}>${ad}${say!=null?` · ${say}`:""}</button>`;
  return `<div class="salon"><div class="scipler">${cip("tum","Tümü",L.length)}${cip("calisan","Çalışanlar",L.filter(x=>x.canli).length)}${koc?"":cip("ayni", bd ? `Aynı derstekiler (${GDERS_K[bd]||dersEt(bd)})` : "Aynı derstekiler", bd ? L.filter(x=>x.canli && x.ders===bd).length : null, !bd)}</div>
    ${!G.length ? `<div class="sbos">${F==="ayni" ? "Şu an seninle aynı derse çalışan yok." : "Şu an kimse çalışmıyor. İlk sen otur!"}</div>` : `<div class="derslik">${G.map(x=>salonKoltuk(x,koc)).join("")}</div>`}
    <div class="snot"><span>${ALEV_SVG} Bugün 7 saati geçenler alev alır</span><span class="sligler">${LIGLER.map(L=>`<span class="lrz l-${L.k}">${L.ik} ${L.ad}</span> ${L.gun} gün üst üste ${L.dk/60}+ saat`).join(" · ")}</span></div>
  </div>`; }
const gorSec = () => `<div class="seg gorseg"><button data-act="grgor" data-v="salon" aria-pressed="${GR.gor!=="liste"}">Salon</button><button data-act="grgor" data-v="liste" aria-pressed="${GR.gor==="liste"}">Sıralama</button></div>`;
function pGrup(s){ const head = topbar(`<h1 class="ttl">Sınıf</h1>`);
  if(!GR.list.size) return `${head}<div class="page"><div class="card"><div class="empty" style="padding:24px 8px">${icon("user")}<b>Henüz bir çalışma grubunda değilsin</b><p class="muted small">Koçun seni bir gruba eklediğinde, gruptaki arkadaşlarının şu an çalışıp çalışmadığını burada göreceksin.</p></div></div></div>`;
  const gid = GR.list.has(GR.sec) ? GR.sec : [...GR.list.keys()][0], g = GR.list.get(gid), L = grSirala(grUyeler(gid), GR.sekme), on = L.filter(x=>x.canli).length, run = !!(s.timer && s.timer.start);
  const ben = L.find(x=>x.ben), sira = ben ? L.indexOf(ben)+1 : 0;
  if(!profilVar(s) && S.tur==null){ if(!S.profilSinif){ S.profilSinif = true; setTimeout(()=>{ if(!$("#layer .ov") && S.view==="grup") openSheet("takma"); }, 400); }
    return `${head}<div class="page"><div class="card gtakma ghosg"><div class="ghk">${[0,1,2].map(i=>`<div class="ksah" style="--gc:#334155">${karakterSVG(avVarsayilan("örnek"+i), true)}${masaSVG({canli:true, cihaz:["pc","tel","tab"][i], ders:"mat"})}</div>`).join("")}</div><b>${esc(g.ad)} sınıfına hoş geldin!</b><p class="muted small" style="margin:4px 0 12px">Sınıfa girmeden önce kendi karakterini ve takma adını oluştur. Arkadaşların seni gerçek adınla değil, bu karakterle görür.</p><button class="btn pri full" data-act="sheet" data-v="takma">Karakterimi oluştur</button></div></div>`; }
  return `${head}<div class="page">
    ${GR.list.size>1 ? `<div class="pills">${[...GR.list].map(([id,x])=>`<button class="btn sm ${id===gid?"pri":""}" data-act="grsec" data-v="${id}">${esc(x.ad)}</button>`).join("")}</div>` : ""}
    ${(ODR = GR.odul.get(gid) || null, odulKart(L))}
    ${kocSinifKart(gid, g)}
    ${KAMP() ? `<p class="faint" style="font-size:11px;text-align:center;margin:0 12px;opacity:.8">Sınıfta motivasyon için 20 Zek AI çalışma arkadaşı da var; haftalık ödüller yalnız gerçek öğrencilere verilir.</p>` : ""}
    <div class="card ghero"><div class="ghh"><div><small>ÇALIŞMA GRUBU</small><h2>${esc(g.ad)}</h2><span class="gonl"><i></i><b class="num">${on}</b> kişi şu an çalışıyor · ${L.length} üye</span></div>
      <div class="gyig">${L.filter(x=>x.canli).slice(0,4).map(x=>grAvatar(x.ben?(x.takma||"Sen"):x.takma, x.uid, true)).join("")}</div></div>
      ${ben ? `<div class="benk"><div class="ksah ${ben.canli?"on":""} ${ben.bugun>=ALEV_DK?"alev":""} ${ben.lig?"l-"+ben.lig.k:""}" style="--gc:${avRenk(S.me)};--fz:${animFaz(S.me)}" data-fh="${animKay(S.me)}">${ben.canli?dersBalon(ben.ders):""}${ben.bugun>=ALEV_DK?`<span class="kalev">${ALEV_SVG}</span>`:""}${ben.canli?"":`<span class="kzz">z<small>z</small></span>`}<span class="kisik"></span>${ligArka(ben)}${karakterSVG(ben.av, ben.canli)}${masaSVG(ben)}</div>
        <div class="benb"><small>SINIFTAKİ SEN</small><b>${esc(takmaAd(s))}</b>
          <span class="benm">${run ? `<span class="gcanli"><i></i>${esc(dersEt(timerDers(s)))} · <b class="num" data-tlive>${clock(timerMin(s)*60)}</b></span>` : "Şu an çalışmıyorsun"}</span>
          <span class="benm">Bugün toplam <b class="num" ${ben.canli?`data-gt="${ben.basla}" data-gb0="${ben.bugun - gecenSn(ben.basla)/60}"`:""}>${fmtMin(ben.bugun)}</b></span>
          <span class="benm">${ligRozet(ben)} ${ben.sonraki ? `${ben.sonraki.ik} ${ben.sonraki.ad}${{gumus:"'e"}[ben.sonraki.k]||"'a"} ${Math.max(1, ben.sonraki.gun - ben.sonrakiSeri)} gün kaldı (günde ${ben.sonraki.dk/60}+ saat)` : "En üst ligdesin!"}</span>
          ${sira ? `<span class="benm">${GR.sekme==="hafta"?"Bu hafta":"Bugün"} sıran <b>${sira}/${L.length}</b>${sira>1 ? ` · üstündekine ${fmtMin(Math.max(1, (GR.sekme==="hafta"?L[sira-2].hafta-ben.hafta:L[sira-2].bugun-ben.bugun)))}` : " · zirvedesin 🏆"}</span>` : ""}
          <div class="benbt">${run ? `<button class="btn sm" data-act="go" data-v="kronometre">Kronometre</button>` : `<button class="btn sm pri" data-act="go" data-v="kronometre">${icon("play","xs")} Çalışmaya başla</button>`}<button class="btn sm" data-act="sheet" data-v="takma">${icon("edit","xs")} Karakterim</button></div></div></div>` : ""}</div>
    ${gorSec()}
    ${GR.gor==="liste" ? `${grSekme()}<div class="card glist">${L.map((x,i)=>grSatir(x, i, GR.sekme, false)).join("")}</div>` : salon(L.slice().sort((a,b)=>a.sira-b.sira), false)}
    <p class="faint small" style="text-align:center;margin:4px 0 0">Kronometre 4 saatten uzun açık kalırsa kendiliğinden kapanır.</p>
  </div>`; }
/* Kronometre sayfasındaki küçük grup kartı */
function grupKart(s){ if(!GR.list.size) return ""; const gid = GR.list.has(GR.sec) ? GR.sec : [...GR.list.keys()][0], g = GR.list.get(gid), L = grUyeler(gid), on = L.filter(x=>x.canli && !x.ben);
  return `<button class="card gkart" data-act="go" data-v="grup"><div class="gyig">${(on.length?on:L.filter(x=>!x.ben)).slice(0,4).map(x=>grAvatar(x.takma, x.uid, x.canli)).join("")}</div><div style="min-width:0;flex:1"><b>${esc(g.ad)}</b><small>${on.length ? `<span class="gcanli"><i></i>${on.length} arkadaşın şu an çalışıyor</span>` : "Şu an grupta çalışan yok, ilk sen başla"}</small></div>${icon("chev","sm")}</button>`; }
/* Kronometre otomatik kapanma (4 saat) */
function kronOtoKapat(){ if(!S.role || A()) return; const s = st(); if(kronoAktif(s)) return; /* v2: defter kendisi "unutuldu" sayar, yazmaya gerek yok */ if(!s || !s.timer || !s.timer.start) return; if(simdi()-s.timer.start < kronTavan()*60000) return;
  if(s.timer.cid && s.timer.cid !== CIHAZ && simdi()-s.timer.start < (kronTavan()+15)*60000) return; /* önce sayacı başlatan cihaz kapatsın */
  /* 19 Aralık 2026: unutulan sayaç süre yazılmadan kapanır, sayacBekci'ye girer; öğrenciye hemen "kaç dakika çalıştın?" sorulur (kronSoruHTML) */
  const k = String(s.timer.start), d = trGun(s.timer.start), tk = s.timer.task && s.timer.task.id ? {g: s.timer.task.id, gd: s.timer.task.date || d} : {}; mutate(x=>{ x.sayacBekci = {...(x.sayacBekci||{}), [k]: {at: simdi(), d, ...tk}}; x.timerSon = simdi(); x.timer = null; }); render(); } /* 17 Aralık 2026 (koç): unutulan sayaca süre yazılmaz, öğrenci gerçek süreyi ekler */
/* Unutulan kronometre sorusu (19 Aralık 2026): kapatılan her gün için öğrenciye sorulur, cevaplamadan geçilmez */
function kronSoruGun(s){ if(!s) return null; const G = new Set(kronoAktif(s) ? kronoSoruList(s).map(o => o.gun) : Object.values(s.sayacBekci||{}).map(b => b && b.d).filter(Boolean)); if(s.kronOto && s.kronOtoSifir) G.add(s.kronOto); return [...G].sort()[0] || null; }
function kronSoruHTML(s){ const d = kronSoruGun(s); if(!d || S.role !== "student" || A()) return "";
  /* 19 Aralık 2026 (akşam): öğrenci "başka çalışmadım"ı "sayaç zaten saydı" sanıp süresini kaybediyordu → hangi sayaç olduğu açıkça yazılır */
  const L = (kronoAktif(s) ? kronoSoruList(s).filter(o => o.gun === d).map(o => [o.k, o]) : Object.entries(s.sayacBekci||{}).filter(([,b]) => b && b.d === d)).map(([k, b]) => { const it = b.g ? dayTasks(s, b.gd || d).find(x => x.id === b.g) : null; return {saat: toHm(Math.round(((+k + 3*3600e3) % 864e5) / 6e4)), gorev: it ? taskText(it) : ""}; });
  const ne = L.length ? L.map(o => `${o.gorev ? `<b>${esc(o.gorev)}</b> için açtığın kronometre` : "açtığın kronometre"} (başlangıç <b>${o.saat}</b>)`).join(" ve ") : "kronometren";
  const n = Math.max(1, L.length), tv = kronTavan(), say = h => `${h} saat`, sec = [tv, ...[3,2,1].map(h=>h*60).filter(m=>m<tv)];
  return `<div class="ov kronsoru"><div class="sheet"><h3 style="margin:0 0 6px">${icon("timer","sm")} Kronometren ${tv/60} saati geçti, unuttun mu?</h3>
    <p class="small" style="margin:0 0 8px">${GUN[dIdx(d)]} (${d.slice(8)}.${d.slice(5,7)}) ${ne} ${tv/60} saati geçtiği için durduruldu. <b>Bu çalışmanın süresi henüz kaydedilmedi.</b></p>
    <p class="small" style="margin:0 0 10px">Bu sürenin ne kadarında gerçekten çalıştın? Seç ya da kendin yaz.</p>
    <div class="pills" style="margin:0 0 10px">${sec.map(m=>`<button class="btn sm${m===tv?" pri":""}" data-act="kronsorusec" data-date="${d}" data-v="${m*n}">${m===tv?`Hepsinde çalıştım · ${say(tv/60*n)}`:say(m/60*n)}</button>`).join("")}</div>
    <form data-kd="kronsoru" data-date="${d}" data-max="${tv*n}"><div class="row" style="gap:8px"><label class="f" style="flex:1">Saat<input name="sa" type="number" inputmode="numeric" min="0" max="${Math.ceil(tv*n/60)}" placeholder="0"></label><label class="f" style="flex:1">Dakika<input name="dk" type="number" inputmode="numeric" min="0" max="59" placeholder="0"></label></div>
    <button class="btn" type="submit" style="width:100%;margin-top:10px">Yazdığım süreyi kaydet</button></form>
    <button class="btn" data-act="kronsoru0" data-date="${d}" style="width:100%;margin-top:8px">Hiç çalışmadım, kronometreyi açık unuttum</button></div></div>`; }
function kronSoruCevap(d, dk){ const s = st(); if(!s) return;
  const L2 = kronoSoruList(s).filter(o => o.gun === d);
  if(L2.length){ /* v2: cevap her oturumun kendi hücresine yazılır; sonradan gerçek durdurma gelirse o geçerli olur, çift sayılmaz */
    const now = Math.round(simdi()), K = {...(s.krono||{})}, ciftler = []; let kalan = Math.max(0, Math.round(dk));
    L2.forEach(o => { const t = o.t || kronTavan(), pay = Math.min(kalan, t), cv = {dk: pay, at: now}; kalan -= pay;
      const dz = !(K[o.k] && K[o.k].d) && kronoGorevDers(s, o.g, o.gd); if(dz && K[o.k]){ K[o.k] = {...K[o.k], d:dz}; ciftler.push([["krono", o.k, "d"], dz]); }
      if(!K[o.k]){ const yeni = {b:o.b, t, ...(o.g?{g:o.g}:{}), ...(o.g && o.gd?{gd:o.gd}:{}), ...(dz?{d:dz}:{})}; Object.entries(yeni).forEach(([a, v]) => ciftler.push([["krono", o.k, a], v])); K[o.k] = yeni; }
      K[o.k] = {...K[o.k], cevap: cv}; ciftler.push([["krono", o.k, "cevap"], cv]); if((s.sayacBekci||{})[o.k]) ciftler.push([["sayacBekci", o.k], deleteField()]); });
    s.krono = K; if(s.sayacBekci){ s.sayacBekci = {...s.sayacBekci}; L2.forEach(o => delete s.sayacBekci[o.k]); } kronoYaz(sid(), ciftler);
    if(s.kronOto === d) mutate(x=>{ delete x.kronOto; delete x.kronOtoSifir; });
    render(); toast(dk > 0 ? `${Math.floor(dk/60) ? Math.floor(dk/60)+" sa " : ""}${dk%60 ? dk%60+" dk " : ""}eklendi` : "Tamam"); return; }
  if(dk > 0){ const h = oturumSureEkle(d, dk); if(h){ toast(h); return; } }
  mutate(x=>{ Object.entries(x.sayacBekci||{}).forEach(([k, b]) => { if(b && b.d === d) delete x.sayacBekci[k]; }); if(x.kronOto === d){ delete x.kronOto; delete x.kronOtoSifir; } });
  render(); toast(dk > 0 ? `${Math.floor(dk/60) ? Math.floor(dk/60)+" sa " : ""}${dk%60 ? dk%60+" dk " : ""}eklendi` : "Tamam"); }
function otoKapanmaKart(s){ if(!s.kronOto) return ""; if(s.kronOtoSifir) return ""; if(false) return `<div class="card gotok"><b>${icon("timer","sm")} Kronometren kapatıldı</b><p class="small" style="margin:4px 0 10px">${GUN[dIdx(s.kronOto)]} günü kronometre çok uzun süre açık kaldığı için kapatıldı. O çalışma için süre yazılmadı; o gün çalıştığın süreyi ekle.</p><div class="pills"><button class="btn sm pri" data-act="sheet" data-v="sure" data-date="${s.kronOto}">Süre ekle</button><button class="btn sm" data-act="otoTamam">Tamam</button></div></div>`; return `<div class="card gotok"><b>${icon("timer","sm")} Kronometren kendiliğinden kapandı</b><p class="small" style="margin:4px 0 10px">${GUN[dIdx(s.kronOto)]} günü kronometre ${kronTavan()/60} saatten uzun açık kaldı. ${kronTavan()/60} saat kaydedildi; farklı çalıştıysan düzelt.</p><div class="pills"><button class="btn sm pri" data-act="sheet" data-v="sure" data-date="${s.kronOto}">Süreyi düzelt</button><button class="btn sm" data-act="otoTamam">Doğru, kalsın</button></div></div>`; }
/* ---------- Koç sınıfta: "Zekeriya Hoca" kartı, koçun kronometresi, sınıf duyurusu ve koçun yıldızı ----------
   gruplar/{gid}/canli/koc: koçun çalışma durumu (koç yazar, üyeler okur). Sıralamaya ve ödüllere GİRMEZ (yalnız uyeler sıralanır).
   gruplar/{gid}.kocNot {metin, at} · .kocYildiz {uid, takma, not, at}: koç yazar; 7 gün görünür. */
const KOC_UID = "koc", KOC_GUN = 7, KOC_TOPLAM_ESIK = 360;
/* WhatsApp gibi biçim: *kalın* ya da **kalın**, _italik_, alt satır */
const waBicim = t => esc(t).replace(/\*\*([^*\n]+?)\*\*/g, "<b>$1</b>").replace(/(^|[^0-9A-Za-zÇĞİÖŞÜçğıöşü*])\*(\S(?:[^*\n]*?\S)?)\*(?![0-9A-Za-zÇĞİÖŞÜçğıöşü*])/g, "$1<b>$2</b>").replace(/(^|[\s(])_([^_\n]+?)_(?=$|[\s.,!?)])/g, "$1<i>$2</i>").replace(/\n/g, "<br>");
const bitisOf = x => x && (x.bitis || (x.at ? x.at + KOC_GUN*864e5 : 0)), tazeMi = x => !!(x && Date.now() < bitisOf(x));
/* Süre seçimi: n gün = bugün dahil n. günün gece 00:00'ına kadar */
const gunSonu = n => { const d = new Date(); d.setHours(24,0,0,0); return d.getTime() + (n-1)*864e5; };
const DSURE = [[1,"Sadece bugün (gece 00:00'a kadar)"],[2,"2 gün"],[3,"3 gün"],[7,"1 hafta"],[14,"2 hafta"],[30,"1 ay"]];
function kocDurum(gid){ return A() ? (GR.koc.get(gid) || null) : ((GR.canli.get(gid) || new Map()).get(KOC_UID) || null); }
function kocBugun(k){ if(!k) return 0; const t = today(); return (k.gun===t ? (k.bugunDk||0) : 0) + (canliMi(k.basla) && gunOfMs(k.basla)===t ? gecenSn(k.basla)/60 : 0); }
function kocSinifKart(gid, g){ const k = kocDurum(gid), not = tazeMi(g.kocNot) ? g.kocNot : null, yil = tazeMi(g.kocYildiz) ? g.kocYildiz : null, on = k && canliMi(k.basla), bg = kocBugun(k), goster = bg >= KOC_TOPLAM_ESIK;
  if(!on && !goster && !not && !yil) return ""; /* koçun günlük toplamı öğrencilere yalnız 6 saati geçince gösterilir (koçun isteği) */
  const benim = yil && yil.uid===S.me;
  return `<div class="card skoc"><div class="skh"><img class="skav ${on?"on":""}" src="/zekeriya.jpg" alt="Zekeriya Hoca"><div style="min-width:0"><b>Zekeriya Hoca</b><small class="faint">Koçun · sınıfta</small>
      <div class="small">${on ? `<span class="gcanli"><i></i>Şu an çalışıyor · <b class="num" data-gb="${k.basla}">${clock(gecenSn(k.basla))}</b></span>` : goster ? `Bugün ${fmtMin(bg)} çalıştı 🔥` : ""}${on && goster ? ` · bugün ${fmtMin(bg)} 🔥` : ""}</div></div></div>
    ${not ? `<div class="sknot">📢 ${waBicim(not.metin)}</div>` : ""}
    ${yil ? `<div class="skyil">⭐ ${benim ? `<b>Koçun yıldızı sensin!</b>` : `Koçun yıldızı: <b>${esc(yil.takma||"")}</b>`}${yil.not ? ` — ${esc(yil.not)}` : ""}</div>` : ""}</div>`; }
/* Koç panelinde sınıfın altında: yazdığın duyuru ve yıldız (öğrencilerin gördüğü gibi); dokununca düzenlenir */
function kocNotKoc(gid, g){ const not = tazeMi(g.kocNot) ? g.kocNot : null, yil = tazeMi(g.kocYildiz) ? g.kocYildiz : null; if(!not && !yil) return "";
  const kalan = x => { const ms = bitisOf(x) - Date.now(), g = Math.ceil(ms/864e5); return ms <= gunSonu(1) - Date.now() ? "bugün gece 00:00'a kadar" : g + " gün daha"; }, ad = yil ? (S.students.get(yil.uid)?.name || yil.takma) : "";
  return `<button type="button" class="sknotk" data-act="sheet" data-v="grkoc" data-id="${gid}" style="all:unset;display:block;cursor:pointer;margin:8px 0 4px">
    ${not ? `<div class="sknot" style="margin-top:0">📢 ${waBicim(not.metin)}<div class="faint small" style="margin-top:4px">Öğrenciler görüyor · ${kalan(not)}</div></div>` : ""}
    ${yil ? `<div class="skyil">⭐ Koçun yıldızı: <b>${esc(ad)}</b>${yil.takma && ad!==yil.takma ? ` <span class="small">(${esc(yil.takma)})</span>` : ""}${yil.not ? ` — ${esc(yil.not)}` : ""}</div>` : ""}</button>`; }
/* Koç: sınıfta kendi kronometresi (bütün sınıflarda aynı anda görünür) */
function kocCalisiyor(){ return [...GR.koc.values()].some(k=>k && canliMi(k.basla)); }
async function kocKronometre(){ const t = today(), now = Date.now(), on = kocCalisiyor();
  const isler = [...GR.list.keys()].map(gid=>{ const k = GR.koc.get(gid) || {}, bugun = k.gun===t ? (k.bugunDk||0) : 0;
    let yeni;
    if(on){ const ek = canliMi(k.basla) ? Math.min(KRON_TAVAN, (now - k.basla)/60000) : 0; yeni = {takma:"Zekeriya Hoca", basla:null, gun:t, bugunDk:Math.round(bugun + (gunOfMs(k.basla||now)===t ? ek : 0)), at:now}; }
    else yeni = {takma:"Zekeriya Hoca", basla:now, gun:t, bugunDk:Math.round(bugun), at:now};
    GR.koc.set(gid, yeni); return setDoc(doc(fdb,"gruplar",gid,"canli",KOC_UID), yeni); });
  render(); try{ await Promise.all(isler); toast(on ? "Kronometren durdu; sınıfta bugünkü süren güncellendi" : "Sınıflarda “Zekeriya Hoca şu an çalışıyor” görünüyor"); }catch(e){ toast("Kaydedilemedi, internetini kontrol et"); } }
function kocHeroKart(){ if(!GR.list.size) return ""; const on = kocCalisiyor(), k = [...GR.koc.values()].find(Boolean), bg = kocBugun(k);
  return `<div class="card skoc"><div class="skh" style="flex-wrap:wrap"><img class="skav ${on?"on":""}" src="/zekeriya.jpg" alt=""><div style="min-width:0;flex:1 1 200px"><b>Sınıfta sen</b>
    <div class="small muted">${on ? `<span class="gcanli"><i></i>Çalışıyorsun · <b class="num" data-gb="${k.basla}">${clock(gecenSn(k.basla))}</b></span>` : `Öğrencilerin seni “Zekeriya Hoca · şu an çalışıyor” diye görür; günlük toplamını yalnız 6 saati geçince görürler.${bg?` Bugün ${fmtMin(bg)}.`:""}`}</div></div>
    <button class="btn sm ${on?"":"pri"}" data-act="kockron">${icon(on?"stop":"play","xs")} ${on?"Durdur":"Ben de çalışıyorum"}</button></div>
    <p class="faint small" style="margin:8px 0 0">Sıralamaya ve ödüllere girmezsin; sınıfın üstünde ayrı görünürsün.</p></div>`; }
function grKocSheet(gid){ const g = GR.list.get(gid); if(!g) return; const not = tazeMi(g.kocNot) ? g.kocNot : null, yil = tazeMi(g.kocYildiz) ? g.kocYildiz : null;
  const uy = (g.uyeler||[]).map(id=>[id, S.students.get(id)]).filter(([,x])=>x && !x.silindi).sort((a,b)=>(a[1].name||"").localeCompare(b[1].name||"","tr"));
  return sheet(`<h3>${esc(g.ad)} · duyuru ve yıldız</h3><p class="muted small" style="margin:-6px 0 0">Sınıftaki herkes görür. Öğrenciler birbirini takma adıyla görür. *yıldızlar arası* kalın yazılır.</p>
    <label class="f">Sınıfa duyuru<textarea name="metin" rows="3" maxlength="400" placeholder="ör. Bu hafta hedefimiz kişi başı 25 saat 💪 · *yıldızlar arası* kalın yazılır">${esc(not ? not.metin : "")}</textarea></label>
    <label class="f">Koçun yıldızı<select name="uid"><option value="">— Yok —</option>${uy.map(([id,x])=>`<option value="${id}" ${yil&&yil.uid===id?"selected":""}>${esc(x.name)}${takmaAd(x)?` (${esc(takmaAd(x))})`:""}</option>`).join("")}</select></label>
    <label class="f">Yıldız notu<input type="text" name="ynot" maxlength="80" value="${esc(yil ? (yil.not||"") : "")}" placeholder="ör. Bu hafta istikrarıyla örnek oldu"></label>
    <label class="f">Ne kadar yayında kalsın?<select name="sure">${(()=>{ const ref = not || yil, kal = ref ? Math.max(1, Math.ceil((bitisOf(ref) - gunSonu(1))/864e5) + 1) : 1, sec = ref ? (DSURE.find(([n])=>n>=kal)||DSURE[DSURE.length-1])[0] : 1;
      return DSURE.map(([n,l])=>`<option value="${n}" ${n===sec?"selected":""}>${l}</option>`).join(""); })()}</select></label>
    <div class="err" id="serr"></div><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri">Kaydet</button></div>`,
  fd=>{ const metin = String(fd.get("metin")||"").trim(), uid = fd.get("uid"), ynot = String(fd.get("ynot")||"").trim(), x = uid ? S.students.get(uid) : null, bitis = gunSonu(+fd.get("sure")||1);
    if(uid && x && !takmaAd(x)) return sheetErr("Bu öğrenci henüz sınıfa girmemiş (takma adı yok); sınıftakiler onu göremez.");
    const now = Date.now(), yeni = {...g, kocNot: metin ? {metin, at: (not && not.metin===metin) ? not.at : now, bitis} : null, kocYildiz: uid ? {uid, takma: takmaAd(x), not: ynot, at: (yil && yil.uid===uid && yil.not===ynot) ? yil.at : now, bitis} : null};
    GR.list.set(gid, yeni); setDoc(doc(fdb,"gruplar",gid), {kocNot: yeni.kocNot, kocYildiz: yeni.kocYildiz}, {merge:true}).then(()=>toast("Sınıfa kaydedildi")).catch(()=>toast("Kaydedilemedi"));
    closeSheet(); render(); }); }
/* Koç: Çalışma grupları paneli */
function cGruplar(kok){ const hepsi = [...S.students.entries()].filter(([,x])=>!x.silindi).map(([id,x])=>ogrOzet(id,x)), on = hepsi.filter(x=>x.canli).sort((a,b)=>a.basla-b.basla);
  const gruplu = new Set([...GR.list.values()].flatMap(g=>g.uyeler||[])), disarda = hepsi.filter(x=>!gruplu.has(x.uid));
  const G = [...GR.list.entries()].sort((a,b)=>(a[1].ad||"").localeCompare(b[1].ad||"","tr"));
  return `${kok ? topbar(`<h1 class="ttl">Sınıf</h1>`, `<button class="btn sm" data-act="sheet" data-v="hikaye" title="Instagram hikayesi">📸 Hikaye</button><button class="btn sm" data-act="go" data-v="ogrenciler">${icon("users","xs")} Öğrenci listesi</button><button class="btn sm pri" data-act="sheet" data-v="grup">${icon("plus","xs")} Grup</button>`) : topbar(`<h1 class="ttl">Çalışma Grupları</h1>`, `<button class="btn sm pri" data-act="sheet" data-v="grup">${icon("plus","xs")} Grup</button>`, `<button class="iconbtn" data-act="go" data-v="daha" aria-label="Geri">${icon("back")}</button>`)}
  ${kok ? `<p class="faint small" style="margin:-4px 16px 8px;text-align:center">Bir öğrencinin masasına dokun, bilgileri açılsın.</p>` : ""}
  <div class="page wide">
    <div class="card ghero"><div class="ghh"><div><small>ŞU AN</small><h2><span class="num">${on.length}</span> öğrenci çalışıyor</h2><span class="gonl">${hepsi.filter(x=>x.bugun>0).length} öğrenci bugün çalıştı · ${hepsi.filter(x=>!x.bugun && !x.canli).length} öğrenci henüz başlamadı</span></div></div>
      ${on.length ? `<div class="gcanlilar">${on.map(x=>`<div class="gcc" data-act="open" data-id="${esc(x.uid)}" role="button" tabindex="0" style="cursor:pointer" aria-label="${esc(x.ad)} bilgilerini aç">${grAvatar(x.ad, x.uid, true)}<div><b>${esc(ilkAd(x.ad))}</b><small>${esc(dersEt(x.ders))} · <span class="num" data-gb="${x.basla}">${clock(gecenSn(x.basla))}</span></small></div></div>`).join("")}</div>` : ""}</div>
    ${kocHeroKart()}
    ${gorSec()}${GR.gor==="liste"?grSekme():""}
    ${G.length && GR.gor!=="liste" ? G.map(([gid,g])=>{ const L = kocUyeler(hepsi, g).sort((a,b)=>a.sira-b.sira);
      return `<div class="sgrup"><div class="sech"><div style="min-width:0"><h3>${esc(g.ad)}</h3><span class="faint small">${L.length} üye · ${L.filter(x=>x.canli).length} çalışıyor · bugün toplam ${fmtMin(L.reduce((a,x)=>a+x.bugun,0))}</span></div><button class="iconbtn" data-act="sheet" data-v="grkoc" data-id="${gid}" aria-label="Duyuru ve yıldız" title="Duyuru ve yıldız">⭐</button><button class="iconbtn" data-act="sheet" data-v="grup" data-id="${gid}" aria-label="Grubu düzenle">${icon("edit","sm")}</button></div>${kocNotKoc(gid, g)}${salon(L, true)}</div>`; }).join("") : G.length ? `<div class="ggrid">${G.map(([gid,g])=>{ const L = grSirala(kocUyeler(hepsi, g), GR.sekme), n = L.filter(x=>x.canli).length, top = L.reduce((a,x)=>a+(GR.sekme==="hafta"?x.hafta:x.bugun),0);
      return `<div class="card glist"><div class="sech"><div style="min-width:0"><h3>${esc(g.ad)}</h3><span class="faint small">${L.length} üye · ${n?`<span class="gcanli"><i></i>${n} çalışıyor</span>`:"şu an çalışan yok"} · ${GR.sekme==="hafta"?"bu hafta":"bugün"} toplam ${fmtMin(top)}</span></div><button class="iconbtn" data-act="sheet" data-v="grkoc" data-id="${gid}" aria-label="Duyuru ve yıldız" title="Duyuru ve yıldız">⭐</button><button class="iconbtn" data-act="sheet" data-v="grup" data-id="${gid}" aria-label="Grubu düzenle">${icon("edit","sm")}</button></div>${kocNotKoc(gid, g)}
        ${L.length ? L.map((x,i)=>grSatir(x, i, GR.sekme, true)).join("") : `<p class="muted small">Bu grupta henüz öğrenci yok. Düzenle'ye dokunup öğrenci ekle.</p>`}</div>`; }).join("")}</div>`
      : `<div class="card"><div class="empty" style="padding:22px 8px">${icon("user")}<b>Henüz grup yok</b><p class="muted small">Öğrencilerini istediğin gibi gruplara ayır (ör. “Hedef Tıp”, “12. sınıflar”). Gruptakiler birbirinin şu an çalışıp çalışmadığını takma adla görür.</p><button class="btn pri" data-act="sheet" data-v="grup">${icon("plus","sm")} İlk grubu kur</button></div></div>`}
    ${disarda.length && G.length ? `<div class="card"><div class="sech"><h3>Gruba eklenmemiş</h3><span class="faint small">${disarda.length} öğrenci</span></div><p class="muted small" style="margin:6px 0 0">${esc(disarda.map(x=>x.ad).join(", "))}</p></div>` : ""}
  </div>`; }
/* Koç görünümü: grup üyeleri + (Premium Sınıf'ta) 🤖 işaretli Zek AI arkadaşları */
function kocUyeler(hepsi, g){ const U = g.uyeler||[], L = hepsi.filter(x=>U.includes(x.uid)).map(x=>({...x, sira:U.indexOf(x.uid)*1.6}));
  return zekVar(g) ? [...L, ...zekBotlar().map(x=>({...x, ad:x.takma+" 🤖", takma:x.takma}))] : L; }
function grupSheet(gid){ const g = gid ? GR.list.get(gid) : null, sec = new Set(g ? g.uyeler||[] : []);
  const L = [...S.students.entries()].filter(([,x])=>!x.silindi).sort((a,b)=>(a[1].name||"").localeCompare(b[1].name||"","tr"));
  const baska = id => [...GR.list.entries()].filter(([k,x])=>k!==gid && (x.uyeler||[]).includes(id)).map(([,x])=>x.ad);
  return sheet(`<h3>${g ? "Grubu düzenle" : "Yeni çalışma grubu"}</h3>
    <label class="f">Grup adı<input type="text" name="ad" id="gr-ad" maxlength="40" value="${esc(g ? g.ad : "")}" placeholder="ör. Hedef Tıp, 12. sınıflar"></label>
    ${g && g.oto ? `<p class="small" style="margin:0;color:var(--ac)">Bu sınıfa yeni eklediğin her öğrenci kendiliğinden girer. Buradan çıkardığın öğrenci bir daha otomatik eklenmez.</p><label class="gsl"><input type="checkbox" name="zek" ${g.zek!==false?"checked":""}><span class="av">🤖</span><span><b>Zek AI çalışma arkadaşları (${ZEK.length})</b><small class="faint">Öğrenciler bunları sınıfta gerçek öğrenci gibi görür; sadece sen 🤖 işaretiyle görürsün.</small></span></label>` : ""}
    <div class="sech"><b>Öğrenciler</b><span class="faint small" id="gr-say">${sec.size} seçili</span></div>
    <div class="gsec">${L.map(([id,x])=>`<label class="gsl"><input type="checkbox" name="u" value="${id}" ${sec.has(id)?"checked":""}><span class="av">${esc(initials(x.name))}</span><span><b>${esc(x.name)}</b><small class="faint">${esc(x.sinif||"")}${x.takma?` · takma ad: ${esc(x.takma)}`:" · takma ad seçmedi"}${baska(id).length?` · ${esc(baska(id).join(", "))}`:""}</small></span></label>`).join("")}</div>
    <div class="err" id="serr"></div>
    <div class="acts">${g ? `<button type="button" class="btn danger" style="margin-right:auto" data-act="grsil" data-v="${gid}">Grubu sil</button>` : ""}<button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri">Kaydet</button></div>`,
    async fd=>{ const ad = String(fd.get("ad")||"").trim(), uyeler = fd.getAll("u"); if(!ad) return sheetErr("Gruba bir ad ver.");
      const id = gid || uid(), ek = {};
      if(g && g.oto){ const yeniSet = new Set(uyeler), cik = (g.uyeler||[]).filter(u=>!yeniSet.has(u)); ek.oto = true; ek.zek = fd.get("zek")==="on"; ek.haric = [...new Set([...(g.haric||[]), ...cik])].filter(u=>!yeniSet.has(u)); }
      try{ await setDoc(doc(fdb,"gruplar",id), {ad, uyeler, at: g ? (g.at||Date.now()) : Date.now(), ...ek}); closeSheet(); toast(g ? "Grup güncellendi" : "Grup kuruldu"); }catch(e){ sheetErr("Kaydedilemedi: "+(e.message||e)); } }); }
const AV_SEKME = [["yuz","Yüz",["ruh","ten","goz","kas","detay","sakal"]],["sac","Saç",["sac","sacR","basR","sacAks"]],["giy","Kıyafet",["giy","gom"]],["aks","Aksesuar",["aks"]],["masa","Masa",["lig","masaSol","masaSag","masaOn"]]];
function benOzet(){ return ogrOzet(S.me, st()); }
const CINS_ORNEK = {k:{cins:"k", ten:1, sac:"uzun", sacR:1, giy:"kazak", gom:0, aks:"yok", kas:"kavis"}, e:{cins:"e", ten:1, sac:"yan", sacR:1, giy:"kapus", gom:5, aks:"yok", kas:"duz"}};
function cinsSec(){ const ornek = c => karakterSVG(CINS_ORNEK[c], true);
  return `<div class="avcins"><p>Önce karakterini seç:</p><div>${[["k","Kadın"],["e","Erkek"]].map(([c,ad])=>`<button type="button" class="avcb ${S.avT.cins===c?"on":""}" data-act="avcins" data-v="${c}"><span class="avcres">${ornek(c)}</span><b>${ad}</b></button>`).join("")}</div></div>`; }
function avSecici(){ const a = S.avT, sek = S.avSek || "yuz", bas = BASORTU.has(a.sac), ben = benOzet();
  if(!a.cins) return cinsSec();
  const mini = (ek) => `<span class="avmini">${karakterSVG({...a, ...ek}, true)}</span>`;
  const sat = (k) => { if(k==="sacR" && bas) return ""; if(k==="basR" && !bas) return ""; if(k==="sakal" && (bas || a.cins==="k")) return ""; if(k==="sacAks" && (bas || a.cins!=="k")) return "";
    if(k==="lig") return `<div class="avsat"><span>Ligin ve masan</span><p class="faint small" style="margin:0">Masanın malzemesi ligine göre değişir. Üst üste çalıştıkça yükselirsin; seri bozulursa bir alt lige inersin.</p><div class="avlig">${LIGLER.map(L=>{ const ok = ben.lig && LIGLER.indexOf(ben.lig) >= LIGLER.indexOf(L), x0 = {canli:true, cihaz:"pc", ders:"mat", av:{}, lig:L}; return `<div class="avlk ${ok?"on":""} ${ben.lig===L?"su":""}"><span class="avmeres">${masaSVG(x0)}</span><b>${L.ik} ${L.ad}</b><small>${L.gun} gün üst üste<br>günde ${L.dk/60}+ saat</small>${ben.lig===L?`<em>Şu anki ligin</em>`:ok?`<em>Geçildi</em>`:""}</div>`; }).join("")}</div></div>`;
    if(k==="masaR") return `<div class="avsat"><span>${AV_AD[k]}</span><div class="avsec" data-k="masaR">${AVK.masaR.map((R,i)=>`<button type="button" class="avb ${(masaSecim(a).r)===i?"on":""}" data-act="avsec" data-k="masaR" data-v="${i}" style="background:linear-gradient(180deg,${R[1]} 0 30%,${R[0]} 30% 55%,${R[2]} 55%)" aria-label="Masa rengi"></button>`).join("")}</div></div>`;
    if(k==="masaSol"||k==="masaSag"||k==="masaOn"){ const ms = masaSecim(a), alan = {masaSol:"sol", masaSag:"sag", masaOn:"on"}[k];
      return `<div class="avsat"><span>${AV_AD[k]}</span><div class="avmasa">${AVK[k].map(v=>{ const kl = MASA_KILIT[v], ok = !kl || kl.ok(ben), sec = ms[alan]===v, onz = {...a, masaSol:"yok", masaSag:"yok", masaOn:"yok", [k]:v};
        return `<button type="button" class="avme ${sec?"on":""} ${ok?"":"kilit"}" data-act="avsec" data-k="${k}" data-v="${v}" ${ok?"":"disabled"}><span class="avmeres">${masaSVG({canli:true, cihaz:"tel", ders:"mat", av:onz, onizleme:true, lig:ben.lig})}</span><b>${v==="yok"?"Boş":SECENEK_AD[v]}</b>${kl?`<small>${ok ? "🏅 Ödül" : "🔒 "+kl.t}</small>`:""}</button>`; }).join("")}</div></div>`; }
    const L = k==="sac" ? SAC_CINS[a.cins] : AVK[k], renk = ["ten","sacR","basR","gom"].includes(k); if(k==="detay" && a.sakal==="sakal" && a.cins==="e") {}
    return `<div class="avsat"><span>${AV_AD[k]}</span><div class="avsec ${renk?"":"sekil"} ${k==="giy"?"bust":["goz","kas","sakal","ruh","detay","sacAks"].includes(k)?"yakin":""}" data-k="${k}">${L.map((v,i)=>{ const val = renk ? i : v, on = String(a[k])===String(val);
      return `<button type="button" class="avb ${on?"on":""}" data-act="avsec" data-k="${k}" data-v="${val}" ${renk ? `style="background:${v}" aria-label="${AV_AD[k]}">` : `title="${SECENEK_AD[v]}">${mini({[k]:v})}<em>${SECENEK_AD[v]}</em>`}</button>`; }).join("")}</div></div>`; };
  return `<div class="avcinsk">${[["k","Kadın"],["e","Erkek"]].map(([c,ad])=>`<button type="button" class="${a.cins===c?"on":""}" data-act="avcins" data-v="${c}">${ad}</button>`).join("")}</div><div class="avsekme">${AV_SEKME.map(([id,ad])=>`<button type="button" class="${sek===id?"on":""}" data-act="avsek" data-v="${id}">${ad}</button>`).join("")}</div>${(AV_SEKME.find(x=>x[0]===sek)||AV_SEKME[0])[2].map(sat).join("")}`; }
function avYenile(){ const p = $("#avprev"); if(p) p.hidden = !S.avT.cins; if(p) p.innerHTML = `<div class="ksah on" style="--gc:${avRenk(S.me)}">${ligArka(benOzet())}${karakterSVG(S.avT, true)}${masaSVG({...benOzet(), canli:true, ders:"mat", cihaz:"pc", av:S.avT})}</div>`; const w = $("#avsecw"); if(w) w.innerHTML = avSecici(); }
function takmaSheet(){ const s = st(), cur = takmaAd(s); S.avT = {...avVarsayilan(S.me), ...(s.avatar||{})}; if(!(s.avatar && s.avatar.cins)) S.avT.cins = ""; S.avSek = "yuz";
  return sheet(`<h3>Grup profilin</h3><p class="muted small" style="margin:-6px 0 0">Çalışma grubundaki arkadaşların seni bu karakterle ve takma adınla görür. Gerçek adın görünmez; ${KAMP() ? "Zekeriya Hoca" : "koçun"} her zaman görür.</p>
    <div class="avust"><div class="avprev salon" id="avprev"></div><label class="f" style="flex:1;min-width:0">Takma ad<input type="text" name="t" id="tk-ad" maxlength="16" value="${esc(cur)}" placeholder="ör. Kartal, Tıp2027"></label></div>
    <div id="avsecw"></div>
    <div class="err" id="serr"></div><div class="acts"><button type="button" class="btn" data-act="avrast">🎲 Rastgele</button><button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri">Kaydet</button></div>`,
    fd=>{ const t = String(fd.get("t")||"").replace(/\s+/g," ").trim(); if(!S.avT.cins) return sheetErr("Önce Kadın ya da Erkek seç."); if(t.length<2 || t.length>16) return sheetErr("Takma ad 2 ile 16 karakter arasında olmalı.");
      const al = [...GR.canli.values()].some(m=>[...m].some(([u,x])=>u!==S.me && trLow(x.takma||"")===trLow(t))) || ([...GR.list.values()].some(zekVar) && ZEK.some(z=>trLow(z[0])===trLow(t))); if(al) return sheetErr("Bu takma ad grubunda kullanılıyor, başka bir tane seç.");
      const av = {...S.avT}; delete av._sacSecildi; mutate(x=>{ x.takma = t; x.avatar = av; }); closeSheet(); render(); toast("Profilin kaydedildi"); }); }

/* Formdaki serbest alan yazısını SAY/EA/SÖZ'e çevir */
function alanTahmin(t){ const n = trLow(t); return /say/.test(n) ? "SAY" : /eşit|esit|\bea\b/.test(n) ? "EA" : /söz|soz/.test(n) ? "SÖZ" : ""; }
/* Ayarlar → Google Form bağlantısı: Apps Script kodunu hazırla */
let FORMKOD = null;
async function formKod(yenile){
  const out = $("#formKodOut"); if(out) out.innerHTML = `<p class="muted small">Hazırlanıyor…</p>`;
  try{ FORMKOD = await callFn("formAnahtari", {yenile:!!yenile}); }
  catch(e){ if(out) out.innerHTML = `<p class="err">Kod alınamadı: ${esc(e.message||e)}</p>`; return; }
  if(out) out.innerHTML = formKodHTML();
  if(yenile) toast("Yeni anahtar oluşturuldu. Formdaki kodu da güncellemelisin.");
}
/* Form bağlantısı sağlığı (koc/form: sonNabiz, sonBasvuru, tetikleyici) */
function formSaglik(){ const f = S.formDurum; if(!f || !f.sonNabiz) return {k:"yok"}; const saat = (Date.now() - Date.parse(f.sonNabiz))/36e5;
  if(f.tetikleyici === false) return {k:"kotu", saat, neden:"tetikleyici yok"};
  if(f.kontrol === false) return {k:"kotu", saat, neden:"yedek kontrol yok"}; return {k: saat > 36 ? "kotu" : "iyi", saat}; }
const saatYazi = h => h < 1 ? "1 saatten kısa süre önce" : h < 48 ? `${Math.floor(h)} saat önce` : `${Math.floor(h/24)} gün önce`;
function formDurumYazi(){ const d = formSaglik(); return d.k==="iyi" ? `Çalışıyor ✓ · son sinyal ${saatYazi(d.saat)}` : d.k==="kotu" ? `⚠️ Sorun var · ${d.neden || "son sinyal "+saatYazi(d.saat)}` : "Sinyal yok · kodu güncelle"; }
function formDurumKart(){ const d = formSaglik(), f = S.formDurum || {};
  if(d.k==="iyi") return `<div class="fdurum iyi">${icon("check","xs")} Bağlantı çalışıyor · son sinyal ${saatYazi(d.saat)}${f.sonBasvuru?` · son başvuru ${saatYazi((Date.now()-Date.parse(f.sonBasvuru))/36e5)}`:""}</div>`;
  if(d.k==="kotu") return `<div class="fdurum kotu">⚠️ ${d.neden==="tetikleyici yok" ? "Formdaki otomatik gönderme tetikleyicisi kapalı." : d.neden==="yedek kontrol yok" ? "Formdaki 10 dakikalık yedek kontrol kapalı." : `Formdan ${d.saat<48?Math.floor(d.saat)+" saattir":Math.floor(d.saat/24)+" gündür"} sinyal gelmedi.`} Apps Script'te <b>kur</b>'u yeniden çalıştır; kaçan başvurular için <b>sonBasvurulariAktar</b>.</div>`;
  return `<div class="fdurum">Formdaki kod henüz sinyal yollamıyor. Aşağıdan yeni kodu hazırlayıp forma yapıştır ve <b>kur</b>'u çalıştır.</div>`; }
function formKodHTML(){ if(!FORMKOD) return "";
  const kod = `// Zekacademy · Google Form → uygulama bildirimi
const ADRES = "${FORMKOD.url}";
const ANAHTAR = "${FORMKOD.anahtar}";

// Form gönderilince otomatik çalışır
function gonder(e) {
  yolla(e.response, false);
}

// Google bazen form tetikleyicisini atlar. Bu 10 dakikada bir kaçan başvuru var mı bakar
// ve varsa gönderir. Zaten ulaşmış olanlar sunucuda tekrar eklenmez, bildirim de tekrar gitmez.
function kontrol() {
  var p = PropertiesService.getScriptProperties();
  var son = Number(p.getProperty("sonKontrol")) || (Date.now() - 2 * 3600 * 1000);
  var simdi = Date.now();
  FormApp.getActiveForm().getResponses(new Date(son - 30 * 60 * 1000)).forEach(function (r) {
    Logger.log(r.getTimestamp() + " → " + yolla(r, false));
  });
  p.setProperty("sonKontrol", String(simdi));
  if (simdi - (Number(p.getProperty("sonNabiz")) || 0) > 6 * 3600 * 1000) { nabiz(); p.setProperty("sonNabiz", String(simdi)); }
}

// Uygulamaya "bağlantı çalışıyor" sinyali yollar (gelmezse koça uyarı gider)
function nabiz() {
  var adlar = ScriptApp.getProjectTriggers().map(function (t) { return t.getHandlerFunction(); });
  var r = UrlFetchApp.fetch(ADRES, { method: "post", contentType: "application/json", muteHttpExceptions: true,
    payload: JSON.stringify({ nabizAnahtar: ANAHTAR, nabiz: true,
      tetikleyici: adlar.indexOf("gonder") >= 0, kontrol: adlar.indexOf("kontrol") >= 0 }) });
  Logger.log("Sinyal: " + r.getResponseCode() + " " + r.getContentText());
}

function yolla(r, sessiz) {
  var cevaplar = r.getItemResponses().map(function (x) {
    var v = x.getResponse();
    return { s: x.getItem().getTitle(), c: Array.isArray(v) ? v.join(", ") : String(v) };
  });
  var cevap = UrlFetchApp.fetch(ADRES, {
    method: "post", contentType: "application/json", muteHttpExceptions: true,
    payload: JSON.stringify({ anahtar: ANAHTAR, cevaplar: cevaplar, eposta: r.getRespondentEmail(),
      zaman: r.getTimestamp().toISOString(), yanitId: r.getId(), sessiz: sessiz })
  });
  return cevap.getResponseCode() + " " + cevap.getContentText();
}

// 1) Önce bunu bir kez çalıştır: form gönderilince gonder() çalışsın, kontrol() 10 dakikada bir yedek baksın
function kur() {
  var tut = ["gonder", "nabiz", "kontrol"];
  ScriptApp.getProjectTriggers().forEach(function (t) { if (tut.indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("gonder").forForm(FormApp.getActiveForm()).onFormSubmit().create();
  ScriptApp.newTrigger("kontrol").timeBased().everyMinutes(10).create();
  PropertiesService.getScriptProperties().setProperty("sonKontrol", String(Date.now() - 3 * 24 * 3600 * 1000)); // ilk kontrolde son 3 günde kaçanlar bildirilir
  nabiz();
}

// 2) Formdaki son 13 başvuruyu uygulamaya aktarır (bildirim göndermeden).
//    İki kez çalıştırılsa da aynı başvuru tekrar eklenmez. Sayıyı değiştirebilirsin.
function sonBasvurulariAktar() {
  var KAC = 13;
  var hepsi = FormApp.getActiveForm().getResponses();
  hepsi.slice(-KAC).forEach(function (r) {
    Logger.log(r.getTimestamp() + " → " + yolla(r, true));
    Utilities.sleep(300);
  });
}

// 3) Denemek için: uygulamaya örnek bir başvuru gönderir
function deneme() {
  var r = UrlFetchApp.fetch(ADRES, {
    method: "post", contentType: "application/json", muteHttpExceptions: true,
    payload: JSON.stringify({ anahtar: ANAHTAR, deneme: true, cevaplar: [
      { s: "İsim Soyisim", c: "Deneme Başvuru" }, { s: "Telefon Numaranız", c: "0555 000 00 00" },
      { s: "Sınava hangi alandan gireceksiniz?", c: "Sayısal" }, { s: "Öncelikle hangi hizmete başvurduğumuzu netleştirelim", c: "Birebir Koçluk" } ] })
  });
  Logger.log(r.getResponseCode() + " " + r.getContentText());
}`;
  return `<ol class="small" style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px">
      <li>Google Form'u bilgisayarda düzenleme modunda aç → sağ üstteki <b>⋮</b> → <b>Apps Script</b> (Komut dosyası düzenleyici).</li>
      <li>Açılan sayfadaki her şeyi sil, aşağıdaki kodu yapıştır, <b>Kaydet</b>'e bas.</li>
      <li>Üstteki işlev listesinden <b>kur</b>'u seç → <b>Çalıştır</b>. (Kodu her güncellediğinde <b>kur</b>'u yeniden çalıştır.) Google izin isteyecek: hesabını seç → <b>Gelişmiş</b> → <b>Git (güvenli değil)</b> → <b>İzin ver</b>. Bu senin kendi kodun olduğu için çıkan bir uyarı.</li>
      <li>Denemek için <b>deneme</b>'yi seç → <b>Çalıştır</b>. Birkaç saniye içinde Bildirimler'de yeşil "Yeni başvuru" görünür.</li>
      <li>İstersen <b>sonBasvurulariAktar</b>'ı seç → <b>Çalıştır</b>: formdaki son 13 başvuru, bildirim göndermeden Başvurular'a eklenir.</li></ol>
    <pre class="kod" id="formKodPre">${esc(kod)}</pre>
    <div class="pills"><button class="btn sm pri" data-act="kopyala" data-hedef="formKodPre">${icon("copy","xs")} Kodu kopyala</button><button class="btn sm" data-act="formkod" data-v2="yenile">Anahtarı yenile</button></div>
    <p class="faint small" style="margin:0">Kodun içindeki anahtar gizlidir; kimseyle paylaşma. Paylaşırsan “Anahtarı yenile” de ve yeni kodu forma yapıştır.</p>`; }

/* ---------- Başvuru süreci (Google Form → WhatsApp adımları) ---------- */
const DEF_BMESAJ = {
  onay: "🎯 *Koçluk Başvurun Onaylandı, {Ad}!*\nSeninle derece odaklı, planlı bir yolculuğa başlıyoruz.🚀 ✨\n\nHaftalık çalışma programların *YKS Türkiye 8. si Zekeriya Ürünlü tarafından hazırlanacak.*\nSüreç boyunca tüm sorularını yanıtlayacak, her adımda yanında olacağım. 💬\n\n📌 *Süreçte neler var?*\n✅ Haftalık bire bir online görüşme 📅\n✅ Sınırsız WhatsApp desteği (soru, motivasyon, planlama, rehberlik) 📲 💡\n✅ Profesyonel Excel tabanlı online takip sistemi (her gün) 📊 🖥️\n✅ Türkiye 8. si, 26.sı, 67. si, 95. si ve 101. si olmuş Türkiye YKS derece rekortmeninin özel çalışma stratejileri 🎓 🔥\n✅ Tamamen kişiye özel planlama ve destek 📝 🎯\n\n*Koçluk süreci, ödemenin ardından resmen başlayacaktır.* 💳 ⏳\nÖdeme tamamlandıktan sonra ilk görüşme ve süreç takvimi seninle paylaşılacak. 📅 ✉️\n\nHedef net, yol planlı.\nHazırsan birlikte başlıyoruz! 💪 🚀",
  kontenjan: "📌 Kontenjan oldukça sınırlı olduğu için *gün içerisinde dönüş yapmanı* bekliyorum.  Hızlı olan kazanır. ⏳",
  iban: "TR40 0015 7000 0000 0158 6692 82",
  alici: "İNCİ AKDAĞ ÜRÜNLÜ",
  odemeNot: "*Not:* Ödemeyi yaptıktan sonra sürecimiz başlayacak inşallah🌹💐\n*Önemli:* Ödemelerin karışmaması için dekont iletmeniz rica olunur🌹💐",
};
const bmesaj = () => ({...DEF_BMESAJ, ...(S.settings.bmesaj||{})});
const BDURUM = [["yeni","Yeni"],["mesaj","Mesaj gönderildi"],["evet","Evet dedi"],["odeme","Ödeme bilgisi gitti"],["ogrenci","Öğrenci oldu"],["hayir","Vazgeçti"]];
const bdLabel = k => (BDURUM.find(x=>x[0]===k)||BDURUM[0])[1];
const ilkAd = n => { const a = String(n||"").trim().split(/\s+/)[0] || ""; return a ? a.charAt(0).toLocaleUpperCase("tr") + a.slice(1).toLocaleLowerCase("tr") : ""; };
const adSoyad = n => String(n||"").trim().split(/\s+/).filter(Boolean).map(w=>w.charAt(0).toLocaleUpperCase("tr")+w.slice(1).toLocaleLowerCase("tr")).join(" ");
function waNo(t){ let d = String(t||"").replace(/\D/g,""); if(d.startsWith("0")) d = "9"+d; else if(d.length===10 && d.startsWith("5")) d = "90"+d; return d; }
const waLink = (tel, text) => `https://wa.me/${waNo(tel)}?text=${encodeURIComponent(text)}`;
/* Öğrenciye giriş bilgileri mesajı */
function girisMesaj(x){ const ad = ilkAd(x.name), u = x.kullanici || "";
  return x.ilkSifre
    ? `Merhaba ${ad} 👋\nZekacademy koçluk uygulaman hazır!\n\n📲 Link: https://app.zekacademy.com\n👤 Kullanıcı adın: ${u}\n🔑 İlk şifren: 123456\n\nİlk girişte kendi şifreni belirleyeceksin. Uygulamayı telefonunun ana ekranına eklemeyi unutma; kurulum rehberini de gönderiyorum. Takıldığın yerde bana yaz.`
    : `Merhaba ${ad} 👋\nZekacademy uygulamasına giriş bilgilerin:\n\n📲 Link: https://app.zekacademy.com\n👤 Kullanıcı adın: ${u}\n🔑 Şifren: kendi belirlediğin şifre\n\nŞifreni unuttuysan bana yaz, sıfırlayayım.`; }
function girisSatir(id, x){ const cn = S.cnotes.get(id)||{}, g = cn.girisGonderildi;
  return `<div class="grrow"><div style="min-width:0;flex:1"><b>${esc(x.name)}</b><div class="small muted">@${esc(x.kullanici||"—")} · ${x.ilkSifre?`<span style="color:var(--warn);font-weight:700">ilk şifre 123456</span>`:`<span style="color:var(--good);font-weight:700">kendi şifresini belirledi</span>`}${g?` · <span class="faint">gönderildi ${shortDate(g.slice(0,10))}</span>`:""}</div></div>
    ${x.tel?`<a class="btn sm ${g?"":"pri"}" href="${esc(waLink(x.tel, girisMesaj(x)))}" target="_blank" rel="noopener" data-act="girisgonder" data-id="${id}">${icon("chat","xs")} WhatsApp</a>`:`<span class="faint small">telefon yok</span>`}</div>`; }
const doldur = (t, n) => String(t).replace(/\{Ad\}/g, ilkAd(n.name)).replace(/\{AdSoyad\}/g, adSoyad(n.name));
function bSet(id, fn){ const n = S.notifs.get(id); if(!n) return; fn(n); n.adim = {...(n.adim||{})}; S.notifs.set(id, n); persistDoc("notifs", id, 200); }
/* Fotoğraf: settings/foto (Ayarlar'dan yüklenir) */
let FOTO = undefined;
function fotoYukle(){ if(FOTO !== undefined) return Promise.resolve(FOTO);
  const r = doc(fdb,"settings","foto"); return getDocFromServer(r).catch(()=>getDoc(r)).then(sn=>{ FOTO = sn.exists() ? (sn.data().data || null) : null; return FOTO; }).catch(()=>{ FOTO = null; return null; }); }
async function fotoKaydet(file){
  const img = await new Promise((res,rej)=>{ const i = new Image(); i.onload=()=>res(i); i.onerror=rej; i.src = URL.createObjectURL(file); });
  const max = 1080, k = Math.min(1, max/Math.max(img.width, img.height)), c = document.createElement("canvas");
  c.width = Math.round(img.width*k); c.height = Math.round(img.height*k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  let q = .85, data = c.toDataURL("image/jpeg", q); while(data.length > 700000 && q > .4){ q -= .1; data = c.toDataURL("image/jpeg", q); }
  await setDoc(doc(fdb,"settings","foto"), {data, at:nowISO()}); FOTO = data; }
async function fotoDosya(){ const d = await fotoYukle(); if(!d) return null; const b = await (await fetch(d)).blob(); return new File([b], "zekacademy.jpg", {type:"image/jpeg"}); }
function rehberKart(n){ const ad = `${adSoyad(n.name)} Koçluk`, tel = "+"+waNo(n.tel);
  const v = ["BEGIN:VCARD","VERSION:3.0",`N:Koçluk;${adSoyad(n.name)};;;`,`FN:${ad}`,`TEL;TYPE=CELL:${tel}`, n.eposta?`EMAIL:${n.eposta}`:"", "NOTE:Zekacademy başvurusu","END:VCARD"].filter(Boolean).join("\r\n");
  return new File([v], `${ad}.vcf`, {type:"text/vcard"}); }
async function rehbereKaydet(id){ const n = S.notifs.get(id); if(!n) return; const f = rehberKart(n);
  try{ if(navigator.canShare && navigator.canShare({files:[f]}) && /android|iphone|ipad/i.test(navigator.userAgent)){ await navigator.share({files:[f], title:f.name}); } else throw 0; }
  catch(e){ if(e && e.name==="AbortError") return; const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }
  bSet(id, x=>{ x.adim = {...(x.adim||{}), rehber:nowISO()}; }); render(); toast("Kişi kartı açıldı: “Kaydet”e dokun"); }
async function onayGonder(id){ const n = S.notifs.get(id); if(!n) return; const text = doldur(bmesaj().onay, n);
  try{ await navigator.clipboard.writeText(text); }catch(_){}
  const f = await fotoDosya().catch(()=>null);
  const mobil = /android|iphone|ipad/i.test(navigator.userAgent);
  if(f && mobil && navigator.canShare && navigator.canShare({files:[f], text})){
    try{ await navigator.share({files:[f], text}); }catch(e){ if(e && e.name==="AbortError") return; }
  } else {
    let panoda = false;
    if(f && window.ClipboardItem && navigator.clipboard && navigator.clipboard.write){ try{ /* bilgisayarda: fotoğrafı panoya al, WhatsApp'ta yapıştır */
      const bmp = await createImageBitmap(f), c = document.createElement("canvas"); c.width = bmp.width; c.height = bmp.height; c.getContext("2d").drawImage(bmp,0,0);
      const png = await new Promise(r=>c.toBlob(r,"image/png")); await navigator.clipboard.write([new ClipboardItem({"image/png": png})]); panoda = true; }catch(_){} }
    window.open(waLink(n.tel, text), "_blank");
    toast(!f ? "Fotoğraf yüklenmemiş; sadece mesaj açıldı (Ayarlar → Başvuru mesajları)" : panoda ? "Mesaj hazır. Fotoğraf panoda: WhatsApp'ta önce Ctrl+V ile yapıştır" : "Mesaj açıldı; fotoğrafı ayrıca eklemelisin"); }
  bSet(id, x=>{ x.adim = {...(x.adim||{}), onay:nowISO()}; if(!x.durum || x.durum==="yeni") x.durum = "mesaj"; }); render(); }
function metinGonder(id, ne){ const n = S.notifs.get(id); if(!n) return; const m = bmesaj();
  const text = ne==="kontenjan" ? doldur(m.kontenjan, n) : ne==="iban" ? m.iban : doldur(`${m.iban}\n${m.alici}\n\n${m.odemeNot}`, n);
  window.open(waLink(n.tel, text), "_blank");
  bSet(id, x=>{ x.adim = {...(x.adim||{}), [ne==="iban"?"odeme":ne]:nowISO()}; if(ne!=="kontenjan" && ["yeni","mesaj","evet"].includes(x.durum||"yeni")) x.durum = "odeme"; else if(ne==="kontenjan" && (!x.durum || x.durum==="yeni")) x.durum = "mesaj"; }); render(); }
function cBasvuru(){
  const all = [...S.notifs.entries()].filter(([,n])=>n.type==="basvuru").sort((a,b)=>a[1].at<b[1].at?1:-1);
  const tab = S.btab || "aktif", grp = {aktif:x=>!["ogrenci","hayir"].includes(x.durum||"yeni"), ogrenci:x=>x.durum==="ogrenci", hayir:x=>x.durum==="hayir"};
  const list = all.filter(([,n])=>grp[tab](n)), cnt = k => all.filter(([,n])=>grp[k](n)).length;
  const step = (done, no, title, body, btns) => `<div class="bstep ${done?"done":""}"><span class="bno">${done?icon("check","xs"):no}</span><div style="min-width:0;flex:1"><b>${title}</b>${body?`<div class="small muted">${body}</div>`:""}<div class="pills" style="margin-top:6px">${btns}</div></div></div>`;
  const card = ([id,n]) => { const a = n.adim||{}, d = n.durum||"yeni", tel = n.tel;
    return `<div class="bcard b-${d}"><div class="bhead"><span class="av">${esc(initials(n.name||"?"))}</span><div style="min-width:0;flex:1"><b>${esc(adSoyad(n.name)||"İsimsiz")}</b>${n.deneme?` <span class="pill">deneme</span>`:""}<div class="small muted">${esc([n.hizmet, n.alan, tel].filter(Boolean).join(" · "))} · ${ago(n.at)}</div></div><span class="bdur">${bdLabel(d)}</span></div>
      ${d==="ogrenci" && n.sid && S.students.has(n.sid) ? `<div class="pills" style="margin-top:8px"><button class="btn sm" data-act="open" data-id="${n.sid}">${icon("user","xs")} Öğrenci sayfası</button><button class="btn sm ${gorusmesiVar(n.sid)?"":"pri"}" data-act="sheet" data-v="gplan" data-sid="${n.sid}">${icon("clock","xs")} ${gorusmesiVar(n.sid)?"Görüşme planla":"İlk görüşmeyi planla"}</button></div>` : ""}
      ${d==="ogrenci"||d==="hayir" ? "" : `<div class="bsteps">
        ${step(a.rehber, 1, "Rehbere kaydet", `“${esc(adSoyad(n.name))} Koçluk” olarak`, `<button class="btn sm" data-act="brehber" data-id="${id}" ${tel?"":"disabled"}>${icon("user","xs")} Kişi kartını aç</button>`)}
        ${step(a.onay, 2, "Onay mesajı", "Fotoğraf + “Koçluk Başvurun Onaylandı” mesajı", `<button class="btn sm ${a.onay?"":"pri"}" data-act="bonay" data-id="${id}" ${tel?"":"disabled"}>WhatsApp'ta gönder</button>`)}
        ${step(a.kontenjan, 3, "Kontenjan mesajı", "", `<button class="btn sm ${a.onay&&!a.kontenjan?"pri":""}" data-act="bmetin" data-v="kontenjan" data-id="${id}" ${tel?"":"disabled"}>WhatsApp'ta gönder</button>`)}
        ${step(d==="evet"||d==="odeme", 4, "Anket", "Anketi WhatsApp'tan sen ekle, cevabı burada işaretle", `<button class="btn sm ${d==="evet"||d==="odeme"?"pri":""}" data-act="bdurum" data-v="evet" data-id="${id}">Evet dedi</button><button class="btn sm" data-act="bdurum" data-v="hayir" data-id="${id}">Hayır dedi</button>`)}
        ${step(a.odeme, 5, "Ödeme bilgisi", "IBAN, alıcı adı ve dekont notu", `<button class="btn sm ${d==="evet"?"pri":""}" data-act="bmetin" data-v="odeme" data-id="${id}" ${tel?"":"disabled"}>WhatsApp'ta gönder</button><button class="btn sm" data-act="bmetin" data-v="iban" data-id="${id}" ${tel?"":"disabled"}>Sadece IBAN</button>`)}
        ${step(false, 6, "Ödeme geldi", "Öğrenci hesabını aç; ödeme takibi bugünden başlar", `<button class="btn sm ${d==="odeme"?"pri":""}" data-act="sheet" data-v="ogrenci" data-bid="${id}" data-name="${esc(adSoyad(n.name))}" data-alan="${esc(n.alan||"")}">${icon("plus","xs")} Öğrenci hesabı aç</button><button class="btn sm" data-act="sheet" data-v="gplan" data-bid="${id}" data-ad="${esc(adSoyad(n.name))}">${icon("clock","xs")} İlk görüşmeyi planla</button>`)}
      </div>`}
      <details class="bmore"><summary>Form cevapları ve diğer</summary>${(n.cevaplar||[]).length?`<dl>${n.cevaplar.map(x=>`<dt>${esc(x.s)}</dt><dd>${esc(x.c||"—")}</dd>`).join("")}</dl>`:""}
        <div class="pills" style="margin-top:8px">${d==="hayir"||d==="ogrenci"?`<button class="btn sm" data-act="bdurum" data-v="yeni" data-id="${id}">Aktife geri al</button>`:`<button class="btn sm" data-act="bdurum" data-v="hayir" data-id="${id}">Vazgeçti</button>`}<button class="btn sm danger" data-act="nsil" data-id="${id}">Başvuruyu sil</button></div></details></div>`; };
  return `${topbar(`<h1 class="ttl">Başvurular</h1>`, `<button class="iconbtn" data-act="sheet" data-v="bdeneme" aria-label="Deneme başvurusu">${icon("plus")}</button>`, `<button class="iconbtn" data-act="go" data-v="daha" aria-label="Geri">${icon("back")}</button>`)}
  <div class="page wide">
    ${(b=>b.length?`<p class="muted small" style="margin:0">Bu ay ${b.filter(n=>String(n.at).slice(0,7)===today().slice(0,7)).length} başvuru · toplam ${b.length} başvurudan ${b.filter(n=>n.durum==="ogrenci").length} öğrenci (%${Math.round(b.filter(n=>n.durum==="ogrenci").length/b.length*100)})</p>`:"")([...S.notifs.values()].filter(n=>n.type==="basvuru" && !n.deneme))}
    <div class="seg">${[["aktif","Süreçte"],["ogrenci","Öğrenci oldu"],["hayir","Vazgeçti"]].map(([k,l])=>`<button data-act="btab" data-v="${k}" aria-pressed="${tab===k}">${l} <span class="num faint">${cnt(k)}</span></button>`).join("")}</div>
    ${list.length ? list.map(card).join("") : `<div class="card"><div class="empty">${tab==="aktif"?"Süreçte başvuru yok. Google Form doldurulunca burada görünür. Sağ üstteki + ile kendine deneme başvurusu oluşturabilirsin.":"Burada henüz kimse yok."}</div></div>`}
    <p class="faint small" style="text-align:center">Mesajları Ayarlar → Başvuru mesajları'ndan değiştirebilirsin. {Ad} yazan yere öğrencinin adı gelir.</p>
  </div>`;
}

/* ---------- Görüşme planlayıcı (koça özel; gorusmeler/{id} + coachNotes/{uid}.duzen) ---------- */
const SURE_SEANS = 15, SURE_ILK = 30;
const hmTo = t => { const [h,m] = String(t||"0:0").split(":").map(Number); return h*60+(m||0); };
const toHm = m => String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const duzenOf = id => (S.cnotes.get(id)||{}).duzen || null;
/* Seans günü: elle seçildiyse o gün, yoksa öğrencinin program döngüsünün başladığı gün (Yeni görüşme ile kayarsa seans da kayar) */
/* Koçluk paketleri (ayarlardan düzenlenir). tur: "seans" = haftalık birebir görüşme, "whatsapp" = ilk görüşme + haftalık rapor */
const DEF_PAKET = [{k:"super", n:"Premium Koçluk", tur:"seans", fiyat:6900}, {k:"whatsapp", n:"Uygulama Koçluğu", tur:"whatsapp", fiyat:3900}, {k:"serbest", n:"Serbest Paket", tur:"seans", fiyat:null}]; /* Serbest: istisnalar için, ücret öğrenci başı ödeme planından elle girilir */ /* 21 Kasım 2026 fiyatları; mevcut öğrenciler ödeme planlarındaki tutarla devam eder */
function paketOf(x){ const L = cfg().paketler; if(!x) return L[0];
  return L.find(p=>p.k===x.paket) || (x.paket==="whatsapp" ? L.find(p=>p.tur==="whatsapp") : L.find(p=>p.tur!=="whatsapp")) || L[0]; }
const isWA = x => !!x && paketOf(x)?.tur==="whatsapp";
/* Ödeme tutarına göre paket önerisi: fiyatı tutan paket; yoksa en ucuz seans paketinin altındaysa WhatsApp paketi */
function paketTahmin(id){ const L = cfg().paketler, tu = num(odemeOf(id)?.tutar); if(tu==null) return null;
  const tam = L.find(p=>num(p.fiyat)===tu); if(tam) return tam;
  const sMin = Math.min(...L.filter(p=>p.tur!=="whatsapp" && num(p.fiyat)!=null).map(p=>num(p.fiyat)));
  return tu < sMin ? L.find(p=>p.tur==="whatsapp") : L.find(p=>p.tur!=="whatsapp"); }
function paketOzet(){ const L = cfg().paketler, m = new Map(L.map(p=>[p.k, {p, n:0, tl:0}]));
  S.students.forEach((x,id)=>{ const r = m.get(paketOf(x).k); if(!r) return; r.n++; const o = odemeOf(id); r.tl += num(o?.tutar) ?? num(r.p.fiyat) ?? 0; });
  return [...m.values()]; }
/* Görüşmesiz: koç bu öğrencinin seanslarını takvimine almıyor (ör. başkası görüşüyor); öğrencinin başka hiçbir şeyi değişmez */
const gorusmesiz = sid => !!(S.cnotes.get(sid)||{}).gorusmesiz;
function gorusmesizYap(sid, on){ const cn = {...(S.cnotes.get(sid)||{})}; if(on) cn.gorusmesiz = nowISO(); else delete cn.gorusmesiz; S.cnotes.set(sid, cn); persistDoc("coachNotes", sid, 0); }
function seansGunu(sid, d){ if(gorusmesiz(sid)) return false; const z = duzenOf(sid), x = S.students.get(sid);
  if(isWA(x)){ if(z && z.gun!=null && z.gun!=="") return z.gun===dIdx(d); return pStart(x, d)===d; } /* WhatsApp paketi: döngü gününde haftalık rapor, saat yok */
  const o = sonSaat(sid, d); if(o) return dIdx(o.tarih)===dIdx(d); /* geçen hafta(lar)daki son görüşme hangi gündeyse bu hafta da o gün */
  if(!z) return false; const gunVar = z.gun!=null && z.gun!=="";
  if(!z.saat) return gunVar && z.gun===dIdx(d); /* saati henüz girilmemiş: günü belli, listede "saat yok" olarak görünür */
  if(gunVar) return z.gun===dIdx(d);
  return !!x && pStart(x, d)===d; }
/* Öğrencinin önceki haftalardaki en son görüşmesi: yeni hafta onun gününü ve saatini devralır ("Sadece bu hafta" denenler ve düzen değiştikten önceki kayıtlar hariç) */
function sonSaat(sid, d){ const z = duzenOf(sid) || {}, w = monday(d); let son = null;
  S.gorus.forEach(g=>{ if(g.sid!==sid || g.tek || !g.saat || !g.tarih || g.durum==="iptal" || g.tur==="ilk" || g.tur==="rapor" || (g.kaynak!=="duzen" && g.tur!=="seans")) return;
    if((g.hafta || monday(g.tarih)) >= w || (z.degis && w >= monday(z.degis) && g.tarih < z.degis)) return;
    if(!son || g.tarih > son.tarih) son = g; });
  return son; }
function sanalKayit(sid, d){ const x = S.students.get(sid), z = duzenOf(sid) || {};
  if(isWA(x)) return {sid, ad:x?.name||"", tarih:d, hafta:monday(d), saat:null, sure:0, tur:"rapor", durum:"planli", kaynak:"duzen"};
  const o = sonSaat(sid, d), aktar = !!o && o.saat!==z.saat;
  return {sid, ad:x?.name||"", tarih:d, hafta:monday(d), saat:(o&&o.saat)||z.saat||null, sure:(o&&o.sure)||z.sure||SURE_SEANS, tur:"seans", durum:"planli", kaynak:"duzen", ...(aktar?{aktar:true}:{})}; }
const saatSira = g => g.saat ? hmTo(g.saat) : 99999;
/* Öğrencinin şu an geçerli görüşme günü: geçen haftaların son görüşmesi, yoksa düzende seçilen gün, o da yoksa program döngüsünün günü */
function gecerliGun(sid){ const z = duzenOf(sid) || {}, x = S.students.get(sid);
  const o = isWA(x) ? null : sonSaat(sid, today()); if(o) return dIdx(o.tarih);
  return z.gun!=null && z.gun!=="" ? +z.gun : otoGun(sid); }
/* "Otomatik gün" kaldırıldı: günü boş olan düzenlere bir kez, şu an göründüğü gün yazılır (sonra hiç kaymaz) */
function duzenSabitle(){ S.students.forEach((x,sid)=>{ const z = duzenOf(sid); if(!z || (z.gun!=null && z.gun!=="")) return; if(!isWA(x) && !z.saat) return;
  const cn = {...(S.cnotes.get(sid)||{})}; cn.duzen = {...z, gun: gecerliGun(sid)}; S.cnotes.set(sid, cn); persistDoc("coachNotes", sid, 300); }); }
function otoGun(sid){ const x = S.students.get(sid); return x ? dIdx(curStart(x)) : 0; }
/* Bir günün görüşmeleri: kayıtlı olanlar + haftalık düzenden gelenler (o hafta için ayrıca kaydı yoksa) */
function gunGorusme(d){
  const real = [...S.gorus.entries()].filter(([,g])=>g.tarih===d && !(g.sid && gorusmesiz(g.sid) && g.durum!=="yapildi")).map(([id,g])=>({...g, id}));
  const w = monday(d), virt = [];
  S.students.forEach((x,sid)=>{ const z = duzenOf(sid); if(!seansGunu(sid, d) || (z && z.bas && d < z.bas)) return;
    if([...S.gorus.values()].some(g=>g.sid===sid && (g.kaynak==="duzen" || g.tur==="seans") && (g.hafta || monday(g.tarih))===w)) return;
    virt.push({id:"v:"+sid+":"+d, sanal:true, ...sanalKayit(sid, d)}); });
  const all = [...real, ...virt].sort((a,b)=>saatSira(a)-saatSira(b) || (a.ad||"").localeCompare(b.ad||"","tr"));
  const akt = all.filter(g=>g.durum!=="iptal" && g.tur!=="rapor" && g.saat);
  akt.forEach(g=>{ const a = hmTo(g.saat), b = a+(g.sure||15); g.cakisma = akt.some(h=>h!==g && hmTo(h.saat) < b && hmTo(h.saat)+(h.sure||15) > a); });
  return all; }
/* Öğrencinin sıradaki görüşmesi (4 hafta içinde, haftalık düzenden gelenler dahil) */
function siradakiGorusme(sid){ const t = today(); for(let i=0;i<28;i++){ const g = gunGorusme(addDays(t,i)).find(x=>x.sid===sid && x.durum==="planli" && x.tur!=="rapor"); if(g) return g; } return null; }
const gorusmesiVar = sid => [...S.gorus.values()].some(g=>g.sid===sid) || !!duzenOf(sid)?.saat;
function gorusmeKart(sid){ const x = S.students.get(sid); if(!x) return ""; if(gorusmesiz(sid)) return `<div class="card gkart"><div class="sech"><h3>${icon("clock","sm")} Görüşme</h3><span class="pill">Görüşme listesinde değil</span></div><p class="small muted" style="margin:6px 0 10px">Bu öğrencinin seansları Görüşmeler sayfanda görünmez. Öğrencinin programı ve diğer her şeyi aynen devam eder.</p><div class="pills"><button class="btn sm pri" data-act="gorusmeli" data-v="${esc(sid)}">${icon("plus","xs")} Görüşmelere geri ekle</button></div></div>`; const g = siradakiGorusme(sid), z = duzenOf(sid), ilk = !gorusmesiVar(sid) && !g;
  const duz = z && z.saat && z.gun!=null && z.gun!=="" ? `Her hafta ${GUN[z.gun]} ${z.saat}` : "";
  const ust = g ? `<b>${g.tur==="ilk"?"İlk görüşme":"Sıradaki görüşme"}:</b> ${GUN[dIdx(g.tarih)]}, ${trDate(g.tarih)}${g.saat?` · ${g.saat}`:` · <span style="color:var(--bad)">saat yok</span>`}`
    : ilk ? `<b>İlk görüşme henüz planlanmadı.</b>` : `<span class="muted">Önümüzdeki 4 haftada planlı görüşme yok.</span>`;
  return `<div class="card gkart"><div class="sech"><h3>${icon("clock","sm")} Görüşme</h3>${duz?`<span class="pill">${esc(duz)}</span>`:""}</div>
    <p class="small" style="margin:6px 0 10px">${ust}</p>
    <div class="pills">${g?`<button class="btn sm" data-act="gmod" data-v="${g.id}">Görüşmeyi aç</button>`:""}<button class="btn sm ${g?"":"pri"}" data-act="sheet" data-v="gplan" data-sid="${sid}">${icon("plus","xs")} ${ilk?"İlk görüşmeyi planla":"Görüşme planla"}</button><button class="btn sm" data-act="gorusmesiz" data-v="${esc(sid)}">Görüşmelerden çıkar</button></div></div>`; }
function gorusAd(g){ return g.sid && S.students.has(g.sid) ? S.students.get(g.sid).name : (g.ad || "İsimsiz"); }
/* Sanal (düzenden gelen) görüşmeyi gerçek kayda çevirir */
function gorusGercek(id){ if(!id.startsWith("v:")) return id; const [,sid,d] = id.split(":"); const z = duzenOf(sid) || {};
  const var_ = [...S.gorus.entries()].find(([,g])=>g.sid===sid && g.kaynak==="duzen" && (g.hafta || monday(g.tarih))===monday(d)); if(var_) return var_[0];
  const nid = uid(), k = sanalKayit(sid, d); delete k.aktar; S.gorus.set(nid, k); persistDoc("gorusmeler", nid, 0); return nid; }
function gorusSet(id, fn){ const rid = gorusGercek(id); const g = {...S.gorus.get(rid)}; fn(g); S.gorus.set(rid, g); persistDoc("gorusmeler", rid, 200); return rid; }
function cGorusme(){
  const t = today(), d = S.gday || t, w = monday(d), days = [0,1,2,3,4,5,6].map(i=>addDays(w,i));
  const tum = gunGorusme(d), list = tum.filter(g=>g.tur!=="rapor"), rap = tum.filter(g=>g.tur==="rapor"), akt = list.filter(g=>g.durum!=="iptal" && g.saat), top = akt.reduce((a,g)=>a+(g.sure||15),0);
  const rows = []; let son = null;
  list.forEach(g=>{ const a = hmTo(g.saat); if(g.saat && son!=null && g.durum!=="iptal" && a - son >= 15) rows.push(`<div class="gbos">Boş · ${toHm(son)} – ${g.saat} <span>${a-son} dk</span></div>`);
    if(g.saat && g.durum!=="iptal") son = Math.max(son??0, a+(g.sure||15));
    const ilk = g.tur==="ilk", dur = g.durum;
    rows.push(`<div class="grow g-${dur} ${g.cakisma?"g-cak":""} ${ilk?"g-ilk":""}"><div class="gsaat">${g.saat?`<b class="num">${g.saat}</b><span class="num">${toHm(a+(g.sure||15))}</span>`:`<b>—</b><span>saat yok</span>`}</div>
      <div style="min-width:0;flex:1;cursor:pointer" data-act="gmod" data-v="${g.id}" role="button" tabindex="0"><b>${esc(gorusAd(g))}</b><div class="gmeta"><span class="gtag">${ilk?"İlk görüşme":"Seans"} · ${g.sure||15} dk</span>${g.sanal||g.kaynak==="duzen"?`<span class="faint">${g.aktar?"geçen haftanın saati":g.tek?"sadece bu hafta":"her hafta"}</span>`:""}${!g.saat?`<span class="gwarn">Saati gir</span>`:""}${g.cakisma?`<span class="gwarn">Çakışıyor</span>`:""}${dur==="yapildi"?`<span class="gok">Yapıldı</span>`:dur==="gelmedi"?`<span class="gwarn">Gelmedi</span>`:dur==="iptal"?`<span class="faint">İptal</span>`:""}</div>${g.not?`<div class="small muted" style="margin-top:4px">${esc(g.not)}</div>`:""}</div>
      <div class="gact">${g.sid&&S.students.has(g.sid)?`<button class="iconbtn sm wa" data-act="sheet" data-v="wa" data-sid="${g.sid}" aria-label="WhatsApp">${icon("chat","sm")}</button>`:""}<button class="iconbtn sm ${dur==="yapildi"?"on":""}" data-act="gdurum" data-id="${g.id}" data-v="${dur==="yapildi"?"planli":"yapildi"}" aria-label="Yapıldı">${icon("check","sm")}</button><button class="iconbtn sm" data-act="sheet" data-v="gplan" data-id="${g.id}" aria-label="Düzenle">${icon("edit","sm")}</button></div></div>`); });
  return `${topbar(`<h1 class="ttl">Görüşmeler</h1>`, `<button class="iconbtn" data-act="sheet" data-v="gplan" data-d="${d}" aria-label="Görüşme ekle">${icon("plus")}</button>`)}
  <div class="page wide">
    <div class="wknav"><button class="iconbtn" data-act="gwk" data-d="-7" aria-label="Önceki hafta">${icon("back","sm")}</button><b>${shortDate(w)} – ${shortDate(addDays(w,6))}${w===monday(t)?` <span class="pill ac">Bu hafta</span>`:""}</b><button class="iconbtn" data-act="gwk" data-d="7" aria-label="Sonraki hafta">${icon("chev","sm")}</button></div>
    <div class="gdays">${days.map(x=>{ const l = gunGorusme(x).filter(g=>g.durum!=="iptal"), c = l.some(g=>g.cakisma);
      return `<button class="gday ${x===t?"today":""}" data-act="gday" data-v="${x}" aria-pressed="${x===d}"><span>${GUNK[dIdx(x)]}</span><b class="num">${dNum(x)}</b><em class="num">${l.length||""}</em>${c?`<i></i>`:""}</button>`; }).join("")}</div>
    <div class="card"><div class="sech"><h3>${GUN[dIdx(d)]}, ${trDate(d)}</h3><span class="faint small">${akt.length?`${akt.length} görüşme · ${fmtMin(top)}${akt.length?` · ${akt[0].saat}–${toHm(Math.max(...akt.map(g=>hmTo(g.saat)+(g.sure||15))))}`:""}`:""}${list.some(g=>g.durum!=="iptal" && !g.saat)?`${akt.length?" · ":""}${list.filter(g=>g.durum!=="iptal" && !g.saat).length} kişinin saati yok`:akt.length?"":"Görüşme yok"}</span></div>
      <div class="glist">${rows.join("") || `<div class="empty">Bu gün için görüşme yok. Sağ üstteki + ile ekleyebilir ya da öğrencilere haftalık düzen verebilirsin.</div>`}</div></div>
    ${rap.length?`<div class="card"><div class="sech"><h3>${icon("chat","sm")} Haftalık raporlar · WhatsApp</h3><span class="faint small">${rap.filter(g=>g.durum==="yapildi").length}/${rap.length} geldi</span></div>
      <div class="glist">${rap.map(g=>`<div class="grow g-${g.durum} rap"><div style="min-width:0;flex:1;cursor:pointer" data-act="gmod" data-v="${g.id}" role="button" tabindex="0"><b>${esc(gorusAd(g))}</b><div class="gmeta"><span class="gtag">Rapor günü</span>${g.durum==="yapildi"?`<span class="gok">Rapor geldi</span>`:g.durum==="gelmedi"?`<span class="gwarn">Gelmedi</span>`:`<span class="faint">Bekleniyor</span>`}</div>${g.not?`<div class="small muted" style="margin-top:4px">${esc(g.not)}</div>`:""}</div>
        <div class="gact"><button class="iconbtn sm ${g.durum==="yapildi"?"on":""}" data-act="gdurum" data-id="${g.id}" data-v="${g.durum==="yapildi"?"planli":"yapildi"}" aria-label="Rapor geldi">${icon("check","sm")}</button>${waBtn(g.sid,true).replace("WhatsApp","")}</div></div>`).join("")}</div></div>`:""}
    ${(()=>{ const L = [...S.students.entries()].filter(([id,x])=>!x.silindi && gorusmesiz(id)).sort((a,b)=>(a[1].name||"").localeCompare(b[1].name||"","tr"));
      return L.length ? `<div class="card"><div class="sech"><h3>Görüşme listesinde olmayanlar</h3><span class="faint small">${L.length} öğrenci</span></div><p class="muted small" style="margin:4px 0 8px">Bunların seansları takviminde görünmez; programları ve diğer her şey aynen devam eder.</p><div class="pills">${L.map(([id,x])=>`<button class="btn sm" data-act="gorusmeli" data-v="${esc(id)}" title="Görüşmelere geri ekle">${icon("plus","xs")} ${esc(x.name||"")}</button>`).join("")}</div></div>` : ""; })()}
    <div class="card"><div class="sech"><h3>Haftalık düzen</h3><button class="btn sm" data-act="sheet" data-v="duzen">Düzenle</button></div>
      <p class="muted small" style="margin:6px 0 0">Seans günü öğrencinin program döngüsünden otomatik gelir (son görüşme günü); sen sadece saati girersin.</p></div>
    <p class="faint small" style="text-align:center">Seans ${SURE_SEANS} dk, ilk görüşme ${SURE_ILK} dk. Bu sayfayı sadece sen görürsün.</p>
  </div>`;
}

/* ---------- Kitaplığım: adım adım çözümlü soru bankaları; konu PDF'i indirirken öğrencinin adıyla damgalanır ---------- */
const KITAPLAR = [{kod:"tyt-mat", ad:"TYT Matematik", renk:"#1F6FD8"}, {kod:"tyt-fiz", ad:"TYT Fizik", renk:"#1F9D49"}, {kod:"tyt-kim", ad:"TYT Kimya", renk:"#7A3FE0"}, {kod:"tyt-bio", ad:"TYT Biyoloji", renk:"#0FA39A"},
  {kod:"tyt-fiz-konu", ad:"TYT Fizik Konu Anlatımı", renk:"#1F9D49", tur:"konu"}, {kod:"tyt-kim-konu", ad:"TYT Kimya Konu Anlatımı", renk:"#7A3FE0", tur:"konu"}, {kod:"tyt-bio-konu", ad:"TYT Biyoloji Konu Anlatımı", renk:"#0FA39A", tur:"konu"}, {kod:"tyt-mat-konu", ad:"TYT Matematik Konu Anlatımı", renk:"#1F6FD8", tur:"konu"}, {kod:"geo-konu", ad:"TYT-AYT Geometri Konu Anlatımı", renk:"#C42F7A", tur:"konu"}, {kod:"tyt-tar-konu", ad:"TYT Tarih Hızlı Tekrar", renk:"#9C4A26", tur:"konu"}, {kod:"tyt-cog-konu", ad:"TYT Coğrafya Hızlı Tekrar", renk:"#0E6E8C", tur:"konu"}, {kod:"tyt-fel-konu", ad:"TYT Felsefe Hızlı Tekrar", renk:"#8E3B8E", tur:"konu"}, {kod:"tyt-din-konu", ad:"TYT Din Kültürü Hızlı Tekrar", renk:"#2F7D5B", tur:"konu"}];
const kitapAlt = k => k.tur==="konu" ? "Full hızlı tekrar · konu anlatımı" : "Adım adım çözümlü soru bankası";
const KT = { man:{}, yuk:{}, durum:null, ilerle:"" };
function kitapMan(kod){ if(KT.man[kod]) return KT.man[kod]; if(KT.yuk[kod]) return null; KT.yuk[kod] = fetch(`/kitaplar/${kod}.json`).then(r=>r.json()).then(m=>{ KT.man[kod] = m; render(); }).catch(()=>{ delete KT.yuk[kod]; }); return null; }
const kitapIndi = (kod, dosya) => { try{ return !!localStorage.getItem(`zk-kt-${kod}/${dosya}`); }catch(e){ return false; } };
function kitapKart(){ return `<button class="card ktkart" data-act="go" data-v="kitap"><span class="ktkap">${KITAPLAR.slice(0,5).map(k=>`<img src="/kitaplar/${k.kod}.webp" alt="" loading="lazy">`).join("")}</span><span style="min-width:0;flex:1"><b>Kitaplığım</b><small class="muted">Soru bankaları ve konu anlatımları · uygulamada aç</small></span>${icon("chev","sm")}</button>`; }
function pKitap(){ const kod = S.kitapKod, k = KITAPLAR.find(x=>x.kod===kod);
  if(!k) return `${topbar(`<h1 class="ttl">Kitaplığım</h1>`, "", `<button class="iconbtn" data-act="go" data-v="${A()?"daha":"ders"}" aria-label="Geri">${icon("back")}</button>`)}<div class="page">
    <p class="muted small" style="margin:0 4px 10px">Soru bankaların ve konu anlatım kitapların. Her konu uygulamanın içinde açılır.</p>
    ${[["","Soru bankaları"],["konu","Konu anlatımları"]].map(([tur,bas])=>`<h3 class="small" style="margin:14px 4px 8px">${bas}</h3><div class="ktgrid">${KITAPLAR.filter(x=>(x.tur||"")===tur).map(x=>{ const m = kitapMan(x.kod); return `<button class="ktkit" data-act="kitapac" data-v="${x.kod}"><img src="/kitaplar/${x.kod}.webp" alt="${esc(x.ad)} kapağı"><b>${esc(x.ad)}</b><small class="muted">${m ? `${m.konular.length} konu · ${m.konular.reduce((a,t)=>a+t.sayfa,0)} sayfa` : "…"}</small></button>`; }).join("")}</div>`).join("")}
    ${A() ? kitapYukleKart() : `<p class="faint small" style="text-align:center;margin-top:14px">Kitap sayfalarında adın ve öğrenci numaran yazılır; lütfen başkasıyla paylaşma.</p>`}</div>`;
  const m = kitapMan(kod);
  return `${topbar(`<h1 class="ttl">${esc(k.ad)}</h1>`, "", `<button class="iconbtn" data-act="kitapac" data-v="" aria-label="Geri">${icon("back")}</button>`)}<div class="page">
    <div class="card ktust" style="--kr:${k.renk}"><img src="/kitaplar/${kod}.webp" alt=""><div><b>${esc(k.ad)}</b><small class="muted">${kitapAlt(k)}</small>${m?`<small class="muted">${m.konular.length} konu · ${m.konular.reduce((a,t)=>a+t.sayfa,0)} sayfa</small>`:""}</div></div>
    <div class="card" style="padding:4px 0">${m ? m.konular.map(t=>{ const ind = kitapIndi(kod, t.dosya), yuk = KT.ilerle===kod+"/"+t.dosya;
      return `<div class="ktsat"><span class="ktno num" style="--kr:${k.renk}">${t.sira}</span><div style="min-width:0;flex:1"><b>${esc(t.konu)}</b><small class="muted">${t.sayfa} sayfa · ${(t.boyutKB/1024).toFixed(1).replace(".",",")} MB${ind?" · açtın ✓":""}</small></div><button class="btn sm ${ind?"":"pri"}" data-act="kitapindir" data-kod="${kod}" data-v="${esc(t.dosya)}" ${KT.ilerle?"disabled":""}>${yuk?"Açılıyor…":"Aç"}</button></div>`; }).join("") : `<p class="muted small" style="padding:14px">Yükleniyor…</p>`}</div>
    <p class="faint small" style="text-align:center">Kitap senin adınla hazırlanır; ilk açılış birkaç saniye sürebilir.</p></div>`; }
/* Kitap uygulama içinde açılır (indirme yok): sunucu öğrencinin adıyla damgalar, sayfalar pdf.js ile çizilir */
/* Yeni sürüm pdf.js çok yeni tarayıcı ister; eski telefon (iOS/Android) kendi paketini alır */
const PDF_TUR = typeof Promise.try==="function" && typeof URL.parse==="function" && typeof Uint8Array.fromBase64==="function" && typeof Uint8Array.prototype.toHex==="function" && typeof Map.prototype.getOrInsertComputed==="function" ? "min" : "eski";
let PDFJS = null; const pdfjsYukle = () => PDFJS || (PDFJS = import(`/vendor/pdfjs/pdf.${PDF_TUR}.mjs`).then(m=>{ m.GlobalWorkerOptions.workerSrc = `/vendor/pdfjs/pdf.worker.${PDF_TUR}.mjs`; return m; }).catch(e=>{ PDFJS = null; throw e; }));
KT.pdf = {};
async function kitapIndir(kod, dosya, baslik){ if(KT.ilerle) return; const key = kod+"/"+dosya; KT.ilerle = key; render();
  try{ const lib = pdfjsYukle(); let u = KT.pdf[key];
    if(!u){ const r = await callFn("kitapIndir", {kod, dosya}), bin = atob(r.pdf); u = new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i] = bin.charCodeAt(i); KT.pdf[key] = u; }
    const m = KT.man[kod], t = m && m.konular.find(x=>x.dosya===dosya); await kitapGoster(await lib, u.slice(), baslik || (t ? t.konu : dosya), (KITAPLAR.find(x=>x.kod===kod)||{}).ad || (/^foy-/.test(kod) ? "45 Günde TYT · Föy" : "Kitap"), `${S.me||"koc"}|${key}`, /^foy-/.test(kod) ? {veri:u, ad:dosya} : null);
    try{ localStorage.setItem(`zk-kt-${key}`, nowISO()); }catch(e){}
  }catch(e){ toast(e && /^functions\//.test(e.code||"") && !/internal/i.test(e.code) && e.message ? e.message : "Kitap açılamadı, biraz sonra tekrar dene"); }
  KT.ilerle = ""; render(); }
/* Kitap üzerinde not: kalem, fosforlu, silgi; notlar yalnız bu cihazda (IndexedDB) saklanır */
let NOTDB = null, KTGOR_KAPAT = null; /* açık kitap görüntüleyicisini kapatır (geri tuşu da kullanır) */
const notDb = () => NOTDB || (NOTDB = new Promise((res, rej)=>{ try{ const r = indexedDB.open("zk-kitap-not", 1); r.onupgradeneeded = ()=>r.result.createObjectStore("n"); r.onsuccess = ()=>res(r.result); r.onerror = ()=>rej(r.error); }catch(e){ rej(e); } }).catch(e=>{ NOTDB = null; throw e; }));
async function notOku(k){ try{ const db = await notDb(); return await new Promise(res=>{ const q = db.transaction("n").objectStore("n").get(k); q.onsuccess = ()=>res(q.result || {}); q.onerror = ()=>res({}); }); }catch(e){ return {}; } }
async function notYaz(k, v){ try{ const db = await notDb(); db.transaction("n", "readwrite").objectStore("n").put(v, k); }catch(e){} }
const KT_RENK = { kalem:["#111827","#1D4ED8","#DC2626","#16A34A","#7C3AED"], fosfor:["#FDE047","#86EFAC","#F9A8D4","#93C5FD"] };
const KT_KAL = { kalem:[0.0032, 0.0055, 0.009], fosfor:[0.018, 0.028, 0.04], silgi:[0.015, 0.03, 0.055] };
/* Kamp föyü indirme: dosya sunucuda öğrencinin adıyla damgalı gelir; telefonda paylaş menüsü ("Dosyalara kaydet"), bilgisayarda indirme */
/* Programdaki "İndir": föyü açmadan, öğrencinin adıyla damgalı PDF'i indirir */
async function kmFoyIndir(kod, dosya){ const key = kod+"/"+dosya; if(KT.indiriyor) return; KT.indiriyor = key;
  try{ let u = KT.pdf[key]; if(!u){ toast("Föyün hazırlanıyor…"); const r = await callFn("kitapIndir", {kod, dosya}), bin = atob(r.pdf); u = new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i] = bin.charCodeAt(i); KT.pdf[key] = u; }
    await foyIndir({veri:u, ad:dosya}); }
  catch(e){ toast(e && /^functions\//.test(e.code||"") && !/internal/i.test(e.code) && e.message ? e.message : "Föy indirilemedi, biraz sonra tekrar dene"); }
  KT.indiriyor = ""; }
async function foyIndir(o){ const f = new File([o.veri], o.ad, {type:"application/pdf"});
  try{ if(navigator.canShare && navigator.canShare({files:[f]}) && /android|iphone|ipad/i.test(navigator.userAgent)){ await navigator.share({files:[f], title:o.ad}); return; } throw 0; }
  catch(e){ if(e && e.name==="AbortError") return; const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = o.ad; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast("Föy indirildi"); } }
async function kitapGoster(lib, veri, konu, kitap, notKey, indir){ document.getElementById("ktgor")?.remove();
  const doc = await lib.getDocument({data: veri}).promise, p1 = await doc.getPage(1), oran = p1.getViewport({scale:1}).height / p1.getViewport({scale:1}).width;
  const N = { olcek:1, arac: (typeof notKey==="object" && notKey.arac) || "el", renk:{kalem:KT_RENK.kalem[0], fosfor:KT_RENK.fosfor[0]}, kal:{kalem:0, fosfor:1, silgi:1}, notlar: typeof notKey==="object" ? await notKey.oku() : await notOku(notKey), geri:[], ileri:[], kalemVar:false, cizgi:null };
  try{ const o = JSON.parse(localStorage.getItem("zk-kt-arac") || "{}"); if(o.renk) N.renk = {...N.renk, ...o.renk}; if(o.kal) N.kal = {...N.kal, ...o.kal}; }catch(e){}
  const kap = document.createElement("div"); kap.id = "ktgor"; kap.setAttribute("role", "dialog"); kap.setAttribute("aria-label", `${kitap} · ${konu}`);
  kap.innerHTML = `<div class="ktgh"><div style="min-width:0;flex:1"><small>${esc(kitap)}</small><b>${esc(konu)}</b></div>${indir ? `<button class="btn sm ktindir" data-indir aria-label="Föyü indir">${icon("download","xs")} İndir</button>` : ""}<button class="iconbtn sm" data-z="-1" aria-label="Küçült">−</button><button class="iconbtn sm" data-z="1" aria-label="Büyüt">+</button><button class="iconbtn" data-kapat aria-label="Kapat">${icon("x","sm")}</button></div>
    <div class="ktgs" data-arac="el"><div class="ktgi"></div></div><div class="ktga"></div>`;
  document.body.appendChild(kap); document.body.style.overflow = "hidden";
  const alan = kap.querySelector(".ktgs"), ic = kap.querySelector(".ktgi"), bar = kap.querySelector(".ktga"), sayfalar = [];
  const notKaydet = () => typeof notKey==="object" ? notKey.yaz(N.notlar) : notYaz(notKey, N.notlar);
  let kayitZ = 0; const kaydet = () => { clearTimeout(kayitZ); kayitZ = setTimeout(notKaydet, 500); };
  const aracKaydet = () => { try{ localStorage.setItem("zk-kt-arac", JSON.stringify({renk:N.renk, kal:N.kal})); }catch(e){} };
  /* araç çubuğu */
  const cubuk = () => { const a = N.arac, renkler = a==="kalem"||a==="fosfor" ? KT_RENK[a] : [];
    bar.innerHTML = `<div class="ktgar">${[["el","✋","Kaydır"],["kalem","✏️","Kalem"],["fosfor","🖍️","Fosforlu"],["silgi","🧽","Silgi"]].map(([k,i,t])=>`<button class="ktab ${a===k?"on":""}" data-arac="${k}" aria-pressed="${a===k}" title="${t}"><span>${i}</span><small>${t}</small></button>`).join("")}
      <span class="ktgsep"></span><button class="ktab" data-geri ${N.geri.length?"":"disabled"} title="Geri al"><span>↶</span><small>Geri</small></button><button class="ktab" data-ileri ${N.ileri.length?"":"disabled"} title="İleri al"><span>↷</span><small>İleri</small></button></div>
      ${a!=="el" ? `<div class="ktgar ktgalt">${renkler.map(r=>`<button class="ktrenk ${N.renk[a]===r?"on":""}" data-renk="${r}" style="--r:${r}" aria-label="Renk"></button>`).join("")}${renkler.length?`<span class="ktgsep"></span>`:""}${[0,1,2].map(i=>`<button class="ktkal ${N.kal[a]===i?"on":""}" data-kal="${i}" aria-label="Kalınlık ${i+1}"><i style="width:${[6,11,17][i]}px;height:${[6,11,17][i]}px;${a!=="silgi"?`background:${N.renk[a]}`:""}"></i></button>`).join("")}</div>` : ""}`;
    alan.dataset.arac = a; };
  /* mürekkep çizimi (koordinatlar sayfa genişliğine göre 0–1) */
  const inkCiz = (i, ek) => { const sl = sayfalar[i]; if(!sl) return; const c = sl.ink, g = c.getContext("2d"), W = sl.w, H = sl.h, dpr = sl.dpr;
    g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,W,H); const L = (N.notlar[i]||[]).concat(ek ? [ek] : []);
    for(const s of L){ g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = s.r;
      if(s.t==="fosfor"){ g.globalAlpha = .38; g.globalCompositeOperation = "multiply"; g.lineWidth = s.k*W; g.beginPath(); s.p.forEach(([x,y],j)=>j ? g.lineTo(x*W, y*W) : g.moveTo(x*W, y*W)); if(s.p.length===1) g.lineTo(s.p[0][0]*W+.1, s.p[0][1]*W); g.stroke(); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
      else { if(s.p.length===1){ g.fillStyle = s.r; g.beginPath(); g.arc(s.p[0][0]*W, s.p[0][1]*W, s.k*W*(0.5+(s.p[0][2]??.5))/2, 0, 7); g.fill(); continue; }
        for(let j=1;j<s.p.length;j++){ const [a,b,pa] = s.p[j-1], [x,y,pb] = s.p[j]; g.lineWidth = s.k*W*(0.5 + ((pa??.5)+(pb??.5))/2); g.beginPath(); g.moveTo(a*W, b*W); g.lineTo(x*W, y*W); g.stroke(); } } } };
  const ciz = async (i) => { const sl = sayfalar[i]; if(sl.cizili === N.olcek) return; sl.cizili = N.olcek; const pg = await doc.getPage(i+1), v0 = pg.getViewport({scale:1}), dpr = Math.min(2, window.devicePixelRatio || 1), v = pg.getViewport({scale: sl.w / v0.width * dpr});
    const c = document.createElement("canvas"); c.className = "ktpdf"; c.width = Math.floor(v.width); c.height = Math.floor(v.height);
    await pg.render({canvasContext: c.getContext("2d"), viewport: v}).promise; if(sl.cizili !== N.olcek) return; sl.el.querySelector(".ktpdf")?.remove(); sl.el.prepend(c); };
  const gozcu = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting) ciz(+e.target.dataset.i).catch(()=>{}); }), {root: alan, rootMargin: "800px 0px"});
  const kur = () => { gozcu.disconnect(); ic.innerHTML = ""; sayfalar.length = 0; const w = Math.round((alan.clientWidth - 24) * N.olcek), h = Math.round(w * oran), dpr = Math.min(2, window.devicePixelRatio || 1);
    for(let i=0;i<doc.numPages;i++){ const el = document.createElement("div"); el.className = "ktgp"; el.style.width = w+"px"; el.style.height = h+"px"; el.dataset.i = i;
      const ink = document.createElement("canvas"); ink.className = "ktink"; ink.width = Math.round(w*dpr); ink.height = Math.round(h*dpr); el.appendChild(ink); ic.appendChild(el);
      sayfalar.push({el, ink, w, h, dpr, cizili:0}); gozcu.observe(el); if(N.notlar[i] && N.notlar[i].length) inkCiz(i); } };
  const olcekle = (yeni, ax, ay) => { yeni = Math.max(1, Math.min(3, yeni)); if(Math.abs(yeni - N.olcek) < .01) return; const r = alan.getBoundingClientRect(), k = yeni / N.olcek;
    const ox = alan.scrollLeft + ax - r.left, oy = alan.scrollTop + ay - r.top; N.olcek = yeni; kur(); alan.scrollLeft = ox*k - (ax - r.left); alan.scrollTop = oy*k - (ay - r.top); };
  /* kalem / silgi: Pointer olayları */
  const nokta = (e, sl) => { const r = sl.el.getBoundingClientRect(); return [ +((e.clientX - r.left)/sl.w).toFixed(4), +((e.clientY - r.top)/sl.w).toFixed(4), e.pointerType==="pen" ? +(e.pressure||.5).toFixed(2) : .5 ]; };
  const sil = (i, [x,y]) => { const L = N.notlar[i]; if(!L || !L.length) return; const rr = KT_KAL.silgi[N.kal.silgi], kal = [], gid = [];
    L.forEach(s=>{ (s.p.some(([a,b])=>Math.hypot(a-x, b-y) < rr + s.k/2) ? gid : kal).push(s); }); if(!gid.length) return;
    N.notlar[i] = kal; N.geri.push({t:"sil", i, s:gid}); N.ileri = []; inkCiz(i); kaydet(); cubuk(); };
  alan.addEventListener("pointerdown", e=>{ if(e.pointerType==="pen"){ N.kalemVar = true; if(N.arac==="el"){ N.arac = "kalem"; cubuk(); } }
    if(N.arac==="el" || (e.pointerType==="touch" && (N.kalemVar || DOKUN.n > 1))) return; const pe = e.target.closest(".ktgp"); if(!pe) return; const i = +pe.dataset.i, sl = sayfalar[i];
    e.preventDefault(); try{ alan.setPointerCapture(e.pointerId); }catch(_){}
    if(N.arac==="silgi"){ N.cizgi = {silgi:true, i, id:e.pointerId}; sil(i, nokta(e, sl)); return; }
    N.cizgi = {i, id:e.pointerId, tip:e.pointerType, s:{t:N.arac, r:N.renk[N.arac], k:KT_KAL[N.arac][N.kal[N.arac]], p:[nokta(e, sl)]}}; inkCiz(i, N.cizgi.s); });
  alan.addEventListener("pointermove", e=>{ const c = N.cizgi; if(!c || c.id !== e.pointerId) return; e.preventDefault(); const sl = sayfalar[c.i]; if(!sl) return;
    const L = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if(c.silgi){ L.forEach(x=>sil(c.i, nokta(x, sl))); return; }
    L.forEach(x=>{ const p = nokta(x, sl), q = c.s.p[c.s.p.length-1]; if(Math.hypot(p[0]-q[0], p[1]-q[1]) > 0.0015) c.s.p.push(p); }); inkCiz(c.i, c.s); });
  const bitir = e => { const c = N.cizgi; if(!c || c.id !== e.pointerId) return; N.cizgi = null; if(c.silgi || e.type==="pointercancel"){ if(!c.silgi) inkCiz(c.i); return; }
    (N.notlar[c.i] = N.notlar[c.i] || []).push(c.s); N.geri.push({t:"ekle", i:c.i, s:[c.s]}); N.ileri = []; inkCiz(c.i); kaydet(); cubuk(); };
  alan.addEventListener("pointerup", bitir); alan.addEventListener("pointercancel", bitir);
  /* dokunma: iki parmakla büyüt/kaydır; kalem varken tek parmakla kaydır */
  const DOKUN = { n:0, p:null, t:null };
  const orta = t => [(t[0].clientX+t[1].clientX)/2, (t[0].clientY+t[1].clientY)/2], uzak = t => Math.hypot(t[0].clientX-t[1].clientX, t[0].clientY-t[1].clientY);
  alan.addEventListener("touchstart", e=>{ DOKUN.n = e.touches.length;
    if(e.touches.length===2){ if(N.cizgi && N.cizgi.tip==="touch"){ const i = N.cizgi.i; N.cizgi = null; inkCiz(i); } const [mx,my] = orta(e.touches), r = alan.getBoundingClientRect();
      DOKUN.p = {d:uzak(e.touches), mx, my, ox: alan.scrollLeft + mx - r.left, oy: alan.scrollTop + my - r.top, f:1, nx:mx, ny:my}; ic.style.transformOrigin = `${DOKUN.p.ox}px ${DOKUN.p.oy}px`; }
    else if(e.touches.length===1 && N.arac!=="el" && N.kalemVar){ DOKUN.t = {x:e.touches[0].clientX, y:e.touches[0].clientY}; } }, {passive:true});
  alan.addEventListener("touchmove", e=>{ if(e.touches.length===2 && DOKUN.p){ e.preventDefault(); const p = DOKUN.p, [nx,ny] = orta(e.touches); p.f = Math.max(1/N.olcek, Math.min(3/N.olcek, uzak(e.touches)/p.d)); p.nx = nx; p.ny = ny;
      ic.style.transform = `translate(${nx-p.mx}px, ${ny-p.my}px) scale(${p.f})`; return; }
    if(e.touches.length===1 && DOKUN.t){ e.preventDefault(); const t = e.touches[0]; alan.scrollBy(DOKUN.t.x - t.clientX, DOKUN.t.y - t.clientY); DOKUN.t = {x:t.clientX, y:t.clientY}; } }, {passive:false});
  const dokunBitti = e => { DOKUN.n = e.touches.length; if(DOKUN.p && e.touches.length < 2){ const p = DOKUN.p; DOKUN.p = null; ic.style.transform = ""; const r = alan.getBoundingClientRect(), yeni = Math.max(1, Math.min(3, N.olcek * p.f)), k = yeni / N.olcek;
      if(Math.abs(k - 1) > .02){ N.olcek = yeni; kur(); } alan.scrollLeft = p.ox*k - (p.nx - r.left); alan.scrollTop = p.oy*k - (p.ny - r.top); }
    if(!e.touches.length) DOKUN.t = null; };
  alan.addEventListener("touchend", dokunBitti); alan.addEventListener("touchcancel", dokunBitti);
  /* düğmeler */
  const kapat = () => { gozcu.disconnect(); clearTimeout(kayitZ); notKaydet(); try{ (doc.loadingTask || doc).destroy?.(); }catch(e){} kap.remove(); document.body.style.overflow = ""; KTGOR_KAPAT = null; };
  KTGOR_KAPAT = kapat;
  kap.addEventListener("click", e=>{ const b = e.target.closest("button"); if(!b) return;
    if(b.hasAttribute("data-kapat")){ kapat(); return; }
    if(b.hasAttribute("data-indir") && indir){ foyIndir(indir); return; }
    if(b.dataset.z){ const r = alan.getBoundingClientRect(); olcekle(N.olcek + (+b.dataset.z)*0.5, r.left + r.width/2, r.top + r.height/2); return; }
    if(b.dataset.arac){ N.arac = b.dataset.arac; cubuk(); return; }
    if(b.dataset.renk){ N.renk[N.arac] = b.dataset.renk; aracKaydet(); cubuk(); return; }
    if(b.dataset.kal){ N.kal[N.arac] = +b.dataset.kal; aracKaydet(); cubuk(); return; }
    if(b.hasAttribute("data-geri") || b.hasAttribute("data-ileri")){ const ileriMi = b.hasAttribute("data-ileri"), a = (ileriMi ? N.ileri : N.geri).pop(); if(!a) return;
      const L = N.notlar[a.i] = N.notlar[a.i] || [], ekle = (a.t==="ekle") === ileriMi;
      if(ekle) L.push(...a.s); else N.notlar[a.i] = L.filter(s=>!a.s.includes(s));
      (ileriMi ? N.geri : N.ileri).push(a); inkCiz(a.i); kaydet(); cubuk(); } });
  kap.addEventListener("contextmenu", e=>e.preventDefault());
  cubuk(); kur(); }
/* Koç: konu PDF'lerini depoya yükleme (dosya adları manifest'tekiyle aynı; tüm klasörlerden seçilebilir) */
function kitapYukleKart(){ if(KT.durum===null){ KT.durum = "yukleniyor"; callFn("kitapDurum", {}).then(r=>{ KT.durum = new Set(r.dosyalar||[]); render(); }).catch(()=>{ KT.durum = new Set(); render(); }); }
  const D = KT.durum instanceof Set ? KT.durum : null;
  return `<div class="card" style="margin-top:12px"><div class="sech"><h3>Kitapları yükle</h3><span class="pill">Sadece sen görürsün</span></div>
    <p class="muted small" style="margin:4px 0 8px">Kitap paketindeki <b>uygulama-paketi</b> klasörlerinden konu PDF'lerini seç (birden çok dosya seçebilirsin). Öğrenciler dosyaları indiremez; kitap uygulamanın içinde, sayfalarda adları yazılı olarak açılır.</p>
    <div class="ktdurum">${KITAPLAR.map(k=>{ const m = KT.man[k.kod], n = m ? m.konular.filter(t=>D && D.has(`${k.kod}/${t.dosya}`)).length : 0; return `<span><b>${esc(k.ad)}</b> ${D && m ? `${n}/${m.konular.length}${n===m.konular.length?" ✓":""}` : "…"}</span>`; }).join("")}</div>
    <label class="btn sm pri" style="margin-top:8px">${icon("plus","xs")} PDF seç ve yükle<input type="file" accept="application/pdf" multiple data-kt="yukle" hidden></label>
    <div class="small" id="kt-yuk" style="margin-top:6px;font-weight:600">${esc(S.ktMsg||"")}</div></div>`; }
function kitapYukle(files){ return isTakip(kitapYukle_(files)); } /* toplu yükleme boyunca sürüm yenilemesi beklesin */
async function kitapYukle_(files){ const L = [...files], dosyaKod = {}; KITAPLAR.forEach(k=>{ (KT.man[k.kod]?.konular||[]).forEach(t=>{ dosyaKod[t.dosya] = k.kod; }); });
  let ok = 0, atla = []; for(const [i,f] of L.entries()){ const kod = dosyaKod[f.name]; if(!kod){ atla.push(f.name); continue; }
    S.ktMsg = `Yükleniyor ${i+1}/${L.length}: ${f.name}`; const el = document.getElementById("kt-yuk"); if(el) el.textContent = S.ktMsg;
    const b = new Uint8Array(await f.arrayBuffer()); let s = ""; for(let j=0;j<b.length;j+=0x8000) s += String.fromCharCode.apply(null, b.subarray(j, j+0x8000));
    try{ await callFn("kitapYukle", {kod, dosya:f.name, veri:btoa(s)}); ok++; if(KT.durum instanceof Set) KT.durum.add(`${kod}/${f.name}`); }catch(e){ atla.push(f.name+" (hata)"); } }
  S.ktMsg = `${ok} dosya yüklendi${atla.length?` · ${atla.length} dosya atlandı: ${atla.slice(0,3).join(", ")}${atla.length>3?"…":""}`:""}`; render(); }

/* ---------- Hızlı Tekrar: öğrenme hedefi başına konu anlatımı (veri havuzGetir konuIndex/konuHedef ile; sorular Soru Havuzu bileşeniyle) ---------- */
const HT = { index:null, yuk:false, hata:"", ders:"tyt-fiz", hedef:null, veri:{}, hYuk:"", hHata:"" };
const htOkundu = (kod, id) => { try{ return !!localStorage.getItem(`zk-ht-${kod}/${id}`); }catch(e){ return false; } };
const htNo = id => /-/.test(id) ? String(id).replace("-", ".") : String(+id);
function htTazele(){ if(S.view==="hizli") render(true); }
function htAc(){ if(HT.index || HT.yuk) return; HT.yuk = true; HT.hata = "";
  callFn("havuzGetir", {tur:"konuIndex"}).then(r=>{ HT.index = r; if(!r.dersler.some(x=>x.kod===HT.ders)) HT.ders = (r.dersler[0]||{}).kod; }).catch(e=>{ HT.hata = hvHata(e); }).finally(()=>{ HT.yuk = false; htTazele(); }); }
function htHedef(id){ HT.hedef = id; HT.hHata = ""; window.scrollTo(0,0); const key = HT.ders+"/"+id, isaretle = () => { try{ localStorage.setItem("zk-ht-"+key, nowISO()); }catch(e){} };
  if(HT.veri[key]) isaretle();
  else if(HT.hYuk!==key){ HT.hYuk = key; callFn("havuzGetir", {tur:"konuHedef", kod:HT.ders, id}).then(r=>{ HT.veri[key] = r; isaretle(); }).catch(e=>{ HT.hHata = hvHata(e); }).finally(()=>{ if(HT.hYuk===key) HT.hYuk = ""; htTazele(); }); }
  render(); }
function htGit(id){ const e = document.getElementById(id); if(e) e.scrollIntoView({behavior:"smooth", block:"start"}); }
/* İlgili ünitenin kitabını Kitaplığım'dan aç (koç PDF'i yüklediyse) */
async function htKitap(kod, unite){ if(HT.foy && HT.foy.ders === kod){ toast("Föyün hazırlanıyor…"); kitapIndir(HT.foy.kod, HT.foy.dosya, HT.foy.baslik); return; } const kk = kod+"-konu"; let m = KT.man[kk];
  if(!m){ try{ m = KT.man[kk] = await fetch(`/kitaplar/${kk}.json`).then(r=>r.json()); }catch(e){ toast("Kitap bulunamadı"); return; } }
  const t = m.konular.find(x=>x.sira===+unite); if(t) kitapIndir(kk, t.dosya); else toast("Kitap bulunamadı"); }
function pHizli(){ const d = HT.index && HT.index.dersler.find(x=>x.kod===HT.ders);
  const hm = d && HT.hedef ? d.uniteler.flatMap(u=>u.hedefler.map(h=>({...h, unite:u.no, uad:u.ad}))).find(h=>h.id===HT.hedef) : null;
  if(hm) return htSayfa(d, hm);
  const geri = `<button class="iconbtn" data-act="go" data-v="ders" aria-label="Geri">${icon("back")}</button>`;
  let body;
  if(HT.hata) body = `<div class="err" style="display:block">${esc(HT.hata)}</div><button class="btn sm" data-act="htyeni">Tekrar dene</button>`;
  else if(!d) body = `<div class="card"><div class="empty">Konular yükleniyor…</div></div>`;
  else { const T = d.uniteler.flatMap(u=>u.hedefler), n = T.filter(x=>htOkundu(d.kod, x.id)).length;
    body = `<div class="htdh">${HT.index.dersler.map(x=>`<button class="htp" data-act="htd" data-v="${x.kod}" aria-pressed="${x.kod===d.kod}">${esc(x.ad)}</button>`).join("")}</div>
      <div class="card htil"><div class="htilh"><b>${esc(d.sinav+" "+d.ad)}</b><span class="muted small">${n} / ${T.length} konu</span></div><div class="htbar"><i style="width:${T.length?n/T.length*100:0}%;background:${d.renk}"></i></div></div>
      ${d.uniteler.map(u=>`<div class="htun">${u.no} · ${esc(u.ad)}</div><div class="card htl">${u.hedefler.map(x=>`<button class="htr" data-act="htk" data-v="${x.id}"><span class="htno num" style="background:${d.renk}">${htNo(x.id)}</span><span class="htrt"><b>${esc(x.baslik)}</b><small class="muted">${x.dk?`${x.dk} dk · `:""}${x.soru} soru${x.sik?` <i class="htsik">ÖSYM'de sık</i>`:""}${htOkundu(d.kod, x.id)?` <span class="htok">✓</span>`:""}</small></span>${icon("chev","xs")}</button>`).join("")}</div>`).join("")}`; }
  return `${topbar(`<h1 class="ttl">Hızlı Tekrar</h1>`, "", geri)}<div class="page">${body}</div>`; }
function htSayfa(d, hm){ const key = d.kod+"/"+hm.id, D = HT.veri[key];
  const ust = topbar(`<h1 class="ttl">${HT.foy ? "Föy · " : ""}${htNo(hm.id)} · ${esc(d.ad)}</h1>`, "", `<button class="iconbtn" data-act="htg" aria-label="Geri">${icon("back")}</button>`);
  if(!D) return `${ust}<div class="page">${HT.hHata ? `<div class="err" style="display:block">${esc(HT.hHata)}</div><button class="btn sm" data-act="htk" data-v="${hm.id}">Tekrar dene</button>` : `<div class="card"><div class="empty">Konu yükleniyor…</div></div>`}</div>`;
  if(D.tur==="mat") return htMat(d, hm, D, ust);
  if(D.tur==="tekrar") return htTekrar(d, hm, D, ust);
  const R = D.renk || {}, renk = `--ka:${R.a||"#1E9E4A"};--kk:${R.k||"#168A3F"};--kz:${R.z||"#E2F5E8"};--kda:${R.da||"#34D27F"};--kdz:${R.dz||"#163323"}`;
  let no = 0; const bas = (id, t) => `<h2 class="kth" id="kt-${id}"><b class="kthn">${++no}</b>${esc(t)}</h2>`;
  const sm = D.sema || {}, kr = D.kural || {}, tb = D.tablo, z = D.zincir, bz = D.benzet || {};
  const bolum = [["hedef","🎯 Hedef"],["temel","Kim kimdir?"],["bilmen","5 şey"],["sema","Şema"],["kod","Kodlar"],["tuzak","Tuzaklar"],["soru",`Sorular (${(D.sorular||[]).length})`]];
  return `${ust}<div class="page kt" style="${renk}">
    <div class="kthd"><small>${esc(D.yol||"")}</small><h2>${esc(D.baslik)}</h2><div>${(D.haplar||[]).map(([t])=>`<span>${esc(t)}</span>`).join("")}</div></div>
    <div class="kttoc">${bolum.map(([k,t])=>`<button data-act="htgit" data-v="kt-${k}">${esc(t)}</button>`).join("")}</div>
    <section class="card kthedef" id="kt-hedef"><h3>🎯 Öğrenme hedefi</h3><p class="ktb">${esc(D.hedef)}</p>${(D.radar||[]).map(([a,y,t])=>`<div class="ktrd"><div><b>${esc(a)}</b><span class="ktyz">${esc(y)}</span></div><p>${t}</p></div>`).join("")}</section>
    <section class="card">${bas("temel","Sıfırdan başlayalım: kim kimdir?")}<div class="kttm">${(D.temel||[]).map(k=>`<div><small>${esc(k.soruk)}</small><b>${esc(k.ad)}</b><p>${k.metin}</p>${k.degil?`<div class="ktdg">${esc(k.degil)}</div>`:""}</div>`).join("")}</div>
      ${z ? `<div class="ktzn"><b>${esc(z.baslik)}</b><div>${z.adimlar.map((a,i)=>`<span class="${i===z.vurgu?"v":""}">${esc(a)}</span>`).join("<i>→</i>")}</div><p>${z.not||""}</p></div>` : ""}
      ${bz.baslik ? `<div class="ktbz"><span>${bz.ik||"💡"}</span><p><b>${esc(bz.baslik)}.</b> ${bz.metin}</p></div>` : ""}</section>
    <section class="card">${bas("bilmen","Bilmen gereken 5 şey")}<ol class="ktbl">${(D.bilmen||[]).map(([a,b])=>`<li><b>${esc(a)}</b> ${b}</li>`).join("")}</ol></section>
    <section class="card">${bas("sema","Tek şekilde bütün zincir")}<div class="ktsm">${sm.svg||""}</div>${sm.aciklama?`<p class="muted small" style="text-align:center;margin:4px 0 0">${esc(sm.aciklama)}</p>`:""}
      <h3 style="margin:14px 0 6px">Şemayı adım adım oku</h3><ol class="ktok">${(sm.okuma||[]).map(x=>`<li>${x}</li>`).join("")}</ol></section>
    <section class="card">${bas("kod","Akılda kalıcı kodlar")}<div class="ktkd">${(D.kodlar||[]).map(k=>`<div class="${k.tur==="p"?"p":"m"}"><small>${esc(k.baslik)}</small><b>${esc(k.buyuk)}</b><div>${(k.harfler||[]).map(x=>`<span>${x}</span>`).join("")}</div>${k.not?`<p>${esc(k.not)}</p>`:""}</div>`).join("")}</div>
      ${kr.buyuk ? `<div class="ktkr"><b>${esc(kr.buyuk)}</b>${kr.small?`<span>${esc(kr.small)}</span>`:""}</div>` : ""}
      ${tb ? `<div class="kttb"><table><tr>${tb.basliklar.map(x=>`<th>${esc(x)}</th>`).join("")}</tr>${tb.satirlar.map(r=>`<tr>${r.map((c,j)=>`<td class="${j===r.length-1 && tb.vurgu_son!==false?"v":""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</table></div>` : ""}
      ${(D.notlar||[]).map(n=>`<p class="muted small" style="margin:8px 0 0">${esc(n)}</p>`).join("")}</section>
    <section class="card">${bas("tuzak","ÖSYM tuzakları")}${(D.tuzaklar||[]).map(([a,b])=>`<div class="kttz"><span>✕</span><p><s>${esc(a)}</s>${esc(b)}</p></div>`).join("")}</section>
    ${bas("soru","Soru ile hızlı tekrar")}${(D.sorular||[]).map((q,i)=>hvSoru(q, i+1, {})).join("")}
    <div class="htalt"><button class="btn" data-act="htkitap" data-kod="${d.kod}" data-v="${hm.kitap||hm.unite}">${HT.foy && HT.foy.ders === d.kod ? "Föyü aç (PDF)" : "Kitapta aç"}</button><button class="btn pri" data-act="htgit" data-v="kt-soru">Sorulara geç (${(D.sorular||[]).length})</button></div></div>`; }

/* Matematik biçimi (geometride her kural kendi şekliyle: parcalar[].sekilli kartları, şekilli mini örnek): her parça kural tablosu + maddeler (+şekil) ve 2 mini örnek; sonra ÖSYM tuzakları ve bölüm sonu soruları */
function htMat(d, hm, D, ust){ const R = D.renk || {}, renk = `--ka:${R.a}`+`;--kk:${R.k};--kz:${R.z};--kda:${R.da};--kdz:${R.dz}`, P = D.parcalar || [];
  let mo = 0; const mini = o => `<div class="ktmo"><small>Mini örnek ${++mo}</small>${o.sekil?`<div class="ktmsk">${o.sekil}</div>`:""}<div>${o.soru}</div><div class="ktms">${Object.entries(o.siklar).map(([k,v])=>`<span><b>${k})</b> ${v}</span>`).join("")}</div><details><summary>Cevap ve kısa çözüm</summary><p><b class="h">${esc(o.cevap)}</b>${o.cozum}</p></details></div>`;
  const svg = p => p.svg ? `<div class="gorsel"${p.svg_px?` style="--gwp:${+p.svg_px}px"`:""}>${p.svg}</div>` : "";
  const toc = [...P.map((p,i)=>[`kt-p${i}`, String(i+1)]), ["kt-tuzak","Tuzaklar"], ["kt-soru",`Sorular (${(D.sorular||[]).length})`]];
  return `${ust}<div class="page kt ktm" style="${renk}">
    <div class="kthd"><small>${esc(D.yol||"")}</small><h2>${esc(D.baslik)}</h2><div>${(D.haplar||[]).map(([t])=>`<span>${esc(t)}</span>`).join("")}</div></div>
    <div class="kttoc">${toc.map(([k,t])=>`<button data-act="htgit" data-v="${k}">${esc(t)}</button>`).join("")}</div>
    ${P.map((p,i)=>`<section class="card"><h2 class="kth" id="kt-p${i}"><b class="kthn">${i+1}</b>${p.baslik}</h2>
      ${p.giris?`<p class="ktb">${p.giris}</p>`:""}${p.formuller?`<div class="ktfk">${p.formuller.map(([a,b])=>`<div class="ktf">${a}</div><div class="kta">${b}</div>`).join("")}</div>`:""}
      ${p.kurallar?`<ul class="ktku">${p.kurallar.map(k=>`<li>${k}</li>`).join("")}</ul>`:""}${svg(p)}${p.ekhtml||""}
      ${p.sekilli?`<div class="ktsk">${p.sekilli.map(k=>`<div>${k.svg}<b>${k.f}</b>${k.a?`<span>${k.a}</span>`:""}</div>`).join("")}</div>`:""}
      ${p.ipucu?`<div class="ktip">💡 ${p.ipucu}</div>`:""}${p.dikkat?`<div class="ktdk"><b class="t">Dikkat:</b> ${p.dikkat}</div>`:""}
      <div class="ktmi">${(p.ornekler||[]).map(mini).join("")}</div></section>`).join("")}
    <section class="card"><h2 class="kth" id="kt-tuzak"><b class="kthn">${P.length+1}</b>ÖSYM tuzakları</h2>${(D.tuzaklar||[]).map(([a,b])=>`<div class="kttz"><span>✕</span><p><s>${a}</s>${b}</p></div>`).join("")}</section>
    <h2 class="kth" id="kt-soru"><b class="kthn">${P.length+2}</b>Bölüm sonu: ${(D.sorular||[]).length} soru</h2>${(D.sorular||[]).map((q,i)=>hvSoru(q, i+1, {})).join("")}
    <div class="htalt"><button class="btn" data-act="htkitap" data-kod="${d.kod}" data-v="${hm.kitap||hm.unite}">${HT.foy && HT.foy.ders === d.kod ? "Föyü aç (PDF)" : "Kitapta aç"}</button><button class="btn pri" data-act="htgit" data-v="kt-soru">Sorulara geç (${(D.sorular||[]).length})</button></div></div>`; }

/* Sözel hızlı tekrar biçimi (Tarih, Coğrafya, Felsefe, Din): sıralı bloklar — görsel (SVG + okuma), madde, tablo, kod, ÖSYM kalıbı, tuzak; varsa bölüm sonu soruları */
function htTekrar(d, hm, D, ust){ const R = D.renk || {}, renk = `--ka:${R.a}`+`;--kk:${R.k};--kz:${R.z};--kda:${R.da};--kdz:${R.dz}`, B = D.bloklar || [], Q = D.sorular || [];
  const kisa = t => ({gorsel:"Görsel", bilmen:"Özet", tablo:"Tablo", kodlar:"Kodlar", osym:"ÖSYM", tuzak:"Tuzaklar", metin:"Not"})[t] || "Bölüm";
  const toc = [...B.map((b,i)=>[`kt-b${i}`, `${i+1} · ${kisa(b.tur)}`]), ...(Q.length?[["kt-soru",`Sorular (${Q.length})`]]:[])];
  const ic = b => b.tur==="gorsel" ? `<div class="ktsm ktsv">${b.svgic||""}</div>${b.aciklama?`<p class="muted small" style="text-align:center">${esc(b.aciklama)}</p>`:""}${(b.okuma||[]).length?`<ol class="ktok">${b.okuma.map(x=>`<li>${x}</li>`).join("")}</ol>`:""}`
    : b.tur==="bilmen" ? `<ol class="ktbl">${(b.maddeler||[]).map(([a,m])=>`<li><b>${a}</b> ${m}</li>`).join("")}</ol>`
    : b.tur==="metin" ? (b.paragraflar||[]).map(x=>`<p class="ktb" style="font-weight:600">${x}</p>`).join("")
    : b.tur==="tablo" ? `<div class="kttb ktsl"><table><tr>${b.basliklar.map(x=>`<th>${esc(x)}</th>`).join("")}</tr>${b.satirlar.map(r=>`<tr>${r.map((c,j)=>`<td class="${j===0?"v":""}">${c}</td>`).join("")}</tr>`).join("")}</table></div>${(b.notlar||[]).map(n=>`<p class="muted small">${n}</p>`).join("")}`
    : b.tur==="kodlar" ? `<div class="ktkd">${(b.kodlar||[]).map(k=>`<div class="${k.tur==="p"?"p":"m"}"><small>${esc(k.baslik)}</small><b>${esc(k.buyuk)}</b><div>${(k.harfler||[]).map(x=>`<span>${x}</span>`).join("")}</div>${k.not?`<p>${k.not}</p>`:""}</div>`).join("")}</div>`
    : b.tur==="osym" ? `<div class="ktos">${(b.maddeler||[]).map(([a,m])=>`<div><b>${esc(a)}</b><p>${m}</p></div>`).join("")}</div>`
    : b.tur==="tuzak" ? (b.tuzaklar||[]).map(([a,c])=>`<div class="kttz"><span>✕</span><p><s>${esc(a)}</s>${esc(c)}</p></div>`).join("") : "";
  return `${ust}<div class="page kt ktm" style="${renk}">
    <div class="kthd"><small>${esc(D.yol||"")}</small><h2>${esc(D.baslik)}</h2><div>${(D.haplar||[]).map(([t])=>`<span>${esc(t)}</span>`).join("")}</div></div>
    <div class="kttoc">${toc.map(([k,t])=>`<button data-act="htgit" data-v="${k}">${esc(t)}</button>`).join("")}</div>
    <section class="card kthedef"><h3>🎯 Bu bölümde</h3><p class="ktb" style="font-weight:600">${D.hedef}</p></section>
    ${B.map((b,i)=>`<section class="card"><h2 class="kth" id="kt-b${i}"><b class="kthn">${i+1}</b>${esc(b.baslik)}</h2>${ic(b)}</section>`).join("")}
    ${Q.length?`<h2 class="kth" id="kt-soru"><b class="kthn">${B.length+1}</b>Soru ile hızlı tekrar</h2>${Q.map((q,i)=>hvSoru(q, i+1, {})).join("")}`:""}
    <div class="htalt"><button class="btn${Q.length?"":" pri"}" data-act="htkitap" data-kod="${d.kod}" data-v="${hm.kitap||hm.unite}">${HT.foy && HT.foy.ders === d.kod ? "Föyü aç (PDF)" : "Kitapta aç"}</button>${Q.length?`<button class="btn pri" data-act="htgit" data-v="kt-soru">Sorulara geç (${Q.length})</button>`:""}</div></div>`; }

/* ---------- Öğrenciye WhatsApp ---------- */
const DEF_WMESAJ = ["Selam {Ad}, nasıl gidiyor hayat, nasılsın? 😊", "{Ad}, bugünkü görüşmemiz saat {Saat}'te. Görüşürüz! 👋", "{Ad}, yarınki görüşmemiz saat {Saat}'te. Görüşmeden önce programını işaretlemeyi unutma 📝", "{Ad}, bu haftanın programını uygulamada işaretlemeyi unutma 📝", "{Ad}, haftalık raporunu bekliyorum 📋 Gönderince yeni haftanın programını hazırlıyorum.", "Tebrikler {Ad}! Bu hafta harika gidiyorsun, aynen devam 👏"];
const wmesajlar = () => (S.settings.wmesaj && S.settings.wmesaj.length) ? S.settings.wmesaj : DEF_WMESAJ;
/* Öğrencinin bugünden itibaren ilk planlı görüşmesi (14 gün içinde) */
function sonrakiGorusme(sid){ const t = today(); for(let i=0;i<14;i++){ const d = addDays(t,i); const g = gunGorusme(d).find(x=>x.sid===sid && x.tur!=="rapor" && x.durum==="planli" && (i>0 || hmTo(x.saat)+(x.sure||15) > nowMin())); if(g) return g; } return null; }
function waDoldur(t, sid){ const x = S.students.get(sid), g = sonrakiGorusme(sid);
  return String(t).replace(/\{Ad\}/g, ilkAd(x?.name)).replace(/\{AdSoyad\}/g, adSoyad(x?.name)).replace(/\{Saat\}/g, g && g.saat ? g.saat : "__:__").replace(/\{Gün\}/g, g ? GUN[dIdx(g.tarih)] : ""); }
const waBtn = (sid, sm) => `<button class="btn ${sm?"sm":""} wa" data-act="sheet" data-v="wa" data-sid="${sid}">${icon("chat","xs")} WhatsApp</button>`;

function waAc(sid, text){ const x = S.students.get(sid), inp = $("#wa-tel"), tel = (inp && inp.value.trim()) || x?.tel || "";
  if(waNo(tel).length < 11){ sheetErr("Önce öğrencinin telefonunu yaz."); if(inp) inp.focus(); return; }
  if(x && tel !== x.tel){ x.tel = tel; persistDoc("students", sid, 0); }
  window.open(waLink(tel, text), "_blank"); }
/* ---------- Yedek ---------- */
let YEDEK = undefined;
function yedekBilgi(){ if(YEDEK !== undefined) return Promise.resolve(YEDEK);
  /* sunucudan oku (uygulama hafızasındaki eski kopya değil); ağ yoksa hafızadaki */
  const r = doc(fdb,"settings","yedek"); return getDocFromServer(r).catch(()=>getDoc(r)).then(sn=>{ YEDEK = sn.exists() ? sn.data() : null; return YEDEK; }).catch(()=>{ YEDEK = null; return null; }); }
function yedekIndir(){
  const m = x => Object.fromEntries([...x.entries()]);
  const veri = { tarih:nowISO(), students:m(S.students), coachNotes:m(S.cnotes), notifs:m(S.notifs), gorusmeler:m(S.gorus), settings:{main:S.settings} };
  const f = new File([JSON.stringify(veri, null, 1)], `zekacademy-yedek-${today()}.json`, {type:"application/json"});
  const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
  toast(`Yedek indirildi · ${S.students.size} öğrenci`); }
/* ---------- Günün özeti (sadece uygulama içinde) ---------- */
function gununOzeti(){
  const t = today(), dun = addDays(t,-1), items = [];
  const gt = gunGorusme(t).filter(g=>g.durum!=="iptal"), gl = gt.filter(g=>g.tur!=="rapor"), rp = gt.filter(g=>g.tur==="rapor"), sira = gl.find(g=>g.durum==="planli" && g.saat && hmTo(g.saat)+(g.sure||15) > nowMin()) || gl.find(g=>g.durum==="planli" && !g.saat);
  items.push({ic:"clock", k:gl.length?"":"bos", t: gl.length ? `<b>${gl.length} görüşme</b>${sira?` · sıradaki ${sira.saat||"(saat yok)"} ${esc(gorusAd(sira))}`:" · hepsi bitti"}` : "Bugün görüşme yok", act:`data-act="gday" data-v="${t}"`});
  if(rp.length) items.push({ic:"chat", k:"", t:(n=>`<b>${rp.length}</b> haftalık rapor günü · ${n===rp.length?"hepsi geldi":n?`${n} geldi, ${rp.length-n} bekleniyor`:"bekleniyor"}`)(rp.filter(g=>g.durum==="yapildi").length), act:`data-act="gday" data-v="${t}"`});
  let bugun = 0, gecik = 0; S.students.forEach((_,id)=>{ const d = odemeDurum(id); if(d.d===t && d.k==="turuncu") bugun++; if(d.k==="kirmizi"||d.k==="pembe") gecik++; });
  if(bugun || gecik) items.push({ic:"cal", k:gecik?"kotu":"", t:[bugun?`<b>${bugun}</b> ödeme günü bugün`:"", gecik?`<b>${gecik}</b> geciken ödeme`:""].filter(Boolean).join(" · "), act:`data-act="go" data-v="odeme"`});
  if(formSaglik().k==="kotu") items.push({ic:"alert", k:"kotu", t:`<b>Google Form bağlantısı</b> durmuş olabilir · ${esc(formDurumYazi().replace("⚠️ Sorun var · ",""))}`, act:`data-act="go" data-v="ayarlar"`});
  const yb = [...S.notifs.values()].filter(n=>n.type==="basvuru" && (n.durum||"yeni")==="yeni").length;
  if(yb) items.push({ic:"user", k:"iyi", t:`<b>${yb}</b> yeni başvuru bekliyor`, act:`data-act="go" data-v="basvuru"`});
  const isaret = [], sure = [];
  S.students.forEach((x,id)=>{ const l = dayTasks(x,dun); if(l.length && !l.some(z=>z.done)) isaret.push(x.name); if(l.length && !minutes(x,dun)) sure.push(x.name); });
  if(isaret.length) items.push({ic:"check", k:"uyari", t:`Dün görevlerini işaretlemeyen <b>${isaret.length}</b>: ${esc(isaret.slice(0,4).map(ilkAd).join(", "))}${isaret.length>4?"…":""}`, act:`data-act="go" data-v="ogrenciler"`});
  if(sure.length) items.push({ic:"timer", k:"uyari", t:`Dün çalışma süresi girmeyen <b>${sure.length}</b>: ${esc(sure.slice(0,4).map(ilkAd).join(", "))}${sure.length>4?"…":""}`, act:`data-act="go" data-v="ogrenciler"`});
  return `<div class="card gozet"><div class="sech"><h3>${icon("sun","sm")} Günün özeti</h3><span class="faint small">${longToday()}</span></div>
    <div class="gozl">${items.map(x=>`<button class="gozi ${x.k}" ${x.act}><span class="gzi">${icon(x.ic,"sm")}</span><span class="gzt">${x.t}</span>${icon("chev","sm")}</button>`).join("")}</div></div>`;
}

/* ---------- Görüşme modu: görüşmeye dokununca öğrencinin tek sayfalık özeti ---------- */
function cGmod(){
  const g = S.gsel && (S.gsel.startsWith("v:") ? gunGorusme(S.gsel.split(":")[2]).find(x=>x.id===S.gsel) : (S.gorus.get(S.gsel) ? {...S.gorus.get(S.gsel), id:S.gsel} : null));
  if(!g){ S.view = "gorusme"; return cGorusme(); }
  const sid = g.sid, s = sid && S.students.get(sid), back = `<button class="iconbtn" data-act="go" data-v="gorusme" aria-label="Geri">${icon("back")}</button>`;
  const R = g.tur==="rapor";
  const ust = `<div class="card gmhead"><div><div class="gmsaat num">${R?"Haftalık rapor":g.saat?`${g.saat} – ${toHm(hmTo(g.saat)+(g.sure||15))}`:"Saat belirlenmedi"}</div><div class="small muted">${GUN[dIdx(g.tarih)]}, ${trDate(g.tarih)} · ${R?"WhatsApp koçluğu":`${g.tur==="ilk"?"İlk görüşme":"Seans"} · ${g.sure||15} dk`}${g.durum==="yapildi"?` · <b style="color:var(--good)">${R?"Rapor geldi":"Yapıldı"}</b>`:g.durum==="gelmedi"?` · <b style="color:var(--bad)">Gelmedi</b>`:""}</div></div>
      <div class="pills">${s?waBtn(sid,true):""}<button class="btn sm" data-act="sheet" data-v="gplan" data-id="${g.id}">${icon("edit","xs")} Düzenle</button></div></div>`;
  if(!s) return `${topbar(`<h1 class="ttl">${esc(gorusAd(g))}</h1>`, "", back)}<div class="page wide">${ust}
    <div class="card"><p class="muted" style="margin:0">Bu kişi henüz öğrenci değil (ilk görüşme). Görüşmeden sonra Başvurular'dan öğrenci hesabını açabilirsin.</p>
    <div class="pills" style="margin-top:10px"><button class="btn sm pri" data-act="gdurum" data-id="${g.id}" data-v="yapildi">${icon("check","xs")} Yapıldı</button><button class="btn sm" data-act="gdurum" data-id="${g.id}" data-v="gelmedi">Gelmedi</button>${g.bid?`<button class="btn sm" data-act="go" data-v="basvuru">Başvuruya git</button>`:""}</div></div></div>`;
  const yeniHafta = pStart(s, g.tarih)===g.tarih, w = yeniHafta ? pStart(s, addDays(g.tarih,-1)) : pStart(s, g.tarih);
  const ws = weekStats(s, w), gl = weekGoals(s, w), days = pDays(s, w), mins = days.map(d=>minutes(s,d)), mx = Math.max(60, ...mins), m = coachMetrics(s);
  const den = [...exams(s,"TYT").map(d=>["TYT",d,tytTotal(d)]), ...exams(s,"AYT").map(d=>["AYT",d,aytTotal(d)])].sort((a,b)=>a[1].tarih<b[1].tarih?1:-1).slice(0,4);
  return `${topbar(`<div class="tttl"><h1 class="ttl" style="font-size:20px">${esc(s.name)}</h1><div class="faint small">${esc(s.alan)} · ${esc(s.sinif)}</div></div>`, `<button class="iconbtn" data-act="open" data-id="${sid}" aria-label="Öğrenci sayfası">${icon("user")}</button>`, back)}
  <div class="page wide">${ust}
    ${m.flags.length?`<div class="pills">${m.flags.map(f=>`<span class="pill ${f[0]}">${esc(f[1])}</span>`).join("")}</div>`:""}
    <div class="kpis">
      ${tile("t-g","target",ws.pct==null?"—":"%"+Math.round(ws.pct*100),`Görev uyumu · ${ws.done}/${ws.all}`)}
      ${tile("t-a","clock",fmtMin(ws.min),"Toplam çalışma")}
      ${tile("t-w","trend",fmt(m.lt),m.dlt!=null?`Son TYT · ${m.dlt>=0?"+":""}${fmt(m.dlt)}`:"Son TYT")}
      ${tile("t-r","flame",m.streak+" gün","Seri")}
    </div>
    <div class="card"><div class="sech"><h3>${yeniHafta?"Geçen hafta":"Bu hafta"} · ${shortDate(w)} – ${shortDate(addDays(w, days.length-1))}</h3></div>
      <div class="bars7">${days.map((d,i)=>`<div class="b7 ${d===today()?"today":""}"><em class="num">${mins[i]?fmtMin(mins[i]):""}</em><i style="height:${mins[i]/mx*100}%"></i><span>${GUNK[dIdx(d)]}</span></div>`).join("")}</div></div>
    <div class="card"><div class="sech"><h3>Hedef konular</h3><span class="faint small">${gl.list.length?`${gl.done}/${gl.list.length} bitti`:"Hedef girilmemiş"}</span></div>
      ${gl.list.length?`<div style="margin-top:6px">${gl.list.map(d=>`<div class="row"><span class="ri" style="${gl.h[d].done?"background:var(--goods);color:var(--good)":""}">${icon(gl.h[d].done?"check":"target","sm")}</span><div style="min-width:0"><div class="rt">${esc(d)}</div><div class="rs">${esc(gl.h[d].konu)}</div></div></div>`).join("")}</div>`:""}</div>
    ${den.length?`<div class="card"><h3>Son denemeler</h3><div style="margin-top:4px">${den.map(([t,d,n])=>`<div class="row"><span class="ri">${icon("chart","sm")}</span><div style="min-width:0"><div class="rt">${t} · ${esc(d.yayin||"Deneme")}</div><div class="rs">${trDate(d.tarih)}</div></div><b class="rx num">${fmt(n)}</b></div>`).join("")}</div></div>`:""}
    <label class="f">${R?"Rapor notu":"Görüşme notu"}<input type="text" id="gm-not" data-gnot="${g.id}" value="${esc(g.not||"")}" placeholder="ör. problemlere ağırlık ver"></label>
    <div class="gmacts"><button class="btn pri" data-act="gbitir" data-id="${g.id}" data-sid="${sid}" data-d="${g.tarih}">${icon("check","sm")} ${R?"Rapor geldi":"Yapıldı"} · yeni haftayı başlat</button>
      <button class="btn" data-act="gdurum" data-id="${g.id}" data-v="yapildi">${R?"Sadece rapor geldi":"Sadece yapıldı"}</button><button class="btn" data-act="gdurum" data-id="${g.id}" data-v="gelmedi">${R?"Rapor gelmedi":"Gelmedi"}</button></div>
  </div>`;
}

/* ---------- Gelir paneli (koça özel; taslak ödeme verileri varsayılan olarak hariç) ---------- */
const AYK = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];
function gelirVeri(taslak){
  const t = today(), ay = t.slice(0,7), aylar = []; for(let i=5;i>=0;i--){ const x = addMonthsISO(ay+"-15", -i).slice(0,7); aylar.push(x); }
  const tah = Object.fromEntries(aylar.map(a=>[a,0])); let buAyVade = 0, buAyOdenen = 0, geciken = 0, gecikenN = 0, gelecek30 = 0, aktif = 0, tutarlar = [], toplam = 0, yil = 0, aylik = 0, aylikN = 0; const yilK = t.slice(0,4);
  S.students.forEach((x,id)=>{ const o = odemeOf(id); if(!o || !o.bas || (o.taslak && !taslak)) return; const tu = num(o.tutar)||0;
    Object.values(o.odenen||{}).forEach(p=>{ const v = num(p.tutar) ?? tu, m = String(p.t||"").slice(0,7); toplam += v; if(m.slice(0,4)===yilK) yil += v; if(m in tah) tah[m] += v; });
    if(x.silindi) return; aktif++; if(tu){ tutarlar.push(tu); aylik += o.periyot==="hafta4" ? tu*365/12/28 : tu; aylikN++; }
    vadeler(o).forEach(d=>{ const paid = (o.odenen||{})[d];
      if(d.slice(0,7)===ay){ buAyVade += tu; if(paid) buAyOdenen += tu; }
      if(!paid && d < t){ geciken += tu; gecikenN++; }
      if(!paid && d >= t && d <= addDays(t,30)) gelecek30 += tu; }); });
  return {aylar, tah, buAyVade, buAyOdenen, geciken, gecikenN, gelecek30, aktif, toplam, yil, aylik:Math.round(aylik), aylikN, ort: tutarlar.length ? tutarlar.reduce((a,b)=>a+b,0)/tutarlar.length : 0}; }
function gelirOzet(){
  const taslakVar = [...S.students.keys()].some(id=>odemeOf(id)?.taslak), g = gelirVeri(!!S.gelirTaslak), mx = Math.max(1, ...g.aylar.map(a=>g.tah[a])), cur = g.aylar[g.aylar.length-1];
  const bas = [...S.notifs.values()].filter(n=>n.type==="basvuru" && !n.deneme), ay = today().slice(0,7);
  const ayB = bas.filter(n=>String(n.at).slice(0,7)===ay), ogr = bas.filter(n=>n.durum==="ogrenci");
  const pct = g.buAyVade ? Math.round(g.buAyOdenen/g.buAyVade*100) : 0;
  return `
    ${taslakVar?`<div class="seg"><button data-act="gtaslak" data-v="0" aria-pressed="${!S.gelirTaslak}">Gerçek veriler</button><button data-act="gtaslak" data-v="1" aria-pressed="${!!S.gelirTaslak}">Taslaklar dahil</button></div>`:""}
    <div class="card gtop"><small>TOPLAM GETİRİ</small><b class="num">${fmtTL(g.toplam)||"0 ₺"}</b><span class="muted small">Öğrencilerinden bugüne kadar tahsil ettiğin toplam</span>
      <div class="gtopa"><span><b class="num">${fmtTL(g.yil)||"0 ₺"}</b><small>${today().slice(0,4)} yılında</small></span><span><b class="num">${fmtTL(g.aylik)||"0 ₺"}</b><small>Aylık düzenli gelir · ${g.aylikN} öğrenci</small></span><span><b class="num">${fmtTL(g.aylik*12)||"0 ₺"}</b><small>Yıllık tahmini (bu düzenle)</small></span></div></div>
    <div class="kpis">
      ${tile("t-g","check",fmtTL(g.tah[cur])||"0 ₺","Bu ay tahsil edilen")}
      ${tile("t-a","cal",fmtTL(g.buAyVade-g.buAyOdenen)||"0 ₺",`Bu ay bekleyen · %${pct} tahsil`)}
      ${tile("t-r","alert",fmtTL(g.geciken)||"0 ₺",`Geciken · ${g.gecikenN} ödeme`)}
      ${tile("t-w","users",g.aktif,`Aktif öğrenci · ort. ${fmtTL(Math.round(g.ort))||"—"}`)}
    </div>
    <div class="card"><div class="sech"><h3>Aylık tahsilat</h3><span class="faint small">Son 6 ay · ödenme tarihine göre</span></div>
      <div class="gbars" role="img" aria-label="Son 6 ayın tahsilatı">${g.aylar.map(a=>{ const v = g.tah[a], h = v/mx*100, [y,m] = a.split("-");
        return `<button class="mbar ${a===cur?"cur":""}" data-tip="${AYK[+m-1]} ${y}: ${fmtTL(v)||"0 ₺"}" aria-label="${AYK[+m-1]} ${y}: ${fmtTL(v)||"0 ₺"}"><em class="num">${a===cur||v===mx&&v>0?(fmtTL(v)||""):""}</em><i style="height:${Math.max(v?3:0,h)}%"></i><span>${AYK[+m-1]}</span></button>`; }).join("")}</div>
      <p class="faint small" style="margin:8px 0 0">Bir sütuna dokununca tutarı görürsün.</p>
      <table class="sr-only"><caption>Aylık tahsilat</caption>${g.aylar.map(a=>`<tr><th>${a}</th><td>${g.tah[a]}</td></tr>`).join("")}</table></div>
    <div class="card"><div class="sech"><h3>Önümüzdeki 30 gün</h3><b class="num">${fmtTL(g.gelecek30)||"0 ₺"}</b></div><p class="muted small" style="margin:6px 0 0">Vadesi önümüzdeki 30 gün içinde gelecek ödemelerin toplamı.</p></div>
    <p class="faint small" style="text-align:center">${S.gelirTaslak?"Taslak ödeme verileri dahil edildi.":"Taslak ödeme verileri hariç."} Tutarı girilmemiş ödeme planları 0 ₺ sayılır. </p>`;
}

/* ---------- Ödeme takibi (sadece koç; coachNotes/{uid}.odeme) ---------- */
const DEF_ODEME_MESAJ = "Merhaba, bu mesaj aylık döngümüzü hatırlatma mesajıdır. Ödememizi yaptıysak bu mesajı dikkate almayalım, dekontu Zekeriya hocaya iletmen yeterli. Eğer önemli veya acil bir durum varsa Zekeriya hocaya rahatça söyleyebilirsin.";
const PERIYOT = {ay:"Aylık", hafta4:"4 haftada bir"};
const gunFark = (a,b) => Math.round((new Date(a+"T12:00:00") - new Date(b+"T12:00:00"))/864e5); /* a - b gün */
function addMonthsISO(d, n){ const [y,m,g] = d.split("-").map(Number); const t = new Date(y, m-1+n, 1, 12); const last = new Date(t.getFullYear(), t.getMonth()+1, 0).getDate(); t.setDate(Math.min(g,last)); return iso(t); }
const odemeOf = id => (S.cnotes.get(id)||{}).odeme || null;
/* Başlangıçtan itibaren ödeme günleri (bugünden ~2 ay sonrasına kadar) */
function vadeler(o){ if(!o || !o.bas) return []; const out = [], lim = addDays(today(), 62);
  for(let i=0; i<240; i++){ const d = o.periyot==="hafta4" ? addDays(o.bas, 28*i) : addMonthsISO(o.bas, i); if(d > lim) break; out.push(d); } return out; }
/* Durum: kirmizi (5 günden fazla gecikti), pembe (gecikti), turuncu (0–3 gün kaldı), tamam, yok */
function odemeDurum(id){ const o = odemeOf(id); if(!o || !o.bas) return {k:"yok", t:"Ödeme planı yok"};
  const paid = o.odenen||{}, t = today(), un = vadeler(o).filter(d=>!paid[d]);
  const late = un.filter(d=>d < t), next = un.find(d=>d >= t);
  if(late.length){ const g = gunFark(t, late[0]); return {k: g>5 ? "kirmizi" : "pembe", d:late[0], g, n:late.length, t:`${g} gün gecikti${late.length>1?` · ${late.length} ödeme bekliyor`:""}`}; }
  if(next){ const g = gunFark(next, t); if(g<=3) return {k:"turuncu", d:next, g, t: g===0 ? "Ödeme günü bugün" : `${g} gün kaldı`}; return {k:"tamam", d:next, g, t:`Sonraki ödeme ${trDate(next)}`}; }
  return {k:"tamam", t:"Güncel"}; }
const ODEME_SIRA = {kirmizi:0, pembe:1, turuncu:2, yok:3, tamam:4};
const ODEME_ETIKET = {kirmizi:"5 günü geçti", pembe:"Gecikti", turuncu:"Yaklaşıyor", tamam:"Güncel", yok:"Plan yok"};
const fmtTL = v => v==null || v==="" ? "" : Number(v).toLocaleString("tr-TR")+" ₺";
function odemeSay(){ const c = {kirmizi:0, pembe:0, turuncu:0, yok:0, tamam:0}; S.students.forEach((_,id)=>c[odemeDurum(id).k]++); return c; }
function setDuzen(id, z){ const cn = {...(S.cnotes.get(id)||{})}, eski = cn.duzen || {};
  if(z && (z.saat!==eski.saat || (z.sure||null)!==(eski.sure||null) || (z.gun??null)!==(eski.gun??null))){
    /* Gün "otomatik" iken görüşme, geçen haftaların son görüşmesinin gününde görünüyordu; saat değişince o kayıtlar artık devralınmadığı için gün kaymasın: o günü sabitle */
    if((z.gun==null || z.gun==="") && !isWA(S.students.get(id))){ const o = sonSaat(id, today()); if(o) z = {...z, gun: dIdx(o.tarih)}; }
    z = {...z, degis: z.degis || today()}; } /* düzen saati elle değişti: önceki haftaların saati artık devralınmaz */
  cn.duzen = z; S.cnotes.set(id, cn); persistDoc("coachNotes", id, 300); }
function setOdeme(id, fn){ const cn = {...(S.cnotes.get(id)||{})}; cn.odeme = {...(cn.odeme||{})}; fn(cn.odeme); if(!cn.odeme.bas) delete cn.odeme; S.cnotes.set(id, cn); persistDoc("coachNotes", id, 300); }
function cOdeme(){
  const c = odemeSay(), rows = sortedStudents().map(([id,x])=>({id,x,d:odemeDurum(id),o:odemeOf(id)})).sort((a,b)=>ODEME_SIRA[a.d.k]-ODEME_SIRA[b.d.k] || (a.d.d||"9").localeCompare(b.d.d||"9") || a.x.name.localeCompare(b.x.name,"tr"));
  const taslakVar = rows.some(r=>r.o && r.o.taslak), planYok = c.yok;
  const chip = (k,l) => `<div class="ochip o-${k}"><b class="num">${c[k]}</b><span>${l}</span></div>`;
  return `${topbar(`<h1 class="ttl">Ödemeler</h1>`, "", `<button class="iconbtn" data-act="go" data-v="daha" aria-label="Geri">${icon("back")}</button>`)}
  <div class="page wide">
    ${gelirOzet()}
    <h3 style="margin:6px 0 0">Öğrenci ödemeleri</h3>
    <div class="ochips">${chip("kirmizi","5 günü geçen")}${chip("pembe","Geciken")}${chip("turuncu","3 gün içinde")}${chip("tamam","Güncel")}</div>
    ${taslakVar||planYok?`<div class="card" style="box-shadow:none;border-style:dashed">${taslakVar?`<p class="small" style="margin:0 0 10px"><b>Taslak veriler gösteriliyor.</b> Başlangıç tarihleri örnek olarak oluşturuldu; gerçek tarihleri girince taslak etiketi kalkar.</p>`:""}
      <div class="pills">${planYok?`<button class="btn sm" data-act="otaslak">${icon("plus","xs")} ${planYok} öğrenciye taslak tarih ver</button>`:""}${taslakVar?`<button class="btn sm danger" data-act="otaslaksil">Taslakları sil</button>`:""}</div></div>`:""}
    <div class="olist">${rows.map(({id,x,d,o})=>`<div class="orow o-${d.k}"><button class="ohead" data-act="sheet" data-v="odeme" data-id="${id}"><span class="av">${esc(initials(x.name))}</span><div style="min-width:0;flex:1"><b>${esc(x.name)}</b>${o&&o.taslak?` <span class="pill">taslak</span>`:""}
        <div class="osub">${esc(paketOf(x).n)} · ${o&&o.bas?`${PERIYOT[o.periyot||"ay"]}${o.tutar?" · "+fmtTL(o.tutar):""} · Başlangıç ${shortDate(o.bas)}${(t=>t?` · <b>toplam ${fmtTL(t)}</b>`:"")(Object.values(o.odenen||{}).reduce((a,p)=>a+(num(p.tutar) ?? num(o.tutar) ?? 0),0))}`:"Başlangıç tarihi girilmedi"}</div></div>
        <div class="ostat"><span class="otag">${ODEME_ETIKET[d.k]}</span><span class="small">${esc(d.t)}</span></div></button>
        ${d.k==="kirmizi"||d.k==="pembe"||d.k==="turuncu"?`<button class="btn sm ${d.k==="turuncu"?"":"pri"} opay" data-act="odendi" data-id="${id}" data-d="${d.d}">${icon("check","xs")} ${shortDate(d.d)} ödendi</button>`:""}</div>`).join("") || `<div class="card"><div class="empty">Henüz öğrenci yok.</div></div>`}</div>
    <p class="faint small" style="text-align:center">${cfg().odemeAcik?`Ödemesi yapılmamış öğrenciye ödeme gününde ve 5 gün sonra saat ${esc(cfg().odemeSaat)}'de hatırlatma bildirimi gider (taslaklara gitmez). `:""}Pembe: ödeme günü geçti · Kırmızı: 5 günden fazla gecikti · Turuncu: 3 gün ya da daha az kaldı. Bu sayfayı sadece sen görürsün.</p>
  </div>`;
}
/* Taslak: mevcut öğrencilere farklı durumlar gösterecek örnek başlangıç tarihleri */
function odemeTaslak(){ const fark = [-9,-3,2,0,12,-6,5,1,20,-2], t = today(); let i = 0;
  sortedStudents().forEach(([id])=>{ if(odemeOf(id)) return; const f = fark[i++ % fark.length], cur = addDays(t, f);
    const bas = addMonthsISO(cur, -(1 + i%3)); const o = {bas, tutar:1000, periyot:"ay", taslak:true, odenen:{}};
    vadeler(o).forEach(d=>{ if(d < cur) o.odenen[d] = {t:d, tutar:1000}; });
    setOdeme(id, x=>Object.assign(x,o)); });
  toast("Taslak ödeme tarihleri oluşturuldu"); }

/* ---------- Koç ---------- */
function coachShell(){
  const unread = [...S.notifs.values()].filter(n=>!n.read).length;
  const pages = {yahya:kyYahya, yahyaogr:kyKonusma, kmogr:kmkOgrSayfa, mesajlar:cMesajlar, sohbet:cSohbet, socoz:pSoruCoz, aipanel:cAiPanel, ozet:cOzet, ogrenciler:cList, detay:cDetail, program:cProgram, bildirim:cBell, daha:cMore, ayarlar:cSettings, odeme:cOdeme, basvuru:cBasvuru, giris:cGiris, gorusme:cGorusme, gelir:cOdeme, gmod:cGmod, gruplar:()=>cGruplar(false), sinif:()=>cGruplar(true), havuz:cHavuz, kitap:pKitap, hikaye:cHikayeler, kamp:cKamp};
  if(S.view==="sohbet") return `<div class="shell msgshell">${cSohbet()}</div>`;
  let govde; try{ govde = (pages[S.view]||cOzet)(); }catch(e){ console.error(e); const yer = String(e && e.stack || "").split("\n").slice(0,3).join(" · "); govde = `${topbar(`<h1 class="ttl">Sayfa açılamadı</h1>`)}<div class="page"><div class="card"><p>Bu sayfa çizilirken bir hata oldu. Bu ekranın görüntüsünü Claude'a gönder.</p><p class="small faint" style="word-break:break-all">${esc(S.view)} · ${esc(String(e && e.message || e))}</p><p class="small faint" style="word-break:break-all">${esc(yer)}</p><button class="btn pri" data-act="go" data-v="ozet">Özet'e dön</button></div></div>`; }
  return `<div class="shell">${govde}</div>` + navHTML([["ozet","home","Özet"],["sinif","users","Sınıf"],["program","cal","Haftalık Program",true],["gorusme","clock","Görüşmeler",false,gunGorusme(today()).filter(g=>g.durum==="planli").length],["daha","more","Daha Fazla",false,unread]]);
}
const sortedStudents = () => [...S.students.entries()].sort((a,b)=>a[1].name.localeCompare(b[1].name,"tr"));
function cOzet(){
  const all = sortedStudents().map(([id,s])=>({id,s,m:coachMetrics(s)}));
  const n = all.length, unread = [...S.notifs.values()].filter(x=>!x.read).length;
  const withP = all.filter(x=>x.m.w.pct!=null), avgP = withP.length ? withP.reduce((a,x)=>a+x.m.w.pct,0)/withP.length : null;
  /* Öğrenci başı günlük çalışma (koçun isteği): son 7 tam günde (dün ve öncesi) her öğrencinin EN ÇOK çalıştığı 3 günün ortalaması, sonra öğrencilerin ortalaması; hiç süre girmeyen (kronometre açmayan) öğrenciler hesaba katılmaz */
  const t0 = today(), son7 = [1,2,3,4,5,6,7].map(i=>addDays(t0,-i));
  const gunDk = all.map(x=>son7.map(d=>minutes(x.s,d,false)).sort((a,b)=>b-a).slice(0,3)).filter(L=>L[0]>0).map(L=>L.reduce((a,v)=>a+v,0)/3);
  const gunOrt = gunDk.length ? gunDk.reduce((a,v)=>a+v,0)/gunDk.length : 0;
  const att = all.filter(x=>x.m.score>0).sort((a,b)=>b.m.score-a.m.score);
  const q = normName(S.q);
  const rows = all.filter(x=>!q || normName(x.s.name).includes(q)).sort((a,b)=>b.m.score-a.m.score || a.s.name.localeCompare(b.s.name,"tr"));
  return `${topbar(`<div class="logo"><span class="lm">${LOGO}</span>Koç Paneli</div>`, temaBtn()+msgBtn()+bellBtn(unread))}
  <div class="page wide">
    <div class="hello"><p class="small" style="margin:0">${longToday()}</p><h1>Günaydın hocam</h1><p>Öğrencilerinin bu haftaki durumu. Bu sayfayı sadece sen görürsün.</p></div>
    ${pushCard()}
    <div class="kpis">
      ${tile("t-a","users",n,"Öğrenci")}
      ${tile("t-g","target",avgP==null?"—":"%"+Math.round(avgP*100),"Ortalama program uyumu")}
      ${tile("t-w","clock",fmtMin(gunOrt),"Ortalama günlük saat")}
      ${tile("t-r","alert",att.length,"İlgilenmen gereken")}
    </div>
    ${apiKart()}
    <button class="card kmkev" data-act="go" data-v="kamp"><span class="kmkevi">45</span><div><b>45 Günde TYT kampı</b><small>${KMK.ogr ? `${KMK.ogr.length} kamp öğrencisi · ` : ""}Program yükleme, öğrenci ekleme, blok renkleri</small></div>${icon("chev","sm")}</button>
    ${gununOzeti()}
    ${att.length?`<div class="card"><div class="sech"><h3>Dikkat gerektirenler</h3></div><div style="margin-top:4px">${att.slice(0,6).map(x=>`<button class="srow" data-act="open" data-id="${x.id}"><span class="av">${esc(initials(x.s.name))}</span><div style="min-width:0"><b>${esc(x.s.name)}</b><div class="pills" style="margin-top:4px">${x.m.flags.map(f=>`<span class="pill ${f[0]}">${esc(f[1])}</span>`).join("")}</div></div><span class="rx faint">${icon("chev","sm")}</span></button>`).join("")}</div></div>`:""}
    <div class="card"><div class="sech"><h3>Tüm öğrenciler</h3><button class="btn sm pri" data-act="sheet" data-v="ogrenci">${icon("plus","xs")} Ekle</button></div>
      <div class="search" style="margin-top:12px">${icon("search","sm")}<input type="text" id="q" data-act="q" value="${esc(S.q)}" placeholder="Öğrenci ara"></div>
      <div style="margin-top:6px">${rows.length? rows.map(x=>studentRow(x)).join("") : `<div class="empty">${n?"Aramaya uyan öğrenci yok.":"Henüz öğrenci yok. Kayıt linkini öğrencilerine gönderebilir ya da buradan ekleyebilirsin."}</div>`}</div></div>
  </div>`;
}
function studentRow({id,s,m}){
  return `<button class="srow" data-act="open" data-id="${id}"><span class="av">${esc(initials(s.name))}</span><div style="min-width:0"><b>${esc(s.name)}</b> <span class="faint small">${esc(s.alan)} · ${esc(s.sinif)}</span>
    <div class="smet"><span>Uyum <b class="num">${m.w.pct==null?"—":"%"+Math.round(m.w.pct*100)}</b></span><span>Çalışma <b class="num">${fmtMin(m.w.min)}</b></span><span>Son TYT <b class="num">${fmt(m.lt)}</b>${m.dlt!=null?` <span class="${m.dlt>=0?"up":"down"}">${m.dlt>=0?"+":""}${fmt(m.dlt)}</span>`:""}</span><span>Seri <b class="num">${m.streak}</b></span></div></div>
    <span class="rx">${Object.keys(s.bildirim?.tokens||{}).length?`<span title="Bildirimleri açık" style="color:var(--good)">${icon("bell","xs")}</span>`:`<span title="Bildirimleri kapalı" style="opacity:.35">${icon("bell","xs")}</span>`}${m.flags.some(f=>f[0]==="bad")?`<span class="pill bad">!</span>`:""}${icon("chev","sm")}</span></button>`;
}
function cList(){
  const q = normName(S.q);
  const all = sortedStudents().map(([id,s])=>({id,s,m:coachMetrics(s)})).filter(x=>!q || normName(x.s.name).includes(q));
  return `${topbar(`<h1 class="ttl">Öğrenciler <span class="faint" style="font-weight:600">${S.students.size}</span></h1>`, `<button class="iconbtn" data-act="sheet" data-v="ogrenci" aria-label="Öğrenci ekle">${icon("plus")}</button>`, `<button class="iconbtn" data-act="go" data-v="sinif" aria-label="Sınıfa dön">${icon("back")}</button>`)}
  <div class="page wide">
    <div class="search">${icon("search","sm")}<input type="text" id="q" data-act="q" value="${esc(S.q)}" placeholder="Öğrenci ara"></div>
    <div class="pills"><button class="btn sm" data-act="sheet" data-v="girisler">🔑 Giriş bilgilerini WhatsApp’tan gönder</button></div>
    <div class="card">${all.length? all.map(studentRow).join("") : `<div class="empty">Öğrenci bulunamadı.</div>`}</div>
  </div>`;
}
function cDetail(){
  const s = st(); if(!s){ S.view="ogrenciler"; return cList(); }
  const sqb = soruList(S.cur).filter(([,q])=>q.durum!=="cozuldu").length;
  const tabs = [["ozet","Özet"],["program","Program"],["analiz","Analiz"],["konular","Konular"],["cetele","Çetele"],["calisma","Çalışma"],["sorular",`Sorular${sqb?` <span class="tcnt">${sqb}</span>`:""}`]];
  const acc = accountOf(S.cur);
  const body = {ozet:()=>cSummary(s)+karneKocKart(s)+veliKocKart(s)+kvKocKart(s), program:()=>pProgram(s,true), analiz:()=>pAnaliz(s), konular:()=>pKonular(s), cetele:()=>pCetele(s), calisma:()=>pCalisma(s), sorular:()=>{ sorularOgrenci(S.cur); return pSorular(s, S.cur); }}[S.dtab] || (()=>cSummary(s));
  return `${topbar(`<div class="tttl"><h1 class="ttl" style="font-size:20px">${esc(s.name)}</h1><div class="faint small">${esc(s.alan)} · ${esc(s.sinif)}${isWA(s)?" · WhatsApp koçluğu":""}${s.okul?" · "+esc(s.okul):""}${acc?" · @"+esc(acc.u):" · hesap yok"}${(d=>` · <span class="gtdur ${d.k}" style="font-size:11px;padding:1px 6px">${d.k==="hic"?"hiç girmedi":"son giriş "+d.yazi.charAt(0).toLocaleLowerCase("tr")+d.yazi.slice(1)}</span>`)(girisDurum(s))}</div></div>`, `<button class="iconbtn" data-act="msgogr" data-id="${S.cur}" aria-label="Uygulamadan mesaj">${icon("chat")}${msgOkunmadi(S.cur)?`<span class="dot">${msgOkunmadi(S.cur)}</span>`:""}</button><button class="iconbtn" data-act="sheet" data-v="wa" data-sid="${S.cur}" aria-label="WhatsApp mesajı">${icon("chat")}</button><button class="iconbtn" data-act="sheet" data-v="ogrenci" data-id="${S.cur}" aria-label="Öğrenciyi düzenle">${icon("edit")}</button>`, `<button class="iconbtn" data-act="go" data-v="ozet" aria-label="Geri">${icon("back")}</button>`)}
  <div class="page wide"><div class="tabs">${tabs.map(([k,n])=>`<button data-act="dtab" data-v="${k}" aria-pressed="${S.dtab===k}">${n}</button>`).join("")}</div>${body()}</div>`;
}
/* ---------- Günlük görev listesi: her görev ayrı satır (metin kutusu gibi yazılır, Enter yeni satır) ---------- */
const DERS_ANAHTAR = [["mat",/matemat|problem|\bmat\b|türev|integral|limit\b|logaritma|polinom/],["geo",/geometri|\bgeo\b/],["fiz",/fizik/],["kim",/kimya/],["bio",/biyoloji|\bbiyo/],["tr",/türkçe|paragraf|dil bilgisi|dilbilgisi/],["ede",/edebiyat/],["tar",/tarih|inkılap/],["cog",/coğrafya/],["fel",/felsefe|psikoloji|sosyoloji|mantık/],["din",/din kültürü|\bdin\b/],["den",/deneme/],["oku",/kitap okuma|okuma/]];
const dersKodu = t => { const l = trLow(t); return (DERS_ANAHTAR.find(([,r])=>r.test(l))||[""])[0]; };
/* Haftalık hedef satırı: ders rengi, konu, kitap ve hoca çipleri */
function kaynakCipleri(s, d, k, ex=""){ const L = kaynakBol(k==="kitap" ? kitapK(s,d,ex) : hoca(s,d));
  return `<div class="gk gk-${k} ${ex?"ex-"+ex:""}" data-ex="${ex}"><span class="gkl">${icon(k==="kitap"?"book":"users","xs")}${k==="kitap"?(ex?ex:"Kitap"):"Hoca"}</span><div class="gchips">${L.map(x=>`<span class="kc">${esc(x)}<button type="button" data-act="kcsil" data-k="${k}" data-ex="${ex}" data-ders="${esc(d)}" data-v="${esc(x)}" aria-label="${esc(x)} kaldır">×</button></span>`).join("")}<button type="button" class="kadd" data-act="sheet" data-v="kaynak" data-k="${k}" data-ex="${ex}" data-ders="${esc(d)}" aria-label="${esc(d)} ${ex} ${k} ekle">${icon("plus","xs")}${L.length?"":(k==="kitap"?(ex?ex+" kitabı ekle":"Kitap ekle"):"Hoca ekle")}</button></div></div>`; }
function hedefSatir(s, w, h, d){ const hd = h[d]||{};
  return `<div class="gc ${hd.konu?"":"bos"}" data-c="${dersKodu(d)}"><div class="gch">${hd.konu?`<button class="tick sm" data-act="gtick" data-w="${w}" data-ders="${esc(d)}" aria-pressed="${!!hd.done}" aria-label="${esc(d)} tamamlandı">${icon("check","xs")}</button>`:`<span class="tick sm ghost"></span>`}<b>${esc(d)}</b></div>
    <button type="button" class="kpick" id="hk-${esc(d)}" data-act="sheet" data-v="konu" data-ders="${esc(d)}">${hd.konu?`<span class="kchs">${konuCipleri(s,d,hd.konu)}</span>`:`<span class="faint">Bitirilecek konu seç</span>`}<span class="kpi">${icon("search","xs")}</span></button>
    <div class="gkyn">${ikiSinavli(s,d) ? kaynakCipleri(s,d,"kitap","TYT")+kaynakCipleri(s,d,"kitap","AYT") : kaynakCipleri(s,d,"kitap")}${kaynakCipleri(s,d,"hoca")}</div></div>`; }
function kysNot(kaydet){ const e = $("#kysel"); if(e) e.textContent = KYS.length ? `Seçili: ${KYS.join(" + ")}` : "Seçim yok";
  if(!kaydet || !S.kyn) return; const {d, k, ex} = S.kyn, v = KYS.join(" + "), alan = k==="kitap" ? "kitaplar" : "hocalar", key = k==="kitap" && ex==="AYT" ? d+"|AYT" : d;
  mutate(x=>{ x[alan] = x[alan]||{}; if(v) x[alan][key] = v; else delete x[alan][key]; });
  const g = [...document.querySelectorAll(`#root .gk-${k} .kadd`)].find(x=>x.dataset.ders===d && (x.dataset.ex||"")===(ex||""))?.closest(".gk"); if(g) g.outerHTML = kaynakCipleri(st(), d, k, ex||""); }
function tlSure(t){ if(/\d\s*(saat|sa|dk|dakika)\b/i.test(t)) return ""; const h = parseHours(t); return h ? "≈ "+fmtMin(h*60) : ""; } /* satırda süre yazıyorsa tekrar gösterme */
const TL_BTN = `<span class="tacts"><button type="button" class="tx tc" data-act="tkopya" aria-label="Görevi kopyala" title="Kopyala">${'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>'}</button><button type="button" class="tx" data-act="tdel" aria-label="Görevi sil">×</button></span>`;
function tlSatir(t, done, bos){ return `<div class="tr ${done?"ok":""} ${bos?"yeni":""}" data-c="${bos?"":dersKodu(t)}">${bos?"":`<span class="tgrip" data-grip title="Sürükleyip taşı" aria-label="Görevi taşı"><svg viewBox="0 0 10 16" width="8" height="14" fill="currentColor"><circle cx="2.5" cy="3" r="1.4"/><circle cx="7.5" cy="3" r="1.4"/><circle cx="2.5" cy="8" r="1.4"/><circle cx="7.5" cy="8" r="1.4"/><circle cx="2.5" cy="13" r="1.4"/><circle cx="7.5" cy="13" r="1.4"/></svg></span>`}<span class="tdot">${done?icon("check","xs"):""}</span><div class="tmain"><div class="tghost" aria-hidden="true"></div><textarea rows="1" class="tin" data-tl="1" placeholder="${bos?"+ Görev yaz":""}" aria-label="Görev">${esc(t)}</textarea><span class="tdur">${esc(tlSure(t))}</span></div>${bos?"":TL_BTN}</div>`; }
const TL_GRIP = `<span class="tgrip" data-grip title="Sürükleyip taşı" aria-label="Görevi taşı"><svg viewBox="0 0 10 16" width="8" height="14" fill="currentColor"><circle cx="2.5" cy="3" r="1.4"/><circle cx="7.5" cy="3" r="1.4"/><circle cx="2.5" cy="8" r="1.4"/><circle cx="7.5" cy="8" r="1.4"/><circle cx="2.5" cy="13" r="1.4"/><circle cx="7.5" cy="13" r="1.4"/></svg></span>`;
/* Sürükle-bırak: görevi aynı gün içinde ya da başka güne taşı (fare ve dokunmatik) */
let SUR = null, UZUN = null;
function surBasla(e){ const {row} = SUR, r = row.getBoundingClientRect(); SUR.basla = true; SUR.dx = e.clientX - r.left; SUR.dy = e.clientY - r.top;
  const ph = document.createElement("div"); ph.className = "tph"; ph.style.height = r.height+"px"; row.after(ph); SUR.ph = ph;
  row.classList.add("surukle"); Object.assign(row.style, {width:r.width+"px", left:r.left+"px", top:r.top+"px"}); document.body.classList.add("suruk"); }
document.addEventListener("pointerdown", e=>{ if(e.button>0) return; const g = e.target.closest && e.target.closest("[data-grip]");
  if(g){ const row = g.closest(".tr"); if(!row) return; e.preventDefault(); SUR = {row, src:row.closest(".tl"), x0:e.clientX, y0:e.clientY, basla:false, id:e.pointerId}; try{ g.setPointerCapture(e.pointerId); }catch(_){} return; }
  /* Uzun basma: görevin herhangi bir yerine ~0,4 sn basılı tut → taşı */
  const row = e.target.closest && e.target.closest(".tl .tr:not(.yeni)"); if(!row || e.target.closest("[data-act]")) return;
  clearTimeout(UZUN?.t); UZUN = {row, x0:e.clientX, y0:e.clientY, x:e.clientX, y:e.clientY, id:e.pointerId};
  UZUN.t = setTimeout(()=>{ const u = UZUN; UZUN = null; if(!u || !u.row.isConnected) return; if(document.activeElement && document.activeElement.blur) document.activeElement.blur(); try{ getSelection().removeAllRanges(); }catch(_){}
    SUR = {row:u.row, src:u.row.closest(".tl"), x0:u.x, y0:u.y, basla:false, id:u.id, uzun:true}; surBasla({clientX:u.x, clientY:u.y}); u.row.style.left = (u.x - SUR.dx)+"px"; u.row.style.top = (u.y - SUR.dy)+"px"; try{ navigator.vibrate && navigator.vibrate(18); }catch(_){} }, 420); });
document.addEventListener("pointermove", e=>{ if(UZUN && e.pointerId===UZUN.id){ UZUN.x = e.clientX; UZUN.y = e.clientY; if(Math.hypot(e.clientX-UZUN.x0, e.clientY-UZUN.y0) > 8){ clearTimeout(UZUN.t); UZUN = null; } } }, true);
document.addEventListener("touchmove", e=>{ if(SUR && SUR.basla) e.preventDefault(); }, {passive:false}); /* taşırken sayfa kaymasın */
document.addEventListener("contextmenu", e=>{ if(SUR || (UZUN && e.target.closest && e.target.closest(".tl"))) e.preventDefault(); });
document.addEventListener("pointermove", e=>{ if(!SUR || e.pointerId!==SUR.id) return; const {row} = SUR;
  if(!SUR.basla){ if(Math.hypot(e.clientX-SUR.x0, e.clientY-SUR.y0) < 5) return; surBasla(e); }
  row.style.left = (e.clientX - SUR.dx)+"px"; row.style.top = (e.clientY - SUR.dy)+"px";
  if(e.clientY < 70) window.scrollBy(0, -12); else if(e.clientY > innerHeight - 90) window.scrollBy(0, 12);
  row.style.visibility = "hidden"; const alt = document.elementFromPoint(e.clientX, e.clientY); row.style.visibility = "";
  const box = alt && alt.closest(".tl"); if(!box) return;
  const satirlar = [...box.querySelectorAll(".tr:not(.surukle):not(.yeni)")]; const once = satirlar.find(x=>{ const r = x.getBoundingClientRect(); return e.clientY < r.top + r.height/2; });
  if(once) once.before(SUR.ph); else { const y = box.querySelector(".tr.yeni"); if(y) y.before(SUR.ph); else box.appendChild(SUR.ph); } });
function surBitir(e){ if(UZUN && e && e.pointerId===UZUN.id){ clearTimeout(UZUN.t); UZUN = null; } if(!SUR || (e && e.pointerId!==SUR.id)) return; const {row, src, ph, basla} = SUR; SUR = null; document.body.classList.remove("suruk"); if(!basla) return;
  row.classList.remove("surukle"); row.removeAttribute("style"); const hedef = ph.closest(".tl"); ph.replaceWith(row); tlBoyut(row);
  tlSync(src); if(hedef && hedef!==src){ tlSync(hedef); const g = document.querySelector(`.dcard #tl-${hedef.dataset.i}`)?.closest(".dcard")?.querySelector(".dch b")?.textContent; toast(`${g||"Diğer güne"} taşındı`); } }
document.addEventListener("pointerup", surBitir); document.addEventListener("pointercancel", surBitir);
function panoGuncelle(){ const n = (S.pano||[]).length; document.querySelectorAll(".pbar").forEach(x=>{ x.hidden = !n; const b = x.querySelector("[data-act=tyapistir]"); if(b) b.innerHTML = `📋 Yapıştır <b>${n>1?n+" görev":esc(S.pano[0]||"")}</b>`; }); }
function tlBoyut(kok){ (kok||document).querySelectorAll(".tin").forEach(x=>{ x.style.height = "auto"; x.style.height = x.scrollHeight+"px"; }); }
function tlSync(box){ const ta = document.getElementById("pl-"+box.dataset.i); if(!ta) return;
  const v = [...box.querySelectorAll(".tin")].map(x=>x.value.replace(/\s+/g," ").trim()).filter(Boolean).join("\n");
  if(ta.value !== v){ ta.value = v; ta.dispatchEvent(new Event("input",{bubbles:true})); }
  const son = box.lastElementChild; if(!son || !son.classList.contains("yeni") || son.querySelector(".tin").value.trim()){ if(son && son.classList.contains("yeni")){ son.classList.remove("yeni"); son.insertAdjacentHTML("beforeend", TL_BTN); son.insertAdjacentHTML("afterbegin", TL_GRIP); son.querySelector(".tin").placeholder = ""; } box.insertAdjacentHTML("beforeend", tlSatir("", false, true)); } }
function tlSatirGuncelle(tin){ const r = tin.closest(".tr"); if(!r) return; tin.style.height = "auto"; tin.style.height = tin.scrollHeight+"px"; if(!r.classList.contains("yeni")) r.dataset.c = dersKodu(tin.value); r.querySelector(".tdur").textContent = tlSure(tin.value); }
/* Blok / hızlı ekle: güne satır ekle */
function gunEkle(d, t){ const i = pIdx(st(), d), box = document.getElementById("tl-"+i);
  if(box){ const yeni = box.querySelector(".tr.yeni"); yeni.insertAdjacentHTML("beforebegin", tlSatir(t, false)); tlBoyut(box); tlSync(box); return; }
  const ta = document.getElementById("pl-"+i); if(ta){ ta.value = (ta.value.trim()? ta.value.replace(/\s+$/,"")+"\n" : "") + t; ta.dispatchEvent(new Event("input",{bubbles:true})); } }
/* Yazarken otomatik tamamlama: "AYT Fiz" → "AYT Fizik Çalışması (1,5 saat)" (Enter veya Tab ile kabul) */
let ONERI = null, ONERI_ZAMAN = 0;
function oneriListesi(){ if(ONERI && Date.now()-ONERI_ZAMAN < 20000) return ONERI; const m = new Map(), ekle = (t, w) => { t = String(t||"").replace(/\s+/g," ").trim(); if(t.length > 2) m.set(t, (m.get(t)||0) + w); };
  const s = st(); if(s) Object.values(s.weeks||{}).forEach(x=>Object.values(x).forEach(l=>(l||[]).forEach(k=>ekle(taskText(k), 5))));
  cfg().quick.forEach(t=>ekle(t, 2)); S.students.forEach((x,id)=>{ if(id===sid()) return; Object.values(x.weeks||{}).forEach(w=>Object.values(w).forEach(l=>(l||[]).forEach(k=>ekle(taskText(k), 1)))); });
  ONERI = [...m.entries()].sort((a,b)=>b[1]-a[1] || a[0].length-b[0].length).map(([t])=>t); ONERI_ZAMAN = Date.now(); return ONERI; }
function oneriGoster(t){ const g = t.parentElement && t.parentElement.querySelector(".tghost"); if(!g) return; const v = t.value;
  const temizle = () => { g.innerHTML = ""; delete t.dataset.oneri; };
  if(document.activeElement!==t || v.trim().length < 2 || t.selectionStart !== v.length || /\n/.test(v)) return temizle();
  const lv = trLow(v), bul = oneriListesi().find(x=>x.length > v.length && trLow(x).startsWith(lv)); if(!bul) return temizle();
  t.dataset.oneri = bul; g.innerHTML = `<span class="tgt">${esc(v)}</span><span class="tgr">${esc(bul.slice(v.length))}</span><span class="tgk">↵</span>`; }
function oneriKabul(t){ if(!t.dataset.oneri) return false; t.value = t.dataset.oneri; delete t.dataset.oneri; const g = t.parentElement.querySelector(".tghost"); if(g) g.innerHTML = ""; tlSatirGuncelle(t); t.setSelectionRange(t.value.length, t.value.length); return true; }
document.addEventListener("focusout", e=>{ if(e.target.classList && e.target.classList.contains("tin")){ const g = e.target.parentElement.querySelector(".tghost"); if(g) g.innerHTML = ""; delete e.target.dataset.oneri; } });
document.addEventListener("keydown", e=>{ const t = e.target; if(!t.classList || !t.classList.contains("tin")) return; const r = t.closest(".tr"), box = t.closest(".tl");
  if((e.key==="Tab" || e.key==="ArrowRight") && t.dataset.oneri && t.selectionStart===t.value.length){ e.preventDefault(); oneriKabul(t); const bx = t.closest(".tl"); clearTimeout(t._z); t._z = setTimeout(()=>tlSync(bx), 200); return; }
  if(e.key==="Escape" && t.dataset.oneri){ e.preventDefault(); const g = t.parentElement.querySelector(".tghost"); if(g) g.innerHTML = ""; delete t.dataset.oneri; return; }
  if(e.key==="Enter" && !e.shiftKey){ e.preventDefault(); oneriKabul(t); if(!t.value.trim() && r.classList.contains("yeni")) return;
    if(r.classList.contains("yeni")){ tlSync(box); box.lastElementChild.querySelector(".tin").focus(); return; }
    const pos = t.selectionStart, sag = t.value.slice(pos); t.value = t.value.slice(0,pos).trim(); tlSatirGuncelle(t);
    r.insertAdjacentHTML("afterend", tlSatir(sag.trim(), false)); const n = r.nextElementSibling.querySelector(".tin"); tlSatirGuncelle(n); n.focus(); n.setSelectionRange(0,0); tlSync(box); return; }
  if(e.key==="Backspace" && t.selectionStart===0 && t.selectionEnd===0 && !r.classList.contains("yeni")){ const onc = r.previousElementSibling; if(!onc && t.value) return; e.preventDefault();
    if(onc){ const pt = onc.querySelector(".tin"), L = pt.value.length; pt.value = pt.value + (t.value ? (pt.value?" ":"") + t.value : ""); r.remove(); tlSatirGuncelle(pt); pt.focus(); pt.setSelectionRange(L,L); }
    else { r.remove(); box.querySelector(".tin")?.focus(); } tlSync(box); return; }
  if(e.key==="ArrowUp" && t.selectionStart===0){ const p = r.previousElementSibling?.querySelector(".tin"); if(p){ e.preventDefault(); p.focus(); } }
  if(e.key==="ArrowDown" && t.selectionEnd===t.value.length){ const n = r.nextElementSibling?.querySelector(".tin"); if(n){ e.preventDefault(); n.focus(); } } });
document.addEventListener("paste", e=>{ const t = e.target; if(!t.classList || !t.classList.contains("tin")) return; const txt = (e.clipboardData||window.clipboardData)?.getData("text")||""; if(!/\n/.test(txt)) return;
  e.preventDefault(); const r = t.closest(".tr"), box = t.closest(".tl"), L = txt.split(/\r?\n/).map(x=>x.trim()).filter(Boolean); if(!L.length) return;
  const pos = t.selectionStart, bas = t.value.slice(0,pos), son = t.value.slice(t.selectionEnd); t.value = (bas + L[0]).trim(); tlSatirGuncelle(t);
  let cur = r; L.slice(1).forEach((x,k)=>{ cur.insertAdjacentHTML("afterend", tlSatir(k===L.length-2 ? (x+" "+son).trim() : x, false)); cur = cur.nextElementSibling; });
  if(r.classList.contains("yeni") && L.length>1){ r.classList.remove("yeni"); r.insertAdjacentHTML("beforeend", TL_BTN); r.insertAdjacentHTML("afterbegin", TL_GRIP); }
  tlBoyut(box); tlSync(box); });
/* ---------- Blok ekle: ders → tür → (konu) → süre seçerek görev satırı oluşturma ---------- */
const BLK_TUR = [["konusoru","Konu Soru","Konu Soru Çalışması"],["tekrar","Tekrar","Tekrar"],["brans","Branş","Branş Denemesi"],["deneme","Genel Deneme","Genel Deneme"],["sb","Soru bankası","Soru Bankası"],["rutin","Günlük rutin",""]];
const BLK_ETIKET = {};
const BLK_RUTIN = ["Paragraf","Problem"], BLK_ADET = [10,20,30,40];
const turBasili = (b, k) => b.tur===k;
const BLK_SURE = [0.5,1,1.5,2,2.5,3,3.5];
const sureYaz = h => h < 1 ? `${Math.round(h*60)} dk` : `${String(Math.round(h*100)/100).replace(".",",")} saat`;
function sureOku(v){ const t = String(v||"").toLowerCase().replace(",","."), n = parseFloat(t); if(!(n>0)) return null; return /dk|dak/.test(t) || n > 12 ? n/60 : n; }
function blkSatir(b){ if(b.tur==="rutin") return b.rutin ? `${b.rutin} ${b.adet||20} soru` : "";
  const etk = BLK_ETIKET[b.tur] || (BLK_TUR.find(x=>x[0]===b.tur)||[])[2]; if(!etk) return "";
  const ex = b.ex ? b.ex+" " : "";
  let t = b.tur==="deneme" ? `${ex}Genel Deneme` : b.ders ? `${ex}${b.ders} ${etk}` : "";
  if(!t) return ""; if(b.konu.length && b.tur!=="deneme") t += ` – ${b.konu.join(" + ")}`;
  if(b.sure) t += ` (${sureYaz(b.sure)})`; return t; }
function blkDersler(s){ const L = cfg().hedefDers, al = s.alan, oncelik = {SAY:["Matematik","Geometri","Fizik","Kimya","Biyoloji","Türkçe"], EA:["Matematik","Geometri","Edebiyat","Tarih","Coğrafya","Türkçe"], "SÖZ":["Edebiyat","Tarih","Coğrafya","Felsefe","Türkçe","Din Kültürü"], DGS:["Matematik","Geometri","Türkçe"]}[al] || [];
  return [...oncelik.filter(x=>L.includes(x)), ...L.filter(x=>!oncelik.includes(x))]; }
function blkKonular(s, b){ if(!b.ders || b.tur==="deneme") return []; return dersSubs(s, b.ders).filter(x=>!b.ex || (x.sx ? x.sx===b.ex : (!x.ex || x.ex===b.ex))); }
function blkKonuHTML(s, b){ const subs = blkKonular(s, b); if(!subs.length) return `<p class="faint small" style="margin:0">${b.tur==="deneme"?"Genel denemede konu seçilmez.":"Önce ders seç."}</p>`;
  return subs.map(sub=>`<div class="kgrp ex-${subEx(sub)||"x"}" data-grp><div class="gh">${esc(sub.ex||"")} · ${esc(sub.n)}</div>${sub.t.map(n=>`<button type="button" class="kt ${topicScore((s.topics||{})[tkey(sub.k,n)])>=1?"bitti":""}" data-act="bkk" data-v="${esc(n)}" data-q="${esc(trLow(n+" "+sub.n))}" aria-pressed="${b.konu.includes(n)}">${icon("check","xs")}<span>${esc(n)}</span></button>`).join("")}</div>`).join(""); }
function blkGuncelle(){ const s = st(), b = S.blk; if(!b) return;
  document.querySelectorAll("#layer [data-act=bkd]").forEach(x=>x.setAttribute("aria-pressed", x.dataset.v===b.ders));
  document.querySelectorAll("#layer [data-act=bke]").forEach(x=>x.setAttribute("aria-pressed", x.dataset.v===(b.ex||"")));
  document.querySelectorAll("#layer [data-act=bkt]").forEach(x=>x.setAttribute("aria-pressed", turBasili(b, x.dataset.v)));
  document.querySelectorAll("#layer [data-act=bkr]").forEach(x=>x.setAttribute("aria-pressed", x.dataset.v===b.rutin));
  document.querySelectorAll("#layer [data-act=bka]").forEach(x=>x.setAttribute("aria-pressed", +x.dataset.v===(b.adet||20)));
  const fm = $("#sheetForm"); if(fm) fm.dataset.bk = b.tur==="rutin" ? "rutin" : b.tur==="deneme" ? "deneme" : "";
  document.querySelectorAll("#layer [data-act=bks]").forEach(x=>x.setAttribute("aria-pressed", +x.dataset.v===b.sure && !b.elle));
  const out = blkSatir(b), pv = $("#bk-prev"), ek = $("#bk-ekle"); if(pv) pv.innerHTML = out ? esc(out) : `<span class="faint">${b.tur==="rutin"?"Paragraf ya da Problem seç":"Ders ve tür seç"}</span>`; if(ek) ek.disabled = !out;
  const ks = $("#bk-ksay"); if(ks) ks.textContent = b.konu.length ? `${b.konu.length} konu seçili` : "isteğe bağlı"; }
/* Çetelede 10 ve üzeri yanlışa ulaşan konular (program yazarken tekrar önerisi) */
const CETELE_ESIK = 10;
function cetele10(s){ const out = [];
  (isMaarif(s) ? [...maarifList(s,1), ...maarifList(s,2,false)].map(x=>[x.ex, x, x.ders]) : [...CURX().TYT.map(x=>["TYT",x,x.n]), ...aytSubjects(s,false).map(x=>["AYT",x,x.n])])
    .forEach(([ex,sub,ders])=>sub.t.forEach(n=>{ const y = ((s.topics||{})[tkey(sub.k,n)]||{}).y||0; if(y>=CETELE_ESIK) out.push({ex, ders:String(ders).split(" · ")[0], n, y}); }));
  return out.sort((a,b)=>b.y-a.y); }
const ceteleSatir = c => `${c.n} konu tekrarı (${/^\d/.test(c.ex)?"":c.ex+" "}${c.ders})`.replace("( ","(");
/* Konunun sınavı: TYT / AYT / ORT (geometri gibi ortak) */
const subEx = sub => sub.k==="geo" || /TYT\/AYT/.test(sub.g||"") ? "ORT" : (sub.ex==="TYT"||sub.ex==="AYT" ? sub.ex : "");
function konuEx(s, d, n){ const ex = new Set(dersSubs(s, d).filter(x=>x.t.includes(n)).map(subEx)); return ex.size===1 ? [...ex][0] : (ex.size ? "ORT" : ""); }
function konuCipleri(s, d, konu){ return splitKonu(konu).map(n=>{ const e = konuEx(s,d,n); return `<span class="kch ex-${e||"x"}">${e && e!=="ORT"?`<i>${e}</i>`:""}${esc(n)}</span>`; }).join(""); }
/* Net yolculuğu: başlangıç neti ve son 5 deneme ortalaması */
function netYolculugu(s){ const b = s.baslangic||{};
  const ort = tur => { const L = exams(s,tur).slice(-5); return L.length ? {v: L.reduce((a,d)=>a+totalOf(d),0)/L.length, n: L.length} : null; };
  const sat = (tur, k) => { const o = ort(tur), bv = num(b[k]), fark = o && bv!=null ? o.v - bv : null;
    return `<div class="nyr"><span class="nyt">${tur}</span>
      <label class="nyb"><small>Başlangıç</small><input type="text" inputmode="decimal" id="baslangic-${k}" data-f="baslangic.${k}" value="${b[k]??""}" placeholder="${b[k+"Yok"]?"girmedi":"net"}"></label>
      <span class="nyok">→</span>
      <div class="nyg"><small>Son ${o?o.n:5} deneme ort.</small><b class="num">${o?fmt(Math.round(o.v*100)/100):"—"}</b>${fark!=null?`<span class="${fark>=0?"up":"down"} small" style="font-weight:800">${fark>=0?"+":""}${fmt(Math.round(fark*100)/100)}</span>`:""}</div></div>`; };
  return `<div class="card"><h3>Net yolculuğu</h3><div class="nyl">${sat("TYT","tyt")}${s.alan==="DİL"||s.alan==="DGS"?"":sat("AYT","ayt")}</div></div>`; }
/* ---------- Veli bilgilendirme (öğrenci açar; her pazartesi kısa e-posta) ---------- */
const epostaOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e||"").trim());
function veliSheet(s){ const v = s.veli || {}, acik = !!v.acik;
  return sheet(`<h3>Veli bilgilendirme</h3>
    <p class="muted small" style="margin:-6px 0 0">İstersen velin her pazartesi sabahı haftanla ilgili kısa bir e-posta alır.</p>
    <label class="inline"><input type="checkbox" name="acik" id="ve-acik" ${acik?"checked":""}>Velime haftalık özet gönderilsin</label>
    <label class="f">Velinin e-posta adresi<input type="text" name="eposta" id="ve-eposta" inputmode="email" autocomplete="off" placeholder="ornek@gmail.com" value="${esc(v.eposta||"")}"></label>
    <p class="faint small" style="margin:0">${v.son?`Son gönderim: ${trDate(v.son)}. `:""}İstediğin zaman buradan kapatabilir ya da adresi değiştirebilirsin.</p>
    <div class="err" id="serr"></div><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri">Kaydet</button></div>`,
  fd=>{ const ac = !!fd.get("acik"), ep = String(fd.get("eposta")||"").trim().toLowerCase();
    if(ac && !epostaOk(ep)) return sheetErr("Geçerli bir e-posta adresi yaz (örn. ornek@gmail.com).");
    mutate(x=>{ x.veli = {...(x.veli||{}), acik:ac, eposta:ep, at:new Date().toISOString()}; });
    closeSheet(); render(); toast(ac ? "Veli özeti açıldı · ilk e-posta pazartesi sabahı gider" : "Veli özeti kapalı"); }); }
/* ---------- Haftalık karne: öğrenci (ya da koç) görseli WhatsApp'tan veliye gönderir. Görsel telefonda çizilir; ücretsizdir ---------- */
const GUNK3 = ["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"], AYKT = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const tYaz = d => { const [,m,g] = d.split("-").map(Number); return `${g} ${AYKT[m-1]}`; };
const sYaz = dk => { dk = Math.round(dk); const h = Math.floor(dk/60), m = dk%60; return h ? `${h} sa${m?` ${m} dk`:""}` : `${m} dk`; };
/* Karne haftası: biten son hafta (Pazartesi–Pazar). Pazar gece 00:00'da yeni karne hazır olur. */
const karneBas = () => addDays(monday(today()), -7);
function karneVeri(s, bas = karneBas()){
  const gunler = [0,1,2,3,4,5,6].map(i=>{ const d = addDays(bas,i); return {g:GUNK3[i], d, dk:Math.round(minutes(s,d,false))}; });
  const dk = gunler.reduce((a,x)=>a+x.dk,0), gun = gunler.filter(x=>x.dk>=30).length, bit = addDays(bas,6);
  const D = (s.denemeler||[]).filter(d=>d && d.tur && d.tarih).sort((a,b)=>a.tarih<b.tarih?-1:1);
  const den = D.filter(d=>d.tarih>=bas && d.tarih<=bit).map(d=>{ const once = D.filter(x=>x.tur===d.tur && x.tarih<d.tarih).pop(), n = Math.round(totalOf(d)*100)/100;
    return {tur:d.tur, ad:d.ad||d.yayin||"", net:n, fark: once ? Math.round((n-totalOf(once))*100)/100 : null}; });
  const hedef = Object.entries(((s.plan||{})[pStart(s, addDays(bas,3))]||{}).hedef||{}).filter(([,v])=>v&&v.konu).map(([ders,v])=>({ders, konu:v.konu, done:!!v.done}));
  const biten = Object.entries(s.topics||{}).filter(([,t])=>t && t.bitAt && t.bitAt>=bas && t.bitAt<=bit && topicScore(t)>=1).map(([k])=>{ const [d, ...n] = k.split('|'), x = dersBul(s, d), sin = CURX().TYT.some(y=>y.k===d) ? "TYT" : "AYT";
    return {grup: x ? `${sin} ${String(x.n).split(" · ")[0]}` : d, konu:n.join('|')}; });
  return {bas, bit, gunler, dk, gun, den, hedef, biten}; }
/* Bitirilen konular: ders ders başlık + yan yana sığan kutucuklar (hepsi görünür, "+N konu" yok) */
function konuYerles(L, W){ if(!L.length) return {h:0, ogeler:[]}; const g = document.createElement("canvas").getContext("2d"), ogeler = [];
  const F = (w, z) => `${w} ${z}px -apple-system, "Segoe UI", Roboto, Arial, sans-serif`; let y = 0;
  const gruplar = [...new Set(L.map(x=>x.grup))];
  for(const gr of gruplar){ ogeler.push({tip:"grup", t:gr, x:0, y}); y += 40; let x = 0;
    for(const k of L.filter(z=>z.grup===gr)){ g.font = F(600,26); let t = k.konu; const max = W - 72;
      while(t.length > 1 && g.measureText(t).width > max) t = t.slice(0,-1); if(t !== k.konu) t = t.slice(0,-1) + "…";
      const w = Math.ceil(g.measureText(t).width) + 72; if(x && x + w > W){ x = 0; y += 68; } ogeler.push({tip:"konu", t, x, y, w}); x += w + 12; }
    y += 68 + 16; }
  return {h: y - 16, ogeler}; }
function karneCiz(s, v){
  const blok = n => n ? 60 + n*84 + 44 : 0, kb = konuYerles(v.biten, 1080-128);
  const W = 1080, H = Math.max(1350, Math.min(3000, 1035 + blok(Math.min(v.den.length,3)) + (kb.h ? 60 + kb.h + 44 : 0) + blok(v.hedef.length) + 120)), c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  const F = (w, z) => `${w} ${z}px -apple-system, "Segoe UI", Roboto, Arial, sans-serif`, YES = "#14532D", YES2 = "#15803D", ACIK = "#EEF6F0", GRI = "#4B5E54";
  const kisalt = (t, max, font) => { g.font = font; if(g.measureText(t).width <= max) return t; while(t.length > 1 && g.measureText(t+"…").width > max) t = t.slice(0,-1); return t+"…"; };
  const rr = (x,y,w,h,r) => { g.beginPath(); g.roundRect ? g.roundRect(x,y,w,h,r) : g.rect(x,y,w,h); };
  g.fillStyle = "#F4F8F5"; g.fillRect(0,0,W,H);
  g.fillStyle = YES; rr(0,0,W,250,0); g.fill();
  g.fillStyle = "rgba(255,255,255,.8)"; g.font = F(600,30); g.fillText("ZEKACADEMY · HAFTALIK KARNE", 64, 84);
  g.fillStyle = "#fff"; g.font = F(800,64); g.fillText(kisalt(adSoyad(s.name||""), W-128, F(800,64)), 64, 162);
  g.font = F(500,34); g.fillStyle = "rgba(255,255,255,.9)"; g.fillText(`${tYaz(v.bas)} – ${tYaz(v.bit)}`, 64, 214);
  /* özet kutuları */
  const kutu = (x, y, w, bas, deg) => { g.fillStyle = "#fff"; rr(x,y,w,150,24); g.fill(); g.fillStyle = GRI; g.font = F(600,26); g.fillText(bas, x+28, y+52); g.fillStyle = YES; let z = 46; g.font = F(800,z); while(z > 28 && g.measureText(deg).width > w-56){ z -= 2; g.font = F(800,z); } g.fillText(kisalt(deg, w-56, F(800,z)), x+28, y+116); };
  const ex = examDays(); const kw = (W-128-48)/3;
  kutu(64, 290, kw, "Toplam çalışma", v.dk ? sYaz(v.dk) : "—"); kutu(64+kw+24, 290, kw, "Çalıştığı gün", `${v.gun} / 7`); kutu(64+2*(kw+24), 290, kw, "YKS'ye kalan", `${ex} gün`);
  /* günlük çubuklar */
  let y = 500; g.fillStyle = YES; g.font = F(800,32); g.fillText("Günlük çalışma süresi", 64, y);
  const max = Math.max(60, ...v.gunler.map(x=>x.dk)), bw = (W-128)/7, bh = 230; y += 30;
  v.gunler.forEach((x,i)=>{ const h = x.dk ? Math.max(10, Math.round(x.dk/max*bh)) : 6, bx = 64 + i*bw + 14, w = bw-28;
    g.fillStyle = x.dk>=30 ? YES2 : "#C9DDD0"; rr(bx, y+40+bh-h, w, h, 12); g.fill();
    g.fillStyle = GRI; g.font = F(700,24); g.textAlign = "center"; g.fillText(x.dk ? (x.dk>=60 ? `${String(Math.round(x.dk/6)/10).replace(".",",")} sa` : `${x.dk} dk`) : "—", bx+w/2, y+28+bh-h);
    g.font = F(600,26); g.fillText(x.g, bx+w/2, y+bh+80); g.textAlign = "left"; });
  y += bh + 165;
  /* denemeler + hedefler */
  const satir = (sol, sag, renk) => { g.fillStyle = "#fff"; rr(64, y, W-128, 72, 18); g.fill(); g.fillStyle = "#0F2A1D"; g.font = F(600,28);
    g.fillText(kisalt(sol, W-128-56-(sag?260:0), F(600,28)), 92, y+46); if(sag){ g.textAlign = "right"; g.fillStyle = renk||YES; g.font = F(800,28); g.fillText(sag, W-92, y+46); g.textAlign = "left"; } y += 84; };
  const kalan = () => H - 110 - y;
  if(v.den.length){ g.fillStyle = YES; g.font = F(800,32); g.fillText("Denemeler", 64, y); y += 24;
    v.den.slice(0,3).forEach(d=>{ if(kalan() < 84) return; satir(`${d.tur}${d.ad?` · ${d.ad}`:""}`, `${String(d.net).replace(".",",")} net${d.fark==null?"":` (${d.fark>=0?"+":""}${String(d.fark).replace(".",",")})`}`); }); y += 44; }
  if(kb.h){ g.fillStyle = YES; g.font = F(800,32); g.fillText(`Bu hafta bitirdiği konular · ${v.biten.length}`, 64, y); y += 24;
    for(const it of kb.ogeler){ if(it.tip==="grup"){ g.fillStyle = GRI; g.font = F(800,24); g.fillText(it.t.toLocaleUpperCase("tr"), 64+it.x, y+it.y+24); }
      else { g.fillStyle = "#fff"; rr(64+it.x, y+it.y, it.w, 56, 28); g.fill(); g.fillStyle = YES2; g.font = F(800,26); g.fillText("✓", 64+it.x+20, y+it.y+37); g.fillStyle = "#0F2A1D"; g.font = F(600,26); g.fillText(it.t, 64+it.x+52, y+it.y+37); } }
    y += kb.h + 44; }
  if(v.hedef.length && kalan() > 140){ g.fillStyle = YES; g.font = F(800,32); g.fillText(`Konu hedefleri · ${v.hedef.filter(h=>h.done).length}/${v.hedef.length}`, 64, y); y += 24;
    for(const h of v.hedef){ if(kalan() < 84) break; satir(`${h.ders}: ${h.konu}`, h.done ? "✓ Bitti" : "", YES2); } }
  if(!v.dk && !v.den.length){ g.fillStyle = GRI; g.font = F(500,30); g.fillText("Bu hafta uygulamaya çalışma kaydı girilmedi.", 64, y+20); }
  /* boşluk kalmasın: içerik bittiği yerde kes (en az 1350, telefona uygun 4:5) */
  const H2 = Math.min(H, Math.max(1350, y + 130)), c2 = document.createElement("canvas"); c2.width = W; c2.height = H2; const g2 = c2.getContext("2d");
  g2.drawImage(c, 0, 0); g2.fillStyle = GRI; g2.font = F(600,28); g2.textAlign = "center"; g2.fillText("Zekeriya Hoca · Zekacademy", W/2, H2-56);
  return c2; }
async function karnePaylas(){ const s = st(); if(!s) return; const v = karneVeri(s), c = karneCiz(s, v);
  const b = await new Promise(r=>c.toBlob(r, "image/png")), ad = (adSoyad(s.name||"")||"Öğrenci").split(" ")[0];
  const f = new File([b], `karne-${v.bas}.png`, {type:"image/png"}), text = A() ? `Merhaba değerli velim, ${ad}'in ${tYaz(v.bas)} – ${tYaz(v.bit)} haftalık karnesi 📊 — Zekeriya Hoca` : `${tYaz(v.bas)} – ${tYaz(v.bit)} haftalık karnem 📊 — Zekacademy`;
  let gitti = false;
  if(navigator.canShare && navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f], text}); gitti = true; }catch(e){ if(e && e.name==="AbortError") return; } }
  if(!gitti){ const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); toast("Karne indirildi; WhatsApp'ta fotoğraf olarak gönderebilirsin"); }
  if(!A()) mutate(x=>{ x.karnePay = {...(x.karnePay||{}), [v.bas]: nowISO()}; }); render(); if(gitti) toast("Karne paylaşıldı 👏"); }
/* Sınıf hikayesi (koç): Instagram hikayesi için 1080×1920 görsel — renk teması + düzen (sınıf / podyum / liste); kod adları, yalnız gerçek öğrenciler */
/* tarih: gün kipinde o gün, hafta kipinde o haftanın Pazartesisi (boşsa bugün / bu hafta) */
function hkTarih(mod){ const t = today(), d = S.hkTarih || ""; return mod==="hafta" ? (d && d <= monday(t) ? monday(d) : monday(t)) : (d && d <= t ? d : t); }
function hikayeVeri(mod, tarih){ const t = today(); tarih = tarih || hkTarih(mod); const gunler = mod==="hafta" ? [0,1,2,3,4,5,6].map(i=>addDays(tarih,i)).filter(d=>d<=t) : [tarih];
  const ham = new Map([...S.students.entries()]);
  const L = [...ham.entries()].filter(([,x])=>!x.silindi).map(([id,x])=>{ const o = ogrOzet(id,x); o.gdk = gunler.reduce((a,d)=>a + (d===t ? o.bugun : minutes(x, d, false)), 0); return o; }), dk = x => x.gdk;
  const cal = L.filter(x=>dk(x) > 0).sort((a,b)=>dk(b)-dk(a)), top = cal.reduce((a,x)=>a+dk(x),0);
  return { mod, tarih, L: cal.map(x=>({...x, adT:adSoyad(x.ad||"")||"Öğrenci", dk:dk(x)})), top, kisi:cal.length, canli:L.filter(x=>x.canli).length, ort: cal.length ? top/cal.length : 0, enCok: cal.length ? dk(cal[0]) : 0 }; }
const svgResim = svg => new Promise(res=>{ const i = new Image(); i.onload = ()=>res(i); i.onerror = ()=>res(null); i.src = "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ')); });
const HK_TEMA = {
  orman:{ad:"Orman", bg:["#0E3B23","#051A10"], tx:"#FFFFFF", sub:"#D1FAE5", acc:"#86EFAC", chip:"rgba(187,247,208,.4)", chipTx:"#BBF7D0", line:"rgba(255,255,255,.035)", row:"rgba(255,255,255,.06)", offBg:"rgba(255,255,255,.12)", offTx:"#FFFFFF", onBg:"#22C55E", onTx:"#052E16", name:"#E2E8F0", rankBg:"rgba(255,255,255,.14)", rankTx:"#D1FAE5", bar:"rgba(255,255,255,.10)", glow:"74,222,128", logoBg:"#22C55E", logoTx:"#0E3B23", deco:"rgba(34,197,94,.10)", board:["#23493A","#173528"], frame:"#7C4F2A", podyum:["#14532D","#166534","#15803D"]},
  beyaz:{ad:"Beyaz", bg:["#FFFFFF","#EEF3F1"], tx:"#0F172A", sub:"#475569", acc:"#15803D", chip:"rgba(21,128,61,.35)", chipTx:"#15803D", line:"rgba(15,23,42,.05)", row:"rgba(15,23,42,.045)", offBg:"#E2E8F0", offTx:"#0F172A", onBg:"#16A34A", onTx:"#FFFFFF", name:"#334155", rankBg:"#E2E8F0", rankTx:"#334155", bar:"#E2E8F0", glow:"34,197,94", logoBg:"#16A34A", logoTx:"#FFFFFF", deco:"rgba(34,197,94,.07)", board:["#23493A","#173528"], frame:"#8B5A2B", podyum:["#DCFCE7","#BBF7D0","#86EFAC"]},
  gece:{ad:"Gece", bg:["#131316","#000000"], tx:"#FFFFFF", sub:"#A1A1AA", acc:"#4ADE80", chip:"rgba(255,255,255,.25)", chipTx:"#E4E4E7", line:"rgba(255,255,255,.04)", row:"rgba(255,255,255,.06)", offBg:"rgba(255,255,255,.12)", offTx:"#FFFFFF", onBg:"#22C55E", onTx:"#04130A", name:"#E4E4E7", rankBg:"rgba(255,255,255,.14)", rankTx:"#E4E4E7", bar:"rgba(255,255,255,.12)", glow:"74,222,128", logoBg:"#22C55E", logoTx:"#000000", deco:"rgba(34,197,94,.07)", board:["#26262B","#17171A"], frame:"#3F3F46", podyum:["#1C1C20","#26262B","#303036"]},
  nane:{ad:"Nane", bg:["#ECFDF5","#C7F0DA"], tx:"#064E3B", sub:"#047857", acc:"#059669", chip:"rgba(5,150,105,.4)", chipTx:"#047857", line:"rgba(6,78,59,.06)", row:"rgba(255,255,255,.6)", offBg:"rgba(255,255,255,.85)", offTx:"#064E3B", onBg:"#059669", onTx:"#FFFFFF", name:"#065F46", rankBg:"rgba(255,255,255,.9)", rankTx:"#065F46", bar:"rgba(6,78,59,.10)", glow:"16,185,129", logoBg:"#059669", logoTx:"#FFFFFF", deco:"rgba(255,255,255,.5)", board:["#1F5C46","#164A38"], frame:"#9A6B3F", podyum:["#FFFFFF","#F0FDF4","#DCFCE7"]} };
HK_TEMA.gunbatimi = {ad:"Gün batımı", bg:["#FFF4EA","#FFD3B8"], tx:"#431407", sub:"#9A3412", acc:"#EA580C", chip:"rgba(234,88,12,.4)", chipTx:"#C2410C", line:"rgba(67,20,7,.05)", row:"rgba(255,255,255,.6)", offBg:"rgba(255,255,255,.85)", offTx:"#431407", onBg:"#EA580C", onTx:"#FFFFFF", name:"#7C2D12", rankBg:"rgba(255,255,255,.9)", rankTx:"#7C2D12", bar:"rgba(67,20,7,.10)", glow:"251,146,60", logoBg:"#EA580C", logoTx:"#FFFFFF", deco:"rgba(255,255,255,.55)", board:["#23493A","#173528"], frame:"#9A5B2E", podyum:["#FFFFFF","#FFEDD5","#FED7AA"]};
HK_TEMA.okyanus = {ad:"Okyanus", bg:["#0B2447","#061528"], tx:"#FFFFFF", sub:"#BAE6FD", acc:"#5EEAD4", chip:"rgba(186,230,253,.4)", chipTx:"#BAE6FD", line:"rgba(255,255,255,.04)", row:"rgba(255,255,255,.07)", offBg:"rgba(255,255,255,.12)", offTx:"#FFFFFF", onBg:"#2DD4BF", onTx:"#042F2E", name:"#E0F2FE", rankBg:"rgba(255,255,255,.14)", rankTx:"#E0F2FE", bar:"rgba(255,255,255,.12)", glow:"45,212,191", logoBg:"#2DD4BF", logoTx:"#0B2447", deco:"rgba(45,212,191,.08)", board:["#1E3A5F","#132943"], frame:"#5B6B7E", podyum:["#0F2D52","#16406F","#1D5390"]};
const HK_DUZEN = {sinif:"Sınıf", podyum:"Podyum", liste:"Liste", kartlar:"Kartlar", yildiz:"Yıldız"};
function hkSecim(){ let t = S.hkTema, d = S.hkDuzen; try{ t = t || localStorage.getItem("zk-hk-tema"); d = d || localStorage.getItem("zk-hk-duzen"); }catch(e){} return { tema: HK_TEMA[t] ? t : "orman", duzen: HK_DUZEN[d] ? d : "sinif" }; }
async function hikayeCiz(mod, tema, duzen, tarih){ const v = hikayeVeri(mod, tarih), T = HK_TEMA[tema] || HK_TEMA.orman, W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), t0 = today(), bugunMu = mod!=="hafta" && v.tarih===t0, buHafta = mod==="hafta" && v.tarih===monday(t0);
  const F = (w, z) => `${w} ${z}px -apple-system, "Segoe UI", Roboto, Arial, sans-serif`, rr = (x,y,w,h,r) => { g.beginPath(); g.roundRect ? g.roundRect(x,y,w,h,r) : g.rect(x,y,w,h); };
  const sa = m => { m = Math.round(m); const h = Math.floor(m/60), d = m%60; return h ? (d ? `${h} sa ${d} dk` : `${h} saat`) : `${d} dk`; };
  const etiket = o => o.takma || o.adT.split(/\s+/).filter(Boolean).map(p=>p[0].toLocaleUpperCase("tr")+".").join(" ");
  const sigdir = (t, max) => { while(t.length > 2 && g.measureText(t).width > max) t = t.slice(0,-2)+"…"; return t; };
  const yaz = (t, x, y, f, renk, hiz="left") => { g.font = f; g.fillStyle = renk; g.textAlign = hiz; g.fillText(t, x, y); g.textAlign = "left"; };
  const madalya = i => i===0 ? "#FACC15" : i===1 ? "#CBD5E1" : i===2 ? "#F59E0B" : T.rankBg;
  const rozet = (i, x, y, r=24) => { g.fillStyle = madalya(i); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); yaz(String(i+1), x, y+r*.38, F(800, r*1.08), i<3 ? "#3B2F05" : T.rankTx, "center"); };
  /* zemin */ const bg = g.createLinearGradient(0,0,0,H); bg.addColorStop(0,T.bg[0]); bg.addColorStop(1,T.bg[1]); g.fillStyle = bg; g.fillRect(0,0,W,H);
  g.fillStyle = T.deco; g.beginPath(); g.arc(W+40, 120, 300, 0, 7); g.fill();
  g.strokeStyle = T.line; g.lineWidth = 2; for(let y=740; y<H-260; y+=104){ g.beginPath(); g.moveTo(0,y); g.lineTo(W,y); g.stroke(); }
  /* üst */ g.fillStyle = T.logoBg; rr(88,130,60,60,18); g.fill(); yaz("Z", 118, 173, F(800,34), T.logoTx, "center"); yaz("Zekacademy", 164, 173, F(700,34), T.tx);
  const sim = new Date(), saat = String(sim.getHours()).padStart(2,"0")+":"+String(sim.getMinutes()).padStart(2,"0");
  g.font = F(600,27); const et = bugunMu ? `${tYaz(t0)} · ${saat}` : mod==="hafta" ? (buHafta ? "Bu hafta" : `${shortDate(v.tarih)} – ${shortDate(addDays(v.tarih,6))}`) : `${tYaz(v.tarih)} · ${GUN[dIdx(v.tarih)]}`, ew = g.measureText(et).width + 50; g.strokeStyle = T.chip; g.lineWidth = 2; rr(W-88-ew,128,ew,64,32); g.stroke(); yaz(et, W-88-ew+25, 170, F(600,27), T.chipTx);
  /* kara tahta */ const tx = 88, ty = 236, tw = W-176, th = 420; g.fillStyle = T.frame; rr(tx-14,ty-14,tw+28,th+28,22); g.fill(); g.fillStyle = "rgba(255,255,255,.12)"; rr(tx-14,ty-14,tw+28,8,4); g.fill();
  const tb = g.createLinearGradient(tx,ty,tx+tw,ty+th); tb.addColorStop(0,T.board[0]); tb.addColorStop(1,T.board[1]); g.fillStyle = tb; rr(tx,ty,tw,th,10); g.fill();
  g.save(); rr(tx,ty,tw,th,10); g.clip(); g.fillStyle = "rgba(255,255,255,.035)"; for(let i=0;i<5;i++){ g.beginPath(); g.ellipse(tx+120+i*180, ty+90+((i*67)%220), 160, 40, -.2, 0, 7); g.fill(); } g.restore();
  const tebesir = (t, x, y, f, renk) => { g.font = f; g.fillStyle = renk; g.globalAlpha = .95; g.fillText(t, x, y); g.globalAlpha = .25; g.fillText(t, x+1.5, y+1); g.globalAlpha = 1; };
  tebesir(bugunMu ? "BUGÜN SINIFTA" : mod==="hafta" ? (buHafta ? "BU HAFTA SINIFTA" : "O HAFTA SINIFTA") : `${tYaz(v.tarih).toLocaleUpperCase("tr")} GÜNÜ SINIFTA`, tx+48, ty+78, F(700,30), "#BBF7D0");
  const tsa = Math.floor(v.top/60), tdk = Math.round(v.top%60); g.font = F(800,150); const sw = g.measureText(String(tsa)).width; tebesir(String(tsa), tx+42, ty+232, F(800,150), "#FFFFFF");
  tebesir("saat" + (tdk ? ` ${tdk} dk` : ""), tx+42+sw+18, ty+228, F(700,54), "#F1F5F9"); tebesir("toplam odaklı çalışma", tx+48, ty+282, F(500,32), "#D1FAE5");
  g.strokeStyle = "rgba(241,245,249,.35)"; g.lineWidth = 2; g.setLineDash([10,8]); g.beginPath(); g.moveTo(tx+48, ty+318); g.lineTo(tx+tw-48, ty+318); g.stroke(); g.setLineDash([]);
  const alt = [`${v.kisi} öğrenci çalıştı`, `kişi başı ${sa(v.ort)}`, bugunMu && v.canli ? `şu an ${v.canli} kişi masada` : `en uzun ${sa(v.enCok)}`];
  let az = 29; g.font = F(700,az); while(az > 20 && alt.reduce((a,t)=>a+g.measureText(t).width,0) + 2*46 > tw-96){ az--; g.font = F(700,az); }
  let ax = tx+48; alt.forEach((t,i)=>{ if(i){ tebesir("·", ax, ty+372, F(700,az), "#86EFAC"); ax += 30; } tebesir(t, ax, ty+372, F(700,az), i===2 && bugunMu && v.canli ? "#86EFAC" : "#F1F5F9"); g.font = F(700,az); ax += g.measureText(t).width + 16; });
  g.fillStyle = T.frame; rr(tx+tw-260, ty+th+14, 180, 14, 6); g.fill(); g.fillStyle = "#F8FAFC"; rr(tx+tw-236, ty+th+6, 46, 10, 4); g.fill(); g.fillStyle = "#FDE68A"; rr(tx+tw-176, ty+th+6, 34, 10, 4); g.fill();
  /* ortak: süre kutusu, ışık */ const sureKutu = (o, x, y, z=34, hiz="center") => { const on = bugunMu && o.canli, st = sa(o.dk); g.font = F(800,z); const w = g.measureText(st).width + z*1.05, h = z*1.53, x0 = hiz==="center" ? x - w/2 : hiz==="right" ? x - w : x;
      g.fillStyle = on ? T.onBg : T.offBg; rr(x0, y, w, h, h/2); g.fill(); yaz(st, x0 + w/2, y + h*.69, F(800,z), on ? T.onTx : T.offTx, "center"); };
  const isik = (x, y, r) => { const lg = g.createRadialGradient(x, y, 10, x, y, r); lg.addColorStop(0,`rgba(${T.glow},.38)`); lg.addColorStop(1,`rgba(${T.glow},0)`); g.fillStyle = lg; g.fillRect(x-r, y-r, 2*r, 2*r); };
  const karR = o => svgResim(karakterSVG(o.av || avOf(o.uid), true)); /* paylaşımda herkes uyanık */
  const y0 = 712; let N = 0, sonY = y0;
  if(duzen==="podyum"){ const P = v.L.slice(0,3), R = v.L.slice(3,8), kr = await Promise.all(P.map(karR)), kr2 = await Promise.all(R.map(karR));
    const yer = [1,0,2], bw = 276, gap = 22, bx0 = (W - 3*bw - 2*gap)/2, taban = 1190, yuk = [240, 205, 176];
    yer.forEach((i, sira)=>{ const o = P[i]; if(!o) return; const x = bx0 + sira*(bw+gap), h = yuk[i], y = taban - h, sc = i===0 ? 230 : 196;
      if(bugunMu && o.canli) isik(x+bw/2, y - sc*.45, sc*.7); if(kr[i]) g.drawImage(kr[i], x + (bw-sc)/2, y - sc*.94, sc, sc);
      const pg = g.createLinearGradient(0,y,0,taban); pg.addColorStop(0,T.podyum[2-Math.min(i,2)]); pg.addColorStop(1,T.podyum[0]); g.fillStyle = pg; rr(x, y, bw, h, 18); g.fill(); g.fillStyle = madalya(i); rr(x, y, bw, 10, 5); g.fill();
      rozet(i, x+bw/2, y+46, 26); g.font = F(700,28); yaz(sigdir(etiket(o), bw-24), x+bw/2, y+108, F(700,28), T.tx, "center"); sureKutu(o, x+bw/2, y+124, 28); });
    sonY = taban + 28; R.forEach((o,j)=>{ const y = sonY + j*86, i = j+3; g.fillStyle = T.row; rr(88, y, W-176, 74, 22); g.fill(); rozet(i, 134, y+37, 20);
      if(kr2[j]) g.drawImage(kr2[j], 166, y-6, 82, 82); g.font = F(700,28); yaz(sigdir(etiket(o), 230), 262, y+47, F(700,28), T.name);
      const bx = 520, bw2 = W-176-(bx-88)-220; g.fillStyle = T.bar; rr(bx, y+29, bw2, 16, 8); g.fill(); g.fillStyle = bugunMu && o.canli ? T.onBg : T.acc; rr(bx, y+29, Math.max(16, bw2*o.dk/Math.max(1,v.enCok)), 16, 8); g.fill();
      sureKutu(o, W-108, y+15, 26, "right"); }); N = P.length + R.length; sonY += R.length*86 + 30; }
  else if(duzen==="kartlar"){ const P = v.L.slice(0,8), kr = await Promise.all(P.map(karR)), cw = (W-176-24)/2, ch = 220;
    P.forEach((o,i)=>{ const x = 88 + (i%2)*(cw+24), y = y0 + Math.floor(i/2)*(ch+16); g.fillStyle = i < 3 ? `rgba(${T.glow},.16)` : T.row; rr(x, y, cw, ch, 28); g.fill();
      if(bugunMu && o.canli) isik(x+92, y+120, 90); if(kr[i]) g.drawImage(kr[i], x+12, y+40, 160, 160); rozet(i, x+36, y+36, 22);
      g.font = F(700,30); yaz(sigdir(etiket(o), cw-200), x+186, y+78, F(700,30), T.tx); sureKutu(o, x+186, y+98, 32, "left");
      g.fillStyle = T.bar; rr(x+186, y+172, cw-210, 14, 7); g.fill(); g.fillStyle = bugunMu && o.canli ? T.onBg : T.acc; rr(x+186, y+172, Math.max(14, (cw-210)*o.dk/Math.max(1,v.enCok)), 14, 7); g.fill(); });
    N = P.length; sonY = y0 + Math.ceil(P.length/2)*(ch+16) + 30; }
  else if(duzen==="yildiz"){ const o = v.L[0], R = v.L.slice(1,5), kr = o ? await karR(o) : null, kr2 = await Promise.all(R.map(karR));
    if(o){ const cx = W/2; isik(cx, y0+190, 260); g.fillStyle = "#FACC15"; [[-200,60,26],[210,40,20],[-150,300,16],[190,280,22],[0,-6,18]].forEach(([dx,dy,r])=>{ g.save(); g.translate(cx+dx, y0+dy); g.beginPath(); for(let k=0;k<10;k++){ const a = -Math.PI/2 + k*Math.PI/5, rr2 = k%2 ? r*.45 : r; g.lineTo(Math.cos(a)*rr2, Math.sin(a)*rr2); } g.closePath(); g.fill(); g.restore(); });
      if(kr) g.drawImage(kr, cx-170, y0+10, 340, 340); yaz(mod==="hafta" ? "HAFTANIN YILDIZI" : "GÜNÜN YILDIZI", cx, y0+392, F(800,30), T.acc, "center");
      g.font = F(800,52); yaz(sigdir(etiket(o), W-260), cx, y0+452, F(800,52), T.tx, "center"); sureKutu(o, cx, y0+476, 44); }
    sonY = y0 + 570; R.forEach((x,j)=>{ const y = sonY + j*86, i = j+1; g.fillStyle = T.row; rr(88, y, W-176, 74, 22); g.fill(); rozet(i, 134, y+37, 20);
      if(kr2[j]) g.drawImage(kr2[j], 166, y-6, 82, 82); g.font = F(700,28); yaz(sigdir(etiket(x), 230), 262, y+47, F(700,28), T.name);
      const bx = 520, bw2 = W-176-(bx-88)-220; g.fillStyle = T.bar; rr(bx, y+29, bw2, 16, 8); g.fill(); g.fillStyle = bugunMu && x.canli ? T.onBg : T.acc; rr(bx, y+29, Math.max(16, bw2*x.dk/Math.max(1,v.enCok)), 16, 8); g.fill();
      sureKutu(x, W-108, y+15, 26, "right"); }); N = (o?1:0) + R.length; sonY += R.length*86 + 30; }
  else if(duzen==="liste"){ const P = v.L.slice(0,8), kr = await Promise.all(P.map(karR)), sh = 112;
    P.forEach((o,i)=>{ const y = y0 + i*sh; g.fillStyle = i < 3 ? `rgba(${T.glow},.16)` : T.row; rr(88, y, W-176, sh-14, 26); g.fill(); rozet(i, 136, y+49, 22);
      if(bugunMu && o.canli) isik(222, y+50, 70); if(kr[i]) g.drawImage(kr[i], 174, y-4, 100, 100);
      g.font = F(700,30); yaz(sigdir(etiket(o), 300), 292, y+44, F(700,30), T.tx); if(bugunMu) yaz(o.canli ? "● " + dersEt(o.ders) : "mola", 292, y+78, F(600,22), o.canli ? T.acc : T.sub);
      const bx = 292, bw2 = W-176-(bx-88)-230; if(!bugunMu){ g.fillStyle = T.bar; rr(bx, y+62, bw2, 14, 7); g.fill(); g.fillStyle = T.acc; rr(bx, y+62, Math.max(14, bw2*o.dk/Math.max(1,v.enCok)), 14, 7); g.fill(); }
      sureKutu(o, W-110, y+24, 30, "right"); }); N = P.length; sonY = y0 + N*sh + 26; }
  else { N = Math.min(v.L.length, 9); const cw = (W-176-40)/3, rh = 300, sc = 188;
    const res = await Promise.all(v.L.slice(0,N).map(x=>Promise.all([karR(x), svgResim(masaSVG({...x, canli: true}))])));
    v.L.slice(0,N).forEach((o,i)=>{ const col = i%3, row = Math.floor(i/3), cx = 88 + col*(cw+20), cy = y0 + row*rh, sx = cx + (cw-sc)/2, sy = cy + 52, sh = sc*.86, on = bugunMu && o.canli;
      if(on) isik(sx+sc/2, sy+sh*.35, sc*.62);
      const [kar, masa] = res[i]; g.save(); if(kar) g.drawImage(kar, sx + sc*.03, sy - sh*.21, sc*.94, sc*.94); g.restore(); if(masa) g.drawImage(masa, sx, sy + sh - sc*.5, sc, sc*.5);
      rozet(i, cx+26, cy+30, 24); g.font = F(700,27); yaz(sigdir(etiket(o), cw-16), cx + cw/2, cy + sh + 82, F(700,27), T.name, "center"); sureKutu(o, cx + cw/2, cy + sh + 94, 34); });
    sonY = y0 + 3*rh + 56; }
  if(v.L.length > N) yaz(`+${v.L.length-N} öğrenci daha çalıştı`, W/2, Math.min(sonY, H-220), F(600,28), T.acc, "center");
  if(!v.L.length) yaz("Sınıf yeni doluyor…", W/2, y0+160, F(600,36), T.sub, "center");
  /* alt */ yaz("Zekacademy bireysel koçluk öğrencilerim", W/2, H-150, F(800,42), T.tx, "center"); yaz("Plan · takip · birlikte çalışma", W/2, H-104, F(600,30), T.acc, "center");
  return c; }
function hikayeSheet(){ const mod = S.hkMod || "bugun", {tema, duzen} = hkSecim(), tr = hkTarih(mod), t = today(), adim = mod==="hafta" ? 7 : 1, son = mod==="hafta" ? monday(t) : t;
  const etk = mod==="hafta" ? (tr===son ? "Bu hafta" : `${shortDate(tr)} – ${shortDate(addDays(tr,6))}`) : (tr===t ? "Bugün" : tr===addDays(t,-1) ? "Dün" : `${GUN[dIdx(tr)]}, ${shortDate(tr)}`);
  setTimeout(()=>hikayeCiz(mod, tema, duzen, tr).then(c=>{ const i = document.getElementById("hkImg"); if(i){ i.src = c.toDataURL("image/png"); i.style.opacity = 1; } }), 0);
  const cip = (act, k, ad, on, renk) => `<button type="button" class="btn sm ${on?"pri":""}" data-act="${act}" data-v="${k}">${renk?`<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${renk};border:1px solid rgba(0,0,0,.2);margin-right:2px"></span>`:""}${ad}</button>`;
  return sheet(`<h3>Sınıf hikayesi</h3><p class="muted small" style="margin:-6px 0 0">Instagram hikayesi için hazır görsel. Öğrenciler kod adlarıyla görünür; kod adı olmayanların yalnız baş harfleri yazılır.</p>
    <div class="pills" style="margin-top:8px">${cip("hkmod","bugun","Gün",mod==="bugun")}${cip("hkmod","hafta","Hafta",mod==="hafta")}</div>
    <div class="wknav" style="margin:6px 0 0"><button type="button" class="iconbtn sm" data-act="hktarih" data-v="${addDays(tr,-adim)}" aria-label="Önceki">${icon("back","sm")}</button><b style="font-size:14px">${esc(etk)}</b><button type="button" class="iconbtn sm" data-act="hktarih" data-v="${addDays(tr,adim)}" aria-label="Sonraki" ${tr>=son?"disabled":""}>${icon("chev","sm")}</button></div>
    <div class="pills" style="margin-top:6px">${Object.entries(HK_TEMA).map(([k,t])=>cip("hktema",k,t.ad,tema===k,t.bg[0])).join("")}</div>
    <div class="pills" style="margin-top:6px">${Object.entries(HK_DUZEN).map(([k,a])=>cip("hkduzen",k,a,duzen===k)).join("")}</div>
    <img id="hkImg" alt="Sınıf hikayesi önizlemesi" style="width:100%;max-width:340px;aspect-ratio:9/16;display:block;margin:10px auto 0;border-radius:14px;border:1px solid var(--line);background:${HK_TEMA[tema].bg[0]};opacity:.4">
    <div class="acts"><button type="button" class="btn" data-close>Kapat</button><button type="button" class="btn pri" data-act="hkpaylas">📸 Paylaş</button></div>`); }
async function hikayePaylas(){ const mod = S.hkMod || "bugun", {tema, duzen} = hkSecim(), tr = hkTarih(mod), c = await hikayeCiz(mod, tema, duzen, tr), b = await new Promise(r=>c.toBlob(r, "image/png")), f = new File([b], `zekacademy-sinif-${mod==="hafta"?"hafta-":""}${tr}.png`, {type:"image/png"});
  if(navigator.canShare && navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f]}); return; }catch(e){ if(e && e.name==="AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); toast("Görsel indirildi; Instagram'da hikaye olarak paylaşabilirsin"); }
/* ---------- Hikayeler (koç): uygulamayı tanıtan ve koçluğa davet eden hazır Instagram hikayeleri ---------- */
const HKY_TANITIM = [
  {k:"program", img:"1-program", kick:"HAFTALIK PROGRAM", h:["Haftan, sana özel","planlı."], p:"Koçunun hazırladığı program gün gün önünde.", c:["Gün gün görevler","Haftalık konu hedefleri","Programa uyum yüzdesi"]},
  {k:"kronometre", img:"2-kronometre", kick:"KRONOMETRE", h:["Görevini seç,","süren işlesin."], p:"Hangi göreve çalıştığını seç, başlat.", c:["Ara ver ya da bitir, süren kaydolur","Günlük süre hedefi","Ders ders çalışma süren"]},
  {k:"sinif", img:"3-sinif", kick:"SANAL SINIF", h:["Yalnız değil,","sınıfınla çalış."], p:"Kim şu an çalışıyor, canlı gör.", c:["Günün ve haftanın birincisi","Seri ve lig rozetleri","Takma adınla, kendi karakterinle"]},
  {k:"kitaplik", img:"", kick:"ÇÖZÜMLÜ SORU BANKALARI", h:["Kitapların","uygulamanda."], p:"TYT Matematik, Fizik, Kimya ve Biyoloji.", c:["Konu konu testler","Her testin ardından adım adım çözüm","Uygulamada kalemle çöz"]},
  {k:"zekai", img:"4-sorucoz", kick:"ZEK AI SORU ÇÖZÜM", h:["Takıldığın soru","artık sorun değil."], p:"Fotoğrafını çek, ZEK AI seninle adım adım çözsün.", c:["Adım adım anlatım","İstersen önce ipucu","Anlamadığın adımı yeniden anlatır"]},
  {k:"mesaj", img:"5-mesaj", kick:"KOÇUNLA MESAJLAŞMA", h:["Koçun bir mesaj","uzağında."], p:"Zekeriya Hoca'ya uygulamadan yaz.", c:["Birebir mesaj","Sesli mesaj ve fotoğraf","Koçundan duyurular"]},
  {k:"deneme", img:"6-deneme", kick:"DENEME TAKİBİ", h:["Netlerin artışını","gör."], p:"Her deneme grafiğe işlenir.", c:["Karneyi fotoğrafla, netler dolsun","Ders ders analiz","Hedefine kalan net"]},
  {k:"ders", img:"7-ders", kick:"KONU VE VİDEO", h:["Konu konu ilerle,","eksiğini kapat."], p:"TYT ve AYT konuların tek yerde.", c:["Konu takibi ve ilerleme","Hocana göre konu anlatım videoları","Takıldığın soruları biriktir"]},
  {k:"karne", img:"8-karne", kick:"VELİYE HAFTALIK KARNE", h:["Emeğini velinle","paylaş."], p:"Her pazar gecesi karnen hazır.", c:["Çalışma süren, gün gün","Denemelerin ve bitirdiğin konular","Tek dokunuşla WhatsApp'tan"]}];
const HKY_KOCLUK = [{k:"basari", ad:"Başarı hikayesi", alt:"Seçtiğin öğrencinin yolculuğu (kod adıyla, izniyle)", ic:"🏆"}, {k:"sayac", ad:"YKS geri sayım", alt:"Kalan gün + bu haftaki toplam çalışma", ic:"⏳"}, {k:"net", ad:"Net yükselişi", alt:"Öğrencilerin ortalama net artışı (isimsiz)", ic:"📈"}, {k:"seri", ad:"Seri rekorları", alt:"Her gün çalışan öğrenciler (kod adıyla)", ic:"🔥"}, {k:"paket", ad:"Koçlukta neler var?", alt:"Bireysel koçluğun tanıtımı", ic:"🎯"}];
const HKY_ONERI = ["sinif-gun", "sayac", "program", "net", "sinif", "seri", "zekai", "paket", "kronometre", "deneme", "mesaj", "ders", "karne", "kitaplik", "basari"];
const hkyBugun = () => HKY_ONERI[Math.floor(new Date(today()+"T12:00:00").getTime()/864e5) % HKY_ONERI.length];
function hkyVeri(){ const L = [...S.students.entries()].filter(([,x])=>!x.silindi), w = monday(today()), t = today(); let hafta = 0;
  L.forEach(([,x])=>{ for(let i=0;i<7;i++){ const d = addDays(w,i); if(d<=t) hafta += minutes(x, d, d===t); } });
  const artis = [];
  L.forEach(([,x])=>{ const E = exams(x,"TYT").filter(e=>e.tarih); if(E.length >= 2){ const a = tytTotal(E[0]), b = tytTotal(E[E.length-1]); if(a!=null && b!=null) artis.push([a,b]); } });
  const seri = L.map(([id,x])=>({id, x, n:streak(x)})).filter(o=>o.n>=3).sort((a,b)=>b.n-a.n);
  return { ogr:L.length, hafta, artis, ilk: artis.length ? artis.reduce((a,v)=>a+v[0],0)/artis.length : 0, son: artis.length ? artis.reduce((a,v)=>a+v[1],0)/artis.length : 0, seri }; }
function basariAdaylar(){ return [...S.students.entries()].filter(([,x])=>!x.silindi).map(([id,x])=>{ const E = exams(x,"TYT").filter(e=>e.tarih && tytTotal(e)!=null); return {id, x, E, artis: E.length>=2 ? tytTotal(E[E.length-1]) - tytTotal(E[0]) : null}; }).filter(o=>o.artis!=null).sort((a,b)=>b.artis-a.artis); }
const hkyResim = src => new Promise(res=>{ const i = new Image(); i.onload = ()=>res(i); i.onerror = ()=>res(null); i.src = src; });
async function hkyCiz(k, tema){ const T = HK_TEMA[tema] || HK_TEMA.orman, W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  const F = (w, z) => `${w} ${z}px -apple-system, "Segoe UI", Roboto, Arial, sans-serif`, rr = (x,y,w,h,r) => { g.beginPath(); g.roundRect ? g.roundRect(x,y,w,h,r) : g.rect(x,y,w,h); };
  const yaz = (t, x, y, f, renk, hiz="left") => { g.font = f; g.fillStyle = renk; g.textAlign = hiz; g.fillText(t, x, y); g.textAlign = "left"; };
  const sa = m => { m = Math.round(m); const h = Math.floor(m/60), d = m%60; return h ? (d ? `${h} sa ${d} dk` : `${h} saat`) : `${d} dk`; };
  const bg = g.createLinearGradient(0,0,0,H); bg.addColorStop(0,T.bg[0]); bg.addColorStop(1,T.bg[1]); g.fillStyle = bg; g.fillRect(0,0,W,H);
  g.fillStyle = T.deco; g.beginPath(); g.arc(W+40, 200, 380, 0, 7); g.fill(); g.beginPath(); g.arc(-120, H-420, 300, 0, 7); g.fill();
  g.fillStyle = T.logoBg; rr(88,150,60,60,18); g.fill(); yaz("Z", 118, 193, F(800,34), T.logoTx, "center"); yaz("Zekacademy", 164, 193, F(700,34), T.tx);
  g.font = F(600,26); const ust = "Bireysel YKS koçluğu", uw = g.measureText(ust).width + 48; g.strokeStyle = T.chip; g.lineWidth = 2; rr(W-88-uw,148,uw,64,32); g.stroke(); yaz(ust, W-88-uw+24, 190, F(600,26), T.chipTx);
  const tik = (x, y, r=14) => { g.strokeStyle = T.acc; g.lineWidth = 4; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(x-r*.6, y); g.lineTo(x-r*.15, y+r*.45); g.lineTo(x+r*.65, y-r*.5); g.stroke(); };
  const cip = (t, x, y) => { g.font = F(600,29); const w = g.measureText(t).width + 92; g.fillStyle = T.row; rr(x, y, w, 64, 32); g.fill(); tik(x+38, y+32); yaz(t, x+66, y+42, F(600,29), T.tx); return w; };
  const cta = (t, y) => { g.font = F(800,36); const w = g.measureText(t).width + 96; g.fillStyle = T.onBg; rr((W-w)/2, y, w, 92, 46); g.fill(); yaz(t, W/2, y+59, F(800,36), T.onTx, "center"); };
  const D = "Bilgi ve kayıt için DM 📩";
  const tn = HKY_TANITIM.find(x=>x.k===k);
  if(tn){ yaz(tn.kick, 88, 330, F(700,28), T.acc); tn.h.forEach((l,i)=>yaz(l, 84, 432 + i*92, F(800,86), T.tx)); yaz(tn.p, 88, 432 + tn.h.length*92 + 10, F(500,34), T.sub);
    tn.c.forEach((t,i)=>cip(t, 88, 668 + i*78));
    if(tn.k==="kitaplik"){ const K = ["tyt-mat","tyt-fiz","tyt-kim","tyt-bio"], im = await Promise.all(K.map(x=>hkyResim(`/kitaplar/${x}.webp`))), cw = 330, ch = cw*780/552;
      [[-1.5,-0.16,1010],[-0.5,-0.05,960],[0.5,0.06,960],[1.5,0.17,1010]].forEach(([o,a,y],i)=>{ const img = im[i]; if(!img) return; g.save(); g.translate(W/2 + o*210, y + ch/2); g.rotate(a); g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 40; g.shadowOffsetY = 20; g.fillStyle = "#fff"; rr(-cw/2, -ch/2, cw, ch, 14); g.fill(); g.shadowColor = "transparent"; g.save(); rr(-cw/2, -ch/2, cw, ch, 14); g.clip(); g.drawImage(img, -cw/2, -ch/2, cw, ch); g.restore(); g.restore(); });
      g.font = F(800,34); const tt = "✏️ Uygulamada aç, kalemle çöz"; const tw2 = g.measureText(tt).width + 80; g.fillStyle = T.onBg; rr((W-tw2)/2, 1560, tw2, 84, 42); g.fill(); yaz(tt, W/2, 1615, F(800,34), T.onTx, "center");
      yaz("Zekacademy bireysel koçluk öğrencilerim", W/2, H-150, F(800,40), T.tx, "center"); yaz("Plan · takip · birlikte çalışma", W/2, H-104, F(600,30), T.acc, "center"); return c; }
    if(tn.k==="zekai"){ const mas = await hkyResim("/zekai-cozuyor.webp"), bal = (t, x, y, w, sag, renk, yr) => { g.font = F(600,32); const sat = []; let l = ""; t.split(" ").forEach(k=>{ const d = l ? l+" "+k : k; if(g.measureText(d).width > w-56){ sat.push(l); l = k; } else l = d; }); sat.push(l);
        const h = 40 + sat.length*44; g.fillStyle = renk; rr(sag ? x - w : x, y, w, h, 30); g.fill(); sat.forEach((ss,i)=>yaz(ss, (sag ? x - w : x) + 28, y + 56 + i*44, F(600,32), yr)); return h; };
      const lg = g.createRadialGradient(250, 1180, 20, 250, 1180, 260); lg.addColorStop(0, `rgba(${T.glow},.35)`); lg.addColorStop(1, `rgba(${T.glow},0)`); g.fillStyle = lg; g.fillRect(0, 920, 520, 520); if(mas) g.drawImage(mas, 70, 1000, 360, 360);
      let y = 960; y += bal("📷 Bu soruyu çözemedim, yardım eder misin?", W-88, y, 560, true, T.onBg, T.onTx) + 22;
      y += bal("1. adım: Önce soruda verilenleri yazalım.", W-88, y, 520, true, "#FFFFFF", "#0F172A") + 16;
      y += bal("Bu adımı anlamadım 🤔", W-88, y, 400, true, T.onBg, T.onTx) + 16;
      y += bal("Daha basit anlatayım: …  Cevap C ✓", W-88, y, 520, true, "#FFFFFF", "#0F172A");
      yaz("Fotoğraf çek · adım adım öğren · anlamadığın yeri tekrar sor", W/2, Math.max(1660, y + 70), F(600,28), T.sub, "center");
      yaz("Zekacademy bireysel koçluk öğrencilerim", W/2, H-150, F(800,40), T.tx, "center"); yaz("Plan · takip · birlikte çalışma", W/2, H-104, F(600,30), T.acc, "center"); return c; }
    const px = (W-600)/2, py = 960, img = await hkyResim(`/hikaye/${tn.img}.webp`); g.save(); g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 60; g.shadowOffsetY = 30; g.fillStyle = "#050807"; rr(px, py, 600, 1298, 84); g.fill(); g.restore();
    if(img){ g.save(); rr(px+18, py+18, 564, 1262, 66); g.clip(); const sc = 564/img.width; g.drawImage(img, px+18, py+18, 564, img.height*sc); g.restore(); }
    return c; }
  const v = hkyVeri();
  if(k==="basari"){ const A0 = basariAdaylar(), o = A0.find(a=>a.id===S.hkyOgr) || A0[0];
    if(!o){ yaz("İki ve daha fazla TYT denemesi", W/2, 700, F(700,44), T.tx, "center"); yaz("olan öğrenci yok.", W/2, 760, F(700,44), T.tx, "center"); return c; }
    const x = o.x, E = o.E.slice(-10), ilk = tytTotal(o.E[0]), son = tytTotal(o.E[o.E.length-1]), et = takmaAd(x) || (adSoyad(x.name||"")||"").split(/\s+/).filter(Boolean).map(p=>p[0].toLocaleUpperCase("tr")+".").join(" ");
    const kr = await svgResim(karakterSVG(x.avatar || avOf(o.id), true)); if(kr){ const lg = g.createRadialGradient(W-250, 470, 10, W-250, 470, 220); lg.addColorStop(0,`rgba(${T.glow},.35)`); lg.addColorStop(1,`rgba(${T.glow},0)`); g.fillStyle = lg; g.fillRect(W-470, 250, 440, 440); g.drawImage(kr, W-400, 320, 300, 300); }
    yaz("BAŞARI HİKAYESİ 🏆", 88, 330, F(800,32), T.acc); g.font = F(800,76); yaz(et.length > 12 ? et.slice(0,12)+"…" : et, 84, 420, F(800,76), T.tx); yaz(`${x.sinif||""}${x.alan?" · "+x.alan:""}`, 88, 470, F(600,32), T.sub);
    const fmtN = n => String(Math.round(n*10)/10).replace(".",","); g.font = F(900,120); const t1 = fmtN(ilk), w1 = g.measureText(t1).width;
    yaz(t1, 84, 640, F(900,120), T.sub); yaz("→", 84 + w1 + 20, 630, F(800,90), T.acc); g.font = F(800,90); const w2 = g.measureText("→").width; yaz(fmtN(son), 84 + w1 + 40 + w2 + 10, 640, F(900,120), T.tx); yaz("TYT net", 88, 690, F(700,32), T.sub);
    g.font = F(800,36); const pt = `+${fmtN(son-ilk)} net`, pw = g.measureText(pt).width + 60; g.fillStyle = T.onBg; rr(88, 720, pw, 70, 35); g.fill(); yaz(pt, 88 + pw/2, 767, F(800,36), T.onTx, "center");
    const cx0 = 88, cy0 = 830, cw = W-176, chh = 400; g.fillStyle = T.row; rr(cx0, cy0, cw, chh, 32); g.fill();
    const V = E.map(e=>tytTotal(e)), mn = Math.min(...V) - 5, mxv = Math.max(...V) + 5, px = i => cx0 + 70 + i*(cw-140)/Math.max(1, V.length-1), py = n => cy0 + chh - 70 - (n-mn)/(mxv-mn)*(chh-140);
    g.strokeStyle = T.acc; g.lineWidth = 8; g.lineJoin = "round"; g.beginPath(); V.forEach((n,i)=>i ? g.lineTo(px(i), py(n)) : g.moveTo(px(i), py(n))); g.stroke();
    V.forEach((n,i)=>{ g.fillStyle = i===V.length-1 ? T.onBg : T.tx; g.beginPath(); g.arc(px(i), py(n), i===V.length-1 ? 14 : 9, 0, 7); g.fill(); if(i===0 || i===V.length-1 || V.length<=6) yaz(fmtN(n), px(i), py(n)-24, F(700,28), T.tx, "center"); });
    yaz(trDate(E[0].tarih), cx0+40, cy0+chh-24, F(500,24), T.sub); yaz(trDate(E[E.length-1].tarih), cx0+cw-40, cy0+chh-24, F(500,24), T.sub, "right");
    const topDk = Object.values(x.gunluk||{}).reduce((a,m)=>a+(+m||0),0), kut = [[`${Math.round(topDk/60)} saat`, "toplam çalışma"], [String(o.E.length), "TYT denemesi"], [fmtN(Math.max(...o.E.map(tytTotal))), "en yüksek net"]], kw = (W-176-40)/3;
    kut.forEach(([a,b2],i)=>{ const x0 = 88 + i*(kw+20); g.fillStyle = T.row; rr(x0, 1260, kw, 150, 28); g.fill(); yaz(a, x0+kw/2, 1335, F(800,46), T.tx, "center"); yaz(b2, x0+kw/2, 1380, F(600,26), T.sub, "center"); });
    cta("Sen de yolculuğuna başla · DM 📩", 1460); }
  else if(k==="sayac"){ const gun = examDays(); yaz("YKS'YE KALAN", W/2, 400, F(800,34), T.acc, "center"); yaz(String(gun), W/2, 660, F(900,300), T.tx, "center"); yaz("gün", W/2, 760, F(800,64), T.sub, "center");
    g.fillStyle = T.row; rr(88, 860, W-176, 360, 40); g.fill(); yaz("BU HAFTA SINIFIMIZ", W/2, 940, F(700,28), T.acc, "center"); yaz(sa(v.hafta).replace(" sa ", " saat ").replace(" dk"," dk"), W/2, 1050, F(800,84), T.tx, "center"); yaz("odaklı çalıştı", W/2, 1118, F(600,34), T.sub, "center"); yaz(`${v.ogr} öğrenci · plan · takip · birlikte çalışma`, W/2, 1180, F(500,28), T.sub, "center");
    yaz("Her gün bir adım. Sen de aramıza katıl.", W/2, 1380, F(700,40), T.tx, "center"); cta(D, 1450); }
  else if(k==="net"){ yaz("NET YÜKSELİŞİ", W/2, 360, F(800,34), T.acc, "center");
    if(v.artis.length){ const fark = v.son - v.ilk, f = Math.round(fark*10)/10, yuz = v.ilk ? Math.round(fark / v.ilk * 100) : 0, enIyi = Math.max(...v.artis.map(([a,b])=>b-a));
      yaz((f>=0?"+":"")+String(f).replace(".",","), W/2, 620, F(900,260), T.tx, "center"); yaz("ilk denemeye göre ortalama TYT net artışı", W/2, 700, F(700,38), T.sub, "center");
      g.font = F(800,34); const etk = [`%${yuz} artış`, `en yüksek +${String(Math.round(enIyi*10)/10).replace(".",",")} net`], ew = etk.map(x=>g.measureText(x).width + 60), top = ew.reduce((a,b)=>a+b,0) + 20; let ex = (W-top)/2;
      etk.forEach((x,i)=>{ g.fillStyle = i ? T.row : T.onBg; rr(ex, 750, ew[i], 70, 35); g.fill(); yaz(x, ex + ew[i]/2, 797, F(800,34), i ? T.tx : T.onTx, "center"); ex += ew[i] + 20; });
      const bx = 220, bw = W-440, by = 1240, mx = Math.max(v.ilk, v.son, 1); [[v.ilk,"Başlangıç"],[v.son,"Şimdi"]].forEach(([n,ad],i)=>{ const h = 300*n/mx, x = bx + i*(bw/2) + bw/4 - 90; g.fillStyle = i ? T.onBg : T.offBg; rr(x, by-h, 180, h, 24); g.fill(); yaz(String(Math.round(n*10)/10).replace(".",","), x+90, by-h-24, F(800,44), T.tx, "center"); yaz(ad, x+90, by+52, F(600,30), T.sub, "center"); });
      yaz(`${v.artis.length} öğrencinin ilk ve son TYT denemesi karşılaştırıldı`, W/2, 1350, F(500,28), T.sub, "center"); }
    else { yaz("Deneme verisi biriktikçe", W/2, 640, F(700,48), T.tx, "center"); yaz("burada net artışı görünecek.", W/2, 710, F(700,48), T.tx, "center"); }
    yaz("Planlı çalışma, düzenli takip.", W/2, 1440, F(700,40), T.tx, "center"); cta(D, 1500); }
  else if(k==="seri"){ const alev = await svgResim(ALEV_SVG), L = v.seri.slice(0,5), etk = o => takmaAd(o.x) || (adSoyad(o.x.name||"")||"").split(/\s+/).filter(Boolean).map(p=>p[0].toLocaleUpperCase("tr")+".").join(" ");
    g.save(); g.globalAlpha = .1; if(alev) [[120,560,90],[930,640,120],[80,1240,70],[980,1180,90],[540,1660,60]].forEach(([x,y,z])=>g.drawImage(alev, x-z/2, y-z*.67, z, z*1.33)); g.restore();
    yaz("SERİ REKORLARI", W/2, 330, F(800,34), "#F97316", "center"); yaz("Her gün masadalar", W/2, 420, F(800,74), T.tx, "center");
    if(!L.length) yaz("Seriler başlıyor…", W/2, 700, F(700,44), T.sub, "center");
    else { const o = L[0], kr = await svgResim(karakterSVG(o.x.avatar || avOf(o.id), true)), cx = W/2;
      const lg = g.createRadialGradient(cx, 640, 20, cx, 640, 300); lg.addColorStop(0, "rgba(249,115,22,.45)"); lg.addColorStop(1, "rgba(249,115,22,0)"); g.fillStyle = lg; g.fillRect(cx-320, 340, 640, 600);
      if(alev) g.drawImage(alev, cx-150, 470, 300, 400); if(kr) g.drawImage(kr, cx-130, 520, 260, 260);
      g.fillStyle = "#F97316"; rr(cx-170, 800, 340, 120, 60); g.fill(); yaz(`${o.n} gün`, cx, 882, F(900,72), "#FFFFFF", "center");
      g.font = F(800,44); yaz(etk(o), cx, 980, F(800,44), T.tx, "center"); yaz("aralıksız her gün çalıştı", cx, 1030, F(600,30), T.sub, "center");
      const R = L.slice(1), mx = L[0].n; for(const [j,x] of R.entries()){ const y = 1080 + j*96, k2 = await svgResim(karakterSVG(x.x.avatar || avOf(x.id), true));
        g.fillStyle = T.row; rr(88, y, W-176, 82, 26); g.fill(); if(k2) g.drawImage(k2, 104, y-4, 86, 86); g.font = F(700,32); yaz(etk(x), 204, y+52, F(700,32), T.tx);
        const bx = 470, bw = W-176-(bx-88)-190; g.fillStyle = T.bar; rr(bx, y+34, bw, 14, 7); g.fill(); const gr = g.createLinearGradient(bx,0,bx+bw,0); gr.addColorStop(0,"#FDBA74"); gr.addColorStop(1,"#EA580C"); g.fillStyle = gr; rr(bx, y+34, Math.max(14, bw*x.n/mx), 14, 7); g.fill();
        g.font = F(900,36); const gw = g.measureText(`${x.n} gün`).width; if(alev) g.drawImage(alev, W-110-gw-44, y+16, 34, 46); yaz(`${x.n} gün`, W-110, y+54, F(900,36), "#F97316", "right"); } }
    yaz("Seri bozulmasın diye her gün masaya oturuyorlar.", W/2, 1640, F(600,30), T.sub, "center"); cta(D, 1500); }
  else { yaz("BİREYSEL KOÇLUK", W/2, 340, F(800,34), T.acc, "center"); yaz("Koçlukta neler var?", W/2, 440, F(800,76), T.tx, "center");
    const M = [["📅","Sana özel haftalık program"],["💬","Birebir görüşme ve mesajlaşma"],["👥","Canlı sanal sınıf"],["🤖","ZEK AI ile adım adım soru çözümü"],["📚","Çözümlü soru bankaları"],["📊","Veliye haftalık karne"]];
    M.forEach(([ic,t],i)=>{ const y = 530 + i*130; g.fillStyle = T.row; rr(88, y, W-176, 108, 30); g.fill(); yaz(ic, 150, y+72, F(400,48), T.tx, "center"); yaz(t, 210, y+68, F(700,36), T.tx); });
    yaz("Kontenjan sınırlı.", W/2, 1380, F(700,40), T.tx, "center"); cta(D, 1450); }
  yaz("Zekacademy bireysel koçluk öğrencilerim", W/2, H-150, F(800,40), T.tx, "center"); yaz("Plan · takip · birlikte çalışma", W/2, H-104, F(600,30), T.acc, "center");
  return c; }
function cHikayeler(){ const on = hkyBugun(), hat = S.settings.hikayeHatirlat !== false, kart = (k, ust, alt, ic) => `<button class="card hkyk ${k===on?"on":""}" data-act="hkyac" data-v="${k}">${ic}<span style="min-width:0;flex:1"><b>${esc(ust)}</b><small class="muted">${esc(alt)}</small></span>${k===on?`<span class="pill ac">Bugünün önerisi</span>`:""}${icon("chev","xs")}</button>`;
  return `${topbar(`<h1 class="ttl">Hikayeler</h1>`, "", `<button class="iconbtn" data-act="go" data-v="daha" aria-label="Geri">${icon("back")}</button>`)}
  <div class="page">
    <p class="muted small" style="margin:0 4px">Instagram hikayesi için hazır görseller. Birine dokun, rengini seç, paylaş. Bu sayfayı sadece sen görürsün.</p>
    <label class="card hkyhat"><span style="flex:1"><b>Her akşam 23.00'te bana hatırlat</b><small class="muted">Sadece sana bildirim gelir; öğrencilere hiçbir şey gitmez.</small></span><input type="checkbox" class="sw" data-set-hky ${hat?"checked":""}></label>
    <h3 class="sec">Sınıf</h3>
    ${kart("sinif-gun", "Sınıf hikayesi", "Günün ya da haftanın çalışma tablosu · 5 düzen", `<span class="hkyi">🏫</span>`)}
    <h3 class="sec">Koçluğa davet</h3>
    ${HKY_KOCLUK.map(x=>kart(x.k, x.ad, x.alt, `<span class="hkyi">${x.ic}</span>`)).join("")}
    <h3 class="sec">Uygulama tanıtımı</h3>
    <div class="hkyg">${HKY_TANITIM.map(x=>`<button class="hkyt ${x.k===on?"on":""}" data-act="hkyac" data-v="${x.k}"><img src="/hikaye/${x.img}.webp" alt="" loading="lazy"><b>${esc(x.kick.charAt(0)+x.kick.slice(1).toLocaleLowerCase("tr"))}</b></button>`).join("")}</div>
  </div>`; }
function hkySheet(){ const k = S.hkyK, tema = hkSecim().tema, ad = (HKY_KOCLUK.find(x=>x.k===k)||{}).ad || (HKY_TANITIM.find(x=>x.k===k)||{}).kick || "Hikaye";
  setTimeout(()=>hkyCiz(k, tema).then(c=>{ const i = document.getElementById("hkyImg"); if(i){ i.src = c.toDataURL("image/png"); i.style.opacity = 1; } }), 0);
  const sec = k==="basari" ? (L=>`<label class="f" style="margin-top:6px">Öğrenci<select data-hky-ogr>${L.map(o=>`<option value="${esc(o.id)}" ${o.id===(S.hkyOgr||L[0]?.id)?"selected":""}>${esc(o.x.name)} · ${o.artis>=0?"+":""}${String(Math.round(o.artis*10)/10).replace(".",",")} net</option>`).join("")}</select></label><p class="faint small" style="margin:4px 0 0">Görselde gerçek adı yazmaz; kod adı (yoksa baş harfleri) görünür. Paylaşmadan önce öğrencinin iznini al.</p>`)(basariAdaylar()) : "";
  return sheet(`<h3>${esc(ad.charAt(0)+ad.slice(1).toLocaleLowerCase("tr"))}</h3>${sec}
    <div class="pills" style="margin-top:4px">${Object.entries(HK_TEMA).map(([kk,t])=>`<button type="button" class="btn sm ${tema===kk?"pri":""}" data-act="hkytema" data-v="${kk}"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${t.bg[0]};border:1px solid rgba(0,0,0,.2);margin-right:2px"></span>${t.ad}</button>`).join("")}</div>
    <img id="hkyImg" alt="Hikaye önizlemesi" style="width:100%;max-width:340px;aspect-ratio:9/16;display:block;margin:10px auto 0;border-radius:14px;border:1px solid var(--line);background:${HK_TEMA[tema].bg[0]};opacity:.4">
    <div class="acts"><button type="button" class="btn" data-close>Kapat</button><button type="button" class="btn pri" data-act="hkypaylas">📸 Paylaş</button></div>`); }
async function hkyPaylas(){ const c = await hkyCiz(S.hkyK, hkSecim().tema), b = await new Promise(r=>c.toBlob(r, "image/png")), f = new File([b], `zekacademy-${S.hkyK}-${today()}.png`, {type:"image/png"});
  if(navigator.canShare && navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f]}); return; }catch(e){ if(e && e.name==="AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); toast("Görsel indirildi; Instagram'da hikaye olarak paylaşabilirsin"); }
function hkarneSheet(){ const s = st(); if(!s) return; const v = karneVeri(s), url = karneCiz(s, v).toDataURL("image/png"), pay = (s.karnePay||{})[v.bas];
  return sheet(`<h3>Haftalık karne</h3><p class="muted small" style="margin:-6px 0 0">${A() ? "Veliye WhatsApp'tan fotoğraf olarak gönderebilirsin." : "Dilersen velinle paylaşabilirsin: “Velime gönder”e dokun, WhatsApp'ı seç."}${pay?` · ${A()?"Öğrenci bu karneyi paylaştı":"Bu karneyi paylaştın"} ✓`:""}</p>
    <img src="${url}" alt="Haftalık karne" style="width:100%;border-radius:14px;border:1px solid var(--line);margin-top:6px">
    <div class="acts"><button type="button" class="btn" data-close>Kapat</button><button type="button" class="btn pri" data-act="karnepaylas">${icon("chat","xs")} ${A()?"Veliye gönder":"Velime gönder"}</button></div>`); }
function karneKocKart(s){ const bas = karneBas(), pay = (s.karnePay||{})[bas];
  return `<div class="card"><div class="sech"><h3>${icon("chart","sm")} Haftalık karne</h3><span class="pill ${pay?"good":""}">${pay?"Velisine gönderdi ✓":"Henüz gönderilmedi"}</span></div>
    <div class="small muted">${tYaz(bas)} – ${tYaz(addDays(bas,6))}</div><div class="pills" style="margin-top:8px"><button class="btn sm" data-act="sheet" data-v="hkarne">${icon("chat","xs")} Karneyi gör / veliye gönder</button></div></div>`; }
function veliKocKart(s){ const v = s.veli; if(!v || !v.eposta) return "";
  return `<div class="card"><div class="sech"><h3>${icon("users","sm")} Veli bilgilendirme</h3><span class="pill ${v.acik?"good":""}">${v.acik?"Açık":"Kapalı"}</span></div>
    <div class="small muted">${v.acik?`Her pazartesi kısa özet gidiyor: ${esc(v.eposta)}`:"Öğrenci veli özetini kapattı."}${v.son?` · Son gönderim ${trDate(v.son)}`:""}</div></div>`; }
function cSummary(s){
  const m = coachMetrics(s), la = exams(s,"AYT").pop();
  const weak = [];
  (isMaarif(s) ? [...maarifList(s,1), ...maarifList(s,2,false)].map(x=>[x.ex, {...x, n:x.ders+" · "+x.n}]) : [...CURX().TYT.map(x=>["TYT",x]), ...aytSubjects(s,false).map(x=>["AYT",x])]).forEach(([ex,sub])=>sub.t.forEach(n=>{const y=(s.topics[tkey(sub.k,n)]||{}).y||0; if(y>0) weak.push({ex,sub:sub.n,n,y});}));
  weak.sort((a,b)=>b.y-a.y);
  const lt = exams(s,"TYT").pop();
  const stage = (t,key,o,editable) => `<div class="stg ${key==="cur"?"cur":""}"><div class="t">${t}</div>${editable?`
    <label>Tarih<input type="date" id="${key}-tarih" data-f="${key}.tarih" value="${esc(o.tarih||"")}"></label>
    <label>TYT<input type="text" inputmode="decimal" id="${key}-tyt" data-f="${key}.tyt" value="${o.tyt??""}" placeholder="${o.tytYok?"girmedi":"net"}"></label>
    <label>AYT<input type="text" inputmode="decimal" id="${key}-ayt" data-f="${key}.ayt" value="${o.ayt??""}" placeholder="${o.aytYok?"girmedi":"net"}"></label>`
    :`<div class="small muted">${o.tarih?trDate(o.tarih):"Deneme yok"}</div><div>TYT <span class="v num">${fmt(o.tyt)}</span></div><div>AYT <span class="v num">${fmt(o.ayt)}</span></div>`}</div>`;
  const curD = [lt?.tarih, la?.tarih].filter(Boolean).sort().pop();
  return `${gorusmeKart(S.cur)}<div class="card" style="background:var(--acs);border-color:transparent"><div class="sech"><h3>${icon("eye","sm")} Koç özeti</h3><span class="pill ac">Sadece sen görürsün</span></div>
      <div class="pills" style="margin-top:10px">${(g=>g.list.length?`<span class="pill ac">Hedef konular ${g.done}/${g.list.length}</span>`:"")(weekGoals(s,curStart(s)))}${m.flags.length? m.flags.map(f=>`<span class="pill ${f[0]}">${esc(f[1])}</span>`).join("") : `<span class="pill good">Her şey yolunda görünüyor</span>`}</div></div>
    <div class="kpis">
      ${tile("t-g","target",m.w.pct==null?"—":"%"+Math.round(m.w.pct*100),`Bu hafta uyum · ${m.w.done}/${m.w.all}`)}
      ${tile("t-a","clock",fmtMin(m.w.min),"Bu hafta çalışma")}
      ${tile("t-w","trend",fmt(m.lt),m.dlt!=null?`Son TYT · ${m.dlt>=0?"+":""}${fmt(m.dlt)}`:"Son TYT")}
      ${tile("t-r","flame",m.streak+" gün",m.idle==null?"Henüz hareket yok":m.idle===0?"Bugün aktif":`Son hareket ${m.idle} gün önce`)}
    </div>
    ${netYolculugu(s)}
    <div class="card"><h3>En çok yanlış yapılan konular</h3>${weak.length?`<div style="margin-top:4px">${weak.slice(0,6).map(x=>`<div class="row"><div style="min-width:0"><div class="rt">${esc(x.n)}</div><div class="rs">${x.ex} ${esc(x.sub)}</div></div><span class="rx num" style="color:var(--bad);font-weight:800">${x.y}</span></div>`).join("")}</div>`:`<div class="empty">Çeteleye henüz giriş yok.</div>`}</div>
    <div class="card"><div class="sech"><h3>Öğrenciye not</h3>${s.koctanNot?.date?`<span class="faint small">Gönderildi ${ago(s.koctanNot.date)}</span>`:""}</div><p class="muted small" style="margin:4px 0 8px">Öğrencinin ana sayfasında “Koçundan not” olarak görünür.</p>
      <textarea id="kn" placeholder="Bugün özellikle problemlere yoğunlaş…">${esc(s.koctanNot?.text||"")}</textarea><div class="pills" style="margin-top:8px"><button class="btn sm pri" data-act="sendnote">Notu gönder</button>${s.koctanNot?.text?`<button class="btn sm danger" data-act="clearnote">Notu kaldır</button>`:""}</div></div>
    <div class="card"><h3>Özel notların <span class="faint small" style="font-weight:600">· öğrenci görmez</span></h3><textarea id="coachnote" data-cnote="1" style="margin-top:8px" placeholder="Görüşme notları, veli görüşmesi, motivasyon durumu…">${esc(S.cnotes.get(S.cur)?.not||"")}</textarea></div>`;
}
function cProgram(){
  const ids = sortedStudents();
  if(!S.cur || !S.students.has(S.cur)) S.cur = ids[0]?.[0] || null;
  const s = st();
  return `${topbar(`<h1 class="ttl">Haftalık Program</h1>`)}
  <div class="page wide">
    ${ids.length?`<div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap"><label class="f" style="flex:1 1 220px;margin:0">Öğrenci<select id="pickStu" data-act="pick">${ids.map(([id,x])=>`<option value="${id}" ${id===S.cur?"selected":""}>${esc(x.name)} · ${esc(x.alan)}</option>`).join("")}</select></label>${s?`<button class="btn" data-act="open" data-id="${esc(S.cur)}">${icon("user","xs")} Öğrenci bilgileri</button>`:""}</div>`:""}
    ${s? pProgram(s,true) : `<div class="card"><div class="empty">Program yazmak için önce bir öğrenci ekle.</div></div>`}
  </div>`;
}
function cBell(){
  const list = [...S.notifs.entries()].sort((a,b)=>a[1].at<b[1].at?1:-1);
  const unreadIds = list.filter(([,n])=>!n.read).map(([id])=>id);
  if(unreadIds.length) setTimeout(()=>{ unreadIds.forEach(id=>{ const n=S.notifs.get(id); if(n){ n.read=true; persistDoc("notifs",id,1500); } }); }, 0);
  const label = {kayit:"Yeni öğrenci kaydı", sifre:"Şifre yenilendi", kacak:"⚠️ Kaçak kayıt", destek:"💬 Kamp destek", kampYeni:"🎉 Yeni kamp öğrencisi (ödeme)"};
  const bas = list.filter(([,n])=>n.type==="basvuru" && !n.zilGizli), kyeni = list.filter(([,n])=>n.type==="kampYeni"), sifreT = list.filter(([,n])=>n.type==="sifreTalep"), diger = list.filter(([,n])=>n.type!=="basvuru" && n.type!=="kampYeni" && n.type!=="sifreTalep");
  const sifreCard = ([id,n]) => `<div class="nbas"><div class="nbh"><span class="nbi">${icon("user","sm")}</span><div style="min-width:0;flex:1"><div class="nbt">${n.oto ? "Şifre otomatik yenilendi" : "Şifre talebi"}${!n.bitti?` <span class="pill good">Bekliyor</span>`:""}</div><div class="small muted">${esc(n.name||"")} · ${esc(n.kullanici||"")} · ${ago(n.at)}</div></div></div>
    ${n.bitti ? `<div class="sifresonuc"><div>Yeni şifre: <b>${esc(n.sifre||"")}</b></div><small>${n.epostaGitti ? `E-postayla gönderildi ✓ (${esc(n.gidenEposta||"")})` : "E-posta gönderilemedi, şifreyi öğrenciye WhatsApp'tan ilet."}</small></div>`
    : `<p class="small muted" style="margin:8px 0 10px">${n.eposta ? `Kayıtlı e-posta: <b>${esc(n.eposta)}</b>` : n.yazilanEposta ? `Kayıtlı e-posta yok. Öğrencinin yazdığı: <b>${esc(n.yazilanEposta)}</b> <span style="color:var(--warn)">(kayıtlı değil, öğrenciden emin ol)</span>` : `<span style="color:var(--warn)">Kayıtlı e-posta yok.</span> Yeni şifreyi öğrenciye kendin iletirsin.`}${n.yazilanEposta && n.eposta ? `<br>Öğrencinin yazdığı başka adres: ${esc(n.yazilanEposta)} (gönderilmez)` : ""}</p>`}
    <div class="pills">${n.bitti ? "" : `<button class="btn sm pri" data-act="sifregonder" data-id="${esc(n.sid)}"${!n.eposta && n.yazilanEposta ? ` data-yazilana="1"` : ""}>${n.eposta || n.yazilanEposta ? "Yeni şifre oluştur ve e-postayla gönder" : "Yeni şifre oluştur"}</button>`}<button class="btn sm" data-act="nsil" data-id="${id}">Bildirimden kaldır</button></div></div>`;
  const kampCard = ([id,n]) => `<div class="nbas"><div class="nbh"><span class="nbi">${icon("flame","sm")}</span><div style="min-width:0;flex:1"><div class="nbt">Yeni kamp öğrencisi · ödeme alındı${!n.read?` <span class="pill good">Yeni</span>`:""}${n.test?` <span class="pill">test</span>`:""}</div><div class="small muted">${esc(n.name||"")} · ${ago(n.at)}</div></div></div>
    <p class="small muted" style="margin:8px 0 10px">Hesabı açıldı, giriş bilgileri e-postayla gitti. Sıra sende: WhatsApp'tan hoş geldin mesajı.</p>
    <div class="pills">${n.sid?`<button class="btn sm pri" data-act="kmkdetay" data-id="${esc(n.sid)}">Öğrenciye git</button>`:""}<button class="btn sm" data-act="nsil" data-id="${id}">Bildirimden kaldır</button></div></div>`;
  const telL = t => String(t||"").replace(/[^\d+]/g,""), wa = t => { let d = telL(t).replace(/^\+/,""); if(d.startsWith("0")) d = "9"+d; else if(d.length===10) d = "90"+d; return d; };
  const basCard = ([id,n]) => `<div class="nbas"><div class="nbh"><span class="nbi">${icon("user","sm")}</span><div style="min-width:0;flex:1"><div class="nbt">Yeni başvuru · Google Form${!n.read?` <span class="pill good">Yeni</span>`:""}${n.deneme?` <span class="pill">deneme</span>`:""}</div><div class="small muted">${ago(n.at)}</div></div></div>
      <dl><dt>Ad soyad</dt><dd>${esc(n.name||"—")}</dd>${n.hizmet?`<dt>Hizmet</dt><dd>${esc(n.hizmet)}</dd>`:""}${n.alan?`<dt>Alan</dt><dd>${esc(n.alan)}</dd>`:""}${n.tel?`<dt>Telefon</dt><dd>${esc(n.tel)}</dd>`:""}${n.eposta?`<dt>E-posta</dt><dd>${esc(n.eposta)}</dd>`:""}</dl>
      ${(n.cevaplar||[]).length?`<details><summary>Tüm cevaplar (${n.cevaplar.length})</summary><dl style="margin-top:8px">${n.cevaplar.map(x=>`<dt>${esc(x.s)}</dt><dd>${esc(x.c||"—")}</dd>`).join("")}</dl></details>`:""}
      <div class="pills">${n.tel?`<a class="btn sm" href="tel:${esc(telL(n.tel))}">Ara</a><a class="btn sm" href="https://wa.me/${esc(wa(n.tel))}" target="_blank" rel="noopener">WhatsApp</a>`:""}<button class="btn sm pri" data-act="go" data-v="basvuru">Süreci yönet · ${esc(bdLabel(n.durum||"yeni"))}</button><button class="btn sm" data-act="ngizle" data-id="${id}" title="Başvurular'da kalır">Bildirimden kaldır</button></div></div>`;
  return `${topbar(`<h1 class="ttl">Bildirimler</h1>`, bas.length||diger.length?`<button class="btn sm" data-act="ntemizle">${icon("trash","xs")} Tümünü temizle</button>`:"")}
  <div class="page wide">${sifreT.length?`<h3 style="margin:0">Şifre talepleri</h3>${sifreT.map(sifreCard).join("")}`:""}${kyeni.length?`<h3 style="margin:0">Kamp satışları</h3>${kyeni.map(kampCard).join("")}`:""}${bas.length?`<h3 style="margin:0">Google Form başvuruları</h3>${bas.map(basCard).join("")}`:""}<div class="card">${diger.length? diger.map(([id,n])=>`<div class="row nrow"><button class="nrowb" data-act="${n.sid&&S.students.has(n.sid)?"open":""}" data-id="${n.sid||""}"><span class="ri" style="${!n.read?"background:var(--acs);color:var(--ac)":""}">${icon(n.type==="kayit"?"user":"alert","sm")}</span><div style="min-width:0"><div class="rt">${label[n.type]||"Bildirim"}${!n.read?` <span class="pill ac">Yeni</span>`:""}</div><div class="rs">${esc(n.name||"")}${n.type==="kayit"?` · ${esc(n.alan||"")} · ${esc(n.sinif||"")}`:n.type==="kacak"?" · senin açmadığın bir hesap":n.type==="destek"?`: ${esc(n.metin||"")}`:n.type==="kampYeni"?` · ödeme alındı, kampa katıldı${n.test?" (test)":""}`:" yeni şifre oluşturdu"}</div></div><span class="rx small">${ago(n.at)}</span></button>${n.type==="kacak" && n.sid ? `<button class="btn sm" data-act="kacaksil" data-id="${esc(n.sid)}" data-n="${id}">Hesabı sil</button>` : n.type==="destek" && n.sid ? `<button class="btn sm" data-act="go" data-v="kamp">Kamp paneli</button>` : n.type==="kampYeni" && n.sid ? `<button class="btn sm pri" data-act="kmkdetay" data-id="${esc(n.sid)}">Öğrenciye git</button>` : ""}<button class="iconbtn sm nx" data-act="nsil" data-id="${id}" aria-label="Bildirimi sil">${icon("x","sm")}</button></div>`).join("") : `<div class="empty">${bas.length||kyeni.length||sifreT.length?"Başka bildirim yok.":"Henüz bildirim yok. Bir öğrenci kaydolduğunda ya da Google Form doldurulduğunda burada görünür."}</div>`}</div>
  <p class="faint small" style="text-align:center">Bildirimleri açtıysan bunlar telefonuna da gelir.</p></div>`;
}
function cMore(){
  return `${topbar(`<h1 class="ttl">Daha Fazla</h1>`)}
  <div class="page wide"><h3 class="msec">İşim</h3><div class="card">
    <button class="row" data-act="go" data-v="hikaye"><span class="ri" style="background:#FCE7F3;color:#DB2777">${icon("camera","sm")}</span><div><div class="rt">Hikayeler</div><div class="rs">Instagram için hazır tanıtım ve sınıf hikayeleri</div></div><span class="rx">${icon("chev","sm")}</span></button>
    <button class="row" data-act="go" data-v="kamp"><span class="ri" style="background:#0B3B24;color:#4ADE80">${icon("flame","sm")}</span><div><div class="rt">45 Günde TYT kampı</div><div class="rs">Program yükleme ve kamp öğrencileri</div></div><span class="rx">${icon("chev","sm")}</span></button>
    <button class="row" data-act="go" data-v="kitap"><span class="ri" style="background:#E8F0FD;color:#1F6FD8">${icon("note","sm")}</span><div><div class="rt">Kitaplığım</div><div class="rs">Çözümlü soru bankaları · PDF yükleme</div></div><span class="rx">${icon("chev","sm")}</span></button>
    ${(b=>`<button class="row" data-act="go" data-v="basvuru"><span class="ri" style="background:#1E9E4A;color:#fff">${icon("user","sm")}</span><div><div class="rt">Başvurular</div><div class="rs">${b?`${b} başvuru süreçte`:"Süreçte başvuru yok"}</div></div><span class="rx">${icon("chev","sm")}</span></button>`)([...S.notifs.values()].filter(n=>n.type==="basvuru" && !["ogrenci","hayir"].includes(n.durum||"yeni")).length)}
    ${(k=>`<button class="row" data-act="go" data-v="giris"><span class="ri" style="${k?"background:var(--bads);color:var(--bad)":"background:var(--acs);color:var(--ac)"}">${icon("eye","sm")}</span><div><div class="rt">Giriş takibi</div><div class="rs">${k?`${k} öğrenci 3+ gündür girmedi`:"Öğrenciler uygulamaya düzenli giriyor"}</div></div><span class="rx">${icon("chev","sm")}</span></button>`)([...S.students.values()].filter(x=>["kotu","hic"].includes(girisDurum(x).k)).length)}
    ${(c=>`<button class="row" data-act="go" data-v="odeme"><span class="ri" style="background:${c.kirmizi+c.pembe?"var(--bads);color:var(--bad)":"var(--goods);color:var(--good)"}">${icon("cal","sm")}</span><div><div class="rt">Ödemeler ve gelir</div><div class="rs">${c.kirmizi+c.pembe?`${c.kirmizi+c.pembe} geciken`:"Geciken yok"}${c.turuncu?` · ${c.turuncu} yaklaşan`:""}${c.yok?` · ${c.yok} plansız`:""}</div></div><span class="rx">${icon("chev","sm")}</span></button>`)(odemeSay())}
    ${(n=>`<button class="row" data-act="go" data-v="mesajlar"><span class="ri" style="${n?"background:var(--acs);color:var(--ac)":""}">${icon("chat","sm")}</span><div><div class="rt">Mesajlar${n?` <span class="pill ac">${n} yeni</span>`:""}</div><div class="rs">Öğrencilerinle uygulama içinden yazış, duyuru gönder</div></div><span class="rx">${icon("chev","sm")}</span></button>`)(msgToplamOkunmadi())}
    ${(u=>`<button class="row" data-act="go" data-v="bildirim"><span class="ri" style="${u?"background:var(--acs);color:var(--ac)":""}">${icon("bell","sm")}</span><div><div class="rt">Bildirimler${u?` <span class="pill ac">${u} yeni</span>`:""}</div><div class="rs">Yeni kayıtlar ve başvurular</div></div><span class="rx">${icon("chev","sm")}</span></button>`)([...S.notifs.values()].filter(x=>!x.read).length)}
    <button class="row" data-act="go" data-v="havuz"><span class="ri" style="background:var(--acs);color:var(--ac)">${icon("note","sm")}</span><div><div class="rt">Soru Havuzu</div><div class="rs">TYT soruları konu konu, çözümleri ve konu tekrarı kartlarıyla (öğrenciler Ders bölümünden açar)</div></div><span class="rx">${icon("chev","sm")}</span></button>
    ${(n=>`<button class="row" data-act="go" data-v="gruplar"><span class="ri" style="background:var(--goods);color:var(--good)">${icon("timer","sm")}</span><div><div class="rt">Çalışma grupları</div><div class="rs">${n?`${n} öğrenci şu an çalışıyor`:"Şu an çalışan yok"} · ${GR.list.size} grup</div></div><span class="rx">${icon("chev","sm")}</span></button>`)([...S.students.values()].filter(x=>x.timer && canliMi(x.timer.start)).length)}
  </div><h3 class="msec">Uygulama</h3><div class="card">
    <button class="row" data-act="onzac"><span class="ri" style="background:var(--acs);color:var(--ac)">${icon("user","sm")}</span><div><div class="rt">Demo öğrenci</div><div class="rs">Uygulamayı öğrenci gözünden gör, yenilikleri dene (kaydedilmez)</div></div><span class="rx">${icon("chev","sm")}</span></button>
    <button class="row" data-act="go" data-v="ayarlar"><span class="ri" style="background:var(--acs);color:var(--ac)">${icon("edit","sm")}</span><div><div class="rt">Ayarlar</div><div class="rs">Mesajlar, süreler, hızlı ekle, konu listeleri, şifre</div></div><span class="rx">${icon("chev","sm")}</span></button>
    <button class="row" data-act="sheet" data-v="tema"><span class="ri">${icon("palette","sm")}</span><div><div class="rt">Görünüm</div><div class="rs">Açık / koyu mod ve tema rengi</div></div><span class="rx">${icon("chev","sm")}</span></button>
    <button class="row" data-act="sheet" data-v="sinav"><span class="ri">${icon("cal","sm")}</span><div><div class="rt">YKS tarihi</div><div class="rs">${trDate(S.settings.examDate)}${S.settings.tahmini?" (tahmini)":""} · ${examDays()} gün</div></div><span class="rx">${icon("chev","sm")}</span></button>
    <button class="row" data-act="logout"><span class="ri">${icon("logout","sm")}</span><div><div class="rt">Çıkış yap</div></div></button>
  </div><p class="proto">Zekacademy Koç Paneli</p></div>`;
}

/* ---------- Soru Havuzu (yalnız koç): veri sunucudan havuzGetir ile, konu konu tembel yüklenir ---------- */
const HV = { index:null, hata:"", yuk:false, ders:"mat", konu:null, konuVeri:{}, konuYuk:"", konuHata:"", kartlar:{}, kartYuk:{}, zor:"tum", ac:new Set(), sec:new Map() };
const hvMd = t => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const hvImg = (svg, png) => png ? `<img class="hvsek" loading="lazy" alt="Soru şekli" src="${esc(png)}">` : svg ? `<img class="hvsek" loading="lazy" alt="Soru şekli" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}">` : "";
const hvHata = e => /permission-denied/.test(e && (e.code||e.message)||"") ? "Bu bölümü sadece koç görebilir." : "Veri yüklenemedi. Bağlantını kontrol edip tekrar dene.";
function hvTazele(){ if(S.view==="havuz") render(true); }
function havuzAc(){ if(HV.index || HV.yuk) return; HV.yuk = true; HV.hata = "";
  callFn("havuzGetir", {tur:"index"}).then(r=>{ HV.index = r; }).catch(e=>{ HV.hata = hvHata(e); }).finally(()=>{ HV.yuk = false; hvTazele(); }); }
function havuzDers(id){ HV.ders = id; HV.konu = null; HV.zor = "tum"; HV.ac = new Set(); window.scrollTo(0,0); render(); }
function havuzKonu(dosya){ HV.konu = dosya; HV.zor = "tum"; HV.ac = new Set(); HV.konuHata = ""; window.scrollTo(0,0);
  const d = HV.ders, key = d+"/"+dosya;
  if(!HV.kartlar[d] && !HV.kartYuk[d]){ HV.kartYuk[d] = true; callFn("havuzGetir", {tur:"kartlar", ders:d}).then(r=>{ HV.kartlar[d] = r; }).catch(()=>{ HV.kartlar[d] = {}; }).finally(()=>{ HV.kartYuk[d] = false; hvTazele(); }); }
  if(!HV.konuVeri[key]){ HV.konuYuk = key; callFn("havuzGetir", {tur:"konu", ders:d, dosya}).then(r=>{ HV.konuVeri[key] = r; }).catch(e=>{ HV.konuHata = hvHata(e); }).finally(()=>{ if(HV.konuYuk===key) HV.konuYuk = ""; hvTazele(); }); }
  render(); }
function hvZorPill(z){ return `<span class="pill ${z==="kolay"?"good":z==="zor"?"bad":"warn"}">${z==="kolay"?"Kolay":z==="zor"?"Zor":"Orta"}</span>`; }
function hvKart(c){ if(!c) return "";
  const o = c.ornek || {};
  return `<div class="hvtk"><div class="hvtkh">${icon("book","xs")} Konu tekrarı</div><h4>${esc(c.baslik)}</h4>
    ${c.olcer ? `<p class="faint small" style="margin:0">Ölçer: ${hvMd(c.olcer)}</p>` : ""}
    ${c.kural ? `<p>${hvMd(c.kural)}</p>` : ""}
    ${c.formul ? `<div class="hvfm">${esc(c.formul)}</div>` : ""}
    ${hvImg(c.sekil, c.sekilPng)}
    ${o.soru ? `<div class="hvbx"><b>Mini örnek</b><p>${hvMd(o.soru)}</p><ol>${(o.adimlar||[]).map(a=>`<li>${hvMd(a)}</li>`).join("")}</ol>${o.cevap?`<p><b>Cevap:</b> ${hvMd(o.cevap)}</p>`:""}</div>` : ""}
    ${c.hata ? `<div class="hvbx bad"><b>Sık hata</b><p>${hvMd(c.hata)}</p></div>` : ""}
    ${c.akilda ? `<div class="hvbx good"><b>Akılda kalsın</b><p>${hvMd(c.akilda)}</p></div>` : ""}</div>`; }
function hvBenzer(q){ const key = HV.ders+"/"+HV.konu, L = (HV.konuVeri[key]||[]).filter(x=>x.id!==q.id && !HV.sec.has(x.id)); return ((q.kartId && L.find(x=>x.kartId===q.kartId)) || L.find(x=>x.zorluk===q.zorluk) || L[0] || {}).id || ""; }
function hvSoru(q, no, kartlar){
  const sc = HV.sec.get(q.id), acik = HV.ac.has(q.id), sk = q.siklar || {}, dg = (q.cevap||{}).sik, cel = q.celdiriciler || {};
  return `<div class="card hvq" id="hvq-${esc(q.id)}"><div class="pills"><span class="pill ac">Soru ${no}</span>${hvZorPill(q.zorluk)}${q.kalip?`<span class="pill">${esc(q.kalip)}</span>`:""}${q.kardes?`<span class="pill">kardeş</span>`:""}</div>
    ${q.kazanim ? `<div class="faint small">${esc(q.kazanim)}</div>` : ""}
    <p class="hvm">${esc(q.metin)}</p>${hvImg(q.sekil, q.sekilPng)}
    <div class="hvs">${Object.keys(sk).sort().map(h=>`<button class="hvsk ${(acik||sc)&&h===dg?"dogru":""} ${sc===h&&h!==dg?"yanlis":""}" data-act="hvs" data-id="${esc(q.id)}" data-v="${esc(h)}" ${sc?"disabled":""}><b>${esc(h)}</b><span>${esc(sk[h])}</span></button>`).join("")}</div>
    ${sc ? `<div class="hvsonuc ${sc===dg?"good":"bad"}">${sc===dg?"Doğru! 🎉":`Yanlış. Doğru cevap ${esc(dg)}.`}</div>` : ""}
    <div class="pills">${sc?`<button class="btn sm" data-act="hvr" data-id="${esc(q.id)}">Yeniden çöz</button>`:""}${sc&&sc!==dg&&hvBenzer(q)?`<button class="btn sm pri" data-act="hvb" data-id="${esc(hvBenzer(q))}">Benzer soruyu dene</button>`:""}<button class="btn sm ${acik||sc?"":"pri"}" data-act="hvc" data-id="${esc(q.id)}">${acik?"Çözümü gizle":"Cevabı ve çözümü göster"}</button></div>
    ${acik ? `<div class="hvcz"><p><b>Doğru cevap: ${esc(dg)}</b>${(q.cevap||{}).deger?` · ${esc(q.cevap.deger)}`:""}</p>
      ${(q.adimlar||[]).length ? `<h4>Çözüm</h4><ol class="hvad">${q.adimlar.map(a=>`<li><b>${esc(a.baslik)}</b> ${esc(a.aciklama)}${a.islem?`<div class="hvis">${esc(a.islem)}</div>`:""}</li>`).join("")}</ol>` : ""}
      ${(q.ipuclari||[]).length ? `<h4>İpuçları</h4><ul>${q.ipuclari.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>` : ""}
      ${(q.bilgi||[]).length ? `<h4>Bilgi</h4><ul>${q.bilgi.map(b=>`<li><b>${esc(b.ad)}:</b> ${esc(b.ifade)}</li>`).join("")}</ul>` : ""}
      ${q.puf ? `<div class="hvbx good"><b>Püf nokta</b><p>${esc(q.puf)}</p></div>` : ""}
      ${Object.keys(cel).length ? `<h4>Çeldiriciler</h4><ul>${Object.keys(cel).sort().map(h=>`<li><b>${esc(h)}:</b> ${esc(cel[h])}</li>`).join("")}</ul>` : ""}
      ${q.kartId ? (kartlar ? hvKart(kartlar[q.kartId]) : `<p class="faint small">Konu tekrarı kartı yükleniyor…</p>`) : ""}</div>` : ""}</div>`; }
function cHavuz(){
  const geri = `<button class="iconbtn" data-act="${HV.konu?"hvg":"go"}" data-v="${A()?"daha":"ders"}" aria-label="Geri">${icon("back")}</button>`;
  const dersler = (HV.index && HV.index.dersler) || [], d = dersler.find(x=>x.id===HV.ders), k = d && HV.konu ? d.konular.find(x=>x.dosya===HV.konu) : null;
  const tabs = `<div class="seg hvtab">${dersler.map(x=>`<button data-act="hvd" data-v="${x.id}" aria-pressed="${x.id===HV.ders}">${esc(x.ad.replace(/^TYT /,""))}</button>`).join("")}</div>`;
  let body;
  if(HV.hata) body = `<div class="err" style="display:block">${esc(HV.hata)}</div><button class="btn sm" data-act="hvyeni">Tekrar dene</button>`;
  else if(!HV.index) body = `<div class="card"><div class="empty">Havuz yükleniyor…</div></div>`;
  else if(!k) body = `<div class="card hvkl">${d.konular.map(x=>`<button class="row" data-act="hvk" data-v="${esc(x.dosya)}"><div><div class="rt">${esc(x.ad)}</div><div class="rs">${x.adet} soru · ${x.sekilli} şekilli</div><div class="hvdz"><span class="pill good">Kolay ${x.zorluk.kolay||0}</span><span class="pill warn">Orta ${x.zorluk.orta||0}</span><span class="pill bad">Zor ${x.zorluk.zor||0}</span></div></div><span class="rx">${icon("chev","sm")}</span></button>`).join("")}</div>`;
  else { const key = d.id+"/"+k.dosya, v = HV.konuVeri[key];
    if(HV.konuHata) body = `<div class="err" style="display:block">${esc(HV.konuHata)}</div><button class="btn sm" data-act="hvk" data-v="${esc(k.dosya)}">Tekrar dene</button>`;
    else if(!v) body = `<div class="card"><div class="empty">Sorular yükleniyor…</div></div>`;
    else { const L = v.map((q,i)=>[q,i+1]).filter(([q])=>HV.zor==="tum" || q.zorluk===HV.zor);
      body = `<div class="card"><div class="sech"><h3>${esc(k.ad)}</h3><span class="faint small">${k.adet} soru</span></div>
        <div class="seg">${[["tum","Tümü"],["kolay","Kolay"],["orta","Orta"],["zor","Zor"]].map(([z,l])=>`<button data-act="hvz" data-v="${z}" aria-pressed="${HV.zor===z}">${l}</button>`).join("")}</div></div>
        ${L.map(([q,n])=>hvSoru(q,n,HV.kartlar[d.id]&&!HV.kartYuk[d.id]?HV.kartlar[d.id]:null)).join("") || `<div class="card"><div class="empty">Bu filtrede soru yok.</div></div>`}`; } }
  return `${topbar(`<h1 class="ttl">${k?esc(k.ad):"Soru Havuzu"}</h1>`, "", geri)}
  <div class="page wide">${tabs}${body}<p class="faint small" style="text-align:center">Bu bölümü sadece sen görürsün.</p></div>`; }

/* ---------- Karneden deneme: fotoğraf / PDF → Zek AI okur → öğrenci kontrol edip kaydeder (soru hakkından düşmez) ---------- */
let KR = null;
const KRN_HATA = m => /karne-gunluk/.test(m) ? "Bugünkü karne okuma hakkın doldu (günde 10). Yarın tekrar dene ya da elle gir."
  : /butce/.test(m) ? "Bu ayın yapay zekâ bütçesi doldu; denemeyi elle girebilirsin." : /dosya-buyuk/.test(m) ? "Dosya çok büyük. PDF en fazla 5 MB, en fazla 6 fotoğraf olabilir."
  : /dosya-gecersiz/.test(m) ? "Bu dosya türü okunamıyor. Fotoğraf (JPG/PNG) ya da PDF seç." : /Önizleme/.test(m) ? "Önizlemede karne okunmaz."
  : /okunamadi/.test(m) ? "Karne okunamadı. Daha net bir fotoğrafla ya da yalnız sonuç sayfasıyla tekrar dene; bu deneme günlük hakkından düşmedi." : /anahtar-yok/.test(m) ? "Karne okuma henüz kurulmadı, koçuna haber ver."
  : /yapay-zeka-hata/.test(m) ? "Yapay zekâ şu an çok yoğun. Birkaç dakika sonra tekrar dene; bu deneme günlük hakkından düşmedi."
  : /deadline|timeout|zaman/i.test(m) ? "Okuma çok uzun sürdü. Uygulamayı açık tutarak tekrar dene ya da yalnız sonuç sayfasını yükle."
  : "Şu an okunamadı, bağlantını kontrol edip tekrar dene.";
function karneKonular(s){ const o = {TYT:{}, AYT:{}}; CURX().TYT.forEach(x=>{ o.TYT[x.n] = x.t; }); aytSubjects(s, false).forEach(x=>{ o.AYT[x.n] = x.t; }); return o; }
/* AI'nin seçtiği konu adını uygulamadaki konu anahtarına çevirir (önce dersi tutan alt başlık) */
function karneKonuKey(s, tur, ders, ad){ if(!ad) return null; const subs = tur==="AYT" ? aytSubjects(s, true) : CURX().TYT, dl = trLow(ders||"");
  const aday = subs.filter(x=>x.t.includes(ad)); if(!aday.length) return null;
  const iyi = aday.find(x=>dl && (trLow(x.n).includes(dl) || dl.includes(trLow(x.n.split(" ·")[0])))) || aday[0]; return tkey(iyi.k, ad); }
/* Belgedeki konu adı listedeki adla birebir eşleşmediyse yakın adı bul (ör. "Sayı Problemleri" ↔ "Sayı Problemleri (Rutin)"); tek ve güçlü aday yoksa null */
function karneKonuTahmin(s, tur, ders, konu, enYakin){ if(!konu && !enYakin) return null; const subs = tur==="AYT" ? aytSubjects(s, true) : CURX().TYT, dl = trLow(ders||"");
  const kel = x => trLow(x).replace(/[^a-zçğıöşü0-9 ]/g," ").split(/\s+/).filter(w=>w.length>=3 && !["ile","için","konu","soru","sorular","olan"].includes(w));
  const es = (a, b) => a===b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a))); /* "atom" ~ "atomun" */
  const A = kel(konu||""), sec = subs.filter(x=>dl && (trLow(x.n).includes(dl) || dl.includes(trLow(x.n.split(" ·")[0])))), havuz = sec.length ? sec : subs;
  /* enYakin: koç (11 Aralık) "atılmasın, en yakın yere yerleştirilsin" → eşik yok; hiç ortak kelime yoksa dersin ilk konusu */
  if(!A.length) return enYakin && sec.length ? tkey(sec[0].k, sec[0].t[0]) : null;
  let en = null, enP = 0, ikinci = 0;
  havuz.forEach(x=>x.t.forEach(t=>{ const B = kel(t); if(!B.length) return; const o = A.filter(w=>B.some(v=>es(w, v))).length, p = 2*o / (A.length + B.length); /* iki yönlü benzerlik: tek kelimelik konu her şeye eşlenmesin */
    if(p > enP){ ikinci = enP; enP = p; en = tkey(x.k, t); } else if(p > ikinci) ikinci = p; }));
  if(enYakin) return en || (sec.length ? tkey(sec[0].k, sec[0].t[0]) : null);
  return enP >= 0.75 && enP - ikinci >= 0.1 ? en : null; }
/* Karnedeki eksikler: yanlış + boş, ikisi de çeteleye eklenir (koç, 11 Aralık: "1 boş 1 yanlış → çeteleye 2 eklenir, 5 ise 7 olur") */
function karneHazirla(s, r){
  const var_ = x => (s.denemeler||[]).some(e=>e.tur===x.tur && (x.tarih ? e.tarih===x.tarih : true) && Math.abs(totalOf(e) - x.toplam) < 0.01);
  (r.denemeler||[]).forEach(x=>{ x.kayitli = var_(x); x.sec = !x.kayitli && (x.kaynak==="ana" || !(r.denemeler||[]).some(y=>y.kaynak==="ana"));
    x.yk = {}; x.eslesmeyen = []; x.elle = {};
    (x.yanlislar||[]).filter(y=>y.durum==="yanlis" || y.durum==="bos").forEach(y=>{ const k = karneKonuKey(s, x.tur, y.ders, y.eslesen) || karneKonuTahmin(s, x.tur, y.ders, y.konu) || karneKonuTahmin(s, x.tur, y.ders, y.eslesen);
      if(k) x.yk[k] = (x.yk[k]||0) + 1; else x.eslesmeyen.push(y); });
    x.yan = (x.yanlislar||[]).filter(y=>y.durum==="yanlis").length; x.bos = (x.yanlislar||[]).filter(y=>y.durum==="bos").length;
    /* aynı konudaki eşleşmeyenler tek satır: öğrenci bir kez seçer */
    const G = new Map(); x.eslesmeyen.forEach(y=>{ const g = `${y.ders}|${y.konu||"?"}`; if(!G.has(g)) G.set(g, {ders:y.ders, konu:y.konu||"(konu yazmıyor)", n:0}); G.get(g).n++; }); x.esGrup = [...G.values()];
    x.esGrup.forEach((g,j)=>{ const k = karneKonuTahmin(s, x.tur, g.ders, g.konu==="(konu yazmıyor)" ? "" : g.konu, true); if(k) x.elle[j] = k; }); });
  r.sid = s.id; KR = r; if(!(r.denemeler||[]).length && r.okunabildi !== false) KR.uyarilar = [...(r.uyarilar||[]), "Belgede deneme sonucu bulunamadı."]; }
/* Telefon beklerken uykuya geçerse ya da bağlantı koparsa: sunucu okumayı bitirir ve sonucu karneSonuc/{uid} belgesine yazar; uygulama açılınca oradan alınır */
const KRN_IS = "zk-karne-is"; let KR_BEK = null, KR_DIN = null;
const krnIsOku = () => { try{ return JSON.parse(localStorage.getItem(KRN_IS)||"null"); }catch(e){ return null; } };
const krnIsYaz = v => { try{ v ? localStorage.setItem(KRN_IS, JSON.stringify(v)) : localStorage.removeItem(KRN_IS); }catch(e){} };
function karneBitir(isId, r, hata){ if(KR_BEK !== isId) return; KR_BEK = null; krnIsYaz(null); if(KR_DIN){ KR_DIN(); KR_DIN = null; }
  const acikti = !!$("#layer .krnload"), sid = KR && KR.sid;
  if(hata){ KR = {hata: KRN_HATA(hata)}; if(!acikti){ toast(KR.hata); return; } }
  else karneHazirla(S.students.get(sid) || st(), r);
  /* sonuç her zaman gösterilir (bekleme ekranı kapatılmış ya da uygulama yeniden açılmış olsa da); başka bir pencere açıksa o kapanınca */
  const ac = () => { if($("#layer .sheet") && !$("#layer .krnload")) return setTimeout(ac, 1500); openSheet("karne"); };
  ac(); if(!acikti) toast("Karnen okundu"); }
function karneDinle(isId){ if(KR_DIN) KR_DIN(); const u = auth.currentUser && auth.currentUser.uid; if(!u) return;
  KR_DIN = onSnapshot(doc(fdb, "karneSonuc", u), snap => { const x = snap.exists() ? snap.data() : null; if(!x || x.isId !== isId) return;
    if(x.durum==="hazir" && x.out) karneBitir(isId, x.out); else if(x.durum==="hata") karneBitir(isId, null, x.hata||"hata"); }, ()=>{}); }
/* Uygulama yeniden açıldı / öne geldi: yarım kalan okuma varsa sonucu beklemeye devam et (20 dakikaya kadar) */
function karneBekleyenBak(){ const j = krnIsOku(); if(!j || !j.isId || KR_BEK) return; if(Date.now() - (j.at||0) > 20*60e3){ krnIsYaz(null); return; }
  KR_BEK = j.isId; KR = {yukleniyor:true, bekliyor:true, sid:j.sid}; karneDinle(j.isId); }
async function karneOku(files){ const s = st(); if(!s) return;
  const L = files.slice(0, 6), pdf = L.find(f=>/pdf/i.test(f.type) || /\.pdf$/i.test(f.name));
  const isId = uid(); closeSheet(); KR = {yukleniyor:true, sid:s.id}; KR_BEK = isId; openSheet("karne");
  try{
    const dosyalar = [];
    if(pdf){ if(pdf.size > 5e6) throw new Error("dosya-buyuk"); dosyalar.push({veri: await new Promise((res,rej)=>{ const fr = new FileReader(); fr.onload=()=>res(String(fr.result).replace(/^data:[^;]*;/, "data:application/pdf;")); fr.onerror=rej; fr.readAsDataURL(pdf); })}); }
    for(const f of L.filter(f=>f!==pdf && /^image\//.test(f.type||"image/"))) dosyalar.push({veri: await resimKucult(f, 2200, 1.5e6)});
    if(!dosyalar.length) throw new Error("dosya-gecersiz");
    krnIsYaz({isId, sid:s.id, at:Date.now()}); karneDinle(isId);
    const r = await callAi("denemeOku", {dosyalar, konular: karneKonular(s), isId});
    karneBitir(isId, r);
  }catch(e){ const m = String((e && e.message) || ""), kod = String((e && e.code) || "");
    /* bilinen bir sebep değilse (bağlantı koptu, telefon uyudu, süre doldu) sunucu okumaya devam ediyor olabilir: sonucu bekle */
    const bilinen = /karne-gunluk|butce|dosya-|okunamadi|anahtar-yok|yapay-zeka-hata|ogrenci-yok|giris|Önizleme/.test(m);
    if(!bilinen && krnIsOku() && KR_BEK === isId){ KR = {...KR, yukleniyor:true, bekliyor:true}; if($("#layer .krnload")) openSheet("karne");
      setTimeout(()=>{ if(KR_BEK === isId) karneBitir(isId, null, kod || m || "zaman"); }, 10*60e3); return; }
    karneBitir(isId, null, m || kod); } }
function karneSheet(s){
  if(!KR || KR.yukleniyor) return sheet(`<h3>Karnen okunuyor…</h3><div class="krnload"><span class="spin"></span><p class="muted small">${KR && KR.bekliyor ? `Bağlantı bir an koptu ama okuma sürüyor. Sonuç hazır olunca burada açılacak; uygulamayı kapatsan da kaybolmaz.` : `${zkAd()} netlerini, yanlış ve boş konularını çıkarıyor. Genelde 20–60 saniye, uzun karnelerde 1–2 dakika sürer. Telefon kilitlense de sonuç kaybolmaz; uygulamaya dönünce açılır.`}</p></div><div class="acts"><button type="button" class="btn" data-close>Kapat</button></div>`);
  if(KR.hata) return sheet(`<h3>Karne okunamadı</h3><p class="muted">${esc(KR.hata)}</p><div class="acts"><button type="button" class="btn" data-close>Kapat</button><button type="button" class="btn pri" data-act="sheet" data-v="deneme">Elle gir</button></div>`);
  const L = KR.denemeler || [];
  const kart = (x, i) => { const F = x.tur==="TYT" ? TYTF : AYTF;
    return `<div class="krn ${x.sec?"on":""}" data-i="${i}">
      <label class="krnh"><input type="checkbox" data-krsec="${i}" ${x.sec?"checked":""}><span class="kch ex-${x.tur}"><i>${x.tur}</i></span>${Object.keys(x.bolumler).length?`<b class="num">${fmt(x.toplam)} net</b>`:`<b>Net yok · sadece yanlış konular</b>`}${x.konudan?`<span class="pill">konu analizinden sayıldı</span>`:""}${x.kaynak==="gecmis"?`<span class="pill">karnedeki geçmiş</span>`:""}${x.kayitli?`<span class="pill">zaten kayıtlı</span>`:""}${x.emin?"":`<span class="pill warn">kontrol et</span>`}</label>
      <div class="two" ${Object.keys(x.bolumler).length?"":"hidden"}><label class="f">Yayın<input type="text" data-krf="yayin" data-i="${i}" value="${esc(x.yayin||"")}" placeholder="ör. 3D"></label><label class="f">Tarih${x.tarih?"":` <span class="faint" style="font-weight:500">· karnede yok</span>`}<input type="date" data-krf="tarih" data-i="${i}" value="${x.tarih||today()}" max="${today()}"></label></div>
      ${Object.keys(x.bolumler).length?"":`<p class="faint small" style="margin:0">Bu sayfada net yok; kaydedince yalnız yanlış konular çeteleye eklenir. Netler için karne sayfasını da birlikte yükle.</p>`}
      <div class="krnt" ${Object.keys(x.bolumler).length?"":"hidden"}><span></span><span>D</span><span>Y</span><span>Net</span>${F.map(([k,n])=>{ const v = x.bolumler[k]; if(!v) return `<span class="nm">${n}</span><span class="faint">—</span><span class="faint">—</span><span class="faint">—</span>`;
        return v.net!=null ? `<span class="nm">${n}</span><span class="faint">—</span><span class="faint">—</span><input type="text" inputmode="decimal" data-krn="${k}" data-i="${i}" value="${fmt(v.net)}" aria-label="${n} net">`
          : `<span class="nm">${n}</span><input type="number" inputmode="numeric" min="0" data-krd="${k}" data-i="${i}" value="${v.d}" aria-label="${n} doğru"><input type="number" inputmode="numeric" min="0" data-kry="${k}" data-i="${i}" value="${v.y}" aria-label="${n} yanlış"><b class="num">${fmt(v.d - v.y/4)}</b>`; }).join("")}</div>
      ${(()=>{ const yk = Object.entries(x.yk), top = yk.reduce((a,[,n])=>a+n,0), G = x.esGrup||[];
        const secim = (g, j) => { const subs = x.tur==="AYT" ? aytSubjects(st(), true) : CURX().TYT, dl = trLow(g.ders||""), sec = subs.filter(u=>dl && (trLow(u.n).includes(dl) || dl.includes(trLow(u.n.split(" ·")[0])))), L2 = sec.length ? sec : subs;
          return `<label class="krnel"><span class="small"><b>${esc(g.ders||"")}</b> · ${esc(g.konu)}${g.n>1?` ×${g.n}`:""}</span><select data-krel="${i}" data-j="${j}"><option value="">Ekleme</option>${L2.map(u=>`<optgroup label="${esc(u.n)}">${u.t.map(t=>`<option value="${esc(tkey(u.k,t))}" ${x.elle[j]===tkey(u.k,t)?"selected":""}>${esc(t)}</option>`).join("")}</optgroup>`).join("")}</select></label>`; };
        return yk.length || G.length ? `<details class="krnyk" ${G.length?"open":""}><summary><b>Eksik konular</b> <span class="faint small">${x.yan+x.bos} eksik (${x.yan} yanlış + ${x.bos} boş) · ${top + (x.esGrup||[]).reduce((a,g,j)=>a+(x.elle[j]?g.n:0),0)} tanesi çeteleye eklenecek</span></summary>
          <div class="pills" style="margin-top:8px">${yk.map(([k,n])=>`<span class="pill">${esc(k.split("|")[1])}${n>1?` ×${n}`:""}</span>`).join("")}</div>
          ${G.length?`<p class="faint small" style="margin:8px 0 4px">Bunların listede birebir karşılığı yok; en yakın konuya yerleştirdim. İstersen değiştir:</p>${G.map(secim).join("")}`:""}</details>` : ""; })()}
      ${x.notlar.length?`<p class="small" style="margin:6px 0 0;color:var(--warn)">${x.notlar.map(esc).join(" · ")}</p>`:""}</div>`; };
  const ana = L.filter(x=>x.kaynak==="ana"), gec = L.filter(x=>x.kaynak!=="ana");
  return sheet(`<h3>Karneden okunanlar</h3>
    <p class="muted small" style="margin:-6px 0 0">${zkAd()} karnenden aşağıdakileri okudu. <b>Sayıları karnenle karşılaştır</b>, gerekirse düzelt, sonra kaydet.</p>
    ${(KR.uyarilar||[]).length?`<div class="card" style="padding:10px 12px;box-shadow:none;background:var(--warns,#FEF3C7)"><p class="small" style="margin:0">${KR.uyarilar.map(esc).join("<br>")}</p></div>`:""}
    ${ana.map(x=>kart(x, L.indexOf(x))).join("")}
    ${gec.length?`<details class="krngec" ${ana.length?"":"open"}><summary><b>Karnedeki geçmiş denemeler (${gec.length})</b> <span class="faint small">uygulamada olmayanları da ekleyebilirsin</span></summary>${gec.map(x=>kart(x, L.indexOf(x))).join("")}</details>`:""}
    <div class="err" id="serr"></div>
    <div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button type="button" class="btn pri" data-act="krkaydet">${icon("check","xs")} Seçilenleri kaydet</button></div>`); }
function karneKaydet(){ const s = (KR && S.students.get(KR.sid)) || st(); if(!s || !KR) return; const L = KR.denemeler || [], sec = L.filter(x=>x.sec); if(!sec.length) return sheetErr("Kaydetmek için en az bir deneme seç.");
  const val = (sel, i) => { const e = $(`#layer [${sel}][data-i="${i}"]`); return e ? e.value : null; }, yeni = []; let yt = 0;
  for(const x of sec){ const i = L.indexOf(x), F = x.tur==="TYT" ? TYTF : AYTF, d = {id:uid(), tur:x.tur, yayin:String(val('data-krf="yayin"', i)||"").trim(), tarih:val('data-krf="tarih"', i)||today(), karne:true};
    for(const [k,n,mx] of F){ const v = x.bolumler[k]; if(!v) continue;
      if(v.net!=null){ const nt = num(val(`data-krn="${k}"`, i)); if(nt==null) continue; if(nt > mx || nt < -mx/4) return sheetErr(`${n}: net ${mx} soruyu aşamaz.`); d[k] = nt; }
      else { const D = num(val(`data-krd="${k}"`, i))||0, Y = num(val(`data-kry="${k}"`, i))||0; if(D<0||Y<0||D+Y>mx) return sheetErr(`${x.yayin||x.tur}: ${n} için doğru + yanlış en fazla ${mx}.`); d[k] = {d:D, y:Y}; } }
    const yk = {...x.yk}; (x.esGrup||[]).forEach((g,j)=>{ const k = x.elle[j]; if(k) yk[k] = (yk[k]||0) + g.n; });
    /* çeteleye EKLENİR (sıfırlanmaz): konudaki sayı 5 ise ve 1 yanlış + 1 boş geldiyse 7 olur */
    if(Object.keys(yk).length){ d.yk = yk; s.topics = s.topics||{}; Object.entries(yk).forEach(([k,n])=>{ const tp = topic(s,k); tp.y = (tp.y||0)+n; yt += n; }); }
    if(Object.keys(x.bolumler).length) yeni.push(d); }
  s.denemeler = [...(s.denemeler||[]), ...yeni]; save(); KR = null; closeSheet(); render();
  toast(yeni.length ? `${yeni.length} deneme kaydedildi${yt?` · ${yt} eksik çeteleye eklendi`:""}` : `${yt} eksik çeteleye eklendi`); }

/* ---------- Demo öğrenci: koç uygulamayı öğrenci gözünden görür (yalnızca bu cihazda, kaydedilmez) ---------- */
const ONZ_ID = "__demo_ogrenci";
function demoOgrenci(){
  const t = today(), w = monday(t), gw = addDays(w,-7), dI = dIdx(t), n = {i:0}, id = () => "dm"+(++n.i);
  const gun = [
    ["Paragraf 20 soru","TYT Matematik Çalışması (2,5 saat)","AYT Fizik Çalışması (2 saat)","Problem 20 soru"],
    ["Paragraf 20 soru","AYT Matematik Çalışması (2 saat)","TYT Kimya Çalışması (1,5 saat)","Biyoloji Tekrar (45 dk)"],
    ["Paragraf 20 soru","TYT Geometri Çalışması (2 saat)","Türkçe Branş Denemesi x1","Fizik Soru Bankası 40 soru"],
    ["Paragraf 20 soru","AYT Matematik Çalışması (2 saat)","AYT Kimya Çalışması (2 saat)","Problem 20 soru"],
    ["Paragraf 20 soru","TYT Matematik Çalışması (2,5 saat)","AYT Biyoloji Çalışması (1,5 saat)","Haftalık Tekrar (1 saat)"],
    ["TYT Genel Deneme x1","Deneme Analizi (1 saat)","Paragraf 20 soru"],
    ["AYT Genel Deneme x1","Deneme Analizi (1 saat)"] ];
  const hafta = (bas, gecmis) => Object.fromEntries(gun.map((l,i)=>[String(i), l.map((x,j)=>{ const d = addDays(bas,i), bitti = gecmis ? j < l.length-(i%3===0?1:0) : d < t ? j < l.length-(i===dI-1?1:0) : d===t ? j < 1 : false; return {id:id(), t:x, done:bitti, doneAt:bitti?d:null}; })]));
  const hedef = {Matematik:{konu:"Fonksiyonlar, Polinomlar", done:false}, Fizik:{konu:"Newton’un Hareket Yasaları", done:false}, Kimya:{konu:"Kimyasal Hesaplamalar", done:true}, Biyoloji:{konu:"Sinir Sistemi", done:false}, Geometri:{konu:"Üçgende Benzerlik", done:false}};
  const topics = {"tr|Sözcükte Anlam":{r:2,s1:true,s2:true}, "tr|Cümlede Anlam":{r:1,s1:true}, "mat|Rasyonel Sayılar":{r:2,s1:true,s2:true}, "mat|Üslü Sayılar":{r:1,s1:true,y:3}, "matd|Fonksiyonlar":{r:1,y:4}, "fiz|Basınç":{r:1,s1:true,y:2}, "kim|Atom ve Yapısı":{r:2,s1:true,s2:true}, "bio|Kalıtım":{r:1,y:2}, "afiz|Vektörler":{r:1,s1:true}};
  const den = [[-40,"345",22,8.5,18,9],[-26,"3D",24,10,21,11.25],[-12,"Bilgi Sarmal",27,11,23.5,13]].map(([g,y,tr,so,ma,fe],k)=>({id:"dmd"+k, tur:"TYT", yayin:y, tarih:addDays(t,g), turkce:tr, sosyal:so, mat:ma, fen:fe}));
  den.push({id:"dmda", tur:"AYT", yayin:"Limit", tarih:addDays(t,-12), mat:14.5, fen:12.25, sos1:null, sos2:null});
  const gunluk = {}; for(let i=1;i<=12;i++){ if(i%5) gunluk[addDays(t,-i)] = [300,270,360,240,330,390,280,310,260,350,295,320][i-1]; }
  return {name:"Demo Öğrenci", alan:"SAY", sinif:"Mezun", okul:"", createdAt:addDays(t,-45), kullanici:"demo", paket:"super",
    baslangic:{tarih:addDays(t,-45), tyt:52, ayt:20, tytYok:false, aytYok:false}, hedef:{tarih:"", tyt:95, ayt:60},
    topics, sbAd:{}, weeks:{[gw]:hafta(gw,true), [w]:hafta(w,false)}, plan:{[gw]:{saat:{}, hedef:{}}, [w]:{saat:{}, hedef}},
    kitaplar:{Matematik:"345 + Bilgi Sarmal", "Matematik|AYT":"Apotemi", Fizik:"345", Kimya:"Orbital", Biyoloji:"Biyotik", Geometri:"Bilgi Sarmal"}, hocalar:{Matematik:"Mert Hoca", Fizik:"Özcan Aykın", Kimya:"Görkem Şahin", Biyoloji:"Dr. Biyoloji"},
    denemeler:den, gunluk, timer:null, koctanNot:{text:"Bu hafta fonksiyonlara ağırlık verelim, her gün 20 problem. 💪", date:t}, notSeen:"", lastSeen:"", tanitim:false, yenilik:"" };
}
/* Demo önizlemesine özel örnek sınıf: yalnız bu cihazın hafızasında, kimseye görünmez, kaydedilmez */
function demoSinif(){ const t = today(), simdi = Date.now(), dk = 60000;
  const L = [["Kartal","fiz",38,190,"pc",5,320,{cins:"e",ten:1,sac:"fade",giy:"kapus",gom:0,sakal:"hafif",aks:"kulaklik",ruh:"kararli",masaSol:"kitaplar",masaSag:"kahve",masaOn:"yks"}],
    ["Tıp2027","mat",72,385,"tel",15,440,{cins:"k",ten:0,sac:"basortu",giy:"forma",gom:0,ruh:"mutlu",masaSol:"kalemlik",masaSag:"su",masaOn:"postit",detay:"cil"}],
    ["GeceKuşu","",0,120,"",0,0,{cins:"e",ten:3,sac:"kivircik",giy:"tisort",gom:7,sakal:"keci",ruh:"yorgun",masaSag:"su"}],
    ["Papatya","kim",15,95,"tab",3,260,{cins:"k",ten:2,sac:"uzun",giy:"kazak",gom:4,aks:"gozluk",ruh:"heyecanli",masaSol:"kalemlik",masaOn:"yks"}],
    ["Defne","bio",54,160,"tel",8,380,{cins:"k",ten:1,sac:"orgu",giy:"gomlek",gom:2,ruh:"odakli",masaSol:"kitaplar",masaSag:"kahve"}],
    ["Sessiz","tr",44,430,"pc",1,250,{cins:"e",ten:2,sac:"yan",giy:"gomlek",gom:5,sakal:"biyik",ruh:"odakli",masaSol:"kitaplar",masaSag:"su"}],
    ["Hedef1000","mat",9,60,"tel",0,0,{cins:"e",ten:0,sac:"kisa",giy:"kapus",gom:3,aks:"gozluk",ruh:"kararli",masaOn:"yks"}],
    ["Baykuş","",0,70,"",0,0,{cins:"k",ten:3,sac:"sal",giy:"kazak",gom:6,ruh:"yorgun",masaSag:"kahve"}]];
  const canli = new Map(), uyeler = [ONZ_ID];
  L.forEach(([takma, ders, aktif, bugun, cihaz, seri, sDk, av], i)=>{ const u = "__ornek"+i, gunler = {};
    for(let j=1;j<=13;j++){ const d = gEkle(t,-j); gunler[d] = j<=seri ? sDk + (j%3)*10 : [180,210,150,240,200,170][(i+j)%6] - i*10; }
    canli.set(u, {takma, avatar:{...avVarsayilan(u), ...av}, basla: aktif ? simdi - aktif*dk : null, ders, cihaz: aktif ? cihaz : "", gun:t, bugunDk:bugun, gunler}); uyeler.push(u); });
  return {gid:"__ornek_sinif", grup:{ad:"Örnek Sınıf", uyeler, at:simdi}, canli}; }
function onzAc(){ closeSheet(); window.ZK_ONZ = {view:S.view, cur:S.cur, grList:GR.list, grCanli:GR.canli, grSec:GR.sec}; S.students.set(ONZ_ID, demoOgrenci());
  const ds = demoSinif(); GR.list = new Map([[ds.gid, ds.grup]]); GR.canli = new Map([[ds.gid, ds.canli]]); GR.sec = ds.gid;
  S.role = "student"; S.me = ONZ_ID; S.view = "home"; S.tur = null; S.turKapandi = false; S.turListe = "tur"; window.scrollTo(0,0); render(); }
function onzKapat(){ const o = window.ZK_ONZ || {}; closeSheet(); window.ZK_ONZ = null; S.students.delete(ONZ_ID);
  GR.list = o.grList || new Map(); GR.canli = o.grCanli || new Map(); GR.sec = o.grSec || "";
  S.role = "admin"; S.me = null; S.tur = null; S.turKapandi = false; S.cur = o.cur ?? null; S.view = "daha"; window.scrollTo(0,0); render(); }

/* ---------- Soru Çözüm (yapay zekâ; sunucuda Claude: önce kolay model, gerekirse güçlü model) ---------- */
/* ZEK AI avatarı: şimdilik yalnız koçta görünür; öğrencilere açmak için ayarlarda ai.avatar = "herkes" */
const zkGoster = () => A() || (S.settings.ai||{}).avatar === "herkes" || (S.settings.ai||{}).avatarHerkes === true;
const zkAd = () => zkGoster() ? "ZEK AI" : "Zek AI";
const aiC = () => ({ acik:"kapali", pilot:[], aylikHak:120, tavan:100, uyari:80, takipGunluk:15, bonusAcik:true, bonusUyum:70, sinirsiz:true, gunlukSoru:30, aylikSoru:600, ...(S.settings.ai||{}), ...(KAMP() ? {acik:"herkes", sinirsiz:false, bonusAcik:false} : {}) }); /* kamp: kamp boyunca toplam soru hakkı (varsayılan 300), her soru 1 hak */
const aiAcik = sid => { const c = aiC(); return c.acik==="herkes" || (c.acik==="pilot" && (c.pilot||[]).includes(sid)); };
const aiAy = () => today().slice(0,7);
const callAi = (name, data) => window.ZK_ONZ && name!=="denemeOku" ? Promise.reject(new Error("Önizlemede soru çözülmez")) : isTakip(httpsCallable(fns, name, { timeout: name==="denemeOku" ? 560000 : 200000 })(KAMP() ? {...data, kamp:true} : data)).then(r => r.data); /* uzun karneler birkaç dakika sürebilir (sunucu sınırı 540 sn) */
const SZ_BOS = () => ({ foto:null, onizleme:"", key:"", mod:"coz", metin:"", data:null, shown:0, hints:0, busy:"", aciklama:{}, sohbet:[], benzer:null, benzerSec:"", hata:"", id:"", hak:0, model:"", gecmis:null, salt:false, don:"" });
let SZ = SZ_BOS(); SZ.kalan = null; SZ.toplam = null;
function szKullanimYukle(){ if(A() || !S.me) return; getDoc(doc(fdb, "aiKullanim", KAMP() ? "kamp_"+S.me : aiAy()+"_"+S.me)).then(d=>{ const k = d.exists() ? d.data() : {}, c = aiC();
  if(KAMP()){ SZ.toplam = ((st()||{}).aiHak ?? 300) + (k.ekHak||0); SZ.kalan = Math.max(0, SZ.toplam - (k.kullanilan||0)); } else {
  SZ.toplam = c.aylikHak + (k.bonus||0) + (k.ekHak||0); SZ.kalan = Math.max(0, SZ.toplam - (k.kullanilan||0)); } if(S.view==="socoz") render(true); }).catch(()=>{}); }
function szHata(e){ const m = String((e && e.message) || "");
  if(/adil-gunluk/.test(m)) return "Bugün çok çalıştın 💪 Soru Çözüm yarın sabah yeniden açılacak. Kalan soruları not et, yarın ilk iş bakalım.";
  if(/adil-aylik/.test(m)) return "Bu ay çok soru çözdürdün 💪 Devam etmek için Zekeriya Hoca'ya yaz, sana ek hak açabilir.";
  if(/hak/.test(m) && !/takip/.test(m)) return "Bu ayın soru hakkın bitti. Koçun ek hak verebilir; ayın başında hakların yenilenir.";
  if(/takip/.test(m)) return "Bugünkü “anlamadım / benzer soru” hakkın doldu. Yarın yenilenir.";
  if(/butce/.test(m)) return "Bu ayın Soru Çözüm bütçesi doldu. Ayın başında yeniden açılacak.";
  if(/kapali/.test(m)) return "Soru Çözüm şu an senin için kapalı.";
  if(/anahtar-yok/.test(m)) return "Soru Çözüm henüz kurulmadı. Koçuna haber ver.";
  if(/resim-buyuk/.test(m)) return "Fotoğraf çok büyük. Sadece soruyu içine alacak şekilde tekrar çek.";
  if(/deadline|timeout/i.test(m)) return "Çözüm çok uzun sürdü. Bir kez daha dene.";
  if(/yapay-zeka-hata/.test(m)) return "Yapay zekâ şu an çok yoğun, soruyu çözemedi. Birkaç dakika sonra tekrar dene."+(aiC().sinirsiz?"":" (Hakkın düşmedi.)");
  if(/cozum-okunamadi/.test(m)) return "Bu soruyu çözemedim. Soruyu ortalayıp daha net bir fotoğraf çekip tekrar dene."+(aiC().sinirsiz?"":" (Hakkın düşmedi.)");
  return "Şu an çözemedim, bağlantıda bir sorun var. Biraz sonra tekrar dene."+(aiC().sinirsiz?"":" (Hakkın düşmedi.)"); }
/* İşlem satırı: ";" ile ayrılmış işlemler alt alta (telefonda yana kaydırma olmasın) */
const szSatir = t => String(t==null?"":t).split(/\s*;\s*/).filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join("");
const szInline = s => esc(String(s==null?"":s)).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>");
function szMd(src){ const out = []; let list = null; const close = () => { if(list){ out.push(`</${list}>`); list = null; } };
  String(src||"").split("\n").forEach(raw=>{ const l = raw.trimEnd(); let m; if(!l.trim()){ close(); return; }
    if((m = l.match(/^#{1,6}\s+(.*)$/))){ close(); out.push(`<p><strong>${szInline(m[1])}</strong></p>`); return; }
    if((m = l.match(/^\s*\d+[.)]\s+(.*)$/))){ if(list!=="ol"){ close(); out.push("<ol>"); list = "ol"; } out.push(`<li>${szInline(m[1])}</li>`); return; }
    if((m = l.match(/^\s*[-*•]\s+(.*)$/))){ if(list!=="ul"){ close(); out.push("<ul>"); list = "ul"; } out.push(`<li>${szInline(m[1])}</li>`); return; }
    close(); out.push(`<p>${szInline(l)}</p>`); }); close(); return out.join(""); }
function szBaglam(){ const d = SZ.data || {}; return JSON.stringify({ soru:d.soru, siklar:d.siklar, ders:d.ders, konu:d.konu, adimlar:d.adimlar, cevap:d.cevap }); }
function szYukleniyor(){ return `${SZ.fotoUrl || SZ.onizleme ? `<div class="szscan"><img src="${SZ.fotoUrl || SZ.onizleme}" alt="Gönderdiğin soru"><i></i><span>Gönderdiğin soru</span></div>` : ""}<div class="szload">${zkGoster() ? `<div class="zkdus"><div class="zkanim" role="img" aria-label="ZEK AI soruyu çözüyor"><img src="/zekai-dusunuyor.webp" alt="" width="160" height="160"><img src="/zekai-cozuyor.webp" alt="" width="160" height="160"></div><b>ZEK AI düşünüyor ve çözüyor…</b></div>` : ""}<div class="szph on"><i></i>Soruyu okuyorum</div><div class="szph"><i></i>Çözüyorum</div><div class="szph"><i></i>Her adımı kontrol ediyorum</div><p class="small muted" style="margin:4px 0 0">Zor sorularda bir dakika kadar sürebilir.</p></div>`; }
let szAsama = null;
function szAsamaBaslat(){ clearInterval(szAsama); let i = 0; szAsama = setInterval(()=>{ const ph = document.querySelectorAll(".szph"); if(!ph.length || i >= ph.length-1){ return; } ph[i].className = "szph ok"; i++; ph[i].className = "szph on"; }, 8000); }
/* Zek AI'nin şekilden / resimden okuduğu bilgiler: öğrenci yanlış okuma var mı kontrol edebilsin */
const SEKIL_TUR = {geometri:"Şekilden okuduklarım", grafik:"Grafikten okuduklarım", tablo:"Tablodan okuduklarım", devre:"Devreden okuduklarım", duzenek:"Düzenekten okuduklarım", biyoloji:"Şekilden okuduklarım", kimya:"Şekilden okuduklarım", harita:"Haritadan okuduklarım", gorsel:"Görselden okuduklarım"};
function szSekilOkunan(d){ const k = d && d.sekil; if(!k || !k.var || !Array.isArray(k.okunan) || !k.okunan.length) return "";
  return `<details class="szsekil"><summary>${icon("eye","xs")} ${SEKIL_TUR[String(k.tur||"").toLowerCase()] || "Şekilden okuduklarım"} <span class="faint">(${k.okunan.length})</span></summary>
    <div class="szsekl">${k.okunan.slice(0,10).map(x=>`<span>${szInline(String(x))}</span>`).join("")}</div>
    <p class="faint small" style="margin:6px 0 0">Bir değeri yanlış okuduysam aşağıdaki “daha güçlü modelle tekrar çözdür”e dokun.</p></details>`; }
function szCozum(){ const d = SZ.data; if(!d) return "";
  if(d.okunabildi===false) return `<div class="szalert warn"><b>Soruyu tam okuyamadım.</b><br>${szInline(d.sorun || "Fotoğraf bulanık ya da soru kesik olabilir.")}<br>Daha net, düz ve tek soruyu gösteren bir fotoğrafla tekrar dene.${aiC().sinirsiz?"":" <b>Hakkın düşmedi.</b>"}</div>`;
  const ust = [d.ders, d.konu].filter(Boolean).map(esc).join(" · "), anh = SZ.key && SZ.key!=="yok" ? ` · Anahtar: ${esc(SZ.key)}` : "";
  let h = "";
  if(SZ.fotoUrl || SZ.onizleme){ h = `<div class="szfotokart"><button class="szfotob ${SZ.fotoBuyuk?"buyuk":""}" data-act="szfotobuyut" aria-label="Sorunun fotoğrafını büyüt"><img src="${SZ.fotoUrl || SZ.onizleme}" alt="Gönderdiğin soru"></button>
    <div class="szfk">${ust ? `<b>${ust}</b> · ` : ""}${A() && SZ.gecmis ? "Öğrencinin fotoğrafı" : "Senin fotoğrafın"}${anh}</div>${szSekilOkunan(d)}</div>`; }
  else h += `<div class="szq"><div class="sztags">${d.ders?`<span class="sztag">${esc(d.ders)}</span>`:""}${d.konu?`<span class="sztag k">${esc(d.konu)}</span>`:""}</div><p class="szqt">${szInline(d.soru||"")}</p>${d.siklar && typeof d.siklar==="object" ? `<div class="szqo">${Object.keys(d.siklar).map(k=>`<span><b>${esc(k)})</b> ${esc(d.siklar[k])}</span>`).join("")}</div>` : ""}</div>`;
  if(d.anahtar==="uyumsuz" || d.emin===false) h += `<div class="szalert warn">⚠️ <b>Bu soruda emin olamadım.</b> ${d.anahtar==="uyumsuz" ? "Bulduğum cevap girdiğin cevap anahtarıyla uyuşmuyor; anahtarda baskı hatası da olabilir. " : ""}Kitabın çözümüne de bir göz at.</div>`;
  else if(d.anahtar==="uyumlu") h += `<div class="szalert ok">✓ Cevap anahtarıyla kontrol edildi, uyuşuyor.</div>`;
  if(d.istenen) h += `<div class="szgoal"><span>🎯</span><div><small>Ne isteniyor?</small><p>${szInline(d.istenen)}</p></div></div>`;
  const H = (d.ipuclari||[]).filter(Boolean);
  if(SZ.mod==="ipucu" && !SZ.shown){ const n = Math.max(1, SZ.hints||1);
    h += H.slice(0, n).map((x,i)=>`<div class="szhint"><span>${i+1}</span><p>${szInline(x)}</p></div>`).join("");
    return h + `<div class="szlock"><span>Önce kendin dene 💪 Takılırsan:</span><div class="pills" style="justify-content:center">${n < H.length ? `<button class="btn sm" data-act="szipucu">💡 Bir ipucu daha</button>` : ""}<button class="btn sm pri" data-act="szcozumac">Çözümü göster</button></div></div>`; }
  const bl = (d.bilgi||[]).filter(x=>x && x.ifade);
  if(bl.length) h += bl.map(x=>`<div class="szfact"><small>📌 ${esc(x.ad||"Kullanacağımız bilgi")}</small><div class="szf">${szSatir(x.ifade)}</div></div>`).join("");
  const A2 = d.adimlar || [], n = Math.min(SZ.shown, A2.length);
  h += `<div class="szsteps">${A2.slice(0, n).map((a,i)=>`<div class="szstep"><span class="szn">${i+1}</span><div class="szsb"><h4>${szInline(a.baslik||("Adım "+(i+1)))}</h4>${a.aciklama?`<p>${szInline(a.aciklama)}</p>`:""}${a.islem?`<div class="szf">${szSatir(a.islem)}</div>`:""}
    ${SZ.salt ? "" : `<button class="link small" data-act="szadim" data-v="${i}" ${SZ.busy?"disabled":""}>🤔 ${SZ.aciklama[i] ? "Hâlâ anlamadım" : "Bu adımı anlamadım"}</button>`}${SZ.aciklama[i]!=null ? `<div class="szex">${SZ.aciklama[i]==="…" ? `<span class="szdots"><i></i><i></i><i></i></span> Daha basit anlatıyorum…` : szMd(SZ.aciklama[i])}</div>` : ""}</div></div>`).join("")}</div>`;
  if(n < A2.length) return h + `<div class="pills"><button class="btn pri" data-act="szsonraki">${n===0?"1. adımı göster":"Sonraki adım →"}</button><button class="btn" data-act="szhepsi">Hepsini göster</button></div>`;
  if(d.cevap) h += `<div class="szans"><span class="szbig">${esc(d.cevap.sik||"✓")}</span><div><small>Cevap</small><b>${d.cevap.sik?esc(d.cevap.sik)+" şıkkı":""}${d.cevap.deger?" · "+esc(d.cevap.deger):""}</b></div></div>`;
  if(d.puf) h += `<div class="sztip"><span>💡</span><div><small>Püf noktası</small><p>${szInline(d.puf)}</p></div></div>`;
  if(!A() && SZ.id && !SZ.salt){ const var_ = [...S.sorular.values()].some(q=>q.zekId===SZ.id);
    h += `<div class="szekle">${var_ ? `<button class="btn full" data-act="go" data-v="sorular">${icon("check","xs")} Hata defterinde · zamanı gelince tekrar soracağım</button>` : `<p class="small" style="margin:0 0 6px;text-align:center"><b>Hata defterine ekle</b> · bu soru senin için ne kadar zordu?</p><div class="kmzor">${["zor","orta","kolay"].map(z=>`<button class="btn ${z==="zor"?"pri":""}" data-act="szsoruekle" data-v="${z}" ${SZ.busy?"disabled":""}>${KM_ZOR_AD[z]}</button>`).join("")}</div><p class="faint small" style="margin:4px 0 0;text-align:center">Zor: ${dfZorYazi("zor")} · Orta: ${dfZorYazi("orta")} · Kolay: ${dfZorYazi("kolay")}</p>`}</div>`; }
  if(SZ.model!=="zor" && !A() && !SZ.gecmis) h += `<p class="small muted" style="margin:0;text-align:center">Çözüm yanlış görünüyorsa <button class="link small" data-act="szyanlis" ${SZ.busy?"disabled":""}>daha güçlü modelle tekrar çözdür</button>${aiC().sinirsiz?"":" (2 hak)"}.</p>`;
  return h; }
function szBenzer(){ const q = SZ.benzer; if(!q) return ""; const dogru = String(q.dogru||"").trim().toUpperCase().charAt(0), sec = SZ.benzerSec;
  return `<div class="szquiz"><h3>🔁 Şimdi sıra sende</h3><p class="szqt" style="color:var(--fg)">${szInline(q.soru)}</p><div class="szopts">${Object.keys(q.siklar||{}).map(k=>`<button class="szopt ${sec ? (k===dogru?"dogru":k===sec?"yanlis":"") : ""}" data-act="szsec" data-v="${esc(k)}" ${sec?"disabled":""}><span>${esc(k)}</span>${esc(q.siklar[k])}</button>`).join("")}</div>
    ${sec ? (sec===dogru ? `<div class="szalert ok"><b>Harika, doğru! 🎉</b> Bu konuyu kaptın.</div>` : `<div class="szalert bad">Bu sefer olmadı, sorun değil. Doğru cevap <b>${esc(dogru)}</b>.</div>`) + (Array.isArray(q.cozum) && q.cozum.length ? `<div class="szex"><b>Kısa çözüm</b><ol>${q.cozum.map(x=>`<li>${szInline(x)}</li>`).join("")}</ol></div>` : "") : ""}</div>`; }
/* ---------- ZEK AI geçmişi: çözüm sonradan açılır; Takıldığım sorulara ekleme ve tekrar (11 Aralık 2026) ---------- */
const SZG = { ay:"", liste:null, yuk:false };
const ayOnce = ay => { const [y, m] = ay.split("-").map(Number); return m===1 ? `${y-1}-12` : `${y}-${String(m-1).padStart(2,"0")}`; };
function szGecmisYukle(ay){ if(A() || !S.me) return; ay = ay || aiAy(); SZG.ay = ay; SZG.yuk = true;
  getDocs(query(collection(fdb, "aiSorular"), where("sid","==",S.me), where("ay","==",ay))).then(q=>{ SZG.liste = q.docs.map(d=>({id:d.id, ...d.data()})).sort((a,b)=>a.at<b.at?1:-1); })
    .catch(()=>{ SZG.liste = []; }).finally(()=>{ SZG.yuk = false; if(S.view==="socoz") render(true); }); }
function szGecmisHTML(){ if(SZG.liste===null && !SZG.yuk) szGecmisYukle(); const L = SZG.liste || [], ay = SZG.ay || aiAy(), bu = aiAy();
  const ayAd = a => new Date(a+"-15").toLocaleDateString("tr-TR",{month:"long"});
  return `<div class="card szgl"><div class="sech"><h3>Çözdürdüğüm sorular</h3><div class="pills">${[bu, ayOnce(bu)].map(a=>`<button class="btn sm ${a===ay?"pri":""}" data-act="szgay" data-v="${a}">${ayAd(a)}</button>`).join("")}</div></div>
    ${SZG.yuk && !L.length ? `<p class="faint small">Yükleniyor…</p>` : L.length ? L.slice(0,30).map(q=>`<button class="aip-q szgq" data-act="szgac" data-v="${q.id}">${q.kucuk?`<img src="${q.kucuk}" alt="">`:`<span class="ri">${icon("note","sm")}</span>`}<div style="min-width:0;flex:1;text-align:left"><b class="small">${esc([q.ders, q.konu].filter(Boolean).join(" · ") || "Soru")}</b><div class="faint small">${ago(q.at)}${q.cevap?` · Cevap ${esc(q.cevap)}`:""}${[...S.sorular.values()].some(x=>x.zekId===q.id)?" · 📌":""}</div></div><span class="rx">${icon("chev","sm")}</span></button>`).join("") : `<p class="faint small" style="margin:0">Bu ay henüz soru çözdürmedin.</p>`}</div>`; }
/* Kayıtlı bir çözümü aç: öğrenci kendi sorusunu, koç herkesinkini (koçta salt okunur) */
async function szAc(id, don){ if(!id) return;
  try{ const sn = await getDoc(doc(fdb, "aiCozumler", id)); if(!sn.exists()){ toast("Bu sorunun çözümü kayıtlı değil (11 Aralık'tan önce çözülmüş)."); return; }
    const v = sn.data(), d = v.cozum || {}, k = SZ.kalan, tp = SZ.toplam, kay = (SZG.liste||[]).concat(AIP.sorular||[]).find(x=>x.id===id) || {};
    SZ = SZ_BOS(); SZ.kalan = k; SZ.toplam = tp; SZ.data = d; SZ.id = id; SZ.model = v.model || ""; SZ.key = v.anahtar || ""; SZ.mod = "coz"; SZ.shown = (d.adimlar||[]).length; SZ.hints = 9;
    SZ.onizleme = kay.kucuk || ""; SZ.gecmis = {sid: v.sid, at: v.at}; SZ.salt = A(); SZ.don = don || (A() ? "aipanel" : "socoz");
    (v.takip||[]).forEach(t=>{ if(t.tur==="adim" && t.adim) SZ.aciklama[t.adim-1] = t.cevap || ""; else if(t.tur==="benzer") SZ.benzer = t.benzer; else if(t.tur==="sohbet") SZ.sohbet.push({r:"me", t:t.soru||""}, {r:"ai", t:t.cevap||""}); });
    const zq = [...S.sorular.entries()].find(([,q])=>q.zekId===id);
    if(zq) getDoc(doc(fdb,"soruFoto",zq[0])).then(r=>{ if(r.exists() && SZ.id===id){ SZ.fotoUrl = r.data().data; if(S.view==="socoz") render(true); } }).catch(()=>{});
    S.view = "socoz"; closeSheet(); render(); window.scrollTo(0,0); }
  catch(e){ toast("Çözüm açılamadı"); } }
/* ZEK AI'ın çözdüğü soruyu Hata Defteri'ne ekle: fotoğraf + çözüm bağlantısı + zorluğa göre tekrar */
const TEKRAR_GUN = [7, 30];
/* Kamp hata defteri (koç, 1 ve 12 Aralık 2026): zorluğa göre tekrar günleri, ilk eklendiği günden sayılır */
const KM_TEKRAR = { zor:[1,7,14], orta:[3,14], kolay:[14] }, KO_TEKRAR = { zor:[1,14,30,60], orta:[4,24,60], kolay:[30,60] } /* koçluk (koç, 22 Aralık 2026) */, KM_ZOR_AD = { zor:"Zor", orta:"Orta", kolay:"Kolay" };
const tGun = q => (q && Array.isArray(q.tekrarGunler) && q.tekrarGunler.length) ? q.tekrarGunler : TEKRAR_GUN;
const kmTekrarAlan = (zorluk, t) => { const G = (KAMP() ? KM_TEKRAR : KO_TEKRAR)[zorluk]; return { zorluk, tekrarGunler:G, tekrarAsama:0, tekrarBas:t, tekrarTarih:addDays(t, G[0]) }; };
async function szSoruyaEkle(zorluk){ if(A() || !SZ.id || SZ.busy) return; if(!KM_TEKRAR[zorluk]) return; const d = SZ.data || {}; SZ.busy = "ekle"; render();
  try{ const id = uid(), me = S.me, t = today();
    let buyuk = null, kucuk = SZ.onizleme || null;
    if(SZ.foto){ [buyuk, kucuk] = await Promise.all([resimKucult(SZ.foto, 1280, 420000), resimKucult(SZ.foto, 260, 40000)]); }
    if(buyuk) await setDoc(doc(fdb,"soruFoto",id), {sid:me, data:buyuk});
    const q = {sid:me, ders: d.ders || "Diğer", konu: d.konu || "", not: "ZEK AI ile çözdüm, hata defterime ekledim", at: nowISO(), durum: "bekliyor", thumb: kucuk, zekId: SZ.id, ...kmTekrarAlan(zorluk, t)};
    if(!q.thumb) delete q.thumb;
    await setDoc(doc(fdb,"sorular",id), q); S.sorular.set(id, q); toast(`Hata defterine eklendi 📌 ${trDate(q.tekrarTarih)} tarihinde tekrar soracağım`); }
  catch(e){ toast("Eklenemedi: " + (e.message||e)); }
  finally{ SZ.busy = ""; render(); } }
/* Ana sayfa: bugün tekrar günü gelen sorular (sabah 09:00'da bildirim de gider) */
function bugunSorularKart(){ const L = [...S.sorular.entries()].filter(([,q])=>q.sid===S.me && tekrarGunu(q)).sort((a,b)=>String(a[1].tekrarTarih).localeCompare(String(b[1].tekrarTarih)));
  if(!L.length) return "";
  const asama = q => (q.tekrarAsama||0) >= tGun(q).length-1 ? "Son tekrar" : `${(q.tekrarAsama||0)+1}. tekrar`;
  return `<section class="bsk" aria-label="Bugün bakılacak sorular">
    <div class="bskh"><span class="bski" aria-hidden="true">🔁</span><div class="bskt"><b>Bugün bakılacak sorular</b><small>Önce kendin çöz, sonra çözüme bak</small></div><span class="bskn num">${L.length}</span></div>
    <div class="bsks">${L.map(([id,q])=>`<button class="bskq" data-act="sheet" data-v="soru" data-id="${id}">
      <span class="bskimg">${q.thumb?`<img src="${q.thumb}" alt="" loading="lazy">`:`<span class="sqph">${icon("note")}</span>`}</span>
      <span class="bskm"><b data-c="${dersKodu(q.ders||"")}">${esc(q.ders||"Soru")}</b>${q.konu?`<span>${esc(q.konu)}</span>`:""}<i>${asama(q)}</i></span></button>`).join("")}</div>
    <button class="btn pri full bskgo" data-act="sheet" data-v="soru" data-id="${L[0][0]}">Tekrara başla →</button></section>`; }
const tekrarGunu = q => q && (q.zekId || q.tekrarGunler) && q.durum!=="cozuldu" && q.tekrarTarih && q.tekrarTarih <= today();
/* Tekrar sonucu: çözebildiyse sonraki aşamaya (1 hafta → 1 ay), ikisini de geçince çözüldü; çözemediyse 1 hafta sonra yeniden */
function tekrarSonuc(id, oldu, sessiz){ const q = S.sorular.get(id); if(!q) return; const t = today(), y = {...q}, G = tGun(q), kamp = KAMP();
  if(oldu){ if((q.tekrarAsama||0) >= G.length-1){ y.durum = "cozuldu"; y.cozAt = nowISO(); y.tekrarTarih = null; y.tekrarAsama = G.length; }
    else { y.tekrarAsama = (q.tekrarAsama||0) + 1; const bas = q.tekrarBas || String(q.at||"").slice(0,10) || t, hedef = addDays(bas, G[y.tekrarAsama]), enAz = addDays(t, kamp ? 1 : 7); y.tekrarTarih = hedef > enAz ? hedef : enAz; } }
  else { y.tekrarAsama = 0; y.tekrarBas = t; y.tekrarTarih = addDays(t, G[0]); }
  S.sorular.set(id, y);
  updateDoc(doc(fdb,"sorular",id), new FieldPath("durum"), y.durum, new FieldPath("cozAt"), y.cozAt || null, new FieldPath("tekrarAsama"), y.tekrarAsama, new FieldPath("tekrarTarih"), y.tekrarTarih || null, new FieldPath("tekrarBas"), y.tekrarBas || null).catch(()=>toast("Kaydedilemedi"));
  if(sessiz) return;
  if(DF.acik && DF.tur){ DF.coz = false; DF.sec = ""; if(DF.i < DF.ids.length-1){ DF.i++; dfYukle(); } else DF.acik = false; window.scrollTo(0,0); }
  closeSheet(); render(); toast(oldu ? (y.durum==="cozuldu" ? "Harika! Bu soruyu artık biliyorsun 🎉" : `Süper 💪 ${trDate(y.tekrarTarih)} tarihinde ${y.tekrarAsama >= G.length-1 ? "son kez " : "yeniden "}soracağım`) : `Sorun değil, ${trDate(y.tekrarTarih)} tarihinde tekrar soracağım`); }
function pSoruCoz(){
  const s = !A() && st(), c = aiC(), yuk = SZ.busy==="coz";
  const head = topbar(`<h1 class="ttl">${zkGoster() ? "ZEK AI" : "Soru Çözüm"}</h1>`, "", `<button class="iconbtn" data-act="go" data-v="${A()?"ayarlar":"home"}" aria-label="Geri">${icon("back")}</button>`);
  const hakSerit = !A() && aiC().sinirsiz ? `<div class="szhak sinirsiz"><span>✨ Sınırsız Soru Çözüm</span></div>` : SZ.kalan!=null ? `<div class="szhak"><span>${KAMP() ? "Kamp soru hakkın" : "Bu ay soru hakkın"}</span><b class="num">${SZ.kalan}</b><span>/ ${SZ.toplam}</span><i style="--w:${SZ.toplam ? Math.round(SZ.kalan/SZ.toplam*100) : 0}%"></i></div>` : A() ? `<div class="szhak"><span>Koç denemesi · hak düşmez</span></div>` : "";
  const bonus = s && !aiC().sinirsiz && s.aiBonus && s.aiBonus.at && s.aiBonus.at > (s.aiBonusGoruldu||"") ? `<div class="szbonus"><span>🎉</span><p>${esc(s.aiBonus.mesaj)}</p><button class="iconbtn sm" data-act="szbonuskapat" aria-label="Kapat">${icon("x","sm")}</button></div>` : "";
  const selam = !zkGoster() ? "" : `<div class="zkselam"><img src="/zekai.webp" alt="ZEK AI" width="64" height="64"><div><b>Merhaba, ben ZEK AI!</b><p>Takıldığın sorunun fotoğrafını çek, birlikte adım adım çözelim.</p><p class="zkoran">ÖSYM sorularında doğru oranım şu an <b>%98,5</b> ama giderek artıyor.</p><p class="zkoran">Her gün yeni sorularla gelişiyorum.</p><p class="zkoran">Merak etme, her şeyi adım adım çözeceğiz. 💪</p></div></div>`;
  const form = SZ.data || yuk ? "" : `${selam}${hakSerit}<div class="card szform">
      <label class="szdrop" for="szFoto">${SZ.onizleme ? `<img src="${SZ.onizleme}" alt="Seçilen soru"><span><b>Fotoğraf hazır</b><small>Değiştirmek için dokun</small></span>` : `<span class="szdic">${icon("note")}</span><span><b>Sorunun fotoğrafını ekle</b><small>Tek soru, net ve düz olsun</small></span>`}<input type="file" accept="image/*" id="szFoto" hidden></label>
      <div class="sqbtns"><label class="btn pri sm">📷 Kamerayı aç<input type="file" accept="image/*" capture="environment" id="szKamera" hidden></label><label class="btn sm">🖼️ Galeriden seç<input type="file" accept="image/*" id="szGaleri" hidden></label></div>
      <label class="f">Ya da soruyu yaz / not ekle<textarea id="szMetin" rows="2" placeholder="İsteğe bağlı · ör. 12. soru, 18 buldum ama şıklarda yok">${esc(SZ.metin)}</textarea></label>
      <div class="f szanahtar vurgu ${SZ.keyUyar?"uyar":""}"><span class="szak">🔑 Cevap anahtarında doğru şık hangisi?</span><small>Kitabının ya da denemenin cevap anahtarına bak. Anahtarı seçersen çözüm ona göre kontrol edilir; yanlış çözüm gösterilmez.</small><div class="szkeys">${["A","B","C","D","E"].map(k=>`<button data-act="szkey" data-v="${k}" aria-pressed="${SZ.key===k}">${k}</button>`).join("")}<button class="szyok" data-act="szkey" data-v="yok" aria-pressed="${SZ.key==="yok"}">Anahtar yok</button></div>${SZ.key==="yok"?`<small style="margin:8px 0 0">Anahtarsız da çözerim ama anahtarla çözüm her zaman daha güvenilir.</small>`:""}</div>
      <div class="seg">${[["coz","Adım adım çöz"],["ipucu","Önce ipucu"]].map(([k,l])=>`<button data-act="szmod" data-v="${k}" aria-pressed="${SZ.mod===k}">${l}</button>`).join("")}</div>
      ${SZ.hata ? `<div class="err" style="display:block">${esc(SZ.hata)}</div>` : ""}
      <button class="btn pri full" data-act="szgonder" ${SZ.kalan===0 && !aiC().sinirsiz?"disabled":""}>${SZ.mod==="coz" ? "Soruyu çöz" : "İpucu ver"}</button>
      ${aiC().sinirsiz ? `<p class="faint small" style="margin:0;text-align:center">Önce kendin dene, takıldığın yerde fotoğrafını at.</p>` : `<p class="faint small" style="margin:0;text-align:center">${KAMP() ? "Her soru 1 hak. Okunamayan fotoğraf hak düşürmez." : "Kolay sorular 1 hak, zor sorular 3 hak. Okunamayan fotoğraf hak düşürmez."}</p>`}</div>`;
  const devam = !SZ.salt && SZ.data && SZ.data.okunabildi!==false && (SZ.shown >= (SZ.data.adimlar||[]).length || SZ.mod==="ipucu") ? `<div class="card szdevam">
      <b class="small">Aklına takılanı sor</b>
      <div class="szask"><textarea id="szSor" rows="1" placeholder="ör. 2. adımda neden 16,8'i çıkardık?"></textarea><button class="btn pri" data-act="szsor" ${SZ.busy?"disabled":""}>Sor</button></div></div>` : "";
  const sohbet = SZ.sohbet.map(m=>m.r==="me" ? `<div class="szmsg me">${szInline(m.t)}</div>` : (zkGoster() ? `<div class="zkrow"><img class="zkmini" src="${m.t==="…" ? "/zekai-dusunuyor.webp" : "/zekai.webp"}" alt="ZEK AI" width="32" height="32"><div class="szmsg ai">${m.t==="…" ? `<span class="szdots"><i></i><i></i><i></i></span> ZEK AI düşünüyor…` : szMd(m.t)}</div></div>` : `<div class="szmsg ai">${m.t==="…" ? `<span class="szdots"><i></i><i></i><i></i></span> Düşünüyor…` : szMd(m.t)}</div>`)).join("");
  const alt = SZ.salt ? `<div class="pills"><button class="btn" data-act="szdon">← Geri dön</button></div>` : SZ.data || yuk ? `<div class="pills" style="justify-content:space-between"><button class="btn" data-act="szyeni" ${SZ.busy?"disabled":""}>+ Yeni soru</button>${SZ.hak && !aiC().sinirsiz ? `<span class="faint small" style="align-self:center">${SZ.hak} hak kullanıldı</span>` : ""}</div>` : "";
  const gecBanner = SZ.gecmis && SZ.data ? `<div class="szgecmis">${A() ? `<b>${esc(S.students.get(SZ.gecmis.sid)?.name || "Öğrenci")}</b> · ` : "Bu soruyu "}${trDate(String(SZ.gecmis.at||"").slice(0,10))}${A() ? " tarihinde çözdürdü" : " tarihinde çözdürdün"}${SZ.don ? ` <button class="link small" data-act="szdon">← Geri dön</button>` : ""}</div>` : "";
  return `${head}<div class="page sz">${gecBanner}${SZ.data || yuk ? "" : bonus}${form}${!A() && !SZ.data && !yuk ? szGecmisHTML() : ""}${yuk ? szYukleniyor() : ""}${SZ.hata && SZ.data ? `<div class="err" style="display:block">${esc(SZ.hata)}</div>` : ""}<div class="szsol">${szCozum()}</div>${szBenzer()}${sohbet ? `<div class="szchat">${sohbet}</div>` : ""}${devam}${alt}
    ${!SZ.data && !yuk ? `<p class="faint small" style="text-align:center;margin:0">Yapay zekâ hata yapabilir. Cevap anahtarındaki şıkla karşılaştırarak kontrol eder; tutmazsa “emin değilim” der.</p>` : ""}</div>`;
}
async function szFotoSec(file){ if(!file) return; SZ.hata = ""; SZ.foto = file; try{ if(SZ.fotoUrl) URL.revokeObjectURL(SZ.fotoUrl); SZ.fotoUrl = URL.createObjectURL(file); }catch(_){ SZ.fotoUrl = ""; } try{ SZ.onizleme = await resimKucult(file, 360, 60000); }catch(e){ SZ.foto = null; SZ.hata = "Bu fotoğraf açılamadı. Başka bir fotoğraf dene."; } render(); }
async function szGonder(tekrar){
  if(SZ.busy) return; const metin = SZ.metin.trim();
  if(!tekrar && !SZ.foto && !metin){ SZ.hata = "Önce sorunun fotoğrafını ekle ya da soruyu yaz."; render(); return; }
  if(!tekrar && !SZ.key){ SZ.hata = "Önce cevap anahtarındaki doğru şıkkı seç. Anahtarın yoksa “Anahtar yok”a dokun."; SZ.keyUyar = true; render(); document.querySelector(".szanahtar")?.scrollIntoView({behavior:"smooth", block:"center"}); return; }
  SZ.hata = ""; SZ.busy = "coz"; if(!tekrar){ SZ.data = null; SZ.shown = 0; SZ.hints = 0; SZ.aciklama = {}; SZ.sohbet = []; SZ.benzer = null; SZ.benzerSec = ""; }
  const eski = tekrar && SZ.data ? szBaglam() : ""; SZ.data = null; render(); window.scrollTo(0,0); szAsamaBaslat();
  try{
    const [resim, kucuk] = SZ.foto ? await Promise.all([resimKucult(SZ.foto, 1568, 700000), resimKucult(SZ.foto, 240, 40000)]) : [null, null];
    const r = await callAi("soruCoz", { resim, kucuk, metin, anahtar: SZ.key==="yok" ? "" : SZ.key, anahtarYok: SZ.key==="yok", tekrar: eski || undefined });
    SZ.data = r.cozum; SZ.id = r.id; if(SZ.bagla) dfBagla(); SZ.model = r.model; SZ.hak = (tekrar ? SZ.hak : 0) + (r.hak||0);
    if(r.kalan!=null && !A()){ SZ.kalan = r.kalan; SZ.toplam = r.toplam; }
    SZ.shown = SZ.mod==="coz" ? 1 : 0; SZ.hints = 1; SZG.liste = null; /* geçmiş listesi bir sonraki açılışta tazelensin */
  }catch(e){ console.warn("soruCoz", e); SZ.hata = szHata(e); }
  finally{ clearInterval(szAsama); SZ.busy = ""; render(); window.scrollTo(0,0); }
}
async function szTakip(tur, gorunen, metin, adim){
  if(SZ.busy || !SZ.data) return; SZ.busy = tur; SZ.hata = "";
  if(tur==="adim") SZ.aciklama[adim] = "…"; else if(tur==="benzer"){ SZ.benzer = null; SZ.benzerSec = ""; SZ.sohbet.push({r:"ai", t:"…"}); } else { SZ.sohbet.push({r:"me", t:gorunen}, {r:"ai", t:"…"}); }
  render(); const yer = tur==="adim" ? null : document.querySelector(".szmsg:last-child"); if(yer) yer.scrollIntoView({behavior:"smooth", block:"center"});
  try{
    const r = await callAi("soruTakip", { tur, baglam: szBaglam(), metin, gorunen: gorunen || undefined, adim: adim!=null ? adim+1 : undefined, soruId: SZ.id || undefined });
    if(tur==="adim") SZ.aciklama[adim] = r.metin || "";
    else if(tur==="benzer"){ SZ.sohbet.pop(); SZ.benzer = r.benzer; }
    else SZ.sohbet[SZ.sohbet.length-1] = {r:"ai", t:(r.metin||"").trim() || "⚠️ Bu soruya cevap üretemedim. Sorunu biraz farklı yazıp tekrar dene."};
  }catch(e){ console.warn("soruTakip", e); const m = szHata(e);
    if(tur==="adim") SZ.aciklama[adim] = m; else SZ.sohbet[SZ.sohbet.length-1] = {r:"ai", t:"⚠️ "+m}; }
  finally{ SZ.busy = ""; render(); if(tur==="benzer"){ const q = document.querySelector(".szquiz"); if(q) q.scrollIntoView({behavior:"smooth", block:"start"}); } }
}
function szAct(a, b, v){
  switch(a){
    case "szfotobuyut": if(SZ.fotoUrl){ const o = document.createElement("div"); o.className = "szfotobig"; o.innerHTML = `<img src="${SZ.fotoUrl}" alt="Sorunun fotoğrafı"><button class="iconbtn" aria-label="Kapat">${icon("x")}</button>`; o.addEventListener("click", e=>{ if(e.target.tagName!=="IMG") o.remove(); }); document.body.appendChild(o); } return true;
    case "szkey": SZ.key = SZ.key===v ? "" : v; SZ.keyUyar = false; if(SZ.hata && /anahtar/i.test(SZ.hata)) SZ.hata = ""; render(); return true;
    case "szmod": SZ.mod = v; render(); return true;
    case "szgonder": szGonder(false); return true;
    case "szyanlis": szGonder(true); return true;
    case "szsonraki": SZ.shown++; render(); { const l = document.querySelectorAll(".szstep"); if(l.length) l[l.length-1].scrollIntoView({behavior:"smooth", block:"center"}); } return true;
    case "szhepsi": SZ.shown = (SZ.data.adimlar||[]).length; render(); return true;
    case "szipucu": SZ.hints = (SZ.hints||1)+1; render(); return true;
    case "szcozumac": SZ.mod = "coz"; SZ.shown = 1; render(); return true;
    case "szadim": szTakip("adim", "", "", +v); return true;
    case "szchip": if(v==="benzer") szTakip("benzer"); else if(v==="basit") szTakip("sohbet", "Baştan, daha basit anlatır mısın?", "Bu soruyu hiç bilmeyen birine anlatır gibi baştan, çok basit anlat. Günlük hayattan küçük bir benzetme kullanabilirsin."); else szTakip("sohbet", "Sınavda en hızlı yol ne?", "Bu soruyu sınavda en hızlı nasıl çözerim? Kısa yol, eleme ya da pratik bir yöntem varsa göster; en fazla 4 madde."); return true;
    case "szsor": { const t = $("#szSor"), q = t && t.value.trim(); if(q) szTakip("sohbet", q, q); return true; }
    case "szsec": SZ.benzerSec = v; render(); return true;
    case "szsoruekle": szSoruyaEkle(v); return true;
    case "szdon": { const d = SZ.don || (A() ? "aipanel" : "socoz"), k = SZ.kalan, tp = SZ.toplam; SZ = SZ_BOS(); SZ.kalan = k; SZ.toplam = tp; S.view = d; if(d==="socoz") szGecmisYukle(); render(); window.scrollTo(0,0); return true; }
    case "szgac": szAc(v, b && b.dataset.don); return true;
    case "szgay": szGecmisYukle(v); return true;
    case "szyeni": { const k = SZ.kalan, tp = SZ.toplam, m = SZ.mod; SZ = SZ_BOS(); SZ.kalan = k; SZ.toplam = tp; SZ.mod = m; render(); window.scrollTo(0,0); return true; }
    case "szbonuskapat": { const s = st(); if(s && s.aiBonus){ s.aiBonusGoruldu = s.aiBonus.at; save(); } render(); return true; }
  }
  return false;
}

/* ---------- Soru Çözüm: koç ayarları ve harcama paneli ---------- */
function aiSet(k, v){ S.settings.ai = { ...(S.settings.ai||{}), [k]: v }; saveSettings(600); }
function aiAyarHTML(){ const c = aiC();
  return `<div class="f">Durum<div class="seg">${[["kapali","Kapalı"],["pilot","Sadece seçtiklerim"],["herkes","Tüm öğrenciler"]].map(([k,l])=>`<label class="segr"><input type="radio" name="aiacik" data-aiacik="1" value="${k}" ${c.acik===k?"checked":""}><span>${l}</span></label>`).join("")}</div></div>
    ${c.acik==="pilot" ? `<div class="f">Deneme öğrencileri<div class="aipil">${sortedStudents().map(([id,x])=>`<label class="inline"><input type="checkbox" data-aipilot="${id}" ${(c.pilot||[]).includes(id)?"checked":""}>${esc(x.name)}</label>`).join("")}</div></div>` : ""}
    <label class="inline"><input type="checkbox" data-aibool="avatarHerkes" ${c.avatar==="herkes"||c.avatarHerkes?"checked":""}>ZEK AI'ı öğrencilere aç (avatar, ana sayfa kartı ve Ders ekranındaki büyük ZEK AI butonu)</label>
    <label class="inline"><input type="checkbox" data-aibool="sinirsiz" ${c.sinirsiz?"checked":""}>Öğrenciye “Sınırsız Soru Çözüm” göster (arka planda adil kullanım sınırı)</label>
    ${c.sinirsiz ? `<div class="two"><label class="f">Adil kullanım: günde en fazla soru<input type="number" min="1" step="5" data-ainum="gunlukSoru" value="${c.gunlukSoru}"></label>
      <label class="f">Adil kullanım: ayda en fazla soru<input type="number" min="1" step="50" data-ainum="aylikSoru" value="${c.aylikSoru}"></label></div>` : `<label class="f">Öğrenci başı aylık soru hakkı<input type="number" min="0" step="10" data-ainum="aylikHak" value="${c.aylikHak}"></label>`}
    <label class="f">Aylık bütçe tavanı ($)<input type="number" min="1" step="5" data-ainum="tavan" value="${c.tavan}"></label>
    <div class="two"><label class="f">Uyarı tutarı ($)<input type="number" min="1" step="5" data-ainum="uyari" value="${c.uyari}"></label>
      <label class="f">Günlük “anlamadım / benzer soru” sınırı<input type="number" min="0" step="1" data-ainum="takipGunluk" value="${c.takipGunluk}"></label></div>
    ${c.sinirsiz ? "" : `<label class="inline"><input type="checkbox" data-aibool="bonusAcik" ${c.bonusAcik?"checked":""}>Bütçe artarsa her pazartesi çalışkan öğrencilere bonus soru hakkı dağıt</label>
    <label class="f">Bonus için en az haftalık program uyumu (%)<input type="number" min="0" max="100" step="5" data-ainum="bonusUyum" value="${c.bonusUyum}"></label>`}
    <p class="faint small" style="margin:0">${c.sinirsiz ? "Öğrenci kalan hak görmez; günlük ya da aylık sınıra gelince nazik bir mesaj görür. Harcama panelinden bir öğrenciye “+10” ile ek soru açabilirsin." : "Kolay sorular 1 hak (hızlı model), zor ya da cevap anahtarıyla uyuşmayan sorular 3 hak (güçlü model)."} Bütçe tavana gelince sistem kendiliğinden durur. Kurulum için Anthropic API anahtarının GitHub'a eklenmiş olması gerekir.</p>
    <div class="pills"><button class="btn sm pri" data-act="go" data-v="aipanel">${icon("chart","xs")} Kullanım ve harcama</button><button class="btn sm" data-act="go" data-v="socoz">${icon("search","xs")} Kendin dene</button></div>`; }
const AIP = { ay:"", kul:[], sorular:[], yuk:false, hata:"", filtre:"" };
/* 11 Aralık 2026: ilk anlık görüntü uygulama hafızasından (eski kopya) gelebilir; eskiden onu alıp dinlemeyi kesiyordu, panel günlerce eski veriyi gösteriyordu.
   Artık hafızadaki hemen gösterilir, sunucudan güncel veri gelene kadar dinlenir, sonra dinleme kapanır. */
function aipYukle(){ const ay = aiAy(); AIP.ay = ay; AIP.yuk = true; AIP.hata = ""; let n = 0; const bitti = () => { if(++n===2) AIP.yuk = false; if(S.view==="aipanel") render(true); };
  const dinle = (q0, isle) => { let ilk = true, u = null; const kapat = () => { try{ u && u(); }catch(e){} };
    u = onSnapshot(q0, {includeMetadataChanges:true}, q => { isle(q); if(!q.metadata.fromCache){ kapat(); if(ilk){ ilk = false; bitti(); } else if(S.view==="aipanel") render(true); } else if(ilk){ ilk = false; bitti(); } }, e => { if(q0 === undefined) return; AIP.hata = AIP.hata || "Veriler okunamadı."; if(ilk){ ilk = false; bitti(); } kapat(); });
    setTimeout(kapat, 60000); };
  dinle(query(collection(fdb, "aiKullanim"), where("ay","==",ay)), q => { AIP.kul = q.docs.map(d=>({id:d.id, ...d.data()})); });
  dinle(query(collection(fdb, "aiSorular"), where("ay","==",ay)), q => { AIP.sorular = q.docs.map(d=>({id:d.id, ...d.data()})).sort((a,b)=>a.at<b.at?1:-1); }); }
function cAiPanel(){
  if(AIP.ay !== aiAy() && !AIP.yuk) aipYukle();
  const c = aiC(), g = AIP.kul.find(k=>k.id.endsWith("_genel")) || {}, harc = g.dolar || 0, t = today(), gun = +t.slice(8,10), gs = new Date(+t.slice(0,4), +t.slice(5,7), 0).getDate();
  const tahmin = harc / Math.max(1, gun) * gs, zorOran = g.soru ? Math.round((g.zor||0)/g.soru*100) : 0;
  const days = [...Array(gs)].map((_,i)=>`${t.slice(0,8)}${String(i+1).padStart(2,"0")}`), gv = days.map(d=>(g.gun||{})[d]||0), mx = Math.max(0.01,...gv);
  const ogr = sortedStudents().map(([id,x])=>{ const k = AIP.kul.find(z=>z.id===`${AIP.ay}_${id}`) || {}; const top = c.sinirsiz ? c.aylikSoru+(k.ekHak||0) : c.aylikHak+(k.bonus||0)+(k.ekHak||0); return {id, x, k, top}; })
    .filter(o=>aiAcik(o.id) || o.k.soru).sort((a,b)=>(b.k.kullanilan||0)-(a.k.kullanilan||0));
  const back = `<button class="iconbtn" data-act="go" data-v="ayarlar" aria-label="Geri">${icon("back")}</button>`;
  return `${topbar(`<h1 class="ttl">AI harcama</h1>`, `<button class="iconbtn" data-act="aipyenile" aria-label="Yenile">${icon("trend")}</button>`, back)}
  <div class="page wide">
    ${AIP.hata ? `<div class="err" style="display:block">${esc(AIP.hata)}</div>` : ""}
    <div class="kpis">${tile(harc >= c.uyari ? "t-r" : "t-g","chart",`${harc.toFixed(2)} $`,`Bu ay harcanan · tavan ${c.tavan} $`)}${tile(tahmin > c.tavan ? "t-r" : "t-a","trend",`${tahmin.toFixed(2)} $`,"Bu hızla ay sonu tahmini")}${tile("t-w","search",String(g.soru||0),`Çözülen soru · %${zorOran} güçlü model`)}${tile("t-g","flame",String((g.bonusGecmis||[]).reduce((a,b)=>a+(b.hak||0),0)),"Dağıtılan bonus hak")}</div>
    <div class="card"><div class="sech"><h3>Günlük harcama</h3><span class="faint small">${shortDate(days[0])} – ${shortDate(days[gs-1])}</span></div><div class="aip-bar" style="margin-top:10px">${gv.map((v,i)=>`<i style="height:${v/mx*100}%;${days[i]===t?"opacity:1;background:var(--ac2)":""}" title="${shortDate(days[i])}: ${v.toFixed(3)} $"></i>`).join("")}</div></div>
    <div class="card"><div class="sech"><h3>Öğrenciler</h3><span class="faint small">${c.acik==="kapali" ? "Soru Çözüm kapalı" : c.acik==="pilot" ? "Sadece seçilen öğrenciler" : "Tüm öğrenciler"}</span></div>
      ${ogr.length ? `<div style="overflow-x:auto"><table class="aip-tbl"><thead><tr><th>Öğrenci</th><th class="num">Hak</th><th class="num">Soru</th><th class="num">Güçlü</th><th class="num">$</th><th></th></tr></thead><tbody>${ogr.map(o=>`<tr><td>${esc(o.x.name)}${o.k.bonus?` <span class="pill ac">+${o.k.bonus} bonus</span>`:""}</td><td class="num">${c.sinirsiz ? (o.k.soru||0) : (o.k.kullanilan||0)}/${o.top}</td><td class="num">${o.k.soru||0}</td><td class="num">${o.k.zor||0}</td><td class="num">${(o.k.dolar||0).toFixed(2)}</td><td><button class="btn sm" data-act="aiekhak" data-id="${o.id}">+10 hak</button></td></tr>`).join("")}</tbody></table></div>` : `<div class="empty">${AIP.yuk ? "Yükleniyor…" : "Henüz kullanan yok. Ayarlar'dan Soru Çözüm'ü açabilirsin."}</div>`}</div>
    ${(()=>{ const SL = AIP.sorular.filter(q=>!AIP.filtre || q.sid===AIP.filtre), kim = [...new Set(AIP.sorular.map(q=>q.sid))].filter(id=>S.students.has(id)).sort((a,b)=>S.students.get(a).name.localeCompare(S.students.get(b).name,"tr"));
    return `<div class="card"><div class="sech"><h3>Son sorular</h3><span class="faint small">${SL.length} soru · çözümü görmek için dokun</span></div>
      <select class="aipfiltre" data-aipfiltre="1" aria-label="Öğrenciye göre süz"><option value="">Tüm öğrenciler</option>${kim.map(id=>`<option value="${id}" ${AIP.filtre===id?"selected":""}>${esc(S.students.get(id).name)} (${AIP.sorular.filter(q=>q.sid===id).length})</option>`).join("")}</select>
      ${SL.length ? SL.slice(0,60).map(q=>`<button class="aip-q szgq" data-act="szgac" data-v="${q.id}" data-don="aipanel">${q.kucuk?`<img src="${q.kucuk}" alt="">`:`<span class="ri">${icon("note","sm")}</span>`}<div style="min-width:0;flex:1;text-align:left"><b class="small">${esc(S.students.get(q.sid)?.name || "Koç denemesi")}</b> <span class="faint small">· ${ago(q.at)}</span><div class="small muted">${esc([q.ders, q.konu].filter(Boolean).join(" · ") || "—")}</div></div><span class="pill ${q.model==="zor"?"":"ac"}">${q.model==="zor"?"Güçlü":"Hızlı"}</span>${q.anahtar==="uyumsuz"||q.emin===false?`<span class="pill" style="background:var(--warns);color:var(--warn)">emin değil</span>`:""}</button>`).join("") : `<div class="empty">Bu ay henüz soru yok.</div>`}</div>`; })()}
  </div>`; }
async function aiEkHak(sid){ const id = `${aiAy()}_${sid}`, k = AIP.kul.find(z=>z.id===id) || {}, ek = (k.ekHak||0) + 10;
  try{ await setDoc(doc(fdb, "aiKullanim", id), { sid, ay: aiAy(), ekHak: ek }, { merge: true }); const i = AIP.kul.findIndex(z=>z.id===id); if(i>=0) AIP.kul[i] = {...AIP.kul[i], ekHak: ek}; else AIP.kul.push({id, sid, ay:aiAy(), ekHak: ek}); toast(`${S.students.get(sid)?.name || "Öğrenci"} · +10 soru hakkı verildi`); render(); }
  catch(e){ toast("Hak eklenemedi"); } }

/* ---------- Mesajlaşma (koç ↔ öğrenci, birebir) ---------- */
const DEF_HAZIR = ["Programını güncelledim, bakar mısın? 📋","Görüşmemiz yarın, saatini unutma ⏰","Harika gidiyorsun, aynen devam! 💪","Deneme sonucunu buraya at, birlikte analiz edelim 📊","Bugün çalışma süreni girmeyi unutma ⏱️"];
const MSG = { sid:"", liste:[], un:null, taslak:{}, foto:null, fotoOn:"", gonderiyor:false, ilk:true, buyuk:"" };
const msgOkunmadi = sid => { const c = S.sohbet && S.sohbet.get(sid); return c ? (A() ? c.okunmadiKoc||0 : c.okunmadiOgr||0) : 0; };
const msgToplamOkunmadi = () => A() ? [...(S.sohbet||new Map()).values()].reduce((a,c)=>a+(c.okunmadiKoc||0),0) : msgOkunmadi(S.me);
function msgIzle(){ S.sohbet = new Map();
  const ok = snap => { (snap.docs||[]).forEach(d=>S.sohbet.set(d.id, d.data())); };
  if(A()) unsubs.push(onSnapshot(collection(fdb,"sohbetler"), q=>{ S.sohbet = new Map(); ok(q); msgOkuIsaretle(); render(true); }, e=>console.warn("sohbetler", e)));
  else unsubs.push(onSnapshot(doc(fdb,"sohbetler",S.me), d=>{ S.sohbet = new Map(d.exists() ? [[S.me, d.data()]] : []); msgOkuIsaretle(); render(true); }, e=>console.warn("sohbet", e))); }
function msgAc(sid){
  if(MSG.sid===sid && MSG.un) return; if(MSG.un){ try{ MSG.un(); }catch(e){} }
  MSG.sid = sid; MSG.liste = []; MSG.ilk = true; MSG.foto = null; MSG.fotoOn = "";
  MSG.un = onSnapshot(collection(fdb,"sohbetler",sid,"mesajlar"), q=>{
    const eskiN = MSG.liste.length; MSG.liste = q.docs.map(d=>({id:d.id, ...d.data()})).sort((a,b)=>a.at<b.at?-1:1);
    const ta = $("#msgYaz"), odak = ta && document.activeElement===ta, pos = ta ? ta.selectionStart : 0;
    if(S.view==="mesaj" || S.view==="sohbet"){ render(); if(odak){ const t = $("#msgYaz"); if(t){ t.focus(); try{ t.setSelectionRange(pos,pos); }catch(e){} } }
      if(MSG.ilk || MSG.liste.length > eskiN) msgAsagi(MSG.ilk ? "auto" : "smooth"); MSG.ilk = false; }
    msgOkuIsaretle(); }, e=>console.warn("mesajlar", e)); }
function msgKapat(){ if(MSG.un){ try{ MSG.un(); }catch(e){} } MSG.un = null; MSG.sid = ""; }
function msgAsagi(beh){ requestAnimationFrame(()=>window.scrollTo({top:document.documentElement.scrollHeight, behavior:beh||"smooth"})); }
function msgOkuIsaretle(){ const sid = MSG.sid; if(!sid || !(S.view==="mesaj"||S.view==="sohbet") || document.visibilityState!=="visible") return;
  const c = S.sohbet && S.sohbet.get(sid), alan = A() ? "okunmadiKoc" : "okunmadiOgr", gor = A() ? "kocGordu" : "ogrGordu";
  const son = MSG.liste.length ? MSG.liste[MSG.liste.length-1].at : ""; if(c && !c[alan] && (c[gor]||"") >= son) return;
  const yeni = {sid, [alan]:0, [gor]:nowISO()}; S.sohbet.set(sid, {...(c||{}), ...yeni}); setDoc(doc(fdb,"sohbetler",sid), yeni, {merge:true}).catch(()=>{}); }
async function msgGonder(sid, metin, foto, duyuru, ses){
  metin = String(metin||"").trim(); if(!metin && !foto && !ses) return false;
  const at = nowISO(), kim = A() ? "koc" : "ogr", id = uid(), c = (S.sohbet && S.sohbet.get(sid)) || {};
  const m = {kim, metin, at, ...(foto?{foto}:{}), ...(ses?{ses:ses.url, sesSn:ses.sn}:{}), ...(duyuru?{duyuru:true}:{})};
  await setDoc(doc(fdb,"sohbetler",sid,"mesajlar",id), m);
  const ust = {sid, son:{metin: metin || (ses ? "🎤 Sesli mesaj" : "📷 Fotoğraf"), at, kim}, ...(kim==="koc" ? {okunmadiOgr:(c.okunmadiOgr||0)+1, kocGordu:at} : {okunmadiKoc:(c.okunmadiKoc||0)+1, ogrGordu:at})};
  S.sohbet.set(sid, {...c, ...ust}); /* okunmadı sayacı sunucuda artırılır: eski kopyadan sayı yanlış yazılmasın */
  const sv = {...ust}; if("okunmadiOgr" in sv) sv.okunmadiOgr = increment(1); if("okunmadiKoc" in sv) sv.okunmadiKoc = increment(1);
  await setDoc(doc(fdb,"sohbetler",sid), sv, {merge:true}); return true; }
function msgGun(d){ const t = takvimGunu(); return d===t ? "Bugün" : d===addDays(t,-1) ? "Dün" : `${GUN[dIdx(d)]}, ${trDate(d)}`; }
const msgSaat = at => new Date(at).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"});
const msgLink = s => esc(s).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
function msgBaloncuklar(sid){ const c = (S.sohbet && S.sohbet.get(sid)) || {}, ben = A() ? "koc" : "ogr", karsiGordu = A() ? c.ogrGordu||"" : c.kocGordu||"";
  if(!MSG.liste.length) return `<div class="msgbos">${A() ? `<span>${icon("chat")}</span>` : `<img class="msgbosav" src="/zekeriya.jpg" alt="Zekeriya Hoca">`}<b>${A() ? "Henüz mesaj yok" : "Zekeriya Hoca'ya buradan yazabilirsin"}</b><small>${A() ? "İlk mesajı sen gönder." : "Sorunu, deneme sonucunu ya da aklına takılanı yaz. Fotoğraf ve sesli mesaj da gönderebilirsin; mesajını doğrudan Zekeriya Hoca okur."}</small></div>`;
  let h = "", sonGun = "";
  MSG.liste.forEach((m,i)=>{ const g = iso(new Date(m.at)); if(g!==sonGun){ h += `<div class="msggun"><span>${msgGun(g)}</span></div>`; sonGun = g; }
    const benim = m.kim===ben, sonraki = MSG.liste[i+1], grupSonu = !sonraki || sonraki.kim!==m.kim || iso(new Date(sonraki.at))!==g;
    const kocO = !A() && !benim;
    h += `${kocO ? `<div class="msgo">${grupSonu ? `<img class="msgkocav" src="/zekeriya.jpg" alt="">` : `<span class="msgkocav"></span>`}` : ""}<div class="msg ${benim?"ben":"o"} ${grupSonu?"son":""}">${m.duyuru?`<span class="msgduy">📢 Duyuru</span>`:""}${m.foto?`<img src="${m.foto}" alt="Fotoğraf" data-act="msgfoto" data-id="${m.id}" class="${MSG.buyuk===m.id?"buyuk":""}">`:""}${m.ses?msgSesHTML(m):""}${m.metin?`<p>${msgLink(m.metin)}</p>`:""}<span class="msgt">${msgSaat(m.at)}${benim?` <b class="${karsiGordu>=m.at?"okundu":""}">${karsiGordu>=m.at?"✓✓":"✓"}</b>`:""}</span></div>${kocO?"</div>":""}`; });
  return h; }
function msgYazmaCubugu(sid){ const hazir = A() ? (S.settings.mesaj && S.settings.mesaj.hazir) || DEF_HAZIR : [];
  return `<div class="msgbar">${hazir.length ? `<div class="msghazir">${hazir.map((t,i)=>`<button class="chip" data-act="msghazir" data-v="${i}">${esc(t)}</button>`).join("")}</div>` : ""}
    ${MSG.fotoOn ? `<div class="msgfotoon"><img src="${MSG.fotoOn}" alt=""><span>Fotoğraf eklendi</span><button class="iconbtn sm" data-act="msgfotosil" aria-label="Fotoğrafı kaldır">${icon("x","sm")}</button></div>` : ""}
    ${MSG.kayit ? `<div class="msgsatir msgkayit"><button class="iconbtn" data-act="msgsesiptal" aria-label="Kaydı iptal et">${icon("trash","sm")}</button><span class="kayitnokta"></span><b class="num" id="kayitSure">${clock(MSG.kayit.sn||0)}</b><span class="faint small" style="flex:1">Kaydediliyor… (en fazla 2 dk)</span><button class="msggon" data-act="msgsesgonder" aria-label="Sesli mesajı gönder"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12 2-12 2z"/></svg></button></div>` :
    `<div class="msgsatir"><label class="iconbtn msgek" aria-label="Fotoğraf ekle"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg><input type="file" accept="image/*" id="msgFoto" hidden></label>
      <textarea id="msgYaz" rows="1" placeholder="Mesaj yaz…" aria-label="Mesaj">${esc(MSG.taslak[sid]||"")}</textarea>
      <button class="iconbtn msgmik" data-act="msgseskaydet" aria-label="Sesli mesaj kaydet" ${MSG.gonderiyor?"disabled":""}>${MIK_SVG}</button>
      <button class="msggon" data-act="msggonder" aria-label="Gönder" ${MSG.gonderiyor?"disabled":""}><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12 2-12 2z"/></svg></button></div>`}</div>`; }
const MIK_SVG = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>`;
function msgSesHTML(m){ return `<div class="msgses"><span class="msgsesic">${MIK_SVG}</span><audio controls preload="metadata" src="${m.ses}"></audio>${m.sesSn?`<small class="num">${clock(m.sesSn)}</small>`:""}</div>`; }
/* Sesli mesaj: MediaRecorder (Android Chrome: webm/opus, iPhone: mp4/aac), en fazla 2 dk, düşük bit hızı */
const SES_MAX = 120;
async function sesBasla(){
  if(!navigator.mediaDevices || !window.MediaRecorder){ toast("Bu cihazda ses kaydı desteklenmiyor"); return; }
  let akis; try{ akis = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true}}); }catch(e){ toast("Mikrofon izni verilmedi"); return; }
  const tip = ["audio/webm;codecs=opus","audio/mp4","audio/webm","audio/ogg;codecs=opus"].find(t=>MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || "";
  const rec = new MediaRecorder(akis, {...(tip?{mimeType:tip}:{}), audioBitsPerSecond:24000}), parca = [];
  rec.ondataavailable = e=>{ if(e.data && e.data.size) parca.push(e.data); };
  MSG.kayit = {rec, akis, parca, bas:Date.now(), sn:0, tip:rec.mimeType||tip||"audio/webm"};
  MSG.kayit.zam = setInterval(()=>{ if(!MSG.kayit) return; MSG.kayit.sn = Math.floor((Date.now()-MSG.kayit.bas)/1000); const el = $("#kayitSure"); if(el) el.textContent = clock(MSG.kayit.sn); if(MSG.kayit.sn >= SES_MAX) sesBitir(true); }, 250);
  rec.start(1000); render(); }
function sesBitir(gonder){ const k = MSG.kayit; if(!k) return; MSG.kayit = null; clearInterval(k.zam);
  k.rec.onstop = async ()=>{ k.akis.getTracks().forEach(t=>t.stop()); render();
    if(!gonder) return; const sn = Math.max(1, Math.round((Date.now()-k.bas)/1000)); if(sn < 1) return;
    const blob = new Blob(k.parca, {type:k.tip}); if(blob.size > 650000){ toast("Kayıt çok uzun, daha kısa bir mesaj kaydet"); return; }
    const url = await new Promise((ok,no)=>{ const r = new FileReader(); r.onload = ()=>ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
    const sid = A() ? S.msgSid : S.me; MSG.gonderiyor = true; render();
    try{ await msgGonder(sid, "", null, false, {url, sn}); sesCal && sesCal("tik"); }catch(e){ toast("Sesli mesaj gönderilemedi"); }
    MSG.gonderiyor = false; render(); msgAsagi(); };
  try{ k.rec.stop(); }catch(e){ k.akis.getTracks().forEach(t=>t.stop()); render(); } }
function sMesaj(){ msgAc(S.me);
  const head = topbar(`<div class="msgkim"><img class="msgav foto" src="/zekeriya.jpg" alt=""><div><b>Zekeriya Hoca</b><small>Koçun · genelde gün içinde cevaplar</small></div></div>`, "", `<button class="iconbtn" data-act="msgcik" aria-label="Geri">${icon("back")}</button>`);
  return `${head}<div class="page msgpage">${msgBaloncuklar(S.me)}</div>${msgYazmaCubugu(S.me)}`; }
function cSohbet(){ const sid = S.msgSid, x = S.students.get(sid); if(!x){ S.view = "mesajlar"; return cMesajlar(); } msgAc(sid);
  const head = topbar(`<button class="msgkim" data-act="msgprofil"><span class="msgav">${esc(initials(x.name))}</span><div><b>${esc(x.name)}</b><small>${(d=>d.k==="hic"?"hiç girmedi":"son giriş "+d.yazi.toLocaleLowerCase("tr"))(girisDurum(x))}</small></div></button>`, "", `<button class="iconbtn" data-act="msgcik" aria-label="Geri">${icon("back")}</button>`);
  return `${head}<div class="page msgpage">${msgBaloncuklar(sid)}</div>${msgYazmaCubugu(sid)}`; }
function cMesajlar(){ msgKapat(); const q = (S.msgAra||"").toLocaleLowerCase("tr");
  const L = sortedStudents().map(([id,x])=>({id, x, c:(S.sohbet && S.sohbet.get(id)) || {}})).filter(o=>!q || o.x.name.toLocaleLowerCase("tr").includes(q))
    .sort((a,b)=>((b.c.okunmadiKoc||0)>0)-((a.c.okunmadiKoc||0)>0) || ((b.c.son&&b.c.son.at)||"").localeCompare((a.c.son&&a.c.son.at)||"") || a.x.name.localeCompare(b.x.name,"tr"));
  const satir = o => { const n = o.c.okunmadiKoc||0, s = o.c.son;
    return `<button class="msgrow" data-act="msgsohbet" data-id="${o.id}"><span class="msgav">${esc(initials(o.x.name))}</span><div class="msgrm"><div class="msgr1"><b>${esc(o.x.name)}</b>${s?`<span class="${n?"yeni":""}">${iso(new Date(s.at))===takvimGunu()?msgSaat(s.at):shortDate(iso(new Date(s.at)))}</span>`:""}</div><div class="msgr2"><span>${s ? (s.kim==="koc"?"Sen: ":"")+esc(s.metin) : `<i class="faint">Henüz mesaj yok</i>`}</span>${n?`<em>${n}</em>`:""}</div></div></button>`; };
  return `${topbar(`<h1 class="ttl">Mesajlar</h1>`, `<button class="btn sm pri" data-act="sheet" data-v="duyuru">📢 Duyuru</button>`, `<button class="iconbtn" data-act="go" data-v="daha" aria-label="Geri">${icon("back")}</button>`)}
  <div class="page wide"><label class="search">${icon("search","sm")}<input type="search" id="msgAra" placeholder="Öğrenci ara" value="${esc(S.msgAra||"")}"></label>
    <div class="card" style="padding:4px 0">${L.length ? L.map(satir).join("") : `<div class="empty">Öğrenci bulunamadı.</div>`}</div></div>`; }
function msgDuyuruSheet(){ const L = sortedStudents();
  return sheet(`<h3>📢 Duyuru gönder</h3><p class="muted small" style="margin:-6px 0 0">Mesaj seçtiğin her öğrencinin sohbetine ayrı ayrı düşer. Öğrenciler birbirini görmez.</p>
    <label class="f">Mesaj<textarea name="metin" id="duy-metin" rows="4" placeholder="ör. Cumartesi 10:00'da TYT denemesi var, herkes kronometreyle çözsün 💪"></textarea></label>
    <label class="inline"><input type="checkbox" id="duy-hepsi" checked>Tüm öğrenciler (${L.length})</label>
    <div class="aipil" id="duy-liste" hidden>${L.map(([id,x])=>`<label class="inline"><input type="checkbox" name="kim" value="${id}">${esc(x.name)}</label>`).join("")}</div>
    <div class="err" id="serr"></div><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri" id="duy-gonder">Gönder</button></div>`,
  async (fd)=>{ const metin = String(fd.get("metin")||"").trim(); if(!metin) return sheetErr("Duyuru metnini yaz.");
    const kimler = $("#duy-hepsi").checked ? L.map(([id])=>id) : fd.getAll("kim"); if(!kimler.length) return sheetErr("En az bir öğrenci seç.");
    const bt = $("#duy-gonder"); bt.disabled = true; bt.textContent = "Gönderiliyor…";
    try{ for(const sid of kimler) await msgGonder(sid, metin, null, true); closeSheet(); toast(`Duyuru ${kimler.length} öğrenciye gönderildi`); render(); }
    catch(e){ bt.disabled = false; bt.textContent = "Gönder"; sheetErr("Gönderilemedi. Bağlantını kontrol et."); } }); }
async function msgGonderBas(){ if(MSG.gonderiyor) return; const sid = A() ? S.msgSid : S.me, ta = $("#msgYaz"), metin = ta ? ta.value : "";
  if(!metin.trim() && !MSG.foto) return; MSG.gonderiyor = true;
  try{ const foto = MSG.foto ? await resimKucult(MSG.foto, 1280, 380000) : null; await msgGonder(sid, metin, foto); MSG.taslak[sid] = ""; MSG.foto = null; MSG.fotoOn = ""; if(ta) ta.value = ""; }
  catch(e){ console.warn(e); toast("Mesaj gönderilemedi. Bağlantını kontrol et."); }
  finally{ MSG.gonderiyor = false; render(); const t = $("#msgYaz"); if(t) t.focus(); msgAsagi(); } }
function msgAct(a, b, v){
  switch(a){
    case "msggonder": msgGonderBas(); return true;
    case "msghazir": { const h = (S.settings.mesaj && S.settings.mesaj.hazir) || DEF_HAZIR, ta = $("#msgYaz"); if(ta){ ta.value = (ta.value ? ta.value.trimEnd()+" " : "") + h[+v]; MSG.taslak[S.msgSid] = ta.value; ta.focus(); } return true; }
    case "msgsohbet": S.msgSid = b.dataset.id; S.view = "sohbet"; render(); msgAsagi("auto"); return true;
    case "msgcik": msgKapat(); S.view = A() ? (S.msgDon || "mesajlar") : "home"; S.msgDon = ""; render(); window.scrollTo(0,0); return true;
    case "msgprofil": msgKapat(); S.cur = S.msgSid; S.view = "detay"; S.dtab = "ozet"; render(); window.scrollTo(0,0); return true;
    case "msgfotosil": MSG.foto = null; MSG.fotoOn = ""; render(); return true;
    case "msgseskaydet": sesBasla(); return true;
    case "msgsesgonder": sesBitir(true); return true;
    case "msgsesiptal": sesBitir(false); toast("Kayıt silindi"); return true;
    case "msgfoto": MSG.buyuk = MSG.buyuk===b.dataset.id ? "" : b.dataset.id; render(); return true;
    case "msgogr": S.msgSid = b.dataset.id; S.msgDon = "detay"; S.view = "sohbet"; render(); msgAsagi("auto"); return true;
  }
  return false; }
const msgBtn = () => { const n = msgToplamOkunmadi();
  return A() ? `<button class="iconbtn msgvurgu" data-act="go" data-v="mesajlar" aria-label="Mesajlar">${icon("chat")}${n?`<span class="dot">${n}</span>`:""}</button>`
    : `<button class="msgpill ${n?"yeni":""}" data-act="go" data-v="mesaj" aria-label="Zekeriya Hoca'ya mesaj${n?` · ${n} yeni`:""}"><img src="/zekeriya.jpg" alt=""><i class="msgpillic">${icon("chat")}</i><span>Hocama yaz</span>${n?`<span class="dot">${n}</span>`:""}</button>`; };

/* ---------- Ayarlar (koç) ---------- */
const clone = x => JSON.parse(JSON.stringify(x));
function cSettings(){
  if(YEDEK===undefined) yedekBilgi().then(()=>{ if(S.view==="ayarlar") keepSettingsOpen(); });
  if(FOTO===undefined) fotoYukle().then(()=>{ if(S.view==="ayarlar") keepSettingsOpen(); });
  const c = cfg(), cur = CURX(), ex = S.setEx || "TYT", sample = {name:"Ayşe Yılmaz"};
  const ta = (id, key, list, rows, ph) => `<textarea id="${id}" data-setlist="${key}" rows="${rows}" placeholder="${ph||""}">${esc(list.join("\n"))}</textarea>`;
  const sec = (title, desc, body, reset, open) => `<details class="card setsec" data-key="set-${esc(String(title).replace(/\s+/g,"-"))}" ${open?"open":""}><summary><span><b>${title}</b><span class="muted small">${desc}</span></span>${icon("chev","sm")}</summary><div class="setbody">${body}${reset?`<div class="pills"><button class="btn sm" data-act="sreset" data-v="${reset}">Varsayılana dön</button></div>`:""}</div></details>`;
  const morningPrev = c.sabah.filter(Boolean).length ? fillName(c.sabah.filter(Boolean)[dayNo(today()) % c.sabah.filter(Boolean).length], sample) : "—";
  return `${topbar(`<h1 class="ttl">Ayarlar</h1>`, "", `<button class="iconbtn" data-act="go" data-v="daha" aria-label="Geri">${icon("back")}</button>`)}
  <div class="page wide" id="settingsPage">
    <p class="muted small" style="margin:0">Burada yaptığın değişiklikler otomatik kaydedilir ve tüm öğrencilerin uygulamasına anında yansır.</p>
    ${sec("Genel","Kurum adı, YKS tarihi, görünüm",`
      <div class="two"><label class="f">Kurum adı<input type="text" id="st-kurum" data-set="kurum" value="${esc(c.kurum)}"></label>
      <label class="f">YKS tarihi<input type="date" id="st-exam" data-set="examDate" value="${esc(S.settings.examDate)}"></label></div>
      <label class="inline"><input type="checkbox" id="st-tah" data-setb="tahmini" ${S.settings.tahmini?"checked":""}>Tarih henüz kesin değil (tahmini yazsın)</label>
      <div class="pills"><button class="btn sm" data-act="sheet" data-v="tema">${icon("palette","xs")} Açık / koyu mod ve tema rengi</button></div>`, "", true)}
    ${sec("Sabah motivasyon mesajları",`${c.sabah.filter(Boolean).length} mesaj · ${c.sabahAcik?c.sabahSaat+"’den itibaren":"kapalı"}`,`
      <div class="two"><label class="inline"><input type="checkbox" id="st-sa" data-setb="sabahAcik" ${c.sabahAcik?"checked":""}>Sabah mesajı gönder</label>
      <label class="f">Gönderim saati<input type="time" id="st-sas" data-set="sabahSaat" value="${esc(c.sabahSaat)}"></label></div>
      <div class="f">Mesajlar <span class="faint" style="font-weight:500">· her satır bir mesaj, {Ad} yazan yere öğrencinin adı gelir; sırayla döner</span>${ta("st-sabah","sabah",c.sabah,10)}</div>
      <div class="prev"><span class="faint small">Örnek: bugün Ayşe’ye giden mesaj</span><div>${esc(morningPrev)}</div></div>`, "sabah,sabahSaat,sabahAcik")}
    ${sec("Akşam hatırlatmaları",`${c.aksamAcik?c.aksamSaat+"’den itibaren, sadece eksiği olana":"kapalı"}`,`
      <div class="two"><label class="inline"><input type="checkbox" id="st-aa" data-setb="aksamAcik" ${c.aksamAcik?"checked":""}>Akşam hatırlatması gönder</label>
      <label class="f">Gönderim saati<input type="time" id="st-aas" data-set="aksamSaat" value="${esc(c.aksamSaat)}"></label></div>
      <div class="f">Sadece çalışma süresi girilmemişse${ta("st-ak1","aksam.sure",c.aksam.sure,3)}</div>
      <div class="f">Sadece görevler işaretlenmemişse${ta("st-ak2","aksam.gorev",c.aksam.gorev,3)}</div>
      <div class="f">İkisi de eksikse${ta("st-ak3","aksam.ikisi",c.aksam.ikisi,6)}</div>
      <p class="faint small" style="margin:0">İkisini de tamamlayan öğrenciye akşam mesajı gitmez.</p>`, "aksam,aksamSaat,aksamAcik")}
    ${(()=>{ const oz = paketOzet(), topN = oz.reduce((a,r)=>a+r.n,0), topTL = oz.reduce((a,r)=>a+r.tl,0), keys = new Set(c.paketler.map(p=>p.k));
      const atanmamis = [...S.students.values()].filter(x=>!keys.has(x.paket)).length;
      return sec("Koçluk paketleri", `${c.paketler.length} paket · ${topN} öğrenci · aylık ${fmtTL(topTL)||"0 ₺"}`, `
      <div class="pkgrid">${oz.map((r,i)=>`<div class="pkrow">
        <div class="pkhead"><input type="text" id="pk-n-${i}" data-pk="${i}|n" value="${esc(r.p.n)}" aria-label="Paket adı"><button class="mini" data-act="pkdel" data-i="${i}" aria-label="Paketi sil">${icon("trash","xs")}</button></div>
        <div class="two"><label class="f">Tür<select id="pk-t-${i}" data-pk="${i}|tur"><option value="seans" ${r.p.tur!=="whatsapp"?"selected":""}>Birebir seans</option><option value="whatsapp" ${r.p.tur==="whatsapp"?"selected":""}>WhatsApp · rapor</option></select></label>
        <label class="f">Aylık ücret (₺)<input type="number" min="0" step="50" id="pk-f-${i}" data-pk="${i}|fiyat" value="${r.p.fiyat??""}" placeholder="değişken"></label></div>
        <div class="pkstat"><b class="num">${r.n}</b> öğrenci · aylık <b class="num">${fmtTL(r.tl)||"0 ₺"}</b></div></div>`).join("")}</div>
      <div class="pktop">Toplam: <b class="num">${topN}</b> öğrenci · aylık <b class="num">${fmtTL(topTL)||"0 ₺"}</b></div>
      <p class="faint small" style="margin:0">Aylık toplam, öğrencilerin ödeme planındaki tutarlardan hesaplanır; planı olmayan öğrenci için paketin ücreti alınır. WhatsApp türündeki paketlerde ilk görüşmeden sonra her hafta görüşme yerine haftalık rapor günü olur.</p>
      <div class="pills"><button class="btn sm" data-act="pkadd">${icon("plus","xs")} Paket ekle</button>${atanmamis?`<button class="btn sm pri" data-act="pkata">${atanmamis} öğrenciyi ödeme tutarına göre pakete ata</button>`:""}</div>
      <div class="small" id="pk-out" style="font-weight:600">${esc(S.pkMsg||"")}</div>`, "paketler"); })()}
    ${sec("Ödeme hatırlatması",`${c.odemeAcik?"Ödeme günü ve 5 gün sonra "+c.odemeSaat:"kapalı"}`,`
      <div class="two"><label class="inline"><input type="checkbox" id="st-oa" data-setb="odemeAcik" ${c.odemeAcik?"checked":""}>Öğrenciye ödeme hatırlatması gönder</label>
      <label class="f">Gönderim saati<input type="time" id="st-os" data-set="odemeSaat" value="${esc(c.odemeSaat)}"></label></div>
      <label class="f">Mesaj<textarea id="st-om" data-set="odemeMesaj" rows="4">${esc(c.odemeMesaj)}</textarea></label>
      <p class="faint small" style="margin:0">Ödeme gününde ve 5 gün sonra bir kez daha gider. Ödemesi “ödendi” işaretlenen öğrenciye gitmez. Taslak ödeme verileri için hiç gönderilmez.</p>`, "odemeMesaj,odemeSaat,odemeAcik")}
    ${sec("Ortalama süreler","Süre yazmayan satırların günlük toplama katılması",`
      <p class="muted small" style="margin:0">Satırda bu kelimelerin hepsi geçiyorsa süre otomatik hesaplanır. Kısaltma yazabilirsin: “mat” hem Mat hem Matematik’i tutar. Daha çok kelimeli kural önce uygulanır, “x2” süreyi ikiyle çarpar.</p>
      <div class="sgrid"><span class="gh">Satırda geçen kelimeler</span><span class="gh">Süre (dk)</span><span></span>
      ${c.sureler.map((r,i)=>`<input type="text" id="sr-k-${i}" data-sure="${i}" data-sf="k" value="${esc(r.k)}" placeholder="ör. geo branş"><input type="number" min="0" step="5" id="sr-d-${i}" data-sure="${i}" data-sf="dk" value="${r.dk??""}"><button class="mini" data-act="sdel" data-i="${i}" aria-label="Kuralı sil">${icon("trash","xs")}</button>`).join("")}</div>
      <div class="pills"><button class="btn sm" data-act="sadd">${icon("plus","xs")} Kural ekle</button></div>
      <label class="f">Dene: bir satır yaz<input type="text" id="sr-test" data-act="stest" placeholder="ör. AYT Fen Branş x2"></label><div class="small" id="sr-out" style="font-weight:700"></div>`, "sureler")}
    ${sec("Hızlı ekle listesi",`${c.quick.length} satır`,`<div class="f">Program yazarken “+ Hızlı ekle” menüsünde çıkan satırlar <span class="faint" style="font-weight:500">· her satır bir seçenek</span>${ta("st-quick","quick",c.quick,8)}</div>`, "quick")}
    ${sec("Haftalık hedef dersleri",`${c.hedefDers.length} ders`,`<div class="f">“Bitirilecek konu / Takip edilen kitaplar” tablosundaki dersler <span class="faint" style="font-weight:500">· her satır bir ders</span>${ta("st-hd","hedefDers",c.hedefDers,6)}</div>`, "hedefDers")}
    ${sec("Yeni çalışma ekranı", (m=>m==="kapali"?"Kapalı":m==="pilot"?`Sadece seçtiklerim · ${(S.settings.calismaPilot||[]).length} öğrenci`:"Herkese açık")(S.settings.calismaMod||"herkes"), `<p class="muted small" style="margin:0">Saat kadranı, en uzun odak, elle çalışma ekleme, masa modu, ders dağılımı ve sınıfta mola süresi. Kronometre oturumları her durumda arka planda kaydedilir.</p>
      <div class="seg">${[["herkes","Herkese açık"],["pilot","Sadece seçtiklerim"],["kapali","Kapalı"]].map(([k,l])=>`<label class="segr"><input type="radio" name="kmod" data-kmod="1" value="${k}" ${(S.settings.calismaMod||"herkes")===k?"checked":""}><span>${l}</span></label>`).join("")}</div>
      ${(S.settings.calismaMod||"herkes")!=="pilot" ? "" : `<div class="aipil">${sortedStudents().map(([id,x])=>`<label class="inline"><input type="checkbox" data-kpilot="${id}" ${(S.settings.calismaPilot||[]).includes(id)?"checked":""}>${esc(x.name)}</label>`).join("")}</div>`}`)}
    ${sec("Kronometre altyapısı (yeni)", (m=>m==="herkes"?"Herkese açık":m==="pilot"?`Sadece seçtiklerim · ${(S.settings.kronoPilot||[]).length} öğrenci`:"Kapalı (eski düzen)")(S.settings.kronoMod||"kapali"), `<p class="muted small" style="margin:0">Yeni düzende her çalışma oturumu ayrı kaydedilir: telefon, bilgisayar ve tablet aynı sayacı görür, hangi cihazdan durdurulursa her yerde durur, süre iki kez sayılmaz ve geç gelen kayıt kaybolmaz. Bir sorun görürsen “Kapalı”ya al: her şey eski düzene döner, kayıtlı süreler değişmez.</p>
      <div class="seg">${[["kapali","Kapalı"],["pilot","Sadece seçtiklerim"],["herkes","Herkese açık"]].map(([k,l])=>`<label class="segr"><input type="radio" name="kronomod" data-kronomod="1" value="${k}" ${(S.settings.kronoMod||"kapali")===k?"checked":""}><span>${l}</span></label>`).join("")}</div>
      ${(S.settings.kronoMod||"kapali")!=="pilot" ? "" : `<div class="aipil">${sortedStudents().map(([id,x])=>`<label class="inline"><input type="checkbox" data-kronopilot="${id}" ${(S.settings.kronoPilot||[]).includes(id)?"checked":""}>${esc(x.name)}</label>`).join("")}</div>`}`)}
    ${sec("Soru Çözüm (yapay zekâ)", (c=>c.acik==="kapali" ? "Kapalı" : c.acik==="pilot" ? `Deneme · ${(c.pilot||[]).length} öğrenci` : `Açık · ${c.sinirsiz ? `sınırsız (adil kullanım ${c.gunlukSoru}/gün)` : `aylık ${c.aylikHak} hak`} · tavan ${c.tavan} $`)(aiC()), aiAyarHTML())}
    ${sec("Bildirimler (koç)", `Bu cihaz: ${typeof Notification==="undefined" ? "desteklemiyor" : Notification.permission==="granted" ? "açık" : Notification.permission==="denied" ? "kapalı" : "izin verilmedi"}`, `
      <p class="muted small" style="margin:0">Yeni kayıt ve başvuru bildirimleri, bildirim izni verdiğin cihazlara gelir. Gelmiyorsa önce bu cihazda bildirimleri yenile, sonra test gönder.</p>
      <div class="pills"><button class="btn sm" data-act="pushyenile">${icon("bell","xs")} Bu cihazda bildirimleri aç / yenile</button><button class="btn sm pri" data-act="bildirimtest">Test bildirimi gönder</button></div>
      <div id="bt-out" class="small"></div>`, "")}
    ${sec("Deneme takvimi", `${takvim().filter(x=>(x.bit||x.bas)>=today()).length} yaklaşan deneme`, `
      <p class="muted small" style="margin:0">Öğrencilerin ana sayfasında önümüzdeki 45 günün denemeleri görünür; yazılı tarihleri her öğrencinin yazılı haftasından otomatik eklenir. Yeni açıklanan denemeyi buraya eklemen yeterli.</p>
      <div class="tkgrid"><span class="gh">Başlangıç</span><span class="gh">Bitiş</span><span class="gh">Yayın</span><span class="gh">Deneme</span><span></span>
      ${takvim().map((x,i)=>`<input type="date" data-tk="${i}|bas" value="${esc(x.bas)}" aria-label="Başlangıç"><input type="date" data-tk="${i}|bit" value="${esc(x.bit||"")}" aria-label="Bitiş"><input type="text" data-tk="${i}|yayin" value="${esc(x.yayin||"")}" aria-label="Yayın"><input type="text" data-tk="${i}|ad" value="${esc(x.ad||"")}" aria-label="Deneme adı"><button class="mini" data-act="tkdel" data-i="${i}" aria-label="Sil">${icon("trash","xs")}</button>`).join("")}</div>
      <div class="pills"><button class="btn sm" data-act="tkadd">${icon("plus","xs")} Deneme ekle</button></div>`, "takvim")}
    ${sec("Kitaplar ve hocalar", `YKS ve Maarif ayrı · ${Object.keys(c.kaynak).filter(k=>k!=="_brans" && !k.startsWith("M:")).length} ders`, `
      <p class="muted small" style="margin:0">Haftalık hedeflerde kitap ve hoca seçerken çıkan listeler. Her satır bir seçenek; “# Başlık” yazan satır grup başlığı olur (ör. # Sıfırdan başlayan).</p>
      ${[...Object.keys(c.kaynak).filter(k=>k!=="_brans" && !k.startsWith("M:")), "_brans", ...Object.keys(c.kaynak).filter(k=>k.startsWith("M:"))].map(d=>`<details class="subj"><summary><span><span class="sn">${d==="_brans"?"Branş denemeleri (YKS, her derste çıkar)":d.startsWith("M:")?"Maarif (9–11. sınıf) · "+esc(d.slice(2)):esc(d)}</span><span class="sg">${(c.kaynak[d]?.kitap||[]).filter(x=>!/^#/.test(x)).length} kitap${d==="_brans"?"":` · ${(c.kaynak[d]?.hoca||[]).length} hoca`}</span></span><span></span><span class="pct">${icon("chev","xs")}</span></summary>
        <div class="two" style="padding:8px 0"><div class="f">Kitaplar${ta("ky-"+d+"-k","kaynak."+d+".kitap",c.kaynak[d]?.kitap||[],7)}</div>${d==="_brans"?"":`<div class="f">Hocalar${ta("ky-"+d+"-h","kaynak."+d+".hoca",c.kaynak[d]?.hoca||[],7)}</div>`}</div></details>`).join("")}`, "kaynak")}
    ${sec("Konu listeleri",`TYT ${cur.TYT.length} ders · AYT ${cur.AYT.length} ders`,`
      <p class="muted small" style="margin:0">Konu eklemek ve sıralamak güvenlidir. Bir konunun <b>adını değiştirirsen</b> o konuya daha önce girilmiş tekrar, soru bankası ve yanlış bilgileri görünmez olur.</p>
      <div class="seg"><button data-act="setex" data-v="TYT" aria-pressed="${ex==="TYT"}">TYT</button><button data-act="setex" data-v="AYT" aria-pressed="${ex==="AYT"}">AYT</button></div>
      ${cur[ex].map((sub,i)=>`<details class="subj"><summary><span><span class="sn">${esc(sub.n)}</span><span class="sg">${sub.t.length} konu</span></span><span></span><span class="pct">${icon("chev","xs")}</span></summary>
        <div class="trow">
          <div class="two"><label class="f">Ders adı<input type="text" id="cu-n-${ex}-${i}" data-cur="${ex}|${i}|n" value="${esc(sub.n)}"></label><label class="f">Etiket<input type="text" id="cu-g-${ex}-${i}" data-cur="${ex}|${i}|g" value="${esc(sub.g||"")}"></label></div>
          ${ex==="AYT"?`<div class="f">Hangi alanlarda görünsün<div class="chs">${ALANLAR.filter(a=>a!=="DGS").map(a=>`<label><input type="checkbox" id="cu-a-${i}-${a}" data-cura="${i}|${a}" ${(sub.a||[]).includes(a)?"checked":""}><span>${a}</span></label>`).join("")}</div></div>`:""}
          <div class="f">Konular <span class="faint" style="font-weight:500">· her satır bir konu</span><textarea id="cu-t-${ex}-${i}" data-curt="${ex}|${i}" rows="${Math.min(14,sub.t.length+1)}">${esc(sub.t.join("\n"))}</textarea></div>
          <div class="pills"><button class="btn sm danger" data-act="cdel" data-v="${ex}|${i}">${icon("trash","xs")} Bu dersi sil</button></div></div></details>`).join("")}
      <div class="pills"><button class="btn sm" data-act="cadd" data-v="${ex}">${icon("plus","xs")} ${ex} dersi ekle</button></div>`, "cur")}
    ${sec("Yedekleme","Verilerinin kopyası",`<p class="muted small" style="margin:0">Her pazar gecesi tüm veriler (öğrenciler, programlar, ödemeler, görüşmeler, başvurular) otomatik olarak yedeklenir ve son 12 hafta saklanır. ${YEDEK?`Son otomatik yedek: <b style="color:var(--fg)">${trDate(YEDEK.son)}</b> · ${YEDEK.ogrenci} öğrenci.`:YEDEK===null?"<b>Henüz otomatik yedek alınmadı.</b>":""}</p>
      <div class="pills"><button class="btn sm pri" data-act="yedekindir">${icon("copy","xs")} Yedeği şimdi indir</button></div>
      <p class="faint small" style="margin:0">İndirilen dosyayı bilgisayarında ya da Drive'ında sakla. Bir şey ters giderse bu dosyadan geri yükleriz.</p>`)}
    ${sec("Görüşme hatırlatması","Öğrenciye 1 saat önce bildirim",`<label class="inline"><input type="checkbox" id="st-gh" data-setb="gorusmeHatirlat" ${cfg().gorusmeHatirlat?"checked":""}>Görüşmeden 1 saat önce öğrenciye “Görüşmen 1 saat sonra” bildirimi gönder</label>
      <p class="faint small" style="margin:0">Görüşmeler sayfasındaki planlı görüşmeler için, bildirimi açık öğrencilere gider. İptal edilen ya da yapıldı işaretlenen görüşmeye gitmez.</p>`)}
    ${sec("Öğrenci mesajları (WhatsApp)","Öğrenci sayfasındaki hazır mesajlar",`<div class="f">Her satır bir mesaj <span class="faint" style="font-weight:500">· {Ad}: öğrencinin adı, {Saat} ve {Gün}: sonraki görüşmesi</span>${ta("st-wm","wmesaj",wmesajlar(),6)}</div>`, "wmesaj")}
    ${(m=>sec("Başvuru mesajları","WhatsApp'ta gönderilecek hazır mesajlar ve fotoğraf",`
      <div class="f">Onay mesajıyla gönderilecek fotoğraf<div class="pills" style="align-items:center"><span id="fotoDurum" class="small muted">${FOTO?"Fotoğraf yüklü ✓":FOTO===null?"Henüz fotoğraf yok":"Kontrol ediliyor…"}</span><label class="btn sm">${icon("plus","xs")} Fotoğraf seç<input type="file" accept="image/*" id="fotoSec" hidden></label></div>${FOTO?`<img src="${FOTO}" alt="" style="max-width:180px;border-radius:12px;margin-top:6px">`:""}</div>
      <label class="f">Onay mesajı <span class="faint" style="font-weight:500">· {Ad} yerine öğrencinin adı gelir</span><textarea data-setb2="onay" rows="10">${esc(m.onay)}</textarea></label>
      <label class="f">Kontenjan mesajı<textarea data-setb2="kontenjan" rows="3">${esc(m.kontenjan)}</textarea></label>
      <div class="two"><label class="f">IBAN<input type="text" data-setb2="iban" value="${esc(m.iban)}"></label><label class="f">Alıcı adı<input type="text" data-setb2="alici" value="${esc(m.alici)}"></label></div>
      <label class="f">Ödeme notu<textarea data-setb2="odemeNot" rows="3">${esc(m.odemeNot)}</textarea></label>
      <p class="faint small" style="margin:0">WhatsApp'ta *yıldız arası* kalın görünür.</p>`, "bmesaj"))(bmesaj())}
    ${sec("Google Form bağlantısı", formDurumYazi(), `<p class="muted small" style="margin:0">Başvuru formun her doldurulduğunda Bildirimler'e yeşil bir “Yeni başvuru” düşer ve telefonuna bildirim gelir. Formdaki kod günde iki kez “çalışıyorum” sinyali yollar; 36 saat sinyal gelmezse sana uyarı gider.</p>
      ${formDurumKart()}
      <div id="formKodOut">${FORMKOD?formKodHTML():`<div class="pills"><button class="btn sm pri" data-act="formkod">Bağlantı kodunu hazırla</button></div>`}</div>`)}
    ${sec("Öğrencileri temizle","Örnek / eski öğrenci kayıtlarını toplu sil",`<p class="muted small" style="margin:0">Seçtiğin öğrencilerin tüm verisi ve giriş hesabı kalıcı olarak silinir (kullanıcı adları yeniden kullanılabilir). Başvurular etkilenmez. Silmeden önce Yedekleme'den yedek indirmen önerilir.</p>
      <div class="tmzl">${sortedStudents().map(([id,x])=>`<label class="inline"><input type="checkbox" class="tmz" value="${id}">${esc(x.name)} <span class="faint small">${x.kullanici?"@"+esc(x.kullanici):""}</span></label>`).join("") || `<span class="faint small">Öğrenci yok.</span>`}</div>
      <div class="pills"><button class="btn sm" data-act="tmzhepsi">Hepsini seç</button><button class="btn sm danger" data-act="tmzsil">Seçilenleri sil</button></div>
      <div class="small" id="tmz-out" style="white-space:pre-wrap;font-weight:600"></div>`, "")}
    ${sec("Veri içe aktar","Drive’dan dönüştürülmüş öğrenci dosyası (.json)",`
      <p class="muted small" style="margin:0">Claude’un hazırladığı içe aktarma dosyasını seç. Her öğrenci için hesap açılır (ilk şifre dosyada yazan, genelde 123456) ve tüm verisi aktarılır. Kullanıcı adı zaten varsa o öğrenci atlanır.</p>
      <label class="f">Dosya<input type="file" id="imp-file" accept=".json,application/json"></label>
      <label class="inline"><input type="checkbox" id="imp-guncelle">Öğrenci zaten varsa dosyadakiyle güncelle</label>
      <p class="faint small" style="margin:-4px 0 0">İşaretlersen var olan öğrencinin programı (bu hafta), hedefleri, kitap ve hocaları, konuları, denemeleri, ödeme planı ve görüşme günü dosyadakiyle değiştirilir. Kullanıcı adı, şifre ve uygulamada girdiği çalışma süreleri korunur.</p>
      <div class="pills"><button class="btn sm pri" data-act="import">Aktarmayı başlat</button></div>
      <div class="small" id="imp-out" style="white-space:pre-wrap;font-weight:600">${esc(S.impLog||"")}</div>`, "")}
    ${sec("Koç şifresi","Koç girişinde kullandığın şifre",`
      <div class="three"><label class="f">Mevcut şifre<input type="password" id="pw-0" autocomplete="current-password"></label><label class="f">Yeni şifre<input type="password" id="pw-1" autocomplete="new-password"></label><label class="f">Yeni şifre tekrar<input type="password" id="pw-2" autocomplete="new-password"></label></div>
      <div class="err" id="pwerr"></div><div class="pills"><button class="btn sm pri" data-act="pwd">Şifreyi değiştir</button></div>`, "")}
  </div>`;
}
function setPath(path, val){ const ks = path.split("."); let o = S.settings; for(let i=0;i<ks.length-1;i++){ o[ks[i]] = o[ks[i]] ? o[ks[i]] : clone(cfg()[ks[i]]); o = o[ks[i]]; } o[ks[ks.length-1]] = val; }
function onSetting(t, isChange){
  if(t.dataset.ainum!=null){ const v = Math.max(0, Number(t.value)||0); aiSet(t.dataset.ainum, v); return true; }
  if(t.dataset.aibool!=null && isChange){ aiSet(t.dataset.aibool, t.checked); if(t.dataset.aibool==="sinirsiz") keepSettingsOpen(); return true; }
  if(t.dataset.aiacik!=null && isChange){ aiSet("acik", t.value); keepSettingsOpen(); return true; }
  if(t.dataset.kronomod && isChange){ S.settings.kronoMod = t.value; saveSettings(300); keepSettingsOpen(); return true; }
  if(t.dataset.kronopilot!=null && isChange){ const L = new Set(S.settings.kronoPilot||[]); if(t.checked) L.add(t.dataset.kronopilot); else L.delete(t.dataset.kronopilot); S.settings.kronoPilot = [...L]; saveSettings(300); return true; }
  if(t.dataset.kmod && isChange){ S.settings.calismaMod = t.value; saveSettings(300); keepSettingsOpen(); return true; }
  if(t.dataset.kpilot!=null && isChange){ const L = new Set(S.settings.calismaPilot||[]); if(t.checked) L.add(t.dataset.kpilot); else L.delete(t.dataset.kpilot); S.settings.calismaPilot = [...L]; saveSettings(300); return true; }
  if(t.dataset.aipilot!=null && isChange){ const L = new Set(aiC().pilot||[]); if(t.checked) L.add(t.dataset.aipilot); else L.delete(t.dataset.aipilot); aiSet("pilot", [...L]); return true; }
  if(t.dataset.setb2!=null){ S.settings.bmesaj = {...(S.settings.bmesaj||{}), [t.dataset.setb2]: t.value}; saveSettings(700); return true; }
  if(t.id==="fotoSec"){ if(isChange && t.files && t.files[0]){ const st = $("#fotoDurum"); if(st) st.textContent = "Yükleniyor…"; fotoKaydet(t.files[0]).then(()=>{ keepSettingsOpen(); toast("Fotoğraf kaydedildi"); }).catch(e=>{ if(st) st.textContent = "Yüklenemedi: "+(e.message||e); }); } return true; }
  if(t.dataset.set!=null){ S.settings[t.dataset.set] = t.value; saveSettings(600); if(t.dataset.set==="kurum"||t.dataset.set==="examDate") renderSideOnly(); return true; }
  if(t.dataset.setb!=null && isChange){ S.settings[t.dataset.setb] = t.checked; saveSettings(); return true; }
  if(t.dataset.setlist!=null){ setPath(t.dataset.setlist, t.value.split("\n").map(x=>x.trim()).filter(Boolean)); saveSettings(800); return true; }
  if(t.dataset.tk!=null){ if(!S.settings.takvim) S.settings.takvim = clone(takvim()); const [i,f] = t.dataset.tk.split("|"), r = S.settings.takvim[+i]; if(r){ r[f] = t.value; saveSettings(700); } return true; }
  if(t.dataset.pk!=null){ if(!S.settings.paketler) S.settings.paketler = clone(cfg().paketler); const [i,f] = t.dataset.pk.split("|"), r = S.settings.paketler[+i];
    if(r){ r[f] = f==="fiyat" ? num(t.value) : t.value; saveSettings(700); if(isChange && f!=="n") keepSettingsOpen(); } return true; }
  if(t.dataset.sure!=null){ if(!S.settings.sureler) S.settings.sureler = clone(cfg().sureler); const r = S.settings.sureler[+t.dataset.sure]; if(r){ r[t.dataset.sf] = t.dataset.sf==="dk" ? num(t.value) : t.value; saveSettings(700); } return true; }
  if(t.dataset.act==="stest"){ const h = parseHours(t.value), r = ruleFor(t.value); $("#sr-out").textContent = t.value ? (h ? `${fmtMin(h*60)}${r && !/(saat|sa|dk|dakika)\b/i.test(t.value) ? ` · “${r.k}” kuralı` : " · satırdaki süre"}` : "Bu satır için kural yok; süre hesaba katılmaz.") : ""; return true; }
  const ensureCur = () => { if(!S.settings.cur) S.settings.cur = clone(CUR); return S.settings.cur; };
  if(t.dataset.cur!=null){ const [ex,i,f] = t.dataset.cur.split("|"); ensureCur()[ex][+i][f] = t.value; saveSettings(800); return true; }
  if(t.dataset.curt!=null){ const [ex,i] = t.dataset.curt.split("|"); ensureCur()[ex][+i].t = [...new Set(t.value.split("\n").map(x=>x.trim()).filter(Boolean))]; saveSettings(800); return true; }
  if(t.dataset.cura!=null && isChange){ const [i,a] = t.dataset.cura.split("|"); const sub = ensureCur().AYT[+i]; sub.a = sub.a||[]; sub.a = t.checked ? [...new Set([...sub.a,a])] : sub.a.filter(x=>x!==a); saveSettings(); return true; }
  return false;
}
function renderSideOnly(){}
async function runImport(b){
  const f = $("#imp-file")?.files?.[0], log = t => { S.impLog += t + "\n"; const o = $("#imp-out"); if(o) o.textContent = S.impLog; };
  S.impLog = "";
  if(!f) return log("Önce dosyayı seç.");
  let data; try{ data = JSON.parse(await f.text()); }catch(e){ return log("Dosya okunamadı: geçerli bir içe aktarma dosyası değil."); }
  const list = data.ogrenciler || []; if(!list.length) return log("Dosyada öğrenci yok.");
  const guncelle = !!$("#imp-guncelle")?.checked;
  b.disabled = true; let ok = 0, skip = 0, gun = 0;
  for(const o of list){
    const u = normU(o.kullanici), name = o.kayit?.name || u;
    if(!/^[a-z0-9._-]{3,20}$/.test(u)){ log(`✗ ${name}: kullanıcı adı geçersiz (${o.kullanici})`); skip++; continue; }
    const var_ = [...S.students.entries()].find(([,x])=>x.kullanici===u);
    if(var_ && guncelle){ /* zaten var + "güncelle" seçili: dosyadakiyle değiştir, hesap bilgileri ve uygulamada girilenler korunur */
      const [vid, vx] = var_, k = o.kayit || {}, rec = JSON.parse(JSON.stringify(vx));
      ["name","alan","sinif","okul","baslangic","paket","tel","kitaplar","hocalar","sbAd"].forEach(f=>{ if(k[f]!==undefined) rec[f] = k[f]; });
      if(k.hedef && (k.hedef.tyt!=null || k.hedef.ayt!=null || k.hedef.tarih)) rec.hedef = k.hedef;
      rec.weeks = {...(vx.weeks||{}), ...(k.weeks||{})}; rec.plan = {...(vx.plan||{}), ...(k.plan||{})};
      const T = {}; /* konular: dosyadakiler esas; uygulamada işaretlenenler kaybolmasın diye en yükseği alınır */
      Object.entries(k.topics||{}).forEach(([key,v])=>{ T[key] = {...v}; });
      Object.entries(vx.topics||{}).forEach(([key,v])=>{ if(!T[key]) return; const t = T[key]; if(v.r>(t.r||0)) t.r = v.r; if(v.s1) t.s1 = true; if(v.s2) t.s2 = true; if(v.n && !t.n) t.n = v.n; });
      rec.topics = T;
      const dk = e => [e.tur, e.tarih, String(e.yayin||"").toLocaleLowerCase("tr")].join("|"), dosya = new Set((k.denemeler||[]).map(dk));
      rec.denemeler = [...(k.denemeler||[]), ...(vx.denemeler||[]).filter(e=>!dosya.has(dk(e)) && !String(e.id||"").startsWith(u))];
      rec.gunluk = {...(k.gunluk||{}), ...(vx.gunluk||{})};
      const eski = S.cnotes.get(vid) || {}, cn = {...eski};
      if(o.koc?.odeme) cn.odeme = o.koc.odeme;
      if(o.koc?.duzen) cn.duzen = {...o.koc.duzen, ...(eski.duzen?.saat ? {saat:eski.duzen.saat} : {})};
      if(o.kocNotu) cn.not = o.kocNotu;
      try{ S.students.set(vid, rec); await writeDoc("students", vid, rec); S.cnotes.set(vid, cn); await writeDoc("coachNotes", vid, cn); log(`↻ ${name}: @${u} güncellendi`); gun++; }
      catch(e){ log(`✗ ${name}: ${e.message||e}`); skip++; }
      continue; }
    if(var_){ /* zaten var: ilerlemesine dokunma; sadece eksik koç bilgilerini (ödeme planı, görüşme günü) ve telefonu tamamla */
      const [vid, vx] = var_, eski = S.cnotes.get(vid) || {}, cn = {...eski}, eklenen = [];
      if(o.koc?.odeme && !eski.odeme?.bas){ cn.odeme = o.koc.odeme; eklenen.push("ödeme planı"); }
      if(o.koc?.duzen && (eski.duzen?.gun==null || eski.duzen?.gun==="")){ cn.duzen = {...o.koc.duzen, ...(eski.duzen?.saat?{saat:eski.duzen.saat}:{})}; eklenen.push("görüşme günü"); }
      if(o.kocNotu && !eski.not){ cn.not = o.kocNotu; }
      try{
        if(eklenen.length || cn.not !== eski.not){ S.cnotes.set(vid, cn); await writeDoc("coachNotes", vid, cn); }
        if(o.kayit?.paket && !cfg().paketler.some(p=>p.k===vx.paket)){ vx.paket = o.kayit.paket; await writeDoc("students", vid, vx); eklenen.push("paket"); }
        if(o.kayit?.tel && vx.tel !== o.kayit.tel){ vx.tel = o.kayit.tel; await writeDoc("students", vid, vx); eklenen.push("telefon"); }
        log(eklenen.length ? `↻ ${name}: @${u} zaten vardı; ${eklenen.join(", ")} eklendi` : `– ${name}: @${u} zaten var, değişiklik yok`); skip++;
      }catch(e){ log(`✗ ${name}: ${e.message||e}`); skip++; }
      continue; }
    try{
      const id = await createStudentAccount(u, o.sifre || "123456");
      const rec = {...o.kayit, kullanici:u, ilkSifre:true}; delete rec.not; delete rec.ornek; delete rec.aktarim;
      S.students.set(id, rec); await writeDoc("students", id, rec);
      const cn = {...(o.koc||{}), ...(o.kocNotu ? {not:o.kocNotu} : {})}; /* koc: ödeme planı, haftalık görüşme günü vb. (sadece koç görür) */
      if(Object.keys(cn).length){ S.cnotes.set(id, cn); await writeDoc("coachNotes", id, cn); }
      log(`✓ ${name} → @${u}`); ok++;
    }catch(e){ log(`✗ ${name}: ${authMsg(e)}`); skip++; }
  }
  log(`\nBitti: ${ok} öğrenci aktarıldı${gun?`, ${gun} öğrenci güncellendi`:""}${skip?`, ${skip} zaten vardı (güncellemek için kutuyu işaretle)`:""}.`); b.disabled = false; keepSettingsOpen();
}
async function topluSil(b){ const ids = [...document.querySelectorAll(".tmz:checked")].map(x=>x.value), out = $("#tmz-out"), log = t => { if(out) out.textContent += t + "\n"; };
  if(!ids.length){ toast("Önce öğrenci seç"); return; }
  if(!b.dataset.armed){ b.dataset.armed = "1"; b.textContent = `${ids.length} öğrenci silinsin mi? Tekrar dokun`; setTimeout(()=>{ if(b.isConnected){ delete b.dataset.armed; b.textContent = "Seçilenleri sil"; } }, 4000); return; }
  b.disabled = true; if(out) out.textContent = "";
  for(const id of ids){ const n = S.students.get(id)?.name || id;
    try{ await callFn("ogrenciSil", {uid:id}); S.students.delete(id); S.cnotes.delete(id); log(`✓ ${n} silindi`); }
    catch(e){ log(`✗ ${n}: ${e.message||e}`); } }
  log("Bitti."); b.disabled = false; toast(`${ids.length} öğrenci için silme tamamlandı`); setTimeout(keepSettingsOpen, 1500); }
function onSettingClick(a, b){
  const v = b.dataset.v;
  if(a==="tmzhepsi"){ document.querySelectorAll(".tmz").forEach(x=>x.checked = true); return true; }
  if(a==="tmzsil"){ topluSil(b); return true; }
  if(a==="pushyenile"){ (async()=>{ try{ localStorage.removeItem("zk-push"); }catch(_){} await enablePush(); keepSettingsOpen(); })(); return true; }
  if(a==="bildirimtest"){ const o = $("#bt-out"); if(o) o.innerHTML = `<p class="muted">Gönderiliyor…</p>`; b.disabled = true;
    callFn("bildirimTest", {}).then(r=>{ b.disabled = false; const o2 = $("#bt-out"); if(!o2) return;
      const cihaz = ua => /iphone|ipad/i.test(ua) ? "iPhone" : /android/i.test(ua) ? "Android" : /mac/i.test(ua) ? "Mac" : /windows/i.test(ua) ? "Windows" : "Cihaz";
      const tr = h => ({"messaging/registration-token-not-registered":"cihaz kaydı geçersiz (silindi)","messaging/invalid-registration-token":"geçersiz cihaz kaydı","messaging/third-party-auth-error":"Apple/Google reddetti","messaging/internal-error":"geçici hata"}[h]||h);
      o2.innerHTML = `<div class="card" style="box-shadow:none;border:1px solid var(--line);padding:10px 12px;margin-top:6px">
        <b>${r.cihazlar.length ? `${r.gonderildi}/${r.cihazlar.length} cihaza gönderildi` : "Kayıtlı cihaz yok"}</b>${r.hatalar.length?` · <span style="color:var(--bad)">${esc([...new Set(r.hatalar.map(tr))].join(", "))}</span>`:""}
        <div class="muted" style="margin-top:4px">${r.cihazlar.map(c=>`${cihaz(c.ua)} · son yenileme ${c.at?shortDate(c.at.slice(0,10)):"-"}${c.silindi?" · <b style=\"color:var(--bad)\">silindi</b>":""}`).join("<br>") || "Bu cihazda “Bildirimleri aç / yenile”ye bas."}</div>
        ${r.gecmis.length?`<div style="margin-top:8px"><b>Son bildirim denemeleri</b><div class="muted">${r.gecmis.map(g=>`${new Date(g.at).toLocaleString("tr-TR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})} · ${esc(g.tur)} · ${g.gonderildi}/${g.cihaz} cihaz${g.hatalar&&g.hatalar.length?` · ${esc([...new Set(g.hatalar.map(tr))].join(", "))}`:""}`).join("<br>")}</div></div>`:""}</div>`;
      toast(r.gonderildi ? "Test gönderildi; telefonuna gelmeli" : "Gönderilecek cihaz yok");
      if(r.gonderildi && r.mid){ o2.insertAdjacentHTML("beforeend", `<div class="fdurum" id="bt-ulas" style="margin-top:6px">Cihazlardan “ulaştı” onayı bekleniyor…</div>`); const t0 = Date.now(), bekle = r.cihazlar.map(c=>cihaz(c.ua));
        const yokla = async () => { let al = []; try{ const d = await getDoc(doc(fdb,"koc","bildirim")); al = ((d.exists() && d.data().alindi) || []).filter(x=>x.mid===r.mid).map(x=>x.cihaz); }catch(_){}
          const u = $("#bt-ulas"); if(!u) return; const kalan = [...bekle]; al.forEach(c=>{ const i = kalan.indexOf(c); if(i>=0) kalan.splice(i,1); });
          const bitti = !kalan.length || Date.now()-t0 > 25000;
          u.className = "fdurum " + (bitti ? (kalan.length ? "kotu" : "iyi") : "");
          u.innerHTML = (al.length ? `Ulaştı: ${al.map(c=>`<b>${c}</b> ✓`).join(", ")}` : "") + (kalan.length ? `${al.length?"<br>":""}${bitti ? "Ulaşmadı" : "Bekleniyor"}: ${kalan.map(c=>`<b>${c}</b>`).join(", ")}${bitti ? " · bu cihazda tarayıcı/uygulama bildirim ayarını ya da pil tasarrufunu kontrol et" : "…"}` : "");
          if(!bitti) setTimeout(yokla, 2500); };
        setTimeout(yokla, 2500); } })
    .catch(e=>{ b.disabled = false; const o2 = $("#bt-out"); if(o2) o2.innerHTML = `<p class="err">Test gönderilemedi: ${esc(e.message||e)}</p>`; }); return true; }
  if(a==="tkadd"){ S.settings.takvim = [{bas:today(), bit:"", yayin:"", ad:""}, ...clone(takvim())]; saveSettings(); keepSettingsOpen(); return true; }
  if(a==="tkdel"){ const L = clone(takvim()); L.splice(+b.dataset.i,1); S.settings.takvim = L; saveSettings(); keepSettingsOpen(); return true; }
  if(a==="pkadd"){ if(!S.settings.paketler) S.settings.paketler = clone(cfg().paketler); S.settings.paketler.push({k:"p"+uid().slice(0,6), n:"Yeni paket", tur:"seans", fiyat:null}); saveSettings(); keepSettingsOpen(); setTimeout(()=>{ const x=document.getElementById("pk-n-"+(S.settings.paketler.length-1)); if(x){ x.focus(); x.select(); } },0); return true; }
  if(a==="pkdel"){ const L = cfg().paketler, p = L[+b.dataset.i]; if(!p) return true; if(L.length<2){ toast("En az bir paket kalmalı"); return true; }
    const n = [...S.students.values()].filter(x=>paketOf(x).k===p.k).length; if(n){ toast(`Bu pakette ${n} öğrenci var; önce onları başka pakete al`); return true; }
    if(!b.dataset.armed){ b.dataset.armed="1"; b.classList.add("danger"); toast("Silmek için tekrar dokun"); return true; }
    S.settings.paketler = clone(L).filter((_,i)=>i!==+b.dataset.i); saveSettings(); keepSettingsOpen(); toast("Paket silindi"); return true; }
  if(a==="pkata"){ const keys = new Set(cfg().paketler.map(p=>p.k)); let n = 0, yok = [];
    S.students.forEach((x,id)=>{ if(keys.has(x.paket)) return; const t = paketTahmin(id); if(!t){ yok.push(x.name); return; } x.paket = t.k; persistDoc("students", id, 0); n++; });
    S.pkMsg = `${n} öğrenci pakete atandı.${yok.length?` Ödeme planı olmadığı için atanamayan: ${yok.join(", ")} (öğrenci düzenle ekranından seç).`:""}`; keepSettingsOpen(); toast(`${n} öğrenci pakete atandı`); return true; }
  if(a==="setex"){ S.setEx = v; render(); return true; }
  if(a==="sadd"){ if(!S.settings.sureler) S.settings.sureler = clone(cfg().sureler); S.settings.sureler.push({k:"",dk:30}); saveSettings(); keepSettingsOpen(); setTimeout(()=>{ const x=document.getElementById("sr-k-"+(S.settings.sureler.length-1)); if(x) x.focus(); },0); return true; }
  if(a==="sdel"){ if(!S.settings.sureler) S.settings.sureler = clone(cfg().sureler); S.settings.sureler.splice(+b.dataset.i,1); saveSettings(); keepSettingsOpen(); return true; }
  if(a==="cadd"){ if(!S.settings.cur) S.settings.cur = clone(CUR); const L = S.settings.cur[v]; L.push({k:(v==="TYT"?"x":"ax")+uid().slice(0,5), n:"Yeni ders", g:v, t:[], ...(v==="AYT"?{a:["SAY","EA","SÖZ"]}:{})}); saveSettings(); keepSettingsOpen(L.length-1); return true; }
  if(a==="cdel"){ if(!b.dataset.armed){ b.dataset.armed="1"; b.textContent="Silmek için tekrar dokun"; return true; } const [ex,i] = v.split("|"); if(!S.settings.cur) S.settings.cur = clone(CUR); S.settings.cur[ex].splice(+i,1); saveSettings(); keepSettingsOpen(); toast("Ders silindi"); return true; }
  if(a==="sreset"){ if(!b.dataset.armed){ b.dataset.armed="1"; b.textContent="Emin misin? Tekrar dokun"; setTimeout(()=>{ if(b.isConnected){ delete b.dataset.armed; b.textContent="Varsayılana dön"; } },3000); return true; } v.split(",").forEach(k=>delete S.settings[k]); saveSettings(); keepSettingsOpen(); toast("Varsayılana döndürüldü"); return true; }
  if(a==="import"){ runImport(b); return true; }
  if(a==="pwd"){ const p0=$("#pw-0").value, p1=$("#pw-1").value, p2=$("#pw-2").value, err=t=>{ $("#pwerr").textContent=t; };
    if(p1.length<6) return err("Yeni şifre en az 6 karakter olmalı."), true;
    if(p1!==p2) return err("Yeni şifreler aynı değil."), true;
    b.disabled = true;
    reauthenticateWithCredential(auth.currentUser, EmailAuthProvider.credential(COACH_EMAIL, p0.trim()))
      .then(()=>updatePassword(auth.currentUser, p1.trim()))
      .then(()=>{ ["pw-0","pw-1","pw-2"].forEach(id=>$("#"+id).value=""); err(""); toast("Koç şifresi değiştirildi"); })
      .catch(e=>err(e && (e.code==="auth/invalid-credential"||e.code==="auth/wrong-password") ? "Mevcut şifre hatalı." : authMsg(e)))
      .finally(()=>{ b.disabled = false; });
    return true; }
  return false;
}
function keepSettingsOpen(openSubj){
  const open = [...document.querySelectorAll("details.setsec")].map(d=>d.open), sub = [...document.querySelectorAll("details.setsec details.subj")].map(d=>d.open);
  render();
  document.querySelectorAll("details.setsec").forEach((d,i)=>{ if(open[i]) d.open=true; });
  const ss = document.querySelectorAll("details.setsec details.subj"); ss.forEach((d,i)=>{ if(sub[i]) d.open=true; }); if(openSubj!=null && ss[openSubj]) ss[openSubj].open = true;
}

/* ---------- Uygulamayı yükle (giriş ekranı) ---------- */
let installEvt = null;
const isAndroid = () => /android/i.test(navigator.userAgent);
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; refreshInstall(); });
window.addEventListener("appinstalled", () => { installEvt = null; refreshInstall(); toast("Uygulama yüklendi! Artık ana ekrandaki Zekacademy simgesinden açabilirsin."); });
/* Samsung Internet vb. tarayıcılar uygulamayı kendileri paketliyor; Play Protect bunu "güvenli olmayan uygulama" diye engelliyor → Chrome'a yönlendir */
const androidBaskaTarayici = () => isAndroid() && /SamsungBrowser|MiuiBrowser|HuaweiBrowser|YaBrowser|OPR\/|HeyTapBrowser|VivoBrowser|UCBrowser/i.test(navigator.userAgent);
const chromeIntent = () => `intent://${location.host}${location.pathname}${location.search}#Intent;scheme=https;package=com.android.chrome;end`;
function installCard(){
  if(isStandalone()) return "";
  const head = t => `<div class="inst-h"><span class="inst-i">${icon("phone","sm")}</span><div><b>Uygulamayı telefonuna yükle</b><span>${t}</span></div></div>`;
  if(androidBaskaTarayici()) return `<div class="instcard">${head("Bu tarayıcıdan yüklersen telefon “güvenli olmayan uygulama” uyarısı verir. Chrome'dan yükle, uyarı çıkmaz.")}<a class="btn pri full" href="${chromeIntent()}">Chrome'da aç</a><button type="button" class="btn full" data-act="adresKopya" style="margin-top:8px">Adresi kopyala</button><p class="inst-not">Chrome açılınca giriş ekranındaki <b>Uygulamayı yükle</b> düğmesine dokun.</p></div>`;
  if(installEvt) return `<div class="instcard">${head("Tek dokunuşla kur; bildirimler gelsin, tam ekran açılsın.")}<button type="button" class="btn pri full" data-act="install">Uygulamayı yükle</button></div>`;
  if(isIOS()) return `<div class="instcard">${head("Bildirimlerin gelmesi için iPhone'da bu adım şart.")}<ol class="inst-s"><li><b>Safari</b> ile aç (başka tarayıcıdaysan adresi Safari'ye yapıştır).</li><li>Alttaki <b>Paylaş</b> düğmesine dokun (yukarı oklu kare).</li><li><b>Ana Ekrana Ekle</b> → <b>Ekle</b>.</li><li>Uygulamayı ana ekrandaki <b>Zekacademy</b> simgesinden aç.</li></ol></div>`;
  if(isAndroid()) return `<div class="instcard">${head("Bildirimler gelsin, tam ekran açılsın.")}<ol class="inst-s"><li><b>Chrome</b>'da sağ üstteki <b>⋮</b> menüsüne dokun.</li><li><b>Uygulamayı yükle</b> (ya da <b>Ana ekrana ekle</b>) seçeneğine dokun.</li><li>Uygulamayı ana ekrandaki <b>Zekacademy</b> simgesinden aç.</li></ol></div>`;
  return "";
}
function refreshInstall(){ const el = document.getElementById("instWrap"); if(el) el.innerHTML = installCard(); }
async function doInstall(){
  if(!installEvt) return refreshInstall();
  const e = installEvt; installEvt = null;
  try{ await e.prompt(); await e.userChoice; }catch(_){}
  refreshInstall();
}

/* ---------- Giriş ---------- */
function renderAuth(){
  const mode = (S.auth==="admin" || S.auth==="signup") ? "login" : S.auth, rd = true, /* 12 Aralık 2026: kendi kendine kayıt kapalı; hesabı koç ya da kamp ödemesi açar */ roleSeg = ""; /* tek giriş: koç da aynı formdan kendi kullanıcı adıyla girer */
  const keep = id => `<label class="inline"><input type="checkbox" id="${id}" name="keep" checked>Beni hatırla</label>`;
  const submit = l => `<button class="btn pri full" style="padding:14px" data-label="${l}" ${rd?"":"disabled"}>${rd?l:"Yükleniyor…"}</button>`;
  let f = "";
  if(mode==="signup") f = `<form class="apanel" id="fSignup" novalidate>
    <div class="logo"><span class="lm">${LOGO}</span>Zekacademy</div>${roleSeg}<div id="instWrap">${installCard()}</div>
    <div class="ahero"><b>YKS yolculuğun tek uygulamada</b><span>Koçunun hazırladığı programı takip et, çalışmanı ve denemelerini kaydet.</span></div>
    <h2>Kayıt ol</h2><p class="sub">Bilgilerini bir kez gir, sonrasında panelin doğrudan açılsın.</p>
    <label class="f">Ad soyad<input type="text" id="r-name" name="name" autocomplete="name"></label>
    <div class="f">Sınıf<div class="chs">${SINIFLAR.map((x,i)=>`<label><input type="radio" name="sinif" id="r-s${i}" value="${x}" ${i===3?"checked":""}><span>${x.replace(". sınıf","")}</span></label>`).join("")}</div></div>
    <label class="f" id="okulWrap">Okul<input type="text" id="r-okul" name="okul" placeholder="Okulunun adı"></label>
    <div class="f">Alan<div class="chs">${ALANLAR.map((x,i)=>`<label><input type="radio" name="alan" id="r-a${i}" value="${x}" ${i===0?"checked":""}><span>${x}</span></label>`).join("")}</div></div>
    <div class="two">
      <div class="f"><label for="r-tyt">İlk TYT netin</label><input type="text" inputmode="decimal" id="r-tyt" name="tyt" placeholder="ör. 62,5"><label class="inline"><input type="checkbox" id="r-tytYok" name="tytYok" data-net="r-tyt">Girmedim</label></div>
      <div class="f"><label for="r-ayt">İlk AYT netin</label><input type="text" inputmode="decimal" id="r-ayt" name="ayt" placeholder="ör. 28"><label class="inline"><input type="checkbox" id="r-aytYok" name="aytYok" data-net="r-ayt">Girmedim</label></div>
    </div>
    <label class="f">Kullanıcı adı<input type="text" id="r-u" name="u" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="küçük harf, rakam, . _ -"></label>
    <div class="two"><label class="f">Şifre<input type="password" id="r-p" name="p" autocomplete="new-password" placeholder="en az 6 karakter"></label><label class="f">Şifre tekrar<input type="password" id="r-p2" name="p2" autocomplete="new-password"></label></div>
    ${keep("r-keep")}<div class="err" id="aerr"></div>${submit("Kaydol ve panele geç")}
    <p class="swap">Zaten hesabın var mı? <button type="button" class="link" data-act="amode" data-v="login">Giriş yap</button></p></form>`;
  else if(mode==="forgot") f = `<div class="apanel">
    <div class="logo"><span class="lm">${LOGO}</span>Zekacademy</div>
    <h2>Şifreni mi unuttun?</h2>
    ${S.sifreTalepOk ? `<div class="card sifreok"><b>✓ Talebin alındı</b><p class="muted small" style="margin:6px 0 0">Bilgilerin doğruysa yeni şifren birkaç dakika içinde e-postana gelecek; gereksiz/spam klasörüne de bak. Gelmezse talebin Zekeriya Hoca'ya iletildi, o sana dönecek.</p></div>`
    : `<p class="sub">Kullanıcı adını ve kayıtlı e-posta adresini yaz. Bilgiler doğruysa yeni şifren birkaç dakika içinde e-postana gelir. Programın ve bütün bilgilerin olduğu gibi kalır.</p>
    <form id="fForgot" novalidate><label class="f">Kullanıcı adın<input type="text" name="kullanici" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false"></label>
      <label class="f">Kayıtlı e-posta adresin<input type="text" inputmode="email" name="eposta" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false"></label>
      <div class="err" id="forgotErr" role="alert"></div>${submit("Şifremi sıfırlasın")}</form>`}
    <p class="swap"><button type="button" class="link" data-act="amode" data-v="login">Girişe dön</button></p></div>`;
  else { const adm = false; f = `<form class="apanel" id="fLogin" novalidate>
    <div class="logo"><span class="lm">${LOGO}</span>Zekacademy</div><div id="instWrap">${installCard()}</div>
    <div class="ahero"><b>YKS yolculuğun tek uygulamada</b><span>Koçunun hazırladığı programı takip et, çalışmanı ve denemelerini kaydet.</span></div>
    <h2>Giriş yap</h2><p class="sub">Koçunun verdiği kullanıcı adı ve şifreyle gir.</p>
    <label class="f">Kullanıcı adı<input type="text" id="l-u" name="u" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false"></label>
    <label class="f">Şifre<input type="password" id="l-p" name="p" autocomplete="current-password"></label>
    ${keep("l-keep")}<div class="err" id="aerr"></div>${submit("Giriş yap")}
    ${adm?"":`<p class="swap"><button type="button" class="link" data-act="amode" data-v="forgot">Şifremi unuttum</button></p><p class="swap muted small">Hesabın yok mu? Koçluk öğrencisinin hesabını koçu açar; kampa katılanın hesabı ödemeden sonra kendiliğinden açılır.</p>`}</form>`; }
  $("#root").innerHTML = `<div class="auth">${f}</div>`;
}
function authErr(t){ const e=$("#aerr"); if(e) e.textContent=t; }
async function doSignup(f){
  const fd = new FormData(f);
  const name = String(fd.get("name")).trim().replace(/\s+/g," "), sinif = fd.get("sinif"), alan = fd.get("alan"), okul = String(fd.get("okul")||"").trim();
  const tytYok = !!fd.get("tytYok"), aytYok = !!fd.get("aytYok");
  const tyt = tytYok ? null : num(fd.get("tyt")), ayt = aytYok ? null : num(fd.get("ayt"));
  const u = normU(fd.get("u")), p = String(fd.get("p")), p2 = String(fd.get("p2"));
  if(name.split(" ").length < 2) return authErr("Adını ve soyadını yaz.");
  if(sinif!=="Mezun" && !okul) return authErr("Okulunu yaz.");
  if(!tytYok && tyt==null) return authErr("İlk TYT netini yaz ya da “Girmedim”i işaretle.");
  if(tyt!=null && (tyt<0||tyt>120)) return authErr("TYT neti 0 ile 120 arasında olmalı.");
  if(!aytYok && ayt==null) return authErr("İlk AYT netini yaz ya da “Girmedim”i işaretle.");
  if(ayt!=null && (ayt<0||ayt>160)) return authErr("AYT neti 0 ile 160 arasında olmalı.");
  if(!/^[a-z0-9._-]{3,20}$/.test(u)) return authErr("Kullanıcı adı 3–20 karakter olmalı; harf, rakam, nokta, alt çizgi ve tire kullanabilirsin.");
  if(u===ADMIN_U) return authErr("Bu kullanıcı adı alınmış, başka bir tane dene.");
  if(p.length<6) return authErr("Şifre en az 6 karakter olmalı.");
  if(p!==p2) return authErr("Şifreler aynı değil.");
  busy(f, true);
  try{
    await setPersistence(auth, fd.get("keep") ? browserLocalPersistence : browserSessionPersistence);
    const cred = await createUserWithEmailAndPassword(auth, emailOf(u), p);
    const id = cred.user.uid;
    S.students.set(id, blank({name,sinif,alan,okul,tyt,ayt,tytYok,aytYok,kullanici:u}));
    await writeDoc("students", id, S.students.get(id));
    await setDoc(doc(fdb,"notifs",uid()), {type:"kayit", at:nowISO(), read:false, sid:id, name, alan, sinif});
    toast("Kaydın tamamlandı, hoş geldin!");
  }catch(e){ busy(f, false); authErr(authMsg(e)); }
}
/* Şifremi unuttum (16 Aralık 2026): talep koça bildirim olarak gider; koç onaylayınca yeni şifre e-postayla gelir */
async function doForgot(f){ const e = document.getElementById("forgotErr"), b = f.querySelector("button.btn.pri"), k = f.kullanici.value.trim(), ep = f.eposta.value.trim();
  if(!k){ e.textContent = "Kullanıcı adını yaz."; return; } if(!ep){ e.textContent = "E-posta adresini yaz."; return; } if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(ep)){ e.textContent = "E-posta adresini doğru yaz."; return; }
  e.textContent = ""; b.disabled = true; b.textContent = "Gönderiliyor…";
  try{ await callFn("sifreTalep", { kullanici:k, eposta:ep }); S.sifreTalepOk = true; renderAuth(); }
  catch(x){ e.textContent = x && x.message && !/internal/i.test(x.message) ? x.message : "Gönderilemedi, biraz sonra yeniden dene."; b.disabled = false; b.textContent = "Şifremi sıfırlasın"; } }
async function doLogin(f){
  const fd = new FormData(f), u = normU(fd.get("u")), p = String(fd.get("p")), keep = !!fd.get("keep");
  if(!u || !p) return authErr("Kullanıcı adı ve şifreni yaz.");
  S.authRole = u===ADMIN_U ? "admin" : "student";
  busy(f, true);
  try{
    await setPersistence(auth, keep ? browserLocalPersistence : browserSessionPersistence);
    await signInWithEmailAndPassword(auth, emailOf(u), S.authRole==="admin" ? p.trim() : p);
  }catch(e){ busy(f, false); authErr(authMsg(e)); }
}
function busy(f, on){ const b = f.querySelector(".btn.pri"); if(b){ b.disabled = on; b.textContent = on ? "Lütfen bekle…" : (b.dataset.label||b.textContent); } }
function renderFirstPassword(){
  const s = st();
  $("#root").innerHTML = `<div class="auth"><form class="apanel" id="fFirst" novalidate>
    <div class="logo"><span class="lm">${LOGO}</span>${esc(cfg().kurum)}</div>
    <h2>Hoş geldin, ${esc(firstName(s.name))}</h2>
    <p class="sub">Güvenliğin için koçunun verdiği ilk şifreyi kendi şifrenle değiştir. Sonraki girişlerinde bu şifreyi kullanacaksın.</p>
    <div class="faint small">Kullanıcı adın: <b style="color:var(--fg)">${esc(s.kullanici||"")}</b></div>
    <div class="two"><label class="f">Yeni şifre<input type="password" id="fp-1" name="p" autocomplete="new-password" placeholder="en az 6 karakter"></label><label class="f">Yeni şifre tekrar<input type="password" id="fp-2" name="p2" autocomplete="new-password"></label></div>
    <div class="err" id="aerr"></div><button class="btn pri full" style="padding:14px" data-label="Şifremi kaydet ve devam et">Şifremi kaydet ve devam et</button>
    <p class="swap"><button type="button" class="link" data-act="logout">Çıkış yap</button></p></form></div>`;
}
async function doFirstPassword(f){
  const fd = new FormData(f), p = String(fd.get("p")), p2 = String(fd.get("p2"));
  if(p.length<6) return authErr("Şifre en az 6 karakter olmalı.");
  if(p==="123456") return authErr("Koçunun verdiği ilk şifreden farklı bir şifre seç.");
  if(p!==p2) return authErr("Şifreler aynı değil.");
  busy(f, true);
  try{ await updatePassword(auth.currentUser, p); const s = st(); s.ilkSifre = false; await writeDoc(KOL(), S.me, s); render(); toast("Şifren kaydedildi"); }
  catch(e){ busy(f, false); authErr(authMsg(e)); }
}
function logout(){ closeSheet(); S.authRole="student"; S.auth="login"; signOut(auth); window.scrollTo(0,0); }

/* ---------- Sayfa altı pencereleri ---------- */
function sheet(html, onSubmit){
  $("#layer").innerHTML = `<div class="ov"><form class="sheet" id="sheetForm" novalidate>${html}</form></div>`;
  const ov = $("#layer .ov"), form = ov.querySelector("form");
  ov.addEventListener("click", e=>{ if(e.target===ov || e.target.closest("[data-close]")) closeSheet(); });
  form.addEventListener("submit", e=>{ e.preventDefault(); e.stopPropagation(); onSubmit && onSubmit(new FormData(form), form); });
  const first = form.querySelector("input[type=text],input[type=number],select"); if(first && window.innerWidth>700) first.focus();
}
/* ---------- Haftalık hedef: konu arama ve öneri ---------- */
function maarifDersSubs(s, d){ const nd = trLow(d), al = MAARIF_SUBS.filter(x=>x.asama===1 || !ALANLAR.includes(s.alan) || x.a.includes(s.alan));
  let m = /türkçe|edebiyat|türk dili/.test(nd) ? al.filter(x=>x.dk==="tde")
    : /geometri/.test(nd) ? al.filter(x=>x.dk==="mat" && /geometri|eşlik|analitik/i.test(x.n))
    : al.filter(x=>trLow(x.ders).startsWith(nd) || nd.startsWith(trLow(x.ders)));
  if(!m.length) m = al; return m.map(x=>({...x, ex:x.ex})); }
function dersSubs(s, d){ if(isMaarif(s)) return maarifDersSubs(s, d); const nd = trLow(d), all = [...CURX().TYT.map(x=>({...x, ex:"TYT"})), ...CURX().AYT.map(x=>({...x, ex:"AYT"}))];
  const base = x => trLow(x.n.split(" · ")[0]);
  let m = all.filter(x=> base(x).startsWith(nd) || nd.startsWith(base(x)) || (nd.startsWith("din") && x.k==="afel"));
  if(!m.length) return all;
  const al = s.alan, rel = m.filter(x=> x.ex==="TYT" || !x.a || !ALANLAR.includes(al) || x.a.includes(al));
  return rel.length ? rel : m; }
/* Konuları ayır; adında virgül geçen konuları ("İş, Güç ve Enerji" gibi) bölme */
let KONU_ADLARI = null, KONU_KAYNAK = null;
function konuAdlari(){ const kaynak = S.settings.cur || CUR; if(KONU_ADLARI && KONU_KAYNAK===kaynak) return KONU_ADLARI; KONU_KAYNAK = kaynak;
  KONU_ADLARI = new Set([...(kaynak.TYT||[]), ...(kaynak.AYT||[]), ...MAARIF_SUBS].flatMap(x=>x.t||[]).filter(n=>n.includes(","))); return KONU_ADLARI; }
const splitKonu = v => { const p = String(v||"").split(/\s*,\s*/).map(x=>x.trim()).filter(Boolean), A_ = konuAdlari(), out = [];
  for(let i=0;i<p.length;i++){ let al = p[i], j = i; for(let k=Math.min(p.length-1, i+3); k>i; k--){ const aday = p.slice(i,k+1).join(", "); if(A_.has(aday)){ al = aday; j = k; break; } } out.push(al); i = j; }
  return out; };
function konuOneri(s, d, subs){
  const ordered = subs.flatMap(sub=>sub.t.map(n=>({n, k:tkey(sub.k,n)})));
  const weeks = Object.keys(s.plan||{}).filter(w=> w < S.week && (s.plan[w].hedef||{})[d] && s.plan[w].hedef[d].konu).sort();
  const used = new Set(weeks.flatMap(w=>splitKonu(s.plan[w].hedef[d].konu)));
  const done = n => ordered.some(o=>o.n===n && topicScore((s.topics||{})[o.k])>=1);
  const out = [];
  if(weeks.length){ const last = s.plan[weeks[weeks.length-1]].hedef[d], lt = splitKonu(last.konu);
    if(!last.done) lt.filter(n=>!done(n)).forEach(n=> out.push({n, why:"Geçen hafta bitmedi, devam"}));
    const idx = Math.max(-1, ...lt.map(n=>ordered.findIndex(o=>o.n===n)));
    const nx = ordered.slice(idx+1).find(o=> !used.has(o.n) && !done(o.n)); if(nx) out.push({n:nx.n, why: last.done ? "Geçen hafta bitti, sıradaki konu" : "Sıradaki konu"}); }
  else { const nx = ordered.find(o=>!done(o.n)); if(nx) out.push({n:nx.n, why:"Bitirilmemiş ilk konu"}); }
  return out.slice(0,3); }
let KSEL = [];
function kselNote(){ const e = $("#ksel"); if(e) e.innerHTML = KSEL.length ? `Seçilen: <b>${esc(KSEL.join(", "))}</b>` : `<span class="faint">Henüz konu seçilmedi</span>`; }

function closeSheet(){ $("#layer").innerHTML=""; }
/* ---------- Geri tuşu: önce pencereyi kapat, sonra ana sayfaya dön; ana sayfada iki kez basınca çık ---------- */
let geriSon = 0, geriKurulu = false;
function geriKoruma(){ try{ if(!geriKurulu){ history.replaceState({zk:"kok"}, ""); geriKurulu = true; } if(!(history.state && history.state.zk==="koruma")) history.pushState({zk:"koruma"}, ""); }catch(_){} }
window.addEventListener("popstate", ()=>{
  if(!S.role || !S.ready) return;
  const ana = A() ? "ozet" : "home";
  if(KTGOR_KAPAT){ KTGOR_KAPAT(); geriKoruma(); return; }
  if($("#svb")){ $("#svb").remove(); document.body.style.overflow = ""; geriKoruma(); return; }
  if($("#vp")){ vpKapat(); geriKoruma(); return; }
  if($("#layer") && $("#layer").innerHTML.trim()){ closeSheet(); geriKoruma(); return; }
  if(DFT.acik && S.view==="sorular"){ dftKapat(); geriKoruma(); return; }
  if(DF.acik && S.view==="sorular"){ dfKapat(); geriKoruma(); return; }
  if(S.view !== ana){ S.view = ana; S.q = ""; render(); window.scrollTo(0,0); geriKoruma(); return; }
  if(Date.now() - geriSon < 2000){ history.back(); return; }
  geriSon = Date.now(); toast("Çıkmak için tekrar geri bas"); geriKoruma();
});
document.addEventListener("toggle", e=>{ const d = e.target; if(d && d.classList && d.classList.contains("mders")){ S.mOpen = S.mOpen||{}; S.mOpen[d.dataset.ders] = d.open; } }, true);
document.addEventListener("keydown", e=>{ if(e.key==="Escape" && $("#layer").innerHTML) closeSheet(); });
/* Klavye: role="button" olan kutular (salondaki öğrenci masası) Enter/Boşluk ile açılır */
document.addEventListener("keydown", e=>{ const t = e.target; if((e.key==="Enter" || e.key===" ") && t && t.matches && t.matches('.kol.kac[role="button"], .gcc[role="button"]')){ e.preventDefault(); t.click(); } });
const sheetErr = t => { const e=$("#serr"); if(e) e.textContent=t; };

function openSheet(kind, el){
  const s = st();
  if(kind==="kmtest") return kmTestSheet(el);
  if(kind==="grup") return grupSheet(el && el.dataset.id);
  if(kind==="grkoc") return grKocSheet(el && el.dataset.id);
  if(kind==="takma"){ takmaSheet(); avYenile(); return; }
  if(kind==="takvim"){ const t = today(), L = takvim().filter(x=>(x.bit||x.bas) >= t).map(x=>({...x, tip:"deneme"})); Object.values(s?.plan||{}).forEach(p=>(p.yazilar||[]).forEach(y=>{ if(y.tarih && y.tarih>=t) L.push({bas:y.tarih, bit:y.tarih, yayin:"Yazılı", ad:y.ders, tip:"yazili"}); })); L.sort((a,b)=>a.bas.localeCompare(b.bas));
    return sheet(`<h3>Deneme takvimi</h3><p class="muted small" style="margin:0">Türkiye geneli denemeler${s?" ve yazılıların":""}. Tarihler yayınevlerinin açıkladığı programlardan; değişebilir.</p><div class="tkl" style="max-height:60vh;overflow:auto">${L.map(takvimSatir).join("") || `<div class="empty">Yaklaşan deneme yok.</div>`}</div><div class="acts"><button type="button" class="btn pri" data-close>Kapat</button></div>`); }
  if(kind==="soruekle"){ S.sqDosya = null;
    return sheet(`<h3>Soru ekle</h3>
      <div class="squp" id="sq-up"><span id="sq-prev">${icon("note")}<b>Sorunun fotoğrafını ekle</b><small>İsteğe bağlı · eklersen sorunun tamamı görünsün</small></span></div>
      <div class="sqbtns"><label class="btn pri">📷 Kamerayı aç<input type="file" accept="image/*" capture="environment" id="sq-cam" hidden></label><label class="btn">🖼️ Galeriden seç<input type="file" accept="image/*" id="sq-file" hidden></label></div>
      <div class="two"><label class="f">Ders<select name="ders" id="sq-ders">${cfg().hedefDers.map(d=>`<option>${esc(d)}</option>`).join("")}${KAMP() && !cfg().hedefDers.includes("Paragraf") ? "<option>Paragraf</option>" : ""}<option>Diğer</option></select></label>
      <label class="f">Konu <span class="faint" style="font-weight:500">· isteğe bağlı</span><input type="text" name="konu" id="sq-konu" list="sq-kl" placeholder="ör. Türev"></label></div>
      <datalist id="sq-kl">${[...new Set(dersSubs(s, cfg().hedefDers[0]).flatMap(x=>x.t))].map(n=>`<option value="${esc(n)}">`).join("")}</datalist>
      <label class="f"><span>Hangi soru? <span class="faint" style="font-weight:500">· fotoğraf eklemezsen yaz</span></span><input type="text" name="not" id="sq-not" placeholder="ör. 345 Matematik, sayfa 42, 7. soru"></label>
      ${`<div class="f"><span>Bu soru senin için</span><div class="seg kmzorseg">${["zor","orta","kolay"].map(z=>`<label><input type="radio" name="zorluk" value="${z}" ${z==="zor"?"checked":""}><span>${KM_ZOR_AD[z]}</span></label>`).join("")}</div><small class="faint">Zor: ${dfZorYazi("zor")} · Orta: ${dfZorYazi("orta")} · Kolay: ${dfZorYazi("kolay")} tekrar sorarım</small></div>`}
      <div class="err" id="serr"></div><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri" id="sq-kaydet">Kaydet</button></div>`,
    async (fd, form)=>{ const fotosuz = !S.sqDosya; /* fotoğraf her derste isteğe bağlı (koç, 22 Aralık 2026) */
      if(fotosuz && !String(fd.get("not")||"").trim()) return sheetErr("Fotoğraf ekle ya da hangi soru olduğunu yaz: kitap, sayfa ve soru numarası."); const bt = $("#sq-kaydet"); bt.disabled = true; bt.textContent = "Yükleniyor…";
      try{ const [buyuk, kucuk] = fotosuz ? ["", ""] : await Promise.all([resimKucult(S.sqDosya, 1280, 420000), resimKucult(S.sqDosya, 260, 40000)]); const id = uid(), me = S.me;
        if(!fotosuz) await setDoc(doc(fdb,"soruFoto",id), {sid:me, data:buyuk});
        const q = {sid:me, ders:fd.get("ders"), konu:String(fd.get("konu")||"").trim(), not:String(fd.get("not")||"").trim(), at:nowISO(), durum:"bekliyor", thumb:kucuk, ...(fotosuz ? {fotosuz:true} : {}), ...kmTekrarAlan(KM_TEKRAR[fd.get("zorluk")] ? fd.get("zorluk") : "zor", today())};
        await setDoc(doc(fdb,"sorular",id), q); S.sorular.set(id, q); closeSheet(); render(); toast(`Hata defterine eklendi · ${trDate(q.tekrarTarih)} tarihinde tekrar soracağım`); }
      catch(e){ bt.disabled = false; bt.textContent = "Kaydet"; sheetErr("Yüklenemedi: " + (e.message||e)); } }); }
  if(kind==="soru"){ const id = el.dataset.id, q = S.sorular.get(id); if(!q) return;
    if(!A()){ if(el.dataset.don==="blok" && KM_BLOK_HD.includes(id)) return dfAc(KM_BLOK_HD, KM_BLOK_HD.indexOf(id), "blok"); const B = dfBugun().map(x => x[0]), k = B.indexOf(id); return k >= 0 ? dfAc(B, k, "bugun") : dfAc([id], 0); } /* öğrenci: soru defterde açılır */
    setTimeout(async ()=>{ try{ const r = await getDoc(doc(fdb,"soruFoto",id)); const im = $("#sq-big"); if(im && r.exists()){ im.src = r.data().data; im.closest(".sqbig").classList.add("ok"); } }catch(e){ const im = $("#sq-big"); if(im) im.alt = "Resim yüklenemedi"; } }, 0);
    return sheet(`<h3>${esc(q.ders||"Soru")}${q.konu?` · ${esc(q.konu)}`:""}</h3>
      ${q.fotosuz ? "" : `<div class="sqbig"><img id="sq-big" src="${q.thumb||""}" alt="Soru" data-act="sqac"></div>`}
      <p class="faint small" style="margin:-4px 0 0">${trDate((q.at||"").slice(0,10))} eklendi${q.durum==="cozuldu"&&q.cozAt?` · ${trDate(q.cozAt.slice(0,10))} çözüldü`:""}${q.fotosuz ? " · fotoğrafsız" : " · büyütmek için resme dokun"}</p>
      ${q.zekId || q.tekrarGunler ? `<div class="sqtekrar">${q.durum==="cozuldu" ? `<span>✓ Tekrarlar tamamlandı</span>` : q.tekrarTarih ? `<span>🔁 ${q.tekrarTarih<=today() ? "<b>Bugün tekrar günü</b>" : `Sonraki tekrar: <b>${trDate(q.tekrarTarih)}</b>`} · ${(q.tekrarAsama||0)+1}/${tGun(q).length}${q.zorluk ? ` · ${KM_ZOR_AD[q.zorluk]||""}` : ""}</span>` : ""}
        ${!A() && tekrarGunu(q) ? `<p class="small" style="margin:6px 0">Önce bu soruyu kendin çöz. Sonra çözüme bakıp sonucunu işaretle.</p><div class="pills"><button class="btn sm pri" data-act="sqtekrar" data-id="${id}" data-v="1">${icon("check","xs")} Çözebildim</button><button class="btn sm" data-act="sqtekrar" data-id="${id}" data-v="0">Yine yapamadım</button></div>` : ""}
        ${q.zekId ? `<button class="btn sm full" data-act="szgac" data-v="${esc(q.zekId)}" data-don="sorular" style="margin-top:8px">${zkGoster() ? "ZEK AI çözümünü gör" : "Çözümü gör"}</button>` : ""}</div>` : ""}
      ${q.not?`<div class="card" style="padding:10px 12px;box-shadow:none;border:1px solid var(--line)"><b class="small">Öğrencinin notu</b><p class="small" style="margin:4px 0 0">${esc(q.not)}</p></div>`:""}
      ${A() ? `<label class="f">Koç notu <span class="faint" style="font-weight:500">· öğrenci görür</span><input type="text" id="sq-knot" data-sqnot="${id}" value="${esc(q.kocNot||"")}" placeholder="ör. Bu konudan 20 soru daha çöz"></label>` : (q.kocNot?`<div class="card" style="padding:10px 12px;box-shadow:none;background:var(--acs)"><b class="small">Koçunun notu</b><p class="small" style="margin:4px 0 0">${esc(q.kocNot)}</p></div>`:"")}
      <div class="acts"><button type="button" class="btn" data-act="sqsil" data-id="${id}">${icon("trash","xs")} Sil</button><button type="button" class="btn ${q.durum==="cozuldu"?"":"pri"}" data-act="sqdurum" data-id="${id}">${q.durum==="cozuldu"?"Bekleyene al":`${icon("check","xs")} Çözüldü`}</button><button type="button" class="btn" data-close>Kapat</button></div>`); }
  if(kind==="duyuru") return msgDuyuruSheet();
  if(kind==="girisler"){ const L = sortedStudents(), gon = L.filter(([id])=>(S.cnotes.get(id)||{}).girisGonderildi).length;
    return sheet(`<h3>Giriş bilgilerini gönder</h3><p class="muted small" style="margin:0">Her öğrencinin WhatsApp düğmesine dokun; mesaj kullanıcı adı ve şifresiyle hazır açılır, sadece <b>Gönder</b>’e basarsın. ${gon}/${L.length} gönderildi.</p>
      <div class="grlist">${L.map(([id,x])=>girisSatir(id,x)).join("")}</div>
      <details class="small"><summary class="muted" style="cursor:pointer;font-weight:700">Örnek mesaj</summary><pre class="grpre">${esc(girisMesaj({name:"Ayşe Yılmaz", kullanici:"ayseyilmaz", ilkSifre:true}))}</pre></details>
      <div class="acts"><button type="button" class="btn pri" data-close>Bitti</button></div>`); }
  if(kind==="kaynak"){ const d = el.dataset.ders, k = el.dataset.k, ex = k==="kitap" ? (el.dataset.ex||"") : "", adk = k==="kitap" ? "kitap" : "hoca", mevcut = k==="kitap" ? kitapK(s,d,ex) : hoca(s,d);
    KYS = kaynakBol(mevcut); S.kyn = {d, k, ex};
    const MX = isMaarif(s), L = [...kaynakListe(d,k,MX), ...(!MX && k==="kitap" && kaynakListe("_brans","kitap").length ? ["# Branş denemeleri", ...kaynakListe("_brans","kitap")] : [])];
    const gruplar = []; let g = {b:k==="kitap"?"Kitaplar":"Hocalar", l:[]}; L.forEach(x=>{ if(/^#/.test(x)){ if(g.l.length) gruplar.push(g); g = {b:x.replace(/^#\s*/,""), l:[]}; } else g.l.push(x); }); if(g.l.length) gruplar.push(g);
    if(ex){ const diger = ex==="TYT" ? "AYT" : "TYT"; for(let i=gruplar.length-1;i>=0;i--){ if(new RegExp("·\\s*"+diger+"$").test(gruplar[i].b)) gruplar.splice(i,1); } } /* TYT kitabı seçerken AYT önerileri çıkmasın */
    const hepsi = new Set(gruplar.flatMap(x=>x.l)), ozel = KYS.filter(x=>!hepsi.has(x)); if(ozel.length) gruplar.unshift({b:"Bu öğrencide yazılı olan", l:ozel});
    const btn = n => `<button type="button" class="kt" data-act="kys" data-v="${esc(n)}" data-q="${esc(trLow(n))}" aria-pressed="${KYS.includes(n)}">${icon("check","xs")}<span>${esc(n)}</span></button>`;
    return sheet(`<h3>${esc(d)} · ${ex?`<span class="kch ex-${ex}" style="vertical-align:2px"><i>${ex}</i>kitapları</span>`:`takip edilen ${k==="kitap"?"kitaplar":"hocalar"}`}</h3>
      <input type="search" id="kyq" placeholder="${k==="kitap"?"Kitap":"Hoca"} ara" autocomplete="off" aria-label="Ara">
      <div class="klist">${gruplar.map(x=>`<div class="kgrp" data-grp><div class="gh">${esc(x.b)}</div>${x.l.map(btn).join("")}</div>`).join("") || `<p class="faint small">Bu ders için kayıtlı ${adk} yok; aşağıdan ekleyebilirsin.</p>`}</div>
      <p class="small" id="kysel" style="margin:0;font-weight:700"></p>
      <div class="two" style="align-items:end"><label class="f">Listede yoksa elle ekle<input type="text" id="kyfree" placeholder="${k==="kitap"?"ör. Karekök":"ör. Hocanın adı"}"></label><button type="button" class="btn" data-act="kyekle">${icon("plus","xs")} Ekle</button></div>
      <p class="faint small" style="margin:0">Dokunduğun anda kaydedilir. Elle eklediğin ${adk} bu dersin listesine de kaydedilir, sonraki öğrencilerde hazır çıkar.</p>
      <div class="acts"><button type="button" class="btn" data-act="kytemiz">Temizle</button><button type="button" class="btn pri" data-close>Bitti</button></div>`,
    ()=>closeSheet()); }
  if(kind==="blok"){ const d = el.dataset.date, MX = isMaarif(s);
    S.blk = {d, rutin:S.blk?.rutin||"", adet:S.blk?.adet||20, ders:S.blk?.ders||"", ex: S.blk?.ex ?? (MX && s.sinif==="11. sınıf" ? "AYT" : "TYT"), tur:S.blk?.tur||"konusoru", konu:[], sure:S.blk?.sure||null, elle:false}; const b = S.blk;
    return sheet(`<h3>${GUN[dIdx(d)]} ${shortDate(d)} · blok ekle</h3>
      <div class="bkrow bk-nr bk-nd"><div class="gh">Ders</div><div class="chips">${blkDersler(s).map(x=>`<button type="button" class="chip" data-act="bkd" data-v="${esc(x)}" aria-pressed="${x===b.ders}">${esc(x)}</button>`).join("")}</div></div>
      ${`<div class="bkrow bk-nr"><div class="gh">Sınav</div><div class="chips"><button type="button" class="chip" data-act="bke" data-v="TYT" aria-pressed="${b.ex==="TYT"}">TYT</button><button type="button" class="chip" data-act="bke" data-v="AYT" aria-pressed="${b.ex==="AYT"}">AYT</button><button type="button" class="chip" data-act="bke" data-v="" aria-pressed="${!b.ex}">Yazma</button></div></div>`}
      <div class="bkrow"><div class="gh">Tür</div><div class="chips">${BLK_TUR.map(([k,l])=>`<button type="button" class="chip" data-act="bkt" data-v="${k}" aria-pressed="${turBasili(b,k)}">${l}</button>`).join("")}</div></div>
      <div class="bkrow bk-r"><div class="gh">Günlük rutin</div><div class="chips">${BLK_RUTIN.map(x=>`<button type="button" class="chip" data-act="bkr" data-v="${x}" aria-pressed="${x===b.rutin}">${x}</button>`).join("")}</div>
        <div class="chips">${BLK_ADET.map(n=>`<button type="button" class="chip" data-act="bka" data-v="${n}" aria-pressed="${n===(b.adet||20)}">${n} soru</button>`).join("")}</div></div>
      <details class="bkrow bkkonu bk-nr bk-nd"><summary><span class="gh">Konu</span> <span class="faint small" id="bk-ksay">isteğe bağlı</span></summary>
        <input type="search" id="bkq" placeholder="Konu ara" autocomplete="off" aria-label="Konu ara">
        <div class="klist" id="bk-konu">${blkKonuHTML(s,b)}</div></details>
      <div class="bkrow bk-nr"><div class="gh">Süre</div><div class="chips">${BLK_SURE.map(h=>`<button type="button" class="chip" data-act="bks" data-v="${h}" aria-pressed="${h===b.sure}">${sureYaz(h)}</button>`).join("")}
        <input type="text" inputmode="decimal" id="bk-elle" class="bkelle" placeholder="elle: 45 dk / 4 saat" aria-label="Süreyi elle yaz"></div></div>
      <div class="bkprev" id="bk-prev"></div>
      <div class="acts"><button type="button" class="btn" data-close>Bitti</button><button type="button" class="btn pri" id="bk-ekle" data-act="bkekle">${icon("plus","xs")} Güne ekle</button></div>`); }
  if(kind==="hizli"){ const d = el.dataset.date, say = new Map(), benim = new Map();
    const ekle = (m, t) => { t = String(t||"").trim(); if(t) m.set(t, (m.get(t)||0)+1); };
    Object.values(s.weeks||{}).forEach(x=>Object.values(x).forEach(l=>(l||[]).forEach(k=>ekle(benim, taskText(k)))));
    S.students.forEach((x,id)=>{ if(id===sid()) return; Object.values(x.weeks||{}).forEach(w=>Object.values(w).forEach(l=>(l||[]).forEach(k=>ekle(say, taskText(k))))); });
    const cz = cetele10(s), czSat = cz.map(ceteleSatir);
    const kayitli = cfg().quick, gor = new Set([...kayitli, ...czSat]), sirala = m => [...m.entries()].filter(([t])=>!gor.has(t)).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"tr")).map(([t])=>{ gor.add(t); return t; });
    const g1 = kayitli, g2 = sirala(benim), g3 = sirala(say).slice(0,80);
    const btn = t => `<button type="button" class="kt hz" data-act="hz" data-v="${esc(t)}" data-q="${esc(trLow(t))}">${icon("plus","xs")}<span>${esc(t)}</span></button>`;
    const grp = (b, l) => l.length ? `<div class="kgrp" data-grp><div class="gh">${b}</div>${l.map(btn).join("")}</div>` : "";
    S.hzGun = d;
    return sheet(`<h3>${GUN[dIdx(d)]} ${shortDate(d)} · hızlı ekle</h3>
      <input type="search" id="hq" placeholder="Ara (ör. paragraf, fizik, deneme)" autocomplete="off" aria-label="Satır ara">
      <div class="klist">${cz.length ? `<div class="kgrp" data-grp><div class="gh">Çetelede ${CETELE_ESIK}+ yanlış · tekrar önerisi</div>${cz.map((c,i)=>btn(czSat[i]).replace("</span></button>", ` <small class="kwhy">${c.y} yanlış</small></span></button>`)).join("")}</div>` : ""}${grp("Kayıtlı satırlar", g1)}${grp(`${esc(ilkAd(s.name))} için daha önce yazılanlar`, g2)}${grp("Diğer öğrencilerde kullanılanlar", g3)}
        <p class="faint small" id="hnone" hidden>Eşleşen satır yok.</p></div>
      <button type="button" class="btn sm" id="hfree" data-act="hz" data-v="" hidden></button>
      <p class="faint small" style="margin:0">Dokunduğun satır güne eklenir; pencere açık kalır, birden fazla seçebilirsin. Ayarlar → Hızlı ekle listesi’nden kayıtlı satırları düzenleyebilirsin.</p>
      <div class="acts"><button type="button" class="btn pri" data-close>Bitti</button></div>`); }
  if(kind==="konu"){ const d = el.dataset.ders, w = S.week, p = plan(s,w), cur = ((p.hedef||{})[d]||{}).konu || "";
    const subs = dersSubs(s,d), allT = new Set(subs.flatMap(x=>x.t)); KSEL = splitKonu(cur);
    const free = KSEL.filter(x=>!allT.has(x)); KSEL = KSEL.filter(x=>allT.has(x));
    const one = konuOneri(s,d,subs);
    const tbtn = (sub,n) => { const full = topicScore((s.topics||{})[tkey(sub.k,n)])>=1;
      return `<div class="ktw"><button type="button" class="kt ${full?"bitti":""}" data-act="kt" data-v="${esc(n)}" data-q="${esc(trLow(n+" "+sub.n))}" aria-pressed="${KSEL.includes(n)}">${icon("check","xs")}<span>${esc(n)}</span>${full?`<small>bitti</small>`:""}</button><button type="button" class="kbit ${full?"on":""}" data-act="kbit" data-k="${esc(tkey(sub.k,n))}" aria-pressed="${full}" title="${full?"Bitti işaretini kaldır":"Daha önce bitirdi olarak işaretle"}" aria-label="${esc(n)} bitti">${icon("check","xs")}</button></div>`; };
    return sheet(`<h3>${esc(d)} · bitirilecek konu</h3>
      <input type="search" id="kq" placeholder="Konu ara (ör. basınç, türev)" autocomplete="off" aria-label="Konu ara">
      ${one.length?`<div class="koneri"><div class="gh">Öneri</div>${one.map(o=>`<button type="button" class="kt sug" data-act="kt" data-v="${esc(o.n)}" data-q="${esc(trLow(o.n))}" aria-pressed="${KSEL.includes(o.n)}">${icon("check","xs")}<span>${esc(o.n)}<small class="kwhy">${esc(o.why)}</small></span></button>`).join("")}</div>`:""}
      <div class="klist">${subs.map((sub,si)=>`<div class="kgrp ex-${subEx(sub)||"x"}" data-grp><div class="gh">${sub.ex} · ${esc(sub.n)}</div>${sub.t.map(n=>tbtn(sub,n)).join("")}</div>`).join("")}<p class="faint small" id="knone" hidden>Bu aramayla eşleşen konu yok. Aşağıya elle yazabilirsin.</p></div>
      <p class="small" id="ksel" style="margin:0"></p>
      <label class="f">Listede yoksa elle yaz<input type="text" name="serbest" id="kfree" value="${esc(free.join(", "))}" placeholder="ör. Karma test"></label>
      <div class="acts"><button type="button" class="btn" data-act="kclear">Temizle</button><button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri">Kaydet</button></div>`,
    fd=>{ const v = [...KSEL, ...splitKonu(fd.get("serbest"))].filter((x,i,a)=>a.indexOf(x)===i).join(", ");
      mutate(st=>{ const pp = ensurePlan(st,w); if(v) pp.hedef[d] = {konu:v, done: !!(pp.hedef[d] && pp.hedef[d].done && pp.hedef[d].konu===v)}; else delete pp.hedef[d]; });
      closeSheet(); render(); }), kselNote(); }
  if(kind==="odeme"){ const id = el.dataset.id, x = S.students.get(id), o = odemeOf(id) || {}, paid = o.odenen||{}, t = today();
    const vl = vadeler(o).slice().reverse();
    return sheet(`<h3>${esc(x?.name||"")} · ödeme</h3>
      <div class="two"><label class="f">Başlangıç tarihi<input type="date" name="bas" id="od-bas" value="${esc(o.bas||"")}"></label><label class="f">Tutar (₺)<input type="number" inputmode="numeric" min="0" step="50" name="tutar" id="od-tutar" value="${o.tutar??""}" placeholder="ör. 1000"></label></div>
      <label class="f">Ödeme sıklığı<select name="periyot" id="od-per">${Object.entries(PERIYOT).map(([k,l])=>`<option value="${k}" ${(o.periyot||"ay")===k?"selected":""}>${l}</option>`).join("")}</select></label>
      ${o.taslak?`<p class="small" style="margin:0;color:var(--warn)"><b>Taslak:</b> Bu tarih örnek olarak oluşturuldu. Kaydedince gerçek kabul edilir.</p>`:""}
      ${vl.length?`<div class="f">Ödemeler <span class="faint" style="font-weight:500">· dokunarak ödendi / ödenmedi yap</span><div class="vlist">${vl.map(d=>{ const p = paid[d], late = !p && d < t, g = late ? gunFark(t,d) : 0, k = p ? "ok" : late ? (g>5?"kirmizi":"pembe") : (gunFark(d,t)<=3?"turuncu":"bek");
        return `<button type="button" class="vrow v-${k}" data-act="vtog" data-id="${id}" data-d="${d}"><span>${trDate(d)}</span><span class="small">${p?`Ödendi${p.t&&p.t!==d?" · "+shortDate(p.t):""}`:late?`${g} gün gecikti`:d===t?"Bugün":`${gunFark(d,t)} gün kaldı`}</span></button>`; }).join("")}</div></div>`:""}
      <div class="err" id="serr"></div>
      <div class="acts">${o.bas?`<button type="button" class="btn danger" data-act="osil" data-id="${id}" style="margin-right:auto">Planı sil</button>`:""}<button type="button" class="btn" data-close>Kapat</button><button class="btn pri">Kaydet</button></div>`,
    fd=>{ const bas = fd.get("bas"); if(!bas) return sheetErr("Başlangıç tarihini seç.");
      setOdeme(id, z=>{ const degisti = z.bas !== bas || (z.periyot||"ay") !== fd.get("periyot"); z.bas = bas; z.tutar = num(fd.get("tutar")); z.periyot = fd.get("periyot"); delete z.taslak; if(degisti && z.odenen){ const v = new Set(vadeler(z)); Object.keys(z.odenen).forEach(d=>{ if(!v.has(d)) delete z.odenen[d]; }); } });
      closeSheet(); render(); toast("Ödeme planı kaydedildi"); }); }
  if(kind==="bdeneme") return sheet(`<h3>Deneme başvurusu</h3>
      <p class="muted small" style="margin:-6px 0 0">Süreci kendi üzerinde denemek için. Kendi telefon numaranı yazarsan WhatsApp mesajları sana (“Kendime mesaj”) gider.</p>
      <label class="f">Ad soyad<input type="text" name="ad" id="bd-ad" value="Deneme Öğrenci"></label>
      <label class="f">Telefon<input type="tel" name="tel" id="bd-tel" placeholder="05xx xxx xx xx"></label>
      <div class="err" id="serr"></div><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri">Oluştur</button></div>`,
    fd=>{ const ad = String(fd.get("ad")).trim(), tel = String(fd.get("tel")).trim(); if(!ad || waNo(tel).length<11) return sheetErr("Ad ve geçerli bir telefon gir.");
      const id = uid(); S.notifs.set(id, {type:"basvuru", at:nowISO(), read:true, deneme:true, name:ad, tel, alan:"Sayısal", hizmet:"Birebir Koçluk - 1000₺ / Ay", cevaplar:[{s:"İsim Soyisim", c:ad},{s:"Telefon Numaranız", c:tel}]});
      persistDoc("notifs", id, 0); closeSheet(); S.btab="aktif"; render(); toast("Deneme başvurusu oluşturuldu"); });
  if(kind==="gplan"){ const gid = el.dataset.id, g0 = gid ? (gid.startsWith("v:") ? gunGorusme(gid.split(":")[2]).find(x=>x.id===gid) : {...S.gorus.get(gid), id:gid}) : null;
    const bid = el.dataset.bid || g0?.bid || "", d0 = g0?.tarih || el.dataset.d || S.gday || today();
    const dl = gunGorusme(d0).filter(x=>x.durum!=="iptal"), sonra = dl.some(x=>x.saat) ? toHm(Math.max(...dl.filter(x=>x.saat).map(x=>hmTo(x.saat)+(x.sure||15)))) : "18:00";
    const kisi = g0 ? (g0.sid || "") : (el.dataset.sid && S.students.has(el.dataset.sid) ? el.dataset.sid : ""), ilk = g0 ? g0.tur==="ilk" : (!!bid || (!!kisi && !gorusmesiVar(kisi)));
    return sheet(`<h3>${g0?"Görüşmeyi düzenle":"Görüşme ekle"}</h3>
      <label class="f">Kiminle<select name="kim" id="go-kim">${bid||(g0&&!g0.sid)?"":""}<option value="">Yeni öğrenci (ilk görüşme)</option>${sortedStudents().map(([id,x])=>`<option value="${id}" ${kisi===id?"selected":""}>${esc(x.name)}</option>`).join("")}</select></label>
      <label class="f" id="go-adw" ${kisi?"hidden":""}>Ad soyad<input type="text" name="ad" id="go-ad" value="${esc(g0&&!g0.sid?g0.ad:(el.dataset.ad||""))}" placeholder="ör. Ahmet Yılmaz"></label>
      <div class="two"><label class="f">Tarih<input type="date" name="tarih" id="go-tarih" value="${d0}"></label><label class="f">Saat<input type="time" name="saat" id="go-saat" step="300" value="${esc(g0?.saat||sonra)}"></label></div>
      <div class="two"><label class="f">Süre<select name="sure" id="go-sure">${[15,30,45,60].map(m=>`<option value="${m}" ${(g0?.sure||(ilk||!kisi?SURE_ILK:SURE_SEANS))===m?"selected":""}>${m} dk</option>`).join("")}</select></label>
        <label class="f">Tür<select name="tur" id="go-tur"><option value="seans" ${!ilk&&kisi?"selected":""}>Seans</option><option value="ilk" ${ilk||!kisi?"selected":""}>İlk görüşme</option></select></label></div>
      ${g0&&(g0.sanal||g0.kaynak==="duzen")?`<div class="f" id="go-tekw">Değişiklik<div class="seg"><label class="segr"><input type="radio" name="kapsam" value="hep" ${g0.tek?"":"checked"}><span>Bundan sonra hep</span></label><label class="segr"><input type="radio" name="kapsam" value="hafta" ${g0.tek?"checked":""}><span>Sadece bu hafta</span></label></div></div>`
        : !g0 ? `<label class="inline" id="go-tekw" ${kisi?"":"hidden"}><input type="checkbox" name="tekrar" id="go-tekrar">Her hafta bu gün ve saatte (haftalık düzen)</label>` : ""}
      <label class="f">Not<input type="text" name="not" id="go-not" value="${esc(g0?.not||"")}" placeholder="ör. deneme analizi yapılacak"></label>
      ${g0?`<div class="f">Durum<div class="seg">${[["planli","Planlı"],["yapildi","Yapıldı"],["gelmedi","Gelmedi"],["iptal","İptal"]].map(([k,l])=>`<label class="segr"><input type="radio" name="durum" value="${k}" ${g0.durum===k?"checked":""}><span>${l}</span></label>`).join("")}</div></div>`:""}
      <div class="err" id="serr"></div>
      ${g0 && g0.sid && S.students.has(g0.sid) && g0.tur!=="ilk" ? `<div style="border-top:1px solid var(--line);margin-top:12px;padding-top:10px"><p class="faint small" style="margin:0 0 6px">Bu öğrenciyle başkası görüşüyorsa seanslarını takviminden kaldırabilirsin; programı ve diğer her şeyi aynen devam eder.</p><button type="button" class="btn sm" data-act="gorusmesiz" data-v="${esc(g0.sid)}">${icon("x","xs")} Bu öğrenciyi görüşmelerden çıkar</button></div>` : ""}
      <div class="acts">${g0&&!g0.sanal?`<button type="button" class="btn danger" data-act="gsil" data-id="${gid}" style="margin-right:auto">Sil</button>`:""}<button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri">Kaydet</button></div>`,
    fd=>{ const kim = fd.get("kim"), ad = String(fd.get("ad")||"").trim(), tarih = fd.get("tarih"), saat = fd.get("saat"), sure = +fd.get("sure"), tur = fd.get("tur"), not = String(fd.get("not")||"").trim();
      if(!kim && !ad) return sheetErr("Kiminle görüşeceğini seç ya da adını yaz."); if(!tarih || !saat) return sheetErr("Tarih ve saati seç.");
      if(!g0 && kim && fd.get("tekrar")){ setDuzen(kim, {gun:dIdx(tarih), saat, sure, bas:monday(tarih)}); if(not){ gorusSet("v:"+kim+":"+tarih, g=>{ g.not = not; }); } }
      else if(g0 && fd.get("kapsam")==="hep" && kim){ const eski = duzenOf(kim)||{}, gunDegisti = dIdx(tarih)!==dIdx(g0.tarih);
        setDuzen(kim, {...eski, saat, sure, gun: dIdx(tarih), bas: eski.bas || monday(g0.tarih), degis: monday(tarih)}); /* düzenlenen görüşmenin günü sabitlenir: saat değişince başka güne kaymaz */
        if(!g0.sanal) gorusSet(gid, g=>{ Object.assign(g, {tarih, saat, sure, not, durum:fd.get("durum")||g.durum||"planli"}); delete g.tek; delete g.aktar; });
        else if(not || (fd.get("durum")||"planli")!=="planli" || gunDegisti) gorusSet(gid, g=>{ Object.assign(g, {tarih, saat, sure, not, durum:fd.get("durum")||"planli"}); delete g.aktar; }); }
      else if(g0){ gorusSet(gid, g=>{ Object.assign(g, {sid:kim||null, ad:kim?S.students.get(kim)?.name:ad, tarih, saat, sure, tur, not, durum:fd.get("durum")||g.durum||"planli"}); if(bid) g.bid = bid; delete g.aktar;
          if(g.kaynak==="duzen" && fd.get("kapsam")==="hafta" && (saat!==g0.saat || sure!==(g0.sure||SURE_SEANS))) g.tek = true; }); }
      else { const nid = uid(); S.gorus.set(nid, {sid:kim||null, ad:kim?S.students.get(kim)?.name:ad, tarih, saat, sure, tur, not, durum:"planli", ...(bid?{bid}:{})}); persistDoc("gorusmeler", nid, 0); }
      S.gday = tarih; closeSheet(); if(!["basvuru","detay"].includes(S.view)) S.view = "gorusme"; render(); toast("Görüşme kaydedildi"); }); }
  if(kind==="duzen"){ const gunOpt = v => GUN.map((g,i)=>`<option value="${i}" ${v===i?"selected":""}>${g}</option>`).join("");
    return sheet(`<h3>Haftalık düzen</h3><p class="muted small" style="margin:-6px 0 0">Her hafta, geçen hafta ayarladığın gün ve saatte görüşme olur. Burada değiştirirsen sonraki haftalar da öyle devam eder. Saati boş bırakılan öğrenci takvime gelmez.</p>
      <div class="dzlist">${sortedStudents().filter(([id])=>!gorusmesiz(id)).map(([id,x])=>{ const z = duzenOf(id)||{}; return `<div class="dzrow"><b>${esc(x.name)}</b><select name="g_${id}" aria-label="${esc(x.name)} günü">${gunOpt(gecerliGun(id))}</select>${isWA(x)?`<span class="dzwa">${icon("chat","xs")} Rapor</span>`:`<input type="time" step="300" name="s_${id}" value="${esc((sonSaat(id, today())||{}).saat||z.saat||"")}" aria-label="${esc(x.name)} saati">`}</div>`; }).join("") || `<div class="empty">Henüz öğrenci yok.</div>`}</div>
      <div class="err" id="serr"></div><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri">Kaydet</button></div>`,
    fd=>{ let n = 0; const w = monday(today());
      for(const [id,x] of sortedStudents().filter(([id])=>!gorusmesiz(id))){ const g = fd.get("g_"+id), sa = fd.get("s_"+id), z = duzenOf(id), gun = g==="" || g==null ? null : +g, eskiGun = gecerliGun(id), o = isWA(x) ? null : sonSaat(id, today()), eskiSaat = (o&&o.saat) || z?.saat || "";
        if(isWA(x)){ if(gun!==eskiGun || (z?.gun??null)!==gun){ setDuzen(id, gun==null ? null : {gun, bas:z?.bas||w}); n++; } continue; }
        if(!sa){ if(z){ setDuzen(id, null); n++; } continue; }
        if(!z || gun!==eskiGun || sa!==eskiSaat || (z.gun??null)!==gun || z.saat!==sa){ setDuzen(id, {...(z||{}), gun, saat:sa, sure:z?.sure||SURE_SEANS, bas:z?.bas||w}); n++; } }
      closeSheet(); render(); toast(n?`${n} öğrencinin düzeni güncellendi`:"Değişiklik yok"); }); }
  if(kind==="wa"){ const sid = el.dataset.sid, x = S.students.get(sid); if(!x) return;
    const g = sonrakiGorusme(sid);
    return sheet(`<h3>${esc(x.name)} · WhatsApp</h3>
      <label class="f">Telefon<input type="tel" name="tel" id="wa-tel" value="${esc(x.tel||"")}" placeholder="05xx xxx xx xx"></label>
      ${g?`<p class="small muted" style="margin:-4px 0 0">Sonraki görüşme: <b style="color:var(--fg)">${GUN[dIdx(g.tarih)]} ${g.saat||""}</b></p>`:""}
      <div class="f">Hazır mesajlar<div class="walist">${wmesajlar().map((m,i)=>`<button type="button" class="wam" data-act="wagonder" data-i="${i}" data-sid="${sid}">${esc(waDoldur(m, sid))}</button>`).join("")}</div></div>
      <label class="f">Ya da kendin yaz<textarea name="serbest" id="wa-serbest" rows="2" placeholder="Mesajın…"></textarea></label>
      <div class="err" id="serr"></div><div class="acts"><button type="button" class="btn" data-close>Kapat</button><button class="btn pri">Yazdığımı gönder</button></div>`,
    fd=>{ const t = String(fd.get("serbest")||"").trim(); if(!t) return sheetErr("Bir mesaj yaz ya da hazır mesajlardan birine dokun."); waAc(sid, t); }); }
  if(kind==="tema") return sheet(`<h3>Görünüm</h3>
    <div class="f">Mod<div class="seg">${[["system","Otomatik"],["light","Açık"],["dark","Koyu"]].map(([k,l])=>`<button type="button" data-act="mode" data-v="${k}" aria-pressed="${THEME.mode===k}">${l}</button>`).join("")}</div></div>
    <label class="inline"><input type="checkbox" id="sesAcik" ${SES.acik?"checked":""}>Ses efektleri (dokunma ve görev tamamlama sesleri)</label>
    <div class="f">Tema rengi<div class="swatch">${[["green","#1E9E4A","Yeşil"],["blue","#2563EB","Mavi"],["red","#DC2F3C","Kırmızı"]].map(([k,c,l])=>`<button type="button" class="sw" style="background:${c}" data-act="accent" data-v="${k}" aria-pressed="${THEME.accent===k}" aria-label="${l}">${THEME.accent===k?icon("check","sm"):""}</button>`).join("")}</div></div>
    <div class="acts"><button type="button" class="btn" data-close>Kapat</button></div>`);
  if(kind==="veli") return veliSheet(s);
  if(kind==="hkarne") return hkarneSheet();
  if(kind==="hikaye") return hikayeSheet();
  if(kind==="hky") return hkySheet();
  if(kind==="sinav") return sheet(`<h3>YKS tarihi</h3>
    <label class="f">Sınav tarihi<input type="date" name="d" id="m-exam" value="${S.settings.examDate}"></label>
    <label class="inline"><input type="checkbox" name="t" id="m-tah" ${S.settings.tahmini?"checked":""}>ÖSYM henüz açıklamadı (tahmini)</label>
    <div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri">Kaydet</button></div>`,
    fd=>{ Object.assign(S.settings,{examDate:fd.get("d")||S.settings.examDate, tahmini:!!fd.get("t")}); saveSettings(); closeSheet(); render(); });
  if(kind==="otekle"){ const d = el.dataset.date || today(); if(!el.dataset.mod){ S.otDers = "kar"; S.otMod = "sure"; } S.otGun = d; const simd = new Date(), son = d===today() ? `${String(simd.getHours()).padStart(2,"0")}:${String(Math.floor(simd.getMinutes()/5)*5).padStart(2,"0")}` : "18:00";
    const [sh, sm] = son.split(":").map(Number), bas = `${String(Math.max(0, sh-1)).padStart(2,"0")}:${String(sm).padStart(2,"0")}`;
    const mod = S.otMod || "sure"; /* koç: "Karışık" önde ve hazır seçili; "Sadece süre" önde */
    return sheet(`<h3>Çalışma ekle · ${GUN[dIdx(d)]}, ${shortDate(d)}</h3>
      <p class="muted small" style="margin:-6px 0 0">Kronometreyi açmayı unuttuysan buradan ekle; günün toplamına eklenir.</p>
      <div class="seg">${[["sure","Sadece süre"],["aralik","Saat aralığı"]].map(([k,l])=>`<button type="button" data-act="otmod" data-v="${k}" aria-pressed="${mod===k}">${l}</button>`).join("")}</div>
      <div class="f"><span>Ders</span><div class="pills">${["kar", ...GDERS].map(k=>`<button type="button" class="btn sm ${S.otDers===k?"pri":""}" data-act="otders" data-v="${k}"><i class="otnok" style="background:${dRenk(k)}"></i>${k==="kar"?"Karışık":GDERS_K[k]}</button>`).join("")}</div></div>
      ${mod==="sure" ? `<div class="two"><label class="f">Saat<input type="number" name="h" min="0" max="16" inputmode="numeric" placeholder="0"></label><label class="f">Dakika<input type="number" name="m" min="0" max="59" step="5" inputmode="numeric" placeholder="0"></label></div>
        <div class="pills">${[30,60,90,120].map(x=>`<button type="button" class="btn sm" data-act="otq" data-v="${x}">+${fmtMin(x)}</button>`).join("")}</div>
        <p class="faint small" style="margin:0">Saatini bilmiyorsan bu yeterli; kadranın halkasında değil, altında görünür.</p>`
      : `<div class="two"><label class="f">Başladım<input type="time" name="bas" value="${bas}" step="300"></label><label class="f">Bitirdim<input type="time" name="bit" value="${son}" step="300"></label></div><p class="faint small" style="margin:0">Kadranda o saatlere taralı olarak çizilir.</p>`}
      <div class="err" id="serr"></div><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri">Ekle</button></div>`,
    fd=>{ const h = mod==="sure" ? oturumSureEkle(d, (num(fd.get("h"))||0)*60 + (num(fd.get("m"))||0), S.otDers) : oturumEkle(d, String(fd.get("bas")||""), String(fd.get("bit")||""), S.otDers);
      if(h) return sheetErr(h); closeSheet(); render(); toast("Çalışma eklendi"); }); }
  if(kind==="sure"){ const d = el.dataset.date, cur = Math.round(minutes(s, d, false)); /* bekleyen kronometre kaydı dahil */
    return sheet(`<h3>Çalışma süresi · ${GUN[dIdx(d)]}, ${shortDate(d)}</h3>
      <p class="muted small" style="margin:-6px 0 0">Bu günün toplam çalışma süresini yaz. Kronometreyle kaydedilen süre de buna dahildir.</p>
      <div class="two"><label class="f">Saat<input type="number" min="0" max="16" name="h" id="su-h" value="${Math.floor(cur/60)}"></label><label class="f">Dakika<input type="number" min="0" max="59" step="5" name="m" id="su-m" value="${cur%60}"></label></div>
      <div class="pills">${[30,60,90,120].map(x=>`<button type="button" class="btn sm" data-act="addq" data-v="${x}">+${fmtMin(x)}</button>`).join("")}</div>
      <div class="err" id="serr"></div><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri">Kaydet</button></div>`,
    fd=>{ const v = (num(fd.get("h"))||0)*60 + (num(fd.get("m"))||0); if(v<0||v>16*60) return sheetErr("0 ile 16 saat arasında bir süre gir."); s.gunluk = s.gunluk||{}; const kayit = Math.max(0, v - bekGun(s, d)); /* sunucunun birazdan ekleyeceği kısım düşülür; toplam tam girilen olur */ if(kayit) s.gunluk[d]=kayit; else delete s.gunluk[d]; save(); closeSheet(); render(); toast("Çalışma süresi kaydedildi"); }); }
  if(kind==="karne") return karneSheet(s);
  if(kind==="deneme"){ const tur = S.ex, F = tur==="TYT"?TYTF:AYTF;
    return sheet(`<h3>${tur} denemesi ekle</h3>
      ${A()?"":`<label class="krnbtn"><input type="file" id="krn-file" accept="image/*,application/pdf" multiple hidden><span class="krnic">${icon("camera","sm")}</span><span><b>Karneden doldur</b><small>Sonuç karnesinin fotoğrafını ya da PDF'ini seç; konu analizi sayfasını da eklersen yanlış konular çeteleye gelir.</small></span></label>
      <div class="krnor"><span>ya da elle gir</span></div>`}
      <div class="seg">${["TYT","AYT"].map(t=>`<button type="button" data-act="dtur" data-v="${t}" aria-pressed="${tur===t}">${t}</button>`).join("")}</div>
      <div class="two"><label class="f">Yayın<input type="text" name="yayin" id="dn-yayin" placeholder="ör. 345, Limit"></label><label class="f">Tarih<input type="date" name="tarih" id="dn-tarih" value="${today()}"></label></div>
      <div class="dyrow dyhead"><span>Ders</span><span style="text-align:center">Doğru</span><span style="text-align:center">Yanlış</span><span style="text-align:right">Net</span></div>
      ${F.map(([k,n,mx])=>`<div class="dyrow" data-mx="${mx}"><span class="nm">${n}<small>${mx} soru</small></span><input type="number" inputmode="numeric" min="0" max="${mx}" name="${k}_d" id="dn-${k}-d" data-dy="${k}" aria-label="${n} doğru"><input type="number" inputmode="numeric" min="0" max="${mx}" name="${k}_y" id="dn-${k}-y" data-dy="${k}" aria-label="${n} yanlış"><span class="net num" id="net-${k}">—</span></div>`).join("")}
      <div class="sech" style="border-top:1px solid var(--line);padding-top:12px"><b>Toplam net</b><b class="num" style="font-size:22px;color:var(--ac)" id="net-tot">0</b></div>
      <p class="faint small" style="margin:0">Net = Doğru − Yanlış ÷ 4. Boş bırakılan sorular hesaba girmez.</p>
      ${(()=>{ DYK = {}; const subs = tur==="TYT" ? CURX().TYT : aytSubjects(s,false);
        return `<details class="dykw"><summary><b>Yanlış yaptığın konular</b> <span class="faint small" id="dyk-say">isteğe bağlı · çeteleye eklenir</span></summary>
        <input type="search" id="dyq" placeholder="Konu ara (ör. türev, paragraf)" autocomplete="off" aria-label="Konu ara">
        <div class="klist dyk">${subs.map(sub=>`<div class="kgrp" data-grp><div class="gh">${esc(sub.n)}</div>${sub.t.map(n=>`<div class="dykr" data-q="${esc(trLow(n+" "+sub.n))}"><span>${esc(n)}</span><button type="button" class="mini" data-act="dyk" data-k="${esc(tkey(sub.k,n))}" data-v="-1" aria-label="azalt">−</button><b class="num" data-dyn="${esc(tkey(sub.k,n))}">0</b><button type="button" class="mini" data-act="dyk" data-k="${esc(tkey(sub.k,n))}" data-v="1" aria-label="artır">+</button></div>`).join("")}</div>`).join("")}</div></details>`; })()}
      <div class="err" id="serr"></div><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri">Kaydet</button></div>`,
    fd=>{ const d = {id:uid(), tur, yayin:String(fd.get("yayin")).trim(), tarih:fd.get("tarih")||today()}; let any=false;
      for(const [k,n,mx] of F){ const D=num(fd.get(k+"_d"))||0, Y=num(fd.get(k+"_y"))||0; if(D<0||Y<0||D+Y>mx) return sheetErr(`${n}: doğru + yanlış en fazla ${mx} olabilir.`); if(D||Y) any=true; d[k]={d:D,y:Y}; }
      if(!any) return sheetErr("En az bir derste doğru veya yanlış sayısı gir.");
      const yk = Object.fromEntries(Object.entries(DYK).filter(([,n])=>n>0)); if(Object.keys(yk).length){ d.yk = yk; s.topics = s.topics||{}; Object.entries(yk).forEach(([k,n])=>{ const tp = topic(s,k); tp.y = (tp.y||0)+n; }); }
      s.denemeler = s.denemeler||[]; s.denemeler.push(d); save(); closeSheet(); render(); const yt = Object.values(yk).reduce((a,b)=>a+b,0); toast(`${tur} denemesi kaydedildi · ${fmt(totalOf(d))} net${yt?` · ${yt} yanlış çeteleye eklendi`:""}`); }); }
  if(kind==="gorusme"){ const t = (el && el.dataset && el.dataset.d) || today();
    return sheet(`<h3>Yeni görüşme</h3><p class="muted small" style="margin:-6px 0 0">Seçtiğin gün bu öğrencinin yeni hafta başı olur; program o günden itibaren 7 gün sürer. Hafta ortasındaki küçük değişiklikler için buna gerek yok, programın üstünde düzeltmen yeterli.</p>
      <label class="f">Görüşme / hafta başı günü<input type="date" name="d" id="gr-d" value="${t}"></label>
      <label class="inline"><input type="checkbox" name="kopya" id="gr-k" checked>Geçen haftanın programını aktar</label>
      <p class="faint small" style="margin:-4px 0 0">Satırlar aynı güne gelir (Çarşamba → Çarşamba). Günlük çalışma süreleri ve hedef konular da aktarılır; işaretler sıfırlanır, bugün işaretlenenler korunur.</p>
      <div class="err" id="serr"></div><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri">Yeni haftayı başlat</button></div>`,
    fd=>{ const d = fd.get("d"); if(!d) return sheetErr("Bir gün seç.");
      if((s.donem||[]).includes(d)) return sheetErr("Bu gün zaten bir hafta başı.");
      const oldStart = pStart(s,d), oldDays = [...Array(7)].map((_,i)=>addDays(oldStart,i)), oldW = (s.weeks||{})[oldStart]||{}, oldP = plan(s,oldStart);
      s.donem = [...(s.donem||[]), d].sort();
      const np = ensurePlan(s,d); let c = 0;
      if(fd.get("kopya")){
        pDays(s,d).forEach((x,i)=>{ const j = oldDays.findIndex(o=>dIdx(o)===dIdx(x)); if(j<0) return;
          const srcDate = oldDays[j], src = oldW[j]||[];
          const keepDone = srcDate===x;
          setDayTasks(s,x, src.map(t=>({id: keepDone? t.id : uid(), t:taskText(t), done: keepDone && !!t.done, doneAt: keepDone ? (t.doneAt||null) : null})));
          c += src.length;
          const sv = (oldP.saat||{})[j]; if(sv!=null && sv!=="") np.saat[i] = sv; });
        Object.entries(oldP.hedef||{}).forEach(([k,v])=>{ if(v && v.konu) np.hedef[k] = {konu:v.konu, done:false}; });
      }
      s.programYeni = nowISO();
      S.week = d; S.day = d; save(); closeSheet(); render(); toast(fd.get("kopya") ? `Yeni hafta ${GUN[dIdx(d)]} başladı · ${c} görev aktarıldı` : `Yeni hafta ${GUN[dIdx(d)]} başladı`); }); }
  if(kind==="copyday"){ const d = el.dataset.date, w = pStart(s,d);
    return sheet(`<h3>${GUN[dIdx(d)]} planını kopyala</h3><p class="muted small" style="margin:-6px 0 0">Seçtiğin günlerin planı bu günün planıyla değiştirilir. Çalışma süresi hedefi de kopyalanır.</p>
      <div class="chs">${pDays(s,w).map((x,i)=>x===d?"":`<label><input type="checkbox" name="days" id="cp-${i}" value="${x}"><span>${GUNK[dIdx(x)]} ${dNum(x)}</span></label>`).join("")}</div>
      <div class="pills"><button type="button" class="btn sm" data-act="cpsel" data-v="hafta">Hafta içi</button><button type="button" class="btn sm" data-act="cpsel" data-v="hepsi">Tümü</button></div>
      <div class="err" id="serr"></div><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri">Kopyala</button></div>`,
    fd=>{ const days = fd.getAll("days"); if(!days.length) return sheetErr("En az bir gün seç.");
      const src = dayTasks(s,d), p = ensurePlan(s,w), sv = p.saat[pIdx(s,d)];
      days.forEach(x=>{ setDayTasks(s,x, src.map(t=>({id:uid(), t:taskText(t), done:false, doneAt:null}))); if(sv!=null && sv!=="") p.saat[pIdx(s,x)] = sv; else delete p.saat[pIdx(s,x)]; });
      save(); closeSheet(); render(); toast(`${days.length} güne kopyalandı`); }); }
  if(kind==="ogrenci"){ const id = el.dataset.id, x = id ? S.students.get(id) : null, acc = id ? accountOf(id) : null, sinif = x?.sinif || "12. sınıf";
    return sheet(`<h3>${x?"Öğrenciyi düzenle":"Yeni öğrenci"}</h3>
      <label class="f">Ad soyad<input type="text" name="name" id="m-name" value="${esc(x?.name||el.dataset.name||"")}"></label>
      <div class="two"><label class="f">Sınıf<select name="sinif" id="m-sinif">${SINIFLAR.map(a=>`<option ${sinif===a?"selected":""}>${a}</option>`).join("")}</select></label>
      <label class="f">Alan<select name="alan" id="m-alan">${(pa=>ALANLAR.map(a=>`<option ${(x?x.alan===a:pa===a)?"selected":""}>${a}</option>`).join(""))(alanTahmin(el.dataset.alan))}</select></label></div>
      <label class="f" id="m-okulWrap" ${sinif==="Mezun"?"hidden":""}>Okul<input type="text" name="okul" id="m-okul" value="${esc(x?.okul||"")}"></label>
      <label class="f">Koçluk paketi<select name="paket" id="m-paket">${(()=>{ const L = cfg().paketler, waIst = /whatsapp/i.test((el.dataset.bid&&S.notifs.get(el.dataset.bid)?.hizmet)||""), sec = x ? paketOf(x).k : (waIst ? L.find(p=>p.tur==="whatsapp") : L.find(p=>p.tur!=="whatsapp"))?.k;
        return L.map(p=>`<option value="${esc(p.k)}" ${p.k===sec?"selected":""}>${esc(p.n)}${num(p.fiyat)!=null?` · ${fmtTL(p.fiyat)}`:""} (${p.tur==="whatsapp"?"ilk görüşme + haftalık rapor":"haftalık birebir seans"})</option>`).join(""); })()}</select></label>
      <label class="f">Telefon (WhatsApp)<input type="tel" name="tel" id="m-tel" value="${esc(x?.tel||(el.dataset.bid&&S.notifs.get(el.dataset.bid)?.tel)||"")}" placeholder="05xx xxx xx xx"></label>
      ${acc?`<div class="card" style="box-shadow:none"><span class="muted small">Öğrenci hesabı: <b style="color:var(--fg)">@${esc(acc.u)}</b>${x.ilkSifre?" · henüz ilk şifresini değiştirmedi":""}. </span>
        <div class="two" style="margin-top:10px"><label class="f">Yeni şifre<input type="text" id="m-np" autocomplete="off" value="123456"></label><div class="f" style="justify-content:flex-end"><button type="button" class="btn" id="m-reset">Şifreyi sıfırla</button></div></div>
        <span class="faint small">Öğrenci bir sonraki girişinde bu şifreyle girer ve kendi şifresini belirler.</span><div class="err" id="m-rerr"></div></div>`
        :`<div class="card" style="box-shadow:none;display:flex;flex-direction:column;gap:10px"><span class="muted small">${x?"Bu öğrencinin hesabı yok. Hesap açmak için “Yeni öğrenci” ile ekleyip bu kayıtla birleştirebilirsin.":"Öğrenci bu bilgilerle kendi paneline girer. İlk girişte şifresini değiştirmesi istenir."}</span>
        ${x?"":`<div class="two"><label class="f">Kullanıcı adı<input type="text" name="u" id="m-u" autocapitalize="none" autocomplete="off" placeholder="ör. ahmetguner" value="${esc(el.dataset.name?normU(el.dataset.name).replace(/[^a-z0-9]/g,"").slice(0,20):"")}"></label><label class="f">İlk şifre<input type="text" name="p" id="m-p" autocomplete="off" value="123456"></label></div>`}</div>`}
      ${x?`<label class="f">Başka bir kayıtla birleştir<select name="merge" id="m-merge"><option value="">—</option>${sortedStudents().filter(([k])=>k!==id).map(([k,y])=>`<option value="${k}">${esc(y.name)} · ${esc(y.sinif)}${y.kullanici?" · @"+esc(y.kullanici):""}</option>`).join("")}</select><span class="faint small" style="font-weight:500">Seçtiğin eski kaydın tüm verisi bu kayda taşınır ve eski kayıt silinir.</span></label>`:""}
      <div class="err" id="serr"></div>
      <div class="acts">${x?`<button type="button" class="btn danger" id="m-del" style="margin-right:auto">Öğrenciyi sil</button>`:""}<button type="button" class="btn" data-close>Vazgeç</button><button class="btn pri" data-label="${x?"Kaydet":"Ekle"}">${x?"Kaydet":"Ekle"}</button></div>`,
    async (fd, form)=>{ const name = String(fd.get("name")).trim(); if(!name) return sheetErr("Ad soyad gerekli.");
      const sn = fd.get("sinif"), okul = sn==="Mezun"?"":String(fd.get("okul")||"").trim();
      const tel = String(fd.get("tel")||"").trim(), paket = String(fd.get("paket")||paketOf(null).k);
      if(x){ Object.assign(x,{name,alan:fd.get("alan"),sinif:sn,okul,tel,paket});
        const mg = fd.get("merge");
        if(mg && S.students.has(mg)){ const o = S.students.get(mg);
          x.topics = {...o.topics, ...x.topics}; x.denemeler = [...(o.denemeler||[]), ...(x.denemeler||[])];
          const own = {...(x.gunluk||{})}; x.gunluk = {...(o.gunluk||{})}; Object.entries(own).forEach(([d,m])=>x.gunluk[d]=(x.gunluk[d]||0)+m);
          x.weeks = {...(o.weeks||{}), ...(x.weeks||{})}; x.plan = {...(o.plan||{}), ...(x.plan||{})}; x.kitaplar = {...(o.kitaplar||{}), ...(x.kitaplar||{})}; x.hocalar = {...(o.hocalar||{}), ...(x.hocalar||{})}; x.sbAd = {...(o.sbAd||{}), ...(x.sbAd||{})};
          x.donem = [...new Set([...(o.donem||[]), ...(x.donem||[])])].sort();
          x.baslangic = o.baslangic; x.hedef = o.hedef; x.koctanNot = x.koctanNot || o.koctanNot;
          const on = S.cnotes.get(mg)?.not, xn = S.cnotes.get(id)?.not; if(on || xn){ S.cnotes.set(id, {not:[on, xn].filter(Boolean).join("\n")}); persistDoc("coachNotes", id, 0); }
          S.students.delete(mg); persistDoc("students", mg, 0); S.cnotes.delete(mg); persistDoc("coachNotes", mg, 0);
          toast("Kayıtlar birleştirildi"); }
        persistDoc("students", id); closeSheet(); render(); return; }
      const u = normU(fd.get("u")), p = String(fd.get("p")||"");
      if(!u) return sheetErr("Kullanıcı adı gerekli.");
      if(!/^[a-z0-9._-]{3,20}$/.test(u) || u===ADMIN_U) return sheetErr("Kullanıcı adı 3–20 karakter; harf, rakam, . _ - olabilir.");
      if(p.length<6) return sheetErr("Şifre en az 6 karakter olmalı.");
      const btn = form.querySelector(".btn.pri"); btn.disabled = true; btn.textContent = "Hesap açılıyor…";
      try{ const nid = await createStudentAccount(u, p);
        S.students.set(nid, {...blank({name,alan:fd.get("alan"),sinif:sn,okul,kullanici:u}), ilkSifre:true, paket, ...(tel?{tel}:{})}); persistDoc("students", nid, 0);
        const bid = el.dataset.bid;
        if(bid && S.notifs.has(bid)){ const bn = S.notifs.get(bid); bSet(bid, z=>{ z.durum="ogrenci"; z.sid=nid; });
          S.gorus.forEach((g,gid)=>{ if(g.bid===bid && !g.sid){ S.gorus.set(gid, {...g, sid:nid, ad:name}); persistDoc("gorusmeler", gid, 0); } });
          const tl = num(String(bn.hizmet||"").replace(/\./g,"").match(/(\d{3,6})\s*₺/)?.[1]); const t0 = today();
          setOdeme(nid, z=>Object.assign(z, {bas:t0, tutar:tl, periyot:"ay", odenen:{[t0]:{t:t0, tutar:tl}}})); }
        S.cur=nid; S.view="detay"; S.dtab="ozet"; closeSheet(); render(); toast(`Hesap açıldı · @${u} · ilk şifre ${p}${bid?" · ödeme takibi bugünden başladı":""}`); }
      catch(e){ btn.disabled=false; btn.textContent="Ekle"; sheetErr(authMsg(e)); }
    });
  }
}
function wireSheetExtras(){
  const del = document.getElementById("m-del");
  if(del) del.addEventListener("click", ()=>{
    if(!del.dataset.armed){ del.dataset.armed="1"; del.textContent="Tüm verisi silinsin mi? Onayla"; return; }
    const id = S.cur; del.disabled = true; del.textContent = "Siliniyor…";
    callFn("ogrenciSil", {uid:id}).then(()=>{ S.students.delete(id); S.cnotes.delete(id); S.cur=null; S.view="ogrenciler"; closeSheet(); render(); toast("Öğrenci ve giriş hesabı silindi"); })
      .catch(e=>{ console.warn(e); S.students.delete(id); persistDoc("students", id, 0); S.cnotes.delete(id); persistDoc("coachNotes", id, 0); S.cur=null; S.view="ogrenciler"; closeSheet(); render(); toast("Öğrenci kaydı silindi (giriş hesabı silinemedi)"); });
  });
  const rs = document.getElementById("m-reset");
  if(rs) rs.addEventListener("click", ()=>{
    const p = $("#m-np").value.trim(), err = t => { $("#m-rerr").textContent = t; };
    if(p.length < 6) return err("Şifre en az 6 karakter olmalı.");
    rs.disabled = true; rs.textContent = "Sıfırlanıyor…"; err("");
    callFn("sifreSifirla", {uid:S.cur, sifre:p}).then(()=>{ toast(`Şifre sıfırlandı · yeni şifre ${p}`); rs.textContent = "Sıfırlandı ✓"; const x = S.students.get(S.cur);
        if(x){ x.ilkSifre = true; if(x.tel){ const t = girisMesaj(x).replace("🔑 İlk şifren: 123456", `🔑 Yeni şifren: ${p}`).replace("Zekacademy koçluk uygulaman hazır!", "Şifreni sıfırladım."); rs.insertAdjacentHTML("afterend", `<a class="btn sm pri" style="margin-top:6px" href="${esc(waLink(x.tel, t))}" target="_blank" rel="noopener">${icon("chat","xs")} Yeni şifreyi WhatsApp’tan gönder</a>`); } } })
      .catch(e=>{ rs.disabled = false; rs.textContent = "Şifreyi sıfırla"; err(e && e.message ? e.message : "Sıfırlanamadı, tekrar dene."); });
  });
}
function updateNets(){
  let tot=0; document.querySelectorAll("#sheetForm .dyrow[data-mx]").forEach(r=>{ const [d,y]=r.querySelectorAll("input"); const D=num(d.value)||0, Y=num(y.value)||0, mx=+r.dataset.mx; const n = D-Y/4; const out=r.querySelector(".net"); if(d.value===""&&y.value===""){ out.textContent="—"; } else { out.textContent = fmt(n); out.style.color = D+Y>mx ? "var(--bad)" : ""; tot+=n; } });
  const t=$("#net-tot"); if(t) t.textContent = fmt(tot);
}

/* ---------- Etkileşim ---------- */
/* Geri al / ileri al (⌘Z, ⇧⌘Z): öğrenci kaydındaki her değişiklik; art arda yazma tek adım sayılır */
const HIST = {};
function mutate(fn){ const s = st(); if(!s) return; const id = sid(), once = A() ? JSON.stringify(s) : null, onceBit = konuBitler(s); fn(s); konuBitTarih(s, onceBit);
  if(once && once !== JSON.stringify(s)){ const h = HIST[id] = HIST[id] || {u:[], r:[], t:0}, now = Date.now(); if(now - h.t > 900 || !h.u.length){ h.u.push(once); if(h.u.length > 150) h.u.shift(); } h.t = now; h.r = []; geriDurum(); }
  save(); }
/* Konu bitirme tarihi: konu "bitti" durumuna geçtiği gün topics[k].bitAt yazılır (haftalık karnede "bu hafta bitirdiği konular") */
function konuBitler(s){ const o = new Set(); Object.entries(s.topics||{}).forEach(([k,t])=>{ if(topicScore(t)>=1) o.add(k); }); return o; }
function konuBitTarih(s, once){ Object.entries(s.topics||{}).forEach(([k,t])=>{ if(!t) return; const bitti = topicScore(t)>=1;
  if(bitti && !once.has(k) && !t.bitAt) t.bitAt = today(); else if(!bitti && t.bitAt) delete t.bitAt; }); }
function geriDurum(){ const h = HIST[sid()] || {u:[], r:[]}; document.querySelectorAll("[data-act=geri]").forEach(b=>b.disabled = !h.u.length); document.querySelectorAll("[data-act=ileri]").forEach(b=>b.disabled = !h.r.length); }
function geriAl(ileri){ if(!A() || !st()) return; const id = sid(), h = HIST[id]; const src = h && (ileri ? h.r : h.u), dst = h && (ileri ? h.u : h.r);
  if(!src || !src.length){ toast(ileri ? "İleri alınacak işlem yok" : "Geri alınacak işlem yok"); return; }
  dst.push(JSON.stringify(st())); S.students.set(id, JSON.parse(src.pop())); h.t = 0; save(); if($("#layer .ov")) closeSheet(); render(); geriDurum(); toast(ileri ? "İleri alındı" : "Geri alındı"); }
const topic = (s,k) => s.topics[k] || (s.topics[k] = {});
function toast(t){ document.querySelectorAll(".toast").forEach(x=>x.remove()); const el=document.createElement("div"); el.className="toast"; el.textContent=t; document.body.appendChild(el); setTimeout(()=>el.remove(),2200); }

document.addEventListener("click", e=>{
  const b = e.target.closest("[data-act]"); if(!b || b.tagName==="SELECT" || b.tagName==="INPUT") return;
  const a = b.dataset.act, v = b.dataset.v;
  if(A() && b.closest("#settingsPage") && onSettingClick(a, b)) return;
  if(a && a.startsWith("sz") && szAct(a, b, v)) return;
  if(a && a.startsWith("msg") && msgAct(a, b, v)) return;
  if(a==="kmkeposta" && A()){ const x = (KMK.ogr||[]).find(o => o.id === b.dataset.id); if(!x) return;
    (async () => { try{ const r = await isTakip(callFn("kampYonet", {uid:x.id, islem:"eposta"})); if(KMK.sip[x.siparis]) KMK.sip[x.siparis].epostaGitti = true; toast(`Giriş e-postası gönderildi: ${r && r.eposta || ""}`); render(true); }catch(e){ toast("Gönderilemedi: " + (e.message || "tekrar dene")); } })(); return; }
  if(a==="kmkwa" && A()){ const x = (KMK.ogr||[]).find(o => o.id === b.dataset.id); if(x && !x.hosgeldin){ x.hosgeldin = nowISO(); updateDoc(doc(fdb,"kamp",x.id), {hosgeldin:x.hosgeldin}).catch(e => console.warn("hoşgeldin", e)); setTimeout(() => render(true), 300); } return false; }
  if(a==="kmkfatura" && A()){ kmkFaturaIndir(); return; }
  if(a==="kmksat" && A()){ if(b.dataset.v==="test") KMK.satisTest = !KMK.satisTest; else KMK.satisHepsi = true; render(true); return; }
  if(a==="kmkf" && A()){ KMK.f = b.dataset.v || ""; render(true); return; }
  if(a==="kmkfoydurum" && A()){ KMK.foyVar = null; kmkFoyDurum(); render(true); return; }
  if(a && a.startsWith("kmk") && A()){ if(a==="kmkyenile"){ KMK.prog = null; KMK.ogr = null; KMK.satis = undefined; kmkYukle(); render(); } else if(a==="kmkekle") kmkEkleSheet(); else if(a==="kmkdetay"){ closeSheet(); KMK.sec = b.dataset.id; KMK.gecmisV = null; S.view = "kmogr"; render(); window.scrollTo(0,0); } else if(a==="kmkduzenle") kmkDuzenle(b.dataset.id); else if(a==="kmkgun") kmkGunBilgi(b.dataset.id, +b.dataset.v); else if(a==="kmkis") kmkIslem(b.dataset.id, b.dataset.v, b.dataset.d); return; }
  if(a==="apidetay" && A()){ apiDetay(); return; }
  if(a==="kacaksil" && A()){ const uid = b.dataset.id, nid = b.dataset.n; sheet(`<h3>Kaçak hesabı sil</h3><p class="muted">Bu hesap senin açmadığın bir kayıt. Silersen giriş yapamaz.</p><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button type="submit" class="btn pri">Sil</button></div>`, async ()=>{ closeSheet(); try{ await callFn("ogrenciSil", {uid}); if(nid && S.notifs.has(nid)) await deleteDoc(doc(fdb,"notifs",nid)); toast("Hesap silindi"); }catch(e){ toast("Silinemedi: " + (e.message||"")); } }); return; }
  if(a==="kdoneri"){ kdGonder(v); return; }
  if(a==="kysesbasla" && A()){ kySesBasla(); return; }
  if(a==="kysesgonder" && A()){ kySesBitir(true); return; }
  if(a==="kysesiptal" && A()){ kySesBitir(false); return; }
  if(a==="kysekme" && A()){ KY.sekme = v; render(); return; }
  if(a==="kyac" && A()){ closeSheet(); if(KYSES.kayit) kySesBitir(false); KY.uid = v; S.view = "yahyaogr"; render(); window.scrollTo(0, document.body.scrollHeight); return; }
  if(a==="kdtemizle"){ kdYukle(); KD.m = []; KD.kalan = null; kdKaydet(); render(); return; }
  if(a && a.startsWith("km") && kmAct(a, b, v)) return;
  if(a==="aiekhak" && A()){ aiEkHak(b.dataset.id); return; }
  if(a==="aipyenile" && A()){ aipYukle(); render(); return; }
  switch(a){
    case "arole": S.authRole=v; if(v==="student" && S.auth==="admin") S.auth="login"; renderAuth(); break;
    case "amode": S.auth=v; S.sifreTalepOk = false; renderAuth(); window.scrollTo(0,0); break;
    case "install": doInstall(); break;
    case "adresKopya": { const u = location.origin + "/"; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast("Adres kopyalandı. Chrome'u açıp adres çubuğuna yapıştır."), () => toast(u)); break; }
    case "logout": if(window.ZK_ONZ){ onzKapat(); break; } logout(); break;
    case "onzac": onzAc(); break;
    case "onzkapat": onzKapat(); break;
    case "pushon": enablePush(); break;
    case "go": DF.acik = false; DFT.acik = false; if(HT.foy && v!=="hizli"){ HT.foy = null; HT.hedef = null; } S.view=v; if(v==="socoz"){ szKullanimYukle(); if(!SZ.data) szGecmisYukle(SZG.ay || undefined); } if(v==="mesaj") setTimeout(()=>msgAsagi("auto"), 50); if(v==="aipanel") aipYukle(); if(v==="havuz") havuzAc(); if(v==="hizli") htAc(); if(v==="program"){ S.pmode="gun"; S.day=today(); S.week= st() ? curStart(st()) : monday(new Date()); if(!A() && st()){ const x=st(); if(x.programYeni && x.programYeni>(x.programSeen||"")){ x.programSeen=x.programYeni; save(); } } } closeSheet(); render(); window.scrollTo(0,0); break;
    case "bell": S.view="bildirim"; render(); window.scrollTo(0,0); break;
    case "open": if(!b.dataset.id) break; S.cur=b.dataset.id; S.week=curStart(st()); S.view="detay"; S.dtab="ozet"; render(); window.scrollTo(0,0); break;
    case "dtab": S.dtab=v; if(v==="program"){ S.pmode="gun"; S.day=today(); S.week=curStart(st()); } render(); break;
    case "pmode": S.pmode=v; render(); break;
    case "day": S.day=v; S.pmode="gun"; render(); break;
    case "hgun": { const x = st(); S.view = "program"; S.pmode = "gun"; S.day = v; if(x) S.week = curStart(x); render(); window.scrollTo(0,0); break; }
    case "wk": { const d=+b.dataset.d, x=st(); S.week = d<0 ? pPrev(x,S.week) : d>0 ? pNext(x,S.week) : curStart(x); S.day = d ? S.week : today(); render(); break; }
    case "ex": S.ex=v; S.mx = v==="AYT" ? 2 : 1; render(); break;
    case "odulkapat": try{ localStorage.setItem(v, "1"); }catch(e){} render(); break;
    case "odulgor": try{ localStorage.setItem(v, "1"); }catch(e){} S.view = "grup"; render(); window.scrollTo(0,0); break;
    case "kvekle": kvEkle(); break;
    case "kvoyn": { const x = kvListe(st()).find(y=>y.id===v); if(x) kvOynat(x); break; }
    case "kvsil": mutate(x=>{ x.kvid = kvListe(x).filter(y=>y.id!==v); }); save(); render(); toast("Listeden çıkarıldı"); break;
    case "dersac": S.dsk=v; S.dsf="tum"; S.view="dersd"; render(); window.scrollTo(0,0); break;
    case "dsf": S.dsf=v; render(); break;
    case "hvd": havuzDers(v); break;
    case "hvk": havuzKonu(v); break;
    case "hvg": HV.konu = null; render(); window.scrollTo(0,0); break;
    case "hvz": HV.zor = v; render(true); break;
    case "hvs": if(!HV.sec.has(b.dataset.id)){ HV.sec.set(b.dataset.id, v); HV.ac.add(b.dataset.id); render(true); } break;
    case "hvr": HV.sec.delete(b.dataset.id); HV.ac.delete(b.dataset.id); render(true); break;
    case "hvb": { HV.zor = "tum"; render(true); const e = document.getElementById("hvq-"+b.dataset.id); if(e){ e.scrollIntoView({behavior:"smooth", block:"start"}); e.classList.add("hvvurgu"); setTimeout(()=>e.classList.remove("hvvurgu"), 1600); } break; }
    case "hvc": { HV.ac.has(b.dataset.id) ? HV.ac.delete(b.dataset.id) : HV.ac.add(b.dataset.id); render(true); } break;
    case "hvyeni": HV.hata = ""; havuzAc(); render(); break;
    case "htd": HT.ders = v; HT.hedef = null; render(); window.scrollTo(0,0); break;
    case "htk": htHedef(v); break;
    case "htg": if(HT.foy){ const f = HT.foy; HT.foy = null; HT.hedef = null; S.view = f.don || "kprogram"; render(); window.scrollTo(0, f.y||0); break; } HT.hedef = null; render(); window.scrollTo(0,0); break;
    case "htgit": htGit(v); break;
    case "htkitap": htKitap(b.dataset.kod, v); break;
    case "htyeni": HT.hata = ""; htAc(); render(); break;
    case "konud": konuDetaySheet(b.dataset.k); break;
    case "kdsay": { const f=b.dataset.f, k=b.dataset.k; let yeni=0; mutate(s=>{ const t=topic(s,k); t[f]=Math.max(0,(t[f]||0)+(+b.dataset.d)); yeni=t[f]; }); const el=$("#kd-"+f); if(el) el.textContent=yeni; render(true); break; }
    case "kdsb": { const f=b.dataset.f, k=b.dataset.k; let on=false; mutate(s=>{ const t=topic(s,k); t[f]=!t[f]; on=t[f]; }); b.setAttribute("aria-pressed", String(on)); render(true); break; }
    case "aytall": S.aytAll=!S.aytAll; render(); break;
    case "mx": S.mx = +v; S.ex = +v===2 ? "AYT" : "TYT"; render(); break;
    case "odendi": { const id=b.dataset.id, d=b.dataset.d; setOdeme(id, o=>{ o.odenen = {...(o.odenen||{})}; o.odenen[d] = {t:today(), tutar:o.tutar??null}; }); render(); toast(`${S.students.get(id)?.name||""}: ${trDate(d)} ödemesi işlendi`); break; }
    case "vtog": { const id=b.dataset.id, d=b.dataset.d; setOdeme(id, o=>{ o.odenen = {...(o.odenen||{})}; if(o.odenen[d]) delete o.odenen[d]; else o.odenen[d] = {t:today(), tutar:o.tutar??null}; }); openSheet("odeme", b); render(); break; }
    case "osil": { const id=b.dataset.id; const cn = {...(S.cnotes.get(id)||{})}; cn.odeme = null; S.cnotes.set(id, cn); persistDoc("coachNotes", id, 0); closeSheet(); render(); toast("Ödeme planı silindi"); break; }
    case "otaslak": odemeTaslak(); render(); break;
    case "yazili": { const w = b.dataset.w; mutate(x=>{ const p = ensurePlan(x,w); p.yazili = !p.yazili; if(p.yazili && !p.yazilar) p.yazilar = []; }); render(); toast(plan(st(),w).yazili?"Bu hafta yazılı haftası olarak işaretlendi":"Yazılı haftası kaldırıldı"); break; }
    case "yzekle": { const w = b.dataset.w, ders = ($("#yz-ders").value||"").trim(), tarih = $("#yz-tarih").value; if(!ders){ toast("Ders adını yaz"); break; } mutate(x=>{ const p = ensurePlan(x,w); p.yazilar = [...(p.yazilar||[]), {ders, tarih}]; }); render(); setTimeout(()=>{ const i=$("#yz-ders"); if(i) i.focus(); },50); break; }
    case "yzsil": { const w = b.dataset.w, i = +b.dataset.i; mutate(x=>{ const p = ensurePlan(x,w); p.yazilar = (p.yazilar||[]).filter((_,k)=>k!==i); }); render(); break; }
    case "kaydir": { const h = document.getElementById(b.dataset.hedef); if(h){ h.scrollIntoView({behavior:"smooth", block:"start"}); h.classList.remove("vurgu"); void h.offsetWidth; h.classList.add("vurgu"); } break; }
    case "git": { S.view = v; if(b.dataset.mod){ S.pmode = b.dataset.mod; const x = st(); if(x){ S.week = curStart(x); S.day = today(); } } render(); window.scrollTo(0,0);
      if(b.dataset.hedef) setTimeout(()=>{ const h = document.getElementById(b.dataset.hedef); if(h){ h.scrollIntoView({behavior:"smooth", block:"start"}); h.classList.add("vurgu"); } }, 350); break; }
    case "gday": S.gday = v; S.view = "gorusme"; render(); break;
    case "gmod": S.gsel = v; S.view = "gmod"; render(); window.scrollTo(0,0); break;
    case "gbitir": { const rid = gorusSet(b.dataset.id, g=>{ g.durum = "yapildi"; }); S.gsel = rid; S.cur = b.dataset.sid; render(); const bb = document.createElement("button"); bb.dataset.d = b.dataset.d; openSheet("gorusme", bb); break; }
    case "yedekindir": yedekIndir(); break;
    case "wagonder": waAc(b.dataset.sid, waDoldur(wmesajlar()[+b.dataset.i], b.dataset.sid)); break;
    case "gwk": S.gday = addDays(monday(S.gday||today()), +b.dataset.d); render(); break;
    case "gdurum": gorusSet(b.dataset.id, g=>{ g.durum = v; }); render(); break;
    case "gorusmesiz": gorusmesizYap(v, true); closeSheet(); render(); toast(`${(S.students.get(v)?.name||"Öğrenci")} görüşmelerden çıkarıldı`); break;
    case "gorusmeli": gorusmesizYap(v, false); render(); toast(`${(S.students.get(v)?.name||"Öğrenci")} görüşmelere geri eklendi`); break;
    case "karnepaylas": karnePaylas(); break;
    case "kitapac": S.kitapKod = v; render(); window.scrollTo(0,0); break;
    case "kitapindir": kitapIndir(b.dataset.kod, v); break;
    case "calw": S.calW = v || ""; render(); break;
    case "hkmod": S.hkMod = v; S.hkTarih = ""; openSheet("hikaye"); break;
    case "hktarih": S.hkTarih = v; openSheet("hikaye"); break;
    case "hkpaylas": hikayePaylas(); break;
    case "hkyac": if(v==="sinif-gun"){ S.hkMod = "bugun"; S.hkTarih = ""; openSheet("hikaye"); } else if(v==="sinif"){ S.hkyK = v; openSheet("hky"); } else { S.hkyK = v; openSheet("hky"); } break;
    case "hkytema": S.hkTema = v; try{ localStorage.setItem("zk-hk-tema", v); }catch(e){} openSheet("hky"); break;
    case "hkypaylas": hkyPaylas(); break;
    case "hktema": S.hkTema = v; try{ localStorage.setItem("zk-hk-tema", v); }catch(e){} openSheet("hikaye"); break;
    case "hkduzen": S.hkDuzen = v; try{ localStorage.setItem("zk-hk-duzen", v); }catch(e){} openSheet("hikaye"); break;
    case "gsil": { const id=b.dataset.id; S.gorus.delete(id); persistDoc("gorusmeler", id, 0); closeSheet(); render(); toast("Görüşme silindi"); break; }
    case "gtaslak": S.gelirTaslak = v==="1"; render(); break;
    case "brehber": rehbereKaydet(b.dataset.id); break;
    case "bonay": onayGonder(b.dataset.id); break;
    case "bmetin": metinGonder(b.dataset.id, v); break;
    case "bdurum": bSet(b.dataset.id, x=>{ x.durum = v; }); render(); toast(v==="evet"?"Evet dedi: sıradaki adım ödeme bilgisi":v==="hayir"?"Vazgeçenlere taşındı":"Aktife alındı"); break;
    case "btab": S.btab = v; render(); break;
    case "ngizle": { const n = S.notifs.get(b.dataset.id); if(n){ n.zilGizli = true; n.read = true; persistDoc("notifs", b.dataset.id, 0); } render(); toast("Bildirimden kaldırıldı · Başvurular'da duruyor"); break; }
    case "ntemizle": { if(!b.dataset.armed){ b.dataset.armed = "1"; b.textContent = "Emin misin? Tekrar dokun"; setTimeout(()=>{ if(b.isConnected){ delete b.dataset.armed; b.textContent = "Tümünü temizle"; } }, 3000); break; }
      let k = 0; [...S.notifs.entries()].forEach(([id,n])=>{ if(n.type==="basvuru"){ if(!n.zilGizli){ n.zilGizli = true; n.read = true; persistDoc("notifs", id, 0); k++; } } else { S.notifs.delete(id); deleteDoc(doc(fdb,"notifs",id)).catch(()=>{}); k++; } });
      render(); toast(`${k} bildirim temizlendi · başvurular Başvurular sayfasında duruyor`); break; }
    case "sifregonder": { const sid = b.dataset.id, yaz = b.dataset.yazilana === "1", n = [...S.notifs.values()].find(x => x.type === "sifreTalep" && x.sid === sid) || {};
      kmOnay("Yeni şifre oluşturulsun mu?", `${n.name || "Öğrencinin"} şifresi sıfırlanacak, eski şifresiyle giremez. ${n.eposta || yaz ? "Yeni şifre e-postasına gönderilecek." : "Yeni şifreyi öğrenciye sen ileteceksin."}`, "Sıfırla", async () => {
        try{ toast("Şifre sıfırlanıyor…"); const r = await callFn("sifreGonder", { uid: sid, yazilana: yaz });
          const id = "sifre_" + sid, m = S.notifs.get(id); if(m){ Object.assign(m, { bitti: nowISO(), sifre: r.sifre, epostaGitti: r.gitti, gidenEposta: r.eposta, read: true }); }
          toast(r.gitti ? `Yeni şifre ${r.sifre} · e-postayla gönderildi` : `Yeni şifre: ${r.sifre} · öğrenciye ilet`); render(); }
        catch(e){ toast("Olmadı: " + (e.message || "tekrar dene")); } }); break; }
    case "nsil": { const id=b.dataset.id; S.notifs.delete(id); deleteDoc(doc(fdb,"notifs",id)).catch(()=>toast("Silinemedi")); render(); break; }
    case "formkod": formKod(b.dataset.v2==="yenile"); break;
    case "kopyala": { const el=document.getElementById(b.dataset.hedef); if(el){ (navigator.clipboard?navigator.clipboard.writeText(el.textContent):Promise.reject()).then(()=>toast("Kopyalandı")).catch(()=>{ const r=document.createRange(); r.selectNodeContents(el); const sel=getSelection(); sel.removeAllRanges(); sel.addRange(r); toast("Seçildi, kopyala de"); }); } break; }
    case "otaslaksil": S.students.forEach((_,id)=>{ const o = odemeOf(id); if(o && o.taslak){ const cn = {...(S.cnotes.get(id)||{})}; cn.odeme = null; S.cnotes.set(id, cn); persistDoc("coachNotes", id, 0); } }); render(); toast("Taslak ödeme verileri silindi"); break;
    case "bkd": S.blk.ders = v; S.blk.konu = []; if(!isMaarif(st())){ if(/türkçe/i.test(v)) S.blk.ex = "TYT"; else if(/edebiyat/i.test(v)) S.blk.ex = "AYT"; } { const k = $("#bk-konu"); if(k) k.innerHTML = blkKonuHTML(st(), S.blk); } blkGuncelle(); break;
    case "bke": S.blk.ex = v; S.blk.konu = []; { const k = $("#bk-konu"); if(k) k.innerHTML = blkKonuHTML(st(), S.blk); } blkGuncelle(); break;
    case "bkt": S.blk.tur = v; if(v==="deneme") S.blk.konu = []; { const k = $("#bk-konu"); if(k) k.innerHTML = blkKonuHTML(st(), S.blk); } blkGuncelle(); break;
    case "sqf": S.sqf = v; render(); break;
    case "dfbugun": dfAc(dfBugun().map(x => x[0]), 0, "bugun"); break;
    case "dfac": { const id = b.dataset.id, q = S.sorular.get(id); if(!q) break; const L = dfListe().filter(([,x]) => (x.ders||"Diğer")===(q.ders||"Diğer") && (x.durum==="cozuldu")===(q.durum==="cozuldu")).map(x => x[0]).reverse(); dfAc(L, L.indexOf(id)); break; }
    case "dfgit": dfGit(+v); break;
    case "dfkapat": dfKapat(); break;
    case "dfkalem": dfKagit([DF.ids[DF.i]], DF.i+1, (S.sorular.get(DF.ids[DF.i])||{}).ders || "Soru"); break;
    case "dftkur": DFT.kur = null; dftKur(); break;
    case "dftne": dftKur(v); break;
    case "dftn": DFT.kur.n = +v; dftKur(); break;
    case "dftbasla": dftBasla(); break;
    case "dftac": dftAc(); break;
    case "dftkapat": dftKapat(); break;
    case "dftkalem": dfKagit(DFT.t.ids, 1, "Hata testi").then(() => { const e = document.querySelector(`#ktgor .ktgp[data-i="${+v}"]`); if(e && +v) e.scrollIntoView({block:"start"}); }); break;
    case "dftsec": { const T = DFT.t, id = b.dataset.id; if(T.cev[id]===v) delete T.cev[id]; else T.cev[id] = v; dftYaz(); render(); break; }
    case "dftdyb": DFT.t.dyb[b.dataset.id] = v; dftYaz(); render(); break;
    case "dftcoz": DFT.t.coz[b.dataset.id] = !DFT.t.coz[b.dataset.id]; render(); break;
    case "dftbitir": { const n = DFT.t.ids.filter(x => !DFT.t.cev[x]).length; if(n) sheet(`<h3>${n} soru boş</h3><p class="muted">Boş bıraktıkların boş sayılacak. Testi bitireyim mi?</p><div class="acts"><button type="button" class="btn" data-close>Devam et</button><button type="button" class="btn pri" data-act="dftbitir2">Testi bitir</button></div>`); else dftBitir(); break; }
    case "dftbitir2": dftBitir(); break;
    case "dftisle": dftIsle(); break;
    case "dftsil": sheet(`<h3>Testi bırak</h3><p class="muted">İşaretlediğin cevaplar silinir. Defterindeki sorulara bir şey olmaz.</p><div class="acts"><button type="button" class="btn" data-close>Vazgeç</button><button type="button" class="btn pri" data-act="dftsil2">Testi bırak</button></div>`); break;
    case "dftsil2": DFT.t = null; dftYaz(); closeSheet(); dftKapat(); break;
    case "dfrehber": dfRehber(+v); break;
    case "dfcoz": DF.coz = true; dfYukle(); render(); setTimeout(() => { const c = document.querySelector(".dfc"); if(c && innerWidth < 900) c.scrollIntoView({behavior:"smooth", block:"start"}); }, 30); break;
    case "dfsec": DF.sec = DF.sec===v ? "" : v; render(); break;
    case "dfzor": dfZorluk(b.dataset.id, v); break;
    case "dfzek": dfZek(b.dataset.id); break;
    case "sqtekrar": tekrarSonuc(b.dataset.id, b.dataset.v==="1"); break;
    case "sqdurum": { const id = b.dataset.id, q = S.sorular.get(id); if(!q) break; const cz = q.durum!=="cozuldu"; const yeni = {...q, durum: cz?"cozuldu":"bekliyor", cozAt: cz?nowISO():null};
      S.sorular.set(id, yeni); updateDoc(doc(fdb,"sorular",id), new FieldPath("durum"), yeni.durum, new FieldPath("cozAt"), yeni.cozAt).catch(e=>toast("Kaydedilemedi")); closeSheet(); render(); toast(cz?"Çözüldü olarak işaretlendi 🎉":"Bekleyenlere alındı"); break; }
    case "sqsil": { if(!b.dataset.armed){ b.dataset.armed = "1"; b.textContent = "Silinsin mi? Tekrar dokun"; break; } const id = b.dataset.id; S.sorular.delete(id);
      deleteDoc(doc(fdb,"sorular",id)).catch(()=>{}); deleteDoc(doc(fdb,"soruFoto",id)).catch(()=>{}); closeSheet(); render(); toast("Soru silindi"); break; }
    case "sqac": { const w = window.open(); if(w){ w.document.write(`<title>Soru</title><body style="margin:0;background:#000;display:grid;place-items:center;min-height:100vh"><img src="${b.src}" style="max-width:100%;height:auto">`); } break; }
    case "dyk": { const k = b.dataset.k; DYK[k] = Math.max(0, (DYK[k]||0) + (+v)); const e = [...document.querySelectorAll("#layer [data-dyn]")].find(x=>x.dataset.dyn===k); if(e){ e.textContent = DYK[k]; e.closest(".dykr").classList.toggle("on", DYK[k]>0); }
      const n = Object.values(DYK).filter(x=>x>0).length, t = Object.values(DYK).reduce((a,b)=>a+b,0), sy = $("#dyk-say"); if(sy) sy.textContent = t ? `${n} konu · ${t} yanlış çeteleye eklenecek` : "isteğe bağlı · çeteleye eklenir"; break; }
    case "kys": { const on = !KYS.includes(v); KYS = on ? [...KYS, v] : KYS.filter(x=>x!==v); document.querySelectorAll("#layer [data-act=kys]").forEach(x=>{ if(x.dataset.v===v) x.setAttribute("aria-pressed", on); }); kysNot(true); break; }
    case "kytemiz": KYS = []; document.querySelectorAll("#layer [data-act=kys]").forEach(x=>x.setAttribute("aria-pressed", false)); kysNot(true); break;
    case "kyekle": { const inp = $("#kyfree"), n = (inp?.value||"").trim(); if(!n) break; const {d, k} = S.kyn;
      if(!KYS.includes(n)) KYS.push(n);
      if(!kaynakListe(d,k,isMaarif(st())).includes(n)){ const K = S.settings.kaynak = S.settings.kaynak ? S.settings.kaynak : clone(DEF_KAYNAK); K[d] = K[d] || {kitap:[], hoca:[]}; const L0 = K[d][k]||[], basliklar = L0.filter(x=>/^#/.test(x)); K[d][k] = [...L0, ...(basliklar.length && basliklar[basliklar.length-1]!=="# Diğer" ? ["# Diğer"] : []), n]; saveSettings(); }
      const lst = $("#layer .klist"); if(lst && ![...lst.querySelectorAll("[data-act=kys]")].some(x=>x.dataset.v===n)) lst.insertAdjacentHTML("afterbegin", `<div class="kgrp" data-grp><div class="gh">Yeni eklenen</div><button type="button" class="kt" data-act="kys" data-v="${esc(n)}" data-q="${esc(trLow(n))}" aria-pressed="true">${icon("check","xs")}<span>${esc(n)}</span></button></div>`);
      document.querySelectorAll("#layer [data-act=kys]").forEach(x=>{ if(x.dataset.v===n) x.setAttribute("aria-pressed", true); }); inp.value = ""; kysNot(true); toast(`${n} eklendi`); break; }
    case "kcsil": { const d = b.dataset.ders, k = b.dataset.k, ex = b.dataset.ex||"", alan = k==="kitap" ? "kitaplar" : "hocalar", key = k==="kitap" && ex==="AYT" ? d+"|AYT" : d; const L = kaynakBol(k==="kitap" ? kitapK(st(),d,ex) : hoca(st(),d)).filter(x=>x!==v);
      mutate(x=>{ x[alan] = x[alan]||{}; if(L.length) x[alan][key] = L.join(" + "); else delete x[alan][key]; }); const g = b.closest(".gk"); if(g) g.outerHTML = kaynakCipleri(st(), d, k, ex); break; }
    case "tkopya": { const t = b.closest(".tr")?.querySelector(".tin")?.value.trim(); if(!t) break; S.pano = S.pano || []; if(!S.pano.includes(t)) S.pano.push(t);
      try{ navigator.clipboard?.writeText(S.pano.join("\n"))?.catch(()=>{}); }catch(_){}
      panoGuncelle(); toast(S.pano.length>1 ? `${S.pano.length} görev panoda · istediğin günde “Yapıştır”a bas` : "Kopyalandı · istediğin günde “Yapıştır”a bas"); break; }
    case "tyapistir": { (S.pano||[]).forEach(t=>gunEkle(b.dataset.date, t)); toast(`${(S.pano||[]).length} görev yapıştırıldı`); break; }
    case "ptemizle": S.pano = []; panoGuncelle(); break;
    case "tur": if(b.dataset.l) S.turListe = b.dataset.l; S.tur = +v; render(); break;
    case "turbitir": { S.tur = null; S.turKapandi = true; const kar = st() && karakterSor(st()); if(!A()) S.view = kar ? "grup" : "home"; if(!A() && st() && (!st().tanitim || st().yenilik!==YENILIK_SURUM)){ st().tanitim = true; st().yenilik = YENILIK_SURUM; save(); } render();
      if(kar){ S.profilSinif = S.profilSoruldu = true; setTimeout(()=>{ if(!$("#layer .ov")) openSheet("takma"); }, 350); } break; }
    case "girisgonder": { const id = b.dataset.id, cn = {...(S.cnotes.get(id)||{}), girisGonderildi: nowISO()}; S.cnotes.set(id, cn); persistDoc("coachNotes", id, 0);
      setTimeout(()=>{ const r = b.closest(".grrow"); if(r) r.outerHTML = girisSatir(id, S.students.get(id)); }, 300); return; }
    case "geri": geriAl(false); break;
    case "ileri": geriAl(true); break;
    case "kbit": { const k = b.dataset.k; let full = false; mutate(x=>{ x.topics = x.topics||{}; const t = x.topics[k] = x.topics[k]||{}; if(topicScore(t)>=1){ delete t.r; delete t.s1; delete t.s2; } else { t.r = Math.max(1, t.r||0); t.s1 = true; t.s2 = true; full = true; } if(!Object.keys(t).length) delete x.topics[k]; });
      b.classList.toggle("on", full); b.setAttribute("aria-pressed", full); const kt = b.previousElementSibling; if(kt){ kt.classList.toggle("bitti", full); const sm = kt.querySelector("small:not(.kwhy)"); if(full && !sm) kt.insertAdjacentHTML("beforeend", "<small>bitti</small>"); if(!full && sm) sm.remove(); }
      toast(full ? "Bitti olarak işaretlendi" : "Bitti işareti kaldırıldı"); break; }
    case "tdel": { const r = b.closest(".tr"), box = b.closest(".tl"); if(r && box){ r.remove(); tlSync(box); } break; }
    case "bkr": S.blk.rutin = v; blkGuncelle(); break;
    case "bka": S.blk.adet = +v; blkGuncelle(); break;
    case "bks": S.blk.sure = +v; S.blk.elle = false; { const e = $("#bk-elle"); if(e) e.value = ""; } blkGuncelle(); break;
    case "bkk": { const on = !S.blk.konu.includes(v); S.blk.konu = on ? [...S.blk.konu, v] : S.blk.konu.filter(x=>x!==v); b.setAttribute("aria-pressed", on); blkGuncelle(); break; }
    case "bkekle": { const t = blkSatir(S.blk); if(!t) break; gunEkle(S.blk.d, t);
      toast(`Eklendi: ${t}`); S.blk.konu = []; document.querySelectorAll("#layer [data-act=bkk]").forEach(x=>x.setAttribute("aria-pressed", false)); blkGuncelle(); break; }
    case "hz": { const t = String(v||"").trim(); if(!t) break; gunEkle(S.hzGun, t);
      b.classList.add("on"); b.dataset.n = (+b.dataset.n||0)+1; toast(`Eklendi: ${t}`); const q = $("#hq"); if(q && b.id==="hfree"){ q.value=""; q.dispatchEvent(new Event("input",{bubbles:true})); } break; }
    case "kt": { const n=v, on=!KSEL.includes(n); KSEL = on ? [...KSEL, n] : KSEL.filter(x=>x!==n); document.querySelectorAll("#layer .kt").forEach(x=>{ if(x.dataset.v===n) x.setAttribute("aria-pressed", on); }); kselNote(); break; }
    case "kclear": KSEL=[]; document.querySelectorAll("#layer .kt").forEach(x=>x.setAttribute("aria-pressed","false")); { const f=$("#kfree"); if(f) f.value=""; } kselNote(); break;
    case "tick": { const d=b.dataset.date, id=b.dataset.id; { const s0 = st(); if(!A() && s0 && s0.timer && s0.timer.task && s0.timer.task.id===id){ const r = sayacDurdur(true); sesCal("basari"); render(); toast(`Tebrikler! ${r.added>0?`+${fmtMin(r.added)} · `:""}görev tamamlandı`); break; } } mutate(s=>{ const it=dayTasks(s,d).find(x=>x.id===id); if(it){ it.done=!it.done; it.doneAt = it.done ? today() : null; if(it.done) sesCal("basari"); else sesCal("tik"); if(it.done && !A()){ const l=dayTasks(s,d); if(l.every(x=>x.done)) setTimeout(()=>toast("Bugünün tüm görevleri tamam! 🎉"),50); } } }); render(); break; }
    case "copyweek": { if(!A()) break; mutate(s=>{ const pw=pPrev(s,S.week), pp=plan(s,pw), np=ensurePlan(s,S.week), oldDays=pDays(s,pw); let c=0;
      pDays(s,S.week).forEach((cd,i)=>{ const pd = oldDays.find(o=>dIdx(o)===dIdx(cd)); if(!pd) return; const src=dayTasks(s,pd); c+=src.length; setDayTasks(s,cd, src.map(t=>({id:uid(), t:taskText(t), done:false, doneAt:null}))); const sv=(pp.saat||{})[pIdx(s,pd)]; if(sv!=null&&sv!=="") np.saat[i]=sv; });
      np.hedef = {}; Object.entries(pp.hedef||{}).forEach(([d,v])=>{ if(v&&v.konu) np.hedef[d]={konu:v.konu, done:false}; });
      toast(c?`Geçen haftanın planı kopyalandı (${c} görev)`:"Geçen hafta için plan yok"); }); render(); break; }
    case "gtick": { const w=b.dataset.w, d=b.dataset.ders; mutate(s=>{ const p=ensurePlan(s,w); if(p.hedef[d]) p.hedef[d].done=!p.hedef[d].done; }); render(); break; }
    case "cpsel": { document.querySelectorAll('#sheetForm input[name=days]').forEach(c=>{ const di=dIdx(c.value); c.checked = v==="hepsi" ? true : di<5; }); break; }
    case "rep": case "yan": { const f = a==="rep"?"r":"y"; mutate(s=>{ const t=topic(s,b.dataset.k); t[f]=Math.max(0,(t[f]||0)+(+b.dataset.d)); }); keepOpen(()=>render()); break; }
    case "sb": mutate(s=>{ const t=topic(s,b.dataset.k); t[b.dataset.f]=!t[b.dataset.f]; }); keepOpen(()=>render()); break;
    case "ddel": { if(!b.dataset.armed){ b.dataset.armed="1"; b.style.color="var(--bad)"; b.style.borderColor="var(--bad)"; toast("Silmek için tekrar dokun"); setTimeout(()=>{ if(b.isConnected){ delete b.dataset.armed; b.style.color=""; b.style.borderColor=""; } },2500); break; }
      mutate(s=>{ const dd = (s.denemeler||[]).find(d=>d.id===b.dataset.id); if(dd && dd.yk) Object.entries(dd.yk).forEach(([k,n])=>{ const tp = (s.topics||{})[k]; if(tp){ tp.y = Math.max(0,(tp.y||0)-n); if(!tp.y) delete tp.y; } }); s.denemeler=s.denemeler.filter(d=>d.id!==b.dataset.id); }); render(); toast("Deneme silindi"); break; }
    case "cksec": S.ckSec = v; render(); break;
    case "tstart": sayacBaslat({start:Math.round(simdi()), cihaz:cihazTur(), cid:CIHAZ, ...(S.kDers?{ders:S.kDers}:{})}); render(); break;
    case "kders": S.kDers = S.kDers===v ? "" : v; render(); break;
    case "kdgun": S.kdGun = v; render(); break;
    case "ddmod": S.ddMod = v; render(); break;
    case "otmod": S.otMod = v; openSheet("otekle", {dataset:{date: S.otGun, mod:"1"}}); break;
    case "otq": { const H = $('#layer input[name="h"]'), M = $('#layer input[name="m"]'); if(H && M){ const t = ((num(H.value)||0)*60 + (num(M.value)||0)) + (+v); H.value = Math.floor(t/60); M.value = t%60; } break; }
    case "otders": S.otDers = v; document.querySelectorAll('[data-act="otders"]').forEach(x=>x.classList.toggle("pri", x.dataset.v===v)); break;
    case "otsil": if(confirm("Bu elle eklenen çalışma silinsin mi?")){ oturumSil(b.dataset.date, v); render(); toast("Silindi"); } break;
    case "masaac": masaAc(); break;
    case "masakapat": masaKapat(); break;
    case "masakilit": masaKilitIste(); break;
    case "grsec": GR.sec = v; render(); break;
    case "kockron": kocKronometre(); break;
    case "grsekme": GR.sekme = v; render(); break;
    case "grgor": GR.gor = v; render(); break;
    case "avsec": { const k = b.dataset.k; if(k==="masaR"){ S.avT.masaR = +v; } else if(k==="masaSol"||k==="masaSag"||k==="masaOn"){ const ms = masaSecim(S.avT); S.avT.masaSol = ms.sol; S.avT.masaSag = ms.sag; S.avT.masaOn = ms.on; S.avT[k] = v; S.avT.masa = []; } else { S.avT[k] = ["ten","sacR","basR","gom"].includes(k) ? +v : v; if(k==="sac") S.avT._sacSecildi = true; } avYenile(); break; }
    case "avsek": S.avSek = v; avYenile(); break;
    case "avcins": { const a = S.avT, ilk = !a.cins; a.cins = v; if(ilk) Object.assign(a, CINS_ORNEK[v], {masa:a.masa||[]}); else if(!SAC_CINS[v].includes(a.sac)) a.sac = CINS_ORNEK[v].sac; if(v==="k") a.sakal = "yok"; else a.sacAks = "yok"; avYenile(); break; }
    case "avrast": { const r = L => L[Math.floor(Math.random()*L.length)], i = n => Math.floor(Math.random()*n); S.avT = {...S.avT, sacAks:S.avT.cins==="k" ? r(["yok","yok","toka","bant","kurdele"]) : "yok", ruh:r(AVK.ruh), detay:r(["yok","yok","cil","ben"]), ten:i(5), sac:r(SAC_CINS[S.avT.cins||"e"]), sacR:i(8), basR:i(8), giy:r(AVK.giy), gom:i(10), sakal:S.avT.cins==="k" ? "yok" : r(["yok","yok","hafif","biyik","keci","sakal"]), goz:r(AVK.goz), kas:r(AVK.kas), aks:r(["yok","yok","gozluk","yuvarlak","kulaklik"])}; avYenile(); break; }
    case "grfiltre": GR.filtre = v; render(); break;
    case "kronsoru0": kronSoruCevap(b.dataset.date, 0); break;
    case "kronsorusec": kronSoruCevap(b.dataset.date, +b.dataset.v || 0); break;
    case "otoTamam": mutate(x=>{ delete x.kronOto; delete x.kronOtoSifir; }); render(); break;
    case "grsil": if(confirm("Bu grup silinsin mi? Öğrencilerin kayıtları silinmez.")){ (async()=>{ try{ if(v===OTO_GRUP){ S.settings.otoSinif = false; saveSettings(); } await deleteDoc(doc(fdb,"gruplar",v)); closeSheet(); toast("Grup silindi"); }catch(e){ toast("Silinemedi"); } })(); } break;
    case "tstop": { const {added} = sayacDurdur(false); render(); toast(added>0?`+${fmtMin(added)} kaydedildi`:"1 dakikadan kısa süre kaydedilmedi"); break; }
    case "tgbasla": { const s0 = st(); if(s0 && s0.timer){ const r = sayacDurdur(false); if(r.added>0) toast(`Önceki sayaç durdu · +${fmtMin(r.added)}`); }
      sayacBaslat({start:Math.round(simdi()), cihaz:cihazTur(), cid:CIHAZ, task:{id:b.dataset.id, date:b.dataset.date}}); render(); toast("Sayaç başladı · ara verirken “Durdur”a bas"); break; }
    case "tgbitir": { const {added, ad} = sayacDurdur(v==="bitti"); render();
      toast(v==="bitti" ? `Tebrikler! ${added>0?`+${fmtMin(added)} · `:""}görev tamamlandı` : (added>0?`+${fmtMin(added)} kaydedildi · görevi bitirdiysen yuvarlağa dokun`:"1 dakikadan kısa süre kaydedilmedi")); break; }
    case "sheet": openSheet(v, b); wireSheetExtras(); if(v==="hizli"){ const q = $("#hq"); if(q) q.focus({preventScroll:true}); } if(v==="blok") blkGuncelle(); if(v==="kaynak") kysNot(); break;
    case "dtur": { S.ex=v; openSheet("deneme", b); break; }
    case "krkaydet": karneKaydet(); break;
    case "mode": THEME.mode=v; applyTheme(); openSheet("tema"); render(); break;
    case "temagec": THEME.mode = koyuMu() ? "light" : "dark"; applyTheme(); render(); break;
    case "accent": THEME.accent=v; applyTheme(); openSheet("tema"); render(); break;
    case "addq": { const h=$("#su-h"), m=$("#su-m"); const t=(num(h.value)||0)*60+(num(m.value)||0)+(+v); h.value=Math.floor(t/60); m.value=t%60; break; }
    case "sendnote": { const t=$("#kn").value.trim(); if(!t){ toast("Önce notu yaz"); break; } mutate(s=>{ s.koctanNot={text:t, date:nowISO()}; }); render(); toast("Not öğrencinin ana sayfasına gönderildi"); break; }
    case "clearnote": mutate(s=>{ s.koctanNot=null; }); render(); toast("Not kaldırıldı"); break;
  }
});
function keepOpen(fn){ const open = [...document.querySelectorAll("details.subj")].map((d,i)=>d.open?i:-1).filter(i=>i>=0); fn(); const ds=document.querySelectorAll("details.subj"); open.forEach(i=>{ if(ds[i]) ds[i].open=true; }); }
document.addEventListener("input", e=>{ const t = e.target; if(!(t.dataset && (t.dataset.krd!=null || t.dataset.kry!=null))) return; /* karne: net anında güncellensin */
  const k = t.dataset.krd ?? t.dataset.kry, i = t.dataset.i, D = num($(`#layer [data-krd="${k}"][data-i="${i}"]`)?.value)||0, Y = num($(`#layer [data-kry="${k}"][data-i="${i}"]`)?.value)||0, b = t.parentElement && t.nextElementSibling && t.dataset.kry!=null ? t.nextElementSibling : t.nextElementSibling?.nextElementSibling;
  if(b && b.tagName==="B") b.textContent = fmt(D - Y/4); });
/* Kamp paneli yükleme düğmeleri: dosya penceresi açıkken sayfa yeniden çizilirse (öğrenci verisi değişince) seçici sayfadan kopar
   ve "change" belgeye ulaşmaz; bu yüzden dinleyici tıklanınca doğrudan seçicinin kendisine bağlanır. */
document.addEventListener("click", e=>{ const inp = e.target && e.target.closest && e.target.closest('input[data-km="yukle"],input[data-km="foyklasor"]');
  if(!inp || inp.__kmDinle || !A()) return; inp.__kmDinle = 1;
  inp.addEventListener("change", () => { const f = [...(inp.files||[])]; inp.value = ""; if(!f.length) return;
    if(inp.dataset.km === "foyklasor") kmkFoyYukle(f); else { toast("Yükleniyor…"); kmkDosyalar(f); } }); }, true);
document.addEventListener("change", e=>{
  if(e.target && e.target.matches && e.target.matches("[data-hky-ogr]")){ S.hkyOgr = e.target.value; openSheet("hky"); return; }
  if(e.target && e.target.matches && e.target.matches("[data-set-hky]")){ S.settings.hikayeHatirlat = e.target.checked; saveSettings(); toast(e.target.checked ? "Her akşam 23.00'te hatırlatılacak" : "Hikaye hatırlatması kapatıldı"); return; }
  if(e.target && e.target.matches && e.target.matches('input[data-kt="yukle"]')){ const f = e.target.files; if(f && f.length) kitapYukle(f); e.target.value = ""; return; }
  const t = e.target;
  if(t.id==="sesAcik"){ SES.acik = t.checked; try{ localStorage.setItem("zk-ses", t.checked ? "1" : "0"); }catch(_){} if(t.checked) sesCal("basari"); return; }
  if(t.id==="msgFoto" && t.files && t.files[0]){ MSG.foto = t.files[0]; resimKucult(t.files[0], 200, 30000).then(u=>{ MSG.fotoOn = u; render(); msgAsagi(); }).catch(()=>{ MSG.foto = null; toast("Fotoğraf açılamadı"); }); return; }
  if(t.id==="duy-hepsi"){ const l = $("#duy-liste"); if(l) l.hidden = t.checked; return; }
  if((t.id==="szFoto" || t.id==="szKamera" || t.id==="szGaleri") && t.files && t.files[0]){ szFotoSec(t.files[0]); return; }
  if((t.id==="krn-file" || t.classList.contains("krn-in")) && t.files && t.files.length){ const fl = [...t.files]; t.value = ""; karneOku(fl); return; }
  if(t.dataset && t.dataset.aipfiltre){ AIP.filtre = t.value; render(true); return; }
  if(t.dataset && t.dataset.krel!=null && KR && KR.denemeler){ const x = KR.denemeler[+t.dataset.krel]; if(x){ x.elle[+t.dataset.j] = t.value; } return; }
  if(t.dataset && t.dataset.krsec!=null && KR && KR.denemeler){ const x = KR.denemeler[+t.dataset.krsec]; if(x){ x.sec = t.checked; t.closest(".krn")?.classList.toggle("on", t.checked); } return; }
  if((t.id==="sq-file" || t.id==="sq-cam") && t.files && t.files[0]){ S.sqDosya = t.files[0]; const pv = $("#sq-prev"); if(pv) pv.innerHTML = `<img src="${URL.createObjectURL(t.files[0])}" alt="">`; return; }
  if(t.id==="sq-ders"){ const dl = $("#sq-kl"); if(dl) dl.innerHTML = [...new Set(dersSubs(st(), t.value).flatMap(x=>x.t))].map(n=>`<option value="${esc(n)}">`).join(""); return; }
  if(A() && t.closest && t.closest("#settingsPage")){ if(onSetting(t,true) && (t.dataset.curt!=null || t.dataset.cur!=null)) keepSettingsOpen(); return; }
  if(t.id==="go-kim"){ const yeni = !t.value; const aw=$("#go-adw"), tw=$("#go-tekw"); if(aw) aw.hidden = !yeni; if(tw) tw.hidden = yeni; $("#go-sure").value = String(yeni?SURE_ILK:SURE_SEANS); $("#go-tur").value = yeni?"ilk":"seans"; return; }
  if(t.id==="go-tur"){ $("#go-sure").value = String(t.value==="ilk"?SURE_ILK:SURE_SEANS); return; }
  if(t.name==="sinif"){ const w = t.closest("form")?.querySelector("#okulWrap,#m-okulWrap"); if(w) w.hidden = t.value==="Mezun"; }
  else if(t.dataset.net){ const i=document.getElementById(t.dataset.net); i.disabled=t.checked; if(t.checked) i.value=""; }
  else if(t.dataset.act==="pick"){ S.cur=t.value; S.week=curStart(st()); S.day=today(); render(); }
  else if(t.dataset.quick!=null && t.value){ const d=t.dataset.quick, ta=document.getElementById("pl-"+pIdx(st(),d)); if(ta){ ta.value = (ta.value.trim()? ta.value.replace(/\s+$/,"")+"\n" : "") + t.value; ta.dispatchEvent(new Event("input",{bubbles:true})); } t.value=""; }
  else if(t.dataset.plan || t.dataset.hd==="konu"){ setTimeout(()=>{ if(!document.activeElement || !document.activeElement.matches("textarea,input[type=text],input[type=number]")) render(); }, 0); }
  else if(t.dataset.f && t.type==="date"){ setField(t.dataset.f, t.value); }
});
document.addEventListener("keydown", e=>{
  /* ⌘Z / Ctrl+Z geri al, ⇧⌘Z / Ctrl+Y ileri al (ayar ve not alanlarında tarayıcının kendi geri alması çalışır) */
  if((e.metaKey || e.ctrlKey) && !e.altKey && (e.key.toLowerCase()==="z" || (e.ctrlKey && e.key.toLowerCase()==="y")) && A() && S.cur && ["detay","program"].includes(S.view)){
    const a = document.activeElement, yazi = a && a.matches && a.matches("textarea,input[type=text],input[type=number]") && !a.classList.contains("tin");
    if(!yazi){ e.preventDefault(); geriAl(e.key.toLowerCase()==="y" || e.shiftKey); return; } }
  /* Ok tuşları: açılan pencerede arama kutusu ve listeler arasında gezin */
  if(["ArrowDown","ArrowUp","ArrowLeft","ArrowRight"].includes(e.key) && $("#layer .ov")){ const a = document.activeElement, gor = x => !x.hidden && !x.closest("[hidden]") && x.offsetParent !== null;
    const L = [...document.querySelectorAll("#layer .klist .kt")].filter(gor), ara = $("#layer input[type=search]");
    if(a && (a.classList.contains("kt") || a.type==="search") && (e.key==="ArrowDown" || e.key==="ArrowUp")){ const i = L.indexOf(a); let h = null;
      if(a.type==="search") h = e.key==="ArrowDown" ? L[0] : null; else h = e.key==="ArrowDown" ? L[i+1] : (i>0 ? L[i-1] : ara);
      if(h){ e.preventDefault(); h.focus({preventScroll:true}); h.scrollIntoView({block:"nearest"}); } return; }
    if(a && a.classList.contains("chip")){ const C = [...document.querySelectorAll("#layer .chip")].filter(gor), i = C.indexOf(a);
      if(e.key==="ArrowRight" || e.key==="ArrowLeft"){ const h = C[i + (e.key==="ArrowRight" ? 1 : -1)]; if(h){ e.preventDefault(); h.focus(); } return; }
      const satirlar = [...document.querySelectorAll("#layer .chips")].filter(gor), si = satirlar.indexOf(a.closest(".chips")), hedef = satirlar[si + (e.key==="ArrowDown" ? 1 : -1)];
      if(hedef){ const h = [...hedef.querySelectorAll(".chip")].find(gor); if(h){ e.preventDefault(); h.focus(); } } return; } }
  if(e.key==="Enter" && e.target.id==="kyfree"){ e.preventDefault(); $("#layer [data-act=kyekle]")?.click(); return; }
  if(e.key==="Enter" && e.target.id==="kyq"){ e.preventDefault(); const b=[...document.querySelectorAll("#layer .klist .kt")].find(x=>!x.hidden && !x.closest("[hidden]")); if(b) b.click(); else $("#layer [data-act=kyekle]")?.click(); return; }
  if(e.key==="Enter" && e.target.id==="hq"){ e.preventDefault(); const b=[...document.querySelectorAll("#layer .klist .kt")].find(x=>!x.hidden && !x.closest("[hidden]")) || ($("#hfree")?.hidden ? null : $("#hfree")); if(b) b.click(); return; }
  if(e.key==="Enter" && e.target.id==="kq"){ e.preventDefault(); const b=[...document.querySelectorAll("#layer .klist .kt")].find(x=>!x.hidden && !x.closest("[hidden]")); if(b) b.click(); } });
document.addEventListener("input", e=>{
  if(e.target && e.target.id==="msgYaz"){ MSG.taslak[A() ? S.msgSid : S.me] = e.target.value; e.target.style.height = "auto"; e.target.style.height = Math.min(140, e.target.scrollHeight)+"px"; return; }
  if(e.target && e.target.id==="msgAra"){ S.msgAra = e.target.value; const pos = e.target.selectionStart; render(); const t = $("#msgAra"); if(t){ t.focus(); try{ t.setSelectionRange(pos,pos); }catch(_){} } return; }
  if(e.target && e.target.id==="szMetin"){ SZ.metin = e.target.value; return; }
  const t = e.target;
  if(A() && t.closest && t.closest("#settingsPage")){ onSetting(t,false); return; }
  if(t.dataset.gnot){ const id = gorusSet(t.dataset.gnot, g=>{ g.not = t.value; }); if(id!==t.dataset.gnot){ t.dataset.gnot = id; S.gsel = id; } return; }
  if(t.classList && t.classList.contains("tin")){ tlSatirGuncelle(t); oneriGoster(t); const box = t.closest(".tl"); clearTimeout(t._z); t._z = setTimeout(()=>tlSync(box), 350); return; }
  if(t.id==="bk-elle"){ const h = sureOku(t.value); if(S.blk){ S.blk.sure = h; S.blk.elle = !!h; blkGuncelle(); } return; }
  if(t.dataset.sqnot){ const id = t.dataset.sqnot, q = S.sorular.get(id); if(q){ q.kocNot = t.value; clearTimeout(t._z); t._z = setTimeout(()=>updateDoc(doc(fdb,"sorular",id), new FieldPath("kocNot"), t.value).catch(()=>toast("Not kaydedilemedi")), 600); } return; }
  if(t.id==="dyq"){ const q = trLow(t.value).trim(); document.querySelectorAll("#layer .dyk .kgrp").forEach(g=>{ let n=0; g.querySelectorAll(".dykr").forEach(r=>{ const ok = !q || q.split(/\s+/).every(w=>r.dataset.q.includes(w)); r.hidden=!ok; if(ok) n++; }); g.hidden = !n; }); return; }
  if(t.id==="kyq"){ const q = trLow(t.value).trim(); document.querySelectorAll("#layer .klist .kgrp").forEach(g=>{ let n=0; g.querySelectorAll(".kt").forEach(b=>{ const ok = !q || b.dataset.q.includes(q); b.hidden=!ok; if(ok) n++; }); g.hidden = !n; }); const f = $("#kyfree"); if(f && q) f.value = t.value; return; }
  if(t.id==="bkq"){ const q = trLow(t.value).trim(); document.querySelectorAll("#bk-konu .kgrp").forEach(g=>{ let n=0; g.querySelectorAll(".kt").forEach(b=>{ const ok = !q || q.split(/\s+/).every(w=>b.dataset.q.includes(w)); b.hidden=!ok; if(ok) n++; }); g.hidden = !n; }); return; }
  if(t.id==="hq"){ const q = trLow(t.value).trim(); let any=false, tam=false;
    document.querySelectorAll("#layer .klist .kgrp").forEach(g=>{ let n=0; g.querySelectorAll(".kt").forEach(b=>{ const ok = !q || q.split(/\s+/).every(w=>b.dataset.q.includes(w)); b.hidden=!ok; if(ok) n++; if(b.dataset.q===q) tam=true; }); g.hidden = !n; if(n) any=true; });
    const hn=$("#hnone"); if(hn) hn.hidden = any; const hf=$("#hfree"); if(hf){ hf.hidden = !q || tam; hf.dataset.v = t.value.trim(); hf.textContent = `“${t.value.trim()}” satırını ekle`; } return; }
  if(t.id==="kq"){ const q = trLow(t.value).trim(); let any=false;
    document.querySelectorAll("#layer .klist .kgrp").forEach(g=>{ let n=0; g.querySelectorAll(".kt").forEach(b=>{ const ok = !q || b.dataset.q.includes(q); b.hidden=!ok; const w = b.closest(".ktw"); if(w) w.hidden=!ok; if(ok) n++; }); g.hidden = !n; if(n) any=true; });
    const ko=$("#layer .koneri"); if(ko) ko.hidden = !!q; const kn=$("#knone"); if(kn) kn.hidden = any; return; }
  if(t.dataset.dy) updateNets();
  else if(t.dataset.act==="q"){ S.q=t.value; const pos=t.selectionStart; render(); const n=$("#q"); if(n){ n.focus(); try{ n.setSelectionRange(pos,pos); }catch(_){} } }
  else if(t.dataset.act==="tnote"){ mutate(s=>{ topic(s,t.dataset.k).n=t.value; }); }
  else if(t.dataset.plan && A()){ const d=t.dataset.plan; mutate(s=>setDayTasks(s,d,linesToTasks(dayTasks(s,d), t.value))); const ph=pStart(st(),d)===S.week?document.getElementById("ps-"+pIdx(st(),d)):null; if(ph){ const a=autoHours(st(),d); ph.placeholder = a?String(Math.round(a*10)/10).replace(".",","):"0"; } }
  else if(t.dataset.hs!=null && t.dataset.hs!=="" && A()){ const i=t.dataset.hs; mutate(s=>{ const p=ensurePlan(s,S.week); const v=num(t.value); if(v==null) delete p.saat[i]; else p.saat[i]=Math.max(0,Math.min(16,v)); }); }
  else if(t.dataset.hd && A()){ const d=t.dataset.ders, v=t.value; mutate(s=>{ if(t.dataset.hd==="kitap"){ s.kitaplar=s.kitaplar||{}; if(v.trim()) s.kitaplar[d]=v; else delete s.kitaplar[d]; } else { const p=ensurePlan(s,S.week); if(v.trim()) p.hedef[d]={konu:v, done:!!(p.hedef[d]&&p.hedef[d].done)}; else delete p.hedef[d]; } }); }
  else if(t.dataset.cnote && A()){ S.cnotes.set(S.cur, {...(S.cnotes.get(S.cur)||{}), not:t.value}); persistDoc("coachNotes", S.cur, 800); }
  else if(t.dataset.f && t.type!=="date"){ setField(t.dataset.f, t.value); }
});
function setField(path, v){ if(!A()) return; mutate(s=>{ const [a,b]=path.split("."); if(b){ s[a]=s[a]||{}; s[a][b] = b==="tarih" ? v : num(v); } else s[a]=v; }); }
document.addEventListener("submit", e=>{
  const f = e.target; if(f.id==="sheetForm") return; e.preventDefault();
  if(f.dataset && f.dataset.kd==="koc"){ const ta = f.querySelector("textarea"); const v = ta ? ta.value : ""; if(ta) ta.value = ""; kyGonder(v); return; }
  if(f.dataset && f.dataset.kd==="kronsoru"){ const n = k => Math.max(0, Math.round(Number(f.querySelector(`[name=${k}]`).value) || 0)); const dk = n("sa")*60 + n("dk");
    if(!(dk > 0)){ toast("Süreyi seç, yaz ya da “Hiç çalışmadım”a bas"); return; } const mx = +f.dataset.max || 0; if(mx && dk > mx){ toast(`En fazla ${fmtMin(mx)} yazabilirsin; kronometre bundan uzun açık kalmadı`); return; } kronSoruCevap(f.dataset.date, dk); return; }
  if(f.dataset && f.dataset.kd==="form"){ const t = f.querySelector("textarea"); const v = t ? t.value : ""; if(t) t.value = ""; kdGonder(v); return; }
  authErr("");
  try{ if(f.id==="fForgot") doForgot(f); else if(f.id==="fSignup") doSignup(f); else if(f.id==="fLogin") doLogin(f); else if(f.id==="fFirst") doFirstPassword(f); }
  catch(err){ authErr("Bir sorun oldu: "+(err && err.message || err)); }
});

/* Kronometre ve canlı süre */
setInterval(()=>{
  if(!S.role) return;
  document.querySelectorAll("[data-gb]").forEach(x=>{ x.textContent = clock(gecenSn(+x.dataset.gb)); });
  document.querySelectorAll("[data-gt]").forEach(x=>{ x.textContent = fmtMin(+x.dataset.gb0 + gecenSn(+x.dataset.gt)/60); });
  if(A()) return; if(!kronoTik()) kronOtoKapat(); if(MASAMOD) masaCiz(); if(S.view==="kronometre" && $("#kadran") && Date.now()%30000 < 1000 && !$("#layer .sheet")) render(true); const s = st(); if(!s || !s.timer) return;
  const tv=$("#tval"); if(tv) tv.textContent = clock(timerMin(s)*60); document.querySelectorAll("[data-tlive]").forEach(x=>x.textContent = clock(timerMin(s)*60));
  const tt=$("#ttoday"); if(tt) tt.textContent = fmtMin(minutes(s,today()));
  const lm=$("#liveMin"); if(lm) lm.textContent = fmtMin(minutes(s,today()));
}, 1000);

render();
/* ---------- Kamp: Video Kütüphanesi yalnız kampın videolarını gösterir (koç, 21 Ara) ----------
   Liste programdan çıkarılır (repoda video listesi yok): ders → hoca → gün sırasıyla videolar. Kamp adımlarındaki gibi uygulamanın oynatıcısında açılır (kmVidOynat). */
function kmVidCoz(t){ const m = String(t||"").match(/^(Video|Soru çözümü|Kamp Videosu[^:]*):\s*(.+)$/i); if(!m) return null;
  let b = m[2].replace(/\)\.\s.*$/, ")").trim(); const P = [...b.matchAll(/\(([^()]+)\)/g)].pop();
  const tur = /^Soru/i.test(m[1]) ? "Soru çözümü" : /^Kamp/i.test(m[1]) ? "Kamp videosu" : "Konu anlatımı";
  if(!P) return { tur, baslik:b, hoca:/^Kamp/i.test(m[1]) ? "Zekeriya Hoca" : "", sure:"" };
  const ic = P[1].split(",").map(x => x.trim()).filter(Boolean), son = b.slice(P.index + P[0].length).replace(/^[,\s]+/, "").trim();
  return { tur, baslik:b.slice(0, P.index).trim().replace(/[,\s]+$/, ""), hoca:ic[0] || "", sure:son || ic.slice(1).join(", ") }; }
function kmVidListe(G){ const L = [], gor = new Set();
  (Array.isArray(G) ? G : []).forEach(g => (Array.isArray(g && g.b) ? g.b : []).forEach((b, bi) => (Array.isArray(b && b.a) ? b.a : []).forEach((a, ai) => {
    if(!Array.isArray(a)) return; const yt = kmYtId(a[2]); if(!yt) return; const url = /^https:\/\//.test(a[2]) ? a[2] : `https://www.youtube.com/watch?v=${yt}`; if(gor.has(url)) return;
    const c = kmVidCoz(a[0]); if(!c) return; gor.add(url);
    const ad = kmBlokAdi(b.d), ders = kmDers(b.d, a[0]);
    L.push({ ...c, metin:a[0], dk:+a[1]||0, gun:+g.gun, id:`${bi}-${ai}`, yt, url, ders:ders || "Diğer", konu:ad.split(" · ").slice(1).join(" · ") || ad, hoca:c.hoca || "Diğer" }); })));
  return L; }
const KM_VD_SIRA = ["Matematik","Geometri","Türkçe","Fizik","Kimya","Biyoloji","Coğrafya","Sosyal","Diğer"];
function kmVideolar(s){ const K = kmK(s), temel = kmTemelAktif(K); if(temel) kmTemelYukle(K); else if(K.surum) kmProgramYukle(K.surum);
  const G = temel ? KTM.gunler : KP.gunler, head = topbar(`<h1 class="ttl">Ders</h1>`), bugun = temel ? (+(K.temel||{}).gun || 1) : (+K.gun || 1);
  if(!G) return `${head}<div class="page"><div class="card vkbos"><span class="vkspin"></span> Kampın videoları yükleniyor…</div></div>`;
  const L = kmVidListe(G), dersler = KM_VD_SIRA.filter(d => L.some(x => x.ders === d));
  if(!L.length) return `${head}<div class="page"><div class="card empty">Programında henüz video yok.</div></div>`;
  const d = dersler.includes(S.kmvd) ? S.kmvd : dersler[0], LD = L.filter(x => x.ders === d);
  const hocalar = [...new Set(LD.map(x => x.hoca))].sort((a, b) => LD.filter(x => x.hoca === b).length - LD.filter(x => x.hoca === a).length);
  const h = hocalar.includes(S.kmvh) ? S.kmvh : "", LH = (h ? LD.filter(x => x.hoca === h) : LD).sort((a, b) => a.gun - b.gun);
  const izl = L.filter(x => !temel && kmBitti(s, x.gun, x.id)).length;
  const satir = x => { const ok = !temel && kmBitti(s, x.gun, x.id), ileri = x.gun > bugun;
    return `<a class="kmvr ${ok ? "ok" : ""}" href="${esc(x.url)}" target="_blank" rel="noopener" data-kmv="${x.yt}" data-t="${esc(x.metin)}" data-dk="${x.dk}"><span class="vkr"><img src="https://i.ytimg.com/vi/${x.yt}/mqdefault.jpg" alt="" loading="lazy" width="160" height="90" onerror="this.remove()">${ok ? `<span class="vkok">✓</span>` : `<span class="vkp">▶</span>`}</span>
      <span class="kmvt"><b>${esc(x.baslik)}</b><span class="kmvm"><i class="kmvg ${ileri ? "ileri" : ""}">${temel ? "Temel " : ""}${x.gun}. gün</i>${esc(x.konu)}</span><span class="kmvm2">${esc(x.hoca)}${x.sure ? ` · ${esc(x.sure)}` : ""}${x.tur !== "Konu anlatımı" ? ` · <em>${x.tur}</em>` : ""}</span></span></a>`; };
  return `${head}<div class="page">
    <div class="card kmvust"><div><b>${temel ? "Temel Atma programındaki" : "Programındaki"} ${L.length} video${izl ? ` · ${izl} tanesini bitirdin` : ""}</b><small>Gün, videonun programdaki yeri; sırası gelince Bugün ekranında da açılır.</small></div></div>
    <div class="kmvders" role="tablist">${dersler.map(x => `<button type="button" role="tab" aria-selected="${x===d}" class="${x===d?"on":""}" data-act="kmvd" data-v="${esc(x)}">${esc(x)}<i>${L.filter(y => y.ders === x).length}</i></button>`).join("")}</div>
    ${hocalar.length > 1 ? `<div class="kmvhoca"><button type="button" class="${!h?"on":""}" data-act="kmvh" data-v="">Tüm hocalar</button>${hocalar.map(x => `<button type="button" class="${x===h?"on":""}" data-act="kmvh" data-v="${esc(x)}">${esc(x)} <i>${LD.filter(y => y.hoca === x).length}</i></button>`).join("")}</div>` : `<p class="faint small kmvtek">${esc(hocalar[0])}</p>`}
    <div class="card kmvl">${LH.map(satir).join("")}</div>
  </div>`; }
/* ---------- Video Kütüphanesi: Ders → Hoca → TYT / AYT / Maarif listesi; konu ekranında öğrencinin hocasının videosu ----------
   Veri: /video/<ders>.json (ders ders tembel yüklenir, açılış yükü artmaz). Üreten: tools/youtube-listeler.mjs (GitHub Actions). */
const VD = [
  {id:"mat", ad:"Matematik", g:"mat", k:["mat","prob","matd","amat"], m:["mat"]},
  {id:"geo", ad:"Geometri", g:"mat", k:["geo"], m:[]},
  {id:"fiz", ad:"Fizik", g:"fen", k:["fiz","afiz"], m:["fiz"]},
  {id:"kim", ad:"Kimya", g:"fen", k:["kim","akim"], m:["kim"]},
  {id:"bio", ad:"Biyoloji", g:"fen", k:["bio","abio"], m:["bio"]},
  {id:"tr", ad:"Türkçe", g:"tr", k:["tr"], m:[]},
  {id:"ede", ad:"Edebiyat", g:"tr", k:["aede"], m:["tde"]},
  {id:"tar", ad:"Tarih", g:"sos", k:["tar","atar"], m:["tar"]},
  {id:"cog", ad:"Coğrafya", g:"sos", k:["cog","acog"], m:["cog"]},
  {id:"fel", ad:"Felsefe", g:"sos", k:["fel","afel"], m:["fel"]},
  {id:"din", ad:"Din Kültürü", g:"sos", k:[], m:[]} ];
/* Koçun hoca tablosu (öğrenci kaydındaki seçim listesi; veriler gelince kütüphanede yenileri de görünür) */
const VHOCA = {mat:["Mert Hoca","Bıyıklı Matematik","Rehber Matematik","Şenol Hoca","Eyüp B","İlyas Güneş","Hocalara Geldik","Matematik Kafası","Mete Ekol"], geo:["Mert Hoca","Kenan Kara","Şenol Hoca","Rehber Matematik","Bıyıklı Matematik","Farklı Ders"], fiz:["Özcan Aykın","Umut Öncül","Altuğ Güneş","VIP Fizik","Fizikle Barış","Ertan Sinan Şahin"], kim:["Görkem Şahin","Kimya Adası","Ferrum","Kimya Özel","Hocalara Geldik"], bio:["Betül Biyoloji","Dr. Biyoloji","Selin Hoca","Biosem","OnBilim","FUNDAmentals"], tr:["Rüştü Hoca","Deniz Hoca","Emek Taştan","Aker Hoca","Önder Hoca","Fulya Hoca"], ede:["Rüştü Hoca","Emek Taştan","Deniz Hoca","Aker Hoca"], tar:["Tarihin Kodları","Soner Ardıç","KR Akademi","Selami Yalçın","Gökhan Öz"], cog:["Coğrafyanın Kodları","Bayram Meral","Yavuz Tuna","Sosyal Hocam"], fel:["Felsefe Atölyesi","Can Köni","Sosyal Hocam","Sevgi Bilgin"], din:["Hocalara Geldik","Tonguç Akademi","Kampüs","Benim Hocam"]};
const vdById = id => VD.find(x=>x.id===id);
const vdersOf = sub => VD.find(x=> sub.dk ? x.m.includes(sub.dk) : x.k.includes(sub.k)) || null;
const vdersKey = k => { const sk = String(k).split("|")[0], m = sk.match(/^m(9|10|11)([a-z]+)\d+$/); return VD.find(x=> m ? x.m.includes(m[2]) : x.k.includes(sk)) || null; };
const VK = {};   /* ders → veri | "yok" | Promise */
function vkYukle(id){ if(VK[id] && !(VK[id] instanceof Promise)) return Promise.resolve(VK[id]); if(VK[id]) return VK[id];
  return VK[id] = fetch(`/video/${id}.json`, {cache:"no-cache"}).then(r=>r.ok ? r.json() : null).catch(()=>null).then(j=>{ VK[id] = j && Array.isArray(j.hocalar) ? j : "yok"; return VK[id]; }); }
const vkVeri = id => VK[id] && !(VK[id] instanceof Promise) && VK[id]!=="yok" ? VK[id] : null;
const vkDolu = h => h && h.listeler && h.listeler.some(l=>l.v && l.v.length);
const hocaEs = (a, b) => { const x = normName(a), y = normName(b); return !!x && !!y && (x===y || x.includes(y) || y.includes(x)); };
/* Öğrencinin bu dersteki hocaları, öncelik sırasıyla: koçun programda seçtiği hoca(lar) → ana hoca → diğerleri */
function vHocaSira(s, d, veri){ const H = (veri && veri.hocalar || []).filter(vkDolu), out = [], ekle = h => { if(h && !out.includes(h)) out.push(h); };
  kaynakBol(s ? hoca(s, d.ad) : "").forEach(n=>ekle(H.find(h=>hocaEs(h.ad, n))));
  H.filter(h=>h.rol==="ana").forEach(ekle); H.filter(h=>h.rol==="yedek").forEach(ekle); H.forEach(ekle); return out; }
function vHocaAdi(s, d){ const v = vkVeri(d.id); if(v){ const h = vHocaSira(s, d, v)[0]; if(h) return h.ad; }
  return kaynakBol(s ? hoca(s, d.ad) : "")[0] || (VHOCA[d.id]||[])[0] || ""; }
const vSure = t => { t = Math.round(t||0); if(!t) return ""; const h = Math.floor(t/3600), m = Math.floor(t%3600/60); return h ? `${h} sa ${m} dk` : `${Math.max(1,m)} dk`; };
const vSn = t => { t = Math.max(0, Math.floor(t||0)); const h = Math.floor(t/3600), m = Math.floor(t%3600/60), sn = t%60; return (h ? h+":"+String(m).padStart(2,"0") : m) + ":" + String(sn).padStart(2,"0"); };
const vThumb = id => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
/* İzleme ilerlemesi (bu cihazda): {videoId: [saniye, süre, zaman]} */
const VIK = () => "zk-vi-" + (S.me || "koc");
function vIz(){ try{ return JSON.parse(localStorage.getItem(VIK())||"{}"); }catch(e){ return {}; } }
function vIzYaz(vid, t, d){ try{ const o = vIz(); o[vid] = [Math.round(t), Math.round(d||((o[vid]||[])[1])||0), Date.now()]; const L = Object.entries(o).sort((a,b)=>b[1][2]-a[1][2]).slice(0, 400); localStorage.setItem(VIK(), JSON.stringify(Object.fromEntries(L))); }catch(e){} }
function vSon(){ try{ return JSON.parse(localStorage.getItem(VIK()+"-son")||"null"); }catch(e){ return null; } }
const vYuzde = vid => { const x = vIz()[vid]; return x && x[1] ? Math.min(100, x[0]/x[1]*100) : 0; };

/* ---------- Konu ekranı: ▶ ile öğrencinin hocasının videosu ---------- */
function vKonuAc(k){ const d = vdersKey(k); if(!d) return toast("Bu dersin videoları yakında");
  const ad = k.split("|").slice(1).join("|"), s = st();
  toast("Video açılıyor…");
  vkYukle(d.id).then(v=>{ if(v==="yok") return toast("Bu dersin videoları hazırlanıyor");
    const sira = vHocaSira(s, d, v), varOlan = sira.filter(h=>h.konu && h.konu[k]);
    if(!varOlan.length){ document.querySelectorAll(".toast").forEach(x=>x.remove()); return vYokSheet(d, ad); }
    const h = varOlan[0], ist = kaynakBol(s ? hoca(s, d.ad) : "")[0] || "", ilk = sira[0];
    const not = ist && !hocaEs(h.ad, ist) ? (sira.some(x=>hocaEs(x.ad, ist)) ? `${ist} listesinde bu konu yok; ${h.ad} açıldı.` : `${ist} listeleri henüz eklenmedi; şimdilik ${h.ad} açıldı.`) : (ilk && ilk!==h ? `${ilk.ad} listesinde bu konu yok; ${h.ad} açıldı.` : "");
    vKonuOynat(d, h, k, varOlan, not); }); }
function vKonuOynat(d, h, k, varOlan, not){ const P = h.konu[k], tum = h.listeler.flatMap(l=>l.v), ad = k.split("|").slice(1).join("|");
  const liste = P.map(([vid, sn])=>{ const v = tum.find(x=>x[0]===vid) || [vid, ad, 0, []]; return {v, sn}; });
  vpAc({baslik:ad, alt:`${h.ad}${P.length>1?` · ${P.length} video`:""}`, hoca:h.ad, ders:d, k, liste:liste.map(x=>x.v), i:0, sn:liste[0].sn, basSn:liste.map(x=>x.sn), digerHoca:varOlan.filter(x=>x!==h).map(x=>x.ad), not}); }
function vYokSheet(d, ad){ sheet(`<h3>${esc(ad)}</h3><p class="muted">Bu konunun videosu henüz eklenmedi. Video Kütüphanesi'nde ${esc(d.ad)} hocalarının tüm listelerine bakabilirsin.</p>
  <div class="acts"><button type="button" class="btn" data-close>Kapat</button><button type="button" class="btn pri" data-vk="kutuphane" data-d="${d.id}">Video Kütüphanesi</button></div>`); }
function vKonuBtn(k, sub){ return vdersOf(sub) && vdersOf(sub).id!=="din" ? `<button type="button" class="vkbtn" data-vk="konu" data-k="${esc(k)}" aria-label="${esc(k.split("|").slice(1).join("|"))} konu anlatımı videosu">${icon("play","xs")}</button>` : ""; }

/* ---------- Video Kütüphanesi sayfası (Ders sekmesi) ---------- */
function vSinavlar(h){ const S0 = new Set(h.listeler.flatMap(l=>l.s||[])); return ["TYT","AYT","M"].filter(x=> x==="M" ? [...S0].some(y=>/^M/.test(y)) : S0.has(x)); }
const VSAD = {TYT:"TYT", AYT:"AYT", M:"Maarif"};
function pVideoKutuphane(s){ const head = topbar(`<h1 class="ttl">Ders</h1>`);
  const d = S.vkd ? vdById(S.vkd) : null;
  if(!d) return `${head}<div class="page">${vkGiris(s)}</div>`;
  const v = VK[d.id];
  if(!v || v instanceof Promise){ vkYukle(d.id).then(()=>{ if(S.view==="videolar") render(); }); return `${head}<div class="page">${vkUst("Dersler", "dersler", d.ad)}<div class="card vkbos"><span class="vkspin"></span> ${esc(d.ad)} listeleri yükleniyor…</div></div>`; }
  if(v==="yok") return `${head}<div class="page">${vkUst("Dersler", "dersler", d.ad)}<div class="card empty">${esc(d.ad)} listeleri hazırlanıyor. Yakında burada olacak.</div></div>`;
  const h = S.vkh ? v.hocalar.find(x=>x.ad===S.vkh) : null;
  return `${head}<div class="page">${h ? vkHoca(s, d, h) : vkHocalar(s, d, v)}</div>`; }
const vkUst = (geri, hedef, baslik, alt) => `<div class="vkust"><button type="button" class="vkgeri" data-vk="${hedef}">${icon("back","xs")} ${esc(geri)}</button><div class="vkbas"><b>${esc(baslik)}</b>${alt?`<span class="faint small">${alt}</span>`:""}</div></div>`;
/* ---------- Kendi videolarım: öğrenci YouTube linkini yapıştırıp bizim oynatıcıda izler; koç listeyi görür ---------- */
function ytAyikla(u){ u = String(u||"").trim(); if(/^[\w-]{11}$/.test(u)) return u;
  try{ const x = new URL(/^https?:/i.test(u) ? u : "https://"+u), h = x.hostname.replace(/^(www|m|music)\./,"");
    if(h==="youtu.be") return (x.pathname.slice(1).match(/^[\w-]{11}/)||[])[0] || null;
    if(/(^|\.)youtube(-nocookie)?\.com$/.test(h)){ const v = x.searchParams.get("v"); if(v && /^[\w-]{11}$/.test(v)) return v;
      const m = x.pathname.match(/^\/(shorts|live|embed|v)\/([\w-]{11})/); if(m) return m[2]; } }catch(e){} return null; }
const kvListe = s => Array.isArray(s && s.kvid) ? s.kvid : [];
const KV_DERS = {id:"kendi", ad:"Kendi videolarım"};
function kvOynat(v){ vpAc({baslik:v.b || "YouTube videosu", alt:"Kendi videom", hoca:"YouTube", ders:KV_DERS, k:null, liste:[[v.id, v.b || "YouTube videosu", 0, []]], i:0, sn:null}); }
async function kvBaslik(id){ try{ const c = new AbortController(), t = setTimeout(()=>c.abort(), 4000);
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent("https://www.youtube.com/watch?v="+id)}`, {signal:c.signal}); clearTimeout(t);
    if(!r.ok) return {b:"", yok:r.status===401||r.status===403}; const j = await r.json(); return {b:String(j.title||"").slice(0,140), kanal:String(j.author_name||"").slice(0,60)}; }catch(e){ return {b:""}; } }
async function kvEkle(){ const i = $("#kvLink"), id = ytAyikla(i && i.value);
  if(!id){ if(i && /list=/.test(i.value)) return toast("Oynatma listesinden izlemek istediğin videoyu açıp onun linkini yapıştır"); return toast("Geçerli bir YouTube video linki yapıştır"); }
  const btn = $("#kvBtn"); if(btn){ btn.disabled = true; btn.textContent = "Açılıyor…"; }
  const m = await kvBaslik(id), v = {id, b:m.b || "YouTube videosu", ...(m.kanal?{k:m.kanal}:{}), at:Date.now()};
  mutate(x=>{ x.kvid = [v, ...kvListe(x).filter(y=>y.id!==id)].slice(0, 60); }); save(); render();
  if(m.yok) toast("Bu video uygulama içinde oynatılamayabilir; açılmazsa “YouTube'da aç”a dokun");
  kvOynat(v); }
function kvKart(s){ const L = kvListe(s);
  return `<div class="card kvkart"><div class="sech"><h3>${icon("plus","sm")} Linkle izle</h3></div>
    <p class="muted small" style="margin:4px 0 8px">Başka bir YouTube videosunu buradan izlemek için linkini yapıştır. Kaldığın yer kaydedilir; eklediğin videolar aşağıda birikir.</p>
    <div class="kvsat"><input type="url" id="kvLink" inputmode="url" placeholder="youtube.com/watch?v=… ya da youtu.be/…" aria-label="YouTube linki" autocomplete="off"><button type="button" class="btn pri" id="kvBtn" data-act="kvekle">İzle</button></div>
    ${L.length ? `<div class="kvl"><div class="dkbh">Kendi videolarım · ${L.length}</div>${L.map(v=>{ const p = vYuzde(v.id);
      return `<div class="kvr"><button type="button" class="kvo" data-act="kvoyn" data-v="${esc(v.id)}"><span class="vkr sm"><img src="${vThumb(v.id)}" alt="" loading="lazy">${p>=95?`<span class="vkok">✓</span>`:""}</span><span class="vkvt"><b>${esc(v.b)}</b><span class="faint small">${v.k?esc(v.k)+" · ":""}${p?`%${Math.round(p)} izlendi`:"izlenmedi"}</span></span></button><button type="button" class="iconbtn sm" data-act="kvsil" data-v="${esc(v.id)}" aria-label="Listeden çıkar">${icon("trash","sm")}</button></div>`; }).join("")}</div>` : ""}
  </div>`; }
/* Koç: öğrencinin kendi eklediği videolar */
function kvKocKart(s){ const L = kvListe(s); if(!L.length) return "";
  return `<div class="card"><div class="sech"><h3>${icon("play","sm")} Kendi eklediği videolar</h3><span class="faint small">${L.length} video</span></div>
    <div class="kvl">${L.map(v=>`<a class="kvr kvk" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener"><span class="vkr sm"><img src="${vThumb(v.id)}" alt="" loading="lazy"></span><span class="vkvt"><b>${esc(v.b)}</b><span class="faint small">${v.k?esc(v.k)+" · ":""}${v.at?trDate(iso(new Date(v.at))):""}</span></span></a>`).join("")}</div></div>`; }
function vkGiris(s){ const son = vSon();
  return `${A() ? "" : kvKart(s)}<div class="card vkintro"><div class="sech"><h3>${icon("play","sm")} Video Kütüphanesi</h3></div><p class="muted small" style="margin:6px 0 0">Ders seç, sonra hocayı; hocanın TYT, AYT ve Maarif listeleri sırayla burada. Konu ilerlemesi'nde konunun yanındaki ▶ ile kendi hocanın videosu doğrudan açılır.</p></div>
    ${son && son.v ? `<button type="button" class="card vkson" data-vk="son"><span class="vkr"><img src="${vThumb(son.v[0])}" alt="" loading="lazy"><span class="vkp">▶</span></span><span class="vksont"><small>Kaldığın yerden devam et</small><b>${esc(son.baslik||son.v[1])}</b><span class="faint small">${esc(son.alt||"")}</span><span class="vkbar"><i style="width:${vYuzde(son.v[0])}%"></i></span></span></button>` : ""}
    <div class="vkdersler">${VD.map(d=>{ const hk = vHocaAdi(s, d);
      return `<button type="button" class="vkders" data-vk="ders" data-d="${d.id}" style="--sc:var(--c-${d.g})"><span class="vkdi">${esc(d.ad.slice(0,2))}</span><span class="vkdt"><b>${esc(d.ad)}</b><span class="faint small">${hk?`Hocan: ${esc(hk)}`:"Hocalar"}</span></span>${icon("chev","xs")}</button>`; }).join("")}</div>`; }
function vkHocalar(s, d, v){ const sira = vHocaSira(s, d, v), benim = sira[0], dolu = v.hocalar.filter(vkDolu), bos = v.hocalar.filter(h=>!vkDolu(h));
  const sirali = [...(benim?[benim]:[]), ...dolu.filter(h=>h!==benim)];
  const kart = h => { const sv = vSinavlar(h), n = h.listeler.reduce((a,l)=>a+l.v.length,0);
    return `<button type="button" class="vkhoca ${h===benim?"benim":""}" data-vk="hoca" data-h="${esc(h.ad)}"><span class="vkav">${esc(initials(h.ad))}</span><span class="vkdt"><b>${esc(h.ad)}${h===benim?` <span class="pill ac">Senin hocan</span>`:""}</b><span class="vkcips">${sv.map(x=>`<i>${VSAD[x]}</i>`).join("")}<span class="faint small">${n} video</span></span></span>${icon("chev","xs")}</button>`; };
  return `${vkUst("Dersler", "dersler", d.ad, `${dolu.length} hoca`)}
    <div class="vkhocalar">${sirali.map(kart).join("") || `<div class="card empty">${esc(d.ad)} listeleri hazırlanıyor.</div>`}</div>
    ${bos.length?`<details class="vkyakin"><summary class="faint small">Yakında eklenecek hocalar (${bos.length})</summary><div class="vkyl">${bos.map(h=>`<span>${esc(h.ad)}</span>`).join("")}</div></details>`:""}`; }
function vkHoca(s, d, h){ const sv = vSinavlar(h); let ex = S.vks && sv.includes(S.vks) ? S.vks : (isMaarif(s) && sv.includes("M") ? "M" : sv[0]);
  const sinif = isMaarif(s) ? "M" + parseInt(s.sinif) : null;
  let L = h.listeler.filter(l=> ex==="M" ? (l.s||[]).some(x=>/^M/.test(x)) : (l.s||[]).includes(ex));
  if(ex==="M") L = L.slice().sort((a,b)=> ((a.s||[]).includes(sinif) ? -1 : 0) - ((b.s||[]).includes(sinif) ? -1 : 0) || String(a.s).localeCompare(String(b.s), "tr", {numeric:true}));
  const top = h.listeler.reduce((a,l)=>a+l.v.length,0);
  return `${vkUst(d.ad, "hocalar", h.ad, `${top} video`)}
    ${sv.length>1?`<div class="seg">${sv.map(x=>`<button data-vk="sinav" data-v="${x}" aria-pressed="${x===ex}">${VSAD[x]}</button>`).join("")}</div>`:""}
    ${L.map((l, li)=>{ const toplam = l.v.reduce((a,x)=>a+(x[2]||0),0), gi = h.listeler.indexOf(l);
      return `<div class="card vkliste"><div class="sech"><h3>${esc(l.ad)}</h3><span class="faint small">${l.v.length} video${toplam?` · ${vSure(toplam)}`:""}</span></div>
        ${ex==="M"?`<div class="faint small">${(l.s||[]).filter(x=>/^M/.test(x)).map(x=>x.slice(1)+". sınıf").join(", ")}</div>`:""}
        <ol class="vklist">${l.v.map((x, i)=>{ const p = vYuzde(x[0]), B = x[3]||[];
          return `<li><button type="button" class="vkv" data-vk="oynat" data-h="${esc(h.ad)}" data-l="${gi}" data-i="${i}"><span class="vkno num">${i+1}</span><span class="vkr sm"><img src="${vThumb(x[0])}" alt="" loading="lazy">${p>=95?`<span class="vkok">✓</span>`:""}</span><span class="vkvt"><b>${esc(x[1])}</b><span class="faint small">${x[2]?vSure(x[2]):""}${B.length?` · ${B.length} bölüm`:""}${x[4]===0?" · YouTube'da açılır":""}</span>${p?`<span class="vkbar"><i style="width:${p}%"></i></span>`:""}</span></button>
            ${B.length?`<details class="vkbl"><summary>Bölümler</summary><div>${B.map(([sn, ad])=>`<button type="button" data-vk="oynat" data-h="${esc(h.ad)}" data-l="${gi}" data-i="${i}" data-sn="${sn}"><span class="num">${vSn(sn)}</span>${esc(ad)}</button>`).join("")}</div></details>`:""}</li>`; }).join("")}</ol></div>`; }).join("") || `<div class="card empty">Bu sınav için liste yok.</div>`}
    <p class="faint small" style="text-align:center">Videolar hocaların kendi YouTube kanallarından açılır.</p>`; }

/* ---------- Oynatıcı: render()'dan bağımsız katman (video yeniden yüklenmesin), kumanda Zekacademy'nin ---------- */
const VP = {p:null, o:null, oyn:false, tim:null, oyt:null};
function ytHazir(){ return new Promise((res, rej)=>{ if(window.YT && YT.Player) return res(); const eski = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = ()=>{ eski && eski(); res(); };
  if(!document.getElementById("ytapi")){ const sc = document.createElement("script"); sc.id = "ytapi"; sc.src = "https://www.youtube.com/iframe_api"; sc.onerror = rej; document.head.appendChild(sc); } setTimeout(()=>rej(new Error("zaman")), 9000); }); }
const vpZaman = () => { try{ return VP.p && VP.p.getCurrentTime ? VP.p.getCurrentTime() : (VP.o||{}).sn||0; }catch(e){ return (VP.o||{}).sn||0; } };
function vpKaydet(){ const o = VP.o; if(!o || !VP.p || !VP.p.getDuration) return; const t = vpZaman(), d = VP.p.getDuration(); if(!t) return; const v = o.liste[o.i]; vIzYaz(v[0], t, d);
  try{ localStorage.setItem(VIK()+"-son", JSON.stringify({v, baslik:o.baslik, alt:o.alt, ders:o.ders.id, hoca:o.hoca, k:o.k||null, l:o.l, i:o.li!=null ? o.li+o.i : null})); }catch(e){} }
function vpAc(o){ closeSheet(); vpKapat(true); VP.o = o; const v = o.liste[o.i], P = o.liste, B = v[3]||[];
  if(o.sn==null){ const x = vIz()[v[0]]; o.sn = x && x[1] && x[0] < x[1]-20 ? x[0] : 0; }
  const el = document.createElement("div"); el.id = "vp"; el.className = "vp"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Video");
  el.innerHTML = `<div class="vpust"><button class="iconbtn" data-vp="kapat" aria-label="Geri">${icon("back")}</button><div class="vpbas"><b>${esc(o.baslik)}</b><span class="faint small">${esc(o.alt||"")}</span></div></div>
    <div class="vpana"><div class="vpsol">
    <div class="oyn" id="oyn"><div class="vpvid"><div id="ytp"></div></div>
      <div class="oyb" id="oyb" hidden>
        <div class="oyc" id="oyc" role="slider" aria-label="Videoda ilerle" aria-valuemin="0" aria-valuemax="100" tabindex="0"><div class="oyct"><i class="oycy" id="oycy"></i><i class="oycd" id="oycd"></i>${B.slice(1).map(([t])=>`<b class="oybl" data-t="${t}"></b>`).join("")}</div><span class="oytop" id="oytop"></span></div>
        <div class="oyr"><button class="oyd buyuk" data-oy="oynat" aria-label="Oynat" id="oyoynat">▶</button><button class="oyd" data-oy="geri" aria-label="10 saniye geri">⟲<small>10</small></button><button class="oyd" data-oy="ileri" aria-label="10 saniye ileri">⟳<small>10</small></button><span class="oyz" id="oyz">0:00</span><span class="oyara"></span><button class="oyd yazi" data-oy="cc" aria-label="Alt yazı" aria-pressed="false" id="oycc">CC</button><button class="oyd yazi" data-oy="hiz" aria-label="Oynatma hızı" id="oyhiz">${String(vpHiz()).replace(".",",")}x</button><button class="oyd" data-oy="tam" aria-label="Tam ekran">⛶</button></div>
      </div></div>
    <div class="vpbilgi"><b>${esc(v[1])}</b><span class="faint small">${esc(o.hoca)}${v[2]?" · "+vSure(v[2]):""} · <a href="https://www.youtube.com/watch?v=${esc(v[0])}${o.sn?"&t="+Math.floor(o.sn)+"s":""}" target="_blank" rel="noopener">YouTube'da aç</a></span>${o.not?`<span class="vpnot">${esc(o.not)}</span>`:""}</div>
    ${B.length?`<div class="dkbolum"><div class="dkbh">Bölümler · ${B.length}</div><div class="dkbl" id="vpbl">${B.map(([t,ad],i)=>`<button data-vp="git" data-sn="${t}" data-bi="${i}"><span>${vSn(t)}</span>${esc(ad)}</button>`).join("")}</div></div>`:""}
    ${o.digerHoca && o.digerHoca.length?`<div class="dkbolum"><div class="dkbh">Başka hocadan izle</div><div class="vpdh">${o.digerHoca.map(n=>`<button class="btn sm" data-vp="hoca" data-h="${esc(n)}">${esc(n)}</button>`).join("")}</div></div>`:""}
    </div>${P.length>1?`<div class="vpsag"><div class="dkbh">${o.k?"Bu konunun videoları":"Listedeki videolar"} · ${P.length}</div><ol class="vpsira" id="vpsira">${P.map((x,i)=>`<li><button data-vp="parca" data-i="${i}" class="${i===o.i?"on":""}" ${i===o.i?'aria-current="true"':""}><span class="vkr sm"><img src="${vThumb(x[0])}" alt="" loading="lazy"></span><span class="vkvt"><b>${esc(x[1])}</b><span class="faint small">${x[2]?vSure(x[2]):""}</span></span></button></li>`).join("")}</ol></div>`:""}</div>`;
  document.body.appendChild(el); document.body.classList.add("dersacik");
  const aktif = el.querySelector("#vpsira .on"); if(aktif) setTimeout(()=>aktif.scrollIntoView({block:"nearest"}), 50);
  const sade = () => { const y = $("#ytp"); if(y) y.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v[0]}?rel=0&playsinline=1&start=${Math.floor(o.sn||0)}" allow="encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`; };
  if(v[4]===0){ sade(); } else ytHazir().then(()=>{ if(VP.o!==o) return; VP.p = new YT.Player("ytp", { host:"https://www.youtube-nocookie.com", videoId:v[0], playerVars:{ start:Math.floor(o.sn||0), rel:0, playsinline:1, modestbranding:1, controls:0, fs:0, iv_load_policy:3, disablekb:1, cc_load_policy:0, cc_lang_pref:"tr" },
    events:{ onReady: ev=>{ const b = $("#oyb"); if(b) b.hidden = false; oyBasla(); try{ ev.target.setPlaybackRate(vpHiz()); }catch(_){} },
      onError: ev=>{ if(VP.o===o){ const b = $("#oyb"); if(b) b.hidden = true; if(ev && (ev.data===101 || ev.data===150)){ gmYaz(v[0], 0); const y = $("#ytp"); if(y) y.outerHTML = `<div class="vpyok"><b>Bu video yalnız YouTube'da açılıyor</b><a class="btn pri" href="https://www.youtube.com/watch?v=${esc(v[0])}${o.sn?"&t="+Math.floor(o.sn)+"s":""}" target="_blank" rel="noopener">YouTube'da aç</a></div>`; } else sade(); } },
      onStateChange: ev=>{ VP.oyn = ev.data===1; oyCiz(); if(ev.data===2 || ev.data===0) vpKaydet(); if(ev.data===0 && o.i < P.length-1){ toast("Sıradaki video açılıyor"); setTimeout(()=>{ if(VP.o===o) vpAc({...o, i:o.i+1, sn:(o.basSn||[])[o.i+1]||0}); }, 1200); } } } }); }).catch(sade);
  clearInterval(VP.tim); VP.tim = setInterval(()=>{ if(!VP.oyn) return; vpKaydet(); bolumIsaretle(); }, 3000);
  geriKoruma(); }
function vpHiz(){ try{ return +localStorage.getItem("zk-vhiz") || 1; }catch(e){ return 1; } }
function oyCiz(){ const p = VP.p; if(!p || !p.getDuration) return; let t = 0, d = 0, y = 0; try{ t = p.getCurrentTime()||0; d = p.getDuration()||0; y = p.getVideoLoadedFraction()||0; }catch(_){ return; } if(d) t = Math.min(t, d);
  const f = $("#oycd"), yb = $("#oycy"), z = $("#oyz"), o = $("#oyoynat"), c = $("#oyc"); if(!f) return;
  f.style.width = (d ? t/d*100 : 0) + "%"; yb.style.width = (y*100) + "%"; z.innerHTML = `${vSn(t)}<span class="oyzt"> / ${vSn(d)}</span>`; if(c) c.setAttribute("aria-valuenow", Math.round(d ? t/d*100 : 0));
  o.textContent = VP.oyn ? "❚❚" : "▶"; o.setAttribute("aria-label", VP.oyn ? "Durdur" : "Oynat");
  if(d) document.querySelectorAll("#oyc [data-t]").forEach(e=>{ e.style.left = (Math.min(1, +e.dataset.t/d)*100) + "%"; }); }
function oyBasla(){ clearInterval(VP.oyt); VP.oyt = setInterval(()=>{ if(!$("#oyb")) return clearInterval(VP.oyt); oyCiz(); }, 250); oyCiz();
  const c = $("#oyc"); if(!c) return; let sur = false;
  const git = e => { const r = c.getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left)/r.width)); try{ const d = VP.p.getDuration(); VP.p.seekTo(x*d, true); const tp = $("#oytop"); if(tp){ tp.textContent = vSn(x*d); tp.style.left = (x*100)+"%"; } }catch(_){} oyCiz(); };
  c.addEventListener("pointerdown", e=>{ sur = true; c.setPointerCapture(e.pointerId); c.classList.add("sur"); git(e); });
  c.addEventListener("pointermove", e=>{ if(sur) git(e); });
  const bit = ()=>{ if(!sur) return; sur = false; c.classList.remove("sur"); vpKaydet(); bolumIsaretle(); };
  c.addEventListener("pointerup", bit); c.addEventListener("pointercancel", bit);
  c.addEventListener("keydown", e=>{ if(e.key==="ArrowRight"||e.key==="ArrowLeft"){ e.preventDefault(); oyAtla(e.key==="ArrowRight"?5:-5); } }); }
function oyAltYazi(acik){ const p = VP.p; if(!p) return; try{ if(acik){ p.loadModule("captions"); p.setOption("captions", "track", {languageCode:"tr"}); } else { p.setOption("captions", "track", {}); p.unloadModule("captions"); } }catch(_){} const b = $("#oycc"); if(b) b.setAttribute("aria-pressed", acik); }
function oyAtla(sn){ try{ VP.p.seekTo(Math.max(0, VP.p.getCurrentTime()+sn), true); }catch(_){} oyCiz(); }
function bolumIsaretle(){ const o = VP.o; if(!o) return; const B = o.liste[o.i][3]||[]; if(!B.length) return; const t = vpZaman(); let i = 0; B.forEach(([s],j)=>{ if(t>=s) i = j; }); document.querySelectorAll("#vpbl button").forEach(b=>b.classList.toggle("on", +b.dataset.bi===i)); }
function vpKapat(sessiz){ const el = $("#vp"); if(!el) return; vpKaydet(); clearInterval(VP.tim); clearInterval(VP.oyt); try{ VP.p && VP.p.destroy && VP.p.destroy(); }catch(e){} VP.p = null; VP.o = null; VP.oyn = false; el.remove(); document.body.classList.remove("dersacik"); if(!sessiz) render(); }
/* Hızlı Tekrar görselleri: dokununca tam ekranda büyüt (küçük yazılar telefonda okunabilsin) — 3 Aralık */
function svBuyut(kaynak){ const svg = kaynak.querySelector("svg"); if(!svg || $("#svb")) return; let k = 2;
  const el = document.createElement("div"); el.id = "svb"; el.setAttribute("role","dialog"); el.setAttribute("aria-label","Görsel büyütüldü");
  el.innerHTML = `<div class="svbust"><button class="iconbtn" data-svb="eksi" aria-label="Küçült">−</button><button class="iconbtn" data-svb="arti" aria-label="Büyüt">+</button><button class="iconbtn" data-svb="kapat" aria-label="Kapat">${icon("x")}</button></div><div class="svbic"><div class="svbsv">${svg.outerHTML}</div></div>`;
  document.body.appendChild(el); document.body.style.overflow = "hidden"; geriKoruma();
  const sv = el.querySelector(".svbsv"), boy = () => { sv.style.width = Math.round(Math.min(innerWidth, 900) * k) + "px"; }; boy();
  el.addEventListener("click", e=>{ const b = e.target.closest("[data-svb]"); if(!b) return; const a = b.dataset.svb;
    if(a==="kapat"){ el.remove(); document.body.style.overflow = ""; } else { k = Math.max(1, Math.min(4, k + (a==="arti" ? .5 : -.5))); boy(); } }); }
document.addEventListener("click", e=>{ const g = e.target.closest && e.target.closest(".ktsv"); if(g && !$("#svb")) svBuyut(g); });
document.addEventListener("click", e=>{ const b = e.target.closest && e.target.closest("[data-oy]"); if(!b || !VP.p) return; const a = b.dataset.oy;
  if(a==="oynat"){ try{ VP.oyn ? VP.p.pauseVideo() : VP.p.playVideo(); }catch(_){} }
  else if(a==="cc"){ const acik = b.getAttribute("aria-pressed")!=="true"; oyAltYazi(acik); toast(acik ? "Alt yazı açık" : "Alt yazı kapalı"); }
  else if(a==="geri") oyAtla(-10); else if(a==="ileri") oyAtla(10);
  else if(a==="hiz"){ const L = [1,1.25,1.5,2], r = L[(L.indexOf(vpHiz())+1)%L.length]; try{ localStorage.setItem("zk-vhiz", r); }catch(_){} try{ VP.p.setPlaybackRate(r); }catch(_){} b.textContent = String(r).replace(".",",")+"x"; }
  else if(a==="tam"){ const w = $("#oyn"); try{ if(document.fullscreenElement) document.exitFullscreen(); else if(w.requestFullscreen) w.requestFullscreen().then(()=>{ try{ screen.orientation.lock("landscape").catch(()=>{}); }catch(_){} }).catch(()=>{}); else if(w.webkitRequestFullscreen) w.webkitRequestFullscreen(); else toast("Tam ekran için telefonunu yan çevir"); }catch(_){} }
});
document.addEventListener("keydown", e=>{ if(!VP.p || !$("#vp") || /input|textarea|select/i.test((e.target||{}).tagName||"")) return; if(e.key===" "||e.key==="k"){ e.preventDefault(); try{ VP.oyn ? VP.p.pauseVideo() : VP.p.playVideo(); }catch(_){} } else if(e.key==="j") oyAtla(-10); else if(e.key==="l") oyAtla(10); else if(e.key==="Escape") vpKapat(); });
document.addEventListener("click", e=>{ const b = e.target.closest && e.target.closest("[data-vp]"); if(!b || !VP.o) return; const a = b.dataset.vp, o = VP.o;
  if(a==="kapat") return vpKapat();
  if(a==="git"){ const t = +b.dataset.sn; try{ VP.p.seekTo(t, true); VP.p.playVideo(); }catch(_){ o.sn = t; vpAc({...o}); return; } setTimeout(bolumIsaretle, 300); $("#vp").scrollTo({top:0, behavior:"smooth"}); return; }
  if(a==="parca"){ vpKaydet(); const i = +b.dataset.i; vpAc({...o, i, sn:o.basSn ? (o.basSn[i]||0) : null}); return; }
  if(a==="hoca"){ vpKaydet(); const v = vkVeri(o.ders.id); if(!v) return; const h = v.hocalar.find(x=>x.ad===b.dataset.h); if(!h || !h.konu[o.k]) return; const digerleri = vHocaSira(st(), o.ders, v).filter(x=>x.konu && x.konu[o.k]); vKonuOynat(o.ders, h, o.k, digerleri, ""); return; }
});
/* ---------- Kamp videoları uygulamanın içinde (koç, 2 Ocak 2027) ----------
   Kanal sahibi gömmeyi kapattıysa (oEmbed 401/403) bağlantı eskisi gibi YouTube'da açılır. Durum, ekrandaki videolar için önceden sorulur ki dokununca beklenmesin;
   cevap gelmediyse oynatıcı açılır, YouTube izin vermezse oynatıcıda "YouTube'da aç" düğmesi çıkar. Liste cihazda tutulur, repoda video listesi yok. */
let GM = null; const GMSOR = new Set();
function gmAl(){ if(!GM){ try{ GM = JSON.parse(localStorage.getItem("zk-gomme")||"{}") || {}; }catch(e){ GM = {}; } } return GM; }
function gmYaz(id, ok){ const o = gmAl(); o[id] = [ok, Date.now()]; try{ localStorage.setItem("zk-gomme", JSON.stringify(Object.fromEntries(Object.entries(o).sort((a,b)=>b[1][1]-a[1][1]).slice(0, 300)))); }catch(e){} }
const gmYok = id => { const x = gmAl()[id]; return !!x && x[0]===0 && Date.now()-x[1] < 30*864e5; };
function gmSor(){ let n = 0; document.querySelectorAll("a[data-kmv]").forEach(a=>{ const id = a.dataset.kmv, x = gmAl()[id]; if(n>=8 || GMSOR.has(id) || (x && Date.now()-x[1] < 30*864e5)) return; GMSOR.add(id); n++;
  fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent("https://www.youtube.com/watch?v="+id)}`).then(r=>{ if(r.ok) gmYaz(id, 1); else if(r.status===401 || r.status===403) gmYaz(id, 0); }).catch(()=>{}); }); }
setInterval(()=>{ if(!document.hidden && S.me && KAMP()) gmSor(); }, 1500);
function kmVidOynat(id, metin, url, dk){ const c = kmVidCoz(metin) || {baslik:metin, hoca:""}, bas = +((String(url).match(/[?&]t=(\d+)/)||[])[1]||0), x = vIz()[id];
  /* Uzun videonun içinden başlayan adım: kaldığı yer yalnız bu adımın aralığındaysa oradan, değilse adımın başından */
  const sn = bas ? (x && x[0] > bas && x[0] < bas + Math.max(10, dk||0)*90 ? x[0] : bas) : null;
  vpAc({baslik:c.baslik || "Video", alt:c.hoca || "", hoca:c.hoca || "YouTube", ders:{id:"kamp", ad:"Kamp"}, k:null, not:metin, liste:[[id, c.baslik || "Video", 0, []]], i:0, sn}); }
document.addEventListener("click", e=>{ const a = e.target.closest && e.target.closest("a[data-kmv]"); if(!a || e.ctrlKey || e.metaKey || e.shiftKey || gmYok(a.dataset.kmv)) return; e.preventDefault(); kmVidOynat(a.dataset.kmv, a.dataset.t, a.href, +a.dataset.dk); });
/* Kütüphane ve konu düğmeleri */
document.addEventListener("click", e=>{ const b = e.target.closest && e.target.closest("[data-vk]"); if(!b) return; const a = b.dataset.vk; e.preventDefault();
  if(a==="konu") return vKonuAc(b.dataset.k);
  if(a==="kutuphane"){ closeSheet(); S.vkd = b.dataset.d; S.vkh = null; S.view = "videolar"; render(); window.scrollTo(0,0); return; }
  if(a==="ders"){ S.vkd = b.dataset.d; S.vkh = null; S.vks = null; if(S.view!=="videolar"){ S.view = "videolar"; closeSheet(); } render(); window.scrollTo(0,0); return; }
  if(a==="dersler"){ S.vkd = null; S.vkh = null; render(); window.scrollTo(0,0); return; }
  if(a==="hoca"){ S.vkh = b.dataset.h; S.vks = null; render(); window.scrollTo(0,0); return; }
  if(a==="hocalar"){ S.vkh = null; render(); window.scrollTo(0,0); return; }
  if(a==="sinav"){ S.vks = b.dataset.v; render(); return; }
  if(a==="oynat"){ const d = vdById(S.vkd), v = vkVeri(S.vkd); if(!d || !v) return; const h = v.hocalar.find(x=>x.ad===b.dataset.h), l = h && h.listeler[+b.dataset.l]; if(!l) return;
    vpAc({baslik:l.ad, alt:h.ad, hoca:h.ad, ders:d, liste:l.v, i:+b.dataset.i, sn:b.dataset.sn!=null ? +b.dataset.sn : null, l:+b.dataset.l, li:0}); return; }
  if(a==="son"){ const s0 = vSon(); if(!s0 || !s0.v) return; if(s0.ders==="kendi") return kvOynat({id:s0.v[0], b:s0.baslik}); const d = vdById(s0.ders); if(!d) return;
    vkYukle(d.id).then(v=>{ const h = v && v!=="yok" && v.hocalar.find(x=>x.ad===s0.hoca);
      if(h && s0.k && h.konu[s0.k]) return vKonuOynat(d, h, s0.k, vHocaSira(st(), d, v).filter(x=>x!==h && x.konu && x.konu[s0.k]), "");
      const l = h && h.listeler[s0.l]; const i = l ? l.v.findIndex(x=>x[0]===s0.v[0]) : -1;
      vpAc(i>=0 ? {baslik:l.ad, alt:h.ad, hoca:h.ad, ders:d, liste:l.v, i, sn:null, l:s0.l, li:0} : {baslik:s0.baslik, alt:s0.alt, hoca:s0.hoca||"", ders:d, liste:[s0.v], i:0, sn:null}); }); return; }
});

init();


document.addEventListener("keydown", e=>{ if(e.target && e.target.id==="szSor" && e.key==="Enter" && !e.shiftKey){ e.preventDefault(); szAct("szsor"); } });
document.addEventListener("change", e=>{ if(e.target && e.target.closest && e.target.closest(".gsl")){ const n = document.querySelectorAll(".gsl input:checked").length, el = $("#gr-say"); if(el) el.textContent = n+" seçili"; } });

document.addEventListener("keydown", e=>{ if(e.target && e.target.id==="msgYaz" && e.key==="Enter" && !e.shiftKey && matchMedia("(pointer:fine)").matches){ e.preventDefault(); msgGonderBas(); } });
document.addEventListener("visibilitychange", ()=>{ if(document.visibilityState==="visible") msgOkuIsaretle(); });
/* Kamp paneli arama: yazdıkça süz, odak ve imleç korunur */
let kmkAraZ = 0;
document.addEventListener("input", e=>{
  if(e.target && e.target.matches && e.target.matches('input[data-km="net"]')){ const v = e.target.value.replace(",", "."); S.kmTnet = v; const dusuk = v !== "" && +v >= 0 && +v < KM_TEMEL_NET; document.querySelectorAll("[data-kmtemel]").forEach(x => x.hidden = !dusuk); document.querySelectorAll("[data-kmtemel-yok]").forEach(x => x.hidden = dusuk); { const t = kmMatTur(v); document.querySelectorAll("[data-kmmat]").forEach(x => x.hidden = x.dataset.kmmat !== (t || "acil")); } const ok = (S.kmTd || kmK(st()||{}).durum) && v !== "" && +v >= 0 && +v <= 40; const btn = document.querySelector(".kmgo"); if(btn) btn.disabled = !ok; return; } const t = e.target; if(!(t && t.dataset && t.dataset.km==="ara") || !A()) return; KMK.q = t.value; clearTimeout(kmkAraZ);
  kmkAraZ = setTimeout(()=>{ const pos = t.selectionStart; render(); const y = $('input[data-km="ara"]'); if(y){ y.focus(); try{ y.setSelectionRange(pos, pos); }catch(er){} } }, 250); });
