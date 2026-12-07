"""يعرض الأسطر التي يكون فيها عدد علامات $ فردياً (صيغة رياضية غير مغلقة على السطر).

python tools/check_dollars.py <ملف.tex> [كلمة البداية]
"""
import re
import sys

s = open(sys.argv[1], encoding="utf-8").read()
start = sys.argv[2] if len(sys.argv) > 2 else ""
if start:
    s = s[s.index(start):]
for i, line in enumerate(s.splitlines(), 1):
    code = re.sub(r"(?<!\\)%.*", "", line)
    if len(re.findall(r"(?<!\\)\$", code)) % 2:
        print(i, line[:170])
