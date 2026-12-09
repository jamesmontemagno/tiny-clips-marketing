# Tiny Clips 2.4 feature film

A 60-second, 1920 x 1080, 60 fps launch film focused on **screenshot annotation** and
**Studio planning + multi-clip editing**. The restrained sunset composition is entirely
animated HTML/CSS/SVG, with an original locally synthesized ambient score and no
voiceover, stock music, application recordings, or external runtime assets.

The preserved 2.0 campaign lives in `..\studio-launch`; this is the reusable release project.

## Run and render

Requires Node 22.12+, FFmpeg/FFprobe on PATH, and Microsoft Edge or Google Chrome.
Set `BROWSER_PATH` to an alternative Chromium executable. From this directory:

```powershell
npm install
npm run audio       # out\hype-beat.wav: the original "Afterlight" soundtrack
npm run check       # feature states, layout, audio, deterministic backward/out-of-order seeking
npm run review      # out\review\sheet-*.png: scenes AND intermediate action states
npm run preview     # generates audio, then starts the local scrubber/player
npm run draft       # out\tiny-clips-hype-draft.mp4: 30 fps
npm run render      # out\tiny-clips-hype.mp4: 60 fps
```

In the preview, Space toggles playback, Left/Right step one beat, and the scrubber seeks
without requiring prior playback. Missing soundtrack assets and playback failures are shown.

```powershell
node scripts\render.mjs --still 6,9.1,18.3,28.6,32.4,39.3,47.8,53.8
node scripts\render.mjs --from 30 --to 42.5
node scripts\render.mjs --no-audio
node scripts\render.mjs --workers 3
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration -of default=nw=1 out\tiny-clips-hype.mp4
```

Expect 60 seconds, H.264, 1920 x 1080, 60/1 fps, and AAC audio. A music-enabled render fails
if the WAV is missing; `--no-audio` is the explicit picture-only option. Review/still exports
do not require audio. Generated output and dependencies stay ignored by Git.

## Storyboard

`src\creative.js` owns the **24-bar** edit grid: 2.5 seconds per bar, exactly one minute.
The score follows the chapter changes without marking beats.

| Time | Picture | Message |
| --- | --- | --- |
| 0-7.5 s | Release title and both named features, side by side | Point out a detail. Plan a whole video. |
| 7.5-12.5 s | Chapter 01: a curved arrow draws toward a target | Screenshot annotation |
| 12.5-20 s | Draw an arrow, select Tapered, bend with the middle handle | Make your point. |
| 20-30 s | Restyle the arrow, place/resize a pointer, finish with background/padding/frame | Every detail, yours. |
| 30-35 s | Chapter 02: three scenes assemble into a timeline | Studio mode |
| 35-42.5 s | Basic video template, Plan segments, script and capture/layout choices | Plan the whole story. |
| 42.5-50 s | Record Intro, import demo clips, choose an alternate take | One scene at a time. |
| 50-55 s | Reorder clips, select Cross-Dissolve, preview the blend, prepare export | Many clips. One story. |
| 55-60 s | Release, the two feature pillars, URL and platforms | Small app. Bigger possibilities. |

This is an approved **planned 2.4** campaign, not a claim that the features have already
shipped. Evidence was checked in both app Unreleased changelogs at
`jamesmontemagno/tiny-clips` commit `370f96922cf2ea212a7b61dc073bb7aa90d245db`.
Confirm release readiness before publishing.

Mockups simplify the actual editor anatomy and use synthetic "Fieldnotes" content. They are
labeled illustrative; no personal captures are used. An empty plan has no playable preview
or export. The first take enables the video workflow. Other takes remain after selection.
The film does not promise automatic recording, automatic planning, or unverified performance.

## Source map

- `src\content.js`: release/platform/URL copy and the nine scene definitions. Each scene
  has `id`, `bar`, `bars`, `title`, and `subtitle`. This film has no tile grid.
- `src\creative.js`: campaign, energy, motion, music, palette, and shared timing.
  Selected: `new-release`, `polished`, `subtle`, `ambient`, `sunset`.
- `src\index.html`: scene structure, logo, and shared SVG icon definitions.
- `src\styles.css`: 1920 x 1080 stage, editor mockups, typography, and preview controls.
- `src\player.js`: time-indexed UI states, curved/tapered arrow geometry, fixed-tip pointer
  resizing, plan/take/timeline animation, layout validation, review times, and preview.
  `window.__seek(seconds)` deterministically sets a frame; `__ready`, `__duration`,
  `__problems`, and `__reviewTimes` form the renderer contract.
- `scripts\ambient-audio.mjs`: "Afterlight", an original chill-ambient score. Airy
  stereo pads, sparkling crystal-glass melodic droplets, warm sub-bass, and a whisper-soft
  demo pulse, mastered quietly (~ -24 LUFS) with a clean fade under the end card.
- `scripts\audio.mjs`: soundtrack selection; older electronic/cinematic/funk/lo-fi profiles
  remain available, plus `silent` to remove the WAV. The previous organic arrangement,
  "Small Hours", remains in `scripts\organic-audio.mjs` for its original 45-second cut.
- `scripts\browser.mjs`: common Chromium launch configuration for rendering and checks.
- `scripts\render.mjs`: stills, contact sheets, draft and final encodes. No old footage is
  extracted for this animated cut.
- `scripts\check.mjs`: focused behavioral/pixel-determinism and reproducible-audio checks.
- `assets\fonts`: locally hosted Manrope, licensed under the included SIL Open Font License.

Changing scene timing requires matching `bar` / `bars` in content and HTML. The player validates
contiguous coverage and the final bar. The ambient score scales to the configured film length.
The older organic score requires its original 96 BPM / 18-bar grid.

The older `assets\studio-demo.mp4` and `scripts\studio-media.mjs` are retained for footage-based
cuts but are not loaded, decoded, or required by this film.
