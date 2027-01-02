import { clip, disc, ease, group, lifted, mix, out, pulse, rect, span, text } from '../release-30/draw.js';
import { coast, cream, gold, headline, ink, screen, screenHeight, tap, ticket } from './coast.js';
import { compose, glint, pop } from './stage.js';

const a = window.HYPE_CREATIVE.cues;

function gate(c, m, b) {
  if (b < a.point) {
    rect(c, 195, 1372, 850, 337, 0, '#fff9eb');
    rect(c, 588, 1251, 454, 220, 0, '#fff9eb');
    c.drawImage(m.gate, 699, 1388);
    group(c, 813, 1472, pop(b, a.lens), 0, 1, () => {
      clip(c, -231, -230, 462, 462, 231, () => c.drawImage(m.iphone, -813, -1472));
    });
    tap(c, 813, 1472, b - a.lens + 0.2, 153);
    const t = span(b, a.draw, a.point);
    if (t > 0) {
      const x = 224 + 107 * t + 281 * t * t;
      const y = 1403 + 659 * t - 478 * t * t;
      clip(c, 204, 1391, x - 204, 296, 0, () => c.drawImage(m.iphone, 0, 0));
      disc(c, x, y, 37 * pulse(t, 0.5, 0.48), '#027aff', cream, 5);
    }
  }
  glint(c, 944, 1342, 77, b, a.point);
}

function mask(c, m, b) {
  for (const [start, y, width] of [[a.guest, 1206, 532], [a.code, 1403, 263]]) {
    const p = ease(b, start, start + 1.33);
    const x = 210 + width * p;
    if (p < 1) clip(c, x - 2, y - 2, width * (1 - p) + 4, 81, 0, () => c.drawImage(m.code, 207, 1201));
    const touch = pop(b, start - 0.12, 0.35) * (1 - out(b, start + 1, start + 1.5));
    if (touch > 0) disc(c, x, y + 77 * p, 33 * touch, '#0679ee', cream, 5 * touch);
    tap(c, x, y + 77, 1.5 * (b - start - 1), 47);
  }
}

function steps(c, m, b) {
  if (b >= a.start + 0.85) return;
  c.drawImage(m.route, 283, 488, 1561, 1083);
  const stops = [[564, 1291], [1064, 1004], [1445, 744]];
  for (const [i, [x, y]] of stops.entries()) {
    const hit = a.stamps[i];
    if (i < 2) {
      // Trace the route without the selection handles; land on the actual selected layer at the pullback.
      const road = i === 0
        ? 'M564 1291 L678 1256 Q709 1247 727 1220 L805 1101 Q823 1073 852 1065 L1064 1004'
        : 'M1064 1004 L1158 973 Q1179 966 1187 945 L1242 824 Q1252 801 1276 794 L1445 744';
      const width = (stops[i + 1][0] - x) * out(b, hit + 0.36, a.stamps[i + 1] + 0.54);
      if (width) clip(c, x, 696, width, 680, 0, () => {
        c.strokeStyle = '#114caa';
        c.lineWidth = 25;
        c.stroke(new Path2D(road));
      });
    }
    group(c, x, y, pop(b, hit - 0.11, 0.64), 0, 1, () => {
      disc(c, 0, 0, 90, '#e83b2a');
      clip(c, -85, -85, 170, 170, 85, () => c.drawImage(m.ipad, -x, -y));
    });
    tap(c, x, y, b - hit, 91);
  }
  group(c, 674, 1314, pop(b, a.start, 0.75), 0, 1, () => {
    clip(c, 0, -44, 758, 169, 0, () => c.drawImage(m.ipad, -674, -1314));
  });
}

function poster(g, m, b) {
  const end = b >= a.beta;
  const cue = end ? a.beta : 0;
  const p = 1 - out(b, cue, cue + 2.25);
  const go = end ? 0 : ease(b, a.ticket - 1.2, a.ticket + 0.25);
  g.draw((c) => {
    coast(c, b, 960 - 452 * go, 290 + 48 * p - 150 * go);
    group(c, 960, 490, 1 - 0.36 * go, 0, 1 - go, () => {
      const z = (end ? 0.53 : 1.58) * p + 1 - p;
      group(c, 0, -287, z, -0.36 * p, 1, () => {
        lifted(c, -105, -105, 210, 210, 54, ink, 35);
        c.drawImage(m.icon, -108, -108, 216, 216);
        glint(c, 90, -82, 85, b, cue + 1);
      });
      text(c, 'Tiny Clips', 0, 26 * p, 184, cream, 955, 'center', -0.036);
      const land = out(b, cue + 0.33, cue + 1.47);
      group(c, 0, (end ? 149 : 171) + 80 * (1 - land), 1, 0, end ? land : 1, () => {
        text(c, end ? 'Join the mobile beta' : 'goes mobile.', 0, 0, end ? 94 : 144, gold, 400, 'center', -0.024, 'Script');
      });
      group(c, 0, end ? 278 : 361, 1, 0, out(b, cue + 1.2, cue + 2), () => {
        text(c, end ? 'TestFlight  ·  Google Play testing' : 'iPhone  ·  iPad  ·  Android', 0, 0, end ? 59 : 67, cream, 695, 'center', -0.012);
      });
    });
    if (end) ticket(c, b, a.url);
  });
  const sway = Math.sin(b * 0.32);
  const size = end ? 0.795 : 0.84;
  screen(g, m.riviera, {
    x: 1643 + (end ? -44 : 97) * p + 691 * go, y: 530 + (end ? 0 : -103) * p - 16 * sway,
    scale: size + (end ? 0.095 : -0.08) * p, ry: 0.1 - (end ? 0.32 : 0.89) * p,
    rz: 0.096 + (end ? 0.003 : 0.24) * p,
  });
  screen(g, m.iphone, {
    x: 277 - (end ? 395 : 72) * p + 276 * go, y: 525 + 128 * p + 16 * sway - 45 * go,
    scale: size - 0.07 * p + 0.56 * go, ry: -0.1 + 0.93 * p + 0.24 * go, rz: -0.096 - 0.18 * p + 0.162 * go,
  }, end ? undefined : (c) => gate(c, m, b));
  g.end(0.038 * pulse(b, a.ticket - 0.49, 0.3));
}

function boarding(g, m, b) {
  const dive = ease(b, a.ticket, a.lens);
  const drift = span(b, a.lens, a.pass);
  const swipe = ease(b, a.pass - 0.93, a.pass + 0.28);
  g.draw((c) => {
    coast(c, b, 508, 140);
    headline(c, b, a.ticket, 1503 - swipe * 2080, 660, 197, 'Point', 'it out.');
  });
  screen(g, m.iphone, {
    x: 550 - 95 * dive - swipe * 1540, y: 491 - 139 * dive,
    scale: 1.4 + 1.04 * dive + 0.071 * drift, ry: mix(0.14, 0.04, dive) - 0.2 * drift,
    rz: 0.066 - 0.121 * dive + 0.047 * drift,
  }, (c) => gate(c, m, b));
  g.end(0.036 * pulse(b, a.ticket + 1, 0.36), 119 * pulse(b, a.pass - 0.24, 0.34));
}

function checkIn(g, m, b) {
  const arrive = 1 - out(b, a.pass, a.pass + 1);
  const dive = ease(b, a.pass + 0.7, a.guest + 0.06);
  const leave = ease(b, a.map - 0.97, a.map + 0.4);
  g.draw((c) => {
    coast(c, b, 1390, 119, 'jade');
    headline(c, b, a.pass, 483 + 650 * arrive - 910 * leave, 759, 184, 'Hide', 'the code.', '#ffdf7a');
  });
  screen(g, m.android, {
    x: 1390 + 642 * arrive + 124 * dive - 550 * leave, y: 552 - 163 * dive - 360 * leave,
    scale: 1.02 + 1.38 * dive + 1.8 * leave, ry: -0.29 - 0.95 * arrive + 0.4 * dive,
    rz: 0.07 - 0.077 * span(b, a.pass, a.map) - 0.35 * leave,
  }, (c) => mask(c, m, b));
  g.end(0.121 * leave + 0.04 * pulse(b, a.pass + 1.39, 0.24), 119 * arrive);
}

function directions(g, m, b) {
  const pan = span(b, a.map, a.stamps[2]);
  const settle = ease(b, a.stamps[2] + 0.12, a.start + 1.36);
  const leave = ease(b, a.photo - 1, a.photo + 0.36);
  const scale = mix(3.45, 0.908, settle) + 4 * leave;
  const z = scale * screenHeight / m.ipad.height;
  g.draw((c) => {
    coast(c, b, 662, 570, 'dusk');
    headline(c, b, a.start + 0.42, 1585 + 3250 * leave, 501, 139, 'Show', 'the way.', ink, ink);
  });
  screen(g, m.ipad, {
    x: mix(mix(960 + (477 - 298 * pan) * z, 648, settle), 960 - 72 * z, leave),
    y: mix(540 - (151 - 196 * pan) * z, 526, settle) + 236 * z * leave,
    scale, ry: 0.145 * settle * (1 - leave),
    rz: 0.14 * (1 - pan) - 0.039 * settle - 0.085 * leave,
  }, (c) => steps(c, m, b));
  g.end(0.083 * (1 - out(b, a.map, a.map + 0.64)) + 0.034 * pulse(b, 26.26, 0.3) + 0.176 * leave);
}

function frame(g, m, b) {
  const arrive = 1 - out(b, a.photo, a.frame + 0.65);
  const share = ease(b, a.beta - 1.53, a.beta + 0.3);
  g.draw((c) => {
    coast(c, b, mix(1387, 960, share), mix(173, 338, share));
    headline(c, b, a.photo + 0.93, 560 - 1136 * share, 781, 193, 'Frame', 'a photo.');
  });
  screen(g, m.riviera, {
    x: 1387 - 427 * arrive + 212 * share, y: 528 + 333 * arrive,
    scale: 0.99 + 3.12 * arrive - 0.1 * share, ry: -0.22 * (1 - arrive), rz: -0.28 * arrive + 0.099,
  }, (c) => {
    const z = 1.4 - 0.4 * ease(b, a.frame - 0.75, a.frame + 0.45);
    const reveal = span(b, a.frame, a.frame + 0.68);
    if (reveal < 1) {
      clip(c, 0, 206, 1080, 1540, 0, () => {
        c.translate(540, 976);
        c.scale(z, z);
        c.translate(-540, -976);
        c.drawImage(m.riviera, 0, 0);
        clip(c, 291 + 508 * reveal, 457, 508 * (1 - reveal), 145, 0, () => c.drawImage(m.sky, 291, 457));
      });
    }
    glint(c, 909, 393, 159, b, a.frame + 0.23);
    glint(c, 162, 1521, 134, b, a.frame + 0.84);
  });
  g.end(0.124 * arrive, 26 * pulse(b, a.beta - 0.53, 0.33));
}

await compose('mobile-beta', ['iphone', 'android', 'ipad', 'riviera', 'gate', 'code', 'route', 'sky'], [
  [0, poster], [a.ticket, boarding], [a.pass, checkIn], [a.map, directions], [a.photo, frame], [a.beta, poster],
], [0, 4, 8.75, 10, 11.4, 13.5, 15.92, 16.97, 19.75, 20.83, 22.9, 24.6, 25.85, 28, 30.3, 33.2, 36.9, 45]);
