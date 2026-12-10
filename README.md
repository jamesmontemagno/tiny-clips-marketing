# Tiny Clips Marketing

This public repository contains the source, assets, and production skills for Tiny Clips launch videos.
It is standalone; the Tiny Clips app repository does not include it as a submodule.

## Projects

- [`marketing/hype-video/`](./marketing/hype-video/) is the reusable release-video project.
- [`marketing/studio-launch/`](./marketing/studio-launch/) is the self-contained Studio 2.0 campaign snapshot.
- [`marketing/studio-promo/`](./marketing/studio-promo/) rebuilds **Make this promo** from filmed Studio and VS Code excerpts. Its starter generates a new hook, poster, end card and four-shot Studio plan from a headline.

Choose the [Studio Promo skill](./.github/skills/studio-promo/SKILL.md) to film an agent-assisted workflow, or the [Hype Video skill](./.github/skills/hype-video/SKILL.md) for a release roundup with animated feature tiles.

Open a project folder and follow its README to install dependencies, review the cut, and render.
Requires Node.js 22.12 or later, FFmpeg, and Google Chrome or Microsoft Edge.

Generated output and dependencies are ignored by Git. The approved
[Studio launch video](./marketing/studio-launch/tiny-clips-studio-launch.mp4) is checked in at
1080p, 60 fps. Other renders stay local and should be shared through the appropriate release or
media channel rather than committed to source history.

## App changelogs

The latest shipped app features are documented in the
[macOS changelog](https://github.com/jamesmontemagno/tiny-clips/blob/main/CHANGELOG.md) and the
[Windows changelog](https://github.com/jamesmontemagno/tiny-clips/blob/main/windows/CHANGELOG.md).
