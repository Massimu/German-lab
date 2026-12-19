# Deutsch Studio

Installable, mobile-first German practice studio for A1–C2. Includes searchable vocabulary, grammar lessons, reading, flashcards, quizzes, listening, mistake review, progress charts and an optional on-device AI tutor.

## Install

Open the GitHub Pages site in Chrome on Android. Tap **App installieren** or use Chrome's menu → **App installieren / Zum Startbildschirm hinzufügen**. Open it once online to cache the application and learning data. Browser storage can be evicted, so keep backups.

## Profiles and privacy

Tap **Profil** to create a password-protected local profile. Use at least 12 characters. Existing guest progress can be migrated during creation. Profile data is encrypted with AES-GCM using a key derived from the password with PBKDF2-SHA-256 (600,000 iterations). The profile name is stored in clear text. Guest mode uses unencrypted browser storage. Lock the profile when leaving the device. Passwords cannot be recovered.

## GitHub backups

In **Fortschritt**, choose a separate **private** GitHub repository with an initial commit. Create a fine-grained personal access token limited to that repository with Contents read/write permission. Enter the repository, token and a backup password. Each authenticated GitHub account writes to `users/<GitHub numeric ID>/progress.enc.json`. GitHub stores versions in commit history. The token and password are not persisted by the app. Restore using the same account, repository and backup password. The legacy restore button reads the earlier `backups/progress.enc.json` location.

Repository access is repository-wide. Folder names do not enforce access control. Use distinct passwords and separate private repositories for users who must not have access to one another's files. Never commit unencrypted progress to this public application repository. GitHub backup is manual and requires internet. Browser export is plaintext and should be stored securely.

## Cost and AI

The application has no subscription or paid API calls. GitHub Pages hosting and private repository availability depend on GitHub's current plan terms. The optional Qwen 0.5B model downloads to the browser on demand and runs locally using Transformers.js. No model installation or API key is required. Model files may consume substantial storage and mobile data. AI answers can be incorrect. No background agent or scheduled job runs.

## Data and licenses

Vocabulary is adapted from Apertium English–German (GPL-3.0-or-later). Frequency ranks derive from FrequencyWords / OpenSubtitles (CC BY-SA 4.0). The filtered frequency bands are approximate CEFR labels. Grammar and reading coverage is selective. Original application code and lessons are GPL-3.0-or-later. See LICENSE and sources/. Qwen and Transformers.js are Apache 2.0.

## Development

Serve the repository over HTTPS or localhost. Run `node --test tests.cjs` to check the content and encrypted backup logic. Increment the service worker cache version when publishing changes. GitHub Pages can serve the repository root from main.

## Interactive grammar and iPhone

Open **Grammatik** to browse lessons and tables by level. Enable **Alle Niveaus anzeigen** to search across levels. Open a card for its explanation, examples, table practice or flashcards. Tables include articles, pronouns, adjective endings, possessives, case government and representative verb paradigms. Grammar coverage is broad and curated, with further examples and exceptions still possible.

On iPhone, open the Pages URL in Safari, tap Share → Add to Home Screen, enable Open as Web App if offered, and tap Add. Create or unlock a profile from **Profil** in the installed app. Profiles and progress are stored on that device. Use encrypted GitHub backup and restore to move progress between devices. The app does not automatically sync profiles.
