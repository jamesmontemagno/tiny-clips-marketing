---
name: hype-video
description: Produce the Tiny Clips hype video for a new release — ask about the campaign angle, energy, motion, music, and visual theme, then update the "What's new" tiles, render the 45-second 1080p MP4, and draft a social post. Use when asked to hype, promote, announce, or make a video or tweet about new Tiny Clips features or a release.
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
   - `Silent` → `silent`: no soundtrack.
5. **Visual theme** — “Which color palette should lead the look?”
   - `Neon (Recommended)` → `neon`: the original blue-violet palette.
   - `Sunset` → `sunset`: warm orange, coral, and pink.
   - `Ice` → `ice`: cool cyan, blue, and violet.

After the brief is clear, update the matching values in `marketing/hype-video/src/creative.js`.
Keep the existing 16:9, 1920×1080, 45-second format unless the user asks to change it.

### 2. Choose what to hype

Read the newest released sections of the Tiny Clips app changelogs:

- [macOS `CHANGELOG.md`](https://github.com/jamesmontemagno/tiny-clips/blob/main/CHANGELOG.md)
- [Windows `CHANGELOG.md`](https://github.com/jamesmontemagno/tiny-clips/blob/main/windows/CHANGELOG.md)

If a Tiny Clips app checkout is available locally, use its changelog files; otherwise fetch the
current contents from those links. Use the newest released `Added` and `Changed` sections, not
`Unreleased`, unless the user asks to tease unreleased work.

Pick 3 to 6 features. Six fills the grid best.

- Take them from the **Added** and **Changed** sections. Bug fixes are not hype.
- Prefer features that shipped on both platforms. When every tile is cross-platform, set
  `platforms` to `macOS + Windows`. If one platform only, say so in `platforms`, or name the
  platform in that tile's blurb.
- Leave out anything under **Unreleased** unless the user asks to tease it.
- Lead with the most visual feature; the first tile is on screen longest.

If the user named the features, use those and skip the selection. If it is unclear which platform
or release they mean, ask.

### 3. Edit `src/content.js`

Replace the tiles. The file's header comment lists every field; the short version:

| Field | Rule |
| --- | --- |
| `title` | Must fit one line, about 22 characters. Name the feature the way the app does. |
| `blurb` | One sentence, two lines at most, about 44 characters. Say what the user gets. |
| `accent` | `blue`, `violet`, `pink`, `orange`, `green`, `cyan`, or `red`. Vary them across tiles. |
| `visual` | One of the types below. |

| Visual | Use it for | Example |
| --- | --- | --- |
| `compare` | Something got smaller, faster, or shorter | `{ type: 'compare', from: 'PNG', to: 'WebP', ratio: 0.42 }` |
| `toggle` | A new option or mode next to the old one | `{ type: 'toggle', from: 'H.264', to: 'H.265', caption: 'HEVC' }` |
| `emoji` | Stickers, reactions, anything playful | `{ type: 'emoji', emoji: ['😎', '🎉', '👀'] }` |
| `slider` | An adjustable amount | `{ type: 'slider', from: 100, to: 50, unit: '%', size: [1920, 1080] }` |
| `keys` | A new keyboard shortcut (up to 5 keys) | `{ type: 'keys', keys: ['⌃', '⌥', '⌘', '1'] }` |
| `stat` | One number or word that sells it | `{ type: 'stat', value: '60 fps', caption: 'GPU pipeline' }` |
| `list` | Menus, recents, history | `{ type: 'list' }` |
| `panel` | Library, inspector, details views | `{ type: 'panel', tags: ['demo', 'bug', 'ui'] }` |

Also update `whatsNew.heading` and `whatsNew.pill` if the video is for a named release (for
example pill `New in 1.9`), and `breakdown.title`, the big line that introduces the section.

Copy rules:

- Only claim what the changelog says. Use a number (`ratio`, a `stat` value, a percentage) only
  when the changelog or a measurement backs it; `compare` bars are read as a real size difference.
- Shortcuts must match the current defaults in `README.md` and `windows/README.md`.
- Plain words, no exclamation marks; the motion carries the energy.

### 4. Check it

```bash
cd marketing/hype-video
npm install        # first time only
npm run review
```

`review` writes contact sheets to `out/review/sheet-*.png`: one frame per scene and one as each
tile lands. Open them and look at every tile. The command fails with a list of problems when a
title wraps, a blurb runs past two lines, a visual is clipped by its tile, the heading collides
with the platform label, or a visual type or accent is unknown. Fix `content.js` and run it again
until it passes and the sheets look right.

`npm run preview` regenerates the selected soundtrack, then opens the composition in a browser
with a scrubber for checking motion and timing. For `silent`, it removes any old WAV and previews
without audio.

### 5. Render

```bash
npm run render     # out/tiny-clips-hype.mp4, about three minutes
```

Confirm the result: 45.0 s, 1920×1080, 60 fps, H.264 video; expect AAC audio for music-enabled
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

### 7. Commit

Commit source changes only, normally `marketing/hype-video/src/content.js`. Include
`marketing/hype-video/src/creative.js` only when the user asked to change the reusable defaults.
Never commit `marketing/hype-video/out/` or `node_modules/`; both are ignored. Do not push or open
a pull request unless asked.

## Changing more than the tiles

- **Core feature scenes, intro, outro**: `marketing/hype-video/src/index.html`. Each scene is a
  `<section class="scene" data-bar="…" data-bars="…">` on a 128 BPM grid (one bar is 1.875 s).
  Keep scene boundaries on bars so the cuts stay on the beat.
- **A new tile visual**: add a builder to `VISUALS` in `src/player.js`, its styles next to the
  other `.v-*` rules in `src/styles.css`, and a line in the `content.js` header and in the table
  above.
- **App screenshots**: the video reads `docs/windows-art/editor.png`, `docs/windows-art/tray.png`,
  `docs/windows-art/video-editor.png`, and `docs/tinyclips.png`. Replace those files to refresh
  them. Do not use screenshots that show personal data.
- **Music**: `scripts/audio.mjs`; style and hype profiles are selected in `src/creative.js`.
  `silent` removes a stale generated WAV and the renderer will not mux one. If the tempo or length
  changes, change `BPM` and `BARS` in both `audio.mjs` and `player.js`.
- **Other cuts**: `npm run draft` for a fast 30 fps pass, `node scripts/render.mjs --no-audio` for
  picture only, `--from` and `--to` (seconds) for a section.

## Animated fffuel visuals

Use this when the user wants the video "flashy", "way more animated", or built from fffuel art
(the user-level `fffuel` skill only covers finding and exporting stills). fffuel's live previews
move, but every export is a single image, so motion has to be added here. The 15-second Tiny Clips
2.5 cut (`src/release-25.*`, `npm run release:review|preview|render`) is the working example.

1. **Moving background.** Pick a WebGL shader tool (for example `pppsychedelic`, which gives hard
   red, green, blue, magenta and yellow bands on black). `scripts/shader-frames.mjs` steps it on a
   virtual clock in headless Edge and saves JPEG frames to `out/<cut>/shader/`; `player.js` plays
   them through `<img data-frame-pattern data-fps data-frame-count>`. Recolor with an SVG
   `feColorMatrix` to match the theme (neon: R→violet, G→cyan, B→blue). Change `SHADER` (slug,
   speed, seconds) to vary the look. Captures need network once; frames stay in ignored `out/`
   because the fffuel license forbids redistributing raw image packs.
2. **Animated vector art.** Export SVGs (`scripts/fffuel-export.mjs` shows how, with puppeteer
   driving the tool page; `cccoil`, `rrrepeat`, `tttwinkle` and `bbburst` work well). Inline them
   with `src/release-25-art.js` (`data-art`, `data-parts`) rather than using `<img>`: that lets CSS
   animate each ring, ray or confetti piece with its own `--i`, `--n` and `--r` variables.
3. **Choreograph.** Combine a per-scene camera push, wipe cuts on the bar line, kinetic type
   (`data-split`), counters (`data-count`) and a beat-synced halo. Every motion must be a CSS
   animation: the renderer seeks `document.getAnimations()`, so SMIL and JS timers do not work.
4. **Check.** Run the review, then render `--still t1,t2,…` mid-motion. Keep full-screen flashes
   short and soft, check text contrast over the shader, and confirm the file is 1080p60 with the
   expected duration.

Name pitfalls: `styles.css` matches `[class*="a-"]`, so do not put `a-` inside new class names;
and do not name a `data-` attribute `data-count` on elements the counter code does not own.

`marketing/hype-video/README.md` has the storyboard and the full command list.
`marketing/studio-launch/README.md` documents the preserved Studio 2.0 campaign snapshot.

## Requirements

Node 22.12 or later, `ffmpeg` on the `PATH`, and Microsoft Edge or Google Chrome. Set `BROWSER_PATH`
to use a different Chromium-based browser.
