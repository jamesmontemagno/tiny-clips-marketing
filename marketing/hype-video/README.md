# Tiny Clips promo production

**[Watch or download Tiny Clips 3.0: Lift](./tiny-clips-3.0-launch.mp4?raw=true)**
(60 seconds, 1080p60, 46 MB) · [Cover](./tiny-clips-3.0-cover.jpg) ·
[Hype Video skill](../../.github/skills/hype-video/SKILL.md)

| Cut | How it's made | Review / render |
| --- | --- | --- |
| [Blue Hour](#photo-editors-blue-hour-and-shortcut) · 20 s | Mobile beta. Follow four edits from a boarding pass to a postcard. | `npm run mobile-beta:review` / `npm run mobile-beta:render` |
| [Shortcut](#photo-editors-blue-hour-and-shortcut) · 20 s | Browser only. Paste, mark up, save a local draft and download a PNG. | `npm run web-editor:review` / `npm run web-editor:render` |
| [3.1: Multiball](#tiny-clips-31-multiball) · 24 s | Original 3D pinball table, screenshot and Studio edits. **Hold for release.** | `npm run multiball:review` / `npm run multiball:render` |
| [Nine Clicks](#around-the-world-in-nine-clicks) · 45 s | 3D city flights, three localized editors and a skywritten 9. **Hold for release.** | `npm run nine-clicks:review` / `npm run nine-clicks:render` |
| [The Hello Show](#the-hello-show-launch-day-cut-hold-for-release) · 45 s | Nine 3D singers introduce interface languages and capture tools. **Hold for release.** | `npm run hello-show:review` / `npm run hello-show:render` |
| [Inside the Icon](#inside-the-icon) · 75 s | 3D clockwork, a styled and pinned Mac screenshot and three Windows recording paths | `npm run inside-icon:review` / `npm run inside-icon:render` |
| [POP OFF](#pop-off-the-screenshot-editor) · 45 s | Three illustrated screenshot edits, 3D paper city and printing press | `npm run pop-off:review` / `npm run pop-off:render` |
| [DROP](#drop-screenshots-and-studio-recordings) · 60 s | Original 3D wave, illustrated Mac screenshot and Windows Studio demo, original score | `npm run drop:review` / `npm run drop:render` |
| [Lift](#make-a-launch-film) · 60 s | Custom Canvas/WebGL 2 story, illustrated app controls, original score | `npm run launch:review` / `npm run launch:render` |
| [3.0 store previews and screenshots](store/README.md) · 25 s | Actual Mac or Windows editor footage, synthetic Alpine content, shorter score | `npm run store:render -- mac --review` / `npm run store:render -- mac` (or `windows`) |
| [2.5 promo](#tiny-clips-25-release-promo) · 15 s | Three illustrated features over a moving fffuel backdrop | `npm run release:review` / `npm run release:render` |
| [Studio-first template](#45-second-template) · 45 s | HTML/CSS, sanitized footage and editable What's New tiles | `npm run review` / `npm run render` |

The unprefixed scripts do **not** select the newest release. Each cut writes to ignored `out/`;
none of these commands replaces a checked-in film. The [Studio 2.0 archive](../studio-launch/README.md)
is a separate snapshot with its own opening and timing.

## Set up

Use Node.js 22.12+, FFmpeg with `libx264` and AAC, `ffprobe`, and Chrome or Edge. Put FFmpeg
and ffprobe on `PATH`; set `BROWSER_PATH` to the browser executable if detection fails.
From the repository root:

```bash
cd marketing/hype-video
npm ci
```

Run the remaining commands here. On Windows PowerShell use `npm.cmd` if the shell consumes
`--` instead of forwarding render flags. Lift renders offline after setup. Its WebGL 2 stage
needs a working browser graphics context even when FFmpeg, not the GPU, encodes the video.

## Photo editors: Blue Hour and Shortcut

[Watch Blue Hour](./tiny-clips-mobile-beta.mp4?raw=true) · [Watch Shortcut](./tiny-clips-web-editor.mp4?raw=true)

Both 16:9 spots run for 20 seconds. They use real editor states, illustrated gestures and
transitions, and [two original scores](scripts/score-photo.mjs) with no dialogue.

- **Blue Hour** ([cues](src/mobile-beta.js), [shots](src/photo/mobile.js), 144 BPM, 12 bars):
  an iPhone magnifies gate B2; an Android phone hides the guest and code; an iPad numbers
  a route; a lighthouse photo becomes a postcard. The ticket invites people to the beta at
  `tinyclips.app/mobile`. Before posting, check that the page and both testing invitations
  are live. These are TestFlight and Google Play testing links, not public store releases.
- **Shortcut** ([cues](src/web-editor.js), [shots](src/photo/web.js), 132 BPM, 11 bars):
  a Command/Ctrl+V chord becomes a browser window. A lens enlarges the lighthouse, an arrow
  bends, the backdrop changes and the user confirms **Save draft** before downloading the
  PNG. The Return key points to `tinyclips.app/web`. Drafts are local to that browser profile;
  they keep the original pixels. The download is a separate, flattened image.

The [plates](assets/photo/) contain no personal media. The fictional trip and generated
lighthouse are from the [Tiny Clips store kit](https://github.com/jamesmontemagno/tiny-clips/tree/506b3442b915e23f6ad44c94d3b9f08d6b49f7d9/mobile/store).
The four device screens are cropped from the native editor captures, without system bars or
store headlines. The browser plates use the [site's editor revision](https://github.com/jamesmontemagno/tiny-clips/tree/25ea79ef6cfd1319326dd41f177f39d78a0f606d/mobile/web),
1320 × 760 CSS pixels at 2× in dark mode, a synthetic image paste and a real 1220 × 1006
PNG download. The keys, browser chrome and travel graphics are illustrations. The official
icon, DM Sans and DM Serif Display Italic come from the local Multiball, Lift and Inside the
Icon assets. Rendering does not open an app, read the clipboard or contact either store.

```bash
npm run mobile-beta:review
npm run web-editor:review
npm run mobile-beta:render -- --4k --gpu
npm run mobile-beta:share
npm run web-editor:render -- --4k --gpu
npm run web-editor:share
```

Use `npm run mobile-beta:preview` or `npm run web-editor:preview` to scrub with audio. Omit
`--gpu` for software encoding. For each `<cut>` the master is `out/<cut>/tiny-clips-<cut>-4k.mp4`;
`out/<cut>/share/` contains the 1080p60 MP4 and a JPEG cover from 18.75 s. Use
`node scripts/render.mjs --mobile-beta --4k --still 18.75` (or `--web-editor`) to render
the lossless cover. [Probe and decode](#verify-the-actual-exports) both sizes: expect 1,200
frames, 60/1 fps and 48 kHz stereo AAC. The first share copies measured −13.9 and −13.7 LUFS
respectively. Check the URL on mute at phone size and make sure the audio has headroom after
encoding. The mobile page uses a lighter 720p60 encode from the master with the same audio.

The [share films and JPEG covers](../../README.md#mobile-beta-and-web-editor) are ordinary Git
files. Only the [4K60 MP4s and 4K PNG covers](masters/photo-editors-v1/) require Git LFS
(294 MB for all four). If your checkout has pointers instead, run from the repository root:

```bash
git lfs install --local
git lfs pull --include="marketing/hype-video/masters/photo-editors-v1/**"
```

## Tiny Clips 3.1: Multiball

**[Watch the Multiball proof](./tiny-clips-3.1-multiball.mp4?raw=true)** (1080p60, 25.5 MB) ·
[Cover](./tiny-clips-3.1-multiball-cover.jpg)

**Hold the film and cover for release verification.** The [Mac 3.1 notes](https://github.com/jamesmontemagno/tiny-clips/blob/v3.1.0.0-mac/CHANGELOG.md)
list Spotlight, screenshot images, Studio music and the nine-language **preview** with English
fallbacks. The [Windows notes at that revision](https://github.com/jamesmontemagno/tiny-clips/blob/v3.1.0.0-mac/windows/CHANGELOG.md)
still list these changes as unreleased. Confirm the illustrated controls, tint, timing and
compositing in the released editors and verify the separate Agent release before promotion.

```bash
npm run multiball:review
npm run multiball:preview
npm run multiball:render -- --4k --gpu
npm run multiball:share
```

Stop preview with Ctrl+C; omit `--gpu` to use software AVC. The [ball paths](src/release-31.js)
drive [the machine](src/release-31/table.js) and [the original arcade score](scripts/score-31.mjs)
at 150 BPM, 24 frames per beat. The [official icon](https://github.com/jamesmontemagno/tiny-clips/blob/a482767edb5c9f2c6488df965c66e78b5206ef16/shared/branding/app-icon-3d.png),
DM Sans and [Noto subsets](assets/hello-show/) are local. The machine and clipboard image are
original demo content. The Mac editor and Windows Studio are animated illustrations.

- Four lamps show the [MCP essentials toolsets](https://github.com/jamesmontemagno/tiny-clips/blob/a482767edb5c9f2c6488df965c66e78b5206ef16/agent/README.md).
  Core stays on. Toolsets filter the tools listed, not the agent's permissions.
- Check the still at 9.2 s, the unchanged ellipse opening against 60% black outside it, and the
  bright, rotated clipboard image. In Studio the fixed rectangle dims the surroundings only during
  its timeline interval. Spotlight does not track objects or redact private information.
- The user chooses Audio > Add > Music… and imports a sample file. The Music row covers the whole
  video. The drop at 18.4 s, lights and multiball belong to the ad and the demo, not app effects.

[Verify the exports](#verify-the-actual-exports) for **24 s and 1,440 frames**. Outputs in
`out/release-31/`: `tiny-clips-3.1-multiball-4k.mp4`, `share/tiny-clips-3.1-multiball.mp4`
and `share/tiny-clips-3.1-multiball-cover.jpg` (23.3 s).

## Around the World in Nine Clicks

**[Watch the Nine Clicks proof](./tiny-clips-nine-clicks.mp4?raw=true)** (1080p60, 40.3 MB) ·
[Cover](./tiny-clips-nine-clicks-cover.jpg)

**Hold the film and cover for release.** Both say “Now in 9 languages.” Apply the same
[release checks as The Hello Show](#the-hello-show-launch-day-cut-hold-for-release) and confirm
these localized controls in the released builds: [Mac screenshot and editor](https://github.com/jamesmontemagno/tiny-clips/blob/f024407b27e62d83a7e11a0d175edbcc5a4b41a3/mac/TinyClips/AppStrings.xcstrings)
(Brazilian Portuguese), [Windows Studio](https://github.com/jamesmontemagno/tiny-clips/blob/f024407b27e62d83a7e11a0d175edbcc5a4b41a3/windows/src/TinyClips.App/Strings/it/Resources.resw)
(Italian) and [Windows GIF editor](https://github.com/jamesmontemagno/tiny-clips/blob/f024407b27e62d83a7e11a0d175edbcc5a4b41a3/windows/src/TinyClips.App/Strings/ja/Resources.resw)
(Japanese). These are separate illustrated workflows, not live footage or translation of the
captured content. The miniature skylines and the 9-shaped orbit are stylized, not a literal route.

```bash
npm run nine-clicks:review
npm run nine-clicks:preview
npm run nine-clicks:render -- --4k --gpu
npm run nine-clicks:share
```

Stop the preview with Ctrl+C. Omit `--gpu` for software AVC. The [itinerary](src/nine-clicks.js)
sets the starts, pitches and finale cues for the [flight](src/nine-clicks/film.js) and [score](scripts/score-nine-clicks.mjs).
At 144 BPM each beat is 25 frames. Compare Rio's last pose and the magnified still, Venice before
and after adding a zoom, and the repeated Tokyo roll (75 frames per loop). Check all bilingual
labels, the 9 and the URL at phone size. [Verify the files](#verify-the-actual-exports) for 45 s
and 2,700 frames. Outputs in `out/nine-clicks/`: `tiny-clips-nine-clicks-4k.mp4`,
`share/tiny-clips-nine-clicks.mp4` and `share/tiny-clips-nine-clicks-cover.jpg` (42.25 s).

Offline assets: [Natural Earth 1:110m land](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_110m_land.geojson)
([public domain](https://www.naturalearthdata.com/about/terms-of-use/)), DM Sans, The Hello Show's
Noto Sans SC and KR subsets, and a [Noto Sans JP subset](assets/nine-clicks/OFL.txt) with the GIF labels.

## The Hello Show (launch-day cut, hold for release)

**[Watch The Hello Show proof](./tiny-clips-hello-show.mp4?raw=true)** (1080p60, 33.3 MB) ·
[Cover](./tiny-clips-hello-show-cover.jpg)

**For review, not promotion.** The on-screen line is “Now in 9 languages.” The
[Mac 3.1 notes](https://github.com/jamesmontemagno/tiny-clips/blob/v3.1.0.0-mac/CHANGELOG.md)
call this a **language preview** with English fallbacks. Confirm both public desktop builds,
check the General language picker and restart behavior, and qualify the claim on the MP4 and
cover if translations remain in preview. The player's warning is not burned into the assets.

```bash
npm run hello-show:review
npm run hello-show:preview
npm run hello-show:render -- --4k --gpu
npm run hello-show:share
```

Stop the local preview with Ctrl+C. Omit `--gpu` for software AVC. Nine original toy singers
spell out greetings on screen, not in speech. The [cast and note grid](src/hello-show.js)
drive the [mouths](src/hello-show/toys.js) and [synthesized choir](scripts/score-hello-show.mjs).
Three solos become the subject of a marked screenshot, a zoomed Studio recording and a looping
GIF. These are illustrations, not footage or automatic translation of recordings. The simplified
settings shots show Japanese on Mac and Korean on Windows **after** quitting and reopening.
System is not a tenth language. Portuguese here means Brazilian Portuguese.

[Local Noto Sans subsets](assets/hello-show/) at weight 800 from Google Fonts
([JP](https://fonts.google.com/specimen/Noto+Sans+JP), [SC](https://fonts.google.com/specimen/Noto+Sans+SC),
[KR](https://fonts.google.com/specimen/Noto+Sans+KR)) share a [SIL license](assets/hello-show/OFL.txt).
They cover only the text used here. Update the subsets and check the glyphs if changing copy.
The Latin lettering uses the existing DM Sans. No network or live screen/audio input at render time.

[Verify the exports](#verify-the-actual-exports) for 45 s and 2,700 frames. Check that the
screenshot stays still at 11–14 s, the Studio view zooms at 21.5 s, the GIF repeats at 30–32 s,
and each greeting, language name and the URL reads on mute. Outputs in `out/hello-show/`:
`tiny-clips-hello-show-4k.mp4`, `share/tiny-clips-hello-show.mp4`, `share/tiny-clips-hello-show-cover.jpg`.

## Inside the Icon

**[Watch or download Inside the Icon](./tiny-clips-inside-icon.mp4?raw=true)** (1080p60, 47 MB) ·
[Cover](./tiny-clips-inside-icon-cover.jpg)

**Tiny Clips. The only screenshot and screen recording app you need.** One fictional design
screen ties a [Mac region screenshot](https://github.com/jamesmontemagno/tiny-clips/blob/v3.0.0.0-mac/README.md)
to a new [Windows Studio recording](https://github.com/jamesmontemagno/tiny-clips/blob/v3.0.0-windows/windows/README.md).
The app controls and webcam are animated illustrations. The watchmaker, mechanism and
hummingbird are original film artwork, not app effects or footage of a person.

```bash
npm run inside-icon:review
npm run inside-icon:preview
npm run inside-icon:render -- --4k --gpu
npm run inside-icon:share
```

Stop the preview with Ctrl+C. Omit `--gpu` to use software encoding. The [120 BPM grid](src/inside-icon.js)
sets the action cues for the [film](src/inside-icon/film.js) and [original score](scripts/score-inside-icon.mjs).
DM Serif Display Italic ships with its [SIL license](assets/inside-icon/OFL.txt). No online assets are needed.

The grid includes a two-beat pickup at the end of the three-way selector (150 beats total).
Compare `node scripts/render.mjs --inside-icon --still "8.5,9.5,11.4,19.9,23.4,27,29,31,40.5,44.5,55.6,73"`.

- Screen, Window and Region outlines illustrate capture scope; only Region is selected. Sapphire
  is an example saved [screenshot style](https://github.com/jamesmontemagno/tiny-clips/blob/v3.0.0.0-mac/CHANGELOG.md), not a preset. It applies the silk background and frame **before** the
  lens, arrow and callout. More > Pin to Screen leaves the still over the working design window.
- Direct GIF, ordinary Video and Studio are alternative recordings, not conversions. Only the
  Studio recording with webcam enabled has a movable camera layer. The playhead stays at 0.78 s
  as that layer moves off the key. The demo imports a subtitle for review, exports an MP4, then
  previews a separate silent GIF from a one-second Highlight after the caption. Both bird and
  watchmaker loop. These are depicted results, not additional deliverables.

Follow [the export checks](#verify-the-actual-exports) for 4,500 frames and 75 s. Outputs in
`out/inside-icon/`: `tiny-clips-inside-icon-4k.mp4`, `share/tiny-clips-inside-icon.mp4` and
`share/tiny-clips-inside-icon-cover.jpg` (73 s). This cut uses its own share quality setting
in [cut.mjs](scripts/cut.mjs) to stay below GitHub's large-file warning threshold.

## POP OFF: the screenshot editor

**[Watch or download POP OFF](./tiny-clips-pop-off.mp4?raw=true)** (1080p60, 46.9 MB) ·
[Cover](./tiny-clips-pop-off-cover.jpg)

One 45-second film, **not** the Studio-first template. A floor plan for a fictional comics
convention becomes three separate edits: directions to Booth 42, public signing information
and an invitation. The Mac and Windows editor controls are animated illustrations. The city,
ink character and printing press are original artwork, not editor features or a batch export.

```bash
npm run pop-off:review
npm run pop-off:preview
npm run pop-off:render -- --4k --gpu
npm run pop-off:share
```

Stop the preview with Ctrl+C. Omit `--gpu` for software encoding. The [cue grid](src/pop-off.js)
drives the [film](src/pop-off/film.js) and [original score](scripts/score-pop-off.mjs): 30 bars
at 160 BPM, 90 frames per bar. [Map geometry](src/pop-off/map.js) supplies the printed image,
editable gestures, textures for the 3D buildings and final prints. Bangers ships locally with its
[SIL Open Font License](assets/pop-off/OFL.txt) alongside the existing DM Sans and Tiny Clips icon.

The [Mac](https://github.com/jamesmontemagno/tiny-clips/blob/v3.0.0.0-mac/CHANGELOG.md) and
[Windows](https://github.com/jamesmontemagno/tiny-clips/blob/v3.0.0-windows/windows/CHANGELOG.md)
editors pause canvas expansion while a crop is applied. Keep the crop in the first print only.
The crew address is synthetic: review and apply the suggestion before showing the redaction.
The invitation uses that redacted, uncropped image and a pre-saved custom style for new marks.

Check the stamp hits, the canvas edge and the first sheet on the drum with
`node scripts/render.mjs --pop-off --4k --still "8.25,9,31.9,32.75,36.2"`.
Follow [the export checks](#verify-the-actual-exports), expecting **2,700 frames, 45 s**.
Outputs in `out/pop-off/`: `tiny-clips-pop-off-4k.mp4`, `share/tiny-clips-pop-off.mp4` and
`share/tiny-clips-pop-off-cover.jpg` (44 s). No other cut is required to render first.

## DROP: screenshots and Studio recordings

**[Watch or download DROP](./tiny-clips-drop.mp4?raw=true)** (1080p60, 60.6 MB) ·
[Cover](./tiny-clips-drop-cover.jpg)

This separate, evergreen 60-second film follows a fictional synth pad from a Mac region screenshot
into a new Windows Studio recording. The controls and mic waveform are animated illustrations,
not screen captures or a measured audio comparison. The 3D wave is the content being recorded,
not an app effect. The product references are the shipped [Mac](https://github.com/jamesmontemagno/tiny-clips/blob/v3.0.0.0-mac/CHANGELOG.md)
and [Windows](https://github.com/jamesmontemagno/tiny-clips/blob/v3.0.0-windows/windows/CHANGELOG.md) releases.

```bash
npm run drop:review
npm run drop:preview
npm run drop:render -- --4k --gpu
npm run drop:share
```

[DROP's cues](src/drop.js) drive both [the film](src/drop/film.js) and [the original score](scripts/score-drop.mjs):
144 BPM, 36 bars, 25 frames per beat. Stop the preview with Ctrl+C. To check the fly-through,
run `node scripts/render.mjs --drop --4k --still "0.84,1.48,2.4"`. Omit `--gpu` for software AVC.
Follow [the export checks](#verify-the-actual-exports) with the files in `out/drop/`:
`tiny-clips-drop-4k.mp4`, `share/tiny-clips-drop.mp4` and `share/tiny-clips-drop-cover.jpg`.
No app, live input, network assets or raw takes are needed after setup.

## Make a launch film

### Start with a result people can see

Choose the release, platforms, audience and destination. Check the corresponding *Added* and
*Changed* entries, then check the actual menu labels, shortcuts and prerequisites on each OS.
Use shipped features unless the brief explicitly targets a pre-release. Lift was made against
[the 3.0 Mac walkthrough](https://github.com/jamesmontemagno/tiny-clips/blob/12f8215157608bed4c360d7fb1461ec61a003f3c/docs/tinyclips3-macos-testing.md)
and [Windows release notes](https://github.com/jamesmontemagno/tiny-clips/blob/12f8215157608bed4c360d7fb1461ec61a003f3c/windows/CHANGELOG.md),
not older screenshots of the trimmer.

Write one sentence that connects the shots. Lift's was **one recording can become an annotated
frame, a GIF or an editable Studio draft without exporting first**. Pick an object you can
follow through those transformations. The balloon in Tiny Clips' [What's New artwork](https://github.com/jamesmontemagno/tiny-clips/tree/12f8215157608bed4c360d7fb1461ec61a003f3c/shared/WhatsNew.xcassets)
became *Alpine*, a fictional day/night screen. The viewer recognizes the same balloon when it
freezes, magnifies, loops, or becomes a thumbnail in the Demo Kit.

Give color a job. In Lift, the cobalt and violet of the icon frame the action; the warm
balloon stands out in every crop. Switching the whole valley from sunrise to aurora makes
one small click visible even in a muted feed. Reserve the largest type for the result, not
the menu path, and alternate close-ups with wide views that restore context.

### Storyboard the gestures

| Time in Lift | What changes on screen | Source |
| --- | --- | --- |
| 0–7 s | Rotate the app icon into the title. The Mac menu drops in; the Windows tray rises. Both choose Video. | [film.js](src/release-30/film.js), [app.js](src/release-30/app.js) |
| 7–16 s | Mark a moment. Pull back from the same frame into the Mac trimmer; set In and Out on the waveform. | [capture.js](src/release-30/capture.js) |
| 16–26 s | Draw the lens and arrow, pin the shot, sample a real pixel, then fit a GIF of the selection. | [capture.js](src/release-30/capture.js) |
| 26–38 s | Continue in Windows Studio, cycle saved looks, zoom into the night switch, show a click effect and layer in video. | [studio.js](src/release-30/studio.js) |
| 38–45 s | A noisy waveform clears. Edit and apply a caption to the finished cut. | [studio.js](src/release-30/studio.js) |
| 45–54 s | Save a Highlight within a planned step. Fan out the Demo Kit's video, GIF, still, subtitles and public chapter text. | [kit.js](src/release-30/kit.js) |
| 54–60 s | Resolve the files back into the icon. Hold the name, platforms and `tinyclips.app` long enough to read. | [film.js](src/release-30/film.js) |

Show cause and effect: a cursor or keypress, the change it makes, then a brief hold. Use one
readable headline per action. Let the platform chrome differ. For example, Mac **Output speed**
is not Windows **Preview speed**. Label click effects **Studio recordings**; Continue in Studio
cannot recover pointer events from an ordinary MP4. The UI and waveform in Lift are
**animated illustrations**, not app footage or a measured audio comparison.

### Build the picture and score together

1. **Share a clock.** [release-30.js](src/release-30.js) sets 128 BPM and 32 four-beat bars:
   `seconds = beat * 60 / bpm`. One bar is 1.875 s; 128 beats make 60 s. In [film.js](src/release-30/film.js),
   `shots` holds ordered `[startBeat, paint]` pairs. `window.__seek(seconds)` picks the last
   applicable pair. Add a review time for each new gesture, not just the start of each scene.
2. **Draw from time, not playback history.** Preload fonts and images before `__ready`. Use seeded
   variation and eased positions in [draw.js](src/release-30/draw.js). [Alpine](src/release-30/alpine.js)
   caches the scenery, moves the foreground and balloons at different rates, and loops every four
   seconds. Reuse that screen at a fixed timestamp for the still and advancing time for the GIF.
   Seeking backward or rendering chunks in parallel must not change the action.
3. **Keep the subject in place through the cut.** Draw in 1920 × 1080 coordinates and rasterize at
   the delivery resolution. [light.js](src/release-30/light.js) lights the extruded mark, projects
   the 2D layers in perspective and adds brief motion blur. Keep text sharp once the camera settles.
   In [studio.js](src/release-30/studio.js), the style stack and close-up share the switch position,
   scale and take time at beat 70.55. That makes a large change of scale feel like one move.
4. **Score the action.** [score-30.mjs](scripts/score-30.mjs) uses the synth and mixer in
   [audio.mjs](scripts/audio.mjs). Repeat the opening notes at the end, thin out the beat during
   voice cleanup, pan taps toward the pointer and save the biggest accents for transitions.
   Example: retiming the night switch means moving the click and confetti at beat 72.5 (33.98 s),
   the tap at 72.5 and the chime at 72.51 together. Check it with the sound off, too.

For a **new** campaign, give it a new page, config, shot list, score and output name. Use
[release-30.html](src/release-30.html) as a starting point and reuse the drawing helpers.
Register the cut in [cut.mjs](scripts/cut.mjs) and [package.json](package.json); route it in
[serve.mjs](scripts/serve.mjs), [render.mjs](scripts/render.mjs) and [audio.mjs](scripts/audio.mjs).
Update the preview WAV path, review times and packaging step. Changing the bar count alone won't
retime a composed score or the shots. Preserve the existing campaigns and their script names.

[Local assets](assets/release-30/) include the official icon and four [Tiny Clips backgrounds](https://github.com/jamesmontemagno/tiny-clips/tree/12f8215157608bed4c360d7fb1461ec61a003f3c/shared/backgrounds).
[DM Sans](https://github.com/google/fonts/tree/main/ofl/dmsans) ships with its [SIL Open Font License](assets/release-30/OFL.txt).
Keep licenses with the sources. Use synthetic examples or remove private pixels and audio **before**
saving footage to the project, never just behind an overlay.

## Render and check Lift

### Review before mastering

```bash
npm run launch:review
npm run launch:preview
```

Open the printed URL. Space plays or pauses, left/right step a beat, and the scrubber skips ahead
or back. Stop the server with Ctrl+C. Check all 27 poses on the three sheets in
`out/release-30/review/`. Canvas text does not get the template's tile-fit checks. Inspect
letter spacing, safe margins, overlap, cursor targets and contrast, both full-size and small.
Check the frames on either side of a fast transition and play it at speed:

```bash
node scripts/render.mjs --release-30 --still "32.9,33.07,33.2,34.2"
npm run launch:render -- --from 32 --to 35 --out out/release-30/click-test.mp4
```

Always give a partial render its own `--out` to avoid replacing a full render. `npm run launch:render`
regenerates the score and renders 1080p60 directly. Add `-- --draft` for 30 fps, or `-- --no-audio`
for picture only. Use the following path to reproduce the approved **downsampled** share copy.

### Master and package

```bash
npm run launch:render -- --4k --gpu
npm run launch:share
```

If WebCodecs has no in-order hardware AVC encoder, use `npm run launch:render -- --4k`
**instead** for a slower PNG/FFmpeg encode. Both draw at 3840 × 2160; neither upscales the
1080p video. [The GPU encoder](scripts/encode-4k.mjs) checks frame order and uses a 68 Mb/s
target. On the production Windows machine an 80 Mb/s request yielded only about 8 Mb/s;
68 Mb/s yielded about 54 Mb/s. Check actual bitrate and detail in motion, not just the setting.

Files under `out/release-30/`:

- `tiny-clips-3.0-launch-4k.mp4` — 4K60 master. The [archived master and cover](masters/3.0/) use Git LFS.
- `share/tiny-clips-3.0-launch.mp4` — [launch:share](scripts/share.mjs) checks the full master,
  downsamples with Lanczos, encodes H.264 at CRF 18 with fast start, and copies the stereo AAC.
- `share/tiny-clips-3.0-cover.jpg` — 1440 × 810 end card from the master at 58.9 s. For a lossless
  source PNG use `node scripts/render.mjs --release-30 --4k --still 58.9` (`stills/t58.90.png`).

### Verify the actual exports

Run these on the share copy and repeat with the master path:

```bash
ffprobe -v error -show_entries stream=codec_name,width,height,avg_frame_rate,nb_frames,pix_fmt,color_space,bit_rate,start_time,duration,channel_layout,sample_rate:format=size -of compact out/release-30/share/tiny-clips-3.0-launch.mp4
ffmpeg -hide_banner -nostats -xerror -i out/release-30/share/tiny-clips-3.0-launch.mp4 -af ebur128=peak=true:framelog=verbose -f null -
```

- Expect 3,600 frames at 60/1, H.264 YUV420P BT.709, and 48 kHz stereo AAC. Both streams should
  start at 0 and run for 60 seconds. Inspect frame timestamps if a transition stutters.
- Decode the whole movie, play through cuts, seek in both directions and let the last note decay.
  Compare the same poses in the export and preview. Check the end card and the film on mute.
- Measure loudness **after** AAC encoding. Lift measured −13.4 LUFS integrated and −1.5 dBTP;
  the share copy was 45.9 MB. These are references, not guarantees across browsers and encoders.
  Check the destination's size limit and make sure the music survives mono playback.

Keep renders in ignored `out/` until approved. Copy the share MP4 and compact cover beside
this README. For an approved full-resolution archive, copy the master and lossless cover to
the [versioned LFS folder](masters/3.0/). See the [download instructions](../../README.md#full-resolution-30-media).
Never force-add `out/`, raw recordings or `node_modules/`.

## Tiny Clips 2.5 release promo

The separate 15-second cut in `src/release-25.html` covers macOS and Windows. It opens on the
2.5.0 / 2.5.1 release, then gives two bars each to narration without re-recording, Magnify, and
more Shapes before the download card. The UI is illustrated, not recorded. `src/release-25.js`
sets the eight-bar length and the upbeat electronic profile; the 45-second default is unchanged.

```bash
npm run release:review   # contact sheet in out/release-25/review/
npm run release:preview  # local scrubber with electronic music
npm run release:render   # out/release-25/tiny-clips-2.5-promo.mp4 (1080p60, H.264 + AAC)
```

### How the fffuel art moves

fffuel's tools animate in the browser but export stills, so this cut animates them itself:

- **Background shader.** `scripts/shader-frames.mjs` opens fffuel's
  [pppsychedelic](https://fffuel.co/pppsychedelic/) WebGL shader in headless Chromium, drives it with a
  virtual clock (`requestAnimationFrame`, `performance.now` and `Date.now` are stepped by hand) and
  saves 900 JPEG frames to `out/release-25/shader/`. `player.js` shows the frame for the current
  time, and an SVG `feColorMatrix` recolors the shader's RGB bands to neon blue, violet and cyan.
  The first run needs network access; later runs reuse the frames until `SHADER` in that script
  changes. Frames are not committed, because fffuel's license forbids redistributing raw image
  packs.
- **Vector art.** `assets/release-25-{coil,trail,burst}.svg` come from
  [cccoil](https://fffuel.co/cccoil/), [rrrepeat](https://fffuel.co/rrrepeat/) and
  [tttwinkle](https://fffuel.co/tttwinkle/). `scripts/fffuel-export.mjs` regenerates the starburst.
  `src/release-25-art.js` inlines each SVG so CSS can animate the rings, hexagons and rays
  independently.
- **Rule for new classes.** `styles.css` treats any class containing `a-` as an animation. Keep
  that substring out of new class names unless you mean it.

Rendering the committed SVGs needs no network; only the first shader capture does.

## 45-second template

For a quick recap, edit `whatsNew` in [content.js](src/content.js): heading, pill, platforms and
3–6 tiles. Also check [index.html](src/index.html) for the hard-coded 2.0 title, badge and Studio
Preview prompts. Editing the tiles **alone** will leave the old campaign in the first half.
Review checks for wrapping, clipped visuals and header collisions; it cannot verify product claims.

```bash
npm run review     # scene and tile contact sheets -> out/review/
npm run preview    # live preview with a scrubber and the selected soundtrack
npm run draft      # out/tiny-clips-hype-draft.mp4 (30 fps)
npm run render     # out/tiny-clips-hype.mp4 (1080p60)
```

`out/` is ignored by git. Useful extras:

```bash
node scripts/render.mjs --still 5,12.5,43     # PNG stills at those seconds -> out/stills/
node scripts/render.mjs --from 15 --to 21 --out out/sample.mp4
node scripts/render.mjs --no-audio            # picture only, for adding your own music
```

### Template storyboard

The template runs at 128 BPM for 24 bars. The current profile is polished, subtle, lo-fi and ice.

| Bars | Time | Scene |
| --- | --- | --- |
| 0–1 | 0:00 | Tiny Clips 2.0: Hello, Studio |
| 1–4 | 0:01.875 | Animated separate screen/camera layers, bubble to side-by-side layouts, backgrounds and padding |
| 4–7 | 0:07.5 | Actual Windows Studio controls/timeline with a privacy-safe, illustrative animated canvas |
| 7–9 | 0:13.125 | Zoom, cut, speed, MP4 export, editable projects, and enabling Studio Preview |
| 9–12 | 0:16.875 | A rendered Studio video recap and Preview call to action |
| 12–15 | 0:22.5 | Screenshot, video, GIF; microphone and system audio |
| 15–17 | 0:28.125 | Screenshot editor: arrows, steps, redaction, stickers, text, backgrounds |
| 17–21 | 0:31.875 | Six recent cross-platform features from `content.js` |
| 21–24 | 0:39.4 | Tiny Clips · Available on macOS and Windows · tinyclips.app |

The Studio 2.0 copy and opt-in preview setting reflect that campaign, not the status of later releases.

### Recorded Studio media

`assets/studio-demo.mp4` is a silent 7.5-second excerpt (8.0–15.5 seconds) of the supplied
2026-10-15 Studio recording. The original preview area is **removed from the encoded asset**,
not just hidden in CSS, so nested conversation and project text cannot leak into the video.
The real inspector, controls, cursor, and timeline remain. The composition replaces the
removed preview with an animated illustration, not a live project.

`scripts/studio-media.mjs` extracts 225 JPEG frames into ignored `out/studio-frames/` before
review, rendering, or preview. Rendering waits for each selected frame to decode, so seeking
backward, parallel workers, and still exports all produce the correct frame. Source footage
is 30 fps, held for two frames in the 60 fps final; the surrounding animation is native 60 fps.
Missing or short media fails explicitly.

To replace the footage, use an approved 7.5-second, 30 fps clip, remove private content before
putting it in `assets/`, and adjust the illustrative canvas bounds in `src/styles.css` if the
editor's geometry changes. Do not commit the unredacted original.

### Template controls

- [content.js](src/content.js) lists tile visuals and examples. Use a one-line title and a blurb
  of at most two lines. The `breakdown` copy is only used if a breakdown section is present.
- [creative.js](src/creative.js) sets the template's campaign angle, hype level, motion,
  music and palette. It does **not** restyle Lift or the named 2.5 promo. Supported values:

  | Setting | Values |
  | --- | --- |
  | `campaign` | `all-in-one`, `new-release`, `creator`, `developer` |
  | `hypeLevel` | `polished`, `upbeat`, `full-send` |
  | `motionIntensity` | `subtle`, `punchy`, `high-impact` |
  | `musicStyle` | `electronic`, `cinematic`, `funk`, `lofi`, `silent` |
  | `visualTheme` | `neon`, `sunset`, `ice` |

  `campaign` supplies copy only where the layout includes `#campaign-tagline`; it does not
  rewrite the Studio opening. All music is synthesized locally; `silent` removes any
  previously generated soundtrack and renders without muxing audio. `npm run preview` regenerates
  the selected soundtrack first, so it cannot accidentally use one from an earlier profile. The
  timeline stays at 128 BPM, 24 bars, and 45 seconds for every profile.
- `src/index.html` holds the scenes. A scene is a `<section class="scene" data-bar="8" data-bars="1">`;
  elements inside are timed with `data-at` in beats from the start of their scene (`data-at="1.5"`)
  or in seconds (`data-at="0.3s"`).
- `src/styles.css` holds the look and every animation. Entrances are the `a-*` classes (`a-slam`,
  `a-pop`, `a-up`, …); tile visuals are the `.v-*` rules.
- `src/player.js` builds the tiles from `content.js`, puts every CSS animation on one timeline,
  and exposes `window.__seek(seconds)`. Nothing plays on its own, so a frame depends only on its
  timestamp.
- `scripts/audio.mjs` maps instruments to bars. If you change the template length, update the
  scene ranges, config `bars`, validation/review times and score together. For a different tempo,
  the HTML player's `BPM` must match the soundtrack's `bpm`. Don't retime other campaigns.
