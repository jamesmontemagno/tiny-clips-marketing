import { platform, ripple } from '../release-30/app.js';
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
  span,
  symbol,
  tau,
  text,
  white,
} from '../release-30/draw.js';
import { glint, gold, mist, plane } from './flight.js';

const { cues } = window.HYPE_CREATIVE;

function night(c, b, x, r) {
  rect(c, 0, 0, 1920, 1080, 0, '#080e28');
  glow(c, x, 502, 864, 811, '#4732e7c4');
  glow(c, x - 398, 175, 826, 453, '#1999c867');
  glow(c, 1824, 811, 939, 614, '#8919c841');
  glow(c, 646, 1125, 659, 489, '#953d5470');
  const rng = random(33);
  for (let j = 0; j < 327; j++) {
    const px = rng() * 2100 - 74 + (r - 420) * 0.024 * Math.cos(j),
      py = rng() * 1220 - 40;
    const z = 0.81 + 2.32 * rng() ** 3;
    disc(c, px, py, z, '#e3f9ffd1');
    if (z > 2.84) glint(c, px, py, 10 + 6 * Math.sin(b * 0.7 + j));
  }
  group(c, x, 540, r / 418, -0.45, 1, () => {
    for (const i of [0, 1, 2]) {
      c.beginPath();
      c.ellipse(0, 0, 713 + 32 * i, 243 + 34 * i, 0, 0, tau);
      c.strokeStyle = i === 1 ? '#70c1fd65' : '#95e1ff30';
      c.lineWidth = 2.1;
      c.stroke();
    }
    for (let i = 0; i < 7; i++) {
      const a = b * 0.058 + i * 2.2,
        xx = 745 * Math.cos(a),
        yy = 277 * Math.sin(a);
      if (i % 2) glint(c, xx, yy, 31);
      else disc(c, xx, yy, 7, gold);
    }
  });
}
function name(c, x, y, size) {
  text(c, 'Tiny Clips', x, y, size, white, 725, 'center', -0.014);
}

// The paper and the cursor share their tip. Pivot there while the two wings unfold.
function pointer(c, px, py, s, a, bank, fold) {
  plane(c, px - s * 332 * Math.cos(a), py - s * 332 * Math.sin(a), s, a, bank, fold);
}
function bezier(from, p, q, to, t) {
  const u = 1 - t;
  return from.map((v, i) => v * u ** 3 + 3 * t * u * (p[i] * u + q[i] * t) + t ** 3 * to[i]);
}
function streak(c, curve, t, len) {
  const [x, y] = curve(t - len),
    tip = curve(t);
  const ribbon = new Path2D();
  for (let j = 0; j <= 38; j++) ribbon.lineTo(...curve(t - len + (len * j) / 38));
  path(c, ribbon, null, gradient(c, x, y, ...tip, '#fe652600', '#ffb7476b', '#ffba5365'), 46);
  path(c, ribbon, null, gradient(c, x, y, ...tip, '#ff912800', gold, white), 12);
}

export function takeoff(g, m, b, t) {
  const center = 549,
    y = 540;
  const tap = ease(b, 0, cues.click),
    bloom = ease(b, cues.click, 6),
    fold = ease(b, 4.21, 6.39);
  const launch = ease(b, 6, cues.stops[0].at),
    turn = ease(b, 10.58, 12.23);
  const r = mix(56, 415, bloom) * (1 + turn * 9),
    x = mix(center, 970, turn);
  g.begin(t);
  g.draw((c) => night(c, b, x, 483));
  if (bloom < 1)
    g.logo(
      center,
      y,
      540 - 28 * pulse(b, cues.click, 0.25),
      0.22 * (1 - tap),
      -0.53 * (1 - tap),
      -0.17 * (1 - tap),
      b - 1,
      1 - bloom
    );
  g.draw((c) => {
    group(c, x, y, 1, 0, out(b, cues.click, cues.click + 0.7), () => {
      c.translate(-x, -y);
      m.world.globe(c, x, y + 0.193 * r * turn, r, -2.71 + 1.42 * ease(b, cues.click, 11.5));
      glint(c, x - 0.71 * r, y - r * 0.697, 106 * bloom);
    });
    const change = ease(b, 5.86, 7.31),
      leave = 1 - turn;
    group(c, 1397 + 440 * turn, 500, 1, 0, leave, () => {
      name(c, 0, -110, 166);
      group(c, 0, -90 * change, 1, 0, 1 - span(change, 0, 0.46), () => {
        text(c, 'Screenshots, screen', 0, 104, 80, white, 525);
        text(c, 'recordings and GIFs.', 0, 202, 80, white, 525);
      });
      group(c, 0, 119 * (1 - change), 1, 0, span(change, 0.46, 1), () => {
        text(c, 'Now in 9 languages.', 0, 119, 81, gold, 712);
      });
    });
    mist(c, b - 12, 0);
    ripple(c, center, y, b, cues.click, gold, 207);
    if (!fold) pointer(c, mix(780, center, tap), mix(809, y, tap), 0.292 - 0.049 * pulse(b, cues.click, 0.24), -1.99, 0, 0);
    else {
      const curve = (q) => bezier([center, 501], [181, 191], [103, 961], [705, 716], q);
      const [px, py] = curve(launch);
      if (launch > 0) streak(c, curve, launch, Math.min(0.58, launch));
      const [tx, ty] = curve(launch + 0.001);
      const a = launch ? Math.atan2(ty - py, tx - px) : mix(-1.99, -2.44, fold);
      plane(
        c,
        mix(center + 41, px, fold),
        mix(y + 88, py, fold),
        0.292 + 0.33 * fold + 0.188 * launch,
        a,
        0.88 + 1.87 * Math.sin(launch * Math.PI),
        fold
      );
    }
  });
  g.end(0.042 * pulse(b, 4.48, 0.34) + 0.13 * pulse(b, 11.42, 0.37));
}

// A full circle with a tangent cubic tail. The route is skywriting, not a political map.
function route(p) {
  if (p <= 0.647) {
    const a = (tau * p) / 0.647;
    return [205 * Math.cos(a), -119 + 205 * Math.sin(a)];
  }
  return bezier([205, -119], [205, 234], [76, 382], [-177, 291], (p - 0.647) / 0.353);
}
function traveled(b) {
  const p = span(b, cues.orbit + 0.36, cues.nine);
  return mix(p, p * p * (3 - 2 * p), 0.54);
}
function neon(c, progress, b) {
  if (progress < 0.002) return;
  const stroke = new Path2D();
  const rng = random(459);
  for (let i = 0; i <= Math.ceil(240 * progress); i++) {
    const [x, y] = route(Math.min(progress, i / 240));
    stroke.lineTo(x, y);
    const dx = rng() * 136 - 68,
      dy = rng() * 134 - 67;
    if (i % 5 === 0) glint(c, x + dx, y + dy, (0.5 + 0.5 * Math.sin(i + b * 0.72)) * 15);
    else disc(c, x + dx, y + dy, 1.5 + rng() * 1.18, gold);
  }
  group(c, 5, 14, 1, 0, 1, () => path(c, stroke, null, '#080e5467', 78));
  const foil = gradient(c, -133, -331, 219, 327, '#ffc658', '#ffee86', '#ffb006', '#fff294', '#ffae03');
  for (const [color, w] of [
    ['#ffbb3e4a', 95],
    ['#ff924353', 83],
    ['#703822', 72],
    ['#fb7e1c', 69],
    [foil, 56],
    ['#fffac4', 22],
  ])
    path(c, stroke, null, color, w);
  for (const { note } of cues.stops) {
    if (b < note) break;
    const [x, y] = route(traveled(note));
    disc(c, x, y, 16, '#f37e1a');
    disc(c, x, y, 10, white);
    glint(c, x, y, 162 * pulse(b, note + 0.21, 0.34));
  }
}

export function returnFlight(g, m, b, t) {
  const wide = ease(b, cues.orbit, cues.nine + 0.53),
    card = ease(b, 95.1, 97.75);
  const distance = traveled(b);
  const [px, py] = route(distance),
    [u, v] = route(distance - 0.0001);
  const dir = Math.atan2(py - v, px - u);
  const scale = mix(2.19, 1.076, wide) - 0.209 * card;
  const x = 960 - px * scale * (1 - wide) - 444 * card,
    y = 540 - py * scale * (1 - wide);
  const home = ease(b, 101.85, cues.home),
    badge = out(b, cues.card, 97.79);
  g.begin(t);
  g.draw((c) => {
    night(c, b, x, 437 * scale);
    m.world.globe(c, x, y, 453 * scale, 2.25 - 0.208 * (b - 84));
    group(c, x, y, scale, 0, 1, () => {
      disc(c, 0, 0, 453, '#121b5528');
      glint(c, -270, -365, 159);
      neon(c, distance, b);
    });
    if (card) {
      const fade = gradient(c, 911, 0, 1858, 0, '#060a1f00', '#0a0e32ab', '#12183700');
      rect(c, 911, 0, 1009, 1080, 0, fade);
      group(c, 1404 + (1 - card) * 624, 0, 1, 0, card, () => {
        name(c, 0, 416, 156);
        text(c, 'Now in 9 languages.', 0, 588, 78, gold, 690, 'center', -0.008);
        platform(c, true, -153, 717, 49, white);
        disc(c, -9, 717, 4, gold);
        platform(c, false, 151, 717, 49, white);
        rect(c, -301, 807, 602, 127, 64, gradient(c, -290, 819, 226, 928, '#405aff', '#6439ed'), '#e3defe91', 2);
        text(c, 'tinyclips.app', -34, 865, 67, white, 646);
        symbol(c, 'arrow', 223, 868, 45, white, 2.44);
      });
    }
    if (b < cues.orbit + 1) mist(c, b - cues.orbit, 9);
  });
  if (badge) g.logo(1404, 212, 198 * badge, 0.102, -0.32 * (1 - home) + 1.85 * (1 - badge), 0, 2 * Math.sin(b));
  g.draw((c) => {
    if (home === 0) {
      const a = dir - 1.83 * (1 - out(b, cues.orbit, cues.orbit + 1.3));
      plane(c, x + scale * px, y + scale * py, scale * 0.372, a, 0.58 + 0.24 * Math.sin(b));
    } else {
      const back = (p) => bezier([x + scale * px, y + scale * py], [-281, 513], [530, -133], [1404, 212], p);
      const [xx, yy] = back(home),
        [u, v] = back(home - 0.0001);
      const unfold = out(b, cues.home, cues.home + 1.18);
      group(c, 0, 0, 1, 0, 1 - unfold, () => streak(c, back, home, Math.min(home, 0.3)));
      const angle = mix(Math.atan2(yy - v, xx - u), -2, unfold);
      plane(c, xx + 24 * unfold, yy + 53 * unfold, mix(0.322, 0.176, unfold), angle, 0.65, 1 - unfold);
      glint(c, xx, yy, 188 * pulse(b, cues.home, 0.254));
    }
  });
  g.end(0.036 * pulse(b, cues.orbit, 0.34), 32 * pulse(b, cues.card + 0.44, 0.47));
}
