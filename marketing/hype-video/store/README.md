# Tiny Clips 3.0 store media

Each 25-second cut shows one platform's actual editors with the original Alpine demo and a
shorter arrangement of the [Lift score](../scripts/score-30.mjs). The 720p movies and JPEG
galleries are for review only. Use [Git LFS](../../../README.md#full-resolution-30-media) for the full-size files.

| Listing | Watch (720p) | Browse | Full-size archive |
| --- | --- | --- | --- |
| Mac App Store | [App preview](previews/mac.mp4?raw=true) | [8 screenshots](previews/mac.jpg) | [1080p30 video, poster and PNGs](../masters/3.0/mac/) |
| Microsoft Store | [Trailer](previews/windows.mp4?raw=true) | [10 screenshots](previews/windows.jpg) | [1080p30 video, artwork, PNGs and captions](../masters/3.0/windows/) |

## Before submitting

These are **pre-release** captures of the [3.0 app source](https://github.com/jamesmontemagno/tiny-clips/commit/12f8215157608bed4c360d7fb1461ec61a003f3c),
not captures of signed, published packages. Compare with the shipping UI. The
[Windows listing checklist](https://github.com/jamesmontemagno/tiny-clips/blob/12f8215157608bed4c360d7fb1461ec61a003f3c/windows/docs/microsoft-store-listing.md#screenshot-set)
requires screenshots **from the released Windows package**. Recapture those before submitting;
changing the source revision or encoding a file successfully does not satisfy that requirement.

- Recheck Apple's [content rules](https://developer.apple.com/app-store/app-previews/),
  [preview specs](https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications/)
  and [screenshot specs](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/).
  Use on-device footage, no other OS or download URL, and disclose any purchase required for a shown feature.
- Recheck Microsoft's [desktop screenshot and trailer guidance](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/screenshots-and-images).
  Keep marketing text off the Windows screenshots. Paste the optional captions separately.
- The editor footage is native; the balloon screen, subtitle text and click event are sample
  inputs. The recording panel and picker are staged over that sample screen; the region outline
  and desktop backdrop are composed in post. No personal desktop, webcam or microphone is needed.
  The confetti comes from a separate Studio project with click data, not an imported flat MP4.

## Get the source media

Follow the [setup](../README.md#set-up), then run the commands below from `marketing/hype-video/`.
Use a recent FFmpeg with `libx264`, AAC and `ffprobe` (tested with 8.1). Start with:

```bash
npm run store:demo
```

This makes an 8-second MP4 with a real waveform, a GIF, and day/night stills in `out/store/demo/`.
Use those same files for release-package captures. On a clean profile, capture just the window,
with the dark theme, no paths, notifications or other people's content. Save native PNGs and
silent MP4s in `out/store/native/mac/` or `out/store/native/windows/`:

- Both: `editor`, `trim`, `loop`, `studio` as **both** PNG and MP4. Other PNGs: `picker`,
  `apricot-dunes`, `arctic-tide`, `prism-bloom`, `zoom`, `captions`.
- Mac only: `color.png`, `measure.png`. Windows only: `tray.png`, `record.png`, `library.png`,
  `settings.png`. Match the window size in each recording and its corresponding still.

### Reproduce the staged captures

[The driver](capture.mjs) fetches the pinned public app revision into a temporary directory,
creates a synthetic Studio project, adds fixture entry points just to that build, then removes
the checkout. It refuses to overwrite an existing platform capture directory. Move the old take
aside before retrying. Do not merge these entry points into the app or distribute the fixture executable.

- **Windows x64:** Use an interactive Windows 11 desktop with the app's pinned .NET SDK and
  Windows SDK. Run `npm run store:capture`. [Windows.cs](Windows.cs) opens the Release Store-flavor
  windows **without** installing a package. It isolates settings, Library and project storage,
  records only its own editor windows and renders the small panels from their XAML trees.
  Leave the windows alone during the take. No real recording devices or Agent Control are enabled.
- **Mac:** With permission to use GitHub Actions, run the manual
  [Capture Mac Store preview workflow](../../../.github/workflows/store-mac.yml) once it exists on
  the default branch. It builds `TinyClipsMAS` on a disposable Mac. [Mac.swift](Mac.swift) uses
  ScreenCaptureKit's current-process windows only. This driver intentionally refuses to run on
  a personal Mac. Download the `mac-store-windows` artifact within three days. It contains just
  synthetic PNG/MP4 captures. Use the run ID of the job you started:

```bash
gh workflow run store-mac.yml --repo jamesmontemagno/tiny-clips-marketing
gh run watch RUN_ID --repo jamesmontemagno/tiny-clips-marketing --exit-status
gh run download RUN_ID --repo jamesmontemagno/tiny-clips-marketing --name mac-store-windows --dir out/store/native/mac
```

## Cut to the native actions

| Beats at 115.2 BPM | Scene |
| --- | --- |
| 0–11 | Magnify the balloon, draw a tapered arrow and add a numbered step. Hold the result at 5 s. |
| 11–20 | Move both trim handles around the mark at 4 s; keep the selection from 2 to 6 s. |
| 20–26 | Play the fitted GIF with a 5 MB limit and a 0.5 s final hold. |
| 26–32 | Switch between three built-in Studio backgrounds. |
| 32–43 | Play a 2.7× zoom into the night switch. Land the click and confetti on beat 38. |
| 43–48 | Show the caption in the night scene with the inspector open. |

Twelve four-beat bars make exactly 25 s. [layout.js](layout.js) maps beats to fractions of each
native take. Capture timing varies, especially on hosted Macs. Review the **new recordings** and
adjust the `cue` points when the action drifts, rather than moving the music or faking the controls.
The [renderer](render.mjs) samples by time so held frames in a variable-rate recording don't shorten it.

```bash
npm run store:render -- mac --review
npm run store:render -- windows --review
npm run store:render -- mac
npm run store:render -- windows
```

Review both the gallery and motion sheets in `out/store/previews/`. Allow several GB of scratch
space. Inspect the actual exports on mute and with sound, including the switch, poster at 5 s
and last caption. Keep the 60-second launch cut separate. The store films use real windows,
short headlines and simple cuts instead of Lift's illustrated controls, branded opener and CTA.

## Local delivery

For the captioned Windows gallery, run `node store/render.mjs windows --artwork`
from `marketing/hype-video/` after staging native captures. This renders the same
three sizes under `out/store/packs/windows-artwork/` without changing the text-free
Partner Center pack or re-encoding the trailer. The [archived captioned PNGs](../masters/3.0/windows/artwork/)
are for the Tiny Clips repository and other promotional uses, not Partner Center.

Outputs go to `out/store/packs/<platform>/`. Upload **one** screenshot resolution per gallery,
not every variant. The 16:10 PNGs are opaque RGB. The canvas is rendered at 2880 × 1800;
individual window captures retain their source detail, not necessarily Retina resolution.

| | Mac | Windows |
| --- | --- | --- |
| Movie | `app-preview.mp4` | `trailer.mp4` |
| H.264 High, 1080p30, BT.709 | Level 4.0, 11 Mbps | Level 4.1, 50 Mbps, closed GOP of 15, two B frames, CABAC, no edit list |
| Stereo AAC-LC, 48 kHz | 256 kbps | 384 kbps |
| Screenshots | 2880 × 1800, 2560 × 1600, 1440 × 900, 1280 × 800 | Same, except 1280 × 800 is below the 1366 px desktop minimum |
| Companion files | `poster-5s.png` is a reference. Select the frame **in** App Store Connect. | `thumbnail.png` (1920 × 1080), text-free `super-hero.png` (3840 × 2160), `listing.txt` with trailer title and separate captions. |

The renderer checks PNG dimensions, format and size, and probes both MP4 streams. Confirm
750 regularly spaced frames, 25.000 s, no audio gaps and about −16 LUFS after encoding. Use the
[full decode and playback checks](../README.md#verify-the-actual-exports) with the store files and
**these** targets, not the 60 fps launch settings. Check the smallest gallery size before sign-off.

Renders do not overwrite the archive. When approved, copy the compact MP4s and gallery JPEGs
to [previews/](previews/) and the unpacked platform folders to [masters/3.0/](../masters/3.0/).
Keep ZIPs, source takes and scratch frames local. Neither the workflow nor the scripts submit to a store.
