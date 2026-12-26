# Miruro TV · setup and remote guide

![Miruro TV](assets/miruro-tv-banner.png)

Created by Emmanuel Flores. An unofficial Android TV / Google TV client for
https://miruro.cx/ with its own data and update channel.

- Application: **Miruro TV**
- Package: `com.emflo.miruro.tv`
- Version: `1.2.3` · versionCode **6**
- Minimum: **Android TV / Google TV with Android 9 / API 28**
- Compile / target: **Android 16 / API 36**
- Android System WebView must be installed, enabled and current. No browser
  engine is bundled. Old engines without the required document-start and web
  message features show an upgrade prompt.

## Made for a remote

Choose **Play / Pause** in the sidebar to open the featured episode on Home or control playback on the Watch page. Choose **Site menu** to jump to Miruro’s own navigation. You can also press Up from the highlighted Play button on Home.

The TV sidebar also includes Home, Discover, Community, Search, History, Downloads, Client Settings and Remote guide. Controls have a strong lavender focus state,
large tap/focus targets and scrolling support. The TV launcher has a dedicated
320×180 banner, holiday launcher icon, Leanback launcher entry and landscape layout.
Touchscreens are explicitly optional. The app keeps sensible TV safe margins
and removes them during fullscreen playback.

| Remote button | Browsing | On the player |
| --- | --- | --- |
| Arrows | Move visible focus between items | Left/right seeks 10 seconds |
| OK / Select | Activate focused item or edit a field | Play/pause |
| Up | Move to the item above | Open playback controls |
| Back | Close a site menu, return through history, then Home/exit | Close controls, exit fullscreen, return to browsing |
| Menu, when present | Reach navigation / playback tools | Open playback controls |
| Home / volume / microphone | Handled by Android | Handled by Android |

The player control bar includes rewind, play/pause, forward, captions, player
settings, fullscreen, and download. It shows the current episode title. If the
stream stalls, press Up to focus Retry. Miruro first attempts recovery in the
player and restores the previous playback position where the provider supports
seeking. The controls fade while playing and stay available when paused. Search results update as you type. Choose **Done** to close the keyboard, then press Down to browse results. Bluetooth
and USB keyboards can also type normally. Xiaomi's standard Android TV D-pad
remote uses the same supported key codes; optional media and gamepad A keys are
handled too.

The website's original cards, menus and player remain in place. A bounded
spatial-navigation observer follows interactive elements and open shadow roots,
keeps modal focus inside the active dialog, and scrolls nested episode lists.
Focus is rebuilt after page changes and restored through browser Back/forward
cache transitions. Native user-key activation preserves the normal keyboard
path for controls that depend on a user gesture; the app does not enable all
popup windows.

Fullscreen expands the existing player with scoped layout styles and native
TV chrome; it does not create another stream, player, activity or decoder.
Existing provider fullscreen callbacks are supported as well.

## Client features

AdGuard is the default DNS provider. Cloudflare and System DNS are also
available. These choices apply to browsing, app updates, and supported native
transfers. Existing AdGuard and System DNS settings carry forward. A saved
NextDNS setting moves to AdGuard. Client Settings has a searchable layout,
Back navigation, a GitHub link in About, and a Report an issue link in Diagnostics.
Miruro TV supports the updated Account and Notifications panels, fixes for
sign-in, sign-out and Watch History, and MyAnimeList authorization. Account
imports and backups use the TV document picker when one is available.
The holiday startup screen, popup filtering, AniList/community sign-in windows, downloads with
queue/progress/cancel/Open with, notifications, licenses and opt-in diagnostics
are retained. Touch lock, rotation lock and the phone brightness overlay are
not shown in the TV player. Normal screen-awake behavior follows playback.
Automatic PiP is off by default in this TV edition. Leaving the TV app pauses
the current video.

Downloads need a compatible TV document picker/storage provider; some televisions
need an additional file manager. Opening completed files requires an installed
TV video player. Streaming formats, quality and availability still depend on
Miruro and its providers. No content is hosted by this client.

## Install and update

Sideload **[Miruro-1.2.3_tv.apk](https://github.com/emmandesu/Miruro-Android/releases/download/v1.2.3_tv/Miruro-1.2.3_tv.apk)** on the TV. Allow installation for the app you use
to open that file if Android asks. It appears in the TV launcher as Miruro TV.
The phone app can remain installed; the two packages do not replace each other
or share sign-in, download history or preferences.

Install over the existing TV app to retain its data. TV 1.0.0 requires a
one-time manual install because it points to the old repository and expects the
legacy TV version name.

This version checks on launch and offers Update now, Remind me later, and Skip
this version. To check manually, open **Client Settings → Support → App
updates**. The feed is
`https://raw.githubusercontent.com/emmandesu/Miruro-Android/main/tv/update.json`.
The TV GitHub tag and APK keep the `_tv` suffix.
Only TV-tagged APK URLs, the exact TV package, newer version codes, matching
checksums and the installed signing identity are accepted. Android still asks
for installation approval. TV releases do not advance the phone update feed
or replace the repository's latest phone release.


## Verification limits

The signed API 36 APK is compiled and its package, version, signature, launcher,
landscape and no-touch requirements are checked. TV-specific checks cover remote
key/origin/command policy, actual native-controller bytecode with Android input
and scheduling doubles, and the actual DOM observer with jsdom. The inherited
client regressions also pass.

Physical TV testing is pending for the remote, vendor WebView, live AniList
login, provider playback, captions, file picker, and in-place sideload.

This is an independent companion, not affiliated with Miruro or AniList.
Branding belongs to its owners. See the in-app Licenses & credits page.
