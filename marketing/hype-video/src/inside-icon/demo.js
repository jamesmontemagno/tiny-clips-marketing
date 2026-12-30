import { brackets, cursor, macMenu, platform, ripple, traffic, tray } from '../release-30/app.js';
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
  symbol,
  text,
  white,
} from '../release-30/draw.js';
import { dark, dial, frost, gild, glint, gold, pauseTime, take, words, zoomAt } from './aviary.js';
import { velvet } from './stage.js';
import { faceplate, key } from './works.js';
import { watchmaker } from './watchmaker.js';

const { cues } = window.HYPE_CREATIVE;
const carbon = '#232638',
  lineColor = '#ffffff49',
  win = '#80d5ff',
  red = '#fb4462';
function frame(c, x, y, w, paint) {
  const h = (w * 9) / 16;
  lifted(c, x - w / 2, y - h / 2, w, h, 23, dark, 41);
  clip(c, x - w / 2, y - h / 2, w, h, 22, () => group(c, x - w / 2, y - h / 2, w / 1920, 0, 1, () => paint(c)));
}
function tap(c, x, y, b, at, mac = false, size = 70) {
  ripple(c, x, y, b, at, mac ? '#6c85ff' : win, 82);
  cursor(c, x, y, size, mac, pulse(b, at, 0.18));
}
function button(c, label, x, y, w, active = false) {
  rect(c, x - w / 2, y - 36, w, 72, 11, active ? win : '#404457', lineColor, 1.5);
  text(c, label, x, y - 3, 36, active ? dark : white, 600);
}
function wordsAt(c, label, x, y, size, progress, accent = false) {
  group(c, x, y + 72 * (1 - progress), 1, 0, progress, () => {
    if (accent) gild(c, label, 0, 0, size);
    else text(c, label, 0, 0, size, white, 615, 'center', -0.012);
  });
}

export function entry(g, m, b, t, mac) {
  const start = mac ? cues.menu : cues.tray,
    trigger = mac ? cues.screenshot : cues.studio;
  const show = out(b, start - 0.4, start + 0.96),
    exit = ease(b, trigger + 0.13, trigger + 0.67);
  const u = (b - start) / (trigger - start),
    sign = mac ? -1 : 1;
  g.begin(t);
  g.draw((c) => {
    velvet(c, t);
    if (show < 1)
      group(c, 0, 0, 1, 0, 1 - show, () => {
        if (mac) c.drawImage(m.still, 0, 0, 1920, 1080);
        else group(c, 401, 0, 1, 0, 1, () => studioTile(c, m));
      });
    group(c, 0, 0, 1, 0, show * (1 - exit), () => {
      platform(c, mac, 460, 314, 65, white);
      wordsAt(c, mac ? 'Take a' : 'Choose', 460, 486, 127, show);
      wordsAt(c, mac ? 'screenshot.' : 'Studio.', 460, 626, 134, out(b, start, start + 1.32), true);
    });
  });
  g.draw(
    (c) =>
      group(c, 480, mac ? 172 : -164, 1, 0, 1, () => {
        const top = mac ? 0 : 336;
        lifted(c, 0, top, 960, 744, 31, dark, 73);
        clip(c, 0, top, 960, 744, 31, () => {
          c.drawImage(m.still, -631, top - 149, 1814, 1020);
          if (mac) macMenu(c, 9.2 + u * 5.5, true);
          else tray(c, 9.65 + u * 5.05, m, true);
        });
      }),
    {
      x: 1361,
      y: 537 + sign * ((mac ? 578 : 120) * (1 - show) + 606 * exit),
      rx: sign * (0.031 + 0.83 * (1 - show)),
      ry: 0.12 - 0.22 * u,
      a: show,
    }
  );
  g.end(0, 0, 34 * (1 - show + exit));
}

function workbench(c, x, y, w, paint) {
  const left = x - w / 2,
    top = y - (w * 9) / 32;
  lifted(c, left - 12, top - 66, w + 24, (w * 9) / 16 + 78, 22, '#313340', 39);
  traffic(c, left + 21, top - 32);
  text(c, 'Aviary', x, top - 36, 30, white, 590);
  clip(c, left, top, w, (w * 9) / 16, 9, () => group(c, left, top, w / 1920, 0, 1, paint));
}

export function region(g, m, b, t) {
  const pick = 1 - out(b, cues.region + 0.36, cues.region + 1.2);
  const window = ease(b, cues.window - 0.36, cues.window + 0.25),
    area = ease(b, cues.region - 0.29, cues.region + 0.6);
  const drag = ease(b, cues.region + 0.75, cues.shutter - 0.06);
  const screen = [256, 56, 1408, 792],
    bounds = [476, 113, 1144, 708],
    selected = [488, 179, 1120 * drag, 630 * drag];
  const [x, y, w, h] = screen.map((s, i) => mix(mix(s, bounds[i], window), selected[i], area));
  g.begin(t);
  g.draw((c) => {
    velvet(c, t);
    clip(c, ...screen, 8, () => {
      c.drawImage(m.silk, ...screen);
      rect(c, 256, 56, 1408, 38, 0, '#ffffff3d');
      text(c, 'Aviary    File    Edit    View', 288, 74, 22, white, 615, 'left');
      symbol(c, 'camera', 1520, 74, 27);
      lifted(c, 306, 236, 502, 459, 16, '#f6ebda');
      traffic(c, 330, 262);
      line(c, 306, 288, 480, 288, '#967c63', 2);
      for (const [cy, r] of [
        [391, 80],
        [504, 36],
      ])
        dial(c, 413, cy, r, '#997147c4');
      text(c, 'N\u00ba 07', 392, 601, 26, '#6b523b', 550);
      workbench(c, 1048, 494, 1120, () => c.drawImage(m.still, 0, 0, 1920, 1080));
      c.beginPath();
      c.rect(...screen);
      c.rect(x, y, w, h);
      c.fillStyle = '#020718aa';
      c.fill('evenodd');
    });
    if (w > 2) {
      rect(c, x, y, w, h, 0, null, frost, 5);
      brackets(c, x + w / 2, y + h / 2, w, h, Math.min(w / 6, 90), 10);
    }
    if (b >= cues.region + 0.52 && b < cues.shutter) {
      for (const [color, pen] of [
        [dark, 9],
        [white, 4],
      ]) {
        line(c, x + w - 42, y + h, x + w + 42, y + h, color, pen);
        line(c, x + w, y + h - 42, x + w, y + h + 42, color, pen);
      }
    }
    group(c, 960, 946 + 124 * (1 - pick), 1.18, 0, pick, () => {
      lifted(c, -516, -62, 1032, 124, 30, carbon, 40);
      const i = (1 + window) * (1 - ease(b, cues.region - 0.85, cues.region - 0.12));
      rect(c, -496 + 334 * i, -49, 324, 98, 22, '#286de9');
      for (const [index, label] of ['Region', 'Screen', 'Window'].entries()) {
        const x = -443 + 334 * index;
        if (!index) brackets(c, x, 0, 45, 45, 13, 4);
        else symbol(c, index === 1 ? 'screen' : 'layers', x, 0, 52);
        text(c, label, x + 47, -3, 49, white, 575, 'left');
      }
      tap(c, -213 + 334 * i, 25, b, cues.region, true, 56);
    });
  });
  g.end(0.046 * pulse(b, cues.screen, 0.28), 0, 0, 0.23 * pulse(b, cues.shutter, 0.14));
}

function annotations(c, m, b) {
  const size = out(b, cues.lens, cues.lens + 1.3),
    ink = ease(b, cues.arrow - 1.62, cues.arrow);
  c.drawImage(m.still, 0, 0, 1920, 1080);
  if (size > 0.08) {
    const r = 239 * size,
      [x, y] = key;
    lifted(c, x - r, y - r, r * 2, r * 2, r, dark, 39);
    clip(c, x - r, y - r, r * 2, r * 2, r, () =>
      group(c, x, y, 1 + 1.11 * size, 0, 1, () => c.drawImage(m.still, -x, -y, 1920, 1080))
    );
    lensEdge(c, x, y, r);
  }
  const x = 1145 + 721 * ink - 278 * ink * ink,
    y = 182 + 324 * ink * ink;
  if (ink) {
    const a = Math.atan2(648 * ink, 721 - 556 * ink),
      r = 115 * Math.min(1, ink * 3);
    const mark = new Path2D();
    mark.moveTo(1145, 182);
    mark.quadraticCurveTo(1145 + 360.5 * ink, 182, x, y);
    for (const side of [-0.68, 0.68]) {
      mark.moveTo(x, y);
      mark.lineTo(x - r * Math.cos(a + side), y - r * Math.sin(a + side));
    }
    path(c, mark, null, dark, 51);
    path(c, mark, null, gradient(c, 1145, 182, 1588, 505, '#ff773d', '#fff5a2'), 36);
  }
  const call = out(b, cues.callout, cues.callout + 1.1);
  const label = out(b, cues.arrow + 0.32, cues.arrow + 1.11) * (1 - call);
  group(c, 790, 180, 1, 0, label, () => {
    lifted(c, -287, -65, 574, 130, 26, '#24263def', 31);
    text(c, 'Text', -179, -3, 52, white, 620);
    symbol(c, 'next', -77, 0, 37);
    rect(c, -27, -48, 299, 96, 22, '#3773ea');
    text(c, 'Callout', 112, -3, 52, white, 620);
    tap(c, 239, 22, b, cues.callout, true, 89);
  });
  group(c, 803, 182, call + 0.041 * pulse(b, cues.callout + 0.64, 0.17), 0, call, () => {
    path(
      c,
      'M-200-92H170Q226-92 226-32V-23L291 0L226 24V36Q226 92 169 92H-200Q-257 92-257 35V-35Q-257-92-200-92Z',
      '#ffe095',
      dark,
      9
    );
    text(c, 'Start here', -15, -6, 83, dark, 750);
  });
  const alpha = out(b, cues.lens - 2.48, cues.lens - 1.54) * (1 - ease(b, cues.arrow + 0.09, cues.arrow + 0.59));
  group(c, 0, 0, 1, 0, alpha, () => {
    const arrows = b >= cues.lens + 1.34;
    lifted(c, 424, 64, 620, 120, 30, '#202533ef');
    rect(c, arrows ? 777 : 437, 77, arrows ? 254 : 327, 94, 21, '#3773ea');
    symbol(c, 'zoom', 491, 123, 53);
    text(c, 'Magnify', 543, 119, 51, white, 600, 'left');
    symbol(c, 'arrow', 822, 124, 51);
    text(c, 'Arrow', 861, 121, 50, white, 600, 'left');
    const go = ease(b, cues.lens - 1.49, cues.lens),
      back = ease(b, cues.lens + 0.51, cues.lens + 1.34),
      tail = ease(b, cues.lens + 1.5, cues.arrow - 1.62);
    tap(
      c,
      mix(mix(mix(733, key[0], go), 1010, back), x, tail),
      mix(mix(mix(148, key[1], go), 150, back), y, tail),
      b,
      arrows ? cues.arrow : cues.lens,
      true,
      95
    );
  });
}

function screenshotTools(c, m, b, x, y, w) {
  const left = x - w / 2,
    right = x + w / 2;
  traffic(c, left + 20, y - 41);
  text(c, 'Screenshot', x, y - 45, 33, dark, 650);
  rect(c, left + 145, y - 71, 232, 57, 17, '#edf0fc');
  symbol(c, 'layers', left + 182, y - 43, 38, dark);
  text(c, 'Styles', left + 263, y - 46, 35, dark, 560);
  symbol(c, 'down', left + 340, y - 44, 28, dark);
  for (let i = -1; i <= 1; i++) disc(c, right - 45 + i * 15, y - 42, 4.7, dark);
  if (b < cues.lens - 2.35) {
    const open = out(b, cues.styles, cues.styles + 0.83),
      hide = ease(b, cues.style + 0.24, cues.style + 1.12);
    group(c, left + 73, y - 6, 1, 0, open * (1 - hide), () => {
      lifted(c, 0, 0, 469, 252, 26, '#f3f5fe', 45);
      rect(c, 13, b < cues.style ? 17 : 131, 443, 101, 17, '#dbe5ff');
      rect(c, 37, 38, 101, 61, 9, '#111c34');
      clip(c, 37, 150, 101, 61, 9, () => c.drawImage(m.silk, 37, 150, 101, 61));
      rect(c, 51, 160, 73, 41, 6, dark);
      symbol(c, 'arrow', 88, 179, 32, gold, 2.5);
      text(c, 'Default', 166, 65, 41, dark, 530, 'left');
      text(c, 'Sapphire', 166, 181, 41, dark, 645, 'left');
      symbol(c, 'tick', 414, b < cues.style ? 68 : 181, 36, '#2873e0', 2.54);
    });
    const pick = ease(b, cues.styles + 0.31, cues.style);
    group(c, 0, 0, 1, 0, 1 - hide, () =>
      tap(c, left + 325 + 134 * pick, y - 31 + 235 * pick, b, pick ? cues.style : cues.styles, true)
    );
  }
  if (b > cues.more - 0.79) {
    const show = out(b, cues.more, cues.more + 0.84),
      go = ease(b, cues.more + 0.32, cues.pin);
    group(c, right - 524, y - 5, 1, 0, show, () => {
      lifted(c, 0, 0, 524, 234, 24, '#f1f3ff', 46);
      symbol(c, 'folder', 63, 67, 45, dark);
      text(c, 'Open Folder', 114, 64, 42, dark, 490, 'left');
      rect(c, 14, 116, 496, 98, 14, '#2775ed');
      symbol(c, 'pin', 62, 164, 47);
      text(c, 'Pin to Screen', 114, 161, 46, white, 560, 'left');
    });
    tap(c, right - 40 - 42 * go, y - 32 + 209 * go, b, go ? cues.pin : cues.more, true);
  }
}

export function screenshot(g, m, b, t) {
  const land = ease(b, cues.shutter, cues.styles - 0.25),
    style = out(b, cues.style, cues.style + 1.68);
  const title = ease(b, 29.49, 30.46),
    feature = ease(b, cues.arrow, cues.callout);
  const pin = ease(b, cues.pin + 0.12, cues.pin + 1.84),
    fly = ease(b, cues.loupe - 1.34, cues.loupe + 0.08);
  const w = mix(1120 + 146 * land + 247 * feature, 860, pin),
    s = 1 - 0.125 * style;
  const x = mix(1048 + 159 * land - 247 * feature, 506, pin),
    y = mix(494 + 81 * land, 639, pin);
  g.begin(t);
  g.draw((c) => {
    velvet(c, t, true);
    group(c, 0, 0, 1, 0, land * (1 - feature), () => {
      const which = title >= 0.5;
      group(c, 0, 66 * (which ? 1 - title : -title), 1, 0, Math.abs(2 * title - 1), () => {
        text(c, which ? 'Show' : 'Style', 289, 469, 117, dark, 610);
        text(c, which ? 'where.' : 'your shot.', 289, 600, which ? 146 : 108, '#925218', 400, 'center', 0, 'Engraving');
      });
    });
    group(c, 0, 0, 1, 0, pin, () => {
      velvet(c, t);
      workbench(c, 1224, 529, 1232, () => take(c, m, b - cues.reference, { webcam: false }));
      wordsAt(c, 'Pin it', 325, 174, 99, pin);
      wordsAt(c, 'on top.', 325, 284, 117, pin, true);
    });
  });
  const scale = (w * s) / 1920,
    px = x + scale * (key[0] - 960),
    py = y + scale * (key[1] - 540);
  const z = mix(1, 493 / (239 * scale), fly),
    chrome = land * (1 - pin),
    top = y - (w * 9) / 32;
  g.draw(
    (c) => {
      group(c, 0, 0, 1, 0, chrome, () => lifted(c, x - w / 2 - 20, top - 86, w + 40, (w * 9) / 16 + 107, 32, white, 56));
      frame(c, x, y, w, () => {
        if (style) c.drawImage(m.silk, 0, 0, 1920, 1080);
        lifted(c, 960 * (1 - s), 540 * (1 - s), 1920 * s, 1080 * s, 44 * style, dark, 52 * style);
        clip(c, 960 * (1 - s), 540 * (1 - s), 1920 * s, 1080 * s, 44 * style, () => {
          group(c, 960 * (1 - s), 540 * (1 - s), s, 0, 1, () => annotations(c, m, b));
        });
      });
      group(c, 0, 0, 1, 0, chrome, () => screenshotTools(c, m, b, x, top, w));
      group(c, x - w / 2 + 64, top + 7, 1, 0, pin * (1 - fly), () => {
        disc(c, 0, 0, 46, gold, dark, 3);
        symbol(c, 'pin', 0, 0, 49, dark, 2);
      });
    },
    {
      x: mix(px, 960, fly) - (px - 960) * z,
      y: mix(py, 540, fly) - (py - 540) * z,
      scale: z,
      ry: 0.052 * chrome * (1 - feature) - 0.48 * Math.sin(Math.PI * pin),
      rz: -0.024 * chrome * (1 - feature),
    }
  );
  g.end(
    0.073 * pulse(b, cues.loupe - 0.63, 0.32),
    35 * pulse(b, cues.pin + 0.99, 0.33) + 16 * pulse(b, cues.shutter + 0.8, 0.3),
    0,
    0.23 * pulse(b, cues.shutter, 0.14)
  );
}

export function loupe(g, m, b, t) {
  const land = ease(b, cues.loupe, cues.loupe + 2.23);
  g.begin(t);
  g.draw((c) => {
    velvet(c, t);
    const r = 443 * 5.22 ** (1 - land);
    watchmaker(c, 960 + r * 0.192 * (1 - land), 540 + r * 0.079 * (1 - land), r, pauseTime);
    const reflection = 1 - out(b, cues.loupe, cues.loupe + 1.06);
    group(c, 960, 540, (r * 0.216) / 239, 0, reflection, () => {
      clip(c, -239, -239, 478, 478, 239, () => {
        c.translate(-key[0], -key[1]);
        annotations(c, m, b);
      });
    });
    glint(c, 988, 419, 240 * pulse(b, cues.loupe + 0.15, 0.28));
  });
  g.end(0.081 * pulse(b, cues.loupe + 1.13, 0.38));
}

function studioTile(c, m) {
  frame(c, 960, 540, 846, () => c.drawImage(m.still, 0, 0, 1920, 1080));
  lifted(c, 641, 801, 638, 115, 21, carbon, 32);
  group(c, 294, 395, 0.505, 0, 1, () => timeline(c, m, 0.24, 0, 1));
  symbol(c, 'play', 700, 859, 46, white, 1.8, true);
  watchmaker(c, 674, 372, 139, pauseTime);
}

// The three detents on the dial share a subject, but only Studio has a second, movable layer.
export function modes(g, m, b, t) {
  const show = out(b, cues.directGif - 0.4, cues.directGif + 0.93),
    slide = ease(b, cues.tray - 1.19, cues.tray - 0.27);
  const selector = ease(b, cues.video - 0.58, cues.video + 0.58) + ease(b, cues.production - 0.58, cues.production + 0.58);
  const current = Math.round(selector),
    turn = selector - current;
  const x = mix(mix(960, 523, show), 1359, slide),
    y = 538;
  g.begin(t);
  g.draw((c) => {
    velvet(c, t);
    group(c, 0, 0, 1, 0, show * (1 - slide), () => {
      c.drawImage(faceplate(m.metal, b * 0.43 + 5 * selector, x, y), 0, 0, 1920, 1080);
      rect(c, 0, 0, 1920, 1080, 0, gradient(c, 0, 0, 1380, 0, '#0609197b', '#07162c40', '#06172aec', '#040d19f9'));
      for (const [i, label] of ['Record a GIF', 'Record a video', 'Full Studio'].entries()) {
        const active = Math.max(0, 1 - Math.abs(i - selector));
        const yy = 292 + i * 248;
        disc(c, 1091, yy, 48, active > 0.5 ? gold : dark, active > 0.5 ? '#fff4bf' : '#bf965c91', 2);
        symbol(c, ['loop', 'video', 'layers'][i], 1091, yy, 51, active > 0.5 ? dark : gold, 2.1);
        text(
          c,
          label,
          1179,
          yy - (i === 2 ? 42 : 6),
          83 + 9 * active,
          active > 0.5 ? '#fff2d0' : '#b3bacc',
          585,
          'left',
          -0.01
        );
        if (i === 2) group(c, 1180, yy + 51, 1, 0, 0.62 + 0.38 * active, () => gild(c, 'production', 0, 0, 89, 'left'));
      }
      const yy = 292 + 248 * selector;
      line(c, 1003, 292, 1003, 788, '#e7be705d', 3);
      group(c, 1002, yy, 1, 0, 1, () => path(c, 'M-10-19L22 0-10 19Z', gold, '#4c2b09', 2));
    });
    if (show < 1) group(c, 0, 0, 1, 0, 1 - show, () => watchmaker(c, x, y, 443, pauseTime));
  });
  g.draw(
    (c) => {
      if (current === 2) {
        studioTile(c, m);
        return;
      }
      if (current === 0) {
        lifted(c, 612, 221, 696, 572, 28, dark, 65, gold);
        clip(c, 616, 225, 688, 564, 24, () =>
          group(c, 960, 507, 688 / 1032, 0, 1, () => {
            c.translate(-960, -470);
            take(c, m, 2.5 + ((b - cues.directGif + 2) % 2), { webcam: false });
          })
        );
      } else frame(c, 960, 540, 846, () => take(c, m, b - cues.video - 0.82, { webcam: false }));
      lifted(c, 772, 809, 376, 92, 46, dark, 26);
      disc(c, 836, 855, 16, red);
      disc(c, 836, 855, 26, null, '#ffaaba', 3);
      text(c, current === 0 ? 'Aviary.gif' : 'Aviary.mp4', 991, 851, 41, white, 610);
    },
    { x, y, a: show, ry: turn * Math.PI - 0.42 * Math.sin(Math.PI * slide), rz: -0.07 * turn, scale: 1.02 - 0.02 * slide }
  );
  g.end(0, 33 * (1 - show) + 65 * Math.abs(turn) + 48 * pulse(b, cues.tray - 0.72, 0.21));
}

export function record(g, m, b, t) {
  const come = out(b, cues.studio + 0.45, cues.webcam - 0.3),
    webcam = out(b, cues.webcam, cues.record - 0.88),
    running = b >= cues.record;
  const d = Math.max(-2, Math.min(cues.stop, b) - cues.take);
  g.begin(t);
  g.draw(
    (c) => {
      velvet(c, t);
      wordsAt(c, 'Show', 319, 288, 102, come);
      wordsAt(c, 'how.', 319, 400, 128, come, true);
      frame(c, 1186, 490, 1208, () => take(c, m, d, { webcam: false }));
      brackets(c, 1186, 490, 1228, 704, 66, 7, running ? red : white);
      if (webcam) watchmaker(c, 322, 698, 198 * webcam, d);
      lifted(c, 668, 883, 1038, 118, 24, carbon);
      symbol(c, 'studio', 745, 941, 48, win);
      text(c, 'Studio', 859, 939, 40, white, 630);
      symbol(c, 'screen', 1010, 941, 44, win);
      if (!running) {
        button(c, 'Webcam', 1204, 942, 262, b >= cues.webcam);
        rect(c, 1390, 901, 287, 82, 13, red);
        disc(c, 1449, 942, 15, white);
        text(c, 'Record', 1549, 939, 42, white, 625);
        const move = ease(b, cues.webcam + 0.4, cues.record - 0.1);
        tap(c, mix(1302, 1637, move), 954, b, move ? cues.record : cues.webcam);
      } else {
        symbol(c, 'video', 1121, 941, 49, win);
        disc(c, 1270, 941, 16, red);
        text(c, `00:0${Math.floor((d + 2) / 2)}`, 1387, 937, 46, white, 580);
        rect(c, 1585, 904, 88, 75, 15, red);
        rect(c, 1615, 927, 27, 27, 4, white);
        ripple(c, 1628, 941, b, cues.stop, red);
      }
    },
    { ry: -0.28 * (1 - come), scale: 1.12 - 0.12 * come }
  );
  g.end(0.047 * (1 - come) + 0.04 * pulse(b, cues.pause - 0.07, 0.22));
}

function chrome(c, m, tool) {
  lifted(c, 592, 66, 1246, 955, 24, carbon, 56);
  c.drawImage(m.icon, 620, 81, 42, 42);
  text(c, 'Studio', 677, 100, 32, white, 580, 'left');
  text(c, tool, 1214, 101, 34, win, 645);
  line(c, 1638, 101, 1659, 101, white, 2);
  rect(c, 1710, 91, 20, 19, 2, null, white, 2);
  path(c, 'M1781 92l18 18m0-18l-18 18', null, white, 2);
}

function timeline(c, m, pos, mark, zoom = 0) {
  rect(c, 947, 839, 855, 152, 10, '#121522');
  const left = 962,
    width = 824;
  const x = left + width * pos;
  m.frames.forEach((img, i) => c.drawImage(img, left + (i * width) / m.frames.length, 920, width / m.frames.length, 58));
  if (zoom) rect(c, 989, 863, 445 * zoom, 41, 7, '#976af0');
  if (mark > 0) {
    const start = left + (width * 4.5) / 6.5;
    rect(c, start, 858, ((width * 2) / 6.5) * mark, 46, 8, win);
    if (mark > 0.64) text(c, 'A   Flight', start + 23, 880, 30, dark, 690, 'left');
  }
  line(c, x, 849, x, 988, white, 4);
  path(c, `M${x - 12} 833h24v12l-12 12-12-12Z`, white);
}

// Identical timestamp and screen rectangle throughout the reveal. Only the webcam's XY changes.
export function editTake(g, m, b, t) {
  const enter = out(b, cues.pause, cues.pause + 1.55),
    drag = ease(b, cues.grab, cues.reveal);
  const aim = out(b, cues.aim, cues.subtitles - 1.44),
    lane = out(b, cues.zoom, cues.zoom + 1.35);
  const camera = b < cues.zoom - 2;
  g.begin(t);
  g.draw(
    (c) => {
      velvet(c, t);
      if (camera) {
        const next = out(b, cues.reveal - 0.42, cues.reveal + 1.25);
        wordsAt(c, 'Move the', 305, 413 - 70 * next, 90, enter);
        wordsAt(c, 'camera.', 305, 507 - 70 * next, 112, enter, true);
        wordsAt(c, 'Keep the', 305, 587, 90, next);
        wordsAt(c, 'take.', 305, 687, 122, next, true);
      } else {
        const p = out(b, cues.zoom - 2, cues.zoom - 1);
        wordsAt(c, 'Zoom to', 301, 458, 94, p);
        wordsAt(c, 'the key.', 301, 577, 115, p, true);
      }
      chrome(c, m, camera ? 'Camera' : 'Zoom');
      frame(c, 1215, 478, 1194, () => {
        take(c, m, pauseTime, { camera: drag, zoom: aim });
        const x = mix(key[0], 246, drag),
          y = mix(key[1], 244, drag);
        if (camera && b >= cues.grab - 1.23 && b <= cues.reveal + 1.9) {
          rect(c, x - 227, y - 227, 454, 454, 0, null, win, 4);
          for (const dx of [-227, 227]) for (const dy of [-227, 227]) disc(c, x + dx, y + dy, 12, white, '#2b71cc', 3);
          tap(c, x + 100, y + 122, b, cues.grab, false, 99);
        }
        glint(c, 1590, 728, 142 * pulse(b, cues.reveal, 0.4));
        if (lane && aim < 0.95)
          group(c, 0, 0, 1, 0, lane * (1 - aim), () => {
            const move = ease(b, cues.zoom + 1.28, cues.aim),
              x = mix(962, 1492, move),
              y = mix(540, 846, move);
            brackets(c, x, y, 806, 452, 77, 10, win);
            tap(c, x, y, b, cues.aim, false, 90);
          });
      });
      timeline(c, m, (pauseTime + 2) / 6.5, 0, lane);
      if (camera) {
        symbol(c, 'play', 687, 917, 47, white, 2, true);
        text(c, '00:00.78', 822, 915, 37, white, 590);
      } else {
        button(c, 'Add zoom', 777, 916, 287, Boolean(lane));
        if (b < cues.zoom + 0.75) tap(c, 881, 933, b, cues.zoom);
      }
    },
    { scale: 1 + 0.12 * (1 - enter) }
  );
  g.end(0.038 * (1 - enter));
}

export function subtitles(g, m, b, t) {
  const load = out(b, cues.import, cues.import + 1.25),
    applied = out(b, cues.apply, cues.play - 0.71);
  g.begin(t);
  g.draw(
    (c) => {
      velvet(c, t, true);
      text(c, 'Caption your recording.', 960, 121, 89, dark, 615, 'center', -0.011);
      frame(c, 960, 611, 1328, () => take(c, m, pauseTime, { zoom: 1, sub: b >= cues.apply }));
      if (!load) {
        lifted(c, 425, 694, 1070, 237, 20, carbon, 36);
        symbol(c, 'captions', 518, 758, 58, win);
        text(c, 'Subtitles', 585, 756, 51, white, 610, 'left');
        symbol(c, 'down', 1419, 759, 45);
        rect(c, 449, 806, 1022, 100, 13, '#455470');
        text(c, 'Import for finished video\u2026', 929, 852, 50, white, 580);
        tap(c, 1330, 870, b, cues.import);
      }
      group(c, 0, 111 * (1 - load + applied), 1, 0, load * (1 - applied), () => {
        lifted(c, 336, 663, 1248, 275, 25, carbon, 52);
        symbol(c, 'captions', 415, 735, 58, win);
        text(c, 'Review finished captions', 478, 730, 45, white, 585, 'left');
        rect(c, 390, 792, 801, 105, 11, '#111622', lineColor, 2);
        text(c, words, 440, 840, 59, white, 515, 'left');
        button(c, 'Apply', 1369, 844, 279, true);
        tap(c, 1468, 862 + 75 * (1 - load), b, cues.apply);
      });
    },
    { rx: 0.33 * (1 - out(b, cues.subtitles, cues.import - 0.75)) }
  );
  g.end(0, 0, 25 * (1 - out(b, cues.subtitles, cues.import - 0.75)));
}

export function play(g, m, b, t) {
  const expand = ease(b, cues.play, cues.wind - 0.85),
    lift = out(b, cues.fly - 0.43, cues.fly + 0.87),
    end = ease(b, cues.export - 2, cues.export - 0.62);
  const d = Math.max(pauseTime, Math.min(b - cues.wind, 2.5 + Math.max(0, b - (cues.fly + 0.5)) * 0.5, 4.5));
  g.begin(t);
  g.draw(
    (c) => {
      velvet(c, t);
      group(c, 0, 0, 1, 0, 1 - expand, () => velvet(c, t, true));
      const w = mix(1328 + 432 * expand + 160 * lift, 1364, end);
      frame(c, 960, mix(611 - 71 * expand, 621, end), w, () => take(c, m, d, { zoom: zoomAt(d), sub: true }));
      if (end)
        group(c, 0, -71 * (1 - end), 1, 0, end, () => {
          if (b < cues.export + 0.36) {
            lifted(c, 523, 62, 874, 134, 30, carbon, 45);
            symbol(c, 'download', 630, 127, 56, win);
            text(c, 'Export video\u2026', 960, 125, 65, white, 590);
            tap(c, 1234, 144, b, cues.export);
          } else {
            symbol(c, 'play', 699, 137, 66, gold, 2, true);
            text(c, 'Aviary.mp4', 1005, 129, 82, white, 620);
          }
        });
    },
    { ry: 0.07 * pulse(b, cues.play + 1, 0.46) }
  );
  g.end(0.049 * pulse(b, cues.play + 0.63, 0.24) + 0.05 * pulse(b, cues.export - 1.34, 0.31));
}

export function highlight(g, m, b, t) {
  const land = ease(b, cues.export + 2, cues.highlight - 2.5),
    drag = ease(b, cues.highlight - 2, cues.highlight),
    list = out(b, cues.highlight + 0.53, cues.highlight + 1.45);
  g.begin(t);
  g.draw((c) => {
    velvet(c, t);
    group(c, 0, 0, 1, 0, land, () => {
      wordsAt(c, 'Loop the', 296, 474, 90, land);
      wordsAt(c, 'moment.', 296, 571, 107, land, true);
      chrome(c, m, 'Highlights');
      timeline(c, m, 4.5 / 6.5, drag);
      symbol(c, 'flag', 667, 918, 51, win);
      text(c, 'Highlights', 796, 912, 36, white, 570);
    });
    frame(c, mix(960, 1215, land), mix(621, 478, land), mix(1364, 1194, land), () => take(c, m, 2.5));
    if (b >= cues.highlight - 2.68) {
      const from = 962 + (824 * (4.5 + 2 * drag)) / 6.5;
      if (list)
        group(c, 1261, 143 - 84 * (1 - list), 1, 0, list, () => {
          lifted(c, 0, 0, 527, 243, 21, carbon, 57);
          symbol(c, 'download', 75, 68, 45, win);
          text(c, 'Export', 240, 64, 44, white, 590);
          symbol(c, 'down', 460, 68, 37);
          rect(c, 18, 121, 491, 98, 10, '#385573');
          text(c, 'Make GIF\u2026', 243, 165, 52, white, 620);
        });
      tap(c, mix(from, 1697, list), mix(892, 323, list), b, list ? cues.gif : cues.highlight);
    }
  });
  g.end(0, 29 * pulse(b, cues.export + 2.78, 0.34));
}

export function gif(g, m, b, t) {
  const show = ease(b, cues.gif + 0.4, cues.join),
    loop = Math.max(0, b - cues.join) % 2,
    exit = ease(b, cues.spool - 1, cues.spool);
  g.begin(t);
  g.draw((c) => {
    velvet(c, t);
    const x = mix(1215, 960, show);
    group(c, x, 0, 1, 0, 1 - exit, () => {
      lifted(c, -725, 63, 1450, 951, 24, carbon, 40);
      c.drawImage(m.icon, -698, 80, 46, 46);
      text(c, 'Edit GIF', -624, 104, 37, white, 585, 'left');
      symbol(c, 'loop', -620, 952, 56, win);
      button(c, 'Preview loop join', -338, 951, 446, b >= cues.join);
      line(c, -40, 951, 628, 951, '#5b6273', 10);
      disc(c, -40 + (668 * loop) / 2, 951, 15, win);
      if (b < cues.join + 0.54) tap(c, -144, 966, b, cues.join);
    });
    frame(c, x, mix(478, 520, show) + 20 * exit, mix(1194, 1324, show) + 322 * exit, () => take(c, m, 2.5 + loop));
  });
  g.end(0.036 * pulse(b, cues.spool - 0.35, 0.39), 25 * pulse(b, cues.gif + 1, 0.34));
}
