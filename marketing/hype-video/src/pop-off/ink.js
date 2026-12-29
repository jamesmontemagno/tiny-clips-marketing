import { clip, disc, gradient, group, line, path, random, rect, tau, text, white } from '../release-30/draw.js';

export const ink = '#141329',
  paper = '#fff9e6',
  gold = '#ffdc31',
  pink = '#ff336d',
  cyan = '#20dbf5',
  blue = '#3760fc';

export function plate(w, h, scale, paint) {
  const sheet = new OffscreenCanvas(Math.round(w * scale), Math.round(h * scale));
  const c = sheet.getContext('2d');
  c.scale(scale, scale);
  paint(c);
  return sheet.transferToImageBitmap();
}

export function loud(c, msg, x, y, size, color = paper, depth = pink, limit = 1700) {
  c.save();
  c.translate(x, y);
  c.font = '400 ' + size + 'px Bangers';
  c.textBaseline = 'alphabetic';
  c.textAlign = 'center';
  c.letterSpacing = size * 0.022 + 'px';
  const m = c.measureText(msg);
  c.scale(Math.min(1, limit / (m.width + size * 0.22)), 1);
  const baseline = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * 0.5;
  if (depth) {
    c.lineJoin = 'round';
    c.strokeStyle = ink;
    c.lineWidth = size * 0.115;
    c.strokeText(msg, size * 0.027, baseline + size * 0.069);
    c.strokeText(msg, 0, baseline);
    c.fillStyle = depth;
    c.fillText(msg, size * 0.027, baseline + size * 0.069);
    c.lineWidth = size * 0.032;
    c.strokeText(msg, 0, baseline);
  }
  c.fillStyle = color;
  c.fillText(msg, 0, baseline);
  c.restore();
}

export function star(c, x, y, r, color = gold, angle = -0.18, count = 5, inside = 0.5) {
  const mark = new Path2D();
  for (let i = 0; i < count * 2; ++i) {
    const rad = i % 2 ? r * inside : r,
      a = (i * Math.PI) / count + angle;
    mark.lineTo(x + rad * Math.sin(a), y - rad * Math.cos(a));
  }
  mark.closePath();
  path(c, mark, color, ink, 0.108 * r);
}

export function flash(c, x, y, w, h, fill = gold) {
  const p = new Path2D(),
    r = random(17);
  for (let i = 0; i < 32; i++) {
    const angle = ((i + r() * 0.42) * tau) / 32;
    const z = i % 2 ? 0.57 + r() * 0.13 : 0.75 + r() * 0.25;
    p.lineTo(x + z * w * Math.cos(angle), y + z * h * Math.sin(angle));
  }
  p.closePath();
  group(c, 4, 15, 1, 0, 1, () => path(c, p, ink, ink, 10));
  path(c, p, fill, ink, 8);
}

export function dots(c, x, y, w, h, pitch, color) {
  const screen = new Path2D();
  for (let i = 0; i < h / pitch; i++)
    for (let j = 0; j <= w / pitch; j++) {
      const r = pitch * 0.44 * ((i * pitch) / h);
      const a = x + (j + 0.5 * (i % 2)) * pitch,
        b = y + i * pitch;
      screen.moveTo(a + r, b);
      screen.arc(a, b, r, 0, tau);
    }
  clip(c, x, y, w, h, 0, () => path(c, screen, color));
}

export function cross(c, x, y, r, color = ink) {
  disc(c, x, y, r * 0.6, null, color, r * 0.074);
  line(c, x - r, y, x + r, y, color, r * 0.074);
  line(c, x, y - r, x, y + r, color, r * 0.074);
}

export function impact(c, x, y, r, t) {
  if (t < 0 || t > 1) return;
  const q = random(42);
  for (let i = 0; i < 19; i++) {
    const ang = ((i + 0.37 * q()) * tau) / 19,
      pos = r * (0.89 + t * (0.7 + q() * 1.2));
    group(c, x + pos * Math.cos(ang), y + pos * Math.sin(ang), (r * (1 - t)) / 100, ang, 1, () => {
      if (i % 4 === 1) star(c, 0, 0, 23, i % 3 ? gold : white, t * 3);
      else path(c, `M0 0L${41 + q() * 64} -8L67 7Z`, i % 3 ? ink : cyan);
    });
  }
}

// Ink Jam's flying spill. The same sticker is printed on the source flyer and cut out for the title.
export function pip(c, x, y, s, bank = 0) {
  group(c, x, y, s, bank, 1, () => {
    const body =
      'M-179-113Q-55-88 27-88C95-88 126-55 127 1C127 63 78 99 12 88Q-31 82-85 26L-40 34Q-102 5-148-42L-74-31Q-147-68-179-113Z';
    group(c, 4, 12, 1, 0, 1, () => path(c, body, ink, ink, 31));
    path(c, body, ink, paper, 25);
    path(c, body, ink, ink, 4);
    path(c, 'M-119-86Q-44-65 52-76Q3-80-25-52Q-69-61-119-86M-18 49Q39 98 100 42Q56 105-18 49', cyan);
    path(c, 'M-93-24L-32-15-9 19Z', pink);
    group(c, 46, -16, 1, 0.11, 1, () => {
      for (const i of [-1, 1]) {
        const a = 28 * i;
        rect(c, a - 25, -45, 51, 91, 25, white, ink, 3);
        rect(c, a, -21, 18, 49, 10, ink);
        disc(c, a + 11, -11, 4, white);
      }
    });
    path(c, 'M11 26Q41 55 85 32Q50 84 11 26', paper);
    for (const [a, b, r] of [
      [-145, 12, 11],
      [-185, -52, 14],
      [-101, 46, 6],
    ])
      disc(c, a, b, r, ink, paper, 4);
    star(c, 128, -85, 36, gold, 0.21, 4, 0.27);
  });
}

export function bursts(c, x, y, t, intensity = 1) {
  const r = random(109),
    pen = new Path2D(),
    light = new Path2D();
  for (let i = 0; i < 109; i++) {
    const a = tau * r(),
      w = 0.001 + r() ** 2 * 0.029;
    const k = 1.35 - 0.43 * intensity + 0.2 * Math.sin(r() * 20 + t * 2.5);
    const p = i % 3 ? pen : light;
    p.moveTo(x + 2800 * Math.cos(a), y + 1720 * Math.sin(a));
    p.lineTo(x + 913 * k * Math.cos(a + w), y + 525 * k * Math.sin(a + w));
    p.lineTo(x + 2800 * Math.cos(a + 2 * w), y + 1720 * Math.sin(a + 2 * w));
    p.closePath();
  }
  path(c, light, '#ffffffcb');
  path(c, pen, '#141329bd');
}

export function background(scale, top, bottom) {
  return plate(1920, 1080, scale, (c) => {
    rect(c, 0, 0, 1920, 1080, 0, gradient(c, 330, 0, 660, 1000, top, bottom));
    dots(c, 0, 275, 1920, 805, 18, '#14132954');
    group(c, 1920, 360, 1, Math.PI, 1, () => dots(c, 0, 0, 1920, 360, 14, '#fff9e686'));
    const r = random(78);
    for (let i = 0; i < 34; i++) {
      const a = r() * tau;
      group(c, 960, 540, 1, a, 0.24, () => path(c, `M45 0L1600 0L1600 ${19 + 94 * r()}Z`, i % 4 ? white : ink));
    }
    for (const x of [65, 1855]) for (const y of [58, 1022]) cross(c, x, y, 26);
  });
}

export function slug(c, x, y, name, w) {
  rect(c, x - w / 2, y - 29, w, 58, 0, ink);
  text(c, name, x, y, 32, white, 770, 'center', 0.046);
}
