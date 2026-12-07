"""يربط صفحات فضاء الأساتذة بالمنصة: ذاكرة عامل الخدمة، الروابط المختصرة، وخريطة الموقع.

python tools/wire_platform.py   (آمن للتكرار: لا يضيف شيئاً موجوداً)
"""
import json
import re
from pathlib import Path

P = Path(__file__).resolve().parents[2] / "Rami_Hamdouche_1AS_Term1" / "bayan-platform"

# 1) عامل الخدمة: إضافة صفحة المُركِّب ورفع رقم النسخة
sw = (P / "sw.js").read_text(encoding="utf-8")
if "asatida-murakkib.html" not in sw:
    sw = sw.replace("'js/asatida.js',", "'js/asatida.js', 'asatida-murakkib.html', 'js/murakkib.js',")
v = int(re.search(r"bayan-v(\d+)", sw).group(1))
sw = re.sub(r"bayan-v\d+", f"bayan-v{v + 1}", sw, count=1)
(P / "sw.js").write_text(sw, encoding="utf-8")

# 2) روابط مختصرة
vj = json.loads((P / "vercel.json").read_text(encoding="utf-8"))
for src in ["/murakkib", "/composer"]:
    if not any(r["source"] == src for r in vj["redirects"]):
        vj["redirects"].append({"source": src, "destination": "/asatida-murakkib.html", "permanent": False})
(P / "vercel.json").write_text(json.dumps(vj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

# 3) خريطة الموقع
sm = (P / "sitemap.xml").read_text(encoding="utf-8")
if "asatida-murakkib.html" not in sm:
    sm = sm.replace("</urlset>", "  <url><loc>https://albayan-math.vercel.app/asatida-murakkib.html</loc>"
                                 "<lastmod>2026-11-15</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>\n</urlset>")
(P / "sitemap.xml").write_text(sm, encoding="utf-8")
print("sw v", v + 1, "| redirects ok | sitemap ok")
