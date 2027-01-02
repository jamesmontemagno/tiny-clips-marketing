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
import { blue, cream, mic, mint, navy, red, singer, yellow } from './toys.js';

const { cast, cues } = window.HYPE_CREATIVE;
const palette = [mint, cream, yellow, blue, red];

export function sparkle(c, x, y, r) {
  if (r < 1) return;
  group(c, x, y, r, 0, 1, () => path(c, 'M-.87 0Q0-.04 0-1Q0-.04 .87 0Q0 .02 0 1Q0 .02-.87 0', white));
}
function note(c, x, y, s, color, angle, flag = true) {
  const stem = 'M11 28V-61Q20-46 41-38Q54-32 52-11Q48-21 11-27';
  group(c, x, y, s, angle, 1, () => {
    for (const [dy, shade] of [
      [10, '#312563ae'],
      [0, color],
    ]) {
      group(c, 0, dy, 1, 0, 1, () => {
        if (flag) path(c, stem, shade, shade, 17);
        else line(c, 11, 28, 11, -54, shade, 17);
        group(c, -13, 31, 1, -0.32, 1, () => rect(c, -32, -25, 64, 50, 25, shade));
      });
    }
    path(c, 'M-32 26Q-26 17-14 17', null, '#ffffffc6', 5);
    line(c, 7, -52, 7, -15, '#ffffffb1', 3);
  });
}
export function sprinkle(c, x, y, w, h, b, seed = 34) {
  const rng = random(seed);
  for (let j = 0; j < 31; j++) {
    const a = rng() * tau,
      r = 0.87 + 0.35 * rng();
    const px = x + w * r * Math.cos(a) + 16 * Math.sin(b * 0.71 + j),
      py = y + h * r * Math.sin(a) + 31 * Math.sin(b * 0.85 + j);
    const size = 17 + rng() * 13,
      color = palette[j % 5];
    if (j % 4 === 0) sparkle(c, px, py, (0.71 + 0.41 * Math.sin(j + b * 1.37)) * size * 1.49);
    else
      group(c, px, py, size, b * 0.62 + a, 1, () => {
        c.scale(0.62 + 0.37 * Math.cos(b * 2 + j), 1);
        rect(c, -0.31, -0.65, 0.62, 1.5, 0.22, gradient(c, -0.28, -0.58, 0.44, 0.58, cream, color, color, navy));
      });
  }
}

// Set optical center from the actual ink bounds. Kana and Hangul don't use DM's cap line.
export function candy(c, label, x, y, size, limit, font = 'DM', color = cream) {
  c.save();
  c.translate(x, y);
  c.font = `${font === 'DM' ? 935 : 800} ${size}px ${font}`;
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.letterSpacing = `${size * (font === 'DM' ? -0.006 : 0.026)}px`;
  const m = c.measureText(label);
  const z = Math.min(1, limit / (m.width + 0.12 * size));
  c.scale(z, z);
  const base = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  c.lineJoin = 'round';
  c.lineWidth = 0.078 * size;
  c.strokeStyle = '#29196b';
  c.strokeText(label, 0.008 * size, base + 0.065 * size);
  c.strokeStyle = '#4835bb';
  c.strokeText(label, 0, base + 0.022 * size);
  c.strokeStyle = navy;
  c.lineWidth = 0.052 * size;
  c.strokeText(label, 0, base);
  c.fillStyle = gradient(c, 0, -size * 0.42, 0, 0.39 * size, white, color, color);
  c.fillText(label, 0, base);
  c.restore();
}

export function wash(c, color, sign = 1) {
  rect(c, 0, 0, 1920, 1080, 0, color);
  glow(c, 960 + sign * 340, -70, 1306, 1176, '#fff7dda8');
  glow(c, 960 - sign * 686, 1311, 1465, 934, '#61138c61');
  group(c, 960, 540, 1, 0, 1, () => {
    c.scale(sign, 1);
    for (let i = 0; i < 4; i++) disc(c, 990, -590, 223 + i * 53, null, '#fff9e945', 27);
    path(c, 'M-1300 285Q-667 525 78 399Q736 276 1109 429V625H-1300Z', '#fef6f348');
  });
}

function proscenium(c, x, color, b) {
  group(c, x, 0, 1, 0, 1, () => {
    const rail = gradient(c, -312, 78, 375, 976, '#fffbf0', '#ffdeb1', '#7049b0');
    const steps = [
      [491, '#ffffff49'],
      [468, rail],
      [454, navy],
      [414, '#8268cf'],
      [405, cream],
      [398, color],
    ];
    for (const [r, fill] of steps) rect(c, -r, 505 - r, 2 * r, 927 - 505 + r, [r, r, 56, 56], fill);
    rect(
      c,
      -398,
      107,
      796,
      809,
      [398, 398, 54, 54],
      gradient(c, 0, 110, 0, 886, '#31122c75', '#fff7ba3b', '#fffbcc37', '#46104da6')
    );
    glow(c, 54, 329, 360, 243, '#fff3c866');
    for (let j = -11; j <= 11; j++) {
      const k = Math.min(Math.abs(j), 7),
        a = (k * tau) / 28;
      const x = Math.sign(j) * 433 * Math.sin(a),
        y = 505 - 433 * Math.cos(a) + (Math.abs(j) - k) * 91;
      const heat = 0.56 + 0.44 * Math.sin(j * 1.52 + b * Math.PI);
      glow(c, x, y, 36, 36, heat > 0.6 ? '#ffae6890' : '#ffae6860');
      disc(c, x, y, 10, heat > 0.6 ? '#fffde5' : '#ffc788');
    }
    glow(c, 10, 989, 524, 80, '#44106265');
    rect(c, -475, 852, 950, 148, 51, gradient(c, -475, 0, 462, 0, navy, '#8259ff', '#4a35b8', navy));
    rect(c, -469, 949, 938, 19, 10, rail);
    rect(c, -475, 834, 950, 117, 58, gradient(c, 0, 834, 0, 953, '#ffc66e', cream, cream, '#e2c8ef'));
    glow(c, 0, 896, 331, 51, '#562668bc');
    for (const i of [-1, 1]) glow(c, i * 103, 890, 109, 28, '#361e859e');
  });
}

export function lead(c, m, i, b, x, spin = 0, loop = false) {
  const sy = i === 1 || i === 8 ? 0.943 : 1.03;
  const k = loop ? b - cast[i].start : b;
  proscenium(c, x, cast[i].stage, k);
  const q = k * Math.PI;
  for (const side of [-1, 1]) {
    const a = side * (-0.4 + 0.15 * Math.sin(q));
    note(c, x + side * 329, 319 + 41 * side * Math.sin(q) + 26 * (side > 0), 0.68, side < 0 ? blue : red, a, side > 0);
    sparkle(c, x - side * 312, 224, 32 + 12 * Math.cos(q));
    sparkle(c, x + side * 371, 692, 18 + 12 * Math.sin(q));
  }
  const dir = i % 2 ? -1 : 1;
  glow(c, x - 198 * dir, 909, 137, 29, '#3c236caf');
  m.vinyl(c, (shape) => {
    singer(shape, i, b, x, 888 - sy * 387, sy, spin, loop);
    mic(shape, x - 206 * dir, 909, sy, dir, k);
  });
}

function tune(c, x, i, b, hop) {
  const color = cast[i].body;
  const y = 799;
  for (let n = 0; n < 4; n++) line(c, x - 336, y - 32 + n * 21, x + 336, y - 32 + n * 21, '#29156745', 2.3);
  for (let n = 0; n < 9; n++) {
    const left = x + (n - 4) * 77,
      low = y + [3, 1, 0, 2, 0, -1, 1, 0, -2][n] * 10.5;
    disc(c, left, low, n === i ? 17 : 13, n === i ? color : n < i ? navy : white, '#24115867', 1.3);
    if (n === i) note(c, left + 9, low - 25 - hop * 26, 0.85, navy, 0.15 * Math.cos(Math.PI * b));
  }
}

const side = (i) => (i % 2 ? -1 : 1);
function verse(c, m, i, b) {
  const { greeting, font, local, start, stage } = cast[i];
  const sign = side(i),
    d = b - start;
  const toy = 960 - sign * 432,
    x = 960 + sign * 478;
  const hop = 0.5 + 0.5 * Math.cos(tau * d);
  wash(c, stage, sign);
  sprinkle(c, x, 473, 536, 405, d, 34 + i);
  lead(c, m, i, b, toy, -53 * (1 - out(d, -0.22, 0.76)) * sign);
  const rise = out(d, -0.17, 0.74);
  group(
    c,
    x,
    411 + 77 * (1 - rise),
    0.73 + 0.27 * rise + 0.069 * pulse(d, 0.39, 0.17),
    -0.057 + sign * 0.12 * (1 - rise),
    1,
    () => {
      candy(c, greeting, 0, 0, font === 'DM' ? 213 : 179, 828, font);
    }
  );
  const isCjk = font !== 'DM';
  const chipY = 613,
    w = i === 4 ? 705 : i === 7 ? 409 : 381;
  rect(c, x - w / 2, chipY - 53, w, 107, 53, navy);
  text(
    c,
    local,
    x,
    chipY - (isCjk ? 0 : 3),
    i === 4 ? 59 : isCjk ? 61 : 63,
    white,
    isCjk ? 800 : 642,
    'center',
    isCjk ? 0.04 : -0.006,
    font
  );
  tune(c, x, i, b, hop);
}

export function solo(g, m, b, t, i) {
  const d = b - cast[i].start;
  // First pass the mic across the screen, then match faces in close-up on the next downbeat.
  const slot = i % 3,
    sign = side(i);
  const swing = slot < 2 ? 1 - ease(d, -0.42, 0.53) : 0,
    leave = slot === 0 ? ease(d, 3.58, 4.53) : 0;
  const zoom = slot === 2 ? 1 - ease(d, -0.11, 0.59) : slot === 1 ? ease(d, 3.42, 4.1) : 0;
  const scale = 1 + 0.65 * (swing + leave) + 1.96 * zoom;
  g.begin(t, 1);
  g.draw((c) => verse(c, m, i, b), {
    scale,
    ry: sign * 0.63 * (leave - swing),
    rz: sign * 0.036 * (swing + leave) + zoom * 0.07,
    x: 960 + 432 * scale * sign * zoom - 312 * sign * (leave + swing),
    y: 540 + 144 * zoom,
  });
  g.end(0.11 * Math.sin(Math.PI * zoom) + 0.043 * pulse(d, 0, 0.19), 98 * (swing + leave));
}

export function intro(g, m, b, t) {
  const initial = out(b, 0, 1.47),
    guest = ease(b, 3.36, 4.28),
    nine = ease(b, cues.nine - 0.54, cues.nine + 0.36);
  const slide = ease(b, 9.48, 10.32);
  g.begin(t, 1);
  g.draw(
    (c) => {
      wash(c, cast[0].stage);
      proscenium(c, 532, cast[0].stage, b);
      sprinkle(c, 1083, 528, 898, 465, b);
      const jump = 42 * pulse(b, 0.62, 0.24);
      m.vinyl(c, (shape) => {
        const s = mix(1.18, 1.02, initial) - 0.34 * guest;
        singer(shape, 0, b, 537 - 224 * guest, 889 - s * 387 - jump, s, mix(-14, 22, guest));
        if (guest > 0) singer(shape, 8, b, 754, 888 - 0.68 * 387 - 96 * pulse(b, 4, 0.26), guest * 0.68, -23);
        mic(shape, mix(337, 535, guest), 915, 1.05 - guest * 0.28, 1 - guest, b);
      });
      sparkle(c, 812, 238, 68 * pulse(b, 1, 0.61));
      note(c, 231, 276 + Math.sin(b * Math.PI) * 36, 0.81 * initial, red, 0.31);
      if (guest) note(c, 506, 374 + Math.sin(b * Math.PI) * 41, 0.92 * guest, blue, -0.25);
      if (nine < 1)
        group(c, 1442, 513 - 400 * nine, 1, 0, 1 - nine, () => {
          candy(c, 'Tiny Clips', 0, -44, 171, 811);
          text(c, 'Screenshots.', 0, 136, 78, navy, 710);
          text(c, 'Screen recordings.', 0, 229, 78, navy, 710);
          text(c, 'GIFs.', 0, 322, 78, navy, 710);
        });
      if (nine)
        group(c, 1440, 540 + 400 * (1 - nine), 1, -0.049, nine, () => {
          text(c, 'Now in', 0, -361, 93, navy, 703);
          candy(c, '9', -8, -24, 643, 699);
          text(c, 'languages', 0, 320, 106, navy, 714);
          sparkle(c, 244, -104, 102 * pulse(b, 7, 0.56));
          sparkle(c, -304, 183, 74 * pulse(b, 7.55, 0.5));
        });
    },
    { scale: 1 + 0.36 * slide, ry: 0.59 * slide, x: 960 - 326 * slide }
  );
  const x = mix(1432, 531, nine);
  if (slide < 1)
    g.logo(
      x,
      229 - 91 * Math.sin(Math.PI * nine),
      215 - 0.1 * b,
      0.1,
      0.32 * Math.sin(t * 3) + tau * nine,
      -0.081,
      1.92 * Math.sin(b * 1.29),
      1 - slide
    );
  g.end(0.06 * pulse(b, cues.nine - 0.13, 0.18), 57 * slide);
}
