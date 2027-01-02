import { brackets, cursor, platform, ripple, traffic } from '../release-30/app.js';
import {
  clip,
  disc,
  ease,
  glow,
  gradient,
  group,
  lifted,
  line,
  mix,
  out,
  path,
  pulse,
  random,
  rect,
  symbol,
  tau,
  text,
  white,
} from '../release-30/draw.js';
import { cyan, glint, ink, lemon, marquee, pink, playfield } from './table.js';

const { cues: a } = window.HYPE_CREATIVE;
const chrome = '#202137',
  mac = '#176de8',
  win = '#67d8fa';
function click(c, x, y, b, at, apple = true, size = 68) {
  ripple(c, x, y, b, at, apple ? mac : win, 105);
  cursor(c, x, y, size, apple, pulse(b, at, 0.19));
}

// Default Spotlight: source-over 60% black, with an unchanged opening. Other marks draw later.
function spotlight(c, ellipse, w, h) {
  const x = ellipse ? 891 : 947,
    y = ellipse ? 154 : 202;
  c.beginPath();
  c.rect(0, 0, 1920, 1080);
  if (ellipse) {
    c.moveTo(x + w, y + h / 2);
    c.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, tau);
  } else c.rect(x, y, w, h);
  c.fillStyle = '#00000099';
  c.fill('evenodd');
}

export function sticker(c) {
  const die = new Path2D(
    'M-315-131L-189-139L-174-225L-50-198L13-292L82-198L188-225L191-146L331-164L278-23L342 72L242 118L267 207L103 181L27 266L-74 185L-271 214L-249 125L-350 113L-286 12Z'
  );
  path(c, die, ink, white, 36);
  path(c, die, gradient(c, 0, -232, 0, 196, pink, '#d21b5b', '#62169a'), ink, 10);
  path(c, 'M-249-74H-81M175 121H82M-235 145H66', null, cyan, 16);
  marquee(c, 'NICE', 4, -94, 155, 439);
  marquee(c, 'SHOT!', -6, 41, 180, 550, true);
  glint(c, -205, -129, 50);
  glint(c, 194, 142, 46);
}
function image(c, m, b) {
  const appear = out(b, a.paste, a.paste + 0.92),
    transform = ease(b, a.paste + 0.75, a.twist);
  const x = mix(588, 484, appear),
    y = mix(457, 526, appear);
  group(c, x, y, appear * 0.98, -0.224 * transform, 1, () => {
    c.drawImage(m.sticker, -388, -333, 776, 666);
    const alpha = 1 - ease(b, a.twist + 0.03, a.twist + 0.87);
    group(c, 0, 0, 1, 0, alpha, () => {
      rect(c, -391, -333, 782, 666, 0, null, win, 5);
      for (const i of [-391, 391]) for (const j of [-333, 333]) disc(c, i, j, 15, white, mac, 4);
      line(c, 0, -335, 0, -402, win, 4);
      disc(c, 0, -402, 20, white, mac, 5);
      click(c, 6, -398, b, a.twist, true, 100);
    });
  });
}
function screen(c, x, y, w, paint) {
  const h = (w * 9) / 16;
  clip(c, x - w / 2, y - h / 2, w, h, 12, () => group(c, x - w / 2, y - h / 2, w / 1920, 0, 1, paint));
}
function tool(c, x, y, name, active) {
  const fg = active ? white : ink;
  rect(c, x - 176, y - 41, 352, 82, 19, active ? mac : '#dbe4fe');
  if (name === 'Spotlight') {
    rect(c, x - 133, y - 22, 54, 44, 7, fg);
    disc(c, x - 106, y, 15, active ? mac : '#dbe4fe');
  } else {
    symbol(c, 'image', x - 97, y, 42, fg);
    symbol(c, 'down', x + 111, y, 34, fg);
  }
  text(c, name, x + (name === 'Spotlight' ? 37 : 9), y - 4, 42, fg, 602);
}
function bar(c, b, y) {
  const adding = b >= a.image;
  tool(c, 1039, y, 'Spotlight', !adding);
  tool(c, 1416, y, 'Image', adding);
  if (b < a.ellipse) {
    const go = ease(b, a.ellipse - 0.48, a.ellipse);
    click(c, mix(1191, 1186, go), mix(y + 14, 279, go), b, a.ellipse - 0.48);
  }
  if (b < a.image - 0.53 || b >= a.paste + 0.41) return;
  const open = out(b, a.image, a.image + 0.72) * (1 - out(b, a.paste, a.paste + 0.41));
  // Keep the target in view to the right of the menu.
  group(c, 673, y - 330 * open, 1, 0, open, () => {
    lifted(c, 0, 0, 533, 272, 25, '#fafbff', 43);
    rect(c, 13, 95, 507, 82, 11, mac);
    ['Choose Image\u2026', 'From Clipboard', 'Take Screenshot\u2026'].forEach((label, i) => {
      const color = i === 1 ? white : ink;
      symbol(c, ['image', 'copy', 'camera'][i], 55, 53 + i * 82, 42, color);
      text(c, label, 103, 49 + i * 82, 42, color, 567, 'left');
    });
  });
  const choose = ease(b, a.image + 0.31, a.paste - 0.23);
  if (b <= a.paste) click(c, 1509 - 361 * choose, y + 11 - 192 * choose, b, choose ? a.paste : a.image);
}
function feature(c, x, label, context, os) {
  platform(c, os === 'mac', x, 365, 52, white);
  marquee(c, label, x, 519, 114, 517, true);
  text(c, context, x, 653, 59, white, 605, 'center', -0.006);
}
function velvet(c, apple) {
  rect(c, 0, 0, 1920, 1080, 0, '#0b0932');
  glow(c, apple ? 1197 : 776, 538, 1084, 1069, '#4531bd');
  for (const s of [-1, 1]) {
    const x = apple ? 1262 : 716;
    glow(c, x, 537 + 524 * s, 736, 224, s === 1 ? '#ff215560' : '#2ab5ff79');
    group(c, x, 540, 1, s * 0.054, 1, () => {
      c.scale(apple ? -1 : 1, s);
      for (const [i, col] of [cyan, pink, lemon].entries())
        path(c, `M-410 ${481 + 19 * i}H780L1503 ${222 + 22 * i}`, null, `${col}87`, 5);
    });
  }
}
export function screenshot(g, m, b, t) {
  const land = out(b, a.shutter, a.ellipse),
    grow = ease(b, a.ellipse, a.focus);
  const title = ease(b, a.image - 0.42, a.image + 0.59),
    exit = ease(b, 35.32, 36.13);
  const x = mix(960, 1228, land),
    w = mix(1920, 1184, land),
    y = mix(540, 517, land);
  g.begin(t);
  g.draw((c) => {
    velvet(c, true);
    const image = title > 0.5;
    group(c, 0, -114 * (image ? title - 1 : title), 1, 0, Math.abs(1 - 2 * title) * land * (1 - exit), () => {
      feature(c, 305, image ? 'Add images' : 'Spotlight', image ? 'to screenshots.' : 'in screenshots.', 'mac');
    });
  });
  g.draw(
    (c) => {
      group(c, 0, 0, 1, 0, land, () => {
        lifted(c, 612, 82, 1232, 909, 32, '#f7f8fe', 61);
        traffic(c, 658, 137);
        text(c, 'Edit Screenshot', 1228, 134, 37, ink, 650);
      });
      screen(c, x, y, w, () => {
        c.drawImage(m.still, 0, 0, 1920, 1080);
        if (land < 0.89) brackets(c, 960, 540, 1782, 961, 90, 8);
        if (grow > 0) {
          spotlight(c, true, 628 * grow, 615 * grow);
          if (b < a.focus + 0.63)
            brackets(c, 891 + 314 * grow, 154 + 307.5 * grow, 628 * grow, 615 * grow, 57 * grow, 5, win);
        }
        if (b >= a.ellipse && b < a.focus + 0.62) click(c, 891 + 628 * grow, 154 + 615 * grow, b, a.focus, true, 111);
        if (b > a.paste) image(c, m, b);
      });
      group(c, 0, 0, 1, 0, land, () => bar(c, b, 918));
    },
    { x: 960 - 315 * exit, ry: 0.61 * exit, rz: -0.03 * Math.sin(Math.PI * land), a: 1 - 0.84 * exit }
  );
  g.end(0.048 * pulse(b, 23.32, 0.23), 67 * exit, 0, 0.21 * pulse(b, a.shutter, 0.19));
}

function musicNote(c, x, y, s, color) {
  group(c, x, y, s, 0, 1, () => {
    path(c, 'M-14 16V-20L22-26V9M-14-12L22-18', null, color, 5);
    disc(c, -21, 16, 9, color);
    disc(c, 15, 10, 9, color);
  });
}
function music(c, b) {
  const imported = b >= a.drop;
  const x = 1587;
  marquee(c, 'Add music', x, 239, 132, 525, true);
  text(c, 'to Studio videos.', x, 375, 55, white, 600);
  lifted(c, x - 241, 472, 482, 370, 26, chrome, 33);
  symbol(c, 'mic', x - 178, 546, 49, win);
  text(c, 'Audio', x - 127, 543, 49, white, 655, 'left');
  text(c, 'Add', x - 188, 636, 35, '#dddff9', 540, 'left');
  rect(c, x - 201, 686, 405, 108, 14, imported ? '#414260' : win);
  if (imported) symbol(c, 'tick', x - 118, 740, 45, win, 2.6);
  else musicNote(c, x - 123, 742, 0.84, ink);
  text(c, imported ? 'Tilt.wav' : 'Music\u2026', x + 11, 736, 49, imported ? white : ink, 666);
  if (!imported) click(c, x + 139, 768, b, a.add, false);
}
function timeline(c, b) {
  const from = 337,
    width = 904;
  const pos = (v) =>
    from + (width * (v - a.studio - Math.max(0, Math.min(a.drop, v) - a.audio))) / (a.end - a.studio - (a.drop - a.audio));
  const focus = pos(a.on),
    duration = pos(a.off) - focus;
  const sound = out(b, a.drop, a.drop + 0.74);
  symbol(c, 'pen', 152, 818, 44, win);
  text(c, 'Annotate', 205, 819, 27, white, 580, 'left');
  rect(c, from, 786, width, 64, 9, '#14162a');
  rect(c, focus, 786, duration, 64, 9, b >= a.on && b < a.off ? '#8955d7' : '#593c95');
  text(c, 'Spotlight', focus + duration / 2, 817, 36, white, 640);
  if (sound)
    group(c, 0, 0, 1, 0, sound, () => {
      musicNote(c, 151, 900, 0.76, win);
      text(c, 'Music', 206, 894, 33, white, 606, 'left');
      clip(c, from, 864, width * sound, 69, 10, () => {
        rect(c, from, 864, width, 69, 10, '#147073');
        const r = random(33);
        for (let j = 0; j < 133; j++) {
          const h = 3 + r() * 21;
          line(c, 348 + 6.65 * j, 898 - h, 348 + 6.65 * j, 898 + h, '#67fecc', 3.5);
        }
      });
    });
  const x = pos(b);
  path(c, `M${x - 12} 767h24v11l-12 13 -12-13Z`, white);
  const overLabel = Math.abs(x - focus - duration / 2) < 87;
  line(c, x, 775, x, overLabel ? 795 : 850 + 84 * sound, white, 3.6);
  if (overLabel) line(c, x, 841, x, 850, white, 3.6);
}
export function studio(g, m, b, t) {
  const arrive = out(b, a.studio, a.studio + 1.25),
    full = ease(b, a.game - 0.57, a.game + 0.38);
  const audio = out(b, a.audio, a.audio + 1.04);
  const alive = b > a.audio && b < a.drop ? a.audio : b;
  g.begin(t);
  g.draw(
    (c) => {
      velvet(c, false);
      group(c, 0, 0, 1, 0, 1 - full, () => {
        lifted(c, 63, 68, 1250, 906, 24, chrome, 55);
        c.drawImage(m.icon, 102, 93, 44, 44);
        text(c, 'Studio', 174, 114, 39, white, 618, 'left');
        line(c, 1104, 117, 1125, 117, white, 2);
        rect(c, 1178, 108, 18, 18, 2, null, white, 2);
        path(c, 'M1253 108l18 18m0-18-18 18', null, white, 2);
        timeline(c, b);
        if (b < a.audio) feature(c, 1591, 'Spotlight', 'timed in Studio.', 'win');
        else group(c, 83 * (1 - audio), 0, 1, 0, audio, () => music(c, b));
      });
      screen(c, mix(688, 960, full), mix(453, 540, full), mix(1060, 1920, full), () => {
        c.drawImage(
          m.board((ctx, p) => playfield(ctx, p, alive)),
          0,
          0,
          1920,
          1080
        );
        if (b >= a.on && b < a.off) spotlight(c, false, 468, 646);
      });
    },
    { x: 960 + 275 * (1 - arrive), ry: -0.36 * (1 - arrive) }
  );
  g.end(0.058 * pulse(b, a.game - 0.07, 0.22), 53 * (1 - arrive));
}
