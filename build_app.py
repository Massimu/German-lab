#!/usr/bin/env python3
"""Generate immutable content fingerprints for the static PWA cache.
No manually maintained release number; the normal Pages URL never changes.
Run after changes to app files, before committing to main."""
import hashlib,json,re
from pathlib import Path
root=Path(__file__).resolve().parent
assets=['topic-journey.js','writing-sprints.js','learning-intelligence.js','speaking-studio.js','mock-exam.js','learning-intelligence.css','production-studio.js','production-studio.css','device-pairing.js','contrast.css','curriculum-network.js','adaptive-recall.js','vocabulary-extension.js','data/vocabulary-extension.json','grammar-contrasts.js','daily-coach.js','daily-coach.css','grammar-contexts.js','grammar-mastery.js','grammar-mastery.css','studio-connections.js','course-pathway.js','course-pathway.css','assessment.js','assessment.css','missions.js','missions.css','grammar-syllabus.js','teaching-studio.js','teaching-studio.css','study-director.js','study-workspace.css','studio-layers.css','studio-layers.js','studio-network.js','studio-shell.css','studio-path.js','assets/learning-orbit.svg','grammar-lab.js','word-links.js','style.css','boot.js','app.js','ai-worker.js','backup.js','grammar.js','extra-grammar.js','advanced-grammar.js','knowledge.js','learning.js','dictionary.js','lexicon.js','review.js','device.js','ui-en.js','sync.js','workbook.js','course.js','coach.js','reader.js','workshops.js','extension.js','session.js','tutor-engine.js','atlas-content.js','atlas.js','experience.js','spelling.js','spell-worker.js','vendor/spelling/nspell.js','vendor/spelling/de.aff','vendor/spelling/de.dic','manifest.webmanifest','assets/icon.svg','LICENSE','data/studio.json','sources/apertium-eng-deu.eng-deu.dix']
def sha(b):return hashlib.sha256(b).hexdigest()
files={f'./{p}':sha((root/p).read_bytes())[:20] for p in assets}
html=(root/'index.html').read_text()
html=re.sub(r'(["\'])(\./[^"\'?]+)\?asset=[a-f0-9]+\1',lambda m:m[1]+m[2]+m[1],html)
html=re.sub(r'<script id="studio-assets">.*?</script>','<script id="studio-assets">/* generated asset map */</script>',html,flags=re.S)
sw=(root/'sw.js').read_text()
base_sw=re.sub(r'/\* BUILD ASSETS START \*/.*?/\* BUILD ASSETS END \*/','/* BUILD ASSETS START */\n/* BUILD ASSETS END */',sw,flags=re.S)
fingerprint=sha(json.dumps(files,sort_keys=True).encode()+html.encode()+base_sw.encode())
script='window.StudioAssets=(()=>{const files='+json.dumps(files,separators=(',',':'))+';return Object.freeze({fingerprint:'+json.dumps(fingerprint)+',asset:path=>{const u=new URL(path,document.baseURI);if(files[path])u.searchParams.set("asset",files[path]);return u.href}})})();'
html=html.replace('/* generated asset map */',script)
html=re.sub(r'((?:src|href)="(\./[^"?]+))"',lambda m:m[1]+('?asset='+files[m[2]] if m[2] in files else '')+'"',html)
(root/'index.html').write_text(html)
sw=re.sub(r'/\* BUILD ASSETS START \*/.*?/\* BUILD ASSETS END \*/','/* BUILD ASSETS START */\nconst FINGERPRINT='+json.dumps(fingerprint)+';\nconst ASSETS='+json.dumps(files,separators=(',',':'))+';\n/* BUILD ASSETS END */',sw,flags=re.S)
(root/'sw.js').write_text(sw)
(root/'deployment.json').write_text(json.dumps({'fingerprint':fingerprint},separators=(',',':'))+'\n')
