# Yasal metinlerin kaynağı (Markdown). Değiştirince: python3 kamp-site/yasal-kaynak/build.py kamp-site/public/yasal
import markdown, re, os, sys, html
SRC = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = sys.argv[1]
DOCS = [
    ('1_on-bilgilendirme', 'on-bilgilendirme', 'Ön Bilgilendirme Formu'),
    ('2_mesafeli-hizmet-sozlesmesi', 'mesafeli-hizmet-sozlesmesi', 'Mesafeli Hizmet Sözleşmesi'),
    ('3_kullanim-kosullari', 'kullanim-kosullari', 'Kullanım Koşulları'),
    ('4_cayma-ve-iade', 'cayma-ve-iade', 'Cayma ve İade Koşulları'),
    ('5_kvkk-aydinlatma', 'kvkk', 'KVKK Aydınlatma Metni'),
    ('6_acik-riza', 'acik-riza', 'Açık Rıza Metni'),
]
GUN = '15 Aralık 2026'
import json
KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FIYAT = json.load(open(os.path.join(KOK, 'functions', 'fiyat.json')))
def tl(n): return f'{n:,}'.replace(',', '.')
CSS = '''
:root{--bg:#F5F6F8;--card:#fff;--ink:#0F1A14;--mut:#5B6670;--line:#E3E6EB;--g:#1E9E4A;--gl:#E2F5E8;--gt:#168A3F;--deep:#0B3B24;--neon:#4ADE80}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 "Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:var(--gt)}
.top{background:var(--deep);color:#fff;padding:14px 16px}.top .in{max-width:860px;margin:0 auto;display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap}
.top a.lg{display:flex;align-items:center;gap:9px;color:#fff;text-decoration:none;font-weight:800}.top a.lg img{width:30px;height:30px;border-radius:8px}
.top nav{display:flex;gap:6px;flex-wrap:wrap}.top nav a{color:#CFEAD9;text-decoration:none;font-size:13px;font-weight:600;padding:5px 10px;border-radius:999px}.top nav a.on,.top nav a:hover{background:rgba(255,255,255,.12);color:#fff}
main{max-width:860px;margin:0 auto;padding:28px 16px 60px}
.doc{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:clamp(20px,4vw,44px);box-shadow:0 6px 24px -14px rgba(11,59,36,.25)}
.kck{font-size:13px;font-weight:700;color:var(--gt);text-transform:uppercase;letter-spacing:.06em}
h1{font-size:clamp(26px,4vw,36px);line-height:1.15;margin:6px 0 8px;letter-spacing:-.02em}
.meta{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;color:var(--mut);font-size:14px;margin-bottom:22px}
.taslak{background:#FFF4DE;color:#8A5300;font-weight:700;padding:3px 10px;border-radius:999px;font-size:12.5px}
.pdf{all:unset;cursor:pointer;font-weight:700;font-size:14px;color:var(--gt);border:1px solid var(--line);padding:6px 14px;border-radius:999px;background:#fff}.pdf:hover{background:var(--gl)}
.doc h1:not(:first-of-type){font-size:24px;margin:40px 0 10px;padding-top:24px;border-top:1px solid var(--line)}
h2{font-size:19px;margin:30px 0 8px;letter-spacing:-.01em}h3{font-size:16.5px;margin:22px 0 6px}
p{margin:0 0 12px}ul,ol{margin:0 0 14px;padding-left:22px}li{margin:4px 0}
blockquote{margin:0 0 20px;padding:16px 18px 6px;border-radius:14px;background:var(--gl);border:1px solid #CBEBD5}blockquote p{margin:0 0 8px}
blockquote+ul{margin-top:-14px;padding:0 18px 14px 40px;background:var(--gl);border:1px solid #CBEBD5;border-top:0;border-radius:0 0 14px 14px}
.tw{overflow-x:auto;margin:0 0 16px;border:1px solid var(--line);border-radius:12px}
table{border-collapse:collapse;width:100%;font-size:14.5px}th,td{padding:9px 12px;text-align:left;vertical-align:top;border-bottom:1px solid var(--line)}th{background:#EEF6F1;font-weight:700}tr:last-child td{border-bottom:0}
.alt{margin-top:26px;color:var(--mut);font-size:13px;text-align:center}
@media print{body{background:#fff;font-size:11pt}.top,.pdf,.alt nav{display:none}main{padding:0;max-width:none}.doc{border:0;box-shadow:none;padding:0}h2,h3{break-after:avoid}tr,li{break-inside:avoid}.tw{overflow:visible}@page{margin:16mm 14mm}}
'''
def page(src, slug, title):
    md = open(SRC + src + '.md').read().lstrip()
    md = md.replace('{{FIYAT}}', tl(FIYAT['tutar']))
    if md.startswith('# '): md = md.split('\n', 1)[1]
    # “Kısaca” kutusu: > **Kısaca** + madde listesi
    body = markdown.markdown(md, extensions=['tables'])
    body = re.sub(r'<table>', '<div class="tw"><table>', body).replace('</table>', '</table></div>')
    nav = ''.join(f'<a href="{s}.html"{" class=on" if s == slug else ""}>{t}</a>' for _, s, t in DOCS)
    return f'''<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · 45 Günde TYT Kampı · Zekacademy</title><meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
<header class="top"><div class="in"><a class="lg" href="/"><img src="../img/logo.png" alt="">Zekacademy</a><nav>{nav}</nav></div></header>
<main><article class="doc"><div class="kck">45 Günde TYT Kampı</div><h1>{title}</h1>
<div class="meta"><span>Son güncelleme: {GUN}</span><span class="taslak">TASLAK · avukat kontrolünden önce yayınlanmaz</span><button class="pdf" type="button" onclick="print()">PDF olarak kaydet</button></div>
{body}
</article><p class="alt">© Zekacademy · ZEKACADEMY (vergi mükellefi İnci Akdağ Ürünlü) · 0507 846 70 46 · zekeriyaurunlu98@gmail.com</p></main></body></html>'''
os.makedirs(OUT, exist_ok=True)
for src, slug, title in DOCS:
    open(f'{OUT}/{slug}.html', 'w').write(page(src, slug, title))
print('ok')
