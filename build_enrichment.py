"""Build the optional vocabulary extension from the bundled licensed sources.

Frequency is a navigation aid, not a CEFR rating. Keep one spelling per
extension entry and leave full senses and homographs in the reference source.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# The reference builder applies the German-to-English direction and POS filters.
from build_dictionary import build_rows
reference = build_rows()
frequency = {}
for position, line in enumerate((ROOT / "sources/de_50k.txt").read_text().splitlines(), 1):
    word, _, _count = line.rpartition(" ")
    frequency.setdefault(word.casefold(), position)
base = json.loads((ROOT / "data/studio.json").read_text())
used = {row[1].casefold() for rows in base["vocab"].values() for row in rows}
used.update(row[1].casefold() for row in base.get("starter", []) if isinstance(row, list) and len(row) > 1)
# Tags match complete English gloss words. An empty list means unclassified.
TOPICS = {
    "Science": "science research physics chemistry biology experiment evidence theory analysis data hypothesis measurement statistics scientist laboratory mathematics equation energy particle observation",
    "Work": "work job career salary employment company employee employer business office contract profession occupation workplace colleague manager task meeting application recruitment",
    "Health": "health doctor hospital medicine illness pain patient treatment disease therapy symptom diagnosis surgery nurse dentist pharmacy infection blood allergy recovery",
    "Travel": "travel journey train flight airport ticket hotel tourism luggage station passport railway bus ferry departure arrival route destination passenger",
    "Food": "food bread cheese rice milk fruit vegetable meal breakfast dinner cooking ingredient recipe butter flour sugar salt pepper oil soup potato pasta meat fish chicken apple onion tomato dessert cake",
    "Home": "home house apartment room furniture kitchen garden household door window bedroom bathroom table chair wall roof balcony cupboard rent landlord",
    "Society": "society government politics election law justice public citizen state policy court judge legal parliament democracy freedom rights constitution migration",
    "Nature": "nature forest animal plant climate weather river mountain sea environment rain snow wind cloud storm temperature ocean soil wildlife tree flower pollution",
    "Education": "education school university teacher student lesson learning exam course lecture seminar pupil professor teaching classroom diploma degree curriculum",
    "Communication": "communication conversation speech language discussion argument message text translation interpretation pronunciation vocabulary grammar dialogue statement explanation",
    "Culture": "art music literature theatre film painting culture tradition poetry artist museum exhibition novel poet sculpture concert orchestra dance",
    "Finance": "money bank finance investment tax price cost budget credit debt income expense insurance pension interest currency loan savings payment revenue profit",
    "Technology": "technology computer software hardware network internet program digital database algorithm device server code programming electronic application security",
    "Emotions": "happiness fear anger sadness joy anxiety hope love emotion feeling delight grief disappointment surprise excitement frustration jealousy sadness",
}
topic_sets = {k: set(v.split()) for k, v in TOPICS.items()}
candidates = []
for de, typ, article, senses in reference:
    folded = de.casefold()
    rank = frequency.get(folded)
    if (not rank or folded in used or typ not in {"n", "vblex", "adj", "adv"}
            or (typ == "n" and not article) or not re.fullmatch(r"[A-Za-zÄÖÜäöüß]{2,32}", de)):
        continue
    if not senses or any(len(s) > 160 for s in senses):
        continue
    gloss_words = set(re.findall(r"[a-z]+", " ".join(senses).lower()))
    tags = [name for name, words in topic_sets.items() if words & gloss_words]
    candidates.append([de, typ, article, senses, rank, tags])
# Prefer a noun for a capitalized spelling. Other POS remain in the full
# reference dictionary, avoiding duplicate cards in the expansion browser.
candidates.sort(key=lambda r: (r[4], 0 if r[0][0].isupper() == (r[1] == "n") else 1, r[0], r[1]))
unique = {}
for row in candidates:
    unique.setdefault(row[0].casefold(), row)
rows = list(unique.values())
(ROOT / "data/vocabulary-extension.json").write_text(
    json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"{len(rows)} additional ranked practice entries")
