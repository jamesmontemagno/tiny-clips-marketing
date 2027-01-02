import { platform } from '../release-30/app.js';
import {
  disc,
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
  span,
  symbol,
  tau,
  text,
  white,
} from '../release-30/draw.js';

export const cyan = '#37eaff',
  pink = '#ff3673',
  lemon = '#ffee6d',
  ink = '#130c33';
const copper = '#ff712c',
  teal = '#168fdd';
const { cues: a } = window.HYPE_CREATIVE;
const lamps = [lemon, cyan, pink];
const fields = ['English', 'Español', 'Français', 'Deutsch', 'Português', 'Italiano', '日本語', '简体中文', '한국어'];

export function marquee(c, str, x, y, size, w, hot = false) {
  c.save();
  c.font = `1000 ${size}px DM`;
  c.textBaseline = 'alphabetic';
  c.textAlign = 'center';
  c.letterSpacing = `${size * 0.009}px`;
  c.wordSpacing = `${size * 0.049}px`;
  c.lineJoin = 'round';
  const { actualBoundingBoxAscent: asc, actualBoundingBoxDescent: desc, width } = c.measureText(str);
  const h = (asc + desc) / 2;
  c.translate(x, y);
  c.scale(Math.min(0.95, w / (width + 0.15 * size)), 1);
  c.transform(1, 0, -0.134, 1, 0, 0);
  const base = (asc - desc) / 2;
  function stroke(n, color, dy) {
    c.strokeStyle = color;
    c.lineWidth = n * size;
    c.strokeText(str, 0, base + dy * size);
  }
  stroke(0.11, ink, 0.076);
  stroke(0.054, hot ? pink : teal, 0.054);
  stroke(0.075, ink, 0);
  stroke(0.021, white, 0);
  c.fillStyle = hot
    ? gradient(c, 0, -h, 0, h, '#fffeeb', lemon, '#ffcf21', copper)
    : gradient(c, 0, -h, 0, h, white, white, '#e2f5ff', '#9bd5ff');
  c.fillText(str, 0, base);
  c.restore();
}

function star(c, x, y, r, fill, n = 5, ratio = 0.46, angle = -Math.PI / 2) {
  const shape = new Path2D();
  for (let i = 0; i < 2 * n; i++) {
    const a = (i * Math.PI) / n + angle,
      l = i % 2 ? r * ratio : r;
    shape.lineTo(x + l * Math.cos(a), y + l * Math.sin(a));
  }
  shape.closePath();
  path(c, shape, fill);
}
export function glint(c, x, y, r) {
  glow(c, x, y, r * 1.13, r, `${lemon}8f`);
  star(c, x, y, r, white, 4, 0.122, -0.27);
}
function arc(c, x, y, r, from, to, color, w) {
  const shape = new Path2D();
  shape.arc(x, y, r, from, to);
  path(c, shape, null, color, w);
}
function light(c, x, y, r, color, on) {
  disc(c, x, y + 1, r * 1.5, ink);
  glow(c, x, y, 6 * r, 6 * r, on ? `${color}d9` : `${color}33`);
  disc(c, x, y, r, on ? color : `${color}96`);
  disc(c, x, y - 0.2 * r, r * 0.66, on ? '#ffffec' : '#ffffff53');
}
function ring(c, x, y, r, b, color, n = 30) {
  disc(c, x, y, r + 16, null, `${color}68`, 4);
  disc(c, x, y, r, null, ink, 25);
  for (let j = 0; j < n; j++) {
    const a = (tau * j) / n;
    const wave = Math.cos(((j - 2 * b) * tau) / 6);
    group(c, 0, 0, 1, 0, 0.72 + wave * 0.27, () => light(c, x + r * Math.cos(a), y + r * Math.sin(a), 7.8, color, true));
  }
}
function wire(c, rail, hue, width) {
  const p = new Path2D(rail);
  group(c, 3, width * 0.6, 1, 0, 0.68, () => path(c, p, null, '#060726', width * 1.84));
  path(c, p, null, hue + '27', width * 4);
  path(c, p, null, ink, width * 1.52);
  path(c, p, null, gradient(c, 680, 77, 1040, 931, white, '#6256a3', '#67cdff', white, '#585070', white), width);
  path(c, p, null, hue, width * 0.57);
  path(c, p, null, '#fffcebcc', width * 0.16);
}
function lacquer(c, x, y, w, h) {
  rect(c, 0, 0, 1920, 1080, 0, gradient(c, 166, 92, 1284, 1050, '#301453', '#1f1c72', '#182faf', '#191446'));
  glow(c, x, y, w, h, '#0c90ffca');
  glow(c, 95, 743, 639, 308, '#ef209e89');
  for (let i = 0; i < 42; ++i)
    group(c, x, y, 1, (tau * i) / 42, i % 2 ? 0.16 : 0.22, () => path(c, 'M206 0L2044 28V182Z', i % 2 ? ink : '#9073ff'));
  const rand = random(81);
  for (let i = 0; i < 104; ++i) {
    const px = rand() * 1920,
      py = rand() * 1080;
    star(c, px, py, rand() ** 3 * 28 + 3.2, i % 4 ? '#ccedff85' : '#ffdc9a9d', 4, 0.23, -1.48);
  }
  rect(c, 30, 21, 1860, 1038, 161, null, ink, 26);
  rect(c, 32, 18, 1856, 1034, 161, null, gradient(c, 47, 91, 1650, 993, lemon, pink, cyan, pink), 6);
}
function pop(c, place, x, y, r, color, hit, draw) {
  glow(c, x + 6, y + r * 0.32, 1.52 * r, 1.27 * r, '#060523e1');
  disc(c, x, y, r * 1.11, ink, color, 5);
  glow(c, x, y, r * (1.49 + hit), r * (1.49 + hit), color);
  disc(c, x, y, r, gradient(c, x, y - r, x, y + r, white, color, color, ink));
  disc(c, x, y, r * 0.816, null, white, r * 0.024);
  disc(c, x, y, r * 0.753, gradient(c, x, y - r, x, y + r, ink, '#291651', color));
  if (hit) group(c, x, y, 1, 0, hit, () => disc(c, 0, 0, r * 0.74, color));
  draw();
  arc(c, x, y, r * 0.88, Math.PI, 4.72, '#ffffffa6', 0.023 * r);
  place('pop', x, y, r, -0.28 * hit * r);
}
function bolt(c, x, y, r, color) {
  group(c, x, y, r / 60, 0.18, 1, () => path(c, 'M-27-51L28-51L6-7L38-7L-32 60L-10 11L-39 11Z', color, ink, 4.7));
}
function flipper(c, place, x, y, r, left, hit) {
  const angle = (left ? 0 : 180) + (left ? 1 : -1) * mix(17, -16, hit),
    end = r * 5.45;
  const hue = left ? pink : cyan;
  group(c, x, y, 1, (angle * Math.PI) / 180, 1, () => {
    glow(c, end * 0.42, r * 0.26, r * 4.84, r * 2.21, '#050428cc');
    path(c, `M0 ${-r}L${end} ${-0.6 * r}v${1.2 * r}L0 ${r}Z`, hue);
    disc(c, 0, 0, r, hue);
    disc(c, end, 0, 0.61 * r, hue);
    line(c, 0, 0, end, 0, ink, r * 0.93);
    line(c, 0, 0, end, 0, white, r * 0.81);
    for (let j = 0; j < 3; j++)
      group(c, (1.52 + j * 0.92) * r, 0, r, 0, 1, () => path(c, 'M-.3-.33L.28 0L-.3 .33H0L.56 0L0-.33Z', hue));
    disc(c, 0, 0, 0.673 * r, ink);
    star(c, 0, 0, 0.49 * r, lemon);
  });
  place('bat', x, y, r, 0, angle);
}
function point(keys, b) {
  const j = Math.max(1, keys.findLastIndex((k) => k[0] < b) + 1);
  const [t0, x0, y0] = keys[j - 1],
    [t, x, y] = keys[j] ?? keys[j - 1];
  const u = t > t0 ? span(b, t0, t) : 0;
  return [mix(x0, x, u), mix(y0, y, u)];
}
function marble(c, place, x, y, r) {
  glow(c, x + 6, y + 0.58 * r, 1.41 * r, 1.19 * r, '#020521ef');
  place('ball', x, y, r, r);
}
function travel(c, place, keys, b, r, hue) {
  if (b < keys[0][0]) return;
  const [x, y] = point(keys, b);
  const smear = [];
  for (let j = 0; j <= 18; j++) smear.push(point(keys, b - 0.47 * (1 - j / 18)));
  for (const [z, color] of [
    [1.46, hue + '51'],
    [0.72, hue],
    [0.23, white],
  ]) {
    for (let j = 1; j < smear.length; ++j) line(c, ...smear[j - 1], ...smear[j], color, (j * z * r) / 19);
  }
  marble(c, place, x, y, r);
}
function impact(c, x, y, b, at, hue) {
  const p = span(b, at, at + 0.88);
  if (p <= 0 || p >= 1) return;
  const rng = random(Math.floor(x * y)),
    radius = 90 + 218 * out(p, 0, 1);
  group(c, x, y, 1, 0, 1 - p, () => {
    glow(c, 0, 0, 336, 336, hue + 'ad');
    for (let j = 0; j < 31; ++j) {
      const a = tau * rng(),
        d = (0.5 + 0.58 * rng()) * radius;
      if (j % 6 === 0) glint(c, d * Math.cos(a), d * Math.sin(a), 22);
      else group(c, 0, 0, 1, a, 1, () => line(c, d, 0, d + 71 * (1 - p), 0, j % 2 ? hue : white, 5.6));
    }
  });
}

export function title(c, place, icon, b, end = false) {
  const x = 497,
    y = 409;
  lacquer(c, x, y, 694, 626);
  rect(c, 754, 103, 1006, 835, 231, gradient(c, 1083, 217, 1369, 818, '#0f0d37', '#241555', '#050824'), ink, 32);
  rect(c, 755, 102, 1004, 836, 232, null, pink, 6);
  for (const k of [0, 1])
    wire(c, `M${94 + k * 33} 912V371Q${92 + k * 32} ${48 + k * 29} 447 ${48 + k * 29}H928`, k ? pink : cyan, 18);
  for (const dir of [-1, 1]) {
    const xx = 1264 + dir * 358;
    for (let j = -2; j <= 2; j++)
      line(c, xx - dir * 140, 521 + j * 39, xx + dir * (53 - j * j * 10), 521 + j * 39, j % 2 ? '#ff52a7' : '#3762fd', 13);
    bolt(c, xx, 522, 105, lemon);
    star(c, xx + dir * 92, 388, 36, pink);
    star(c, xx - dir * 82, 650, 29, cyan);
  }
  ring(c, x, y, 316, b, lemon, 42);
  disc(c, x, y, 291, ink, cyan, 6);
  glow(c, x, y, 361, 357, '#4387ffbd');
  c.drawImage(icon, x - 204, y - 204, 408, 408);
  marquee(c, 'Tiny Clips', 1264, 256, 164, 824);
  marquee(c, '3.1', 1263, 517, 343, 522, true);
  if (end) {
    platform(c, true, 1110, 729, 48, white);
    disc(c, 1246, 729, 5, pink);
    platform(c, false, 1403, 729, 48, white);
    rect(c, 985, 794, 558, 101, 51, gradient(c, 991, 0, 1475, 0, '#0863ef', '#4542fc'), cyan, 3);
    text(c, 'tinyclips.app', 1234, 839, 60, white, 653);
    symbol(c, 'arrow', 1464, 845, 42, white, 2.44);
  } else {
    text(c, "WHAT'S NEW", 1264, 806, 59, white, 710, 'center', 0.107);
    for (const x of [971, 1557]) light(c, x, 809, 14, lemon, true);
  }
  for (const k of [0, 1]) {
    const xx = k ? 745 : 239;
    flipper(c, place, xx, 829, 36, !k, pulse(b, k ? a.land : a.kick, 0.31));
    for (let j = 0; j < 5; j++) light(c, xx + (k ? -1 : 1) * (17 + 42 * j), 917 + j * 12, 9, k ? cyan : pink, true);
  }
  if (end) {
    const keys = [
      [a.end, 401, 684],
      [54.4, 168, 568],
      [a.land, 582, 700],
      [57.39, 421, 780],
      [58.3, 478, 746],
      [60, 519, 825],
    ];
    travel(c, place, keys, b, 64, cyan);
  } else if (b >= a.plunger) {
    const s = out(b, a.plunger, a.plunger + 0.8);
    travel(
      c,
      place,
      [
        [a.plunger, x, y],
        [3, 345, 568],
        [a.kick, 399, 682],
        [a.languages, 745, 274],
      ],
      b,
      45 + s * 29,
      lemon
    );
  }
  glint(c, 686, 252, 65 * (0.67 + 0.33 * Math.sin(2 * b)));
}

export function languages(c, place, b) {
  lacquer(c, 381, 419, 678, 663);
  wire(c, 'M646 1006H1589Q1853 1006 1853 805V214Q1853 72 1630 72H546', cyan, 17);
  ring(c, 344, 419, 254, b, lemon);
  disc(c, 344, 419, 234, ink, pink, 5);
  marquee(c, '9', 344, 417, 430, 370, true);
  marquee(c, 'languages', 336, 725, 108, 536);
  rect(c, 183, 842, 315, 82, 41, navyFrame, cyan, 3);
  text(c, 'PREVIEW', 340, 878, 41, cyan, 760, 'center', 0.077);
  travel(c, place, a.run, b, 40, lemon);
  for (const [at, x, y, i] of a.run) if (i !== undefined) impact(c, x, y, b, at, lamps[i % 3]);
  for (const [at, , , i] of a.run) {
    if (i === undefined) continue;
    const x = 842 + (i % 3) * 385,
      y = 233 + 299 * Math.floor(i / 3),
      hot = b >= at;
    const color = lamps[(i + Math.floor(i / 3)) % 3],
      pulseNow = pulse(b, at, 0.22);
    glow(c, x, y + 45, 220, 118, '#04041de9');
    if (hot) glow(c, x, y, 236, 160, `${color}bc`);
    rect(c, x - 174, y - 82, 348, 164, 82, hot ? gradient(c, x, y - 84, x, y + 75, white, color, color) : '#37216f');
    const fg = hot ? ink : white;
    const font = ['JP', 'SC', 'KR'][i - 6] ?? 'DM';
    text(c, fields[i], x, y - (i === 4 ? 21 : 6), i === 4 ? 47 : i >= 6 ? 59 : 54, fg, 800, 'center', 0, font);
    if (i === 4) text(c, '(Brasil)', x, y + 25, 32, fg, 660);
    place('pad', x - 1.14 * 80, y, 80, -34 * pulseNow);
  }
}
const navyFrame = '#0c1043';
export function tools(c, place, b) {
  lacquer(c, 960, 317, 1060, 671);
  marquee(c, 'Agent Control', 960, 162, 134, 1400);
  rect(c, 253, 277, 1414, 145, 41, ink, b >= a.essentials ? lemon : cyan, 5);
  text(c, 'Choose MCP tools', 563, 344, 55, cyan, 650);
  line(c, 855, 310, 855, 389, '#ae99e370', 3);
  text(c, '--toolsets essentials', 1266, 341, 61, b >= a.essentials ? lemon : white, 665, 'center', 0.018);
  const keys = [
    [a.tools, 255, -66],
    [15, 174, 479],
    [a.essentials, 319, 460],
    ...a.lanes.map((at, i) => [at, 407 + i * 365, 546]),
    [20, 1805, 402],
    [20.7, 1731, 260],
    [a.shot, 1849, 621],
  ];
  for (let i = 0; i < 4; i++) {
    const x = 412 + 365 * i,
      at = a.lanes[i],
      on = b >= at,
      color = [pink, cyan, lemon, '#77fa98'][i];
    for (const k of [-1, 1]) wire(c, `M${x + 150 * k} 1115V747Q${x + 150 * k} 694 ${x + 118 * k} 668`, on ? color : teal, 13);
    impact(c, x, 546, b, at, color);
    pop(c, place, x, 693, 102, color, pulse(b, at, 0.25), () => {
      const glyph = ['camera', 'video', 'folder', 'pen'][i];
      symbol(c, glyph, x, 693, 87, ink, 3.5);
      symbol(c, glyph, x, 693, 87, on ? white : color, 2);
    });
    rect(c, x - 139, 831, 278, 88, 17, on ? color : ink, color, 2.5);
    text(c, ['Capture', 'Record', 'Library', 'Editor'][i], x, 868, 54, on ? ink : white, 760);
    for (let k = 0; k < 4; k++) light(c, x, 967 + k * 47, 10, color, b > at + k * 0.11);
  }
  travel(c, place, keys, b, 46, goldTrail);
}
const goldTrail = '#ffbc31';

const bumpers = [
  [744, 242, 103, pink],
  [1186, 401, 151, copper],
  [1564, 228, 101, cyan],
];
function surround(c, place, b) {
  for (const s of [-1, 1])
    group(c, 960, 0, 1, 0, 1, () => {
      c.scale(s, 1);
      path(c, 'M938 99L695 429L742 463L574 825L882 398L812 398Z', pink, ink, 13);
      path(c, 'M925 163L714 423L754 444L855 386L777 397Z', lemon);
      wire(c, 'M496 937C728 863 890 695 884 282Q882 67 712 74Q590 63 491-48', cyan, 22);
      wire(c, 'M518 968C744 900 919 701 921 270Q921 37 706 39L614-31', pink, 20);
      wire(c, 'M516 839L762 673L812 468', lemon, 16);
      for (let j = 0; j < 9; j++) light(c, 552 + j * 31, 865 - 20 * j, 10, cyan, Math.floor(b * 3 + j) % 5 !== 0);
      for (let j = 0; j < 3; j++) {
        const x = 779 - j * 59,
          y = 555 + j * 74;
        glow(c, x, y + 18, 38, 62, '#090721dd');
        disc(c, x, y, 24, cyan);
        place('pop', 960 + s * x, y, 24);
      }
    });
}

export function playfield(c, place, b) {
  lacquer(c, 1186, 396, 1107, 646);
  const live = b >= a.studio,
    multi = b >= a.drop;
  surround(c, place, b);
  for (const [x, y, r] of [
    [368, 242, 131],
    [957, 507, 103],
    [529, 721, 71],
    [1515, 644, 110],
  ]) {
    star(c, x, y, r, '#0a0b3fb8', 4, 0.38);
    star(c, x, y, r * 0.82, multi ? lemon : '#ea2d96ab', 4, 0.19);
  }
  for (let i = 0; i < 3; i++)
    group(c, 876 + i * 47, 755 - i * 68, 1, 0.58, 1, () => {
      path(c, 'M-46 34V5L0-31 46 5V34L0 1Z', Math.floor(b + i) % 3 === 0 ? white : lemon, ink, 5);
    });
  group(c, 547, 482, 1, -0.175, 1, () => {
    path(c, 'M-296-92H366L310 77H-337Z', ink, pink, 6);
    marquee(c, multi ? 'MULTIBALL' : 'JACKPOT', 0, -12, multi ? 99 : 110, 621, multi);
  });
  let left = 0,
    right = 0;
  const hits = [0, 0, 0];
  for (const [j, keys] of a.play.entries())
    for (const [at, x, y, id] of keys) {
      if (!live || Math.abs(b - at) > 1.35) continue;
      if (id !== undefined) hits[id] = Math.max(hits[id], pulse(b, at, 0.29));
      else if (y >= 700) {
        if (x < 960) left += pulse(b, at + 0.056, 0.28);
        else right += pulse(b, at + 0.056, 0.28);
      }
      if (at !== a.audio && at !== a.drop) impact(c, x, y, b, at, lamps[j]);
    }
  flipper(c, place, 523, 891, 58, true, Math.min(left, 1));
  flipper(c, place, 1397, 891, 58, false, Math.min(right, 1));
  if (!live) {
    hits[1] = pulse(b, a.shutter, 0.22);
    travel(
      c,
      place,
      [
        [a.shot, 664, 786],
        [a.shutter, 1160, 621],
      ],
      b,
      68,
      lemon
    );
  } else a.play.forEach((keys, j) => travel(c, place, keys, b, 68, lamps[j]));
  for (const [i, [x, y, r, color]] of bumpers.entries()) {
    ring(c, x, y, r + 46, b, color, 20);
    pop(c, place, x, y, r, color, hits[i], () => {
      if (i === 1) {
        star(c, x, y + 9, r * 0.664, ink);
        star(c, x, y, r * 0.6, white);
        star(c, x, y, r * 0.524, gradient(c, x, y - 79, x, y + 87, '#fffbc1', '#ffcd1d', '#ff792d'));
        glint(c, x + 51, y - 22, 40);
      } else bolt(c, x, y, 54, lemon);
    });
  }
}
