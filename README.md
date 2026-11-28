# LevMath 2.2

LevMath is a static, browser-based study workspace designed to publish on GitHub Pages.

## What's fixed and added in 2.2

- Playlist loading now uses the YouTube IFrame Player API's `loadPlaylist({ listType: 'playlist', list, index })` call after the player fires `onReady`.
- The lesson list is populated from the player API's `getPlaylist()` result.
- Selecting a numbered playlist row calls `playVideoAt(index)`, so any returned playlist lesson can be selected directly.
- The currently playing playlist lesson and watched markers are saved in the existing `levmath_library_v1` browser storage key.
- If the IFrame API cannot load, LevMath attempts to display YouTube's native playlist embed as a fallback and provides a direct YouTube playlist link.
- An automatic website session timer appears in the top bar. It counts while the LevMath tab is visible and focused, pauses on tab hiding/window blur/page exit, resumes on return, and stores daily totals in the same local browser storage.
- Automatic website-time totals are included in full backups.
- Existing subjects, videos, playlists, notes, PDFs, books, settings and study sessions are preserved using the same storage key and IndexedDB database.
- The Moscow clock remains the only world clock.

## Update the live GitHub Pages site

1. In LevMath, create a full backup first.
2. Open the `mhshafi446-dot/levmath` repository.
3. Upload this package's `index.html` to the repository root, replacing the existing `index.html`.
4. Commit to `main`.
5. Keep `.github/workflows/static.yml` unchanged.
6. Wait for the GitHub Actions deployment to finish with a green checkmark.
7. Open `https://mhshafi446-dot.github.io/levmath/` and hard-refresh with `Ctrl+Shift+R`.

## Playlist notes

The player API provides playlist video IDs and current index. LevMath numbers the returned items and remembers real titles as each video is played. Some playlist items may not play in an embed if the video owner disables embedding, the item is private/removed, or YouTube requires a sign-in. Those restrictions are controlled by YouTube.

## Website timer notes

The timer measures active time on the website, not focused study time. It pauses when the document is hidden or the browser window loses focus and is separate from the manual subject/lesson study timer. Daily totals are saved locally and are not synced across devices.

## Hosting / technology

The page uses HTML for structure, CSS for presentation and JavaScript for app behavior, the YouTube player integration, local data storage and timers. GitHub Pages hosts static files and does not run server-side PHP, Python or Ruby; a PHP/Java backend would require a separate server host.
