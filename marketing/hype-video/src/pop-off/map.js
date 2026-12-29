import { clip, disc, gradient, group, lifted, line, mix, path, rect, text, white } from '../release-30/draw.js';
import { lensEdge } from '../release-30/capture.js';
import { blue, cross, cyan, dots, gold, ink, loud, paper, pink, pip, plate, star } from './ink.js';

export const cut = 392,
  right = 1400,
  height = 840,
  padding = 46,
  extent = 426;
export const booth = [1252, 149],
  signing = [196, 493],
  stamps = [
    [522, 596],
    [1252, 310],
  ];
// The rectangles are also the footprints and texture coordinates of the pop-up buildings.
const stalls = [
  [446, 161, 175, 106, '18'],
  [446, 290, 175, 106, '19'],
  [446, 420, 131, 83, '20'],
  [702, 48, 164, 89, '40'],
  [890, 48, 164, 89, '41'],
  [1164, 414, 175, 105, '43'],
  [1164, 544, 175, 105, '44'],
  [782, 655, 147, 119, '55'],
  [954, 655, 147, 119, '56'],
];
export const buildings = [
  ...stalls.map(([x, y, w, h], i) => [x, y, w, h, 108 + ((i * 87) % 140), i % 3]),
  [752, 363, 304, 203, 246, 3],
  [1133, 49, 238, 200, 372, 4],
];

function ticket(c) {
  rect(c, 0, 0, cut, 840, 0, ink);
  clip(c, 16, 16, 360, 630, 12, () => {
    rect(c, 16, 16, 360, 630, 0, gold);
    path(c, 'M16 132L376 28V322L16 341Z', pink);
    dots(c, 16, 64, 360, 277, 14, '#1413297a');
    for (const x of [31, 361]) cross(c, x, 321, 12);
    pip(c, 194, 236, 0.81, -0.19);
    group(c, 196, 86, 1, -0.064, 1, () => loud(c, 'INK JAM', 0, 0, 112, white, cyan, 318));
    line(c, 59, 359, 333, 359, ink, 3);
    text(c, 'SIGNING', 196, 421, 29, ink, 830, 'center', 0.086);
    loud(c, '2 PM', 196, 493, 104, ink, null);
    text(c, 'BOOTH 42', 196, 561, 27, ink, 840, 'center', 0.045);
    line(c, 59, 609, 333, 609, ink, 3);
  });
  rect(c, 16, 662, 360, 161, 10, paper);
  text(c, 'CREW CONTACT', 196, 709, 25, ink, 780, 'center', 0.084);
  text(c, 'crew@example.org', 196, 761, 31, ink, 570);
}

function block(c, index, fill) {
  const [x, y, w, h] = buildings[index];
  rect(c, x + 6, y + 9, w, h, 3, ink);
  rect(c, x, y, w, h, 3, ink);
  rect(c, x + 5, y + 5, w - 10, h - 10, 0, fill);
}

function floor(c) {
  ticket(c);
  rect(c, cut, 0, right - cut, 840, 0, paper);
  const grid = new Path2D();
  for (let x = 416; x < 1390; x += 29) for (let y = 29; y < 830; y += 29) grid.rect(x, y, 2.7, 2.7);
  path(c, grid, '#807c8999');
  path(c, 'M580 818H1378V270M414 818V24H1104M420 818H487', null, ink, 6);
  loud(c, 'HALL A', 548, 86, 78, ink, null);
  for (const x of [454, 641]) star(c, x, 82, 18, cyan, 0, 4, 0.26);
  stalls.forEach(([x, y, w, h, num], i) => {
    block(c, i, ['#a3e8fb', '#b6acfc', '#ffc1d6'][i % 3]);
    line(c, x + 16, y + 14, x + w - 16, y + 14, paper, 3);
    loud(c, num, x + w / 2, y + h / 2 + 4, 55, ink, null);
    rect(c, x + w / 2 - 23, y + h - 7, 46, 11, 2, paper, ink, 3);
  });
  block(c, stalls.length, pink);
  dots(c, 761, 372, 287, 184, 13, '#7409489e');
  for (const sign of [-1, 1])
    group(c, 904, 465, 1, 0, 1, () => {
      c.scale(sign, 1);
      path(c, 'M94-51L131-67L105-9L129-19L81 58L96 9L76 18Z', gold, ink, 4);
    });
  loud(c, 'Main', 904, 427, 57, white, null);
  loud(c, 'Stage', 904, 489, 75, white, blue);
  block(c, stalls.length + 1, gold);
  dots(c, 1140, 84, 222, 157, 14, '#fe682a92');
  text(c, 'BOOTH', 1252, 86, 30, ink, 905, 'center', 0.105);
  loud(c, '42', 1252, 166, 141, paper, pink);
  group(c, 551, 736, 1, 0, 1, () => {
    path(c, 'M-113-28H-37L0-56L37-28H113V35H-113Z', ink);
    text(c, 'ENTRANCE', 0, 2, 34, white, 785, 'center', 0.004);
    for (const y of [53, 73]) path(c, `M-33 ${y + 16}l33-16 33 16`, null, ink, 5);
  });
  group(c, 1252, 738, 1, 0, 1, () => {
    rect(c, -88, -37, 176, 74, 37, null, ink, 4);
    path(c, 'M-60-8h25v14q-1 11-12 10q-12 0-13-10zM-36-5q21-2 1 14M-48-24v8', null, ink, 3);
    text(c, 'CAFE', 23, 0, 26, ink, 825, 'center', 0.04);
  });
}

export function makeMap(scale) {
  return plate(right, height, scale, floor);
}

export function map(c, img, masked = false) {
  c.drawImage(img, 0, 0, right, height);
  if (masked) rect(c, 38, 735, 316, 58, 0, 'black');
}

export function stamp(c, i, size = 1) {
  if (size <= 0) return;
  group(c, ...stamps[i], size, 0, 1, () => {
    disc(c, 0, 0, 53, '#c91752', white, 5);
    text(c, String(i + 1), 0, 0, 68, white, 780);
  });
}

// Quad-bezier tangent and normal drive both the tapered silhouette and the draggable midpoint.
export function routePoint(p, bend) {
  const x = 601 + 494 * p - 400 * bend * p * (1 - p),
    y = 606 - 386 * p - 375 * bend * p * (1 - p);
  const a = Math.atan2(-386 - 375 * bend * (1 - 2 * p), 494 - 400 * bend * (1 - 2 * p));
  return [x, y, Math.cos(a), Math.sin(a)];
}
export function arrow(c, p = 1, bend = 1) {
  if (!p) return;
  const s = Math.min(1, p * 6);
  const [x, y] = routePoint(p, bend),
    end = p - 0.124 * s;
  const shape = new Path2D();
  function side(f, w) {
    const [x, y, u, v] = routePoint(end * f, bend);
    shape.lineTo(x - v * w * s, y + u * w * s);
  }
  for (let i = 0; i <= 32; i++) side(i / 32, 6 + (21 * i) / 32);
  side(1, 66);
  shape.lineTo(x, y);
  side(1, -66);
  for (let i = 32; i >= 0; i--) side(i / 32, -6 - (21 * i) / 32);
  shape.closePath();
  path(c, shape, gradient(c, 601, 606, x, y, '#ea2866', '#ffbc15'), ink, 7 * s);
}

export function lens(c, img, x = signing[0], y = signing[1], p = 1) {
  if (p < 0.1) return;
  const r = 181 * p;
  lifted(c, x - r, y - r, 2 * r, 2 * r, r, ink, 29);
  clip(c, x - r, y - r, 2 * r, 2 * r, r, () =>
    group(c, x, y, 1 + 0.57 * p, 0, 1, () => {
      c.translate(-x, -y);
      map(c, img, true);
    })
  );
  lensEdge(c, x, y, r);
}

export function callout(c, p, drag) {
  const x = mix(1104, 1630, drag),
    y = mix(513, 315, drag);
  if (p > 0)
    group(c, x, y, p, 0, 1, () => {
      const rx = 187,
        ry = 145;
      const tx = mix(1187, 1349, drag) - x,
        ty = 228 - y;
      const angle = Math.atan2(ty / ry, tx / rx);
      const body = new Path2D();
      body.ellipse(0, 0, rx, ry, 0, angle + 0.19, angle + Math.PI * 2 - 0.19);
      body.lineTo(tx, ty);
      body.closePath();
      path(c, body, gold, ink, 13);
      text(c, 'Meet us', 0, -41, 73, ink, 800);
      text(c, 'here!', 0, 42, 73, ink, 800);
    });
  return [x, y];
}

export function canvasStyle(c, extra) {
  const w = right + padding * 2 + extra;
  rect(c, -padding, -padding, w, height + 2 * padding, 0, gradient(c, 0, 880, 1530, 40, '#267eff', '#9c27d5'));
}
export const starX = 1065,
  starY = 211;
export function badge(c, p = 1) {
  if (p > 0) star(c, starX, starY, 63 * p, gold, 0);
}

export function prints(scale, img) {
  const directions = plate(right - cut, height, scale, (c) => {
    c.translate(-cut, 0);
    map(c, img);
    stamp(c, 0);
    stamp(c, 1);
    arrow(c);
  });
  const time = plate(right, height, scale, (c) => {
    map(c, img, true);
    lens(c, img);
  });
  const invite = plate(right + padding * 2 + extent, height + padding * 2, scale, (c) => {
    c.translate(padding, padding);
    canvasStyle(c, extent);
    map(c, img, true);
    badge(c);
    callout(c, 1, 1);
  });
  return [directions, time, invite];
}
