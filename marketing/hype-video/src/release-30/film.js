import { makeStage } from './light.js';
import {
  disc,
  ease,
  glow,
  gradient,
  group,
  heading,
  headlineSpacing,
  lifted,
  mix,
  out,
  pulse,
  random,
  symbol,
  text,
  white,
} from './draw.js';
import { makeAlpine } from './alpine.js';
import { desktops, platform } from './app.js';
import { color, frame, loop, record, sample, trim } from './capture.js';
import { captions, continueTitle, foil, styles, voice } from './studio.js';
import { highlight, kit } from './kit.js';

const { bpm, bars } = window.HYPE_CREATIVE;
const beat = 60 / bpm;
const duration = 4 * bars * beat;

function wordmark(c, b, t, center, size) {
  c.font = `640 ${size}px DM`;
  c.letterSpacing = `${headlineSpacing * size}px`;
  const brand = c.measureText('Tiny Clips').width,
    number = c.measureText('3.0').width;
  const space = size * 0.265,
    width = brand + space + number;
  if (width > 1710) throw new Error('The 3.0 wordmark exceeds the title safe area.');
  const x = 960 - width / 2;
  heading(c, 'Tiny Clips', x, center, size, white, out(b, 0, 1.47), 'left');
  heading(
    c,
    '3.0',
    x + brand + space,
    center,
    size,
    foil(c, x + width - number / 2, center, number, t),
    out(b, 0.33, 1.82),
    'left'
  );
}

function shimmer(c, y, t) {
  glow(c, 960, y, 589, 386, '#5367ff52');
  glow(c, 960, y, 350, 277, '#245bee85');
  const r = random(68);
  for (let i = 0; i < 116; i++) {
    const x = r() * 1920,
      y = (r() * 1080 + 1080 - 9 * t) % 1080;
    const k = r() ** 1.8 * (0.5 + 0.5 * Math.sin(i + t * 1.7));
    disc(c, x, y, k * 2, '#cdeeff7a');
  }
}

function intro(g, media, b, t) {
  g.begin(t, 0, 1.12);
  if (b < 8.86) {
    const reveal = out(b, 0, 3.78),
      dock = ease(b, 0.97, 2.81);
    const y = mix(540, 364, dock) + 5 * Math.sin(b * 1.29);
    g.draw((c) => shimmer(c, y, t));
    g.logo(
      960 + 122 * (1 - reveal),
      y,
      845 + 625 * (1 - reveal) - 433 * dock,
      0.49 - 0.435 * dock,
      0.85 - 0.87 * reveal + 0.16 * Math.sin(b * 0.77),
      0.345 - 0.369 * reveal,
      -1.65 + 3.23 * ease(b, 0.09, 4.8)
    );
    if (b > 2.1) g.draw((c) => wordmark(c, b - 2.1, t, 770, 200));
  }
  if (b > 7.25) g.draw((c) => desktops(c, b, media.images));
  g.end(0.025 * pulse(b, 1.93, 0.29), 0, 61 * pulse(b, 8.06, 0.29));
}

function outro(g, { video }, b, t) {
  const arrive = ease(b, 116.15, 118.47),
    drift = (b - 116) * 0.5;
  const y = mix(598, 220, arrive);
  g.begin(t, 0, 1.1 - 0.68 * arrive);
  g.draw((c) => {
    group(c, 0, 353 * (1 - arrive), 1, 0, arrive, () => video.finale(c, t));
    shimmer(c, y, t);
  });
  g.logo(
    960,
    y,
    mix(563, 259, arrive),
    0.06,
    -0.28 + arrive * (0.27 + Math.sin(drift) * 0.16),
    -0.077 + 0.09 * arrive,
    1 - 2.75 * out(b, 116, 120.36)
  );
  g.draw((c) => {
    wordmark(c, b - 117.72, t, 479, 175);
    const p = out(b, 118.43, 120.22);
    group(c, 0, 77 * (1 - p), 1, 0, p, () => {
      platform(c, true, 784, 653, 53, white);
      disc(c, 941, 656, 4, '#99b1e6');
      platform(c, false, 1127, 653, 53, white);
    });
    const action = out(b, 119.39, 121.4);
    group(c, 960, 836 + 106 * (1 - action), 0.95 + 0.05 * action, 0, action, () => {
      glow(c, 0, 18, 476, 185, '#5880ff59');
      lifted(c, -297, -72, 594, 144, 72, gradient(c, 0, -72, 0, 72, '#415ef2', '#343aae'), 34, '#c9d4ff8c');
      text(c, 'tinyclips.app', -36, -8, 69, white, 565);
      symbol(c, 'arrow', 215, 0, 50, white, 2.04);
    });
  });
  g.end(0, 0, 18 * pulse(b, 117.34, 0.41));
}

// Edit points in beats. Transitions share the marked frame, selection or studio preview.
const shots = [
  [0, intro],
  [15.17, record],
  [23.75, trim],
  [33.75, frame],
  [43, color],
  [48, loop],
  [56, continueTitle],
  [60.75, styles],
  [80, voice],
  [88, captions],
  [96, highlight],
  [104, kit],
  [116, outro],
];

async function assets() {
  const names = {
    icon: 'icon.png',
    cobalt: 'cobalt-silk.jpg',
    prism: 'prism-bloom.jpg',
    arctic: 'arctic-tide.jpg',
    apricot: 'apricot-dunes.jpg',
  };
  const images = {};
  await Promise.all(
    Object.entries(names).map(async ([key, name]) => {
      const img = new Image();
      img.src = `../assets/release-30/${name}`;
      await img.decode();
      images[key] = await createImageBitmap(img);
    })
  );
  if (!(await document.fonts.load('640 120px DM')).length) throw new Error('Missing DM Sans.');
  return images;
}

async function preview(seek) {
  // The local static server does not serve byte ranges. A blob makes the entire score seekable.
  const wav = await fetch('../out/release-30/hype-beat.wav');
  if (!wav.ok) throw new Error(`Missing 3.0 score (${wav.status}). Run npm run launch:preview.`);
  const player = new Audio(URL.createObjectURL(await wav.blob()));
  player.controls = true;
  player.setAttribute('aria-label', 'Play or scrub the Tiny Clips launch film');
  player.addEventListener('error', () => document.body.append(`Audio playback failed: ${player.error.message}`));
  document.body.append(player);
  function tick() {
    seek(player.currentTime);
    if (!player.paused) requestAnimationFrame(tick);
  }
  player.addEventListener('play', tick);
  player.addEventListener('seeked', () => seek(player.currentTime));
  window.addEventListener('keydown', (event) => {
    if (event.target === player) return;
    if (event.code === 'Space') player.paused ? player.play() : player.pause();
    else if (event.code === 'ArrowRight') player.currentTime = Math.min(duration, player.currentTime + beat);
    else if (event.code === 'ArrowLeft') player.currentTime = Math.max(0, player.currentTime - beat);
    else return;
    event.preventDefault();
  });
}

const render = new URLSearchParams(location.search).has('render');
const canvas = document.querySelector('canvas');
if (render) document.body.classList.add('render');
canvas.width = render ? innerWidth : 1920;
canvas.height = (canvas.width * 9) / 16;
const images = await assets();
const g = makeStage(canvas);
const video = makeAlpine(Math.ceil(canvas.width / 1920));
const media = { images, video, pixels: sample(video), beat };

function seek(seconds) {
  const t = Math.max(0, Math.min(duration, seconds));
  const b = t / beat;
  shots.findLast(([start]) => b >= start)[1](g, media, b, t);
}
window.__duration = duration;
window.__reviewTimes = [
  0.45, 4.5, 13.8, 18.44, 21, 27.2, 28.75, 32.6, 38.15, 41.56, 46.5, 53.5, 59, 63.6, 65.95, 68.9, 73.38, 78.1, 81.55, 85.85,
  90.64, 94.65, 100.28, 102.53, 108.9, 112.7, 125.6,
].map((b) => b * beat);
window.__seek = seek;
window.__problems = [];
seek(0);
window.__ready = true;
if (!render) {
  await preview(seek).catch((error) => {
    document.body.append(error.message);
    throw error;
  });
}
