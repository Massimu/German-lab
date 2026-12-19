# Deutsch AI Lernstudio

A static, mobile-friendly German learning studio for A1–C2. Includes vocabulary, grammar, flashcards, exercises, progress tracking and an optional local AI tutor.

## Use

Open the GitHub Pages site in Chrome on Android. Select **KI Tutor**, then **Modell herunterladen und starten**. The app downloads Qwen 2.5 0.5B (8-bit, approximately 512 MB for the ONNX weights) and the Transformers.js runtime after you press the button. Inference runs on the device using CPU/WebAssembly. The initial download requires internet. Browser caches may be evicted, and the runtime is fetched from jsDelivr, so fully offline use is not guaranteed. The model can be slow or fail on devices with limited memory. No API key, paid inference, or OpenAI tokens are needed.

Progress is saved in this browser's local storage. Use **Fortschritt** to export or import a backup. Text entered into the tutor is processed locally. Download hosts receive ordinary connection information.

## Publish with GitHub Pages

In repository Settings → Pages, select **Deploy from a branch**, then **main** and **/(root)**. Save. The site should appear at the URL shown in Pages settings once deployment completes.

GitHub Pages is publicly accessible by default. This repository contains only the general learning studio. Keep copyrighted workbook material and personal backups out of this public repository.

## Content and licenses

- Vocabulary: extracted and adapted from [Apertium English–German](https://github.com/apertium/apertium-eng-deu), GPL-3.0-or-later. The extraction script is `build_vocab.py`. The app includes the GPLv3 license text.
- Frequency ranks: [FrequencyWords by Hermit Dave](https://github.com/hermitdave/FrequencyWords), based on OpenSubtitles, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The data was filtered, deduplicated and divided into six frequency bands. The bands are approximate, not certified CEFR lists.
- Original lessons, exercises and application code are GPL-3.0-or-later. Grammar coverage is selective.
- AI: [Qwen2.5-0.5B-Instruct](https://huggingface.co/Qwen/Qwen2.5-0.5B), Apache 2.0, with [ONNX Community weights](https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct) and [Transformers.js](https://github.com/huggingface/transformers.js). AI responses can contain errors.

The upstream dictionary and frequency source files are available at the linked projects. The extraction script expects them under `sources/apertium-eng-deu.eng-deu.dix` and `sources/de_50k.txt`, respectively.
