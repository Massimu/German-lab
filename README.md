# Deutsch Studio

## Assessment studio

Open **Practice → Assessment** or the assessment card on Today. Each level has
12 short original screening tasks covering vocabulary, grammar, reading,
listening, dialogue choices and writing edits. The complete bank has 72 tasks.
Results show item-level explanations and links to the grammar syllabus.

The checkpoint is encrypted on the current device. Completed answers are
recorded in the existing encrypted progress history and use its private GitHub
sync. The skill view counts distinct tasks and shows missing evidence. Personal
follow-up practice prioritizes unresolved errors and unsampled tasks, using
the latest recorded answers across devices.

These are practice screenings. Two tasks per skill cannot establish a CEFR
level, and writing edits and dialogue choices do not measure free production,
pronunciation or spontaneous speaking. Repeated attempts can reflect familiarity
with the question bank. Listening requires a local German system voice.

## Connected missions

Open **Today → Explore mission** or **Learn → Missions**. The library contains
18 original situations, three per A1–C2 level. Each combines reading, listening,
two conversational choices and a writing transfer task. Passages support word
inspection, and linked grammar topics lead to the teaching studio. Grammar
lessons and global search also link back to relevant missions.

Objective checks use stable IDs in the existing encrypted assessment history.
Incorrect answers enter the mistake notebook and can be reviewed as flashcards.
The Today recommendation favors unfinished missions and related grammar mistakes.
Writing uses an explicit self-check and records practice only. Drafts remain
encrypted on the current device and are not uploaded to the private repository.
Completion and objective results use the existing private sync mechanism.

Listening uses a locally available German system voice. If the device has no
offline German voice, install one in the operating system's speech settings.
Dialogue uses curated response choices. Free-form speech assessment and official
CEFR certification are outside this feature. The optional local tutor can
review a draft with its task context when the model is available.

Run `node --test tests.cjs` and `node ui-smoke.cjs` for offline checks.
For real-browser integration, serve the repository on localhost port 8765 and
run `node mission-browser.cjs` with Playwright and its Chromium installed.
Set `CHROMIUM_PATH` to use an existing Chromium executable.

## Connected learning network

Words, course units, grammar rules and passages can be explored in a
bidirectional network. The index distinguishes words found in examples from
curated topic vocabulary and explicit curriculum links. It recognizes available
noun and verb forms and leaves ambiguous matches unassigned. Select
**Connections** on a word or course card to follow the links.

The index is built locally on demand. It uses the existing learning content and
does not send text to a service. Connections are navigation aids, not proof
that two words are synonyms or that every grammatical form is recognized.

## Learning workspace

The responsive workspace places the next course unit, review queue, activity
history and skill practice on the Today screen. Skill studio offers focused
practice for vocabulary, forms, grammar, reading, listening, writing,
conversation and sentence building. Guided lessons move from examples to
recall, contextual application and reflection. Existing assessment IDs,
encrypted profiles and sync remain in use.

Recommendations use recent assessed answers and explicitly distinguish missing
evidence from demonstrated accuracy. The estimates are navigation aids, not
certification of a CEFR level. The app remains a static, installable PWA with
content-fingerprinted offline assets. No new backend or paid service is needed.

### Design and teaching references

- [Council of Europe CEFR key concepts](https://www.coe.int/en/web/common-european-framework-reference-languages/key-concepts/) informed the action-oriented learning flow.
- [Goethe-Institut exam training](https://www.goethe.de/en/spr/prf/ueb.html) informed the emphasis on distinct language skills.
- [Distributed practice research](https://pubmed.ncbi.nlm.nih.gov/40564553/) informed scheduled review.
- [CAST UDL guidelines](https://udlguidelines.cast.org/) informed multiple ways to engage with content.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [web.dev PWA guidance](https://web.dev/learn/pwa/service-workers) informed accessibility and offline design.

These references guide the design. The app has not been independently
certified for accessibility or language proficiency assessment.

## Grammar Lab and connected vocabulary

Open Grammar Lab from Grammar to browse interactive A1–C2 reference charts.
Choose a cell to inspect its form, practice it, or add it to spaced review.
Select words in examples and reading passages to inspect available senses,
articles, verb forms and related grammar. Vocabulary routes suggest themes
using your review history. Learning evidence uses the existing profile and
sync format.

The charts and word analysis are curated learning references. CEFR placement
is approximate, and ambiguous or unknown forms may require a dictionary lookup.
The app does not perform a complete grammatical parse of arbitrary text.

Run the regression suite with `node --test tests.cjs` and the interface smoke
checks with `node ui-smoke.cjs`. After changing app assets, run
`python3 build_app.py` to rebuild the offline shell fingerprints.

[Open Deutsch Studio](https://massimu.github.io/German-lab/) — an installable,
mobile-first German learning workspace served by GitHub Pages from `main`.
No external application backend, paid inference API, scheduled workflow, or
persistent agent is required.

## Set up your account

1. Open the normal application URL online. Install using Chrome's **Install
   app** or Safari's **Share → Add to Home Screen**.
2. Create your own **private** GitHub repository initialized with a README.
3. Create a fine-grained GitHub token limited to that repository with Contents
   read/write access. Do not share the token.
4. Choose **Create account**. Enter a name, password of at least six characters,
   repeated password, private repository path or URL, and token. Save the
   recovery key shown on successful registration. A longer password is safer.
5. On another device choose **Sign in / recover**, enter your private repository,
   token, password and (when multiple profiles exist) the profile ID. Use the
   saved recovery key to set a new password if needed. Remember only your own
   locked device.

Personal progress is encrypted with AES-GCM using a PBKDF2-SHA-256 derived key.
The private backup path is
`users/<GitHub numeric ID>/profiles/<profile UUID>/progress.enc.json`.
Sync runs while the unlocked app is open and online. Offline work is saved
locally; reopening online synchronizes it. Conflicting changes can be combined
explicitly (learning events are deduplicated and the most recent card reviews
are retained), or either copy can be selected. Git history retains backups.
Each learner should have their own private repository. The public source
repository contains no user data. Keep an encrypted export and recovery key
in a safe place; never clear browser data if progress has not synchronized.

## Learning workspace

- Reading and listening studio: 24 original passages from A1–C2, 72
  comprehension questions, contextual English glosses, slower local
  playback and transcripts after listening answers. A local German device
  voice is required for audio.
- 24 guided free-writing prompts with criteria and model answers. Completion
  is explicitly self-assessed. Raw writing is not saved in user backups;
  optional correction uses the existing local model and can return to the
  draft. The original course and mission completion totals remain unchanged.
- Daily review center separates scheduled, upcoming and new cards.
  Scheduled reviews from previous levels are included and ordered oldest
  first; mixed review introduces at most eight new cards. Existing
  spaced-repetition intervals, encrypted profiles and stable card IDs are preserved.


- Personal coach: choose 5, 10 or 15 activities. The deterministic local
  planner balances up to eight skills and prioritizes mistakes and unmet
  practice needs. Each of the 24 units has a separate real-life mission with
  two contextual conversation decisions and three tap-to-build sentences
  (120 extra activities). Conversation choices are guided reading/response
  practice, not speech recognition. Sentence building checks the original
  reference order; other valid phrasings may exist. Mission progress is tracked
  separately from the existing course to preserve prior completion.
- All new exercises use stable IDs in the existing encrypted event and mistake
  history. Keyboard shortcuts make German characters accessible on phones.
  Local AI can explain a completed answer and return to the same exercise.


- A structured, original A1–C2 course: 24 practical units with 72 bilingual
  phrases and 216 additional comprehension, writing and listening activities.
  Every one of the 168 grammar lessons belongs to a unit. Linked vocabulary,
  grammar, flashcards and optional AI help are available directly in each unit.
- The Today dashboard, Course path, Words, Practice and More navigation are
  designed for mobile use. Course progress uses the latest result of each
  activity in the same encrypted profile history; no data migration is needed.
  Writing checks reference answers, not every valid German alternative.

- 7,200 frequency-banded study vocabulary entries plus starter words. Filter by
  part of speech, noun gender and 24 curated vocabulary themes. The A1–C2 bands
  are frequency-based estimates rather than official CEFR word lists.
- The full German–English reference, approximately 49,338 entries, can be
  browsed alphabetically, searched, filtered and added to private study decks.
  The reference retains source senses, is ungraded and can contain errors.
- 168 curated grammar lessons across A1–C2, interactive declension and
  conjugation tables, and an exercise for each lesson. This is substantial
  coverage, not a guarantee of all German grammar or vocabulary.
- Original workbook with 36 structured tasks plus all grammar lesson exercises,
  reading, listening, writing, tests, article drills, flashcards and retryable
  mistakes. Local German speech voices are required for listening.
- Connected grammar prerequisites and vocabulary themes; recent accuracy,
  learned topics, weak areas and due reviews drive personalized practice.
- Smart flip cards support words, reverse translation, word forms, grammar,
  tables, reading, workbook exercises and mistakes. The user rates cards
  Again, Hard, Good or Easy; due dates and history are privately synchronized.

## Optional on-device AI tutor

The optional Qwen2.5-0.5B-Instruct model uses pinned Transformers.js and ONNX
weights. Its first start downloads approximately 535 MB of model/runtime files
into browser-managed storage. Subsequent use is local, with no paid API. The
worker stays available while the app is open; contextual tutor buttons in
vocabulary, grammar, flashcards, exercises, knowledge map and mistakes send
selected reference material and limited recent learning context to the local
model. Full conversations and prompts are not written into progress backups;
only the completed response count is saved. AI output can be inaccurate.
Device memory, browser support, storage eviction and model-host availability
can affect inference. Each device needs its own initial download. Use the
built-in offline readiness check and confirm offline inference on your device.

## Updates and developer checks

The normal URL and application name stay unchanged. `python3 build_app.py`
computes content fingerprints for the static assets and updates the service
worker and shell. No manually maintained release number is needed. The worker
uses fresh navigation online, cached learning content offline, and preserves
cached model files and encrypted profile storage. Reopen or refresh the normal
app URL when an update is available. If a browser still shows an old screen,
open https://massimu.github.io/German-lab/?refresh=1 while online; do not clear
site data. Run `node --test tests.cjs` before publishing. The GitHub Pages
standard build is the only deployment workflow needed.

## Sources and licenses

Vocabulary and bilingual reference: Apertium English–German (GPL-3.0-or-later).
Frequency ranks: FrequencyWords / OpenSubtitles (CC BY-SA 4.0). Original app
code and lessons: GPL-3.0-or-later. Qwen and Transformers.js: Apache 2.0; ONNX
Runtime: MIT. See `LICENSE`, `sources/` and `vendor/` for source/license files.
`build_dictionary.py` rebuilds the reference from the bundled Apertium source;
`build_vocab.py` documents the vocabulary extraction.

## Contextual tutor and extended curriculum

The same optional local worker powers explanations from lessons, flashcards,
quiz feedback, reading and guided writing. Contextual answers are rendered
alongside the draft or in a dialog without leaving the exercise. First-time
model download requires an explicit start; subsequent requests reuse the
running model. No prompt or response is sent to a hosted AI API. Prompts are
not included in progress backups; only completed-response counts and explicitly
saved study material are stored. The small model may be inaccurate,
particularly for advanced grammar, and answers should be checked.

Select study text to translate, explain, hear, save an expression or bookmark a
related grammar lesson. Exact dictionary and curated phrase translations are
available without AI. Native text selection behavior depends on the device.
The extended curriculum now includes 50 original lessons (4 each at A1/A2, 10 each
at B1/B2, 11 each at C1/C2), 150 contextual expressions, 364 graded-reference activities,
and 50 self-assessed guided writing prompts. Original course units are retained.
The new content participates in adaptive practice, flashcards, mistakes and
encrypted profile sync. Neither the original frequency bands nor this authored
curriculum constitute an exhaustive or independently certified CEFR syllabus.

Run `python3 build_app.py`, `node --test tests.cjs` and `node ui-smoke.cjs`
after editing. The smoke test simulates model responses (not actual inference).

## Keep your account, progress and current lesson

The same private GitHub repository and profile ID are reused after refresh
or an application update. An opted-in remembered device opens the locally
encrypted profile automatically; an unremembered device needs its profile
password, not a new registration. A different browser or device needs its
own connection/token. Browser data deletion or token revocation requires
reconnection. Never create a new profile just to recover an existing one.

Navigation, course/reading position, quiz and flashcard queue checkpoints,
and scroll position are stored by local profile ID. Writing drafts and
checklists are encrypted separately on the device, never transmitted to GitHub
or to the model host. Answers are committed locally before confirmation;
a safe update waits for the encrypted writes. Unexpected process termination
during browser storage writes can still lose the last uncommitted interaction.

Private sync combines validated activity histories, choosing the most recent
card reviews. Older devices cannot silently replace accumulated learning
history. **Progress → Manage GitHub sync → Recover earlier progress**
lists encrypted GitHub commit revisions; preview the activity counts locally,
then explicitly combine any revision with the current profile. A historical
password or recovery key may be needed. No history is deleted by recovery.
Current and historical progress is never decrypted on the public repository.

The local tutor distinguishes correction, answer feedback, hints, translation,
explanation and multi-turn conversation. Reliable reference answers, curated
hints and limited spelling/capitalization checks are available without model
weights. AI corrections are suggestions; no model marks free writing as
certified correct. The model cache is separate from application-shell caches.
After refresh, saved model files restart on demand in cache-only mode.
Only an explicit download/repair action enables remote model downloads; a missing
file never silently triggers a full download. Exact pinned files from the earlier
Transformers.js cache are also reused in place. App updates delete only old shell
caches, not models or runtimes. The Tutor shows whether persistent storage was
granted. Browser storage may still be reclaimed. The lightweight Qwen2.5 0.5B model
remains the default; optional Qwen2.5 1.5B q8 (approximately 1.58 GB weights)
is available in the Tutor model selector, with a large-memory warning. Both
are pinned local ONNX models. No hosted inference or subscription is required.


### Offline writing checks

The writing checker combines a small set of explicit German rules with the
bundled Hunspell-format German spelling dictionary. Dictionary lookup runs in
a separate worker, never uploads writing, and marks unrecognized terms as
possible misspellings, names or unusual forms, not verified errors. The local
AI receives these findings as advisory context; the actual model response
is labeled separately. Unrecognized terms are not automatically replaced
by model suggestions. Spelling is not a full grammar or semantic validator.

Spelling resources under `vendor/spelling/`:
- `dictionary-de` 3.0.0 (igerman98 by Björn Jacke; GPL-2.0 OR GPL-3.0),
  https://github.com/wooorm/dictionaries/tree/main/dictionaries/de
  and https://www.j3e.de/ispell/igerman98/ (original source). The included
  unmodified Hunspell `de.aff` and `de.dic` are the runtime dictionary data.
- `nspell` 2.1.5 (MIT), https://github.com/wooorm/nspell, and
  `is-buffer` (MIT), https://github.com/feross/is-buffer.
  License notices are included alongside the bundle.
  To regenerate the browser bundle in a temporary build directory:
  `npm install --save-exact nspell@2.1.5 esbuild@0.25.12 dictionary-de@3.0.0`
  then `npx esbuild node_modules/nspell/lib/index.js --bundle --platform=browser --format=iife --global-name=StudioSpell --minify --outfile=nspell.js`.
  These dependencies are bundled at build time; the installed app uses no
  external spellchecking API and incurs no inference fee.


### Competency and content graph

German Studio now includes an original, CEFR-informed competency pathway:
60 competency lessons (10 strands at each level, A1–C2), 120 targeted assessment
items, explicit guided explanations, examples, and independent practice.
Strands cover sentence structure, morphology, vocabulary, reading, listening,
writing, interaction, mediation, pronunciation/fluency, and register.
The scope is informed by the Council of Europe CEFR Companion Volume (2020),
https://rm.coe.int/cefr-companion-volume-with-new-descriptors-2020/16809ea0d4 ;
the content is original, not an official exam syllabus or certification.

`atlas-content.js` contains authored lessons and constrained assessment items;
`atlas.js` builds an offline typed graph of competencies, prerequisites,
grammar rules, reference paradigms, course units, reading workshops, curated
themes, and every study word. Case-insensitive German surface occurrences (not guaranteed identical word senses)
link study words to real lesson contexts. Parts of speech, gender, and
approximate frequency bands label words; semantic themes are only presented
where curated links exist. A selected level is not proof of proficiency.

Assessment evidence is calculated from existing encrypted profile events by
unique stable exercise ID: not assessed, in progress, needs review, demonstrated
on the included tasks, repeated success (correct responses at least 24 hours
apart). Self-reported production and new flashcard ratings remain separate from graded answers. Historical events without an activity mode are preserved; their original provenance cannot be reconstructed.
The diagnostic covers each strand of the selected level; adaptive recommendations
prioritize recent errors and due review, and can recommend a previously weak
prerequisite without locking advanced learners out of a chosen level.
No model inference or online service is needed. The same IDs participate in
normal review, mistakes, quiz restoration and private GitHub synchronization.
Existing content IDs and personal backups are not migrated or deleted.

The 14 newly added workshops in `workshops.js` provide original longer
passages, distinct reading/listening tasks, expressions, grammar and writing
prompts. The model writing examples are concise structural illustrations, not
full timed exam answers. Listening uses an available German device TTS voice;
spoken independent practice is self-assessed, not speech-recognition scoring.

## Learner experience
The dashboard presents a six-level journey, daily goal, next course activity,
competency recommendations and a seven-day forecast computed from actual due dates.
Hard/retry cards are accessible in their own collection. A hard rating now
shortens long intervals (1–7 days), while again repeats within the session and
is scheduled for 10 minutes; good/easy use longer intervals. Existing due dates
are retained until the next rating. Counts represent assessment evidence and review
ratings separately, not certified CEFR attainment.

The unified search indexes existing content graph nodes and study vocabulary.
Tap words in passages or examples, or select a phrase: the popup prefers curated
lesson meanings, then known vocabulary, verified forms and exact entries in the
bundled full reference. Ambiguous forms may have multiple senses. Unmatched
phrases display individual word hints, never a fabricated full translation.
Optional contextual AI remains separate. Bookmarks, pronunciation via device
speech, practice and flashcards are linked to the same stable learning IDs.
Original grammar diagrams use labelled sentence constituents; all existing
paradigm tables remain available and their answer cells can open individual
practice and flashcards. Diagrams cover selected key patterns, not automatic
analysis of arbitrary German sentences. The lesson section navigator and next
course action keep long learning pages navigable without discarding drafts.

## Responsive visual system and safe appearance refresh
The stylesheet is a single responsive design system with a desktop workspace
rail, tablet navigation, a phone tab bar, semantic level and skill palettes,
and scrollable reference tables. Text remains zoomable; there is no fixed
canvas or forced scale transform. Color is supplementary to the word article,
skill label, review rating and level.
The update worker verifies the content digest of each asset and the HTML shell
before activating it. Activation removes obsolete app-shell caches, including
the older numbered shell names. Model/runtime cache names, localStorage,
IndexedDB, user credentials, lesson databases and GitHub backups are left
unchanged. The app appearance refresh in More and on the login screen saves
local work first and asks the browser to update the shell. Automatic refresh
is limited to a fresh launch or idle dashboard, not an active exercise or
credential input. If deployment is still propagating, retry once online.

## Connected workspace

The interface uses three levels of navigation. The workspace rail or phone
navigation opens a learning area. Section links connect Course, Words, Grammar
and Knowledge, as well as practice and progress tools. Study-item tabs keep
forms, examples, exercises, reference material and connections together.

Lesson and passage tabs are restored with the device's current route. Existing
profile IDs, encrypted progress, review schedules and private GitHub sync remain
in use. The progress view groups overview, curriculum, review and backup
controls. Tab controls support keyboard navigation and horizontal scrolling on
small screens.

## Personal study planner

The study planner builds short, interleaved sessions from the current level's
available exercises. It prioritizes unresolved mistakes, due cards, difficult
ratings and new assessments, then considers recent skill accuracy. The dashboard,
coach, unit practice and grammar tables use the same local planning logic.
Word and grammar filters show items needing review. Session summaries break
results down by skill. These are study suggestions based on recorded evidence,
not a certified CEFR assessment. No AI service or new profile fields are required.

## Teaching studio

The teaching library covers all 88 existing grammar references. Eighteen
authored lessons, three per level, add contrasting examples, guided checks,
hints and transfer tasks. Other references use their existing rules, examples
and interactive form tables with form checks. Checks feed the normal encrypted
assessment history, mistake notebook and flashcard review. Transfer writing is
saved as a private device-local draft and self-checks are explicitly labelled
as practice. Lesson position is restored on the same device.

Word details also offer a guided meaning, forms, recall and context sequence.
Reading passages include a workshop for preparation, reading, comprehension
and writing. These use the existing course material and do not require AI.

## Grammar coverage audit

The searchable grammar coverage map contains 150 suggested topics, 25 per
level, with 300 form and example-reconstruction checks. Each topic includes
a rule, example and self-assessed transfer activity. The existing 168 grammar
chapters and 88 interactive references remain available. The map links to
matching reference charts where available.

See [GRAMMAR_COVERAGE.md](GRAMMAR_COVERAGE.md) for the generated inventory.
Regenerate it with `node audit-grammar.cjs`. The CEFR describes communicative
proficiency and does not specify an exhaustive German grammar list. The map
covers core standard-language teaching topics and still needs independent
linguistic review for completeness and regional or specialist variation.

## Extended vocabulary and grammar contrasts

**Words → Extended vocabulary** opens an additional practice index built from
the bundled Apertium German–English reference and FrequencyWords ranks. Search
both languages, filter by suggested topic, word type and frequency, or prioritize
due and difficult cards. The index excludes spellings already in the core
vocabulary and retains the reference dictionary's stable IDs. Reviews sync using
the existing profile. The full reference remains available for other senses and
unranked entries.

The extension's topic tags are suggestions derived from English glosses.
Frequency ranks do not certify CEFR levels. The original source may contain
ambiguous translations, names or imperfect entries. Use the full reference and
context to check meaning. Rebuild with `python3 build_enrichment.py`. This uses
`build_dictionary.py` and the licensed files in `sources/`.

**Grammar → Grammar contrast studio** adds original paired examples and short
checks linked to existing syllabus topics across A1–C2. Contrast checks record
practice evidence separately from the three-form mastery checks. These lessons
extend the syllabus without claiming exhaustive CEFR certification.

## Connected curriculum and adaptive recall

Today → **Curriculum map** connects all 150 existing syllabus topics through
suggested cross-level strands. Earlier and later links are teaching suggestions,
not official CEFR prerequisites. Example-word links use exact unambiguous
lemmas, and course links identify shared example vocabulary. Missions use their
explicit topic references.

Today → **Smart review** and Daily review → **Build smart review** prioritize
due cards, unresolved mistakes and spaced grammar retests. The planner limits
new material to six topics and avoids multiple variants of one grammar topic
in a session. An Again rating schedules a later retry. Intervals adapt to
ratings and lapses, with early practice prevented from inflating intervals.
Existing profile data and review IDs remain compatible.

## Pair another device

On a signed-in device, open the profile menu or GitHub synchronization and
choose **Pair another device**. Generate a package and send the encrypted package
and pairing key separately to your own device. On the new device choose
**Pair from another device**, paste both, and enter the existing profile password.
The app verifies the private repository and restores the profile. Remember the
device only when its browser is protected.

Packages are authenticated with AES-GCM and expire for import after 30 minutes.
They contain the existing GitHub token. Anyone with both parts can use that token
with its granted permissions. Expiry does not revoke the token. If exposed, revoke
it on GitHub and reconnect with a new fine-grained token restricted to the private
repository with Contents read/write permission. Pairing requires an already
signed-in device. Without one, use the manual repository and token recovery flow.
GitHub Pages cannot authenticate a user ID alone or retrieve private credentials.

## Sentence production studio

Open **Practice → Sentence production studio** to translate, repair and
reorder complete German sentences. The 84 original tasks span A1–C2 and link
to their grammar lessons. Teaching studio lessons with a matching task also
open the corresponding focused practice. Sessions use the existing encrypted
profile, resumable quiz checkpoints, mistake notebook and flashcard scheduler.

The planner prioritizes prior errors and due flashcards, then unseen tasks.
The offline checker compares against curated reference answers and preserves
German capitalization and umlauts. Word comparisons are suggestions relative
to the reference, so valid alternative wording can differ. This is guided
practice and is not an unrestricted grammar or translation evaluator.


## Learning roadmap and productive practice

Open **Today → Open learning roadmap** for a level-specific view of distinct
assessed tasks, delayed recall, recent errors and the next seven days of
scheduled cards. Suggested foundations come from the curriculum graph.
Recommendations are practice guidance, not a CEFR certification.

**Practice → Learning intelligence** provides the roadmap, speaking studio,
timed mock studio and timed writing. The speaking studio includes 18 original
prompts, optional 90-second timing and local microphone recording where the
browser permits it. Recordings remain in memory and are discarded on leaving
the task. No automatic pronunciation grade is produced.

Timed mocks use 12 original multiple-choice tasks per level from the diagnostic
bank. The deadline continues while the app is closed. Submitted results sync
as normal profile events when the private connection is available. These are
self-study mocks and have no affiliation with official examinations.

Timed writing includes 12 original open prompts, checklists, optional local
spelling and basic-rule feedback, and optional local AI feedback. Drafts and
unfinished timers are encrypted in the device workspace. Only self-practice
completion syncs with the profile. The writing and speaking self-checks do not
count as automatically assessed proficiency. The sentence studio includes
additional B2–C2 expressions and curated alternative answers.


## Topic journey

Course → Browse A1–C2 topics opens 60 original guided topics, arranged by
level. The scope was informed by the publicly listed topic areas at
https://easylanguagebooks.com/books/german-from-0-to-c2/ . The lessons,
examples, listening scenarios, questions and transfer tasks here are original.
This is a topic-area comparison, not a reproduction of the book or a claim of
equivalent depth or official CEFR certification.

Each topic connects a rule or practical explanation, contextual example,
vocabulary, a related interactive reference table, three checked activities
(including listening), flashcards and a self-assessed production task.
Listening uses the device's available German speech voice. Draft responses
remain in the encrypted device workspace. Check results and self-practice
completion use the existing private progress and sync system. The related
reference tables link back to these topics.

Run `node topic-journey-test.cjs`, `node tests.cjs` and `node ui-smoke.cjs`
for data, application and navigation checks. Run `python3 build_app.py`
after editing app assets to regenerate the verified offline shell.
