#!/usr/bin/env python3
"""Hızlı Tekrar (konu anlatımı) içeriğini functions/konu/ altına paketler; havuzGetir (tur: konuIndex / konuHedef) sunar.
Sorular functions/havuz/ içinden id ile alınıp hedefin içine gömülür (önce havuz-paketle.py çalışmış olmalı).
Kullanım: python3 tools/konu-paketle.py "/yol/KONU ANLATIM FÖYLERİ"   (içinde "TYT FİZİK/icerik/*.json" vb.)"""
import json, glob, os, re, sys, shutil, gzip

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CIKTI = os.path.join(KOK, "functions", "konu")
HAVUZ = os.path.join(KOK, "functions", "havuz")
DERSLER = [
  ("tyt-fiz", "TYT", "Fizik", "TYT FİZİK", "#1F9D49", ["Fizik Bilimine Giriş", "Madde ve Özellikleri", "Hareket ve Kuvvet", "Dinamik", "İş, Güç ve Enerji", "Isı, Sıcaklık ve Genleşme", "Elektrik", "Manyetizma", "Basınç", "Sıvıların Kaldırma Kuvveti", "Dalgalar", "Optik"]),
  ("tyt-kim", "TYT", "Kimya", "TYT KİMYA", "#7A3FE0", ["Kimya Bilimi", "Atom ve Periyodik Sistem", "Kimyasal Türler Arası Etkileşimler", "Maddenin Hâlleri", "Doğa ve Kimya", "Kimyanın Temel Kanunları ve Kimyasal Hesaplamalar", "Karışımlar", "Asitler, Bazlar ve Tuzlar", "Kimya Her Yerde"]),
  ("tyt-bio", "TYT", "Biyoloji", "TYT BİYOLOJİ", "#1E9E4A", ["Canlıların Ortak Özellikleri", "Canlıların Temel Bileşenleri", "Hücre ve Organeller – Madde Geçişleri", "Canlıların Sınıflandırılması", "Hücrede Bölünme – Üreme", "Kalıtım", "Ekosistem"]),
]
# Matematik: her bölüm (NN-ad.json) bir "hedef"; bölümler aşağıdaki ünitelere toplanır. Biçim: parcalar (kural + 2 mini örnek).
MAT = ("tyt-mat", "TYT", "Matematik", "TYT AYT MATEMATİK", "#1F6FD8",
  [("Sayılar", range(1, 6)), ("Denklem ve Eşitsizlik", range(6, 12)), ("Problemler", range(12, 23)),
   ("Mantık ve Kümeler", range(23, 25)), ("Fonksiyonlar", range(25, 26)), ("Sayma, Olasılık ve Veri", range(26, 29))])
MAT_ALANLAR = ["yol", "baslik", "parcalar", "tuzaklar"]
MAT_RENK = {"a": "#1F6FD8", "k": "#1656AE", "z": "#E5EFFC", "da": "#6EA8FF", "dz": "#16263F"}
# Geometri (TYT-AYT tek kitap): matematik biçimi + şekilli kural kartları (parcalar[].sekilli) ve şekilli mini örnekler.
# TYT GEOMETRİ/icerik 01–19, AYT GEOMETRİ/icerik 01–10 → 20–29 olarak numaralanır.
GEO = ("geo", "TYT-AYT", "Geometri", [("TYT GEOMETRİ", 0), ("AYT GEOMETRİ", 19)], "#C42F7A",
  [("Açılar ve Üçgenler", range(1, 10)), ("Çokgenler ve Dörtgenler", range(10, 18)), ("Katı Cisimler (TYT)", range(18, 20)),
   ("AYT · Analitik Geometri ve Dönüşümler", range(20, 23)), ("AYT · Çember ve Daire", range(23, 27)), ("AYT · Silindir, Koni, Küre", range(27, 30))])
GEO_RENK = {"a": "#C42F7A", "k": "#9E2262", "z": "#FBE7F1", "da": "#F07AB4", "dz": "#3A1729"}
ALANLAR = ["yol", "baslik", "renk", "haplar", "hedef", "radar", "temel", "zincir", "benzet", "bilmen", "sema", "kodlar", "kural", "tablo", "notlar", "tuzaklar"]

def yaz(rel, veri):
    p = os.path.join(CIKTI, rel + ".gz"); os.makedirs(os.path.dirname(p), exist_ok=True)
    with gzip.GzipFile(p, "wb", mtime=0) as f: f.write(json.dumps(veri, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))

def main(kaynak):
    soru = {}
    for f in glob.glob(os.path.join(HAVUZ, "*", "*.json.gz")):
        d = json.load(gzip.open(f))
        if isinstance(d, list): soru.update({q["id"]: q for q in d})
    shutil.rmtree(CIKTI, ignore_errors=True)
    index = {"dersler": []}
    for kod, sinav, ad, klasor, renk, uniteler in DERSLER:
        dosyalar = glob.glob(os.path.join(kaynak, klasor, "icerik", "*.json"))
        if not dosyalar: continue
        hedefler = []
        for f in dosyalar:
            no = os.path.basename(f)[:-5]
            if not re.fullmatch(r"\d+-\d+", no): continue
            D = json.load(open(f, encoding="utf-8")); u, h = map(int, no.split("-"))
            eksik = [i for i in D["sorular"] if i not in soru]
            if eksik: sys.exit(f"{klasor}/{no}: havuzda yok: {eksik}")
            veri = {k: D[k] for k in ALANLAR if k in D}
            veri.update(id=no, kod=kod, sorular=[soru[i] for i in D["sorular"]])
            yaz(f"{kod}/{no}.json", veri)
            hap = " ".join(t for t, _ in D["haplar"])
            sure = re.search(r"(\d+)\s*dk", hap)
            hedefler.append((u, h, {"id": no, "baslik": D["baslik"], "dk": int(sure.group(1)) if sure else None, "sik": "sık" in hap, "soru": len(D["sorular"])}))
        hedefler.sort(key=lambda x: (x[0], x[1]))
        U = [{"no": i, "ad": a, "hedefler": [x for uu, _, x in hedefler if uu == i]} for i, a in enumerate(uniteler, 1)]
        index["dersler"].append({"kod": kod, "sinav": sinav, "ad": ad, "renk": renk, "uniteler": [x for x in U if x["hedefler"]]})
        print(kod, len(hedefler), "hedef")
    mat(kaynak, soru, index)
    mat(kaynak, soru, index, GEO, GEO_RENK)
    yaz("index.json", index)

def mat(kaynak, soru, index, cfg=MAT, renkler=MAT_RENK):
    kod, sinav, ad, klasorler, renk, uniteler = cfg
    if isinstance(klasorler, str): klasorler = [(klasorler, 0)]
    hedefler = []
    for klasor, kay in klasorler:
      dosyalar = sorted(glob.glob(os.path.join(kaynak, klasor, "icerik", "*.json")))
      if not dosyalar: continue
      os_say = json.load(open(os.path.join(kaynak, klasor, "_dizgi", "osym_sayilari.json"), encoding="utf-8"))
      for f in dosyalar:
        no0 = os.path.basename(f)[:2]
        if not re.fullmatch(r"\d\d", no0): continue
        no = f"{int(no0) + kay:02d}"
        D = json.load(open(f, encoding="utf-8"))
        eksik = [i for i in D["sorular"] if i not in soru]
        if eksik: sys.exit(f"{klasor}/{no0}: havuzda yok: {eksik}")
        n = os_say.get(no0); ort = (n or 0) / 9
        haplar = ([["ÖSYM'de sık", "yes"]] if ort >= 1 else []) + ([["Yılda ort. " + f"{ort:.1f}".replace(".", ",") + " soru", ""]] if n else [["2018–2026'da sorulmadı", ""]])
        veri = {k: D[k] for k in MAT_ALANLAR if k in D}
        veri.update(id=no, kod=kod, tur="mat", haplar=haplar, renk=renkler, sorular=[soru[i] for i in D["sorular"]])
        yaz(f"{kod}/{no}.json", veri)
        hedefler.append((int(no), {"id": no, "baslik": D["baslik"], "dk": None, "sik": ort >= 1, "soru": len(D["sorular"]), "kitap": int(no)}))
    if not hedefler: return
    hedefler.sort(key=lambda x: x[0])
    U = [{"no": i, "ad": a, "hedefler": [x for nn, x in hedefler if nn in r]} for i, (a, r) in enumerate(uniteler, 1)]
    index["dersler"].append({"kod": kod, "sinav": sinav, "ad": ad, "renk": renk, "uniteler": [x for x in U if x["hedefler"]]})
    print(kod, len(hedefler), "bölüm")

if __name__ == "__main__":
    if len(sys.argv) != 2: sys.exit(__doc__)
    main(sys.argv[1])
