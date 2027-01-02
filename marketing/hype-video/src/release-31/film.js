import { preview } from '../film-preview.js';
import { makeStage } from '../release-30/light.js';
import { ease, mix, out, pulse, span } from '../release-30/draw.js';
import { cabinet } from './cabinet.js';
import { languages, playfield, title, tools } from './table.js';
import { screenshot, sticker, studio } from './edits.js';

const { bpm, bars, cues: a } = window.HYPE_CREATIVE;
const beat = 60 / bpm,
  duration = bars * 4 * beat;
const render = new URLSearchParams(location.search).has('render');
const canvas = document.querySelector('canvas');
if (render) document.body.classList.add('render');
canvas.width = render ? innerWidth : 1920;
canvas.height = (canvas.width * 9) / 16;
for (const font of ['DM', 'JP', 'SC', 'KR']) {
  if (!(await document.fonts.load(`800 120px ${font}`)).length) throw new Error(`Missing font: ${font}`);
}
const icon = new Image();
icon.src = '../assets/release-31/icon.png';
await icon.decode();
const g = makeStage(canvas),
  board = cabinet(canvas.width);
const badge = new OffscreenCanvas(1552, 1332),
  brush = badge.getContext('2d');
brush.scale(2, 2);
brush.translate(388, 333);
sticker(brush);
const media = {
  icon: await createImageBitmap(icon),
  board,
  sticker: badge.transferToImageBitmap(),
  still: await createImageBitmap(board((c, s) => playfield(c, s, a.shutter))),
};

function table(g, t, paint, pose, zBlur, blur = 0, flash = 0) {
  g.begin(t);
  g.draw((c) => c.drawImage(board(paint, pose), 0, 0, 1920, 1080));
  g.end(zBlur, 0, blur, flash);
}

function launch(g, m, b, t) {
  const tilt = 1 - out(b, 0, 2.08),
    dive = ease(b, a.kick, a.languages + 0.18);
  table(
    g,
    t,
    (c, s) => title(c, s, m.icon, b),
    {
      tilt: 12 + 19 * tilt + 20 * dive,
      roll: 3 * tilt - 22 * dive,
      pitch: -9 * tilt,
      x: 960 - 226 * dive,
      y: 524 - 282 * dive,
      zoom: 1 + 0.044 * tilt + 3.87 * dive,
    },
    0.121 * pulse(b, 4.68, 0.31),
    32 * dive
  );
}
function languagesShot(g, m, b, t) {
  const catchBall = 1 - out(b, a.languages, a.languages + 1.11),
    leave = ease(b, 13.36, 14.19);
  const drift = span(b, 5, 13);
  table(
    g,
    t,
    (c, s) => languages(c, s, b),
    {
      tilt: mix(21, 5, drift) + 5 * catchBall,
      roll: mix(-2, 1.1, drift) + 22 * catchBall,
      x: 960 - 330 * catchBall - 350 * leave,
      y: 533 - 68 * catchBall + 630 * leave,
      zoom: 1 + 7.87 * catchBall + 1.81 * leave,
    },
    0.08 * (catchBall + pulse(b, 13.84, 0.26)),
    138 * leave
  );
}
function lanes(g, m, b, t) {
  const pan = 1 - out(b, a.tools, a.tools + 1.51),
    kick = ease(b, 21.21, 22.26);
  table(
    g,
    t,
    (c, s) => tools(c, s, b),
    {
      tilt: 24 - 17 * ease(b, 15, 21),
      roll: -6 * pan - 27 * kick,
      x: 962 - 698 * pan + 934 * kick,
      y: 540 - 678 * pan + 76 * kick,
      zoom: 1.008 + 1.35 * pan + 2.55 * kick,
    },
    0.092 * kick,
    128 * pan
  );
}
function target(g, m, b, t) {
  const zoom = 1 - out(b, a.shot, a.shutter);
  table(
    g,
    t,
    (c, s) => playfield(c, s, b),
    {
      x: 960 - 251 * zoom,
      y: 540 + 187 * zoom,
      zoom: 1 + 1.31 * zoom,
      tilt: 24 * zoom,
      roll: -15 * zoom,
    },
    0.061 * zoom,
    0,
    0.21 * pulse(b, a.shutter, 0.19)
  );
}
function multiball(g, m, b, t) {
  const kick = ease(b, 48.32, 49.86),
    dive = ease(b, 52.16, a.end + 0.12);
  const bank = Math.sin(((b - 48.32) * Math.PI) / 2.36) * kick;
  table(
    g,
    t,
    (c, s) => playfield(c, s, b),
    {
      tilt: 41 * kick - 11 * dive,
      roll: -9 * bank,
      pitch: 11 * bank,
      x: 960 - 142 * bank - 460 * dive,
      y: 540 - 85 * kick + 68 * dive,
      zoom: 1 + 0.19 * kick + 2.28 * dive,
    },
    0.086 * pulse(b, 52.67, 0.27),
    19 * pulse(b, 49.1, 0.31)
  );
}
function finale(g, m, b, t) {
  const back = 1 - out(b, a.end, 54.74),
    settle = 1 - ease(b, 54, 59.87);
  table(
    g,
    t,
    (c, s) => title(c, s, m.icon, b, true),
    {
      x: 960 - 561 * back,
      y: 530 + 127 * back,
      tilt: 5 + 7 * settle + 17 * back,
      pitch: -4 * settle,
      roll: 10 * back,
      zoom: 1.023 + 2.48 * back,
    },
    0.079 * back
  );
}

const shots = [
  [0, launch],
  [a.languages, languagesShot],
  [a.tools, lanes],
  [a.shot, target],
  [a.shutter, screenshot],
  [a.studio, studio],
  [a.game + 0.38, multiball],
  [a.end, finale],
];
function seek(seconds) {
  const t = Math.max(0, Math.min(duration, seconds)),
    b = (t * bpm) / 60;
  shots.findLast(([start]) => b >= start)[1](g, media, b, t);
}
window.__duration = duration;
window.__seek = seek;
window.__reviewTimes = [
  0, 2.05, 4, 4.81, 5.95, 7.26, 10.58, 13.32, 15.7, 17.67, 20, 22.18, 22.89, 24.2, 25.43, 27.84, 30.82, 32.27, 34.86, 37.51,
  39.08, 44.89, 46.94, 49.23, 51.9, 54.78, 58.25,
].map((b) => b * beat);
window.__problems = [];
seek(0);
window.__ready = true;
if (!render)
  await preview(seek, beat, duration, 'release-31', 'multiball').catch((error) => {
    document.body.append(error.message);
    throw error;
  });
