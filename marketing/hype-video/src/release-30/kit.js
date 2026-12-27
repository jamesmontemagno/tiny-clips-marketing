import {
  clip,
  disc,
  ease,
  glow,
  gradient,
  group,
  heading,
  ink,
  lifted,
  line,
  mix,
  out,
  path,
  pulse,
  rect,
  symbol,
  text,
  white,
} from './draw.js';
import { cursor, ripple } from './app.js';
import { caption, words } from './studio.js';

function nightMode(c, video, x, y, w, t, night, showCaption) {
  group(c, x, y, w / 1920, 0, 1, () => {
    video.view(c, 0, 0, 1920, 1080, t, night);
    cursor(c, 1770, 137, 86);
    if (showCaption) caption(c, words);
  });
}

function bound(c, left, pos, arrived) {
  group(c, pos, 356, 1, 0, arrived, () => {
    rect(c, -97, -46, 194, 72, 19, '#3155db');
    path(c, 'M-14 26L0 39L14 26', '#3155db');
    text(c, left ? 'In  00:02' : 'Out  00:06', 0, -10, 30, white, 565);
    line(c, 0, 31, 0, 110, '#3155db', 4);
  });
}

export function highlight(g, { video }, b, t) {
  const settle = out(b, 96, 97.6),
    peak = out(b, 100.83, 102.38),
    exit = ease(b, 103.24, 104.52);
  g.begin(t, 1 - 0.62 * exit, 0.61);
  g.draw(
    (c) => {
      heading(c, 'Save a Highlight.', 960, 158, 134, ink, settle);
      const start = ease(b, 97.14, 98.45),
        end = ease(b, 98.71, 100.01);
      const sx = mix(140, 550, start),
        ex = mix(1780, 1370, end);
      group(c, 46 * (1 - settle), 0, 1, 0, settle, () => {
        symbol(c, 'layers', 168, 348, 45, '#4050a5');
        text(c, 'Step 2', 216, 321, 28, '#36458b', 520, 'left');
        text(c, 'Quick demo', 216, 363, 35, ink, 600, 'left');
        text(c, '00:08', 1780, 353, 34, ink, 520, 'right');
        for (let i = 0; i <= 120; i++) {
          const x = 140 + (1640 * i) / 120;
          line(c, x, i % 15 ? 441 : 423, x, 449, '#13285e85', i % 15 ? 1.7 : 2.6);
        }
        bound(c, true, sx, out(b, 98.11, 98.87));
        bound(c, false, ex, out(b, 99.48, 100.2));
      });
      group(c, 28 * (1 - settle), 561, 1, 0, 1, () => {
        lifted(c, 140, -95, 1640, 231, 14, '#263875', 35, white);
        clip(c, 140, -95, 1640, 231, 14, () => {
          for (let i = 0; i < 4; i++)
            nightMode(c, video, 140 + i * 410, -95, 410, 0.35 + i * 1.42, i >= 2 ? 1 : 0, i === 1 || i === 2);
          rect(c, 140, -95, sx - 140, 231, 0, '#131b51af');
          rect(c, ex, -95, 1780 - ex, 231, 0, '#131b51af');
        });
        const drawClip = () => {
          rect(c, sx, -95, ex - sx, 231, 12, null, '#324fdb', 15);
          for (const x of [sx, ex]) {
            rect(c, x - 15, -102, 30, 246, 9, '#3957de');
            rect(c, x - 3, -11, 6, 60, 3, white);
          }
        };
        if (!peak) drawClip();
        else
          group(c, 960, -12 * peak, 1 + 0.18 * peak, 0.015 * peak, 1, () => {
            c.translate(-960, 0);
            lifted(c, 550, -95, 820, 231, 5, ink, 64 * peak);
            nightMode(c, video, 550, -95, 410, 1.77, 0, true);
            nightMode(c, video, 960, -95, 410, 3.19, 1, true);
            drawClip();
          });
      });
      const label = out(b, 98, 99.46);
      group(c, 960, 861 + 131 * (1 - label), 1, 0, label, () => {
        lifted(c, -407, -69, 814, 138, 27, white, 32);
        symbol(c, 'flag', -338, 0, 47, '#4154d0', 1.78, true);
        text(c, 'Night mode', -283, -1, 47, ink, 550, 'left');
        rect(c, 20, -50, 367, 100, 20, '#3155db');
        if (b < 100.81) text(c, 'Save highlight', 203, 0, 40, white, 540);
        else {
          symbol(c, 'tick', 134, 3, 43, white, 2.4);
          text(c, 'Saved', 227, 0, 42);
        }
        const arrive = out(b, 99.5, 100.75);
        ripple(c, 326, 23, b, 100.75, '#adbeff');
        group(c, 326 + 211 * (1 - arrive) + 112 * peak, 23 + 112 * (1 - arrive) + 74 * peak, 1, 0, arrive * (1 - peak), () =>
          cursor(c, 0, 0, 77, false, pulse(b, 100.75, 0.16))
        );
      });
    },
    { scale: 1 + 0.73 * (1 - settle) + 0.34 * exit, a: 1 - exit }
  );
  g.end(0.058 * (1 - settle) + 0.041 * exit);
}

const files = [
  { code: 'SRT', name: 'Subtitles', color: '#6854b9' },
  { code: 'GIF', name: 'Highlight', color: '#036b87' },
  { code: 'MP4', name: 'Video', color: '#2c4cbc' },
  { code: 'PNG', name: 'Still', color: '#c0334b' },
  { code: 'TXT', name: 'Chapters', color: '#7243b7' },
];
function file(c, video, i, t, shine) {
  const { code, name, color } = files[i];
  const sheet = 'M-162 -174Q-162 -219 -118 -219H73L162 -130V174Q162 219 117 219H-117Q-162 219 -162 174Z';
  const m = c.getTransform(),
    d = Math.hypot(m.a, m.b);
  c.shadowColor = '#00052885';
  c.shadowBlur = 53 * d;
  c.shadowOffsetY = 37 * d;
  path(c, sheet, gradient(c, 40, -214, -50, 219, white, white, '#d2d8fd'), white, 2.3);
  c.shadowBlur = 11 * d;
  c.shadowOffsetY = 8 * d;
  c.shadowColor = '#2a378552';
  path(c, 'M73 -219L162 -130H95Q73 -130 73 -151Z', gradient(c, 85, -148, 113, -175, '#fdfeff', '#d2def8'));
  c.shadowColor = 'transparent';
  text(c, code, -125, -146, 69, color, 710, 'left');
  text(c, name, 0, 154, 47, ink, 600);
  const body = gradient(c, 0, -93, 0, 97, `${color}1c`, `${color}0a`);
  if (i === 0) {
    rect(c, -144, -89, 288, 190, 19, body);
    symbol(c, 'captions', 0, -16, 98, color, 1.6);
    text(c, words, 0, 60, 23, color);
  } else if (i === 4) {
    rect(c, -144, -89, 288, 190, 19, body);
    ['Intro', 'Quick demo', 'Recap'].forEach((chapter, j) => {
      text(c, ['00:00', '00:04', '00:12'][j], -119, 5 + (j - 1) * 55, 24, color, 665, 'left');
      text(c, chapter, -31, 5 + (j - 1) * 55, 26, ink, 560, 'left');
    });
  } else {
    clip(c, -162, -89, 324, 183, 0, () => {
      const night = i === 3 ? 0 : i === 2 ? 1 : ease((t + 1.75) % 4, 1.8, 2.2);
      nightMode(c, video, -162, -89, 324, i === 3 ? 4 : t, night, i === 2);
      if (i !== 3) {
        disc(c, 0, 2, 39, '#0c1846b4', '#ffffffb1', 1.8);
        symbol(c, i === 2 ? 'play' : 'loop', 0, 2, 38, white, 1.96, i === 2);
      }
    });
  }
  const x = 730 * shine - 360;
  path(c, sheet, gradient(c, x - 72, -30, x + 72, 18, '#ffffff00', '#fff8d548', '#ffffff00'));
}

export function kit(g, { video }, b, t) {
  const enter = out(b, 104, 105.45),
    close = ease(b, 114.48, 116.21);
  g.begin(t, 0, 1.1);
  g.draw(
    (c) => {
      group(c, 0, -151 * close, 1, 0, 1 - close, () => {
        heading(c, 'Export a Demo Kit.', 960, 199, 139, white, enter);
      });
      glow(c, 960, 660, 946, 489, '#3549e97d');
      glow(c, 960, 970, 884, 36, '#8ab3ff4d');
      for (const i of [0, 4, 1, 3, 2]) {
        const side = i - 2,
          dist = Math.abs(side);
        const rise = dist ? 104 + dist * 1.36 + 0.44 * (i > 2) : 103.55;
        const pop = out(b, rise, rise + 2.53) * (1 - close);
        const unfold = (0.94 + 0.014 * (b - 108)) * pop;
        const x = 960 + side * (375 - 15 * dist) * unfold;
        const y = 596 + dist ** 2 * 25 * pop + 59 * (1 - pop) + 7 * Math.sin(t * 3 + side * 2.5);
        const z = 1.14 - 0.142 * dist;
        group(c, x, y, z * (0.72 + 0.28 * pop), (0.099 * side + 0.022 * Math.sin(t * 1.7)) * pop, pop, () => {
          file(c, video, i, t, ease(b, 108.6 + i * 0.51, 111.9 + i * 0.51));
        });
      }
    },
    { scale: 1 + 0.22 * (1 - enter), ry: -0.12 * (1 - enter) }
  );
  if (close > 0.1) g.logo(960, 598, 246 + 318 * close, 0.06, -1.64 * (1 - close) - 0.28, -0.077, 2 * close - 1, close);
  g.end(0.04 * (1 - enter) + 0.04 * pulse(b, 115.4, 0.26), 0, 0, 0.12 * (1 - enter));
}
