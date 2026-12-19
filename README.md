# Deutsch AI Lernstudio

A mobile-first German learning PWA for GitHub Pages. The learning databases and application are versioned in this repository. No server, API subscription, or OpenAI token is required.

## Use

Open the Pages site in Chrome on Android. Choose a level and explore words, grammar, training and progress. Under **KI Tutor**, press **Modell herunterladen und starten**. The app downloads Qwen 2.5 0.5B Instruct (8-bit, about 512 MB of model weights) and Transformers.js. Inference runs locally on the device using WebAssembly. Model download requires internet, sufficient storage and memory. Browser caches may be evicted. The app's regular exercises work offline after its service worker has cached them. AI offline reuse is not guaranteed. The model can be slow or produce incorrect corrections.

## Progress and backups

Progress is stored in this browser. **Fortschritt** offers JSON export/import and an optional encrypted GitHub backup. Personal progress is never committed automatically.

For GitHub backup:

1. Create a separate **private** GitHub repository with an initial README.
2. Create a fine-grained GitHub personal access token limited to that repository, with **Contents: read and write** permission.
3. In Fortschritt enter the private repository name, token and a strong backup password (12+ characters). Press **Verschlüsselt sichern**.
4. To restore on another device, enter the same repository, token and password and press **Backup wiederherstellen**. Confirm replacement.

The app checks that the target repository is private before reading or writing. Backups are encrypted locally with AES-256-GCM and PBKDF2-SHA256 (600,000 iterations). The token and password are held only in the current page and cleared after the operation. Keep the password safe. Git history retains earlier encrypted revisions. A leaked token can access the backup repository, so use a narrowly scoped, expiring token and revoke it when no longer needed. Plain JSON exports contain readable progress.

## Development

Serve the repository over localhost, for example `python3 -m http.server 8000`, then open `http://localhost:8000`. Run `node --test tests/*.test.cjs` with Node.js 20+. On release, increment the service-worker cache version in `sw.js` whenever cached files change.

GitHub Pages is publicly accessible from this public repository. Keep copyrighted workbook material and personal backups outside it. Pages settings should use the main branch and root.

## Content and licenses

- Vocabulary adapted from [Apertium English–German](https://github.com/apertium/apertium-eng-deu), GPL-3.0-or-later. Original source files are included under `sources/` and the extraction script is `build_vocab.py`.
- Frequency ranks from [FrequencyWords by Hermit Dave](https://github.com/hermitdave/FrequencyWords), based on OpenSubtitles, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The data was filtered, deduplicated and divided into six frequency bands. The CEFR labels are approximate.
- Original lessons, exercises and app code are GPL-3.0-or-later. Grammar coverage is selective.
- AI: [Qwen2.5-0.5B-Instruct](https://huggingface.co/Qwen/Qwen2.5-0.5B), Apache 2.0, with [ONNX Community weights](https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct) and [Transformers.js](https://github.com/huggingface/transformers.js).
