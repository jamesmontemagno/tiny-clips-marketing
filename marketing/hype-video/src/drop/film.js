import { preview } from '../film-preview.js';
import { makeStage } from '../release-30/light.js';
import {
  backdrop,
  clip,
  disc,
  ease,
  glow,
  gradient,
  group,
  ink,
  lifted,
  line,
  mix,
  out,
  path,
  pulse,
  random,
  rect,
  span,
  symbol,
  text,
  white,
} from '../release-30/draw.js';
import { brackets, cursor, macMenu, platform, ripple, traffic, tray } from '../release-30/app.js';
import { lensEdge } from '../release-30/capture.js';
import { foil } from '../release-30/studio.js';
import { makeWave } from './wave.js';
import { crest, finished, pad, padY, rays } from './pad.js';

const { bpm, bars, cues } = window.HYPE_CREATIVE;
const beat = 60 / bpm,
  duration = bars * 4 * beat;
const blue = '#72d5ff',
  red = '#ff415c',
  edge = '#e2eeff51',
  carbon = '#1e2538';
const canvas = document.querySelector('canvas');
const render = new URLSearchParams(location.search).has('render');
if (render) document.body.classList.add('render');
canvas.width = render ? innerWidth : 1920;
canvas.height = (canvas.width * 9) / 16;
const g = makeStage(canvas);
const media = { view: makeWave(canvas.width) };
for (const [name, file] of Object.entries({ icon: 'icon.png', cobalt: 'cobalt-silk.jpg', prism: 'prism-bloom.jpg' })) {
  const img = new Image();
  img.src = `../assets/release-30/${file}`;
  await img.decode();
  media[name] = await createImageBitmap(img);
}
if (!(await document.fonts.load('920 150px DM')).length) throw new Error('Missing DM Sans.');

// Freeze actual source pixels so a lens, a thumbnail and an entire take can share a pose.
function freeze(width, paint) {
  const plate = new OffscreenCanvas(width, (width * 9) / 16);
  const c = plate.getContext('2d');
  c.scale(width / 1920, width / 1920);
  paint(c);
  return plate.transferToImageBitmap();
}
const still = freeze(canvas.width, (c) => pad(c, media.view, crest));
const png = freeze(canvas.width, (c) => finished(c, media, crest));
const strip = Array.from({ length: cues.stop - cues.record }, (_, i) =>
  freeze(canvas.width / 5, (c) => finished(c, media, cues.record - cues.take + i + 0.5))
);

function frame(c, x, y, w, paint) {
  const h = (w * 9) / 16;
  lifted(c, x - w / 2, y - h / 2, w, h, 28, ink, 56);
  clip(c, x - w / 2, y - h / 2, w, h, 28, () => group(c, x - w / 2, y - h / 2, w / 1920, 0, 1, () => paint(c)));
}

function headline(c, label, x, y, size, width, progress, fill = white) {
  if (!progress) return;
  group(c, x, y + (1 - progress) * size, 1, 0, Math.min(1, progress * 1.7), () => {
    c.font = `930 ${size}px DM`;
    const track = 0.004;
    c.letterSpacing = `${track * size}px`;
    const sx = Math.min(0.9, width / c.measureText(label).width);
    c.transform(sx, 0, -0.084, 1, 0, 0);
    text(c, label, 0, 0, size, fill, 930, 'center', track);
  });
}

function title(c, label, b, start, paper = false) {
  headline(c, label, 960, 119, 117, 1630, out(b, start, start + 1.25), paper ? ink : white);
}

function button(c, x, y, w, label, active = false) {
  rect(c, x - w / 2, y - 37, w, 74, 13, active ? blue : '#3a4156', edge, 1.5);
  text(c, label, x, y - 2, 36, active ? ink : white, 620);
}

function check(c, x, y, label, on, size = 40) {
  rect(c, x - size / 2, y - size / 2, size, size, size * 0.2, on ? blue : '#282c49', on ? blue : '#cadfff', 2);
  if (on) symbol(c, 'tick', x, y, size * 0.76, ink, 3.1);
  text(c, label, x + size, y - 2, size, white, 520, 'left');
}

function point(c, x, y, b, at, mac = false) {
  ripple(c, x, y, b, at, mac ? '#7088ff' : blue, 80);
  cursor(c, x, y, 66, mac, pulse(b, at, 0.17));
}

function brand(c, x, y) {
  c.drawImage(media.icon, x - 191, y - 44, 88, 88);
  text(c, 'Tiny Clips', x - 83, y - 4, 61, white, 700, 'left', -0.015);
}

function hook(b, t) {
  const rush = ease(b, cues.hook, 3.54),
    returnToScreen = ease(b, 10.95, 12.2);
  const flight = ease(b, 2.15, 6.55) * (1 - 0.45 * out(b, 6.55, 10.9)) * (1 - returnToScreen);
  const d = b < 3 ? b - cues.hook : mix(1, 2.35, span(b, 3, 11.5));
  const head = out(b, 6.65, 7.86) * (1 - returnToScreen);
  g.begin(t);
  g.draw(
    (c) => {
      pad(c, media.view, d, {
        flight,
        bank: 0.28 * Math.sin(b * 1.27) * pulse(b, 4.9, 1.63),
        zoom: (0.91 + 0.12 * ease(b, 0, 2)) * (1 - rush),
        ui: 1 - rush + returnToScreen,
        pointer: b < 3.6,
      });
    },
    { ry: 0.18 * (1 - ease(b, 0, 1.83)), rz: -0.04 * (1 - rush), scale: 1.16 - 0.16 * rush }
  );
  g.draw((c) => {
    const br = 1 - ease(b, 2.15, 3.35);
    group(c, 0, 0, 1, 0, br, () => {
      rect(c, 0, 0, 1920, 357, 0, gradient(c, 0, 0, 0, 356, '#060921f5', '#080829d9', '#080b2000'));
      brand(c, 960, 149);
    });
    group(c, 0, 0, 1, 0, head, () => {
      rect(c, 0, 340, 1920, 740, 0, gradient(c, 0, 340, 0, 1030, '#080b2300', '#080922e1', '#080923f1'));
      const lock = out(b, 6.6, 8);
      brackets(c, 960, 540, 1880 - 98 * lock, 1044 - 104 * lock, 94, 8);
      brand(c, 960, 653);
      headline(c, 'FREEZE THE DROP.', 960, 819, 192, 1600, head);
    });
  });
  g.end(0.084 * pulse(b, 2.83, 0.36) + 0.054 * pulse(b, 6.58, 0.32) + 0.077 * pulse(b, 11.66, 0.3));
}

function entry(b, t, mac) {
  const start = mac ? 12 : 40;
  const show = out(b, start, start + 1.36),
    fly = ease(b, start + 5.21, start + 5.8);
  const sign = mac ? -1 : 1;
  g.begin(t, 0, 0.9);
  if (mac && show < 1) g.draw((c) => pad(c, media.view, 2.35), { scale: 1 - 0.25 * show, a: 1 - show });
  g.draw(
    (c) => {
      group(c, 0, 0, 1, 0, show, () => platform(c, mac, 456, 294, 72, white));
      headline(c, mac ? 'GRAB A' : 'RECORD IN', 452, 484, 147, 704, out(b, start, start + 1.2));
      headline(
        c,
        mac ? 'SCREENSHOT.' : 'STUDIO.',
        452,
        642,
        mac ? 138 : 189,
        704,
        out(b, start + 0.3, start + 1.54),
        foil(c, 0, 0, 924, t)
      );
      if (!mac) {
        glow(c, 452, 829, 157, 126, '#ff2d6f62');
        disc(c, 452, 829, 31, red);
        disc(c, 452, 829, 50, null, '#ffabbcbb', 3);
      }
    },
    { x: 960 - fly * 600, a: 1 - fly }
  );
  g.draw(
    (c) =>
      group(c, 480, mac ? 167 : -167, 1, 0, 1, () => {
        const top = mac ? 0 : 336;
        lifted(c, 0, top, 960, 744, 32, ink, 67);
        clip(c, 0, top, 960, 744, 32, () => {
          backdrop(c, mac ? media.cobalt : media.prism, 0, top, 960, 744);
          if (mac) macMenu(c, 9.2 + ((b - cues.menu) * 5.5) / (cues.screenshot - cues.menu), true);
          else tray(c, 9.65 + ((b - cues.tray) * 5.05) / (cues.studio - cues.tray), media, true);
        });
      }),
    {
      x: 1365,
      y: 540 + sign * (890 * (1 - show) + 720 * fly),
      scale: 0.96 + 0.018 * (b - start),
      ry: -0.24 + 0.04 * (b - start) + 0.9 * (1 - show),
      rx: sign * 0.08,
      rz: sign * 0.024,
    }
  );
  g.end(0, 0, 49 * (1 - show + fly));
}

function region(b, t) {
  const p = ease(b, 20, cues.shutter),
    open = out(b, 17.6, 18.55);
  const toolbar = open * (1 - out(b, cues.region, 19.94));
  g.begin(t);
  g.draw(
    (c) => {
      backdrop(c, media.cobalt, 0, 0, 1920, 1080);
      frame(c, 960, 540, 1504, () => pad(c, media.view, crest + Math.min(0, b - cues.shutter)));
      const x = 208 + 1504 * p,
        y = 117 + 846 * p;
      c.fillStyle = '#08092284';
      c.beginPath();
      c.rect(0, 0, 1920, 1080);
      c.rect(208, 117, x - 208, y - 117);
      c.fill('evenodd');
      if (p > 0.002) {
        rect(c, 208, 117, x - 208, y - 117, 0, null, '#aef0ff', 4);
        brackets(c, (x + 208) / 2, (y + 117) / 2, x - 208, y - 117, Math.min(92, 320 * p), 10);
      }
      group(c, 0, 140 * (1 - toolbar), 1, 0, toolbar, () => {
        lifted(c, 440, 791, 1040, 145, 42, '#1c2140f5');
        rect(c, 459, 808, 328, 110, 30, '#3079ed');
        for (const [i, label] of ['Region', 'Screen', 'Window'].entries()) {
          const x = 526 + 337 * i;
          if (!i) brackets(c, x, 862, 46, 42, 14, 4);
          else symbol(c, i === 1 ? 'screen' : 'layers', x, 862, 54);
          text(c, label, x + 52, 860, 45, white, 570, 'left');
        }
        point(c, 743, 888, b, cues.region, true);
      });
      if (b > 19.38 && b < cues.shutter) {
        for (const [color, width] of [
          [ink, 9],
          [white, 4],
        ]) {
          line(c, x - 39, y, x + 39, y, color, width);
          line(c, x, y - 39, x, y + 39, color, width);
        }
      }
    },
    { scale: 1 + 0.24 * (1 - open) }
  );
  g.end(0.057 * (1 - open), 0, 0, 0.23 * pulse(b, cues.shutter, 0.2));
}

function arrow(c, p) {
  const x = 1666 - 130 * p - 379 * p * p,
    y = 178 + 515 * p - 204 * p * p;
  const angle = Math.atan2(515 - 408 * p, -130 - 758 * p);
  const tip = Math.min(115, p * 380);
  const mark = new Path2D();
  mark.moveTo(1666, 178);
  mark.quadraticCurveTo(1666 - 65 * p, 178 + 257.5 * p, x, y);
  for (const a of [angle - 0.68, angle + 0.68]) {
    mark.moveTo(x, y);
    mark.lineTo(x - tip * Math.cos(a), y - tip * Math.sin(a));
  }
  if (p > 0) {
    path(c, mark, null, '#27112d', 58);
    path(c, mark, null, gradient(c, 1666, 178, 1157, 489, '#ff4375', '#ff9956', '#ffff88'), 41);
  }
  return [x, y];
}

function annotate(b, t) {
  const land = ease(b, 23.42, 25.6),
    leave = ease(b, 38.84, 40.15);
  const lens = out(b, cues.lens, cues.lens + 1.6) + 0.06 * pulse(b, 29.8, 0.32);
  const draw = ease(b, 33.76, cues.arrow);
  g.begin(t, land * (1 - leave));
  g.draw(
    (c) => {
      group(c, 0, 0, 1, 0, land, () => {
        lifted(c, 183, 50, 1554, 938, 41, white, 74);
        traffic(c, 238, 85);
        text(c, 'Screenshot', 960, 84, 33, ink, 610);
      });
      frame(c, 960, 540, 1504, () => {
        c.drawImage(still, 0, 0, 1920, 1080);
        if (lens > 0.1) {
          const r = 266 * lens;
          lifted(c, 960 - r, padY - r, 2 * r, 2 * r, r, ink, 39);
          clip(c, 960 - r, padY - r, 2 * r, 2 * r, r, () =>
            group(c, 960, padY, 1 + 0.92 * lens, 0, 1, () => {
              c.drawImage(still, -960, -padY, 1920, 1080);
            })
          );
          lensEdge(c, 960, padY, r);
        }
        const [ax, ay] = arrow(c, draw);
        const tools = out(b, 25, 26.5) * (1 - ease(b, 36.6, 37.7));
        group(c, 34, 122 - 65 * (1 - tools), 1, 0, tools, () => {
          lifted(c, 0, 0, 725, 147, 40, '#11182afa');
          rect(c, b < 32.1 ? 16 : 395, 16, b < 32.1 ? 375 : 314, 115, 28, '#2869e8');
          symbol(c, 'zoom', 85, 74, 64);
          text(c, 'Magnify', 148, 73, 54, white, 590, 'left');
          symbol(c, 'arrow', 455, 74, 62);
          text(c, 'Arrow', 508, 73, 53, white, 590, 'left');
        });
        const place = ease(b, 27, cues.lens),
          select = ease(b, 30.1, 32.1),
          move = ease(b, 32.2, 33.76);
        const x = mix(mix(mix(391, 960, place) + 204 * ease(b, 29, 30), 724, select), ax, move);
        const y = mix(mix(mix(225, padY, place) - 163 * ease(b, 29, 30), 225, select), ay, move);
        group(c, x, y, 1.5, 0, tools, () => point(c, 0, 0, b, b < 31 ? cues.lens : b < 33 ? 32.1 : cues.arrow, true));
      });
    },
    {
      x: 960 - 326 * land - 182 * leave,
      y: 540 + 176 * leave,
      scale: 1 - 0.312 * land + 0.029 * ease(b, 27, 38),
      ry: 0.25 * Math.sin(land * Math.PI) + 0.09 * land - 0.13 * draw,
      rz: -0.034 * land + 0.045 * draw,
      a: 1 - leave,
    }
  );
  g.draw((c) => {
    group(c, 0, 0, 1, 0, 1 - leave, () => {
      headline(c, 'MAGNIFY.', 1536, 457, 145, 592, out(b, 25.1, 26.8), ink);
      headline(
        c,
        'MARK IT UP.',
        1536,
        602,
        135,
        592,
        out(b, 31.3, 32.92),
        gradient(c, -350, 0, 340, 0, '#3d60ff', '#5c27aa')
      );
    });
    if (leave) {
      const x = mix(632, 452, leave),
        y = mix(655, 829, leave);
      group(c, x, y, 1, 0, leave, () => {
        glow(c, 0, 0, 157, 126, '#ff2d6f62');
        disc(c, 0, 0, mix(150, 31, leave), red);
        disc(c, 0, 0, mix(153, 50, leave), null, '#ffabbcbb', 3);
      });
    }
  });
  g.end(0, 40 * pulse(b, 24.48, 0.37) + 32 * pulse(b, 39.55, 0.28));
}

function record(b, t) {
  const arrive = out(b, 45.6, 47.15),
    running = b >= cues.record;
  const w = mix(1414, 1490, out(b, cues.record, 51.4));
  const y = 481,
    top = y - (w * 9) / 32;
  g.begin(t, 0, 0.68);
  g.draw(
    (c) => {
      frame(c, 960, y, w, () => pad(c, media.view, Math.min(b, cues.stop) - cues.take, { pointer: running && b < 57.5 }));
      brackets(c, 960, y, w + 22, (w * 9) / 16 + 22, 76, 7, running ? red : white);
      const bar = running ? 695 : 1050;
      lifted(c, 960 - bar / 2, 917, bar, 110, 24, carbon, 28);
      if (running) {
        disc(c, 676, 972, 15, red);
        text(c, `00:0${Math.floor((Math.min(b, cues.stop) - cues.record) * beat)}`, 798, 972, 45, white, 600);
        symbol(c, 'mic', 936, 972, 45, blue);
        for (let j = 0; j < 19; j++) {
          const h = 6 + 17 * Math.abs(Math.sin(2 * t * j + 11));
          line(c, 986 + j * 8, 972 - h, 986 + j * 8, 972 + h, blue, 4);
        }
        rect(c, 1189, 933, 85, 78, 14, red);
        rect(c, 1219, 959, 26, 26, 5, white);
        if (b >= 57.5) {
          const stop = ease(b, 57.5, 58.92);
          const x = 1237 + 7 * stop + 74 * Math.sin(Math.PI * stop),
            y = mix(515, 980, stop);
          group(c, x, y, 0.6 + 0.4 * stop, 0, 1, () => point(c, 0, 0, b, cues.stop));
        }
      } else {
        symbol(c, 'studio', 514, 972, 47, blue);
        text(c, 'Studio', 571, 971, 42, white, 620, 'left');
        symbol(c, 'screen', 784, 972, 49, blue);
        symbol(c, 'mic', 903, 972, 45, blue);
        text(c, 'Microphone', 952, 972, 34, white, 540, 'left');
        rect(c, 1180, 934, 277, 76, 12, red);
        disc(c, 1242, 972, 15, white);
        text(c, 'Record', 1341, 972, 40, white, 640);
        point(c, 1418 - 233 * (1 - arrive), 984 - 54 * (1 - arrive), b, cues.record);
      }
      if (running && b < cues.record + 1.3) ripple(c, 1418, 984, b, cues.record, red);
      line(c, 960 - w / 2, top, 960 + w / 2, top, edge, 2);
    },
    { scale: 0.86 + 0.14 * arrive - 0.085 * ease(b, 59.23, 60.15), ry: -0.48 * (1 - arrive) }
  );
  g.end(0.06 * (1 - arrive) + 0.045 * pulse(b, 59.92, 0.3));
}

function burstTile(c, i, x, y, active) {
  const color = active ? blue : '#acbad8';
  rect(c, x - 85, y - 59, 170, 118, 15, active ? '#33567a' : '#323a4e', active ? blue : edge, active ? 3 : 1);
  if (i === 4) rays(c, x, y - 19, 29, 0.42, blue);
  else if (i === 3) brackets(c, x, y - 19, 34, 34, 10, 3, color);
  else if (i === 5) {
    for (let j = 0; j < 9; j++) group(c, x, y - 19, 1, j * 2.1 + j * 0.2, 1, () => rect(c, 9 + j, -2, 8, 5, 1, color));
  } else {
    disc(c, x, y - 19, 21, i === 2 ? '#849ff993' : null, color, 3);
    if (i === 1) disc(c, x, y - 19, 12, null, color, 2);
  }
  text(c, ['Ring', 'Ripple', 'Pulse', 'Target', 'Burst', 'Confetti'][i], x, y + 24, 30, white, 600);
}

function edit(b, t) {
  const arrive = out(b, 60, 61.25),
    zoom = out(b, cues.zoom, 65.6),
    leave = ease(b, 70.63, 72.45);
  const select = b >= cues.burst;
  g.begin(t, 1 - leave);
  g.draw((c) => title(c, 'ZOOM TO THE ACTION.', b, 60, true), { a: 1 - leave });
  g.draw(
    (c) => {
      lifted(c, 143, 217, 1634, 785, 25, carbon, 68);
      c.drawImage(media.icon, 181, 237, 47, 47);
      text(c, 'Studio', 249, 259, 32, white, 620, 'left');
      line(c, 1536, 258, 1558, 258, white, 2);
      rect(c, 1626, 249, 18, 18, 1, null, white, 2);
      path(c, 'M1713 250l17 17m-17 0 17-17', null, white, 2);
      frame(c, 635, 548, 896, () => {
        backdrop(c, media.cobalt, 0, 0, 1920, 1080);
        frame(c, 960, 540, 1728, () => {
          pad(c, media.view, mix(-0.25, -4, leave), {
            zoom: zoom * (1 - leave),
            pointer: true,
            burst: select,
            burstTime: b - cues.burst,
          });
        });
      });
      rect(c, 1118, 296, 619, 504, 18, '#141a2b');
      text(c, 'Pointer', 1157, 351, 43, white, 650, 'left');
      check(c, 1180, 431, 'Click highlights', true, 36);
      for (let i = 0; i < 6; i++) burstTile(c, i, 1238 + (i % 3) * 191, 557 + Math.floor(i / 3) * 136, select ? i === 4 : !i);
      line(c, 145, 822, 1775, 822, edge, 1.5);
      symbol(c, 'play', 248, 895, 56, white, 1.6, true);
      button(c, 498, 899, 324, '+  Zoom', zoom > 0);
      rect(c, 745, 859, 966, 82, 14, '#101727', edge, 2);
      if (zoom > 0)
        clip(c, 1126 - 229 * zoom, 861, 458 * zoom, 78, 11, () => {
          rect(c, 890, 861, 470, 78, 11, '#544994');
          text(c, 'Zoom', 1015, 900, 33, white, 600);
        });
      line(c, 1125, 847, 1125, 964, white, 4);
      path(c, 'M1111 841h28v12l-14 13-14-13Z', white);
      const move = ease(b, 65.48, 68.8);
      point(c, mix(596, 1493, move), mix(915, 693, move) - 121 * (1 - arrive), b, move > 0.5 ? cues.burst : cues.zoom);
    },
    { ry: 0.25 * (1 - arrive), x: 960 + 625 * leave, y: 540 - 9 * leave, scale: 0.86 + 0.14 * arrive + 0.92 * leave }
  );
  g.end(0.05 * (1 - arrive) + 0.082 * pulse(b, 71.61, 0.38));
}

function replay(b, t, finale) {
  const start = finale ? cues.finale : cues.replay;
  const d = finale ? Math.max(-2, b - start) : Math.min(2.2, b - start);
  const settle = out(b, start - 4, start - 2.1),
    leave = ease(b, 78.18, 79.6);
  g.begin(t);
  if (!finale) g.draw((c) => title(c, 'LIGHT UP EVERY CLICK.', b, 72), { a: 1 - leave });
  // At the handoff the inner 90% screen fills the viewport at exactly the canyon's starting pose.
  const w = finale ? mix(1344, 1755, settle) : mix(mix(1740, 1418, settle), 1920 / 0.9, leave);
  const y = finale ? mix(610, 540, settle) : 540 + 76 * settle * (1 - leave);
  g.draw((c) => frame(c, 960, y, w, () => finished(c, media, d, finale)), {
    ry: finale ? 0.1 * Math.sin(((b - 104) * Math.PI) / 4) : 0,
  });
  g.end(0.04 * (1 - settle) + 0.055 * pulse(b, 78.84, 0.28));
}

function canyon(b, t) {
  const d = mix(2.2, 0.82, ease(b, 79.6, 83.6));
  const fly = ease(b, 79.6, 83.1),
    land = ease(b, 82.71, 83.92);
  g.begin(t, 0, 0.43);
  g.draw(
    (c) =>
      pad(c, media.view, d, {
        flight: fly,
        bank: 0.41 * Math.sin(fly * 4.76),
        pointer: true,
        burst: true,
        ui: 1 - out(b, 79.6, 80.86),
      }),
    { scale: 1 + 4 * land, y: 540 + 480 * land, a: 1 - land }
  );
  g.end(0.04 * pulse(b, 81.3, 0.35) + 0.13 * land);
}

function cleanup(b, t) {
  const noise = 1 - ease(b, cues.noise, 88.42),
    level = out(b, cues.level, 91.7);
  const arrive = out(b, 83.6, 85.21),
    leave = ease(b, 92.76, 94.16);
  g.begin(t, 0, 0.43);
  g.draw(
    (c) => {
      title(c, 'CLEAN UP YOUR VOICE.', b, 84);
      glow(c, 522, 515, 865, 317, '#245af67a');
      glow(c, 1341, 515, 641, 302, '#ba30cd69');
      const r = random(212);
      for (let j = -69; j <= 69; j++) {
        const x = 960 + j * 12.9;
        const env =
          pulse(j, -43, 7) +
          0.65 * pulse(j, -26, 5) +
          mix(0.14, 0.76, level) * pulse(j, 2, 11) +
          mix(0.22, 0.98, level) * pulse(j, 28, 5) +
          mix(0.12, 0.63, level) * pulse(j, 41, 6);
        const h =
          arrive * (1 - leave) * (245 * env * (0.42 + 0.58 * r()) + noise * Math.abs(Math.cos(t * 8 + 11 * j)) * 94 * r());
        const color = j < -18 ? '#44dbff' : j < 17 ? '#b18bff' : '#ff8069';
        rect(c, x - 4, 509 - h, 9, 2 * h + 9, 5, gradient(c, x, 509 - h, x, 518 + h, white, color, '#6a52d2', color, white));
      }
      const x = 197 + 1510 * span(b, 85, 93);
      glow(c, x, 515, 60, 310, '#bceaff54');
      line(c, x, 264, x, 753, white, 3);
      disc(c, x, 260, 11, white);
      lifted(c, 269, 829, 1382, 148, 31, carbon);
      symbol(c, 'mic', 375, 899, 67, blue);
      line(c, 483, 860, 483, 945, edge, 2);
      check(c, 589, 898, 'Reduce noise', b >= cues.noise, 51);
      check(c, 1140, 898, 'Level voice', b >= cues.level, 51);
      const move = ease(b, 87.9, 89.85);
      point(
        c,
        605 + 551 * move,
        919 + 75 * (1 - arrive) + 54 * Math.sin(move * Math.PI),
        b,
        move < 0.5 ? cues.noise : cues.level
      );
    },
    { scale: 0.86 + 0.14 * arrive, a: 1 - leave }
  );
  g.end(0, 0, 22 * (1 - arrive + leave));
}

function captions(b, t) {
  const arrive = out(b, 93.84, 95.31),
    apply = out(b, cues.apply, 102.19);
  g.begin(t);
  g.draw(
    (c) => {
      title(c, 'CAPTION THE FINAL CUT.', b, 94);
      frame(c, 960, 610, 1344, () => finished(c, media, mix(crest, 4, ease(b, 102.4, 104)), b >= cues.apply));
      group(c, 0, 148 * (1 - arrive + apply), 1, 0, arrive * (1 - apply), () => {
        lifted(c, 215, 697, 1490, 213, 32, '#f4f5ff', 52);
        symbol(c, 'captions', 341, 802, 91, '#4152d3');
        rect(c, 447, 737, 852, 132, 16, white, '#aab4d6', 2);
        line(c, 460, 868, 1285, 868, '#565cfb', 6);
        const draft = 'Hit the drum pad.';
        const y = 798,
          x = 501;
        let label = draft;
        if (b >= cues.edit) label = `Hit the ${'Drop'.slice(0, Math.ceil(4 * span(b, cues.edit, 98.8)))} pad.`;
        text(c, label, x, y, 73, ink, 540, 'left');
        const left = x + c.measureText('Hit the ').width,
          right = x + c.measureText(label.slice(0, -5)).width;
        if (b >= 95.6 && b < cues.edit) rect(c, left, 758, (right - left) * out(b, 95.6, 96.44), 88, 4, '#5674fe59');
        if (b >= cues.edit && b < 99.4) line(c, right, 759, right, 844, '#294feb', 4);
        rect(c, 1343, 737, 311, 132, 18, '#245fde');
        text(c, 'Apply', 1498, 797, 56, white, 620);
        const p = out(b, 98.6, 100.84);
        if (p) point(c, 1605 + 110 * (1 - p), 827 + 146 * (1 - p), b, cues.apply);
      });
    },
    { rx: 0.24 * (1 - arrive), scale: 0.93 + 0.07 * arrive }
  );
  g.end(0, 0, 37 * (1 - arrive));
}

function highlight(b, t) {
  const split = ease(b, 112, 113.8),
    make = ease(b, 113.85, cues.highlight);
  const send = ease(b, 116.85, cues.kit);
  g.begin(t, send * 0.97);
  const x = 960 - 359 * send,
    y = 540 - 105 * split + 33 * send;
  const width = mix(1755, 947, split);
  g.draw(
    (c) => {
      frame(c, x, y, width, () => finished(c, media, mix(4, crest, split)));
      group(c, x, 864 + 240 * (1 - split) - 68 * send, 1 - 0.44 * send, 0, split, () => {
        lifted(c, -766, -131, 1532, 252, 23, carbon);
        rect(c, -731, -105, 1462, 83, 11, '#111728');
        const step = 1458 / strip.length,
          start = -729 + (cues.take - cues.record - 2) * step;
        const end = start + 6 * step * make;
        if (make > 0)
          clip(c, start, -104, end - start, 81, 12, () => {
            rect(c, start, -104, 6 * step, 81, 11, blue);
            text(c, 'A   Drop', start + 51, -64, 43, ink, 690, 'left');
          });
        strip.forEach((img, i) => c.drawImage(img, -729 + i * step, 0, step, (step * 9) / 16));
        for (const at of [start, end]) line(c, at, -97, at, 99, blue, 6);
        if (send < 0.3) point(c, end, -53, b, cues.highlight);
      });
      if (send < 1)
        group(c, 0, 0, 1, 0, 1 - send, () => headline(c, 'PICK A HIGHLIGHT.', 960, 85, 92, 1412, out(b, 112.78, 114)));
    },
    { ry: 0.044 * send }
  );
  if (send)
    g.draw(
      (c) => {
        lifted(c, 1118, 190, 665, 700, 28, carbon, 62);
        text(c, 'Export Demo Kit', 1450, 290, 61, white, 670);
        const labels = ['Finished video \u00b7 MP4', 'Step or highlight \u00b7 GIF', 'Finished frame \u00b7 PNG'];
        for (const [i, label] of labels.entries()) check(c, 1199, 417 + i * 105, label, b >= cues.kit + i * 0.6, 41);
        button(c, 1450, 782, 514, 'Export files', true);
        const p = ease(b, 120.28, 122.86);
        point(c, mix(1216, 1606, p), mix(429 + 210 * span(b, cues.kit, 120.2), 798, p), b, p ? cues.save : cues.kit);
      },
      { x: 960 + 812 * (1 - send), ry: -0.27 * (1 - send) }
    );
  g.end(0.044 * pulse(b, 112.87, 0.32), 29 * pulse(b, 117.89, 0.37));
}

function exports(b, t) {
  const collect = ease(b, 130.9, 132);
  g.begin(t, 1 - out(b, cues.files, 125.3));
  g.draw(
    (c) => {
      headline(c, 'ONE DEMO.', 960, 171, 144, 1400, out(b, 124, 125.18));
      headline(c, 'THREE WAYS TO SHARE IT.', 960, 309, 104, 1557, out(b, 124.37, 125.6), foil(c, 0, 0, 1500, t));
    },
    { a: 1 - collect }
  );
  for (const i of [0, 2, 1]) {
    const start = cues.files + i * 0.48,
      p = out(b, start, start + 1.78);
    const a = (i === 0 ? 1 : p) * (i === 1 ? 1 : 1 - collect),
      tilt = (i - 1) * 0.1;
    g.draw(
      (c) => {
        lifted(c, 683, 301, 554, 478, 38, gradient(c, 691, 330, 1154, 836, '#fafaff', '#bdd0ff', white), 65, white);
        clip(c, 696, 315, 528, 297, 27, () =>
          group(c, 696, 315, 528 / 1920, 0, 1, () => {
            if (i === 2) c.drawImage(png, 0, 0, 1920, 1080);
            else if (i === 0) finished(c, media, b < 125 ? mix(crest, 4, ease(b, 124, 125)) : b - 127);
            else finished(c, media, (((b - start) * 1.93) % 6) - 2);
          })
        );
        disc(c, 788, 695, 48, ink);
        symbol(c, ['play', 'loop', 'image'][i], 788, 695, 49, white, 1.8, i === 0);
        text(c, ['MP4', 'GIF', 'PNG'][i], 878, 691, 84, ink, 815, 'left', -0.018);
      },
      {
        x: mix(601, 960 + (i - 1) * 594 * (1 - collect), p),
        y: mix(i ? 786 : 605, 691 - 260 * collect, p),
        scale: mix(i ? 0.72 : 947 / 528, 1, p),
        ry: mix(i ? -1.45 : 0.04, tilt, p) + 1.41 * collect,
        rz: tilt * 0.38 * p,
        a,
      }
    );
  }
  g.end(0, 42 * collect);
}

function outro(b, t) {
  const turn = out(b, cues.logo, 135.6),
    lock = out(b, 133.19, cues.resolve);
  g.begin(t);
  g.draw((c) => {
    const d = mix(0.86, 1.9, ease(b, 132, 144));
    c.drawImage(media.view(d, 0.58 * (1 - turn), 0.11 * (1 - turn)), 0, 0, 1920, 1080);
    rect(c, 0, 0, 1920, 1080, 0, gradient(c, 0, 0, 1920, 0, '#06092216', '#060922d8', '#060922fd', '#060922d8', '#06092216'));
    glow(c, 960, 280, 563, 357, '#4b38f469');
    glow(c, 960, 832, 681, 409, '#090825ed');
    group(c, 0, 57 * (1 - lock), 1, 0, lock, () => {
      text(c, 'Tiny Clips', 960, 500, 194, white, 720, 'center', -0.023);
      platform(c, true, 804, 684, 58, white);
      disc(c, 959, 685, 5, blue);
      platform(c, false, 1145, 684, 58, white);
      lifted(c, 633, 779, 654, 149, 75, gradient(c, 640, 782, 1219, 920, '#3471e8', '#6640e0'), 48, '#bebdff');
      text(c, 'tinyclips.app', 920, 843, 78, white, 620);
      symbol(c, 'arrow', 1204, 852, 47, white, 2.3);
    });
  });
  g.logo(
    960,
    237 + 194 * (1 - turn),
    270 + 344 * (1 - turn),
    0.09,
    1.53 * (1 - turn) - 0.16 * Math.cos(t * 1.7),
    0.04,
    2.4 * Math.sin(t * 0.91)
  );
  g.end(0.045 * (1 - turn));
}

const shots = [
  [0, hook],
  [12, (b, t) => entry(b, t, true)],
  [17.6, region],
  [23.42, annotate],
  [40, (b, t) => entry(b, t, false)],
  [45.6, record],
  [60, edit],
  [72, (b, t) => replay(b, t, false)],
  [79.6, canyon],
  [83.6, cleanup],
  [93.84, captions],
  [104, (b, t) => replay(b, t, true)],
  [112, highlight],
  [cues.files, exports],
  [cues.logo, outro],
];
function seek(seconds) {
  const t = Math.max(0, Math.min(duration, seconds));
  const b = (t * bpm) / 60;
  shots.findLast(([start]) => b >= start)[1](b, t);
}
window.__duration = duration;
window.__seek = seek;
window.__reviewTimes = [
  0, 2, 3.52, 5.85, 9.64, 16.7, 18.88, 21.56, 23.3, 27.2, 30.42, 34.8, 38.22, 44.8, 48.75, 53.95, 55.52, 59.2, 62.6, 65.24,
  69.6, 76.42, 77.64, 81.25, 86.5, 88.8, 91.7, 96.7, 100.5, 102.53, 108.35, 109.52, 116.33, 122.45, 127.65, 141.36,
].map((b) => b * beat);
window.__problems = [];
seek(0);
window.__ready = true;
if (!render)
  await preview(seek, beat, duration, 'drop', 'drop').catch((error) => {
    document.body.append(error.message);
    throw error;
  });
