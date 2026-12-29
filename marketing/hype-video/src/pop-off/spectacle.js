import { brackets, platform } from '../release-30/app.js';
import {
  disc,
  ease,
  gradient,
  group,
  line,
  mix,
  out,
  path,
  pulse,
  rect,
  symbol,
  tau,
  text,
  white,
} from '../release-30/draw.js';
import { booth, cut, extent, height, padding, right } from './map.js';
import { blue, bursts, cross, cyan, flash, gold, impact, ink, loud, paper, pink, pip, plate, slug, star } from './ink.js';

const { cues } = window.HYPE_CREATIVE;

export function city(g, images, b, t) {
  const chase = ease(b, 1.04, 3.73),
    hit = out(b, cues.question - 0.32, 6.96),
    flat = ease(b, 10.38, cues.flat);
  const snap = pulse(b, cues.stage, 0.42);
  g.begin(t);
  g.draw((c) => {
    c.drawImage(images.aqua, 0, 0, 1920, 1080);
    c.drawImage(images.paper.city(b, cues), 0, 0, 1920, 1080);
    group(c, 0, 0, 1, 0, 1 - flat, () => {
      bursts(c, 932, 505, t, 0.51 + 0.86 * chase * (1 - hit));
      group(c, 324, 139, 1, -0.064, 1, () => {
        rect(c, -232, -65, 457, 127, 10, ink, paper, 7);
        c.drawImage(images.icon, -213, -54, 106, 106);
        text(c, 'Tiny Clips', 56, -22, 62, white, 760);
        text(c, 'Screenshot editor', 56, 34, 32, gold, 680);
      });
    });
    if (b < 4.5) {
      const bank = ease(b, 1, 3);
      pip(
        c,
        398 + 1759 * chase,
        729 - 422 * Math.sin(chase * Math.PI * 0.89) + 185 * bank,
        1.78 - 1.12 * bank,
        -0.33 + bank * 0.64
      );
    }
    impact(c, 955, 489, 346, (b - cues.stage) / 0.85);
  });
  if (hit)
    g.draw(
      (c) =>
        group(c, 0, 0, 1, 0, 1 - flat, () => {
          flash(c, 756, 702, 796, 373, gold);
          loud(c, "Where's", 739, 562, 159, white, cyan);
          loud(c, 'Booth 42?', 735, 754, 224, white, pink, 1063);
          star(c, 235, 650, 60, pink, b * 0.33);
          star(c, 1063, 594, 44, cyan, -b * 0.3, 4, 0.27);
          pip(c, 1525, 700, 1.16, -0.54);
        }),
      {
        scale: 0.43 + 0.58 * hit + 0.114 * pulse(b, 6.31, 0.23) + 0.59 * flat,
        a: hit,
        rz: -0.064 + 0.017 * Math.sin(t * 2.2),
        ry: 1.3 * (1 - hit),
      }
    );
  g.end(0.039 * pulse(b, 2.6, 0.58) + 0.11 * snap + 0.051 * pulse(b, 11.23, 0.37), 14 * snap);
}

function cog(c, x, y, r, angle) {
  group(c, x, y, r / 58, angle, 1, () => {
    for (let i = 0; i < 11; i++) group(c, 0, 0, 1, (tau * i) / 11, 1, () => rect(c, -8, -58, 16, 19, 2, ink));
    disc(c, 0, 0, 46, '#494375', ink, 6);
    disc(c, 0, 0, 30, ink, paper, 2.2);
    disc(c, 0, 0, 13, cyan);
    line(c, -6, 0, 6, 0, ink, 3);
    for (let i = 0; i < 3; i++) disc(c, 36 * Math.cos((i * tau) / 3), 36 * Math.sin((i * tau) / 3), 3.9, paper);
  });
}

export function makePress(scale) {
  return plate(1920, 1080, scale, (c) => {
    rect(c, 0, 0, 1920, 1080, 0, ink);
    rect(c, 175, 256, 1570, 824, 0, '#292a49');
    for (let x = 194; x <= 1740; x += 52) {
      line(c, x, 260, x, 1080, '#191932', 15);
      line(c, x - 10, 260, x - 10, 1080, '#55567d', 4);
    }
    const silver = gradient(
      c,
      0,
      84,
      0,
      426,
      ink,
      '#666699',
      '#bbbcea',
      white,
      '#878dbb',
      '#27254f',
      '#46447a',
      '#7475ac',
      ink
    );
    rect(c, 103, 82, 1714, 348, 88, silver, ink, 15);
    for (const left of [true, false]) {
      c.save();
      if (!left) {
        c.translate(1920, 0);
        c.scale(-1, 1);
      }
      rect(c, 150, 71, 42, 373, 14, silver, ink, 7);
      for (const [i, color] of [cyan, pink, gold, ink].entries()) {
        rect(c, 222 + i * 81, 84, 77, 339, 0, gradient(c, 0, 84, 0, 423, ink, color, paper, color, color, ink));
      }
      rect(c, 0, -46, 140, 1210, 0, blue, ink, 10);
      const band = gradient(c, 0, 0, 158, 0, '#6b96ff', '#805cfb', '#4434ca');
      rect(c, -55, 18, 195, 510, 26, band, ink, 12);
      rect(c, -54, 592, 210, 530, 23, band, ink, 12);
      line(c, 3, 64, 122, 64, '#d2e6ff', 4);
      for (let i = 0; i < 8; i++) path(c, `M33 ${804 + i * 25}l74-16`, null, ink, 14);
      for (const y of [94, 469, 646, 1022]) {
        disc(c, 95, y, 13, ink, white, 2);
        line(c, 88, y + 4, 102, y - 4, paper, 2);
      }
      c.restore();
    }
  });
}

export function press(g, images, b, t) {
  const arrival = out(b, cues.press, 98.14),
    peel = ease(b, 104.52, cues.spread);
  const moves = [arrival, ease(b, 99.16, cues.detail), ease(b, 101.64, cues.invite)];
  const scroll = -960 * (1 - arrival) + 810 * (moves[1] + moves[2]);
  g.begin(t);
  g.draw((c) => c.drawImage(images.rose, 0, 0, 1920, 1080));
  g.draw(
    (c) => {
      group(c, 0, -400 * peel, 1, 0, 1 - peel, () => {
        c.drawImage(images.press, 0, 0, 1920, 1080);
        for (const x of [78, 1842]) {
          cog(c, x, 249, 86, scroll / 172);
          cog(c, x, 379, 60, 0.15 - scroll / 120);
          cross(c, x, 710, 41, paper);
        }
      });
      if (!peel) c.drawImage(images.paper.feed(scroll), 0, 0, 1920, 1080);
      else panel(c, images.prints[2], 960, 618, 720, 0);
    },
    { scale: 1 + 0.66 * (1 - arrival), ry: 0.68 * (1 - arrival), rz: 0.19 * (1 - arrival), y: 540 + 164 * (1 - arrival) }
  );
  const flip = ease(b, cues.press - 1, cues.press + 0.62);
  if (flip < 1) {
    const edge = Math.sin(flip * Math.PI);
    for (const [i, color] of [cyan, pink, gold, null].entries()) {
      g.draw(
        (c) => {
          if (color) rect(c, 213, 178, 1494, 724, 4, color, ink, 6);
          else panel(c, images.prints[2], 960, 540, 725, 0);
        },
        {
          x: 951 - flip * 1486 + (3 - i) * 82 * edge,
          y: 604 - 56 * flip,
          scale: 1 + 1.14 * edge,
          ry: 1.56 * flip,
          rz: -0.083 * edge,
        }
      );
    }
  }
  g.end(0.068 * pulse(b, 95.86, 0.38), 0, 57 * (pulse(b, 99.86, 0.28) + pulse(b, 102.33, 0.28)));
}

function panel(c, img, x, y, h, angle) {
  const w = (h * img.width) / img.height;
  group(c, x, y, 1, angle, 1, () => {
    rect(c, -w / 2 - 8, -h / 2 - 2, w + 39, h + 39, 3, ink);
    rect(c, -w / 2 - 18, -h / 2 - 18, w + 36, h + 36, 2, paper, ink, 6);
    c.drawImage(img, -w / 2, -h / 2, w, h);
    rect(c, -w / 2, -h / 2, w, h, 0, null, ink, 3);
  });
}

export function three(g, images, b, t) {
  const fall = ease(b, 111.16, 112.22),
    fan = out(b, cues.spread, 108.2);
  g.begin(t);
  g.draw((c) => {
    c.drawImage(images.rose, 0, 0, 1920, 1080);
    bursts(c, 960, 589, t, 0.36);
    group(c, 953, 214, fan, -0.027, 1 - fall, () => {
      loud(c, 'One screenshot.', -382, 0, 146, white, cyan, 888);
      loud(c, 'Three stories.', 443, 0, 146, gold, blue, 736);
    });
  });
  const centers = [284, 811, 1500];
  for (let i = 0; i < 3; i++) {
    const img = images.prints[i],
      label = ['DIRECTIONS', 'SIGNING', 'INVITE'][i];
    const amount = fan * (1 - fall),
      y = mix(618, 578, fan),
      h = mix(720, 326, fan);
    // New prints emerge from behind the invitation at a common Booth 42 anchor.
    const inviteAnchor = (booth[0] - (right + extent) / 2) / (height + 2 * padding);
    const anchor = i === 2 ? inviteAnchor : (booth[0] - (right + (i === 0 ? cut : 0)) / 2) / height;
    const x = mix(960 + (inviteAnchor - anchor) * h, centers[i], amount);
    g.draw(
      (c) => {
        panel(c, img, 960, 540, h, 0);
        group(c, 960, 540 + h / 2 + 98, 1.27, 0, amount, () => slug(c, 0, 0, label, 300));
      },
      { x, y, rz: amount * [-0.035, 0.02, -0.027][i], ry: 1.38 * fall, a: i === 2 ? 1 : Math.min(1, amount * 3) }
    );
  }
  g.end(0.035 * (1 - fan), 38 * pulse(b, 111.7, 0.23));
}

export function endCard(g, images, b, t) {
  const turn = out(b, cues.logo, 114.1),
    pop = out(b, 112.4, cues.url + 0.1);
  g.begin(t);
  g.draw((c) => {
    c.drawImage(images.aqua, 0, 0, 1920, 1080);
    bursts(c, 960, 543, t, 0.79);
    group(c, 960, 533, turn, 0, 1, () => {
      panel(c, images.prints[0], -1014, 358, 507, -0.13);
      panel(c, images.prints[2], 429, -362, 484, 0.18);
      star(c, 806, 296, 127, pink, 0.36);
      flash(c, 0, 0, 974, 862, paper);
    });
    group(c, 960, 550, pop, 0, 1, () => {
      text(c, 'Tiny Clips', 0, -91, 185, ink, 815, 'center', -0.018);
      group(c, 0, 70, 1, -0.028, 1, () => loud(c, 'Screenshot editor', 0, 0, 102, gold, pink));
      platform(c, true, -161, 203, 48, ink);
      disc(c, -17, 204, 6, pink);
      platform(c, false, 147, 203, 48, ink);
      rect(c, -299, 273, 620, 124, 62, pink, ink, 5);
      rect(c, -309, 259, 620, 124, 62, ink, ink, 6);
      text(c, 'tinyclips.app', -35, 314, 74, white, 670);
      symbol(c, 'arrow', 230, 319, 51, gold, 2.55);
      star(c, 298, -286, 50, cyan, b * 0.18, 4, 0.31);
      star(c, 360, -357, 31, gold, 0.4);
      pip(c, -499, -322, 1.03, 0.08 * Math.cos(b * 0.6));
    });
    brackets(c, 960, 530 - 318 * turn, 540 - 233 * turn, 498 - 205 * turn, 49, 8, ink);
  });
  g.logo(
    960,
    530 - 318 * turn,
    mix(469, 245, turn),
    0.19,
    1.59 * (1 - turn) + 0.22 * Math.cos(b * 0.53),
    -0.12,
    2.1 * Math.sin(t * 1.74)
  );
  g.end(0.086 * (1 - turn));
}
