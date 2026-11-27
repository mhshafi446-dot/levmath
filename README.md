# LevMath 2.0

A single-file, browser-based study workspace for curated YouTube lessons and playlists, custom subjects and topics, language learning, lesson notes, PDF attachments, book PDFs, study timers, analytics, world clocks, graphing, and a scientific calculator.

## Update your existing GitHub Pages site

1. Open your repository: https://github.com/mhshafi446-dot/levmath
2. Use LevMath's **Backup** button first. Choose the full backup option; keep the JSON file somewhere safe.
3. In the repository, open `index.html` and choose the edit/pencil option, or use **Add file → Upload files** and upload this new `index.html` to replace the existing file in the repository root.
4. Commit the change to `main`.
5. Wait for the GitHub Pages workflow to finish successfully, then refresh https://mhshafi446-dot.github.io/levmath/ with Ctrl+Shift+R.

Only `index.html` is required to publish the app. `README.md` is documentation for you and does not need to be uploaded.

## Main features

- **Existing data compatibility:** reads the existing `levmath_library_v1` localStorage key used by earlier LevMath builds. Existing video/playlist cards and text notes should remain on the same browser and site origin.
- **Subjects and topics:** Mathematics, Physics and Chemistry are included initially; create more subjects and add topics whenever needed.
- **Lessons and playlists:** YouTube videos and complete playlists, plus reading/text lessons.
- **Lesson notebook:** per-lesson text notes with autosave and PDF attachments.
- **Language studio:** separate language workspaces with videos, playlists, reading lessons, notes, and PDFs.
- **Book shelf:** add and read PDF textbooks and references.
- **Study timer:** track focused time for an individual lesson or quick subject session. Time is grouped by subject/topic.
- **Analytics:** today, last 7 days, this month, this year, and all-time views, with time charts and subject/topic doughnut charts.
- **World clocks:** Dhaka, Moscow and Saint Petersburg are included by default; more cities can be added in Settings.
- **Graph lab:** built-in function plotter works without a key. The full Desmos calculator can be enabled by entering your own Desmos API key in Settings.
- **Scientific calculator:** supports arithmetic, powers, pi, e, trigonometric functions, roots, logs and common functions.
- **Full backup/restore:** exports lesson records, notes, timers, settings and stored PDF files into one JSON backup. Old LevMath v1 backups are also accepted.

## Storage and privacy

LevMath is a static, local-first website. Lesson data, notes, study sessions and settings are saved in the browser's localStorage. PDF attachments and book files are stored in browser IndexedDB. GitHub Pages hosts the app code only; it does not automatically sync your personal data between devices. Use the full backup and restore options when moving to another browser/device. Clearing site data in your browser can remove locally stored material.

PDF upload limit: 30 MB per file.

## YouTube and Desmos notes

- YouTube videos and playlists use YouTube's official embedded player. Some videos may be unavailable for embedding, and YouTube controls the player branding and behavior.
- The built-in graphing canvas works without Desmos. To use the official Desmos Graphing Calculator API, obtain your own key from https://www.desmos.com/my-api and save it in LevMath Settings. The key is stored in this browser and is used when you choose **Load Desmos calculator**.

## Local preview

Extract the package, open a terminal in this folder, and run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 in Firefox.
