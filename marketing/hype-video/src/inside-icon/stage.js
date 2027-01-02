import { platform } from '../release-30/app.js';
import {
  clip,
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
  rect,
  symbol,
  text,
  white,
} from '../release-30/draw.js';
import { dial, gild, glint, gold, motes, still } from './aviary.js';
import { eye, faceplate, mechanism, model } from './works.js';

const { cues } = window.HYPE_CREATIVE;

function shade(c, x, y) {
  const g = c.createRadialGradient(x, y, 162, x, y, 1256);
  g.addColorStop(0, '#050b1800');
  g.addColorStop(0.34, '#0713214a');
  g.addColorStop(0.67, '#071323af');
  g.addColorStop(1, '#030916fd');
  rect(c, 0, 0, 1920, 1080, 0, g);
}

export function velvet(c, t, bright = false) {
  rect(c, 0, 0, 1920, 1080, 0, bright ? '#edddc3' : '#050f1e');
  glow(c, 1475, 476, 1271, 859, bright ? '#fffdf6' : '#005566');
  glow(c, 42, 901, 601, 678, bright ? '#e6b879' : '#984b156b');
  for (const [x, y, r] of [
    [88, 1332, 828],
    [1737, -71, 542],
  ]) {
    group(c, x, y, 1, t * 0.067, 1, () => dial(c, 0, 0, r, bright ? '#a8672840' : '#e4ac6a65'));
  }
  motes(c, t * 0.16);
}

function caseBack(c, media, b, x, y, brand) {
  rect(c, 0, 0, 1920, 1080, 0, '#070e18');
  c.drawImage(faceplate(media.metal, b * 0.36, x, y), 0, 0, 1920, 1080);
  shade(c, x, y);
  glow(c, x, y, 528, 577, '#403af8dc');
  glow(c, x - 47, y - 127, 673, 458, '#2274c84a');
  glow(c, x + 381, y - 341, 474, 383, '#ffba5a35');
  motes(c, b * 0.086);
  if (brand === 'begin') {
    rect(c, 0, 450, 1920, 630, 0, gradient(c, 0, 474, 0, 1032, '#07091700', '#070917df', '#06081cf7'));
  } else if (brand === 'end') {
    rect(c, 0, 0, 1575, 1080, 0, gradient(c, 0, 0, 1436, 0, '#070d1bf3', '#070d1afc', '#081524d9', '#09142a00'));
  }
}

function tunnel(c, media, p, b) {
  rect(c, 0, 0, 1920, 1080, 0, '#041423');
  glow(c, 960, 540, 734, 953, '#00bbc4');
  c.drawImage(mechanism(media.metal, p, b), 0, 0, 1920, 1080);
  shade(c, 960, 540);
  motes(c, p);
  glow(c, 1085, 525, 300, 356, '#66d5ff3d');
  glow(c, 1271, 79, 756, 317, '#ff842a58');
  for (let i = 0; i < 3; i++) {
    const a = i * 1.9 + p * 2.4;
    glint(c, 960 + 326 * Math.cos(a), 540 + 390 * Math.sin(a), 146 * pulse(p, 0.15 + i * 0.312, 0.061));
  }
}

// Eight blades share curved seams; the inner tips form an opening octagon.
function iris(c, x, y, r, open) {
  group(c, x, y, r / 400, -open * 0.76, 1, () => {
    const a = Math.PI / 4,
      s = 400 * open,
      k = 142 * (1 - open);
    for (let i = 0; i < 8; i++)
      group(c, 0, 0, 1, i * a, 1, () => {
        const p = new Path2D();
        p.moveTo(s, 0);
        p.quadraticCurveTo(s + k, k, 400, 0);
        p.arc(0, 0, 400, 0, a);
        p.quadraticCurveTo(Math.SQRT1_2 * s, Math.SQRT1_2 * (s + 2 * k), Math.SQRT1_2 * s, Math.SQRT1_2 * s);
        p.closePath();
        path(c, p, gradient(c, 295, 0, 192, 240, '#40354a', '#b5a58c', '#fff4da', '#ababae', '#404a73'), '#1b2240', 2.6);
      });
    disc(c, 0, 0, 400, null, gradient(c, -333, -314, 270, 311, '#6a3a21', gold, white, gold, '#745131'), 10);
  });
}

function portal(g, media, b, size, opening, enter) {
  const r = size * 0.104;
  g.draw(
    (c) => {
      clip(c, 960 - r, 540 - r, r * 2, r * 2, r, () => {
        if (opening) tunnel(c, media, 0, b);
        iris(c, 960, 540, r, opening);
      });
    },
    { a: enter }
  );
}

export function entrance(g, media, b, t) {
  const push = ease(b, 1.43, cues.dive),
    center = ease(b, 0.98, 2.43);
  const size = 458 * 31 ** push;
  g.begin(t);
  if (size < 2660)
    g.draw(
      (c) => {
        caseBack(c, media, b, 960, 402, 'begin');
        text(c, 'Tiny Clips', 960, 803, 182, white, 725, 'center', -0.017);
      },
      { scale: 1 + push * 3 }
    );
  g.logo(960, 402 + 138 * center, size, 0.17 * (1 - center), -0.32 * (1 - center), 0.065 * (1 - center), 1.9 - b * 1.55);
  if (b >= 2.32) portal(g, media, b, size, ease(b, cues.iris, cues.dive - 0.14), out(b, 2.32, 2.68));
  g.end(0.11 * pulse(b, 2.47, 0.43));
}

export function inside(g, media, b, t) {
  const dive = ease(b, cues.dive - 0.28, cues.eye + 0.41);
  g.begin(t);
  g.draw((c) => tunnel(c, media, dive, b));
  g.end(0.032 * Math.sin(dive * Math.PI) + 0.09 * pulse(b, cues.eye, 0.27));
}

export function daylight(g, media, b, t) {
  const pull = ease(b, cues.eye - 0.29, cues.bird + 1.52),
    z = 37 ** (1 - pull);
  g.begin(t);
  g.draw((c) => still(c, media, z, (960 - eye[0]) * (z - 1), (540 - eye[1]) * (z - 1)));
  g.end(0.129 * pulse(b, cues.eye, 0.38) + 0.067 * pulse(b, 9.87, 0.58));
}

export function retreat(g, media, b, t) {
  g.begin(t);
  const gate = cues.close - 0.8;
  if (b < gate) {
    const p = 0.76 * (1 - ease(b, cues.return - 0.35, gate + 0.08));
    g.draw((c) => {
      tunnel(c, media, p, b);
      if (b < cues.return) c.drawImage(media.drum((b - cues.spool) / (cues.return - cues.spool)), 0, 0, 1920, 1080);
    });
    g.end(0.043 * Math.sin(Math.PI * p), 25 * pulse(b, cues.spool + 0.86, 0.29));
  } else {
    const size = mix(14600, 786, out(b, gate, cues.name - 0.8));
    g.draw((c) => caseBack(c, media, b, 960, 540));
    g.logo(960, 540, size, 0, 0, 0, -2.3);
    portal(g, media, b, size, 1 - ease(b, gate + 0.16, cues.close), 1 - ease(b, cues.close, cues.name - 0.8));
    g.end(0.11 * pulse(b, cues.close - 0.2, 0.32));
  }
}

export function endCard(g, media, b, t) {
  const hold = b - cues.name;
  const p = out(hold, -0.81, 0.16),
    x = mix(960, 1450, p),
    y = mix(540, 582, p);
  g.begin(t);
  g.draw((c) => {
    caseBack(c, media, b, x, y, 'end');
    group(c, 145 - 122 * (1 - p), 0, 1, 0, p, () => {
      text(c, 'Tiny Clips', 0, 231, 164, white, 746, 'left', -0.015);
      line(c, 6, 358, 195, 358, gold, 5);
      text(c, 'The only screenshot and', 0, 458, 73, white, 525, 'left', -0.009);
      text(c, 'screen recording app', 0, 546, 73, white, 525, 'left', -0.009);
      gild(c, 'you need.', 1, 642, 102, 'left');
      rect(c, 0, 784, 435, 113, 57, gradient(c, 0, 786, 385, 899, '#355df0', '#6042dc'), '#b1acff', 2);
      text(c, 'tinyclips.app', 185, 833, 55, white, 620);
      symbol(c, 'arrow', 380, 841, 37, white, 2.35);
      platform(c, true, 566, 839, 39, white);
      disc(c, 673, 839, 4, gold);
      platform(c, false, 798, 839, 39, white);
    });
  });
  g.logo(
    x,
    y,
    mix(786, 452, p),
    p * 0.14,
    p * (0.22 + 0.1 * Math.cos(t * 1.15)),
    p * -0.057,
    2.25 * Math.sin((hold - 2) * 0.58)
  );
  const perch = ease(hold, -0.28, 1.79);
  if (perch)
    g.draw(
      (c) => {
        const d = hold < 7 ? hold + 5.47 : 12.47 + Math.min(hold - 7, 1.9) * 0.55;
        const dx = 530 + 425 * (1 - perch);
        glow(c, 943 + dx, 174, 350, 224, '#011622e6');
        c.drawImage(model(media.metal, d, false, 0.434, dx, -291), 0, 0, 1920, 1080);
        glint(c, 1476, 263, 43 * pulse(b, cues.last, 0.27));
      },
      { a: perch }
    );
  g.end(0, 44 * pulse(hold, -0.52, 0.24));
}
