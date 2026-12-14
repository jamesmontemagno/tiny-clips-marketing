const W = 1920,
  H = 1080,
  PI = Math.PI;
const card = document.getElementById('picture');
const draw = (c) => c.getContext('2d', { alpha: false, willReadFrequently: true });
const offscreen = (w = W, h = H) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const layer = offscreen();
const g = draw(layer),
  out = draw(card);
g.imageSmoothingQuality = 'high';
const paper = '#F5F6FF',
  gold = '#FFDF61',
  ink = '#080D25',
  blue = '#3E47F3';
const clamp = (v) => Math.min(Math.max(v, 0), 1);
const fract = (x) => x - Math.floor(x);
const mix = (a, b, u) => a + (b - a) * u;
const range = (x, a, b) => clamp((x - a) / (b - a));
const smooth = (x, a, b) => {
  const t = range(x, a, b);
  return t * t * (3 - 2 * t);
};
const slide = (x, a, b) => {
  const t = range(x, a, b);
  return t < 0.5 ? 4 * t * t * t : 1 - 4 * (1 - t) ** 3;
};
const lift = (x, a, b) => 1 - (1 - range(x, a, b)) ** 4;
const pop = (x, a, b) => {
  const t = range(x, a, b) - 1;
  return 1 + 2 * t ** 3 + t * t;
};
const span = (x, a, b, c, d) => smooth(x, a, b) * (1 - smooth(x, c, d));

const stills = new Map(),
  frames = new Map();
async function image(id) {
  const store = id.includes(':') ? frames : stills;
  if (!store.has(id)) {
    const img = new Image();
    img.src = await assetData(id);
    await img.decode();
    if (store === frames && store.size >= 12) store.delete(store.keys().next().value);
    store.set(id, img);
  }
  return store.get(id);
}
// Keep the original editorial clock when frames outside a shot were removed from the public asset.
const clip = (name, t, removed = 0) => image(`${name}:${Math.floor(t * 30 + 1e-6) - removed}`);
const png = (name) => image(name + '.png');
const presenter = (i) => image(`host/${i}.webp`);

function box(x, y, w, h, r = 0) {
  g.beginPath();
  if (r > 0) g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  else g.rect(x, y, w, h);
}
function fill(color, x = 0, y = 0, w = W, h = H, r = 0) {
  box(x, y, w, h, r);
  g.fillStyle = color;
  g.fill();
}
function stroke(color, width = 1) {
  g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}
function line(x, y, u, v, color, width = 1) {
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(u, v);
  stroke(color, width);
}
function circle(x, y, r, c, width = 0) {
  if (r <= 0) return;
  g.beginPath();
  g.arc(x, y, r, 0, 2 * PI);
  if (width) stroke(c, width);
  else {
    g.fillStyle = c;
    g.fill();
  }
}
function alpha(v, fn) {
  if (v <= 0) return;
  g.save();
  g.globalAlpha *= clamp(v);
  fn();
  g.restore();
}
function around(x, y, s, angle = 0) {
  g.translate(x, y);
  g.rotate(angle);
  g.scale(s, s);
  g.translate(-x, -y);
}
function style(family, size, spacing) {
  g.font = `${size}px ${family}`;
  g.fontKerning = 'normal';
  g.letterSpacing = `${spacing * size}px`;
}
function length(copy, size, family = 'Heavy', tracking = -0.032) {
  style(family, size, tracking);
  return g.measureText(copy).width;
}
function text(copy, x, y, size, color = paper, family = 'Heavy', align = 'left', tracking = -0.032) {
  style(family, size, tracking);
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  g.fillStyle = color;
  g.fillText(copy, x, y);
}
function brand(icon, x, y, h) {
  g.drawImage(icon, x - h / 2, y - h / 2, h, h);
}
function star(x, y, r, color = gold, angle = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.beginPath();
  g.moveTo(0, -r);
  for (let i = 0; i < 4; i++) {
    g.bezierCurveTo(0.105 * r, -0.28 * r, 0.28 * r, -0.105 * r, r, 0);
    g.rotate(PI / 2);
  }
  g.fillStyle = color;
  g.fill();
  g.restore();
}
function corners(cx, cy, w, h, len, color = paper, weight = 8) {
  g.beginPath();
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const x = cx + (i * w) / 2,
        y = cy + (j * h) / 2;
      g.moveTo(x, y - j * len);
      g.lineTo(x, y);
      g.lineTo(x - i * len, y);
    }
  stroke(color, weight);
}

const plates = new Map();
function plate(name) {
  if (plates.has(name)) return plates.get(name);
  const c = offscreen(),
    b = draw(c);
  const soft = (x, y, rx, ry, colors) => {
    b.save();
    b.translate(x, y);
    b.scale(rx, ry);
    const ramp = b.createRadialGradient(0, 0, 0, 0, 0, 1);
    colors.forEach((color, i) => ramp.addColorStop(i / (colors.length - 1), color));
    b.fillStyle = ramp;
    b.fillRect(-1, -1, 2, 2);
    b.restore();
  };
  b.fillStyle = name === 'day' ? '#2722D0' : '#06071A';
  b.fillRect(0, 0, W, H);
  if (name === 'day') {
    soft(1300, 1180, 1720, 1460, ['#A5E9FF', '#397AF8', '#294BFF63', '#364BFF00']);
    soft(495, 1290, 1280, 1060, ['#9077FF', '#7D57FF88', '#7852ED00']);
    soft(1840, -220, 1390, 780, ['#0E65E7DD', '#065FFD44', '#0D65FF00']);
    soft(680, -10, 780, 460, ['#28219968', '#27208800']);
  } else {
    soft(965, 1480, 1700, 1220, ['#396AFF', '#4135F5', '#22299689', '#27197A00']);
    soft(955, 1430, 1410, 650, ['#E8E8FF', '#48A0FE', '#3945FF2E', '#175CEF00']);
    soft(950, -240, 1060, 780, ['#5353FA', '#1E249560', '#181D5600']);
    soft(1750, 1078, 810, 770, ['#0164FF4D', '#1239FB00']);
    soft(60, 1080, 790, 699, ['#8159FF6C', '#983BFA00']);
  }
  const im = b.getImageData(0, 0, W, H),
    d = im.data;
  let seed = 323;
  for (let i = 0; i < d.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const n = 3.1 * (seed / 4294967296 - 0.5);
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  b.putImageData(im, 0, 0);
  plates.set(name, c);
  return c;
}
function bg(type) {
  g.drawImage(plate(type), 0, 0);
}

// Perspective planes derive from the four capture corners on the app icon.
function tunnel(cx, cy, t, amount = 0.13) {
  for (let i = 0; i < 9; i++) {
    const z = fract(i / 9 + t),
      w = 380 * 8.4 ** z;
    const level = amount * Math.sin(PI * z) ** 0.8;
    alpha(level, () => corners(cx, cy, w, w * 0.64, w * 0.168, paper, w / 660));
  }
}
function ruler(t, y, left, right, v = 0.65) {
  g.beginPath();
  for (let i = 0; i < (right - left) / 12; ++i) {
    const x = left + i * 12,
      h = i % 10 === 0 ? 18 : i % 5 === 0 ? 11 : 6;
    g.moveTo(x, y);
    g.lineTo(x, y - h);
  }
  alpha(v, () => stroke('#98B4FF', 1.7));
  line(left, y + 2, right, y + 2, '#98B4FF99', 1);
  fill(gold, left, y + 1, clamp(t) * (right - left), 3);
  circle(mix(left, right, clamp(t)), y + 2, 6, gold);
}
function lockup(icon, x, y, size, accent = gold) {
  const a = length('Tiny Clips', size, 'Bold'),
    b = length('Studio', size),
    left = x - (size * 1.64 + a + b) / 2;
  brand(icon, left + size * 0.55, y, size * 1.1);
  text('Tiny Clips', left + 1.37 * size, y + size * 0.305, size, paper, 'Bold');
  text('Studio', left + 1.64 * size + a, y + size * 0.305, size, accent);
}
function hostImage(img, scale, cx = 960, base = H + 43) {
  g.drawImage(img, cx - 650 * scale, base - 1040 * scale, 1300 * scale, 1040 * scale);
}
function headline(t, baseline = 227, font = 174) {
  const phrase = window.hookCopy.split(' ');
  const last = phrase.length - 1;
  const track = phrase.map((_, i) => (i === last ? -0.018 : i === 0 ? -0.039 : -0.033));
  const widths = phrase.map((word, i) => length(word, font, i === last ? 'Italic' : 'Heavy', track[i]));
  const gap = font * 0.282;
  const total = widths.reduce((a, b) => a + b) + gap * last;
  const fit = Math.min(1, 1545 / total);
  if (fit * font < 108) throw new Error('Headline too wide for the frame. Try fewer or shorter words.');
  g.save();
  g.translate(W / 2 - 5, baseline);
  g.scale(fit, fit);
  let x = -total / 2;
  for (let i = 0; i <= last; i++) {
    const u = pop(t, 0.38 + i * 0.133, 0.79 + i * 0.142);
    if (u > 0) {
      g.save();
      g.translate(x + widths[i] / 2, -231 * (1 - u));
      g.rotate((i % 2 ? -0.155 : 0.155) * (1 - u));
      g.scale(1 + 0.3 * (1 - u), 1 + 0.3 * (1 - u));
      text(
        phrase[i],
        0,
        0,
        font,
        i === last ? gold : '#FFFFFF',
        i === last ? 'Italic' : 'Heavy',
        'center',
        track[i]
      );
      g.restore();
    }
    x += widths[i] + gap;
  }
  g.restore();
  return W / 2 - 5 + (total * fit) / 2;
}
async function hook(t) {
  const move = slide(t, 0.15, 0.8),
    breath = smooth(t, 1, 2.36);
  const img = await presenter(Math.round(15 * range(t, 0.14, 0.71)));
  bg('day');
  const z = mix(1.62, 0.806, move) + 0.024 * breath;
  const eyeY = mix(494, 569, move) - 7 * breath;
  tunnel(960, 655, -move * 0.33 - 0.043 * breath, 0.3);
  alpha(0.2, () => {
    circle(960, 668, 442 + 165 * move, '#EBEAFF', 1.5);
    circle(960, 668, 704 + 190 * move, '#EBEAFF', 2);
  });
  const snap = span(t, 0.57, 0.76, 0.77, 1.15);
  for (const side of [-1, 1]) {
    const x = 960 + side * (659 - 136 * move);
    alpha(0.7, () => {
      line(x - 21, eyeY, x + 21, eyeY, paper, 2);
      line(x, eyeY - 21, x, eyeY + 21, paper, 2);
    });
    alpha(snap, () => circle(x, eyeY, 17 + 100 * lift(t, 0.65, 1.17), gold, 3));
  }
  hostImage(img, z, 961 - 17 * (1 - move), eyeY + 681 * z);
  const a = slide(t, 0.08, 0.58);
  corners(960, 540, mix(1554, 1760, a), mix(716, 940, a), mix(152, 74, a), paper, mix(14, 8, a));
  const edge = headline(t);
  const settle = pop(t, 0.88, 1.33);
  if (settle > 0) star(edge + sparkleGap, 124, 39 * settle, gold, -1.74 * (1 - settle));
}
async function endCard(t) {
  const icon = await png('icon');
  bg('night');
  const pulse = smooth(t, 0, 4.97);
  const settle = lift(t, -0.36, 0);
  g.save();
  around(W / 2, H / 2, 1 + 0.018 * pulse);
  corners(960, 540, 1738, 898, 96, '#B6C7FF9F', 4.2);
  g.save();
  g.shadowBlur = 104;
  g.shadowColor = '#344CFFE8';
  brand(icon, 960, 254, 224);
  g.restore();
  const copy = (dy, opacity) => {
    alpha(opacity, () => {
      text('Get it now', 960, 475 + dy, 77, gold, 'Bold', 'center', -0.028);
      text('tinyclips.app', 958, 691 + dy, 208, '#FFFFFF', 'Heavy', 'center', -0.028);
      text('on Mac & Windows', 960, 851 + dy, 62, paper, 'Medium', 'center', -0.019);
    });
  };
  copy((1 - settle) * 100, settle);
  g.restore();
}
const sparkleGap = window.hookCopy.endsWith('.') ? 7 : 57;
async function poster() {
  bg('day');
  tunnel(960, 740, -0.335, 0.33);
  const icon = await png('icon');
  hostImage(await presenter(15), 0.733, 960, 1133);
  corners(960, 540, 1764, 932, 74, paper, 8);
  lockup(icon, 960, 115, 67, paper);
  const edge = headline(2, 314, 171);
  star(edge + sparkleGap, 216, 39, gold);
}

async function renderFrame(mode, t, format) {
  const extra = mode === 'film' ? filmBlur(t) : mode === 'hook' && t > 0.16 && t < 0.91;
  const offsets = extra ? [-0.0035, -0.00175, 0, 0.00175, 0.0035] : [0];
  for (let i = 0; i < offsets.length; i++) {
    const sample = t + offsets[i];
    g.save();
    if (mode === 'film') await film(sample);
    else if (mode === 'hook') await hook(sample);
    else if (mode === 'end') await endCard(sample);
    else if (mode === 'poster') await poster();
    else throw Error(mode);
    g.restore();
    out.globalAlpha = 1 / (1 + i);
    out.drawImage(layer, 0, 0);
  }
  if (format) return card.toDataURL('image/' + format, 1).split(',')[1];
}
