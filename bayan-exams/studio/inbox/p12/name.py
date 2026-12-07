# -*- coding: utf-8 -*-
"""يضع اسم الأستاذ مكان العلامة PROFNAME محلياً (لا يُرسل الاسم للمحادثات)."""
import re
import sys

NAME = "حمدوش رامي"


def put(text):
    text = re.sub(r"\\(?:textenglish|LRE|LR|textLR)\{PROFNAME\}", NAME, text)
    return text.replace("PROFNAME", NAME)


if __name__ == "__main__":
    src, out = sys.argv[1], sys.argv[2]
    open(out, "w", encoding="utf-8").write(put(open(src, encoding="utf-8").read()))
