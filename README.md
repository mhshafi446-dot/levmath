# LevMath 2.3 — playlist navigation repair

This is a replacement for the existing `index.html` in the LevMath GitHub Pages repository.

## What changed

- The playlist panel no longer blocks all lesson navigation while waiting for `player.getPlaylist()` to return an array.
- A **Jump to lesson #** field plus Previous / Next controls can request any lesson index directly through YouTube's documented `loadPlaylist({ listType: 'playlist', list, index })` call.
- When a YouTube Data API v3 key is configured, LevMath retrieves the ordered playlist items (50 per API request, with pagination) and displays each title as a selectable lesson row.
- Existing browser storage keys and lesson data are retained. Existing notes, PDFs, subjects, sessions, Moscow clock, theme and timer remain in the same app.
- The previous direct playlist link remains available as a fallback.

## Update the live website

1. Open the current LevMath website in the same browser and download a full backup from **Settings → Backup and restore**.
2. Open <https://github.com/mhshafi446-dot/levmath>.
3. Replace the root-level `index.html` with this new `index.html`.
4. Commit the change to `main`.
5. Wait for the existing GitHub Actions Pages deployment to complete, then hard-refresh the website with `Ctrl+Shift+R`.
6. Do not delete or replace `.github/workflows/static.yml`.

## Playlist use without a Data API key

1. Open a playlist lesson in LevMath.
2. Wait until the YouTube player is ready.
3. Enter a lesson number in **Jump to lesson #** and press **Go**. For example, enter `8` to request the eighth item.
4. Use the left/right buttons for previous/next.

This requests the lesson directly from YouTube by playlist index. The sidebar may not show all video titles without the Data API key.

## Show all playlist titles (optional)

To fetch the full numbered lesson list:

1. In Google Cloud Console, create or select a project.
2. Enable **YouTube Data API v3**.
3. Create an API key for public data access.
4. Restrict the key under **Application restrictions → Websites** to:
   - `https://mhshafi446-dot.github.io/*`
5. Under **API restrictions**, allow only **YouTube Data API v3**.
6. Save the key in LevMath under **Settings → YouTube playlist titles**.
7. Re-open the playlist lesson.

The browser needs the key for the public `playlistItems.list` endpoint, so the key is visible to a visitor inspecting the page. Website-referrer and API restrictions are therefore important. Do not use an unrestricted key or a key that has access to other Google Cloud services.

Google's current documentation says `playlistItems.list` costs 1 quota unit per request and returns up to 50 playlist items per page. Default quotas can change; check the Quotas page in Google Cloud Console.

## Important limitations

- The playlist must be accessible to the API/player. Private playlists, removed videos, age or account restrictions, and videos whose owners disable embedding may not play in LevMath.
- Direct lesson-number navigation is a player request; YouTube may reject individual videos that cannot be embedded.
- GitHub Pages is static hosting. It does not run PHP, Ruby or Python server code. This version remains HTML/CSS/JavaScript so it can continue running on GitHub Pages for free.
- Lesson data and API settings remain in this browser's local storage. Use backups regularly.

## References

- YouTube IFrame Player API: <https://developers.google.com/youtube/iframe_api_reference>
- YouTube Data API `playlistItems.list`: <https://developers.google.com/youtube/v3/docs/playlistItems/list>
- Google Cloud API key restrictions: <https://cloud.google.com/docs/authentication/api-keys>
- GitHub Pages server-side language limitation: <https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site>
