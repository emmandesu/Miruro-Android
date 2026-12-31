# Miruro Android 1.0.53

## Startup and browsing

- Miruro can show the first screen as soon as it’s ready to use, even while artwork farther down the page is still loading.
- Nearby posters preload as you browse on an unmetered connection. Extra preloading pauses in Battery Saver, on the Watch page and when you leave the app.
- Miruro checks for player controls less often while you browse and makes fewer layout checks as you scroll. Regular playback monitoring resumes on Watch.
- The app loads smaller bundled scripts and reuses them when you reopen Miruro while it’s still in memory.
- AdGuard and Cloudflare start the first DNS lookup during setup, look up IPv4 and IPv6 addresses in parallel and briefly reuse results. System DNS is unchanged.

## Exit confirmation

Back still unlocks the player, leaves fullscreen, closes menus and returns to previous pages. When Back would close Miruro, choose **Stay** or **Exit**. Choosing **Stay** during startup keeps the page loading.

## Startup diagnostics

Open **Client Settings → Support → Diagnostic logs → Startup performance** to see WebView setup, connection and rendering times. You can view these timings without enabling log recording.
