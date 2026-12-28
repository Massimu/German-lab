"""Build the ungraded German-to-English reference from bundled Apertium data.

Keep separate senses and parts of speech. LR-only entries translate English to
German, so they are excluded from this German-to-English reference.
"""
from pathlib import Path
import json
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
TYPES = {"n", "vblex", "adj", "adv", "pr", "prn", "det", "cnjcoo",
         "cnjsub", "cnjadv", "num", "ij", "preadv", "post", "predet"}
PATTERN = re.compile(r"[A-Za-zÄÖÜäöüßÀ-ÿ]+(?:[ '’-][A-Za-zÄÖÜäöüßÀ-ÿ]+){0,4}")

def surface(node):
    if node is None or any(c.tag not in {"s", "b", "j", "a"} for c in node):
        return ""
    return ((node.text or "") + "".join(
        (" " if c.tag == "b" else "+" if c.tag == "j" else "'" if c.tag == "a" else "")
        + (c.tail or "") for c in node)).strip()

def build_rows():
    entries = {}
    root = ET.parse(ROOT / "sources/apertium-eng-deu.eng-deu.dix")
    for entry in root.findall(".//section/e"):
        if entry.get("r") == "LR" or len(entry) != 1 or entry[0].tag != "p":
            continue
        left, right = entry[0].find("l"), entry[0].find("r")
        de, en = surface(right), surface(left)
        if not de or not en or not PATTERN.fullmatch(de) or not PATTERN.fullmatch(en):
            continue
        tags = [s.get("n") for s in right.findall("s")]
        if not tags or tags[0] not in TYPES:
            continue
        typ = tags[0]
        gender = next(({"m": "der", "f": "die", "nt": "das"}.get(t, "")
                       for t in tags if t in {"m", "f", "nt"}), "") if typ == "n" else ""
        key = (de, typ, gender)
        entries.setdefault(key, set()).add(en)

    rows = [[de, typ, gender, sorted(senses)] for (de, typ, gender), senses in sorted(entries.items(), key=lambda x: (x[0][0].casefold(), x[0]))]
    return rows

if __name__ == "__main__":
    rows = build_rows()
    (ROOT / "data/dictionary.json").write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(rows)} German entries")
