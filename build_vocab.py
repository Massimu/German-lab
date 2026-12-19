"""Rebuild the frequency-banded dictionary from the bundled upstream sources."""
from pathlib import Path
import json
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
(ROOT / "data").mkdir(exist_ok=True)
freq = {}
for line in (ROOT / "sources/de_50k.txt").read_text(encoding="utf-8").splitlines():
    parts = line.rsplit(" ", 1)
    if len(parts) == 2:
        freq.setdefault(parts[0].lower(), len(freq) + 1)

def surface(element):
    # Apertium uses <b/> for spaces and <j/> for joins.
    return ((element.text or "") + "".join((" " if c.tag == "b" else "") + (c.tail or "") for c in element)).strip()

types = {"n": "n", "vblex": "vblex", "adj": "adj", "adv": "adv", "pr": "pr"}
entries = {}
root = ET.parse(ROOT / "sources/apertium-eng-deu.eng-deu.dix")
for e in root.findall(".//section/e"):
    p = e.find("p")
    if p is None or any(c.tag not in ("p",) for c in e):
        continue
    left, right = p.find("l"), p.find("r")
    if left is None or right is None:
        continue
    if any(c.tag not in ("s", "b", "j") for c in list(left) + list(right)):
        continue
    tags = [c.get("n") for c in right.findall("s")]
    if not tags or tags[0] not in types:
        continue
    de, en = surface(right), surface(left)
    if not re.fullmatch(r"[A-Za-zÄÖÜäöüß]+(?:[ -][A-Za-zÄÖÜäöüß]+){0,2}", de):
        continue
    if not re.fullmatch(r"[A-Za-z]+(?:[ -][A-Za-z]+){0,3}", en):
        continue
    typ = types[tags[0]]
    if typ == "n" and not de[0].isupper():
        continue
    rank = freq.get(de.lower())
    if not rank:
        continue
    gender = next(({"m": "der", "f": "die", "nt": "das"}.get(t, "") for t in tags if t in ("m", "f", "nt")), "")
    key = typ + ":" + de.lower()
    priority = {"RL": 1, "LR": 2}.get(e.get("r"), 0)
    if key not in entries or priority < entries[key][0]:
        entries[key] = (priority, [key, de, en, typ, gender, rank])

rows = sorted((value[1] for value in entries.values()), key=lambda x: (x[5], x[0]))
# Keep one entry per spelling across the six bands. Prefer a lowercase
# lexical form over a capitalized noun when the source has both.
unique = {}
for row in rows:
    spelling = row[1].lower()
    if spelling not in unique:
        unique[spelling] = row
rows = list(unique.values())
assert len(rows) >= 7200, len(rows)
for i, level in enumerate(("A1", "A2", "B1", "B2", "C1", "C2")):
    subset = rows[i * 1200:(i + 1) * 1200]
    (ROOT / f"data/vocab-{level}.json").write_text(json.dumps(subset, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
