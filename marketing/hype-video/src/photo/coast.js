import { clip, disc, glow, gradient, group, lifted, line, out, path, random, rect, span, text } from '../release-30/draw.js';
import { glint } from './stage.js';

export const cream = '#fff9e7';
export const gold = '#ffdb8b';
export const ink = '#0a2459';

const sea = ['#249cdb', '#1762c6', '#143e9c', '#0d2061', '#080f36'];
const jade = ['#61d2ac', '#14978d', '#09665c', '#033d44', '#04273a'];
const dusk = ['#ffde96', '#ffb258', '#ff8651', '#e34840', '#aa2345'];

// Same horizon, sun and three cut-paper swells as the ticket.
export function coast(c, b, sunX = 960, horizon = 338, colors = 'sea') {
  const palette = { sea, jade, dusk }[colors];
  const rng = random(15);
  rect(c, 0, 0, 1920, 1080, 0, gradient(c, 0, 0, 0, Math.max(375, horizon), '#ff9e71', '#ffda88', '#ffefb0'));
  glow(c, sunX, horizon, 869, 539, '#fff4b4');
  for (let i = 0; i < 2; i++) disc(c, sunX, horizon, 350 + 62 * i, null, '#fffce895', 3);
  disc(c, sunX, horizon, 303, gradient(c, 0, horizon - 309, 0, horizon, '#f14339', '#ff9050'));
  for (let i = 0; i < 6; i++) {
    const x = sunX + (i < 3 ? -1 : 1) * (243 + 209 * rng() + b % 18 * 3);
    const y = horizon - 100 - 112 * rng() + Math.sin(i + b * 0.36) * 11;
    group(c, x, y, 0.54 + rng(), -0.2, 0.8, () => path(c, 'M-28 -5 Q-10 -7 0 2 Q12 -7 26 -4 Q7 1 0 7 Q-13 -3 -28 -5', '#fffef4'));
  }
  rect(c, 0, horizon, 1920, 1080 - horizon, 0, gradient(c, 0, horizon, 0, horizon + 154, palette[0], palette[1]));
  for (let i = 0; i < 14; i++) {
    const x = sunX + (240 - i * 9) * (2 * rng() - 1);
    const y = horizon + 9 + 6 * i;
    const width = (22 + 129 * rng()) * (0.8 + 0.2 * Math.cos(b + i));
    line(c, x - width, y, x + width, y, i % 2 ? gold : '#fff8c88f', 2 + 4 * rng());
  }
  for (let i = 0; i < 3; i++) {
    const base = horizon + [96, 263, 524][i];
    const crest = new Path2D();
    for (let x = -12; x <= 1932; x += 12) {
      const wave = Math.sin(x / (317 + 53 * i) + i * 2.1 + b * (i % 2 ? -0.15 : 0.115));
      crest.lineTo(x, base + wave * [63, 114, 177][i]);
    }
    const water = new Path2D(crest);
    water.lineTo(1932, 1580);
    water.lineTo(-12, 1580);
    path(c, water, gradient(c, 0, base - 65, 0, base + 362, palette[i + 1], palette[i + 2]));
    const foil = gradient(c, sunX - 712, 0, sunX + 712, 0, '#ffffff05', '#ffffff6a', '#ffffff00');
    path(c, crest, null, foil, 2.5);
  }
}

export function brackets(c, x, y, w, h, color = gold) {
  for (const d of [-1, 1]) {
    const cx = x + d * w / 2;
    const cy = y + d * h / 2;
    path(c, `M${cx} ${cy - 54 * d}V${cy}h${-54 * d}`, null, color, 11);
  }
}

export function headline(c, b, cue, x, width, size, top, bottom, accent = gold, main = cream) {
  const p = out(b, cue, cue + 1.1);
  const q = out(b, cue + 0.35, cue + 1.45);
  group(c, x, 550, 1, 0, p, () => {
    brackets(c, 0, 0, width + 62 * (1 - p), size * 2.35, accent);
    text(c, top, 0, -0.48 * size + 86 * (1 - p), size, main, 940, 'center', -0.04);
    group(c, 0, 0.43 * size + 110 * (1 - q), 1, 0, q, () => {
      text(c, bottom, 0, 0, size * 0.88, accent, 400, 'center', -0.025, 'Script');
    });
  });
}

// Fly a print of the actual editor, keeping gestures in the capture's coordinate space.
export const screenHeight = 941;
export function screen(g, img, pose, action) {
  g.draw((c) => {
    const z = screenHeight / img.height;
    const w = img.width * z;
    const x = 960 - w / 2;
    const y = 540 - screenHeight / 2;
    const r = img.width < img.height ? 32 : 27;
    const rim = gradient(c, x, y, 1920 - x, 1080 - y, '#fff6c7', '#7484b4', '#e6fbff', '#21335c', '#8cd2ff');
    lifted(c, x - 14, y - 12, w + 28, screenHeight + 28, r + 14, rim, 34);
    rect(c, x - 10, y - 9, w + 20, screenHeight + 18, r + 9, '#0f1427');
    clip(c, x, y, w, screenHeight, r, () => {
      c.translate(x, y);
      c.scale(z, z);
      c.drawImage(img, 0, 0);
      action?.(c);
    });
  }, pose);
}

// A perforated ticket carries the final link. Clip the punches out of the silhouette.
export function ticket(c, b, cue) {
  const p = out(b, cue - 0.63, cue + 0.22);
  group(c, 960, 920 + 135 * (1 - p), 0.932, -0.07 * (1 - p), p, () => {
    const paper = new Path2D('M-452 -73H452Q467 -73 467 -58V-19a19 19 0 0 0 0 38V58Q467 73 452 73H-452Q-467 73 -467 58V19a19 19 0 0 0 0 -38V-58Q-467 -73 -452 -73Z');
    path(c, paper, cream);
    for (const x of [-432, 432]) {
      for (let y = -67; y < 66; y += 19) line(c, x, y, x, y + 7, '#c8b796', 3);
    }
    text(c, 'tinyclips.app/mobile', 0, -5, 88, ink, 865, 'center', -0.026);
    glint(c, 454, -68, 74, b, cue);
  });
}

export function tap(c, x, y, t, radius) {
  if (t < 0 || t >= 1) return;
  group(c, x, y, 1, 0, 1 - span(t, 0.26, 1), () => {
    disc(c, 0, 0, radius * (0.6 + out(t, 0, 1)), null, '#ffffff', 4);
    disc(c, 0, 0, radius * (0.6 + out(t, 0, 1)) + 5, null, '#0879f2', 6);
  });
}
