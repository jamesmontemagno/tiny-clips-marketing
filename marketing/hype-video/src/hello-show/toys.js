import { ease, mix, pulse, tau } from '../release-30/draw.js';

export const navy = '#26195d',
  cream = '#fff7df',
  yellow = '#ffda3d',
  blue = '#5539e8',
  red = '#fb3264',
  mint = '#24dbbd';
const { cast, song, cues } = window.HYPE_CREATIVE;
const parts = cast.map((s, i) => song.filter((note) => note.i === i));

function expression(i, b) {
  const beat = b - cast[i].start;
  // Legato notes overlap. Crossfade the vowels rather than dropping the previous note early.
  let open = 0,
    width = 0,
    weight = 0;
  for (const { at, len, v } of parts[i]) {
    if (b < at - 0.088 || b > at + len + 0.08) continue;
    const env = ease(b, at - 0.088, at + 0.118) * (1 - ease(b, at + len - 0.134, at + len + 0.08));
    weight += env;
    open += env * [1, 0.95, 0.54, 0.68][v];
    width += env * [0.27, 0.156, 0.31, 0.125][v];
  }
  const blink =
    b > 85.8 ? pulse(b, 88, 0.13) : beat < 4 ? pulse(beat, i % 2 ? 0.91 : 2.74, 0.198) : pulse((b + 0.43 * i) % 4, 1.72, 0.1);
  return [open / Math.max(1, weight), weight ? width / weight : 0.22, blink];
}

function crown(i, part, head, color, hop) {
  const at = (...args) => part(head, ...args);
  const tuft = (x, y, tilt) => {
    at('#138563', x, y, -10, 58, 99, 27, tilt);
    at('#70e939', x, y - 6, 15, 55, 92, 22, tilt);
    at('#309e56', x, y, 33, 7, 71, 7, tilt);
  };
  for (const s of [-1, 1]) {
    if (i === 0) {
      at(navy, 216 * s, -92, -16, 29, 147, 30, -16 * s, 0.55);
      at(navy, 234 * s, 3, 3, 56, 118, 127, 0, 0.72);
      at(mint, 278 * s, -5, 6, 49, 110, 108, 0, 0.82);
      at(yellow, 292 * s, -12, 93, 12, 62, 22, 0, 0.61);
    }
    if (i === 1) {
      const stem = head.translate(s * 116, -133).rotate(s * (21 + 6 * hop));
      part(stem, navy, 0, -74, 0, 16, 121, 16, 0, 0.66);
      part(stem, color, 0, -182, 0, 61, 58, 60);
      part(stem, yellow, 0, -135, 0, 29, 20, 30);
    }
    if (i === 2) {
      for (let j = 0; j < 4; j++) {
        const d = (j + 0.5) * 0.66 * s;
        at(j % 2 ? '#ff638e' : '#ff3473', Math.sin(d) * 233, -Math.cos(d) * 206, -16, 82, 104, 57, (d * 180) / Math.PI, 0.78);
      }
    }
    if (i === 3) {
      at(color, 147 * s, -150, -22, 95, 100, 81);
      at('#fcf384', 148 * s, -161, 32, 62, 67, 44);
      at('#c3339f', 54 * s, 207, 112, 59, 47, 40, -s * 20, 0.7);
    }
    if (i === 4) {
      if (s === 1) at('#603358', -6, -252, 0, 15, 88, 14, -11);
      tuft(s * 64, -248, s * 59);
    }
    if (i === 5) {
      at(yellow, 140 * s, -165, 0, 77, 89, 73, 12 * s);
      const glass = head.translate(106 * s, -21, 208).rotate(0, 15 * s, 0);
      for (let j = 0; j < 16; j++) {
        const a = (j * tau) / 16;
        part(glass, '#e63b53', 79 * Math.cos(a), 79 * Math.sin(a), 0, 11, 22, 10, (j * 360) / 16, 0.72);
      }
      at(red, s * 194, -22, 155, 27, 9, 39, 0, 0.58);
    }
    if (i === 6) {
      for (let j = 0; j < 3; j++) {
        const d = j - 1;
        at(red, (271 - d * d * 20) * s, 82 * d, -8, 109, 43, 40, 38 * d * s, 0.82);
        at('#ffbb55', (346 - d * d * 36) * s, 128 * d, 0, 36, 39, 39);
      }
    }
    if (i === 7) {
      at(cream, 202 * s, -135, -27, 95, 105, 102);
      at(cream, 145 * s, -208, 0, 101, 103, 105);
      at(cream, 62 * s, -209, 48, 108, 129, 105);
      at(cream, 208 * s, 76, -10, 59, 64, 63);
    }
    if (i === 8) {
      const ear = head.translate(85 * s, -133, 3).rotate(s * (14 + 11 * hop));
      part(ear, color, 0, -105, 0, 66, 133, 48, 0, 0.78);
      part(ear, '#ff92ad', 0, -114, 26, 40, 109, 29, 0, 0.77);
    }
  }
  if (i === 0) {
    at(navy, 0, -192, -19, 212, 48, 58, 0, 0.52);
    at(color, 0, -208, 66, 54, 83, 62, -34);
    at(color, 53, -198, 66, 41, 56, 47, 6);
  }
  if (i === 3) at('#eb5ac3', 0, 207, 134, 34, 33, 35, 0, 0.69);
  if (i === 4) at('#603358', -16, -324, 0, 19, 19, 17);
  if (i === 5) at('#e63b53', 0, -24, 228, 30, 9, 10, 0, 0.58);
  if (i === 6) for (let j = -1; j <= 1; j++) at(color, 64 * j, -211, 21, 36, 45, 37, j * 27);
  if (i === 1 || i === 8) {
    at(i === 8 ? blue : cream, 0, -151, 2, 233, 31, 193, 0, 0.64);
    at(i === 8 ? mint : red, 0, -160, 4, 236, 8, 198, 0, 0.65);
  }
  if ([2, 6, 7].includes(i)) {
    const star = (i === 2 ? head.translate(197, -194, 86) : head.translate(153, -146, 164)).rotate(12);
    for (let j = 0; j < 5; j++) part(star.rotate(72 * j), yellow, 0, -25, 0, 22, 35, 16);
    part(star, '#ff894b', 0, 0, 18, 18, 18, 12);
  }
}

export function singer(part, i, b, x, y, s, spin = 0, loop = false) {
  const color = cast[i].body,
    phase = b - cast[i].start,
    hook = b >= cues.chorus;
  const q = hook ? phase + 0.16 * i : phase;
  const song = loop ? [0.5 + 0.46 * Math.cos(Math.PI * q), 0.244, 0.97 * pulse((q + 1) % 2, 1.24, 0.13)] : expression(i, b);
  const hop = Math.cos(tau * q),
    lean = Math.sin(Math.PI * q),
    side = i % 2 ? -1 : 1,
    swing = Math.cos(Math.PI * q);
  const jump = Math.max(0, 0.44 + hop) * (i === 8 || i === 1 ? 41 : 24);
  const bow = ease(b, cues.bow + 0.45, cues.bow + 0.86) * (1 - ease(b, cues.bow + 1.05, cues.bow + 1.66));
  const base = new DOMMatrix().translate(x, y).scale(s, s, s);
  const root = base.translate(31 * lean, -jump).rotate(0, spin + 10 * swing, 5.3 * lean);
  const body = root.translate(0, 40 * bow).rotate(-14 * bow, 0, 0);
  const head = body
    .translate(0, 15 - 17 * song[0])
    .rotate(9 * song[0] - 2 + 5 * hop - 16 * bow, 6 * side, 4.1 * swing)
    .scale(1 - 0.033 * hop, 1 + 0.046 * hop, 1);
  part(body, color, 0, 200, -7, 139, 102, 110, 0, 0.7);
  part(body, cream, 0, 226, 78, 99, 69, 42);
  part(body, blue, 0, 256, 118, 32, 32, 14, 0, 0.52, 3);
  for (const k of [-1, 1]) {
    const foot = root.translate(k * (91 + (26 * jump) / 58), 322 - 40 * Math.max(0, k * lean), 44).rotate(-k * jump * 0.48);
    const laces = i % 2 ? yellow : mint;
    part(foot, navy, 0, -1, 0, 74, 59, 92, 0, 0.72);
    part(foot, cream, 0, 45, 3, 75, 21, 91, 0, 0.51);
    for (let r = 0; r < 2; r++) part(foot, laces, 0, r * 17 - 17, 90, 42, 6, 5, 0, 0.64);
    const reach = side === k ? [69, 55, 48, 52, 71, 53, 33, 67, 58][i] + 14 * hop : 29 + 14 * lean;
    const bothUp = (i === 6 ? 47 : i === 0 || i === 2 ? 60 : 74) - 9 * hop;
    const wave = mix(reach, bothUp, hook ? ease(b, cues.end + 2, cues.bow) : 0);
    const arm = body.translate(k * 126, 189, 9).rotate(-k * wave);
    part(arm, color, k * 87, 70, 4, 153, 51, 45, k * 28);
    part(arm, navy, 184 * k, 124, 21, 20, 57, 54, k * 28, 0.76);
    part(arm, cream, 219 * k, 147, 29, 63, 59, 58);
    part(arm, cream, 211 * k, 103, 49, 25, 32, 27, k * 25);
  }
  part(head, color, 0, 0, 0, 241, 210, 215, 0, [0.69, 0.67, 1, 0.82, 0.99, 0.81, 0.92, 0.88, 0.78][i], 1, song);
  crown(i, part, head, color, hop);
}

export function mic(part, x, y, s, dir, b) {
  const frame = new DOMMatrix().translate(x, y, 315 * s).scale(s, s, s);
  part(frame, navy, 0, -8, 0, 97, 23, 41, 0, 0.65);
  part(frame, '#aaa2c2', 0, -18, 3, 84, 18, 43, 0, 0.77, 2);
  part(frame, navy, 0, -153, 0, 13, 139, 13, 0, 0.58);
  part(frame, yellow, 0, -83, 4, 21, 29, 20, 0, 0.65);
  const root = frame.translate(0, -296, 2).rotate(dir * (19 + 4 * Math.cos(Math.PI * b)));
  part(root, navy, 0, 43, 0, 69, 57, 26, 0, 0.59);
  part(root, '#c4c8ff', 0, -4, 16, 60, 80, 48, 0, 0.64, 2);
  for (let j = -2; j <= 2; j++) part(root, navy, 0, -9 + j * 17, 60, 42, 5, 7, 0, 0.48);
  part(root, red, 0, 47, 65, 11, 11, 7);
  for (const k of [-1, 1]) part(root, yellow, k * 68, 23, 9, 12, 17, 23);
}
