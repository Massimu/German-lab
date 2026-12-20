# Deutsch Studio

Installable, mobile-first German practice studio for A1–C2. Includes searchable vocabulary, grammar lessons, reading, flashcards, quizzes, listening, mistake review, progress charts and an optional on-device AI tutor.

## Install

Open the GitHub Pages site in Chrome on Android. Tap **App installieren** or use Chrome's menu → **App installieren / Zum Startbildschirm hinzufügen**. Open it once online to cache the application and learning data. Browser storage can be evicted, so keep backups.

## Profiles and privacy

Tap **Profil** to create or unlock a persistent local profile. Passwords require at least 6 characters. Longer, unique passwords are strongly recommended because short passwords can be guessed offline. Profiles use AES-GCM with PBKDF2-SHA-256 (600,000 iterations). The profile name is stored in clear text. Guest mode uses unencrypted browser storage.

Existing profiles are retained on update. Optionally select **Dieses private Gerät merken** on creation or unlock. A non-exportable browser key wraps the profile password locally in IndexedDB. Anyone with access to that browser profile can then open the learning profile. Use **Profil sperren** to forget the device and lock the profile. Browser storage can be evicted, so maintain a backup. Passwords cannot be recovered.

## GitHub sync and backups

Create a separate **private** GitHub repository with an initial commit. Create a fine-grained personal access token limited to that repository with Contents read/write permission. In the installed app unlock a profile, tap **Sync einrichten**, and enter the repository and token. The token is stored locally encrypted with the profile password. Each local learning profile gets its own profile UUID, even when several profiles use the same GitHub account. On another device, create or unlock a profile using the same password, connect the same repository with a token for the same GitHub account, and enter the existing profile UUID shown in **Sync aktiv**. Confirm restoring the existing backup when prompted. Keep the proposed UUID for a new profile.

While the app is open, unlocked and online, changes sync automatically after a short delay. It checks for remote changes periodically and when the app returns to the foreground. Offline changes remain local until a later sync. Browsers can suspend background work, so reopen the app and check its sync status after offline use. Conflicting edits require an explicit choice. Older account-wide syncs can be copied into a profile folder using **In eigenen Profilordner umstellen**. The old file remains intact. The app writes encrypted progress to `users/<GitHub numeric ID>/profiles/<profile UUID>/progress.enc.json`. Git history retains previous versions.

Repository access is repository-wide. Folder names do not enforce access control. Use separate private repositories for users who must not access one another's files. Never commit unencrypted progress to the public app repository. Manual backup and restore remain available in **Fortschritt**. Use **Verschlüsselt exportieren** for encrypted file backups. Import accepts encrypted backups and older plaintext exports.

## Cost and AI

The application has no subscription or paid API calls. GitHub Pages hosting and private repository availability depend on GitHub's current plan terms. The optional Qwen 0.5B model downloads to the browser on demand and runs locally using Transformers.js. No model installation or API key is required. Model files may consume substantial storage and mobile data. AI answers can be incorrect. No background agent or scheduled job runs.

## Data and licenses

Vocabulary is adapted from Apertium English–German (GPL-3.0-or-later). Frequency ranks derive from FrequencyWords / OpenSubtitles (CC BY-SA 4.0). The filtered frequency bands are approximate CEFR labels. Grammar and reading coverage is selective. Original application code and lessons are GPL-3.0-or-later. See LICENSE and sources/. Qwen and Transformers.js are Apache 2.0.

## Development

Serve the repository over HTTPS or localhost. Run `node --test tests.cjs` to check the content and encrypted backup logic. Increment the service worker cache version when publishing changes. GitHub Pages can serve the repository root from main.

## Interactive grammar and iPhone

Open **Grammatik** to browse lessons and tables by level. Enable **Alle Niveaus anzeigen** to search across levels. Open a card for its explanation, examples, table practice or flashcards. Tables include articles, pronouns, adjective endings, possessives, case government and representative verb paradigms. Grammar coverage is broad and curated, with further examples and exceptions still possible.

On iPhone, open the Pages URL in Safari, tap Share → Add to Home Screen, enable Open as Web App if offered, and tap Add. Create or unlock a profile from **Profil** in the installed app. Profiles and progress are stored on that device. Configure **Sync einrichten** on each device to synchronize progress with the same private repository and GitHub account.

## Privacy boundary

GitHub Pages is static hosting. It cannot authenticate learning users to a builder-only database. GitHub sync requires a token with repository-wide access, so it is unsuitable for sharing one builder-owned repository with untrusted users. For builder-only cloud storage and automatic user sync, a separately hosted authenticated backend is required. Until then use local profiles and encrypted file exports for a small trusted group.

## Knowledge map and fresh starts

The Knowledge map links the 84 grammar lessons into topic paths with suggested
foundations. Adaptive practice combines vocabulary, noun forms and grammar,
prioritizing unresolved mistakes and due cards. Topic flashcards use the same
review history as the existing practice screens.

Lock the profile to access **Remove from this device** in the profile picker.
The profile password is required. This removes the local encrypted profile and
its sync settings only. Remove the corresponding encrypted file from the
user's private GitHub repository separately if it should also be deleted.
Git history can retain previous versions. Other devices keep their local copies
until removed there. Never delete an entire repository to reset a profile.

## Daily learning and writing

Home includes a configurable daily goal, local-calendar streak and guided
sessions. Training includes contextual article exercises based on available noun
forms. The AI Tutor page also has a limited offline writing checker for common
spelling, repetition and sentence capitalization. Suggestions are applied only
on request. Text is held in the page and is not included in progress backups.
The checker does not replace a full grammar assessment.

Profile encryption writes are coalesced during rapid practice. Browser storage
can still be cleared by the device, so keep an encrypted backup. Sync requires
an unlocked profile and an active connection.
