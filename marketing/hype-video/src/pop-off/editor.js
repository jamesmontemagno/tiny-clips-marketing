import { brackets, cursor, platform, ripple, traffic } from '../release-30/app.js';
import {
  clip,
  disc,
  ease,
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
  text,
  white,
} from '../release-30/draw.js';
import { bursts, cyan, gold, impact, ink, loud, paper, pink, pip, slug, star } from './ink.js';
import {
  arrow,
  badge,
  callout,
  canvasStyle,
  cut,
  extent,
  height,
  lens,
  map,
  padding,
  right,
  routePoint,
  signing,
  stamp,
  stamps,
  starX,
  starY,
} from './map.js';

const { cues } = window.HYPE_CREATIVE;
const dark = '#212336',
  win = '#85dcff';

// An ink swipe hides the reset to a fresh edit; both sides of each cut evaluate the same pose.
function swipe(g, b) {
  const reverse = b > 51,
    d = b - (reverse ? cues.styles : cues.windows);
  if (Math.abs(d) >= 1.1) return;
  g.draw((c) => {
    c.translate(960, 540);
    if (reverse) c.scale(-1, 1);
    c.rotate(-0.1);
    c.translate(d * (1500 + 1610 * d * d), 0);
    const r = random(61);
    const streak = new Path2D();
    for (let i = 0; i <= 60; i++) streak.lineTo(-1350 + (r() - 0.6) * 562, -720 + i * 24);
    for (let i = 60; i >= 0; i--) streak.lineTo(1340 + (r() - 0.36) * 530, -720 + i * 24);
    streak.closePath();
    path(c, streak, ink, reverse ? gold : pink, 73);
    for (let i = 0; i < 45; i++) {
      const y = (r() - 0.5) * 1360,
        x = (r() - 0.5) * 2400;
      path(c, `M${x} ${y}l${-144 - r() * 650} 3l427 ${r() * 14}Z`, [gold, pink, cyan, paper][i % 4]);
    }
    pip(c, 28, 0, 2.83 - 0.8 * d, -0.06);
  });
}

function click(c, x, y, b, cue, mac = false, h = 68) {
  ripple(c, x, y, b, cue, mac ? '#2978f4' : win, 84);
  cursor(c, x, y, h, mac, pulse(b, cue, 0.18));
}
function push(c, x, y, w, label, fill = win, tint = ink, font = 36) {
  rect(c, x, y, w, 68, 12, fill, '#ffffff45', 1.6);
  text(c, label, x + w / 2, y + 32, font, tint, 615);
}
function chapter(c, mac, words, b, start, a = 1) {
  const x = mac ? 265 : 1652;
  group(c, x, 518, 1, -0.065, a, () => {
    rect(c, -175, -286, 350, 82, 0, ink);
    platform(c, mac, 0, -245, 48, white);
    for (const [i, label] of words.entries()) {
      const p = out(b, start + i * 0.24, start + 1.25 + i * 0.24);
      group(c, 0, i * 137 - 104, 1 + 0.6 * (1 - p), 0, p, () =>
        loud(c, label, 0, 0, 155, i === 2 ? gold : white, mac ? pink : cyan, 426)
      );
    }
    star(c, 20, 333, 51, white, b * 0.21, 4, 0.32);
    star(c, 84, 289, 25, pink, -b * 0.11);
  });
}

const tools = ['crop', 'shape', 'arrow', 'pen', 'text', 'number', 'zoom', 'redact'];
const row = (tool) => 286 + tools.indexOf(tool) * 90;
function icon(c, name, color) {
  if (name === 'crop') path(c, 'M-22-14H14V23M-14-23V14H23', null, color, 4.8);
  else if (name === 'shape') rect(c, -18, -15, 36, 30, 4, null, color, 4.5);
  else if (name === 'text') text(c, 'T', 0, -1, 48, color, 670);
  else if (name === 'number') {
    disc(c, 0, 0, 21, null, color, 3);
    text(c, '1', 0, 0, 30, color, 660);
  } else if (name === 'redact') {
    rect(c, -20, -20, 40, 40, 2, null, color, 3);
    for (const y of [-10, 5]) rect(c, -15, y, 30, 7, 0, color);
  } else symbol(c, name, 0, 0, 48, color, 1.85);
}
function windowFrame(c, images, mac, x, w, tool) {
  const bar = mac ? '#f2f2fa' : dark,
    fg = mac ? ink : white;
  lifted(c, x, 71, w, 938, mac ? 35 : 21, bar, 62, mac ? '#fafaff' : '#787795');
  if (mac) {
    traffic(c, x + 36, 118);
    text(c, 'Screenshot', x + w / 2, 117, 33, fg, 620);
  } else {
    c.drawImage(images.icon, x + 26, 91, 47, 47);
    text(c, 'Edit Screenshot', x + 93, 114, 30, white, 560, 'left');
    line(c, x + w - 203, 116, x + w - 182, 116, white, 2);
    rect(c, x + w - 138, 106, 20, 18, 1, null, white, 2);
    path(c, `M${x + w - 67} 106l19 19m-19 0 19-19`, null, white, 2);
  }
  symbol(c, 'undo', x + 54, 187, 35, fg);
  symbol(c, 'layers', x + 150, 187, 33, fg);
  text(c, 'Styles', x + 178, 186, 33, fg, 580, 'left');
  symbol(c, 'down', x + 299, 187, 26, fg);
  symbol(c, 'copy', x + w - 387, 186, 32, fg);
  text(c, 'Copy', x + w - 352, 184, 33, fg, 570, 'left');
  const applying = tool === 'crop';
  push(c, x + w - 218, 152, 180, applying ? 'Apply' : 'Save', mac ? '#296ce2' : win, mac ? white : ink, 31);
  rect(c, x + 113, 231, w - 130, 754, 13, mac ? '#d4d9e8' : '#111320');
  for (const key of tools)
    group(c, x + 56, row(key), 1, 0, 1, () => {
      if (key === tool) rect(c, -41, -40, 82, 80, 15, mac ? '#2275eb' : win);
      icon(c, key, key === tool ? (mac ? white : ink) : fg);
    });
}

function paperStamp(c, i, b, at) {
  const p = out(b, at - 0.54, at);
  const [x, y] = stamps[i];
  impact(c, x, y, 101, (b - at) / 1.38);
  group(c, 0, 0, 1, 0, p, () => stamp(c, i, 1 + 2.26 * (1 - p) - 0.11 * pulse(b, at, 0.15)));
}

export function directions(g, images, b, t) {
  const land = ease(b, 12, 13.8),
    crop = ease(b, cues.crop, 16.68),
    trim = out(b, cues.trim, 20.05);
  const draw = ease(b, 25.5, cues.arrow),
    curve = ease(b, 29.45, cues.bend),
    finish = ease(b, 32.3, 33.62);
  const tool = b < 18 ? 'crop' : b < 24.8 ? 'number' : 'arrow';
  const punch = ease(b, 20.42, 21.84) * (1 - ease(b, 24.48, 25.48)),
    swing = ease(b, 22.42, 23.94);
  g.begin(t);
  g.draw((c) => {
    c.drawImage(images.aqua, 0, 0, 1920, 1080);
    chapter(c, true, ['Show', 'the', 'way.'], b, 12.25, land * (1 - punch));
    group(c, 0, 0, 1, 0, land * (1 - finish) * (1 - punch), () => windowFrame(c, images, true, 521, 1330, tool));
  });
  const w = mix(0.8, 0.862, trim) + 0.234 * finish;
  const s = mix(mix(1080 / height, w, land), mix(2.48, 2.21, swing), punch);
  const x = mix(
    mix(960 - 700 * s, 1232 - (700 + (cut * trim) / 2) * s, land),
    mix(718 - 522 * s, 1278 - 1252 * s, swing),
    punch
  );
  const y = mix(mix(0, mix(604, 540, finish) - (height * s) / 2, land), mix(442 - 596 * s, 729 - 310 * s, swing), punch);
  const tilt = { ry: -0.07 * finish, rz: -0.034 * finish + 0.073 * punch * (2 * swing - 1), scale: 1 + 0.13 * punch };
  g.draw(
    (c) =>
      group(c, x, y, s, 0, 1, () => {
        const left = b >= cues.trim ? cut : 0;
        lifted(c, left, 0, right - left, height, 0, paper, 28);
        clip(c, left, 0, right - left, height, 0, () => map(c, images.map));
        if (!left)
          group(c, 0, 0, 1, 0, land, () => {
            rect(c, 0, 0, cut * crop, height, 0, '#060515a7');
            rect(c, cut * crop, 0, right - cut * crop, height, 0, null, '#3075ff', 5);
            brackets(c, (right + cut * crop) / 2, 420, right - cut * crop, height, 57, 10, white);
            rect(c, cut * crop - 9, 381, 18, 78, 6, white, '#1551e6', 3);
          });
        if (b > 20) {
          paperStamp(c, 0, b, cues.one);
          paperStamp(c, 1, b, cues.two);
          arrow(c, draw, curve);
          if (b > 27.9 && b < 32.44) {
            const [u, v] = routePoint(0.5, curve);
            group(c, u, v, 1, Math.PI / 4, 1, () => rect(c, -19, -19, 38, 38, 2, white, '#296ce2', 5));
          }
        }
      }),
    tilt
  );
  if (b >= 13.12 && b < 32.68)
    g.draw(
      (c) => {
        const at = ([u, v]) => [x + s * u, y + s * v];
        const keys = [
          [13.12, 577, row('crop')],
          [cues.crop, ...at([cut * crop, 420])],
          [16.63, ...at([cut * crop, 420])],
          [17.93, 1784, 201],
          [18.4, 1784, 201],
          [20.4, 577, row('number')],
          [cues.one, ...at(stamps[0])],
          [cues.two, ...at(stamps[1])],
          [25.5, ...at(routePoint(draw, 0))],
          [cues.arrow, ...at(routePoint(draw, 0))],
          [29.45, ...at(routePoint(0.5, curve))],
          [cues.bend, ...at(routePoint(0.5, curve))],
        ];
        const i = keys.findLastIndex(([cue]) => cue <= b);
        const [atBeat, ax, ay] = keys[i],
          [to, bx, by] = keys[Math.min(i + 1, keys.length - 1)];
        const q = atBeat === to ? 0 : ease(b, atBeat, to);
        if (punch) group(c, 0, 0, 1, 0, punch, () => bursts(c, 950, 529, t, 0.66));
        click(c, mix(ax, bx, q) + 82 * punch, mix(ay, by, q) + 66 * punch, b, atBeat, true, 68 + punch * 48);
      },
      { ...tilt, a: 1 - ease(b, 32.12, 32.68) }
    );
  swipe(g, b);
  const whip = pulse(b, 23.2, 0.26);
  g.end(
    0.039 * pulse(b, 12.92, 0.31) + 0.075 * pulse(b, 21.13, 0.25) + 0.08 * pulse(b, 25, 0.21),
    20 * pulse(b, 32.9, 0.31) + 94 * whip,
    -67 * whip
  );
}

function review(c, b, amount) {
  const approved = b >= cues.approve;
  group(c, 935 + 255 * (1 - amount), 381, 1, 0, amount, () => {
    lifted(c, 0, 0, 797, 565, 29, dark, 60);
    text(c, 'Find sensitive text', 58, 80, 53, white, 690, 'left');
    line(c, 55, 139, 730, 139, '#ffffff59', 2);
    text(c, approved ? 'Approved' : 'Email', 59, 200, 36, win, 590, 'left');
    text(c, 'crew@example.org', 59, 262, 46, white, 520, 'left');
    push(c, 59, 328, 326, 'Approve', approved ? '#344461' : win, approved ? white : ink);
    push(c, 410, 328, 326, 'Dismiss', '#3e415a', white);
    push(
      c,
      59,
      431,
      677,
      `Apply approved redactions (${approved ? 1 : 0})`,
      approved ? win : '#414355',
      approved ? ink : '#bdc1d3',
      38
    );
    const jump = ease(b, cues.approve + 0.6, cues.apply - 0.32);
    click(c, mix(348, 685, jump), mix(371, 477, jump), b, jump > 0.5 ? cues.apply : cues.approve);
  });
}

export function privacy(g, images, b, t) {
  const zoom = ease(b, 41.86, 44.12),
    arrive = out(b, 36, 37.52);
  const reveal = ease(b, 51.33, 54.23),
    q = zoom * (1 - reveal);
  const place = out(b, cues.magnify, 56.2),
    move = ease(b, 56, cues.time),
    pose = ease(b, 59.28, 61.04);
  g.begin(t);
  g.draw((c) => {
    c.drawImage(images.rose, 0, 0, 1920, 1080);
    group(c, 0, 0, 1, 0, 1 - q, () => {
      chapter(c, false, b >= 52 ? ['Show', 'the', 'time.'] : ['Hide', 'the', 'email.'], b, b >= 52 ? 52.12 : 36.1);
      group(c, 0, 0, 1, 0, 1 - pose, () => windowFrame(c, images, false, 69, 1330, b < 52 ? 'redact' : 'zoom'));
    });
    group(c, 0, 0, 1, 0, q, () => {
      bursts(c, 923, 556, t, 0.58);
      loud(c, 'Hide the email.', 1326, 215, 133, paper, cyan, 803);
    });
  });
  const s = mix(0.8 + 0.127 * pose, 1.82, q);
  const x = mix(mix(222, 83, pose), 123, q),
    y = mix(mix(267, 151, pose), 940 - height * s, q);
  const lx = mix(1251, signing[0], move),
    ly = mix(173, signing[1], move);
  const fit = place * mix(0.798, 1, move);
  g.draw(
    (c) =>
      group(c, x, y, s, 0, 1, () => {
        lifted(c, 0, 0, right - (right - cut) * q, height, 0, paper, 26);
        clip(c, 0, 0, right - (right - cut) * q, height, 0, () => {
          map(c, images.map, b >= cues.apply);
          if (q > 0 && b < cues.apply) rect(c, 36, 732, 320, 64, 0, '#ff12602d', b >= cues.approve ? '#00bfa7' : pink, 4);
          if (place) lens(c, images.map, lx, ly, fit);
        });
        impact(c, 196, 759, 92, (b - cues.apply) / 1.35);
      }),
    { ry: 0.05 * pose, rz: 0.026 * pose }
  );
  g.draw((c) => {
    if (b < cues.find + 1) {
      const p = out(b, cues.redact, 40.06);
      group(c, 0, 36 * (1 - p), 1, 0, p * (1 - zoom), () => {
        lifted(c, 595, 669, 651, 250, 19, dark, 52);
        text(c, 'Redact', 644, 737, 44, white, 715, 'left');
        push(c, 644, 797, 553, 'Find sensitive text', win);
      });
      const travel = ease(b, cues.redact + 0.5, 41.8);
      group(c, 0, 0, 1, 0, 1 - zoom, () =>
        click(
          c,
          mix(127, 1158, travel),
          mix(row('redact'), 844, travel) - 153 * (1 - arrive),
          b,
          travel > 0.5 ? cues.find : cues.redact
        )
      );
    }
    if (q > 0) review(c, b, zoom * (1 - out(b, cues.apply + 0.12, 51.66)));
    if (b >= 52.6 && b < 60) {
      const go = ease(b, 53.55, cues.magnify),
        exit = ease(b, 59, 59.87);
      group(c, 0, 0, 1, 0, 1 - exit, () => {
        click(
          c,
          mix(124, x + s * (lx + 164 * fit), go) + exit * 135,
          mix(row('zoom'), y + s * (ly - 17 * fit), go),
          b,
          cues.magnify
        );
      });
      group(c, 0, 0, 1, 0, 1 - move, () => slug(c, 1025, 833, 'Magnify', 300));
    }
  });
  swipe(g, b);
  g.end(0.06 * pulse(b, 43, 0.45) + 0.051 * pulse(b, 52.77, 0.48));
}

function styles(c, b) {
  const p = out(b, 64.6, 65.62) * (1 - out(b, 68.54, 69.87));
  if (!p) return;
  group(c, 190, 228 - 36 * (1 - p), 1, 0, p, () => {
    lifted(c, 0, 0, 530, 374, 22, dark, 53);
    text(c, 'Styles', 49, 60, 39, white, 675, 'left');
    rect(c, 30, b < cues.select ? 109 : 226, 470, 103, 13, '#414870');
    rect(c, 64, 132, 76, 55, 8, paper);
    text(c, 'Default', 175, 157, 42, white, 570, 'left');
    rect(c, 64, 251, 76, 55, 8, gradient(c, 64, 306, 140, 251, '#267eff', '#9c27d5'));
    star(c, 102, 277, 20, gold, 0);
    text(c, 'Ink Jam', 175, 275, 42, white, 570, 'left');
    symbol(c, 'tick', 439, b < cues.select ? 162 : 276, 33, win, 2.7);
  });
}

export function invitation(g, images, b, t) {
  const style = out(b, cues.select, 69.83),
    pop = out(b, cues.star, 74.1) + 0.19 * pulse(b, 73.53, 0.23);
  const close = ease(b, 75.9, 78.12),
    wide = ease(b, 89.5, 92.1);
  const drag = ease(b, cues.pull, 85.3),
    grow = out(b, cues.rip, 87.58),
    bubble = out(b, 78.23, 79.52);
  const w = mix(1330, 1780, wide),
    s = mix(0.8 - 0.022 * style, 1.46, close * (1 - wide));
  const x = mix(222 + 19 * style, -909, close * (1 - wide)),
    y = mix(267 + 10 * style, 65, close * (1 - wide));
  g.begin(t);
  g.draw((c) => {
    c.drawImage(images.yellow, 0, 0, 1920, 1080);
    group(c, 0, 0, 1, 0, 1 - close, () => chapter(c, false, ['Reuse', 'your', 'style.'], b, 64.12));
    group(c, 0, 0, 1, 0, 1 - close + wide, () => windowFrame(c, images, false, 69, w, b < 75 ? 'shape' : 'text'));
    group(c, 0, 0, 1, 0, close * (1 - wide), () => {
      rect(c, 0, 0, 1920, 1080, 0, '#202337');
      bursts(c, 1270, 460, t, 0.56);
    });
    group(c, x, y, s, 0, 1, () => {
      const extra = extent * grow,
        a = padding * style;
      lifted(c, -a, -a, right + extra + 2 * a, height + 2 * a, 0, ink, 30);
      if (style) clip(c, -a, -a, right + extra + 2 * a, height + 2 * a, 0, () => canvasStyle(c, extra));
      map(c, images.map, true);
      if (b >= cues.star) badge(c, pop);
      impact(c, starX, starY, 92, (b - cues.star) / 1.1);
      if (drag && !wide) {
        c.setLineDash([18, 9]);
        line(c, right + padding, 0, right + padding, 780, paper, 4);
        c.setLineDash([]);
      }
      const [cx, cy] = callout(c, bubble, drag);
      if (b > 79.5 && b < cues.rip) brackets(c, cx, cy, 398, 314, 25, 4, white);
      if (b >= cues.rip && !wide) impact(c, cx, cy, 198, (b - cues.rip) / 1.37);
    });
    if (b < 76) {
      styles(c, b);
      const drop = ease(b, 65.5, 67.9),
        travel = ease(b, 69.42, 72.69);
      const sx = mix(mix(363, 602, drop), x + s * starX, travel);
      const sy = mix(mix(201, 516, drop), y + s * starY, travel);
      const next = ease(b, 73.76, 76);
      if (b > 69.4 && b < 74.7)
        group(c, 0, 0, 1, 0, out(b, 69.4, 70.15) * (1 - ease(b, 73.8, 74.7)), () => {
          lifted(c, 195, 324, 293, 103, 15, dark);
          star(c, 252, 375, 31, gold, 0);
          text(c, 'Star', 306, 370, 40, white, 590, 'left');
        });
      click(
        c,
        mix(sx + 44 * pop, 129, next),
        mix(sy + 34 * pop, row('text'), next),
        b,
        next ? cues.text : travel ? cues.star : cues.select
      );
    } else if (b < 92) {
      const go = out(b, 76, 78.38),
        leave = ease(b, 86.2, 87.3);
      group(c, 0, 0, 1, 0, 1 - leave, () =>
        click(
          c,
          mix(129, x + s * (mix(1104, 1630, drag) + bubble * 130), go),
          mix(row('text'), y + s * (mix(513, 315, drag) + bubble * 70), go),
          b,
          b < 79 ? cues.text : cues.pull
        )
      );
    }
    const big = out(b, 77.9, 79.47) * (1 - ease(b, 82.4, 83.64));
    group(c, 1541, 474, 1.18 - big * 0.18, -0.065, big, () => {
      loud(c, 'Break', 0, -86, 177, white, pink, 540);
      loud(c, 'the frame.', 0, 99, 144, gold, cyan, 612);
    });
    const label = out(b, 83.5, 84.56) * (1 - wide);
    group(c, 0, 0, 1, 0, label, () => {
      lifted(c, 802, 866, 990, 123, 24, dark, 44);
      rect(c, 863, 902, 51, 51, 7, win);
      symbol(c, 'tick', 888, 927, 40, ink, 3);
      text(c, 'Expand canvas to fit annotations', 955, 924, 47, white, 570, 'left');
      ripple(c, 888, 927, b, cues.rip, cyan, 76);
    });
    if (b >= 91.6) {
      const aim = ease(b, 91.6, 93.7);
      if (b >= cues.copy) {
        rect(c, 1403, 150, 208, 70, 14, win);
        symbol(c, 'tick', 1438, 183, 33, ink, 2.6);
        text(c, 'Copied', 1520, 184, 34, ink, 635);
      }
      click(c, 1576 + 86 * (1 - aim), 203 + 176 * (1 - aim), b, cues.copy);
    }
  });
  swipe(g, b);
  g.end(0.052 * pulse(b, 76.99, 0.46) + 0.045 * pulse(b, 90.84, 0.44), 17 * pulse(b, cues.rip, 0.18));
}
