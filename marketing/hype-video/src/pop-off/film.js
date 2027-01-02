import { preview } from '../film-preview.js';
import { makeStage } from '../release-30/light.js';
import { directions, invitation, privacy } from './editor.js';
import { background, cyan, gold, pink } from './ink.js';
import { makeMap, prints } from './map.js';
import { makePaper } from './paper.js';
import { city, endCard, makePress, press, three } from './spectacle.js';

const { bpm, bars, cues } = window.HYPE_CREATIVE;
const beat = 60 / bpm,
  duration = bars * 4 * beat;
const canvas = document.querySelector('canvas');
const render = new URLSearchParams(location.search).has('render');
if (render) document.body.classList.add('render');
canvas.width = render ? innerWidth : 1920;
canvas.height = (canvas.width * 9) / 16;
const scale = canvas.width / 1920;
for (const font of ['750 78px DM', '400 150px Bangers']) {
  if (!(await document.fonts.load(font)).length) throw new Error(`Missing font: ${font}`);
}
const img = new Image();
img.src = '../assets/release-30/icon.png';
await img.decode();
const map = makeMap(2 * scale);
const g = makeStage(canvas);
const images = {
  icon: await createImageBitmap(img),
  map,
  prints: prints(scale, map),
  aqua: background(scale, cyan, '#356aff'),
  rose: background(scale, pink, '#c31d74'),
  yellow: background(scale, gold, '#ff8d36'),
  press: makePress(scale),
};
images.paper = makePaper(canvas.width, images);

const shots = [
  [0, city],
  [cues.flat, directions],
  [cues.windows, privacy],
  [cues.styles, invitation],
  [cues.press - 1, press],
  [cues.spread, three],
  [cues.logo, endCard],
];
function seek(seconds) {
  const t = Math.max(0, Math.min(duration, seconds)),
    b = t / beat;
  shots.findLast(([start]) => b >= start)[1](g, images, b, t);
}
window.__duration = duration;
window.__seek = seek;
window.__reviewTimes = [
  0, 1.8, 2.8, 3.6, 4.8, 5.55, 7.88, 10.5, 11.62, 14.1, 16.72, 18.5, 22.37, 24.45, 27.29, 28.56, 31.12, 34.26, 38.6, 41.82,
  44.19, 47.18, 50.35, 51.27, 54.78, 56.18, 62.19, 67.74, 71.48, 73.63, 80.87, 83.68, 85.84, 87.81, 92.19, 94.51, 96.5, 98,
  99.81, 101, 103.3, 106.43, 109, 113.1, 117.33,
].map((b) => b * beat);
window.__problems = [];
seek(0);
window.__ready = true;
if (!render)
  await preview(seek, beat, duration, 'pop-off', 'pop-off').catch((error) => {
    document.body.append(error.message);
    throw error;
  });
