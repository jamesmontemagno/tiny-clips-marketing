import { brackets, cursor, platform, ripple, traffic } from '../release-30/app.js';
import { lensEdge } from '../release-30/capture.js';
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
  rect,
  span,
  symbol,
  text,
  white,
} from '../release-30/draw.js';
import { blue, navy, red, yellow } from './toys.js';
import { candy, lead, sprinkle, wash } from './venue.js';

const { cast, cues } = window.HYPE_CREATIVE;
const steel = '#252538',
  win = '#72d9ff',
  macBlue = '#246feb';
function tap(c, x, y, b, click, mac = false) {
  ripple(c, x, y, b, click, mac ? macBlue : win, 88);
  cursor(c, x, y, 62, mac, pulse(b, click, 0.17));
}
function title(c, left, verb, object) {
  const x = left ? 482 : 1434;
  group(c, x, 532, 1, -0.047, 1, () => {
    text(c, verb, 0, -103, 113, navy, 690, 'center', -0.014);
    candy(c, object, 0, 58, 159, 790);
  });
}
function app(c, m, mac, name) {
  lifted(c, -460, -467, 920, 934, 29, mac ? '#faf8fe' : steel, 52);
  if (mac) traffic(c, -425, -422);
  else {
    c.drawImage(m.icon, -433, -446, 44, 44);
    path(c, 'M283-423h19M349-432h18v18h-18zM406-432l19 19m0-19-19 19', null, white, 2.2);
  }
  text(c, name, mac ? 0 : -370, -426, 36, mac ? navy : white, 615, mac ? 'center' : 'left');
}
function booth(c, m, i, b, loop = false) {
  const x = i % 2 ? 1392 : 528;
  group(c, -x, -540, 1, 0, 1, () => {
    wash(c, cast[i].stage, i % 2 ? -1 : 1);
    lead(c, m, i, b, x, 0, loop);
  });
}

// Match the last soloist to the contents of each editor, not to another unrelated demo.
export function screenshot(g, m, b, t) {
  const enter = ease(b, cues.shutter, cues.shutter + 1.13),
    lens = out(b, cues.lens, cues.lens + 1.06);
  const draw = ease(b, cues.mark - 0.81, cues.mark),
    mx = 241,
    my = -278;
  g.begin(t, 1);
  g.draw((c) => {
    wash(c, cast[2].stage);
    sprinkle(c, 1390, 541, 498, 407, b);
    group(c, 0, 0, 1, 0, enter, () => title(c, false, 'Mark up', 'screenshots.'));
    group(c, 528, 540, 1, 0, 1, () => {
      group(c, 0, 0, 1, 0, enter, () => app(c, m, true, 'Screenshot'));
      const s = 1 - enter * 0.321,
        w = 522 * s;
      clip(c, -w, -540 * s, w * 2, 1080 * s, 16 * enter, () =>
        group(c, 0, 0, s, 0, 1, () => {
          c.drawImage(m.still, -528, -540, 1920, 1080);
          if (!lens) return;
          const x = mx,
            y = my,
            r = 145 * lens;
          if (r > 16) {
            lifted(c, x - r, y - r, r * 2, r * 2, r, navy, 40);
            clip(c, x - r, y - r, r * 2, r * 2, r, () =>
              group(c, x, y, 1 + 1.1 * lens, 0, 1, () => {
                c.drawImage(m.still, -528 - x, -540 - y, 1920, 1080);
              })
            );
            lensEdge(c, x, y, r);
          }
          if (draw) {
            const arrow = new Path2D();
            const tip = Math.min(78, 324 * draw),
              y = 286 - 547 * draw + 141 * draw * draw,
              x = 451 + 68 * draw - 183 * draw * draw;
            arrow.moveTo(451, 286);
            arrow.quadraticCurveTo(451 + 34 * draw, 286 - 273.5 * draw, x, y);
            for (const a of [0, 1.46]) {
              arrow.moveTo(x, y);
              arrow.lineTo(x + tip * Math.cos(a), y + tip * Math.sin(a));
            }
            path(c, arrow, null, navy, 52);
            path(c, arrow, null, gradient(c, 478, 307, x, y, '#ff9870', yellow), 38);
            if (draw < 1) cursor(c, x, y, 86, true);
          }
        })
      );
      if (enter < 0.93) brackets(c, 0, 0, w * 2 - 23, 1080 * s - 42, 86, 10);
      group(c, 0, 418, 1, 0, enter, () => {
        const annotating = b > 24.92;
        rect(c, annotating ? 32 : -352, -40, 328, 73, 18, macBlue);
        symbol(c, 'zoom', -287, -4, 44, annotating ? navy : white);
        text(c, 'Magnify', -157, -6, 40, annotating ? navy : white, 620);
        symbol(c, 'arrow', 110, -4, 43, annotating ? white : navy);
        text(c, 'Arrow', 222, -5, 40, annotating ? white : navy, 620);
      });
      if (b > 22.93 && b < 25.19) {
        const go = ease(b, 23.12, cues.lens),
          back = ease(b, 24.33, 24.91),
          start = ease(b, 24.94, 25.19);
        tap(
          c,
          mix(mix(mix(-51, mx * s, go), 312, back), 451 * s, start),
          mix(mix(mix(428, my * s, go), 431, back), 286 * s, start),
          b,
          cues.lens,
          true
        );
      }
    });
  });
  g.end(0.048 * pulse(b, 22.52, 0.25), 0, 0, 0.24 * pulse(b, cues.shutter, 0.16));
}

export function studio(g, m, b, t) {
  const edit = out(b, cues.record + 1.62, cues.record + 2.56);
  const zoom = ease(b, cues.zoom, cues.zoom + 1.16);
  g.begin(t, 1);
  g.draw((c) => {
    wash(c, cast[5].stage, -1);
    sprinkle(c, 517, 520, 545, 411, b);
    title(c, true, zoom > 0.4 ? 'Zoom in' : 'Record', zoom > 0.4 ? 'Studio.' : 'your screen.');
    group(c, 1392, 540, 1, 0, 1, () => {
      group(c, 0, 0, 1, 0, edit, () => app(c, m, false, 'Studio'));
      const fit = 1 - 0.311 * edit,
        w = 1008 * fit,
        h = 992 * fit,
        y = -21 * edit;
      clip(c, -w / 2, y - h / 2, w, h, 18, () =>
        group(c, 0, y + 63 * zoom, fit + 0.54 * zoom, 0, 1, () => booth(c, m, 5, b))
      );
      group(c, 0, 0, 1, 0, 1 - edit, () => {
        brackets(c, 0, 0, w, h, 78, 8, red);
        lifted(c, -458, -443, 211, 78, 39, steel, 26);
        disc(c, -411, -403, 17, red);
        text(c, 'REC', -327, -407, 37, white, 660);
      });
      group(c, 0, 394, 1, 0, edit, () => {
        rect(c, -434, -42, 292, 88, 16, win);
        text(c, 'Add zoom', -296, 0, 40, steel, 655);
        rect(c, -105, -43, 538, 89, 14, '#121223');
        if (zoom) rect(c, 21, -36, 346 * zoom, 76, 10, '#8264e8');
        const x = 75 + 234 * span(b, 43, 45.83);
        line(c, x, -50, x, 49, white, 4);
        disc(c, x, -50, 10, white);
        tap(c, -176, 16, b, cues.zoom);
      });
    });
  });
  g.end(0.04 * pulse(b, 41.98, 0.23));
}

export function loop(g, m, b, t) {
  const edit = ease(b, cues.gif, cues.gif + 1.13),
    phase = Math.max(0, b - cues.join) % 2;
  g.begin(t, 1);
  g.draw((c) => {
    wash(c, cast[8].stage);
    sprinkle(c, 1401, 533, 511, 406, b);
    title(c, false, 'Loop it', 'as a GIF.');
    group(c, 528, 540, 1, 0, 1, () => {
      group(c, 0, 0, 1, 0, edit, () => app(c, m, false, 'Edit GIF'));
      const w = mix(1036, 676, edit),
        h = mix(1080, 704, edit);
      clip(c, -w / 2, -h / 2 - 21 * edit, w, h, 17, () =>
        group(c, 0, -21 * edit, 1 - 0.33 * edit, 0, 1, () => booth(c, m, 8, cues.gif + phase, true))
      );
      group(c, 0, 396, 1, 0, edit, () => {
        rect(c, -420, -42, 439, 86, 15, b >= cues.join ? win : '#384257');
        const color = b >= cues.join ? navy : white;
        symbol(c, 'loop', -374, 0, 49, color);
        text(c, 'Preview loop join', -178, -3, 36, color, 635);
        line(c, 69, 0, 407, 0, '#777697', 9);
        disc(c, 69 + 169 * phase, 0, 15, win);
        if (b < cues.join + 0.53) tap(c, -11, 18, b, cues.join);
      });
    });
  });
  g.end(0.047 * pulse(b, 58.61, 0.23));
}

const options = [
  'System',
  'English',
  'español',
  'français',
  'Deutsch',
  'português (Brasil)',
  'italiano',
  '日本語',
  '中文（简体）',
  '한국어',
];
function picker(c, b, mac) {
  const at = cues.pick + (mac ? 0 : 0.5),
    selected = b >= at;
  const fg = mac ? navy : white;
  const target = mac ? 7 : 9,
    value = options[target],
    face = cast[target - 1].font;
  lifted(c, -393, -207, 786, 398, mac ? 33 : 19, mac ? '#f7f7fe' : steel, 42);
  if (mac) traffic(c, -351, -162);
  else path(c, 'M227-164h18M286-172h18v18h-18zM343-172l19 19m0-19-19 19', null, white, 2);
  text(c, 'General', mac ? 0 : -335, -164, 40, fg, 600, mac ? 'center' : 'left');
  rect(c, -357, -92, 714, 150, 15, mac ? '#e4e5f5' : '#35394b');
  text(c, 'Language', -311, -24, 47, fg, 580, 'left');
  const pop = out(b, cues.settings + 0.75, cues.settings + 1.58) * (1 - out(b, at + 0.15, at + 0.92));
  rect(c, 0, -66, 315, 92, 16, mac ? white : '#464d62');
  text(c, selected ? value : 'System', 125, -22, 42, fg, selected ? 800 : 520, 'center', 0, selected ? face : 'DM');
  symbol(c, 'down', 273, -22, 32, fg);
  const scroll = ease(b, 65.14, at - 0.49);
  group(c, 0, 0, 1, 0, pop, () => {
    lifted(c, -53, -110, 398, 318, 18, mac ? white : '#454c63', 27);
    clip(c, -43, -100, 377, 300, 13, () => {
      for (const [j, language] of options.entries()) {
        const cy = -61 + (j - 6 * scroll) * 74;
        const focus = j === target && scroll > 0.92;
        const label = !mac && j === 1 ? 'English (United States)' : language;
        if (focus) rect(c, -42, cy - 37, 368, 74, 11, mac ? macBlue : '#276698');
        text(
          c,
          label,
          128,
          cy,
          label.length > 10 ? 29 : 39,
          focus ? white : fg,
          j > 6 ? 800 : 550,
          'center',
          0,
          j ? cast[j - 1].font : 'DM'
        );
      }
    });
    rect(c, 334, -95 + 167 * scroll, 5, 118, 3, mac ? '#777890' : '#c2cadd');
  });
  if (!selected || pop > 0.08) tap(c, 268, mix(-15, mac ? 19 : 160, scroll), b, at, mac);
  else symbol(c, 'tick', 0, 126, 54, mac ? blue : win, 2.8);
}

function localized(c, m, mac) {
  if (mac) {
    rect(c, -352, -243, 702, 60, 18, '#2e2e5b');
    symbol(c, 'camera', -277, -214, 43);
    lifted(c, -350, -181, 700, 391, 25, '#252747', 44);
    rect(c, -337, -164, 674, 81, 14, macBlue);
    for (const [i, name] of ['スクリーンショット…', '範囲内のテキストをコピー…', 'ビデオを収録…', 'Studio 収録…'].entries()) {
      const y = -124 + i * 92;
      symbol(c, ['camera', 'ocr', 'video', 'layers'][i], -290, y, 41);
      text(c, name, -231, y - 2, i === 1 ? 34 : 42, white, 800, 'left', 0, 'JP,DM');
    }
    cursor(c, 278, -100, 58, true);
  } else {
    lifted(c, -387, -197, 774, 355, 25, '#f9fbff');
    text(c, 'Tiny Clips', -337, -136, 45, navy, 665, 'left');
    ['스크린샷', '동영상', 'Studio', 'GIF'].forEach((label, i) => {
      const x = -269 + i * 179;
      if (i === 1) rect(c, x - 89, -67, 176, 187, 13, '#d5eaff');
      symbol(c, ['camera', 'video', 'studio', 'gif'][i], x, -12, 55, i === 1 ? '#1064ad' : navy);
      text(c, label, x, 67, 33, navy, i < 2 ? 800 : 545, 'center', 0, i < 2 ? 'KR' : 'DM');
    });
    rect(c, -387, 174, 774, 73, 13, '#eef3ff');
    symbol(c, 'windows', -307, 209, 38, '#227ddd');
    c.drawImage(m.icon, 246, 189, 45, 45);
    cursor(c, -27, 7, 64);
  }
}

export function settings(g, m, b, t) {
  const enter = out(b, cues.settings, cues.settings + 1.18),
    away = ease(b, cues.quit - 0.53, cues.quit + 0.41);
  const reveal = out(b, cues.reopen - 0.12, cues.reopen + 0.83),
    exit = ease(b, cues.chorus - 0.4, cues.chorus + 0.4);
  g.begin(t, 1);
  g.draw(
    (c) => {
      wash(c, '#8dacff');
      sprinkle(c, 960, 540, 941, 519, b);
      const after = b >= cues.reopen;
      candy(c, after ? 'Your app. Your language.' : 'Choose your app language.', 960, 118, 108, 1628);
      if (!after) {
        text(c, 'Settings  ›  General  ›  Language', 960, 244, 51, navy, 633);
        group(c, 960, 925, 1, 0, out(b, cues.pick, cues.pick + 0.74), () => {
          rect(c, -501, -53, 1002, 110, 55, navy);
          symbol(c, 'loop', -414, 0, 57, yellow);
          text(c, 'Quit and reopen Tiny Clips.', 38, -4, 55, white, 575);
        });
      }
    },
    { a: 1 - exit }
  );
  for (const mac of [true, false]) {
    const sign = mac ? -1 : 1,
      weight = enter * (1 - away) + reveal;
    g.draw(
      (c) =>
        group(c, 960, 617, 1, 0, weight, () => {
          platform(c, mac, 0, reveal > 0 ? -325 : -277, 62, navy);
          if (reveal > 0) localized(c, m, mac);
          else picker(c, b, mac);
        }),
      { x: 960 + sign * (437 + 782 * (1 - enter + exit)), ry: sign * 0.79 * (1 - weight), scale: 0.51 + 0.49 * weight }
    );
  }
  const icon = away * (1 - reveal);
  if (icon > 0.003) g.logo(960, 569, 329 * icon, 0.14, Math.PI * (1 - icon), -0.09, b - 71, icon);
  g.end(0, 47 * exit, 12 * (1 - enter));
}
