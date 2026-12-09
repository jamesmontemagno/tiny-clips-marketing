---
name: hype-video
description: Produce the Tiny Clips hype video for a new release — ask about the campaign angle, energy, motion, music, and visual theme, then update the release scenes, render the 1080p MP4, and draft a social post. Use when asked to hype, promote, announce, or make a video or tweet about new Tiny Clips features or a release.
argument-hint: "[what to hype] (e.g., 'the 1.9 release', 'scrolling capture and OCR', 'latest Windows features')"
user-invocable: true
---

# Hype Video

Re-cut the Tiny Clips hype video around a new set of features and draft the post that ships with it.

The video is code, not footage. This repository holds the reusable release project in
`marketing/hype-video/` and self-contained campaign snapshots such as `marketing/studio-launch/`.
Each project is an HTML/CSS composition rendered frame by frame in headless Edge or Chrome, with a
soundtrack synthesized in Node. For a new release, work in `marketing/hype-video/`; do not
overwrite a campaign snapshot when starting another cut.

## When to use

- A release has shipped, or is about to, and the user wants a video for it.
- The user asks to hype, promote, or announce specific features.
- The user wants a tweet or post about what is new in Tiny Clips.

## Procedure

### 1. Confirm the creative brief

Before editing or rendering, confirm the creative direction. Read the user's request first and
skip any choice they already specified. For every missing choice, use `ask_user` and ask **one
question at a time**, waiting for the answer before asking the next. The defaults below are
recommendations, not consent: ask about a setting even if `src/creative.js` currently has its
default.

Ask in this order:

1. **Campaign angle** — “What should this cut lead with?”
   - `All-in-one (Recommended)` → `all-in-one`: core Tiny Clips capture toolkit.
   - `New release / what's new` → `new-release`: the newest shipped features.
   - `Creator workflow` → `creator`: capture, make, and share.
   - `Developer workflow` → `developer`: record, explain, and ship.
2. **Hype level** — “How energetic should the overall spot feel?”
   - `Upbeat (Recommended)` → `upbeat`: balanced, close to the original.
   - `Polished and restrained` → `polished`: a calmer, more refined soundtrack.
   - `Full-send / maximum excitement` → `full-send`: bigger drums, fills, and musical lift.
3. **Motion intensity** — “How bold should the movement and transitions be?”
   - `Punchy (Recommended)` → `punchy`: crisp, energetic movement.
   - `Subtle` → `subtle`: softer travel, smaller impacts, and gentler flashes.
   - `High-impact` → `high-impact`: faster-feeling movement, larger hits, and stronger flashes.
4. **Music style** — “Which locally synthesized soundtrack direction should it use?”
   - `Electronic (Recommended)` → `electronic`: the original bright, beat-driven arrangement.
   - `Cinematic` → `cinematic`: sustained, orchestral-feeling pads and half-time drums.
   - `Funk` → `funk`: syncopated bass, clipped chords, and a looser groove.
   - `Lo-fi` → `lofi`: softened drums, warm keys, and subtle vinyl texture.
   - `Organic chill` → `organic`: the original 96 BPM plucked-string, rounded-bass score.
   - `Beatless ambient` → `ambient`: slowly swelling harmony and soft stereo reflections, without drums or plucks.
   - `Silent` → `silent`: no soundtrack.
5. **Visual theme** — “Which color palette should lead the look?”
   - `Neon (Recommended)` → `neon`: the original blue-violet palette.
   - `Sunset` → `sunset`: warm orange, coral, and pink.
   - `Ice` → `ice`: cool cyan, blue, and violet.

After the brief is clear, update the matching values in `marketing/hype-video/src/creative.js`.
Keep the existing 16:9, 1920×1080 format and configured duration unless the user asks to change them.

### 2. Choose what to hype

Read the newest released sections of the Tiny Clips app changelogs:

- [macOS `CHANGELOG.md`](https://github.com/jamesmontemagno/tiny-clips/blob/main/CHANGELOG.md)
- [Windows `CHANGELOG.md`](https://github.com/jamesmontemagno/tiny-clips/blob/main/windows/CHANGELOG.md)

If a Tiny Clips app checkout is available locally, use its changelog files; otherwise fetch the
current contents from those links. Use the newest released `Added` and `Changed` sections, not
`Unreleased`, unless the user asks to tease unreleased work.

Use the user's feature scope. The current 2.4 cut has two feature chapters, not a tile grid.
For an open brief, choose a small number of visually demonstrable additions.

- Take them from the **Added** and **Changed** sections. Bug fixes are not hype.
- Prefer features that shipped on both platforms. When every chapter is cross-platform, set
  `platforms` to `macOS + Windows`. If one platform only, say so in `platforms`, or name the
  platform in that chapter's copy.
- Leave out anything under **Unreleased** unless the user asks to tease it.
- Lead with the most visual feature.

If the user named the features, use those and skip the selection. If it is unclear which platform
or release they mean, ask.

### 3. Edit `src/content.js`

Update release/platform/URL copy and the `scenes` array:

| Field | Rule |
| --- | --- |
| `id` | Match `data-scene` in `src/index.html`. |
| `bar`, `bars` | Positive-duration scenes cover the shared grid without gaps/overlaps. |
| `title` | Short benefit-led chapter line; fit beside the subtitle. |
| `subtitle` | Concise context; actual controls retain product terminology. |

Match scene timing in HTML and content. The old tile implementation is preserved in
`marketing/studio-launch`, not consumed by the current player. New demonstrations belong in
the current player and scene markup; do not insert hidden dummy tiles to satisfy old checks.

Copy rules:

- Only claim what the changelog says. Performance numbers need changelog or measured evidence.
- Shortcuts must match the current defaults in `README.md` and `windows/README.md`.
- Plain words, no exclamation marks; the motion carries the energy.

### 4. Check it

```bash
cd marketing/hype-video
npm install        # first time only
npm run audio
npm run check
npm run review
```

`review` writes contact sheets to `out/review/sheet-*.png`, including intermediate action states.
Inspect every chapter. The command rejects timeline/content mismatches, clipped inspector
panels, unsafe bounds, and heading/subtitle collisions. `check` verifies actual feature state
changes, scene boundaries, pixel-deterministic seeking, and reproducible original audio.

`npm run preview` regenerates the selected soundtrack, then prints the local composition URL
with a scrubber for checking motion and timing. For `silent`, it removes any old WAV and previews
without audio.

### 5. Render

```bash
npm run render     # out/tiny-clips-hype.mp4, about three minutes
```

Confirm the configured duration (60 s for this cut), 1920×1080, 60 fps, H.264 video; expect AAC audio for music-enabled
profiles and no audio stream for `silent`.

```bash
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration -of default=nw=1 out/tiny-clips-hype.mp4
```

Tell the user the full path of the MP4. `out/` is not tracked by git, so the file stays local
until they upload it.

### 6. Draft the post

Write the post in the reply; do not publish it anywhere.

- At most 280 characters, counting a link as 23. Leave the video to attach itself.
- First line says what Tiny Clips is or what just shipped. Then two to four of the hyped
  features, each a few words, in the same order as the video. End with `tinyclips.app`.
- Mention that it runs on macOS and Windows, and that it is free and open source if there is room.
- One or two emoji at most, and no more than two hashtags.
- Offer one alternative with a different angle (for example, feature list versus one-line pitch).

### 7. Source control

Only commit when asked. Commit source changes only, including the creative brief when approved.
Never commit `marketing/hype-video/out/` or `node_modules/`; both are ignored. Do not push or open
a pull request unless asked.

## Changing the composition

- **Core feature scenes, intro, outro**: `marketing/hype-video/src/index.html`. Each scene is a
  `<section class="scene" data-bar="…" data-bars="…">` on the grid in `creative.timeline`
  (currently 96 BPM, 24 bars, 2.5 seconds per bar). Keep scene boundaries on the edit grid.
- **Animated mockups**: `src/player.js` owns time-indexed DOM/SVG geometry. Verify actual app
  anatomy and control names. Use synthetic content and identify illustrative product animation.
  Every frame must work when sought directly or backward; no real-time recording is required.
- **Music**: `scripts/audio.mjs`; style and hype profiles are selected in `src/creative.js`.
  `silent` removes a stale generated WAV and the renderer will not mux one. If the tempo or length
  changes, update `creative.timeline`. The current `scripts/ambient-audio.mjs` score follows
  the configured duration without an audible beat. The original organic composition is in
  `scripts/organic-audio.mjs` and deliberately rejects a grid other than 96 BPM / 18 bars;
  recompose it when changing duration. It does not reuse legacy arrangements or effects.
- **Other cuts**: `npm run draft` for a fast 30 fps pass, `node scripts/render.mjs --no-audio` for
  picture only, `--from` and `--to` (seconds) for a section.

`marketing/hype-video/README.md` has the storyboard and the full command list.
`marketing/studio-launch/README.md` documents the preserved Studio 2.0 campaign snapshot.

## Requirements

Node 22.12 or later, `ffmpeg` on the `PATH`, and Microsoft Edge or Google Chrome. Set `BROWSER_PATH`
to use a different Chromium-based browser.
