# Release history

For complete notes and APK assets, see [GitHub Releases](https://github.com/emmandesu/Miruro-Android/releases).

## [Android 1.0.52](https://github.com/emmandesu/Miruro-Android/releases/tag/v1.0.52)

Fixed the brightness change that could persist after leaving fullscreen or closing Miruro. On affected systems, the slider adjusts the video picture only. Tap the sun, set the slider to 50%, or exit fullscreen to restore the original picture. [Issue #20](https://github.com/emmandesu/Miruro-Android/issues/20)

## [Android 1.0.51](https://github.com/emmandesu/Miruro-Android/releases/tag/v1.0.51)

Leaving fullscreen with Back or the player button restores the previous brightness, including automatic brightness when enabled. The slider resets for the next fullscreen session. [Issue #20](https://github.com/emmandesu/Miruro-Android/issues/20)

## Recovery and notification fixes in 1.0.20

Renderer recovery now disposes of the failed WebView and stops its polling before reopening. DNS changes follow the current page, and activity restoration retains safe episode selectors. Signing out clears old account notices. Newly observed notice IDs can alert even when the unread count is unchanged; older/filter-loaded rows remain quiet. Opening app updates from any entry point clears the bell’s unread indicator and available-update alert.

The release passes 860 automated checks and retains the owner signing identity. Native renderer-recovery and signed-in Android notification delivery still need a phone check.

## Fullscreen rotation in 1.0.21

A rotation button above the touch lock lets you lock or unlock fullscreen orientation. Fullscreen starts locked in landscape. Tap to auto rotate, turn the phone, then tap again to hold the current angle. Exiting fullscreen restores the app's previous rotation setting.

The phone-and-lock and rotating-phone icons match the touch lock's white line style, translucent round surface and 48 dp tap target. They fade with the player controls. While touch lock is enabled, only Unlock is available; unlock touches first to change rotation. A short guide is included in Client Settings → General → Player.

The release passes 898 automated checks, including fullscreen lifecycle, saved rotation preferences and touch-lock interaction. The APK is signed with the original owner identity. Physical rotation, cutout placement and provider fullscreen behavior still need a device check.

## Current-stream downloads in 1.0.22

The player's existing Download icon now captures the selected supported stream, checks its layout, and asks where to save the full episode. It joins the same queue with progress, cancellation and completed-file opening. Adding from fullscreen keeps fullscreen when you return from the save picker.

The current integration covers the observed pinewren.top CDN used by the sun player. It reads the actual selected HLS source rather than its temporary MSE blob. Playlists and video chunks use the DNS provider selected when the job starts. Requests stay on approved routes at the same source host; unrelated redirects and external windows are blocked. Every media chunk is checked as binary video, even when named as an image.

Complete plain HLS with embedded audio saves as **.ts**, for compatible players such as VLC. Supported direct/fragmented MP4 stays **.mp4**. Separate player captions are not included; HLS progress and size are estimates. Encrypted, live and unsupported layouts show a message. The episode menu → Download still offers the existing provider MP4 route. Stream URLs can expire while queued; interrupted jobs need a fresh link.

The release passes **990 automated checks**. A short live two-chunk sample processed by the transfer code was identified as 1080p H.264 with AAC audio. Full Android tap/picker/queue behavior and live native custom-DNS transfers still need a phone check; this environment could not complete a native outbound DoH tunnel.

## Community sign-in in 1.0.23

The comments panel uses The Anime Community, separately from AniList. The client now allows that service's exact HTTPS host in both the early popup guard and native document policy, including the embedded widget's blank-window bootstrap. Login and registration retain their original WebView, shared cookie profile and opener connection.

Simultaneous pending windows have separate guards and timeouts, so a hidden ad candidate no longer consumes the login or download window. Unrelated external destinations and lookalike origins remain blocked. Authentication opened in the main view does not restart the anime loading screen.

The release passes **1,087 automated checks** and retains the original owner signing identity. The provider was unavailable from the build environment; live account login, registration, commenting and Android session persistence still need device verification. Provider-specific social sign-in was not inspected or verified.

## Android 16 / API 36 in 1.0.24

Miruro now compiles against and targets **API 36**, while retaining **Android 9+** support (minimum API 28). The Android Studio project uses AGP 8.10.1, Gradle 8.11.1 and Build Tools 36.0.0. The direct SDK build reads its SDK levels and version from the same Gradle configuration, and release preparation verifies those settings against the compiled APK.

The existing edge-to-edge layout and modern Back callback remain active. MainActivity explicitly enables the platform Back callback and uses Android 16's temporary large-screen compatibility setting to preserve the fullscreen landscape/orientation-lock feature. The app does not opt out of edge-to-edge, set a fixed aspect ratio or disable normal window resizing. This compatibility setting is specific to the API 36 migration and will need review before targeting later Android versions.

The release retains community login-window support, download queues, selected-DNS transfers and the existing update flow. All **1,087 automated regression checks** pass. The signed APK's compiled/target SDK 36, minimum SDK 28, versionCode 25 and original owner certificate are verified. Release preparation also rejects the previous API 35 APK. Physical Android 16 gestures, keyboard, fullscreen and tablet/foldable rotation still need device verification; live community account sign-in remains unverified here.

## Picture in picture in 1.0.25

The player has a round PiP button at the top-left of its controls. Client Settings → General → Player → Picture in picture provides manual entry, automatic-entry preference and an Android permission shortcut. Automatic entry when leaving a currently playing supported video is enabled by default; paused, ended and stale playback cannot arm it. Dialogs, login windows and native save flows block entry.

PiP keeps the current Activity, WebView, video and iframe. Scoped layout markers fill the small window with the existing stream and hide surrounding UI; expanding removes those markers and restores the page. Android supplies Play/Pause, expand and close controls. Closing pauses playback. Support covers the exact HTTPS strm.cx player and direct Miruro media-player/control-enabled video. The Android platform feature, permission and an updated WebView are required.

A non-exported media-playback foreground service displays a low-priority return-to-player notification while PiP is active. It allows new audio-focus requests under Android 15+ rules and ends when PiP closes, expands, fails, or its activity is disposed. Audio-focus loss pauses the stream. No second media URL/player is created, and DNS, popup filtering and download behavior stay on the existing paths.

The signed API 36 release is versionCode 26 and passes **1,185 automated checks**, including 60 PiP origin/state checks and 38 existing-player/layout/command checks. Physical Android PiP transitions, OEM permission screens, native/iframe rendering, audio focus and RemoteAction delivery still need device verification. No live Android PiP success is claimed from this build environment.

## PiP repair in 1.0.26

Removes native PiP audio-focus acquisition and its pause-on-loss feedback loop. The native overlay now provides the left-side PiP entry button, following control visibility and touch lock. Visible PiP is protected from redundant stop callbacks. Build and automated checks pass; actual device behavior still needs confirmation.

## Detailed diagnostics in 1.0.27

Player events now include position/duration, buffering, decoder/network state, visibility and no-progress intervals. Explicit PiP Play/Pause commands are logged separately from their reception and resulting media events, including caught autoplay/permission rejections. PiP entry decisions include permission, readiness, playback freshness and blocker flags. Native lifecycle, service, renderer stall, memory pressure and categorized resource/script failures provide context.

Diagnostics adds a live viewer, pauseable refresh, issue marker/state capture, and structured JSON export with device/WebView/power context, recent Android process-exit codes where supported, and a field guide. Recording stays opt-in and local. Details are allowlisted numeric/boolean values; raw messages, full URLs, credentials and page/response text are excluded. Storage rotates within 1 MB and excessive frame events report a suppression count.

The original-signer API 36 build passes **1,210 automated checks**. Actual Android event delivery remains device-dependent. This release collects evidence; it does not claim that every pause cause can be identified automatically or that the reported phone PiP issue has been physically verified.

## PiP toolbar alignment in 1.0.28

The native PiP button now sits just before Screenshot in the player's top-right icon row. It follows the actual toolbar's position and spacing in fullscreen and inline playback, with matching white styling and fade behavior. Touch lock disables it. Existing video playback, popup protection and PiP entry handling remain in place.

The API 36 APK retains the original owner signing identity. Automated checks cover toolbar geometry, resize, existing playback and bounded message validation. Actual overlay alignment and PiP operation still require device confirmation.


## Security and lifecycle repairs in 1.0.29

The app's local DNS proxy now requires fresh session credentials and enforces bounded authentication and fixed header deadlines. Browsing, downloads and updates retain the selected DNS route. Proxy authentication is prepared before site navigation, and failures do not silently switch DNS providers.

Client dialogs and live diagnostics are lifecycle-owned, with log reading moved off the UI thread. Download pages and popup probes retire and dispose of failed renderers safely. A download permission ledger cleans up grants across restarts, rejected starts and history trimming while keeping completed video files.

The original-signer API 36 build passes 1,312 automated checks, including authenticated native HTTPS transport, slow-header rejection, permission-ledger transitions and controlled renderer-callback races. Physical Android WebView authentication, startup/service-worker behavior and heap profiling still need device confirmation.

## Player brightness in 1.0.30

A slim slider sits on the far-left edge of the player in normal and fullscreen playback. Slide up or down to adjust from 5–100%; the sun icon restores device brightness. Its white/lavender styling and percentage readout fade with the player controls. A held drag stays visible until release, and touch lock cancels and disables adjustment. Only the slider's own target captures its gesture.

Brightness uses the app window, without changing the device's system setting or requesting another permission. Leaving the player, opening Client Settings, backgrounding or entering PiP restores normal brightness; returning reuses the session selection. Accessibility range adjustment and reset are included.

The original-signer API 36 release passes **1,368 automated checks**, including 56 production brightness, gesture, restoration and accessibility checks with Android view doubles. Physical-device luminance, native overlay placement and provider fades still need phone confirmation.


## Brightness visibility recovery in 1.0.31

Fixed a native activation path that could leave the brightness slider missing after player resets or episode/history changes while fullscreen continued. Slider state now follows the live overlay through attachment, window visibility, layout and foreground changes, so this recovery no longer requires exiting and re-entering fullscreen. Normal fades, touch lock, PiP/settings suspension and system-brightness restoration remain intact.

Opt-in logs now include deduplicated native overlay and brightness state, plus explicit diagnostic snapshots. Records distinguish attachment, visibility, enabled/dragging state, percentage and bounded geometry without adding URLs or page content.

The original-signer API 36 release passes **1,420 automated checks**. The old reset failure was reproduced against the actual 1.0.30 overlay; the repaired code passes that test and 49 overlay/controller regression checks using Android view doubles. The supplied log did not contain slider state, so it cannot establish the exact trigger on the phone. Confirmation on the affected device is still needed.

## Compact episode heading in 1.0.32

The current episode number and title now appear in a small, single-line label at the player’s top-left in normal and fullscreen viewing. It follows the player controls’ fade and hides during touch lock, PiP and Client Settings. Long titles end with an ellipsis before the top-right toolbar; display cutouts are respected. The duplicate heading below the player is smaller.

Episode details come from the current Miruro watch row and update while fullscreen. Navigation clears the old label, and stale document callbacks cannot restore it. Text is bounded and rendered as plain text; titles are not added to diagnostic logs. Playback and existing player controls remain on the same paths.

The original-signer API 36 phone release passes **1,477 automated checks**, including current watch-markup extraction and actual native overlay/controller checks with Android doubles. Visual alignment and fades still need confirmation on a phone. The separate TV release and update channel are unchanged.

## Episode label spacing in 1.0.33

Removed the wide dark background from the episode label. Compact white text with a soft shadow now sits directly over the picture, with no rectangular bar. The label remains at the top-left, shortens before the toolbar and fades with the player controls.

Inline player insets now account for the player’s actual position in the window: a notch already above the header is not applied a second time. A reserved title band keeps the brightness slider below the label on smaller players. Fullscreen retains protection for actual cutout overlap, and layout changes recalculate the spacing. Opt-in diagnostic snapshots include numeric caption/slider positions and effective safe insets without episode text.

The original-signer API 36 phone release passes **1,495 automated checks**. A regression check reproduced the previous inline inset failure; corrected checks cover a transparent label, compact player spacing, notch placement, resizing, fades and fullscreen return using Android view doubles. Final visual confirmation on the phone is still needed. The TV edition and its update channel are unchanged.

## Fullscreen-only brightness in 1.0.34

The brightness slider now appears and accepts input only in fullscreen. Inline playback uses normal device brightness, keeping the seek bar, elapsed time and other player controls clear. Leaving fullscreen immediately hides and disables the slider, cancels an active drag and restores the previous window brightness. The fullscreen selection is retained for the next fullscreen session in the same app session.

Late control messages, layout/inset updates, resume and view reattachment cannot reactivate it inline. Fullscreen control fades, touch lock and PiP/Client Settings suspension remain supported. The episode label stays available in normal and fullscreen viewing.

The signed API 36 phone build passes **167 focused automated checks**: 56 brightness/gesture/restoration/accessibility checks and 111 native overlay/controller checks using Android doubles. The old overlay failed the new inline-disabled expectation; the corrected code passes, including exit during a drag, immediate hiding with deferred animation completion and controller fullscreen reentry. Hardware brightness and visual confirmation on a phone remain pending. The TV edition and its update channel are unchanged.

## DNS choices in 1.0.35

AdGuard is now the phone app's default DNS provider. In **Client Settings → Connection**, choose AdGuard, Cloudflare (1.1.1.1) or System DNS. NextDNS users move to AdGuard on upgrade; existing AdGuard and System DNS selections are preserved. Supported browsing, stream preparation, new episode downloads and app update checks/downloads all use the same setting. Changing providers reloads the page without rerouting transfers in progress.

## Client Settings for Miruro v2.1 in 1.0.36

The phone app now has a searchable settings directory with grouped rows and a rounded bottom sheet. The sheet follows the website’s palette, including translucent borders. Client Settings and Downloads can appear alongside the redesigned mobile menu’s own Settings row. Updates and diagnostics remain under Support.

## AniList sign-in in 1.0.37

After Miruro confirms sign-in, a callback stuck on Welcome returns to Home. If sign-in opened in a separate window, the main window opens Home on the same Miruro domain. The website still handles the account and OAuth response. Closing the window manually or declining consent does not trigger the success shortcut.

## AniList Welcome screen in 1.0.38

When Miruro shows a personalized Welcome followed by “Taking you back…”, the phone app waits briefly for the site, then returns to Home. It works if the site has already cleaned the callback URL or used a different return page. If the preceding page was Home the app can use Android WebView history; otherwise it opens Home on the same Miruro domain. Pending or denied sign-ins stay on the site. Optional diagnostics record the return action without the name or callback URL.

## Playback recovery in 1.0.39

If a stream stops advancing for 12 seconds or reports an error, a recovery card appears over the player. When Android reports the connection is back, Miruro leaves a short grace period and attempts to restart loading once for supported players. Tap **Retry** if playback remains stuck. A full episode reload is only triggered by a tap. It may exit fullscreen or require you to tap Play, and seeks to the last position when the new stream becomes seekable.

[GitHub issue #1](https://github.com/emmandesu/Miruro/issues/1)

## Client Settings navigation in 1.0.40

**Back to menu** returns from Client Settings to the same Miruro website menu it opened from. Settings pages show a labeled Back action that returns to their parent. Going back to the Client Settings list restores its search filter and scroll position. Android Back follows the same path. **×** closes the settings flow.

[GitHub issue #2](https://github.com/emmandesu/Miruro/issues/2)
