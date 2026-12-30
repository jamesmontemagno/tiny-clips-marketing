import { cursor } from '../release-30/app.js';
import {
  disc,
  ease,
  glow,
  gradient,
  group,
  line,
  mix,
  path,
  pulse,
  random,
  rect,
  tau,
  text,
  white,
} from '../release-30/draw.js';
import { caption } from '../release-30/studio.js';
import { key, model } from './works.js';
import { watchmaker } from './watchmaker.js';

export const gold = '#fac576',
  dark = '#091723',
  frost = '#66e7f1';
export const words = 'Turn the key.';
export function gild(c, label, x, y, size, align = 'center') {
  text(
    c,
    label,
    x,
    y,
    size,
    gradient(c, 0, y - size * 0.46, 0, y + size * 0.48, '#ffd17c', '#fff5cb', '#ffb154'),
    400,
    align,
    0,
    'Engraving'
  );
}
export function plate(width, paint) {
  const canvas = new OffscreenCanvas(width, (width * 9) / 16);
  const c = canvas.getContext('2d');
  c.scale(width / 1920, width / 1920);
  paint(c);
  return canvas.transferToImageBitmap();
}
export function glint(c, x, y, r) {
  if (r < 1) return;
  group(c, x, y, r, 0, 1, () => {
    glow(c, 0, 0, 1, 1, '#ffd26db3');
    glow(c, 0, 0, 3.4, 0.09, '#ffe480ad');
    path(c, 'M-1 0Q0 0 0-.61Q0 0 1 0Q0 0 0 .61Q0 0-1 0', white);
    disc(c, 0, 0, 0.088, white);
  });
}
export function motes(c, d, radius = 1) {
  const r = random(3297);
  for (let i = 0; i < 136; i++) {
    const z = r() ** 2,
      phase = d * Math.PI + 24 * r();
    const x = r() * 2020 - 50 + z * 38 * Math.sin(phase),
      y = 1080 * r() + z * 47 * Math.cos(phase);
    const size = radius * (0.72 + z * 4.85);
    const color = i % 4 ? '#ffce71' : '#74edff';
    if (z > 0.6) glow(c, x, y, size * 6, size * 6, `${color}44`);
    disc(c, x, y, size, color + (z > 0.7 ? '42' : 'ab'));
  }
}
export function dial(c, x, y, r, color) {
  disc(c, x, y, r, null, color, 1.8);
  disc(c, x, y, r * 0.994, null, color, 1);
  const marks = new Path2D();
  for (let i = 0; i < 120; i++) {
    const u = r * Math.cos((tau * i) / 120),
      v = r * Math.sin((tau * i) / 120),
      len = i % 5 ? 0.977 : 0.951;
    marks.moveTo(x + u, y + v);
    marks.lineTo(x + len * u, y + len * v);
  }
  path(c, marks, null, color, 2.1);
}

export function makeLab(width) {
  return plate(width, (c) => {
    rect(c, 0, 0, 1920, 1080, 0, '#061520');
    glow(c, 892, 456, 999, 783, '#136b78');
    glow(c, 1159, 70, 493, 590, '#4ca8ac6f');
    glow(c, 105, 1072, 545, 483, '#a66a394f');
    for (let i = 0; i < 3; i++) group(c, 1041 + 63 * i, 93, 1, 0.4, 1, () => glow(c, 0, 0, 75 - i * 16, 988, '#82eeff15'));
    for (const y of [465, 618]) line(c, 124, y, 1796, y, '#94e6ff28', 1.6);
    dial(c, 960, 536, 479, '#fada9971');
    disc(c, 960, 536, 432, null, '#fada9945', 2);
    for (const i of [-1, 1]) {
      disc(c, 960 + i * 166, 536, 267, null, '#fada993d', 1.4);
      for (let j = 0; j < 13; j++) {
        const x = 960 + 643 * i;
        line(c, x, 288 + j * 24, x + (j % 4 ? 20 : 64) * i, 288 + j * 24, '#a3dfdb99', 2);
      }
    }
    rect(c, 39, 38, 1842, 1004, 15, null, '#fff0b747', 2);
    for (const x of [39, 1881]) for (const y of [38, 1042]) disc(c, x, y, 6, gold);
    group(c, 132, 107, 1, -0.6, 1, () => {
      for (let j = 0; j < 4; j++) path(c, `M-36 ${-15 + j * 13}h${71 - j * 17}l9 -9h-${72 - j * 17}Z`, gold);
    });
    text(c, 'AVIARY', 192, 102, 41, white, 570, 'left', 0.17);
    text(c, 'N\u00ba 07', 1816, 102, 38, gold, 490, 'right', 0.11);
    text(c, 'Hummingbird', 105, 934, 67, white, 400, 'left', 0, 'Engraving');
  });
}

function studioScreen(c, media, d, z = 1, dx = 0, dy = 0, pointer = false) {
  const hover = ease(d, 1.33, 2.37),
    light = pulse(d, 1, 0.74) * (1 - hover);
  function project(fn) {
    group(c, 960 + dx, 540 + dy, z, 0, 1, () => {
      c.translate(-960, -540);
      fn();
    });
  }
  project(() => {
    c.drawImage(media.lab, 0, 0, 1920, 1080);
    motes(c, d, 0.78);
    glow(c, 975, 901, 420 + hover * 84, 46, '#010616a2');
    if (hover)
      group(c, 0, 0, 1, 0, hover, () => {
        glow(c, 989, 566, 608, 478, '#57fff97b');
        for (let j = 0; j < 3; j++) {
          const p = (d + j / 3) % 1;
          group(c, 959, 945, 1, 0, Math.sin(p * Math.PI), () => {
            c.scale(1, 0.086);
            disc(c, 0, 0, 148 + p * 276, null, '#82eeffe3', 10);
          });
        }
        const rng = random(41);
        for (let i = 0; i < 108; i++) {
          const a = tau * rng(),
            p = (d * 0.5 + rng()) % 1;
          const r = 272 + 218 * p,
            u = 960 + r * Math.cos(a + 0.73 * p),
            v = 541 + r * 0.91 * Math.sin(a + 0.73 * p);
          const size = 3.5 * Math.sin(Math.PI * p);
          if (i % 11 === 0) glint(c, u, v, 7 * size);
          else
            group(c, u, v, 1, a + 0.73 * p + 0.9, Math.sin(Math.PI * p) * 0.72, () =>
              line(c, 0, 0, -5 * size, 0, i % 3 ? gold : frost, size)
            );
        }
      });
    glow(c, ...key, 277, 277, '#ffba4077');
    if (light)
      group(c, 0, 0, 1, 0, light, () => {
        glow(c, ...key, 385, 385, '#ffa842ba');
        for (let i = 0; i < 4; i++) disc(c, ...key, 159 + i * 48 + 41 * Math.sin(d * 4 + i), null, '#ffe7aa6a', 3);
      });
    disc(c, ...key, 141, '#111920', '#e1c6a08a', 3);
  });
  c.drawImage(model(media.metal, d, true, z, dx, dy), 0, 0, 1920, 1080);
  project(() => {
    text(c, 'WIND', key[0] + 5, 971, 44, gold, 760, 'center', 0.116);
    glint(c, 1587, 738, 36 * pulse(d, -0.6, 0.7) + light * 58);
    glint(c, 964, 526, 93 * pulse(d, 1.78, 0.21));
    if (pointer) {
      const away = 1 - ease(d, -1.58, -0.22) + ease(d, 0.62, 2.46);
      cursor(c, 1696 + 81 * away, 812 - 271 * away, 64, false, pulse(d, 0, 0.17));
    }
  });
}

export const pauseTime = -0.44;
export function still(c, media, z = 1, x = 0, y = 0) {
  studioScreen(c, media, pauseTime, z, x, y);
}
export const zoomAt = (d) => ease(d, -1.78, -0.49) * (1 - ease(d, 0.6, 1.63));
export function take(c, media, d, { camera = 1, zoom = 0, sub = false, webcam = true } = {}) {
  const z = 1 + 1.38 * zoom;
  studioScreen(c, media, d, z, -1266 * zoom, -731 * zoom, true);
  if (webcam) watchmaker(c, mix(key[0], 246, camera), mix(key[1], 244, camera), 224, d);
  if (sub && d < 1.52) caption(c, words);
}
