---
name: studio-promo
description: Film an agent-assisted Tiny Clips Studio workflow, start a new four-shot promo, or rebuild Make this promo. Use for real plans, takes, zooms, annotations, MP4 export and a post draft. For release roundups with animated feature tiles, use hype-video.
argument-hint: "[feature or hook] (e.g. 'Show the fix.' or 'rebuild Make this promo')"
user-invocable: true
---

# Studio Promo

Make the product demonstrate its own edit. Read the [campaign guide](../../../marketing/studio-promo/README.md) first. Work in `marketing/studio-promo` for the reference or to generate starter files; keep new footage and campaign edits separate. Don't modify the Tiny Clips app or earlier launch cuts.

## Pick a route

- **Rebuild**: Run `npm ci --ignore-scripts`, `npm run review`, then `npm run render` (includes the 128 BPM electronic soundtrack + ducked Foley). Use `-- --foley-only`, `-- --silent`, or `-- --music <file>` for alternate audio. No pairing, screen capture, model download or new chat is necessary.
- **New film**: Confirm the feature, UI platform, runtime/aspect, hook, permitted presenter footage, target window, sound and whether the output is local or intended for sharing. Default to local review. Don't promise an unreleased feature or imply both platforms were filmed.
- **Example**: “Show the fix. Record one window, highlight the changed result, end at tinyclips.app. No speech.” After `npm ci --ignore-scripts`, run `npm run starter -- "Show the fix."`. Use the printed folder's title clips and poster. Replace the middle shots in its `Brief.json` and `promo.tinyclips-plan.json` with a specific action and visible result. The existing 52.5-second movie still depicts the *original* campaign.

## Shoot a native demo

Use the Tiny Clips recording and Studio skills if installed. Check the [agent command reference](https://github.com/jamesmontemagno/tiny-clips/blob/main/docs/agent-integration.md) and the running app's capabilities, not an old plugin's tool list.

1. Check `tinyclips status` for `studio.plan.get` and `studio.timeline.get`. The owner opens the app and opts in to Agent Control. If needed, pair for `read,capture,record,edit,export` with in-app approval. Don't enable permissions or change saved settings on the owner's behalf. If MCP lacks Plans but the app advertises them, use the paired CLI.
2. Create a **new** plan. One route is `tinyclips studio.plan.create templateId=builtin:feature-announcement` followed by `studio.plan.edit` with `update` ops for the titles, notes, scripts and capture intents. Alternatively, from a generated starter folder in PowerShell 7.3+:

   ```powershell
   $text = Get-Content -Raw -LiteralPath .\promo.tinyclips-plan.json -ErrorAction Stop
   $params = @{ text = $text } | ConvertTo-Json -Compress
   $template = tinyclips call studio.plan.template.import --params $params | ConvertFrom-Json
   if ($LASTEXITCODE -or !$template.templateId) { throw "Template import failed: $($template.error.message)" }
   if ($template.warnings) { throw "Review imported template: $($template.warnings)" }
   tinyclips studio.plan.create "templateId=$($template.templateId)"
   ```

   Inspect any warnings. Don't replace an existing template on conflict. For project mutations, use the returned `projectId`, `expectedModifiedAt` from `modifiedAt` and `expectedRevision` from `revision`. Refresh both after edits; on conflict read again and reconcile rather than replaying blindly.
3. Import the approved hook and CTA into their segments. The app's file picker can open local title clips. `studio.plan.segment.import` needs a path from the Library or directly inside a configured capture folder. Use the picker for other paths; don't circumvent the agent's path rules.
4. Stage a clean workspace: no unrelated tabs, notifications, saved chats, paths, credentials or private files. Ask the owner to keep the theme stable, turn system audio off for a silent shoot and, on Windows, enable **Include Tiny Clips in captures** to film Studio. Use fresh IDs from `capture.targets`. Prefer `mode=window`; on macOS a window recording captures the display region and may include overlays. Check for them.
5. Check `recording.status` is idle. Get a `segmentId` and current tokens from `studio.plan.next` or `studio.plan.get`. Call `studio.plan.segment.record` with them, the explicit window target, `microphone=false` and `camera=false`. Confirm recording and devices after countdown. Perform the action; get specific approval before sending any chat or submitting anything. Stop only your own take with `recording.stop`. Wait for idle, check `error` and `studioTake.inserted`, and verify the take in the plan. If insertion failed, preserve the separate draft.
6. Film the Studio window **separately** with ordinary window video or stills. Use the same target, idle and device checks for every recording. Capture the plan before and after, the script, take count, selected clip, playing timeline and export UI. Don't record the desktop as a workaround for an unavailable window. Get a clean hold on each state; reshoot after a theme or layout change.

## Keep the edit editable

1. Read the standalone `studioTake.takeProjectId` with `studio.project.get`. For an independently filmed shot like the Copilot demo, use `recording.startVideo` with `studio=true`, `mode=window`, the chosen `windowId`, `microphone=false` and `camera=false`. Discover the completed draft through `studio.projects.list`.
2. Apply `studio.project.edit` to the **single-source draft**. Use its own tokens (`project.modifiedAt`, `revision`), not the planned project's. Adapt the [3.8× example patch](../../../marketing/studio-promo/zoom-and-annotate.json) to measured source coordinates and seconds. Arrays replace the whole field; preserve unrelated edits. `attach: screen` follows the zoom; `frame` stays still. Check the wide view, motion and close-up.
3. Editing that standalone draft does **not** update its already-inserted copy. Export it with `studio.export.options` and `studio.export` to a fresh MP4 directly in `settings.get key=videoFolder`. Read the new Library path. Import it into the same planned segment with `studio.plan.segment.import` in `library` mode: the link to the single-source export brings the native edits. `mode=file` flattens them. Verify the second take, layers and active clip; demonstrate `studio.plan.take.select` without deleting the first take.
4. Don't patch source-local zooms, cuts or annotations on an assembled v2 project. Only `canvas` is project-wide there. Use `studio.timeline.get` and the timeline commands for clip operations. Recheck playback order and effective bounds, especially after cross-dissolves. Confirm `studio.plan.next` has no open shots. Export the native demo and use `studio.project.saveCopy` for a **private** editable snapshot with media.

## Finish and hand off

- For a trailer around the native demo, use a separate campaign copy. Replace baked-in titles, window excerpts, plan states and replay **together**. Match the same frame in the full-size export and editor preview. Re-time the [finishing scenes](../../../marketing/studio-promo/src/film.js) and Foley; keep editorial graphics distinct from native features.
- Review small contact sheets, then the actual MP4 with sound on and muted. Check text fit, take changes, the tracked annotation throughout the zoom, the post marked **Draft**, and the CTA through the last frame. The reference master is 3,150 frames (52.5 s at 60 fps), with 300 frames on the CTA.
- Return the movie, poster, editable sources and separate post copy locally. Studio exports MP4; publishing is a separate, explicitly approved action. Never push footage just because it appears in a private draft. Obtain approval for public reuse, remove off-shot pixels, unused time, original audio and metadata **before staging**, and review every included asset. Keep full takes, `.tinyclips` projects, ZIPs, fonts, caches and masters out of the PR.
