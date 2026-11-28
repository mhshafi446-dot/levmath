# LevMath 2.1

A single-file, local-first study dashboard hosted on GitHub Pages.

## What's new in 2.1

- YouTube playlists now open in a course player with a separate, scrollable lesson list.
- Select any playlist position directly (for example, lesson 8) with one click. The player jumps to that item through the official YouTube IFrame Player API.
- Mark individual playlist videos as watched. Per-video watched markers, last selected position, and titles learned while playing are saved with the lesson.
- Existing playlist cards, course notes, subjects, PDF attachments, books, and study sessions continue to use the existing `levmath_library_v1` browser storage key.
- The world clock is now Moscow only (`Europe/Moscow`).
- The background atmosphere and top reading-progress line change as you scroll.

## Update the live GitHub Pages website

1. Open your existing repository: `https://github.com/mhshafi446-dot/levmath`.
2. Use LevMath's **Backup** button first, especially if you have attached PDFs or books.
3. Open **Add file → Upload files**.
4. Upload this new `index.html` to the repository root, replacing the previous file.
5. Commit the change to `main`.
6. Keep the existing `.github/workflows/static.yml` deployment workflow unchanged.
7. Wait for GitHub Actions to finish, then refresh `https://mhshafi446-dot.github.io/levmath/` with `Ctrl+Shift+R`.

## How playlist selection works

LevMath uses the official YouTube IFrame Player API. It obtains the ordered video IDs with `getPlaylist()`, reads the current position with `getPlaylistIndex()`, and jumps to a selected item with `playVideoAt(index)`. The API does not return all playlist titles in one call, so unseen rows are initially numbered. LevMath remembers each exact title when that video becomes active. Videos whose owners disable embedding may still need to be opened directly on YouTube.

## Hosting and data

GitHub Pages serves static files and does not run PHP or server-side Java. LevMath therefore uses browser JavaScript and does not need a server backend or OpenAI API key. Your notes, lesson records, watched markers, PDFs and books remain in the browser's local storage / IndexedDB. They do not automatically sync across devices. Use **Backup** and **Restore** to move data between browsers or computers.

## Run locally on Linux

From the folder containing `index.html`:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in Firefox or Chromium. Keep the terminal running while using the site.
