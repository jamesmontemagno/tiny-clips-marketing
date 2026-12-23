export const ink = '#111630';
export const white = '#fcfdff';
export const tau = Math.PI * 2;
export const mix = (a, b, t) => a + (b - a) * t;
export const span = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
export const out = (t, a, b) => 1 - (1 - span(t, a, b)) ** 4;
export function ease(t, a, b) {
  const s = span(t, a, b);
  return s ** 3 / (s ** 3 + (1 - s) ** 3);
}
export const pulse = (t, center, width) => Math.exp(-(((t - center) / width) ** 2));
export function random(seed) {
  return () => {
    seed = Math.imul(1664525, seed) + 1013904223;
    return (seed >>> 0) / 4294967296;
  };
}

export function group(c, x, y, size, angle, opacity, paint) {
  if (opacity <= 0 || size === 0) return;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  c.globalAlpha *= opacity;
  paint(c);
  c.restore();
}
export function clip(c, x, y, w, h, r, paint) {
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.clip();
  paint(c);
  c.restore();
}
export function rect(c, x, y, w, h, r, fill, edge, pen = 1) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = pen;
    c.stroke();
  }
}
export function lifted(c, x, y, w, h, r, fill, drop = 34, edge = '#ffffff68') {
  const m = c.getTransform();
  const blur = Math.hypot(m.a, m.b) * drop;
  c.save();
  c.shadowColor = '#05072368';
  c.shadowBlur = blur;
  c.shadowOffsetY = blur * 0.58;
  rect(c, x, y, w, h, r, fill);
  c.restore();
  rect(c, x, y, w, h, r, null, edge, 1.6);
}
export function disc(c, x, y, r, fill, edge, pen = 1) {
  rect(c, x - r, y - r, r * 2, r * 2, r, fill, edge, pen);
}
export function path(c, d, fill, edge, pen = 1) {
  const p = typeof d === 'string' ? new Path2D(d) : d;
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = pen;
    c.lineJoin = c.lineCap = 'round';
    c.stroke(p);
  }
}
export function line(c, x, y, x2, y2, color = white, pen = 2) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x2, y2);
  c.lineCap = 'round';
  c.strokeStyle = color;
  c.lineWidth = pen;
  c.stroke();
}
export function gradient(c, x, y, x2, y2, ...colors) {
  const g = c.createLinearGradient(x, y, x2, y2);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
export function glow(c, x, y, w, h, color) {
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color);
  g.addColorStop(1, `${color.slice(0, 7)}00`);
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
export const headlineSpacing = -0.014;
export function text(c, message, x, y, size, color = white, weight = 540, align = 'center', track = -0.006, font = 'DM') {
  c.textAlign = align;
  c.textBaseline = 'alphabetic';
  c.font = `${weight} ${size}px ${font}`;
  c.letterSpacing = `${track * size}px`;
  c.fillStyle = color;
  c.fillText(message, x, y + 0.34 * size);
}
export function heading(c, message, x, y, size, color, intro = 1, align = 'center') {
  if (intro <= 0) return;
  clip(c, x - 1900, y - 0.75 * size, 3800, size * 1.42, 0, () => {
    c.globalAlpha *= Math.min(1, intro * 2.2);
    text(c, message, x, y + size * (1 - intro) * 1.25, size, color, 640, align, headlineSpacing);
  });
}
export function backdrop(c, img, x, y, w, h, r = 0) {
  const z = Math.max(w / img.width, h / img.height);
  const dx = img.width * z,
    dy = img.height * z;
  clip(c, x, y, w, h, r, () => c.drawImage(img, x + (w - dx) / 2, y + (h - dy) / 2, dx, dy));
}

const symbols = {
  camera: 'M9 4h6l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3Z M12 10a4 4 0 1 0 .01 0Z',
  video: 'M4 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M16 10l6-4v12l-6-4',
  gif: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M9.5 10C5 6 2.5 17 9.5 15v-3h-2 M13 9v6 M16 15v-6h3m-3 3h2',
  layers: 'M12 3 2 8l10 5 10-5Z M2 12l10 5 10-5 M2 16l10 5 10-5',
  studio: 'M3 6V4h18v16H3v-3 M1 9h4m-4 4h4 M10 8l6 4-6 4Z',
  ocr: 'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5 M7 8h10 M12 8v9',
  image: 'M3 4h18v16H3Z M3 16l6-6 7 7 3-3 2 2 M16 8a1.4 1.4 0 1 0 .01 0Z',
  folder: 'M2 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z M2 9h20',
  clock: 'M4 10a8.5 8.5 0 1 1 1 7M3 5v5h5M12 7v6l3 2',
  pen: 'M3 21l1-5L18 2l4 4L8 20Z M14 6l4 4',
  dropper: 'M11 6l7 7m-3-3L5 20l-3 1 1-4 10-10m0 1 5-5a2 2 0 0 1 3 3l-5 5',
  arrow: 'M3 21 21 3M10 3h11v11',
  down: 'M5 9l7 7 7-7',
  next: 'M9 5l7 7-7 7',
  prev: 'M15 5l-7 7 7 7',
  plus: 'M12 4v16M4 12h16',
  flag: 'M5 21V3Q9 1 13 3T20 3V14Q17 16 13 14T5 14',
  pin: 'M12 2l10 10M13 4 7 10 3 10 14 21l0-4 6-6M9 15 2 22',
  wand: 'M3 18 15 6l3 3L6 21Z M11.5 9.5l3 3 M6 3v5M3.5 5.5h5M19 15v5M16.5 17.5h5M21 4v.2',
  mic: 'M8 6a4 4 0 0 1 8 0v6a4 4 0 1 1-8 0ZM4 11v1a8 8 0 1 0 16 0v-1M12 20v2',
  captions:
    'M5 4h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z M10.5 10c-5-5-7 8 0 4M18.5 10c-5-5-7 8 0 4',
  keyed: 'M9 9H6a3 3 0 1 1 3-3v12a3 3 0 1 1-3-3h12a3 3 0 1 1-3 3V6a3 3 0 1 1 3 3Z',
  moon: 'M19.8 15A8.4 8.4 0 0 1 9 4.2 8.6 8.6 0 1 0 19.8 15Z',
  sun: 'M12 7a5 5 0 1 0 .01 0ZM12 2v1M12 21v1M2 12h1M21 12h1M5 5l.8.8m13.2-.8-.8.8M5 19l.8-.8m13.2.8-.8-.8',
  cut: 'M5 4a3 3 0 1 0 .01 0ZM5 14a3 3 0 1 0 .01 0ZM7 9l15 11M7 15 22 4',
  zoom: 'M10 3a7 7 0 1 0 .01 0ZM15 15l6 6M7 10h6M10 7v6',
  screen: 'M2 4h20v13H2Z M12 17v3M7 20h10',
  tick: 'M4 12l5 5 11-12',
  copy: 'M8 3h13v13H8ZM17 19v2H3V7h2',
  download: 'M12 2v13M7 10l5 5 5-5M3 16v5h18v-5',
  play: 'M6 3v18l15-9Z',
  loop: 'M3 11a9 9 0 0 1 17-3M20 3v5h-5M21 13a9 9 0 0 1-17 3M4 21v-5h5',
  undo: 'M4 11Q21 7 19 19M10 4l-7 7 7 6',
  book: 'M5 3h10l4 4v14H5ZM15 3v5h4M8 12h8M8 16h6',
  bug: 'M7 9a5 5 0 0 1 10 0v6a5 5 0 0 1-10 0ZM7 9h10M3 13h4m10 0h4M7 10 3 7m14 3 4-3M7 16l-4 3m14-3 4 3',
  settings:
    'M10 2h4l.6 2.3 2 1.1 2.5-.6 2 3.5-1.5 1.9v3.6l1.5 1.9-2 3.5-2.5-.6-2 1.1L14 22h-4l-.6-2.3-2-1.1-2.5.6-2-3.5 1.5-1.9v-3.6L2.9 8.3l2-3.5 2.5.6 2-1.1Z M12 8.5a3.5 3.5 0 1 0 .01 0Z',
  power: 'M7 5a8.5 8.5 0 1 0 10 0M12 2v9',
};
export function symbol(c, name, x, y, size, color = white, pen = 1.7, fill = false) {
  group(c, x - size / 2, y - size / 2, size / 24, 0, 1, () => {
    if (name === 'windows') {
      for (const i of [2, 13]) for (const j of [2, 13]) rect(c, i, j, 9, 9, 0, color);
      return;
    }
    if (!symbols[name]) throw new Error(`Unknown symbol: ${name}`);
    path(c, symbols[name], fill ? color : null, color, pen);
  });
}
