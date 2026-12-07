"""ترحيل القوالب الأولى إلى الصنف v2: خانة الأستاذ، التصميم، وحقل design في meta.json."""
import json
from pathlib import Path

T = Path(__file__).resolve().parent.parent / "templates"
DESIGNS = {
    "1as-t2-fard-ashiaa": ("couleur", ""),
    "2as-t2-ikhtibar-ishtiqaq": ("cadre", ""),
    "3as-t3-fard-ihtimalat": ("couleur", "\\theme[E9A93B]{A4462A}\n"),
}
for d in sorted(T.iterdir()):
    meta_p, tex_p = d / "meta.json", d / "sujet.tex"
    if not meta_p.exists():
        continue
    tex = tex_p.read_text(encoding="utf-8")
    meta = json.loads(meta_p.read_text(encoding="utf-8"))
    if "\\enseignant" not in tex:
        word = "Enseignant" if meta["lang"] == "fr" else ""
        lines = tex.split("\n")
        for i, line in enumerate(lines):
            if line.startswith("\\etablissement"):
                lines.insert(i + 1, "\\enseignant{.............................}")
                break
        tex = "\n".join(lines)
    design, theme = DESIGNS.get(d.name, (meta.get("design", "classique"), ""))
    if design != "classique" and "\\documentclass{bayan-exam}" in tex:
        tex = tex.replace("\\documentclass{bayan-exam}", f"\\documentclass[{design}]{{bayan-exam}}\n{theme}".rstrip("\n"), 1)
    tex_p.write_text(tex, encoding="utf-8")
    meta["design"] = design
    meta_p.write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(d.name, design)
