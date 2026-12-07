"""جرد الأوامر والبيئات المستعملة في مواضيع الكتب، تمهيداً لتحويلها إلى الصنف bayan-exam.

python tools/inventory.py <glob> [<glob> ...]
"""
import collections
import glob
import re
import sys

cmds, envs = collections.Counter(), collections.Counter()
files = [f for g in sys.argv[1:] for f in glob.glob(g)]
for f in files:
    s = open(f, encoding="utf-8").read()
    s = re.sub(r"(?<!\\)%.*", "", s)  # حذف التعليقات
    cmds.update(re.findall(r"\\([A-Za-z@]+)", s))
    envs.update(re.findall(r"\\begin\{([^}]+)\}", s))
print(len(files), "ملف")
print("ENVS:", envs.most_common(40))
print("CMDS:", cmds.most_common(120))
