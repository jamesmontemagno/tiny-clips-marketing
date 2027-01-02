import { brackets } from '../release-30/app.js';
import {
  disc,
  ease,
  glow,
  gradient,
  group,
  line,
  mix,
  out,
  path,
  pulse,
  random,
  rect,
  tau,
  text,
  white,
} from '../release-30/draw.js';

const { cues } = window.HYPE_CREATIVE;
export const navy = '#111739',
  orange = '#ff7731',
  gold = '#ffe685';
export function glint(c, x, y, r) {
  if (r < 1) return;
  glow(c, x, y, r * 1.1, r * 1.1, '#ffbc5577');
  group(c, x, y, r, 0, 1, () => path(c, 'M-1 0Q-.08-.02 0-.53Q.04-.055 1 0Q.09.02 0 .53Q-.065.04-1 0', white));
}
function paper(c, points, color, edge, width = 1.56) {
  const p = new Path2D();
  points.forEach(([x, y]) => p.lineTo(x, y));
  p.closePath();
  path(c, p, color, edge, width);
}
// Co-planar wings use the same affine projection as the printed stripes and logo.
// With the center seam flat and the trailing edge notched, the silhouette is a cursor.
export function plane(c, x, y, scale, pitch, bank, fold = 1) {
  group(c, x, y, scale, pitch, 1, () => {
    const a = bank * fold,
      cs = Math.cos(a),
      sn = Math.sin(a);
    const nose = [332, 0],
      inside = mix(0, 19, fold),
      edge = '#192b786b';
    const project = (u, v, w) => [u + 0.49 * (sn * v + cs * w), cs * v - sn * w];
    const tail = project(-266, 0, -180 * fold);
    const near = sn > 0 ? 1 : -1;
    const gutter = gradient(c, -310, 0, 255, 34, '#8079ff', '#3244c7', '#a5caff');
    if (!fold) {
      path(c, 'M332 0L-101-156 -57-53H-266V53H-57L-101 156Z', white, navy, 21);
      return;
    }
    const seam = [project(-266, -inside, 0), project(-266, inside, 0)];
    function wing(s) {
      c.save();
      c.transform(1, 0, 0.49 * s * sn, s * cs, 0, 0);
      const pts = [
        nose,
        [mix(-101, -218, fold), mix(156, 209, fold)],
        [mix(-57, -259, fold), mix(53, 49, fold)],
        [-266, mix(53, inside, fold)],
        [-266, inside],
      ];
      const upper = cs > 0;
      const color = upper
        ? gradient(c, -102, 200, -130, 3, white, '#fffefd', '#cbdcff')
        : gradient(c, -55, 145, -84, 2, '#f1faff', '#aecbff', '#7890ff');
      paper(c, pts, color, fold < 0.3 ? navy : upper ? edge : white, mix(20, 2.18, fold));
      if (fold > 0.9) {
        const stripe = (a, b, color) =>
          paper(
            c,
            [
              [-212 + a, 205 - 0.38 * a],
              [-212 + b, 205 - 0.38 * b],
              [-258 + b, 19 - b * 0.032],
              [-258 + a, 19 - a * 0.032],
            ],
            color
          );
        stripe(4, 27, upper ? '#4054eb' : white);
        stripe(32, 42, '#fa643d');
        if (upper) {
          group(c, -132, 93, 1, -0.14, 1, () => {
            rect(c, -39, -39, 78, 78, 17, gradient(c, -33, -32, 30, 29, '#6041ef', '#157af8'));
            brackets(c, 0, 0, 46, 46, 16, 4.9);
            disc(c, 0, 0, 8, white);
          });
          line(c, -213, 206, 327, 1, white, 3.6);
        }
      }
      c.restore();
    }
    wing(-near);
    if (cs < 0) wing(near);
    for (const s of [-near, near]) paper(c, [nose, project(-266, s * inside, 0), tail], gutter, edge);
    if (cs >= 0) {
      paper(c, [nose, ...seam], gradient(c, -270, -24, -269, 18, '#647fea', '#182067', '#80aaff'));
      wing(near);
    } else line(c, ...tail, ...nose, white, 3);
  });
}

// Same pose on each side of a destination cut. The Tokyo loop runs on a three-beat cycle.
export function pose(i, d) {
  const k = d / 5,
    tr = Math.sin(Math.PI * k) ** 2,
    s = i % 2 ? -1 : 1;
  let x = 705 + 99 * Math.sin(k * tau),
    y = 716 + s * 85 * tr;
  let size = 0.81 - 0.062 * Math.sin(k * tau),
    pitch = -0.39 + 0.19 * s * Math.sin(k * tau),
    bank = 0.88 - 0.46 * tr;
  if (i === 2) {
    const p = ease(d, 2.82, 5);
    x = mix(x, 561, p);
    y = mix(y, 574, p);
    size = mix(size, 0.36, p);
  }
  if (i === 5) {
    const p = ease(d, 0.3, 3.5) * (1 - ease(d, 4.08, 5.49));
    x = mix(x, 827, p);
    y = mix(y, 696, p);
    size = mix(size, 0.336, p);
    pitch = mix(pitch, -0.18, p);
  }
  if (i === 8) {
    const p = ease(d, 0.4, 1.98),
      turn = ((d - 2) * tau) / 3;
    x = mix(x, 784 + 58 * Math.sin(turn), p);
    y = mix(y, 724 + 54 * Math.cos(turn), p);
    size = mix(size, 0.793 + 0.081 * Math.sin(turn), p);
    bank = mix(bank, 0.74, p) + (d < 2 ? 0 : tau * ease((d - 2) % 3, 0, 3));
    pitch = mix(pitch, -0.278 - 0.154 * Math.sin(turn), p);
  }
  return [x, y, size, pitch, bank];
}
export function wake(c, x, y, s, pitch, b) {
  const goldFoil = gradient(c, -36, 0, x - 120, 0, '#ff9554', '#ffd866', white);
  const tipx = x - 247 * s * Math.cos(pitch),
    tipy = y - 247 * s * Math.sin(pitch);
  const drift = 175 * Math.sin(b);
  for (const [i, col, w] of [
    [0, '#9147b132', 92],
    [0, '#ff7b2472', 46],
    [0, goldFoil, 19],
    [0, white, 4.8],
    [1, '#fff6a7d6', 4],
    [-1, '#8cf5fed1', 6],
  ]) {
    path(
      c,
      `M-140 ${y + 172 + 122 * i - drift}Q${tipx * 0.37} ${tipy - Math.tan(pitch) * tipx * 0.63 + i * 28} ${tipx + 110 * s} ${tipy + 90 * s * Math.sin(pitch)}`,
      null,
      col,
      w * s
    );
  }
  glow(c, tipx, tipy, 103 * s, 59 * s, '#ffe885ca');
  for (let j = 0; j < 22; j++) {
    const q = (b / tau + j * 0.187 + 10) % 1;
    const yy = tipy - 0.75 * Math.tan(pitch) * tipx * q + (172 - drift) * q * q * 0.45 + q * 146 * Math.sin(j * 42);
    glint(c, tipx - (tipx + 82) * q, yy, (5 + (j % 4) * 6) * s * Math.sin(q * Math.PI));
  }
}

function breeze(c, i, d) {
  const rng = random(279 + i),
    phase = i === 8 ? d / 3 : d / 5;
  for (let n = 0; n < 37; n++) {
    const r = (rng() + phase + 12) % 1,
      a = rng() * tau,
      hue = i === 7 ? '#ffcee0' : white;
    const x = 951 + Math.cos(a) * (221 + r * r * 1240),
      y = 690 + Math.sin(a) * (125 + 790 * r * r);
    group(c, x, y, r, a, r * 0.79, () => {
      if (i === 7) path(c, 'M-18 0Q7-10 15 8L9 9 11 16Q-5 18-18 0', hue);
      else if (n % 3) line(c, 0, 0, 102 * r, 0, hue, 2.7);
      else disc(c, 0, 0, 5.5, hue);
    });
  }
}

export function scene(c, m, i, d, withPlane = true) {
  m.world.city(c, i, d);
  rect(c, 0, 0, 1920, 1080, 0, gradient(c, 0, 0, 0, 1060, '#06102842', '#11093100', '#11093100', '#24104273'));
  breeze(c, i, d);
  if (!withPlane) return;
  const [x, y, s, p, a] = pose(i, d);
  glow(c, x - 61, 997, 327 * s, 46 * s, i >= 6 ? '#8defff88' : '#25113566');
  wake(c, x, y, s, p, (tau * d) / (i === 8 ? 3 : 5));
  plane(c, x, y, s, p, a);
}

export function mist(c, d, seed) {
  if (Math.abs(d) >= 0.65) return;
  const r = random(seed + 535);
  group(c, 960, 540, 1, seed % 2 ? 0.076 : -0.08, 0.91 * pulse(d, 0, 0.29), () => {
    for (let j = 0; j < 32; j++) {
      const dark = j < 20;
      glow(
        c,
        (r() - 0.5) * 2373 - 2409 * d,
        (r() - 0.5) * 1316,
        533 + 620 * r(),
        178 + r() * 411,
        dark ? '#a5bada' : '#fff4da'
      );
    }
    for (let i = 0; i < 9; i++) glow(c, (r() - 0.5) * 2507 - 2205 * d, (r() - 0.5) * 1080, 683, 2 + 17 * r(), '#fffef095');
  });
}

export function greeting(c, i, d) {
  const { city, hello, label, english, font } = cues.stops[i];
  const show = out(d, 0.08, cues.arrival + 0.64),
    exit = ease(d, 4.37, 5);
  const weight = show * (1 - exit);
  group(c, 0, 0, 1, 0, weight, () => {
    glow(c, 57, 185, 1053, 498, '#0b1646bd');
    const rng = random(i);
    for (let j = 0; j < 4; j++) glint(c, 848 + 294 * rng(), 43 + rng() * 199, 29 * pulse(d, 1 + j * 0.3, 0.52));
  });
  group(c, 111 + (1 - show) * 126 - 192 * exit, 0, 1, 0, weight, () => {
    line(c, 2, 94, 178, 94, '#ffffff6d', 3);
    for (let j = 0; j < 9; j++) disc(c, 2 + j * 22, 94, j === i ? 9 : 5, j === i ? gold : j < i ? white : navy);
    text(c, city.toUpperCase(), 218, 92, 40, white, 740, 'left', 0.091);
    const latin = font === 'DM';
    c.font = `${latin ? 875 : 800} ${latin ? 209 : 162}px ${font}`;
    c.letterSpacing = latin ? '-2px' : '3px';
    c.textAlign = 'left';
    const box = c.measureText(hello),
      y = (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2;
    group(c, -4, 250, Math.min(1, 893 / box.width), -0.023, 1, () => {
      c.lineJoin = 'round';
      c.strokeStyle = '#1617429e';
      c.lineWidth = 8;
      c.strokeText(hello, 0, y + 5);
      c.fillStyle = white;
      c.fillText(hello, 0, y);
    });
    const size = 55;
    c.font = `${latin ? 680 : 800} ${size}px ${font}`;
    c.letterSpacing = '0px';
    const w = c.measureText(label).width + 73;
    rect(c, 0, 381, w, 95, 16, navy);
    if (english !== label) {
      c.font = '570 50px DM';
      const length = c.measureText(english).width + 61;
      rect(c, w - 35, 373, length + 35, 103, 16, navy);
      text(c, english, w + length * 0.5, 420, 50, white, 570, 'center', 0);
    }
    rect(c, 0, 373, w, 95, 16, gradient(c, 0, 373, 131, 449, '#ffed9c', '#ffcf60'));
    text(c, label, w / 2, 417, size, navy, latin ? 680 : 800, 'center', 0, font);
  });
}
