# Deutsch Studio

A mobile-first GitHub Pages German learning app for Android, iPhone and desktop.
The app and learning data are public. Personal progress is encrypted locally and
in each user's separate private GitHub repository.

## Release v18 — reliable installed-app updates

If an older installed app still displays a 12-character password requirement,
open **https://massimu.github.io/German-lab/release-18.html** while online.
The account screen must display `Deutsch Studio · v18` and `Password (at least 6 characters)`.
The release-qualified app assets avoid older service-worker cache entries, and
reopening the current installation uses the updated worker. Do not clear site
data: doing so can remove unsynced learning progress and downloaded AI files.

## Getting started

1. Open https://massimu.github.io/German-lab/ online. Install via Chrome's
   **Install app** or Safari's **Share → Add to Home Screen**.
2. Create a separate **private** GitHub repository with an initial README.
3. Create a fine-grained GitHub token restricted to that repository with
   **Contents: read and write** permission.
4. Choose **Create account** in the app. Enter your name, a password of at least
   six characters, repository and token. Registration verifies and writes the
   encrypted backup. Save the displayed recovery key somewhere safe.
5. On another device choose **Sign in / recover**, enter the same repository,
   a token for the same GitHub account and your password. If multiple profiles
   exist, enter the profile ID shown in sync settings. A saved recovery key
   can reset a forgotten password.

A longer unique password is strongly recommended. Tokens are encrypted in
browser storage. GitHub repository access is repository-wide. Give each person
their own private repository. Do not share tokens or recovery keys. A GitHub
Pages app cannot enforce private access within a shared repository.

## Learning content

- Vocabulary filters by grammatical part of speech, noun gender and curated
  vocabulary theme. CEFR bands remain frequency-based approximations.
- Original exercise workbook: 36 tracked exercises across A1–C2 with
  grammar, reading, writing and listening tasks and example answers.
- Independent reading practice and retryable workbook mistakes.

- 7,200 frequency-banded study entries plus starter vocabulary. The A1–C2
  frequency bands are approximate and are not official CEFR word lists.
- **Vocabulary → Full dictionary** searches 49,338 German entries extracted
  from the bundled Apertium source. Entries retain parts of speech and
  translations. The reference is ungraded and can contain source errors.
  Add entries to the private personal deck for flashcards and practice.
- 120 curated grammar lessons across A1–C2, interactive reference tables,
  linked study paths, exercises, flashcards and spaced repetition. Coverage
  remains selective. Full German grammar, all compounds and all meanings
  cannot be guaranteed.
- Daily goals, streaks, adaptive practice, mistake review, listening with an
  available local German speech voice, reading and progress tracking.

## Private sync and recovery

Progress is encrypted with AES-GCM using a PBKDF2-SHA-256 key derived from the
password. The private file lives at
`users/<GitHub numeric ID>/profiles/<profile UUID>/progress.enc.json`.
Changes sync while the unlocked app is open and online. Reopen after offline
practice and check the sync status. Conflicting edits require a choice.
Git history retains old encrypted versions. Device storage can be evicted, so
keep an encrypted export from **Progress** as an additional backup. Recovery
keys grant access to the backup and must be kept private. Existing profiles
are preserved on update. Removing a local profile leaves its GitHub backup intact.

## Optional local AI

The optional Qwen2.5-0.5B-Instruct model uses Transformers.js 3.8.1 and runs on
the device. No paid inference API is configured. The first start downloads
approximately 512 MB of model weights and 22 MB of WebAssembly runtime, plus
small configuration files. Wi-Fi and free storage are recommended. The model
and runtime are cached for later offline use while browser storage is retained.
Use **Check offline readiness** on the AI Tutor page and test in airplane mode
on your device. Device memory, browser support and storage policies can affect
inference. The offline writing checker works without the model and covers a
limited set of spelling and capitalization rules. AI corrections can be wrong.

## Sources and licenses

The bilingual reference and study vocabulary derive from Apertium
English–German, GPL-3.0-or-later. FrequencyWords / OpenSubtitles frequency ranks
are CC BY-SA 4.0. Original code and lessons are GPL-3.0-or-later. See
`LICENSE`, `sources/` and `vendor/` for licenses. Qwen and Transformers.js
are Apache 2.0. ONNX Runtime is MIT licensed.

## Development

Serve the root over HTTPS or localhost. Run `node --test tests.cjs`.
`python3 build_dictionary.py` rebuilds the ungraded reference from the bundled
source. Update the service-worker version when publishing changes. GitHub Pages
serves the root of `main`. No background agent or paid service is required.
