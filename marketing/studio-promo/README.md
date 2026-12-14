# Tiny Clips Studio: Make this promo

James looks up at **Make this promo.** Pull back and he's already in the Studio preview. A plan becomes a timeline; the export plays the opening shot again.

![Frames from the promo: Studio is now available, the live Studio preview, Blobby in flight and an arrow following the download link through a zoom](storyboard.webp)

There are two edits. **Studio** produced the 30-second, 1080p30 demo inside the film, with real takes, cuts, speed changes, zooms and annotations. **This project** builds the 52.5-second (28-bar, 128 BPM), 1080p60 launch trailer around it. The launch titles, worked-example bridge, magnifier, transitions, command labels, electronic soundtrack, sound effects and post draft are editorial graphics or sound, not Studio controls. Neither the app nor this renderer publishes a post.

## Make the next one

From this folder, with Node 22.12+, FFmpeg (including `libx264` and `ffprobe`) on PATH and a recent Chrome or Edge:

```sh
npm ci --ignore-scripts
npm run starter -- "Show the fix."
```

Open the printed `out/starter-*` folder. It contains:

- `hook.mp4` and `end.mp4`: silent 1080p30 clips, four and five seconds respectively.
- `poster.png`: 1920 × 1080 artwork with the same headline.
- `promo.tinyclips-plan.json`: four editable segments, including a new demo slot, scripts and window capture intents.
- `Brief.json`: the matching brief to show in a clean editor window.

Use 1–4 short words. The last word is highlighted; copy that won't fit fails rather than clipping. Omit the headline to recreate the original title clips and plan. Neither command needs the filmed UI, a Tiny Clips installation or Agent Control. The starter **doesn't** relabel the original film: its captured editor, scripts and replay contain the original words.

To shoot, edit the generated brief and plan, import the plan as a **template** in Studio, and start a project from it. Import the hook into segment 1 and the end card into segment 4. Record your own middle shots and choose the active takes. For agent-assisted production, use the [Studio Promo skill](../../.github/skills/studio-promo/SKILL.md). For an animated release roundup instead, use [Hype Video](../hype-video/).

## Rebuild the reference cut

```sh
npm test                               # Starter, footage and custom-music checks
npm run review                         # Two time-labeled contact sheets
npm run still -- "3.85,7.6,21.7,38.05" # Full-size PNGs; times are trailer seconds
npm run draft                          # 52.5 seconds, 30 fps + poster (music + Foley)
npm run render                         # 52.5 seconds, 60 fps + poster (music + Foley)
npm run render -- --foley-only         # Action-synced Foley without music
npm run render -- --silent             # Picture only
npm run render -- --music path/to.mp3  # Mix your own track sidechain-ducked under Foley
```

Each run prints a fresh, Git-ignored output directory. The movie is `studio-promo.mp4` (H.264, Rec.709, fast start). The renderer checks source geometry, frame counts and streams, fully decodes the result, and removes its temporary frames. It never edits the Library or needs a live Copilot session. After `npm ci`, assets and fonts load locally; no web server or Python is required. Set `BROWSER_PATH` to a Chromium executable or headless shell if browser discovery or launch fails.

## How we made it

| Trailer | Shot | How to get it |
| --- | --- | --- |
| 0–5 s | Glance → Studio preview | Isolate 16 consecutive presenter frames. Animate the words into the eye line, then match the last frame to a real playback of the hook in Studio under a **NOW AVAILABLE** badge. |
| 5–12.5 s | Launch & worked-example bridge | Announce **Studio is now available.** with core use cases (*Product demos · Walkthroughs · Feature launches*), then frame the middle sequence with **Record any app. Polish with an agent.** and a four-step workflow bar (*Plan · Record · Edit · Export*). |
| 12.5–18.8 s | Brief → plan → script | Customize **Feature announcement** while filming the plan pane. Hold the five fully painted states (template + four title updates), not the blank rows between updates. |
| 18.8–28.5 s | VS Code, Blobby and Copilot | Record one window framed as **EXAMPLE · VS Code**. James flicks the pet; the agent types and sends an approved read-only WCAG contrast request. Cut the wait and show Copilot analyzing, not a claim that the theme passes. |
| 28.5–38.5 s | Two takes → cut → 3.8× zoom | Keep the uncut take. Edit its standalone draft and import the linked export back into that segment. Show the native yellow arrow and outline moving with the link. |
| 38.5–47.5 s | Timeline → MP4 → post draft | Pull back into the recorded timeline. Match the actual export to the opening frame, then place it beside separately drafted copy under **BUILT IN TINY CLIPS STUDIO · Ready to publish.** |
| 47.5–52.5 s | Download card | Hold **Get it now / tinyclips.app / on Mac & Windows** through the last frame. Only Windows UI was filmed. |

### The native edit

- [Brief](Brief.json) and [plan template](make-this-promo.tinyclips-plan.json) are the original shot list, not recordings. The hook, Copilot demo, URL edit and end card play for about 3.91, 14.59, 6.5 and 5 seconds. The standalone Copilot recording used five zooms, four cuts, a rectangle and a callout. The shot order came from the plan, not the order of recording.
- [Zoom and annotate](zoom-and-annotate.json) is the **patch** used for the URL shot, not a full command. The original VS Code window was 1920 × 1020 at 125% display scaling, with a 27 px editor font. Measure again for a different recording. The rectangle's normalized center is `(927 / 1920, 678 / 1020)`. Both annotations attach to `screen`; an arrow's tip is its anchor and its tail offsets are measured in canvas short sides.
- The trim keeps source seconds 0.70–10.90. Removing 1.43–4.83 and playing the final 0.8 s at 1.6× leaves **6.50 s**. The zoom starts at **5.67 source seconds**, or **1.57 s into the edited clip**. Don't use trailer time for either. Apply the patch to a **single-source** take, not the assembled plan; see the skill for revision and import rules.

### The finishing edit

Start a new campaign in a sibling folder rather than overwriting this reference. Copy the tracked source, not `out`, `private` or dependencies. Reuse only approved media. Replace the following together:

| Change | Where to work |
| --- | --- |
| Opening, typography, capture corners, poster, CTA | [stage.js](src/stage.js). The presenter frames in [host](assets/host/) are transparent 1300 × 1040 WebPs. For another consenting presenter, trace both ends of a short gesture, track the motion, feather the matte and check it on the actual background. |
| Scenes, copy, transition timing and magnification | [film.js](src/film.js), starting at `film(t)`. The loupe tracks blue pixels in the cropped chat pane. Replace `toss` and `locate` for another subject; don't expect a new theme or window size to track. |
| Footage and framing | [assets](assets/) and the dimensions/counts in [media.mjs](scripts/media.mjs). Clip seeks use 30 fps and subtract frames removed when making public excerpts. Re-measure the preview rectangles in `reveal` and `sequence`; update `marked` and the zoom readout together. Refilm the plan, editor and replay if the hook or script changes. |
| Review points and encode | [render.mjs](scripts/render.mjs). Chromium draws by timestamp, not wall clock. Short transitions average five samples. The original footage is 30 fps; surrounding motion renders at 60 fps. |
| Electronic soundtrack + Foley | [soundtrack.py](scripts/soundtrack.py) and [foley.py](scripts/foley.py). The included 128 BPM [soundtrack.m4a](assets/soundtrack.m4a) mixes sidechained electronic music with dynamically ducked Foley (and [foley.m4a](assets/foley.m4a) keeps the Foley-only stem). To retime cues in a new campaign, edit the scripts, run `python scripts/soundtrack.py` with NumPy and SciPy, and encode to stereo 48 kHz AAC (`ffmpeg -y -i out/soundtrack.wav -c:a aac -b:a 256k out/soundtrack.m4a`), or pass `-- --music your-track.mp3` at render time. |

Two tricks worth reusing:

- **Cutout without a green screen.** We traced matching shoulder, ear and crown points on the first and last frames of the glance. OpenCV's Lucas–Kanade optical flow on the forehead gave the in-between movement. We interpolated the outlines, inset the masks about 5 px, feathered the edges, and cleared the RGB values under transparent pixels. Keep the frame size and eye line consistent before exporting `0.webp` through `15.webp`. The last frame doubles as the poster pose.
- **Readable UI without a mock.** [plan.png](assets/plan.png) stacks five 450 × 368 crops vertically. [tools.png](assets/tools.png) puts three enlarged 360 × 345 crops side by side. To rebuild a strip, select clean frames and tile the crops in FFmpeg (`tile=1x5` for the plan). The trailer can animate the crops independently without inventing new UI.

### What's safe to share

The reference assets are the approved presenter cutouts, Tiny Clips mark, cropped Studio and VS Code excerpts, original synthesized soundtrack, and Foley. They're compressed for distribution, so a rebuild isn't byte-identical to the original master. Montserrat and Cascadia Mono come from Fontsource under the SIL Open Font License. Third-party names, UI and marks appear in the filmed demo; they aren't a library of standalone artwork.

Keep new raw recordings and portable `.tinyclips` projects outside Git or in the ignored `private/` folder. A Studio copy includes unused takes and cut ranges. **Crop and trim the files themselves**, strip audio and metadata, and inspect the whole excerpt before sharing. A canvas mask or a project's trim does not sanitize its source. This checkout includes neither the uncut project nor a public movie upload.
