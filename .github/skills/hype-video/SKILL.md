---
name: hype-video
description: Make or update a Tiny Clips launch film, store preview or screenshot set, short promo, feature recap, or release post. Use for macOS or Windows campaigns like Lift. Verify product claims, choose illustrations or native footage for the destination, score the workflow, and check the deliverables.
argument-hint: "[release, platforms, format] e.g. 'a launch like Lift for both platforms' or 'a 15-second Windows promo'"
user-invocable: true
---

# Hype Video

Work in `marketing/hype-video/` in the standalone **tiny-clips-marketing** repository.
Start with the [production guide](../../../marketing/hype-video/README.md) and the
[approved 3.0 film](../../../marketing/hype-video/tiny-clips-3.0-launch.mp4?raw=true).
Keep the app checkout read-only and the [Studio 2.0 snapshot](../../../marketing/studio-launch/README.md) intact.

## Procedure

### 1. Choose the format before touching source

| Request | Starting point | Scripts from `marketing/hype-video/` |
| --- | --- | --- |
| A major launch, a cinematic spot, “like Lift” | 60 s, original story in Canvas/WebGL 2, custom score. Create a new versioned cut, not a new set of tiles. | `launch:*` rebuilds **3.0**. |
| A Mac App Store preview or Microsoft Store trailer / screenshots | Native footage of the respective app, separate 25 s cuts. **Do not** recut the illustrated launch film. | Follow the [store workflow](../../../marketing/hype-video/store/README.md) using `store:*`. |
| A short announcement | 15 s, three actions and a download card. Use 2.5 as an HTML/CSS reference. | `release:*` rebuilds **2.5**. |
| A quick feature recap | 45 s, Studio-first template with 3–6 What's New tiles. | Unprefixed `review`, `preview`, `render`. |
| An approved video or a post only | Link the approved file, or verify claims and draft the post. | No render or source edits. |

Confirm version, platform(s), shipped vs. pre-release, audience, runtime and destination. Use
`ask_user` for missing decisions, one at a time; don't re-ask choices the brief already makes.
For a new story, settle on the main action, visual subject, energy and sound. For the 45-second
template, confirm the campaign, hype, motion, music and palette as described below. Don't apply
template switches to a custom film.

**For store listings**, use the store workflow instead of the illustrated-film instructions
below. Confirm the release, OS, current media requirements and permission to use a hosted
runner. Stage only synthetic content. A pre-release capture isn't proof of the released Store
package. Review on mute and verify each encoding. Follow the archive policy in step 7.
Never publish to the stores as part of making the assets.

### 2. Verify what the audience will see

Check the requested release in the [macOS changelog](https://github.com/jamesmontemagno/tiny-clips/blob/main/CHANGELOG.md)
and [Windows changelog](https://github.com/jamesmontemagno/tiny-clips/blob/main/windows/CHANGELOG.md).
Use the release tag or branch, not whatever happens to be checked out. Use *Added* and *Changed*,
not *Unreleased*, unless the user requests that upcoming release. Verify even user-named features.

- Match the actual app labels, defaults and shortcuts. Mark platform, recording type, opt-in,
  OS and paid-tier limitations when relevant. Never promote an unshipped feature as available.
- For a cross-platform story, show both native entry points, not one window with two OS badges. Check a current
  walkthrough or the SwiftUI and WinUI controls. When footage is stale, use deliberate motion
  illustrations and describe them as illustrations, not screen captures.
- Use the product's own icon, colors and authorized art. Never record personal screen content
  for a mock demo. Remove private pixels and sound from approved source footage before adding
  it to the repository; a CSS cover or a crop in the final movie isn't redaction.

### 3. Build a custom launch like Lift

Follow the [shot map and implementation recipe](../../../marketing/hype-video/README.md#make-a-launch-film).
Choose **one visible result** and show the gestures that produce it. In Lift the What's New
balloon becomes the marked frame, magnified screenshot, looping GIF, styled Studio preview
and exported files. Reuse the idea of a continuous subject, not necessarily the balloon.

1. Sketch the opening hook, native entry points, action/result pairs and a held `tinyclips.app`
   end card. Write a short headline for each change. Tell the story with the audio muted.
2. Start a named cut alongside 3.0. Wire its HTML, config, output directory, preview score
   and npm scripts without changing the old routes. Reuse the timestamp-driven compositor;
   don't attach camera movement or effects to wall-clock timers.
3. Use a common beat grid. At 128 BPM, 32 four-beat bars run for 60 s. Match the focal point,
   scale and source time across cuts; animate detail into view instead of shrinking entire
   windows. Keep letters legible and let controls settle before the next gesture.
4. Score the **actions**, not just the changes of scene. For example, the switch at beat 72.5
   starts the night transition, confetti and a panned tap. Move the picture and sound cues
   together. Reserve a quieter passage and bring back the opening motif on the end card.

For a short CSS cut, see [animated fffuel visuals](#animated-fffuel-visuals). Skip the template
section unless you are updating that format.

### 4. For the 45-second template only

Confirm the [profile controls](../../../marketing/hype-video/README.md#template-controls)
in order: campaign angle, hype level, motion intensity, music style, visual theme. For a
lively recap suggest `all-in-one`, `upbeat`, `punchy`, `electronic`, `neon`. These are
suggestions, not permission to change the defaults in `src/creative.js`.

In `src/content.js`, pick 3–6 tiles; six fills the grid. Lead with the most visual change.
Set `whatsNew.platforms` to `macOS + Windows` for shared features or name the platform in the
blurb when only one supports it.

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

Update `whatsNew.heading`, `whatsNew.pill` and the title, badge and **Studio Preview** prompts
in `src/index.html`. The current template has no breakdown scene: changing `breakdown.title`
won't replace the old 2.0 messaging.

Copy rules:

- Only claim what the changelog says. Use a number (`ratio`, a `stat` value, a percentage) only
  when the changelog or a measurement backs it; `compare` bars are read as a real size difference.
- Check shortcuts in the **app** repository's Mac and Windows READMEs at the target release.
- Plain words, no exclamation marks; the motion carries the energy.

### 5. Review and render the selected cut

Use Node 22.12+, Chrome or Edge and FFmpeg/ffprobe. Run `npm ci` in `marketing/hype-video/`
on first setup. For Lift, use this sequence; for a new cut substitute its **own** commands:

```bash
npm run launch:review
npm run launch:preview
```

Open the printed URL, scrub backward and forward, then stop the server. Open the sheets in
`out/release-30/review/`. Test the fastest move with `--still` or a short `--from` / `--to`
render with its own `--out`. The HTML template catches tile layout errors; the Canvas film
requires visual checks at full size and thumbnail size. Fix and repeat before mastering.

```bash
npm run launch:render -- --4k --gpu
npm run launch:share
```

Use `--4k` without `--gpu` for PNG/FFmpeg encoding if hardware AVC is unavailable. Both paths
require WebGL 2. `launch:share` makes a 1080p60 copy and cover from the full 4K master. For
1080p60 only, `npm run launch:render` works without a master; skip `launch:share`.

Follow the [export checks](../../../marketing/hype-video/README.md#verify-the-actual-exports):
probe both streams, decode the whole file, compare poses around cuts, and test seeking and
playback. Verify frame count and timing (3,600 frames for Lift), actual bitrate, post-encode
loudness/peak, size limit and final URL. Expect stereo AAC unless the cut is intentionally silent.
Give the user links to the film, share copy and cover, noting which screens were illustrated.

### 6. Draft the post

If the brief includes social copy, draft it in the reply; do not publish it anywhere.

- At most 280 characters, counting a link as 23. Leave the video to attach itself.
- First line says what Tiny Clips is or what just shipped. Then two to four of the hyped
  features, each a few words, in the same order as the video. End with `tinyclips.app`.
- Name the platforms in scope. Only make availability, pricing or licensing claims that match the release and distribution channel.
- One or two emoji at most, and no more than two hashtags.
- Offer one alternative with a different angle (for example, feature list versus one-line pitch).

### 7. Archive only approved deliverables

Keep renders in ignored `out/` until approved. Copy the share film, cover and compact store
previews beside their sources. For a full-size archive, confirm Git LFS storage and bandwidth
use first. Scope LFS to MP4s and PNGs in the versioned folder as in the
[3.0 archive](../../../README.md#full-resolution-30-media). Check each staged pointer's SHA-256
and size against the original. Link the finished files and preserve any pre-release caveats.
Never stage `out/`, duplicate ZIPs, raw takes, WAVs, shader caches, scratch frames or
`node_modules/`. Do not commit, push, open a PR or publish media unless requested.

## Learnings

- The local server has no byte-range support. For a custom film, load the WAV into a blob and
  seek from the audio clock; test a backward seek. A visible scrubber alone isn't evidence it works.
- A larger bitrate *setting* can make a worse master. Some Windows encoders overflow when
  bitrate × frame rate exceeds 2^32. Probe the result and compare a busy transition to a
  software-encoded reference before rendering a whole film.
- Canvas text spacing is not interchangeable with CSS. On a small screen, check neighboring
  characters, the cursor over its label and the headline against the brightest frame. Don't
  mistake a settled contact sheet for a check of the transition.

## Animated fffuel visuals

This is an **alternative** for a CSS promo, not a prerequisite for Lift. The
[2.5 cut](../../../marketing/hype-video/README.md#tiny-clips-25-release-promo) is the working
example. Use `npm run release:review`, `npm run release:preview` and `npm run release:render`.

1. **Moving background.** Pick a WebGL shader tool (for example `pppsychedelic`, which gives hard
   red, green, blue, magenta and yellow bands on black). `scripts/shader-frames.mjs` steps it on a
   virtual clock in headless Chromium and saves JPEGs to `out/release-25/shader/`; `player.js` plays
   them through `<img data-frame-pattern data-fps data-frame-count>`. Recolor with an SVG
   `feColorMatrix` to match the theme (neon: R→violet, G→cyan, B→blue). Change `SHADER` (slug,
   speed, seconds) to vary the look. Captures need network once; frames stay in ignored `out/`
   because the fffuel license forbids redistributing raw image packs.
2. **Animated vector art.** Export SVGs (`scripts/fffuel-export.mjs` shows how, with puppeteer
   driving the tool page; `cccoil`, `rrrepeat` and `tttwinkle` work well). Inline them
   with `src/release-25-art.js` (`data-art`, `data-parts`) rather than using `<img>`: that lets CSS
   animate each ring, hexagon or ray using its index (`--i`) and the part count (`--n`).
3. **Choreograph.** The HTML player seeks `document.getAnimations()` on a 128 BPM grid. Use
   CSS animations for the camera, wipes and kinetic type (`data-split`), not SMIL or timers.
   To add a template tile, extend `VISUALS` in `src/player.js`, the `.v-*` rules and the
   `content.js` examples.
4. **Check.** Run the review, then try `node scripts/render.mjs --release-25 --still "2,6,10"`. Keep full-screen flashes
   short and soft, check text contrast over the shader, and confirm the file is 1080p60 with the
   expected duration.

Name pitfalls: `styles.css` matches `[class*="a-"]`, so do not put `a-` inside new class names;
and do not name a `data-` attribute `data-count` on elements the counter code does not own.

Keep the shader cache isolated from other cuts. The 3.0 compositor needs no fffuel downloads.
