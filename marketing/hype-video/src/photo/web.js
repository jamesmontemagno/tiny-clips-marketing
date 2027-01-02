import { cursor, key, ripple } from '../release-30/app.js';
import { clip, disc, ease, gradient, group, ink, lifted, mix, out, path, pulse, rect, span, symbol, text, white } from '../release-30/draw.js';
import { compose, glint, pop } from './stage.js';

const a = window.HYPE_CREATIVE.cues;
const link = 'tinyclips.app/web';
const ice = '#acdeff';

function cap(c, label, press = 0) {
  key(c, 0, 0, '', press);
  group(c, 0, press * 13, 1, 0, 1, () => {
    if (label === 'cmd') {
      path(c, 'M-11 -22V18a10 10 0 1 1 -10 -10H21a10 10 0 1 1 -10 10V-22a10 10 0 1 1 10 10H-21a10 10 0 1 1 10 -10Z', null, ink, 6);
    } else if (label === 'Ctrl') {
      text(c, label, 0, -3, 45, ink, 690, 'center', -0.035);
    } else {
      rect(c, -55, -52, 110, 99, 23, gradient(c, -20, -56, 28, 46, '#56c4ff', '#207aee', '#1345bd'));
      rect(c, -49, -47, 98, 89, 19, null, '#effaff5e', 1.7);
      if (label === 'V') text(c, label, 0, -3, 73, white, 880);
      else if (label === 'save') path(c, 'M-24 20V-25H9L24 -10V20ZM-12 -25V-11H9V-25M-13 20V1H13V20', null, white, 4);
      else symbol(c, label, 0, -3, 57, white, 2.5);
    }
  });
}

function paste(g, m, b) {
  const settle = 1 - out(b, 0, 1.13);
  const flip = ease(b, a.ctrl - 0.74, a.ctrl + 0.27);
  const dive = ease(b, a.press + 0.1, a.paste + 0.21);
  const press = pulse(b, a.press, 0.26);
  g.draw((c) => {
    for (const [x, y, size, tilt, label] of [
      [98, 372, 1.43, -0.29, 'X'], [253, 955, 2.25, 0.36, 'C'],
      [1729, 214, 1.73, 0.42, 'B'], [1886, 749, 2.05, -0.27, 'N'],
    ]) {
      group(c, x, y + 32 * Math.sin(b * 0.7 + x), size, tilt - 0.07 * b, 0.73, () => key(c, 0, 0, label, 0));
    }
    group(c, 960, 221 + settle * 33, 1, 0, 1, () => {
      c.drawImage(m.icon, -595, -78, 156, 156);
      text(c, 'Paste to edit.', 89, -1, 161, white, 905, 'center', -0.036);
    });
    symbol(c, 'plus', 960, 656, 137, ice, 2.85);
  }, { y: 540 - 521 * dive, scale: 1 + 0.94 * dive, a: 1 - dive });
  const turn = flip < 0.5 ? flip : flip - 1;
  g.draw((c) => group(c, 960, 540, 3.52, 0, 1, () => {
    cap(c, flip < 0.5 ? 'cmd' : 'Ctrl', 0.48 * pulse(b, a.ctrl, 0.29) + press);
  }), {
    x: 634 - 78 * settle - 1218 * dive, y: 633 + 104 * settle,
    ry: Math.PI * turn + 0.26 * settle, rz: -0.05 - 0.21 * settle, scale: 1 + dive,
  });
  g.draw((c) => group(c, 960, 540, 3.55, 0, 1, () => {
    cap(c, 'V', press);
    glint(c, 46, -44, 22, b, a.ctrl + 0.76);
    group(c, 0, press * 13, 1, 0, out(b, a.press, a.press + 0.59), () => {
      clip(c, -52, -49, 104, 94, 19, () => c.drawImage(m.paste, 272, 185, 1580, 1248, -59.5, -49, 119, 94));
    });
  }), {
    x: mix(1286 + 58 * settle, 960, dive), y: mix(627 - 31 * settle, 748, dive),
    scale: 1 + 4.94 * dive, ry: -0.22 * settle, rz: (0.05 + 0.27 * settle) * (1 - dive),
  });
  g.end(0.123 * pulse(b, a.paste - 0.26, 0.36));
}

// Camera and pointer positions are CSS pixels of the 2x browser capture.
function track(keys, b) {
  const index = keys.findLastIndex(([beat]) => b >= beat);
  if (index < 0) return keys[0].slice(1);
  const [start, ...point] = keys[index];
  const next = keys[index + 1];
  if (!next) return point;
  const t = span(b, start, next[0]);
  return point.map((v, i) => mix(v, next[1 + i], t * t * (3 - 2 * t)));
}

const camera = [
  [a.paste, 531, 328, 3.05], [a.paste + 1, 660, 348, 1.2],
  [a.magnify, 391, 421, 2.15], [a.lens, 403, 317, 2.31], [a.selectArrow, 401, 310, 2.26],
  [a.arrow, 603, 304, 3.06], [a.bend + 1.48, 630, 316, 3.48],
  [a.background, 660, 346, 1.18], [a.prism, 721, 346, 1.58], [a.apply, 700, 317, 1.45],
  [a.draft + 0.8, 472, 75, 4.13], [a.save, 472, 75, 4.17],
  [a.save + 0.61, 660, 380, 1.91], [a.confirm, 660, 380, 2.01],
  [a.confirm + 0.6, 472, 75, 4.13], [a.confirm + 1.18, 472, 75, 4.13],
  [a.export, 776, 259, 2.05], [a.download, 844, 270, 1.99],
];
const mouse = [
  [a.paste + 0.66, 455, 701], [a.magnify, 89, 528], [a.lens - 1, 423, 202], [a.lens, 635, 414],
  [a.selectArrow, 41, 288], [a.arrow, 838, 212], [a.tip, 656, 314], [a.bend, 747, 263],
  [a.bend + 0.78, 771, 305], [a.bend + 1.41, 803, 374], [a.background, 1202, 214],
  [a.prism - 1.3, 1231, 315], [a.prism, 1189, 355], [a.apply, 1286, 36],
  [a.draft, 572, 101], [a.save, 527, 41], [a.save + 0.72, 877, 446], [a.confirm, 867, 503],
  [a.confirm + 0.6, 545, 49], [a.confirm + 1.18, 557, 63], [a.export, 908, 32],
  [a.download - 0.7, 1112, 253], [a.download, 1076, 298],
];

function magnify(c, m, b, x) {
  if (b <= a.lens - 1) return;
  const r = b >= a.lens ? 106 : (x - 423) * 0.5;
  const cx = 423 + r, cy = 202 + r;
  if (b < a.lens) {
    lifted(c, 423, 202, r * 2, r * 2, r, white, 14);
    clip(c, 423, 202, 2 * r, 2 * r, r, () => c.drawImage(m.paste, -cx, -cy));
    disc(c, cx, cy, r, null, '#ffffff8f', 1.6);
  } else {
    clip(c, 0, 200, 130, 421, 0, () => c.drawImage(m.paste, 0, 0, 1320, 760));
    clip(c, 387, 165, 279, 292, 0, () => c.drawImage(m['arrow-on'], 0, 0, 1320, 760));
    rect(c, 423, 202, 212, 212, 0, null, ice);
    for (const dx of [-r, r]) for (const dy of [-r, r]) disc(c, cx + dx, cy + dy, 6, white, '#0864ce', 2);
  }
}

function arrow(c, b, x, y) {
  if (b <= a.arrow) return;
  const tipX = b < a.tip ? x : 656, tipY = b < a.tip ? y : 314;
  const bx = b < a.bend ? (838 + tipX) / 2 : Math.min(x, 771);
  const by = b < a.bend ? (212 + tipY) / 2 : Math.min(y, 305);
  // The middle handle lies ON the curve. Reflect the chord midpoint to get the Bezier control point.
  const qx = 2 * bx - (838 + tipX) / 2, qy = 2 * by - (212 + tipY) / 2;
  const distance = Math.hypot(tipX - 838, tipY - 212);
  if (distance < 1) return;
  const size = Math.min(distance / 48, 1);
  const angle = Math.atan2(qy - tipY, qx - tipX);
  const t = 1 - 12 * size / Math.hypot(qx - tipX, qy - tipY);
  const vx = mix(838, qx, t), vy = mix(212, qy, t);
  const red = '#ea3529';
  path(c, `M838 212Q${vx} ${vy} ${mix(vx, mix(qx, tipX, t), t)} ${mix(vy, mix(qy, tipY, t), t)}`, null, red, 12.35 * size);
  group(c, tipX, tipY, size, angle, 1, () => path(c, 'M4 0L36 -16V16Z', red, red, 3.2));
  if (b >= a.tip) {
    disc(c, 838, 212, 6, white, '#0864ce', 2);
    disc(c, tipX, tipY, 6, white, '#0864ce', 2);
    disc(c, bx, by, 6, '#0864ce', white, 2);
  }
}

function editor(c, m, b, z) {
  const plate = b < a.magnify ? 'paste' : b < a.selectArrow ? 'lens-on' : b < a.bend + 1 ? 'arrow-on' :
    b < a.background ? 'edit' : b < a.prism ? 'cobalt' : b < a.apply || b >= a.export ? 'prism' : 'framed';
  const [x, y] = track(mouse, b);
  lifted(c, 0, -64, 1320, 824, 22, '#2c3346', 25);
  clip(c, 0, -64, 1320, 824, 22, () => {
    rect(c, 0, -64, 1320, 64, 0, '#13161c');
    group(c, 0, 0, 1, 0, 1 - ease(b, a.apply, a.draft), () => {
      rect(c, 0, -64, 1320, 64, 0, '#2c3346');
      for (const dx of [25, 49, 73]) disc(c, dx, -31, 6, '#abbedd');
      rect(c, 277, -54, 766, 44, 11, ink);
      text(c, link, 660, -33, 24, white, 660);
    });
    c.drawImage(m[plate], 0, 0, 1320, 760);
    if (plate === 'lens-on') magnify(c, m, b, x);
    if (plate === 'arrow-on') arrow(c, b, x, y);
    if (b >= a.save && b < a.confirm) {
      rect(c, 0, 0, 1320, 760, 0, '#0006');
      lifted(c, 420, 223, 480, 314, 12, ink, 30, null);
      c.drawImage(m.consent, 420, 223, 480, 314);
    } else if (b >= a.export) c.drawImage(m.export, 944, 0, 376, 760);
    else if (b >= a.confirm) c.drawImage(m.saved, 372, 4, 200, 56);
    glint(c, 453, 232, 27, b, a.bend + 0.62);
    glint(c, 839, 95, 53, b, a.prism);
    glint(c, 102, 641, 26, b, a.prism + 0.48);
    const hits = [a.magnify, a.lens - 1, a.selectArrow, a.arrow, a.bend, a.background, a.prism, a.apply, a.save, a.confirm, a.export, a.download];
    for (const h of hits) if (b > h && b < h + 0.77) ripple(c, ...track(mouse, h), (b - h) * 1.56, 0, ice, 96 / z);
    if (b > a.paste + 0.5) cursor(c, x, y, 89 / z, false, Math.max(...hits.map(h => pulse(b, h, 0.15))));
  });
}

function browser(g, m, b) {
  const split = ease(b, a.apply + 0.09, a.draft + 0.7) * (1 - ease(b, a.confirm + 1, a.export));
  const [x, y, z] = track(camera, b);
  const angle = -0.024 * pulse(b, a.paste + 1, 0.53) + 0.03 * pulse(b, a.background, 0.84);
  g.draw((c) => {
    const left = 818 * split, top = 71 * split;
    clip(c, left, top, 1920 - top - left, 1080 - top * 2, 31 * split, () => {
      group(c, (1920 - top + left) / 2, 540, z, angle, 1, () => {
        c.translate(-x, -y);
        editor(c, m, b, z);
      });
    });
    group(c, left - 402, 550, 1, 0, split, () => {
      const stamp = b < a.confirm ? 'save' : 'tick';
      group(c, 0, -191, 1.44, -0.09, 1, () => cap(c, stamp, pulse(b, a.confirm, 0.23)));
      text(c, 'Save a draft', 0, 40, 118, white, 900, 'center', -0.036);
      text(c, 'in this browser.', 0, 167, 93, ice, 695, 'center', -0.026);
    });
  });
  g.end(0.12 * (1 - out(b, a.paste, a.paste + 0.79)) + 0.045 * pulse(b, a.background - 0.5, 0.28),
    37 * pulse(b, 10.51, 0.29), 28 * (pulse(b, a.save + 0.32, 0.19) + pulse(b, a.confirm + 0.32, 0.19)));
}

function returnKey(c, b) {
  const rise = pop(b, a.url - 0.62, 0.94);
  group(c, 0, 276 + 118 * (1 - rise), rise, 0, 1, () => {
    lifted(c, -410, -46, 820, 148, 40, gradient(c, -410, 0, 410, 0, '#c6f5ff', '#427ced', '#1947a7', '#97dcff'), 32);
    group(c, 0, 24 * pulse(b, a.url, 0.22), 1, 0, 1, () => {
      rect(c, -410, -74, 820, 148, 40, gradient(c, 0, -74, 0, 74, white, '#ccf4ff'), '#559cdf', 3);
      rect(c, -395, -64, 790, 123, 32, null, white, 4);
      text(c, link, -46, -5, 79, ink, 890, 'center', -0.036);
      path(c, 'M353 -24V5H297m23 -23L297 5l23 23', null, '#1652b9', 8);
    });
    glint(c, 387, -59, 81, b, a.url + 0.18);
  });
}

function download(g, m, b) {
  const take = out(b, a.download, a.download + 1.55);
  const last = ease(b, a.keys - 0.71, a.keys + 0.62);
  const settle = out(b, a.keys, a.keys + 1.31);
  const [x, y, z] = track(camera, a.download);
  if (take < 1) g.draw((c) => group(c, 960, 540, z, 0, 1, () => {
    c.translate(-x, -y);
    clip(c, 913, -64, 407, 824, 0, () => editor(c, m, b, z));
  }), { x: 960 + take * 775, scale: 1 - take * 0.48, a: 1 - take });
  g.draw((c) => {
    const height = 836 * m.final.height / m.final.width;
    lifted(c, 542, 540 - height / 2, 836, height, 5, white, 54);
    c.drawImage(m.final, 542, 540 - height / 2, 836, height);
    glint(c, 1378, 540 - height / 2, 76, b, a.download + 0.82);
  }, {
    // Lift the downloaded copy from the 883px-wide export preview centered at (472, 380).
    x: mix(960 + (472 - x) * z, 595 - 90 * last, take), y: mix(540 + (380 - y) * z, 526 + 11 * Math.sin(b * 0.58), take),
    scale: mix(883 * z / 836, 1.19 - 0.19 * last, take), ry: take * (0.134 - 0.28 * last), rz: take * (0.08 - 0.166 * last),
  });
  g.draw((c) => {
    const caption = out(b, a.download + 0.39, a.download + 1.29) * (1 - ease(b, a.keys - 0.56, a.keys));
    group(c, 1501 + 720 * (1 - take), 558 - 460 * last, 1, 0, caption, () => {
      group(c, 0, -221, 1.67, 0.087, 1, () => cap(c, 'download', pulse(b, a.download + 0.68, 0.28)));
      text(c, 'Download', 0, 38, 134, white, 895, 'center', -0.037);
      text(c, 'a PNG.', 0, 180, 135, ice, 760, 'center', -0.024);
    });
    for (const [i, label] of ['cmd', 'V'].entries()) {
      const sign = i ? 1 : -1;
      group(c, 525 + sign * (253 + 37 * (1 - settle)), 532 + sign * (360 + 330 * (1 - settle)),
        i ? 1.88 : 1.63, sign * (0.22 + 0.67 * (1 - settle)), settle, () => cap(c, label));
    }
    group(c, 1400, 481 + 148 * (1 - settle), 1, 0, settle, () => {
      c.drawImage(m.icon, -100, -330, 200, 200);
      text(c, 'Tiny Clips', 0, -20, 179, white, 955, 'center', -0.038);
      text(c, 'Edit in your browser.', 0, 129, 73, ice, 720, 'center', -0.022);
      returnKey(c, b);
    });
  });
  g.end(0.068 * (1 - take), 0, 45 * pulse(b, a.keys, 0.31));
}

await compose('web-editor', ['paste', 'lens-on', 'arrow-on', 'edit', 'cobalt', 'prism', 'framed', 'consent', 'saved', 'export', 'final'], [
  [0, paste], [a.paste, browser], [a.download, download],
], [0, 2.7, 4.31, 6, 7.3, 8.61, 9.22, 12.1, 13.89, 14.54, 16.67, 19, 23, 25.45, 26.64, 29.7, 32, 41]);
