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
    yaz("index.json", index)

if __name__ == "__main__":
    if len(sys.argv) != 2: sys.exit(__doc__)
    main(sys.argv[1])
