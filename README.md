# Tiny Clips Marketing

## Tiny Clips 3.0: Lift

[![Tiny Clips 3.0 for macOS and Windows, above a night sky and hot-air balloons. Open the launch film.](./marketing/hype-video/tiny-clips-3.0-cover.jpg)](./marketing/hype-video/tiny-clips-3.0-launch.mp4?raw=true)

**[Watch or download Lift](./marketing/hype-video/tiny-clips-3.0-launch.mp4?raw=true)** · 60 seconds · 1080p60 · 46 MB

Follow one balloon from a screen recording to an annotated frame, a GIF and a Studio edit.
The app controls are animated illustrations; the score and sound effects are synthesized locally.

## Make a promo

| Start here | Use it for |
| --- | --- |
| [Launch-film production guide](./marketing/hype-video/README.md#make-a-launch-film) | Build a new story like Lift: choose the workflow, animate it, score the gestures, then master in 4K60 and make a share copy. |
| [Mac App Store and Microsoft Store](./marketing/hype-video/store/README.md) | Review the [Mac](./marketing/hype-video/store/previews/mac.mp4?raw=true) or [Windows](./marketing/hype-video/store/previews/windows.mp4?raw=true) 25-second cut. Capture native UI, make screenshots and encode for each store. |
| [45-second template](./marketing/hype-video/README.md#45-second-template) | Refresh a Studio-first overview with 3–6 What's New tiles. |
| [15-second 2.5 promo](./marketing/hype-video/README.md#tiny-clips-25-release-promo) | Study a short, illustrated release spot with a moving shader backdrop. |
| [Studio 2.0 snapshot](./marketing/studio-launch/README.md) | Watch or rebuild the archived cut with real, sanitized editor footage. |

The [Hype Video skill](./.github/skills/hype-video/SKILL.md) guides agents through the same choices.
For example:

> Make a 60-second launch film like Lift for [version] on macOS and Windows. Follow one
> example from capture to export. Use the release's own artwork, score the gestures and
> deliver a 4K master, a 1080p share copy and a cover. Keep earlier campaigns intact.

This is a standalone repository. No app checkout or recording permissions are needed to render Lift.
To preview it, use Node.js 22.12+, FFmpeg/ffprobe and Chrome or Edge with WebGL 2:

```bash
cd marketing/hype-video
npm ci
npm run launch:review
npm run launch:preview
```

Open the printed preview URL. To export instead, follow the
[mastering and verification steps](./marketing/hype-video/README.md#render-and-check-lift).

## Release and media policy

Check the [macOS](https://github.com/jamesmontemagno/tiny-clips/blob/main/CHANGELOG.md) and
[Windows](https://github.com/jamesmontemagno/tiny-clips/blob/main/windows/CHANGELOG.md) changelogs
for the release being promoted. A launch brief is not proof that a feature has shipped.

The approved 1080p60 cuts of Lift and [Studio 2.0](./marketing/studio-launch/tiny-clips-studio-launch.mp4?raw=true)
are checked in beside their sources. The store campaign includes only small review copies in Git,
not upload files. Keep masters, drafts, WAVs, native takes, working contact sheets and dependencies
out of Git. Only archive media when explicitly approved.
