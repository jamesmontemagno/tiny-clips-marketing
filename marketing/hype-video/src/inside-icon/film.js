import { preview } from '../film-preview.js';
import { makeStage } from '../release-30/light.js';
import { makeMetal } from './metal.js';
import { makeLab, plate, still, take } from './aviary.js';
import { makeDrum } from './drum.js';
import { editTake, entry, gif, highlight, loupe, modes, play, record, region, screenshot, subtitles } from './demo.js';
import { daylight, endCard, entrance, inside, retreat } from './stage.js';

const { bpm, bars, cues } = window.HYPE_CREATIVE;
const beat = 60 / bpm,
  duration = bars * 4 * beat;
const render = new URLSearchParams(location.search).has('render');
const canvas = document.querySelector('canvas');
if (render) document.body.classList.add('render');
canvas.width = render ? innerWidth : 1920;
canvas.height = (canvas.width * 9) / 16;
for (const family of ['700 135px DM', '400 120px Engraving']) {
  if (!(await document.fonts.load(family)).length) throw new Error(`Font not loaded: ${family}`);
}
const g = makeStage(canvas),
  media = { metal: makeMetal(canvas.width), lab: makeLab(canvas.width) };
for (const [name, file] of Object.entries({ icon: 'icon.png', silk: 'cobalt-silk.jpg' })) {
  const image = new Image();
  image.src = `../assets/release-30/${file}`;
  await image.decode();
  media[name] = await createImageBitmap(image);
}
media.still = plate(canvas.width, (c) => still(c, media));

media.frames = Array.from({ length: 8 }, (_, i) =>
  plate(240, (c) => take(c, media, -2 + ((i + 0.5) * 6.5) / 8, { webcam: false }))
);
const cycle = Array.from({ length: 8 }, (_, i) => plate(canvas.width / 2, (c) => take(c, media, 2.5 + ((i + 4) % 8) * 0.25)));
media.drum = makeDrum(canvas.width, cycle);
cycle.forEach((frame) => frame.close());

const shots = [
  [0, entrance],
  [cues.dive, inside],
  [cues.eye, daylight],
  [cues.menu - 0.4, (g, m, b, t) => entry(g, m, b, t, true)],
  [15.96, region],
  [cues.shutter, screenshot],
  [cues.loupe, loupe],
  [cues.directGif - 0.4, modes],
  [cues.tray - 0.4, (g, m, b, t) => entry(g, m, b, t, false)],
  [cues.studio + 0.45, record],
  [cues.pause, editTake],
  [cues.subtitles, subtitles],
  [cues.play, play],
  [cues.export + 2, highlight],
  [cues.gif + 0.4, gif],
  [cues.spool, retreat],
  [cues.name - 0.81, endCard],
];
function seek(seconds) {
  const t = Math.max(0, Math.min(duration, seconds)),
    b = t / beat;
  shots.findLast(([start]) => b >= start)[1](g, media, b, t);
}
window.__duration = duration;
window.__seek = seek;
window.__reviewTimes = [
  0, 2.74, 3.22, 5.2, 6.25, 8.76, 10.22, 11.5, 15.16, 17, 19, 20.55, 22.5, 24.23, 27.84, 29.42, 32.69, 36.44, 39.87, 42.78,
  44.87, 47.28, 49.12, 51.32, 53.81, 58.37, 61.83, 66.86, 70.74, 75.5, 81.62, 84.53, 87.45, 92.94, 94.81, 96.8, 99.7, 103.73,
  105.49, 107.8, 108.42, 110.1, 111.45, 115.89, 117.3, 122.42, 124.75, 127.48, 130.6, 132.48, 133.32, 135.34, 136.54, 146,
].map((b) => b * beat);
window.__problems = [];
seek(0);
window.__ready = true;
if (!render)
  await preview(seek, beat, duration, 'inside-icon', 'inside-icon').catch((error) => {
    document.body.append(error.message);
    throw error;
  });
