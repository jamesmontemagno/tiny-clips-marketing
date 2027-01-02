import { preview } from '../film-preview.js';
import { makeStage } from '../release-30/light.js';
import { brackets, cursor, platform, ripple, traffic } from '../release-30/app.js';
import { lensEdge } from '../release-30/capture.js';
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
  rect,
  span,
  symbol,
  text,
  white,
} from '../release-30/draw.js';
import { gold, greeting, mist, navy, orange, plane, pose, scene, wake } from './flight.js';
import { returnFlight, takeoff } from './orbit.js';
import { makeWorld } from './world.js';

const { cues: c, bpm, bars } = window.HYPE_CREATIVE;
const duration = (bars * 240) / bpm,
  beat = 60 / bpm;
const steel = '#28263c',
  mac = '#2171f2',
  ice = '#8addff';

function click(ctx, b, at, x, y, dark = false) {
  ripple(ctx, x, y, b, at, dark ? mac : ice, 93);
  cursor(ctx, x, y, 81, dark, pulse(b, at, 0.16));
}

function menu(ctx, b) {
  const arrive = out(b, c.menu - 0.51, c.menu),
    open = out(b, c.menu, c.menu + 0.62),
    leave = ease(b, 26.64, 26.96);
  group(ctx, 1278, 58 - 371 * (1 - arrive + leave), 1, 0, arrive * (1 - leave), () => {
    rect(ctx, 0, 0, 568, 75, 18, '#1e2542f4');
    symbol(ctx, 'camera', 64, 37, 46);
    platform(ctx, true, 440, 37, 35, white);
    if (open)
      group(ctx, 0, 75 + 12 * open, 1, 0, open, () => {
        lifted(ctx, 0, 0, 568, 194, 22, steel, 43);
        rect(ctx, 10, 11, 548, 88, 13, mac);
        symbol(ctx, 'camera', 61, 56, 39);
        text(ctx, 'Captura de tela…', 104, 50, 43, white, 570, 'left');
        symbol(ctx, 'ocr', 61, 140, 38);
        text(ctx, 'Copiar texto de uma área…', 104, 137, 31, white, 530, 'left');
      });
    const go = ease(b, c.menu, 26.13);
    click(ctx, b, go ? 26.36 : c.menu, 73 + 428 * go, 41 + 118 * go, true);
  });
}
function tray(ctx, m, b) {
  const pop = out(b, c.tray - 0.29, c.tray + 0.43) * (1 - out(b, c.studio + 0.18, c.studio + 0.91));
  group(ctx, 1168, 705 + 300 * (1 - pop), 1, 0, pop, () => {
    lifted(ctx, 0, 0, 679, 240, 17, white, 52);
    text(ctx, 'Tiny Clips', 40, 50, 34, navy, 650, 'left');
    platform(ctx, false, 546, 50, 33, navy);
    rect(ctx, 342, 89, 153, 133, 12, '#c7e6ff');
    ['Screenshot', 'Video', 'Studio', 'GIF'].forEach((label, i) => {
      const x = 97 + 161 * i;
      symbol(ctx, ['camera', 'video', 'studio', 'gif'][i], x, 132, 48, i === 2 ? mac : navy);
      text(ctx, label, x, 187, i ? 33 : 27, navy, 595);
    });
    rect(ctx, 0, 253, 679, 73, 13, '#eaebf7');
    symbol(ctx, 'windows', 59, 288, 36, '#2087bd');
    ctx.drawImage(m.icon, 522, 262, 54, 54);
    const pick = ease(b, c.tray, c.studio - 0.2);
    click(ctx, b, c.studio, 551 - 77 * pick, 295 - 140 * pick);
  });
}
function visit(g, m, b, t, i) {
  const d = b - c.stops[i].at;
  g.begin(t);
  g.draw((ctx) => {
    scene(ctx, m, i, d);
    greeting(ctx, i, d);
    if (i === 2 && d >= 2.18) menu(ctx, b);
    if (i === 5) {
      tray(ctx, m, b);
      group(ctx, 1656, 881, 1, 0, out(b, c.studio + 0.43, c.studio + 1.03), () => {
        lifted(ctx, -152, -54, 304, 104, 52, steel, 37);
        disc(ctx, -92, -2, 21, '#ff365a');
        text(ctx, 'REC', 27, -6, 58, white, 692, 'center', 0.06);
      });
    }
    mist(ctx, d, i);
    if (i % 3 !== 2) mist(ctx, d - 5, i + 1);
  });
  g.end(0.086 * (pulse(d, 0, 0.25) + (i % 3 !== 2 ? pulse(d, 5, 0.25) : 0)), 0, 0, i === 2 ? 0.2 * pulse(d, 5, 0.176) : 0);
}

function paper(ctx, t, night = false) {
  rect(
    ctx,
    0,
    0,
    1920,
    1080,
    0,
    gradient(ctx, 306, 0, 1304, 1038, ...(night ? ['#242572', '#090f2f', '#311548'] : ['#fff9e9', '#fce4c4', '#f8aa74']))
  );
  glow(ctx, 1568, 726, 1138, 639, night ? '#9140fa50' : '#fffff8ad');
  ctx.setLineDash([22, 18]);
  ctx.lineDashOffset = -t * 43;
  path(ctx, 'M-60 746Q377 1161 885 754T1994 35M1497 1107Q1882 1075 2024 708', null, night ? '#f0d8ff45' : '#99421f57', 3);
  ctx.setLineDash([]);
}
function copy(ctx, x, action, result, icon, p, night = false) {
  group(ctx, x, 0, 1, 0, p, () => {
    const fg = night ? white : navy;
    symbol(ctx, icon, 0, 346, 109, night ? gold : mac, 1.58);
    text(ctx, action, 0, 493, 91, fg, 600, 'center', -0.012);
    text(ctx, result, 0, 603, night ? 116 : 84, night ? gold : mac, 840, 'center', -0.008);
    line(ctx, -92, 746, 92, 746, night ? '#ffffff51' : '#0a164544', 3);
    disc(ctx, 0, 746, 8, night ? gold : orange);
  });
}
function frame(ctx, x, y, width, r, paint) {
  const h = (width * 9) / 16;
  clip(ctx, x - width / 2, y - h / 2, width, h, r, () => group(ctx, x - width / 2, y - h / 2, width / 1920, 0, 1, paint));
}
function editor(ctx, m, x, y, w, macOS, title, enter, jp = false) {
  const top = y - (w * 9) / 32,
    left = x - w / 2;
  group(ctx, left, top, 1, 0, enter, () => {
    lifted(ctx, -17, -85, w + 34, (w * 9) / 16 + 204, 31, macOS ? '#fafaff' : steel, 57);
    if (macOS) traffic(ctx, 30, -44);
    else {
      ctx.drawImage(m.icon, 10, -67, 48, 48);
      group(ctx, w - 77, -44, 1, 0, 1, () => path(ctx, 'M-71 0h19M-16-10h19v19h-19zM38-10l19 19m0-19L38 9', null, white, 2));
    }
    text(
      ctx,
      title,
      macOS ? w / 2 : 80,
      -45,
      38,
      macOS ? navy : white,
      jp ? 800 : 583,
      macOS ? 'center' : 'left',
      0,
      jp ? 'JP,DM' : 'DM'
    );
  });
}
function stroke(ctx, q) {
  const x = 1208 - 109 * q - 277 * q * q,
    y = 943 - 430 * q + 87 * q * q;
  if (q) {
    const arrow = new Path2D();
    arrow.moveTo(1208, 943);
    arrow.quadraticCurveTo(1208 - 54.5 * q, 943 - 215 * q, x, y);
    for (const a of [-0.31, 1.18]) {
      arrow.moveTo(x, y);
      arrow.lineTo(x + 113 * Math.cos(a) * q, y + 113 * Math.sin(a) * q);
    }
    path(ctx, arrow, null, '#262357', 58);
    path(ctx, arrow, null, gradient(ctx, 1208, 941, x, y, '#ff632c', '#fff373'), 41);
  }
  return [x, y];
}
function freeze(g, m, b, t) {
  const land = ease(b, c.freeze, 28.6),
    fly = ease(b, 34.9, 36.2);
  const mx = 527,
    my = 583,
    s = mix(1, 0.626, land),
    x = mix(960, 1231, land),
    y = mix(540, 518, land);
  const mag = out(b, c.lens, c.lens + 1.04),
    mark = ease(b, c.arrow - 1.24, c.arrow),
    targets = b > 31.24;
  const z = 1 + 4.52 * fly,
    px = x + s * (mx - 960),
    py = y + s * (my - 540);
  g.begin(t, 1);
  g.draw((ctx) => {
    paper(ctx, t);
    copy(ctx, 326, 'Mark up', 'screenshots.', 'camera', land * (1 - fly));
  });
  g.draw(
    (ctx) => {
      editor(ctx, m, x, y, 1920 * s, true, 'Editar captura de tela', land);
      let pen;
      frame(ctx, x, y, 1920 * s, 19 * land, () => {
        ctx.drawImage(m.still, 0, 0, 1920, 1080);
        if (land < 0.96) brackets(ctx, 960, 540, 1806, 965, 97, 9);
        if (mag > 0.09) {
          const r = 258 * mag;
          lifted(ctx, mx - r, my - r, r * 2, r * 2, r, navy, 42);
          clip(ctx, mx - r, my - r, r * 2, r * 2, r, () =>
            group(ctx, mx, my, 1 + mag * 0.8, 0, 1, () => ctx.drawImage(m.still, -mx, -my, 1920, 1080))
          );
          lensEdge(ctx, mx, my, r);
        }
        pen = stroke(ctx, mark);
      });
      group(ctx, x, y + 540 * s + 59, 1, 0, land, () => {
        rect(ctx, targets ? 21 : -316, -39, 291, 78, 22, mac);
        symbol(ctx, 'zoom', -263, 0, 42, targets ? navy : white);
        text(ctx, 'Ampliar', -133, -4, 42, targets ? navy : white, 610);
        symbol(ctx, 'arrow', 82, 0, 43, targets ? white : navy);
        text(ctx, 'Seta', 191, -4, 42, targets ? white : navy, 610);
      });
      const p = ease(b, 28.79, c.lens),
        q = ease(b, 30.4, 31.24),
        end = ease(b, 31.25, 31.76);
      const cx = mix(mix(mix(x - 50, px, p), x + 274, q), x + s * (pen[0] - 960), end);
      const cy = mix(mix(y + 540 * s + 76, py, p * (1 - q)), y + s * (pen[1] - 540), end);
      group(ctx, 0, 0, 1, 0, land * (1 - out(b, c.arrow + 0.13, 33.96)), () =>
        click(ctx, b, targets ? c.arrow : c.lens, cx, cy, true)
      );
    },
    {
      scale: z,
      x: mix(px, 790, fly) - (px - 960) * z,
      y: mix(py, 720, fly) - (py - 540) * z,
      rz: -0.024 * land * (1 - fly),
      ry: 0.046 * land * (1 - fly),
    }
  );
  if (fly) g.draw((ctx) => mist(ctx, b - 36, 3));
  g.end(0.054 * pulse(b, 27.82, 0.33) + 0.13 * pulse(b, 35.62, 0.32), 0, 0, 0.24 * pulse(b, c.freeze, 0.15));
}

function studio(g, m, b, t) {
  const land = ease(b, c.replay, 52.45),
    apply = ease(b, c.zoom, c.zoom + 1.23),
    wide = ease(b, 57.3, 59.11);
  // Scrub back to the approach, then repeat the original bridge take with a content zoom.
  const d = mix(5, 2.62, land) + 2.38 * span(b, 55.04, 59.29);
  const y = mix(540, 588, land * (1 - wide)),
    w = mix(1920, 1129, land * (1 - wide));
  g.begin(t);
  g.draw((ctx) => {
    paper(ctx, t, true);
    group(ctx, 0, 0, 1, 0, land * (1 - wide), () =>
      text(ctx, 'Zoom into your recording.', 960, 92, 93, white, 714, 'center', -0.018)
    );
    editor(ctx, m, 960, y, w, false, 'Studio', land * (1 - wide));
    const zoom = apply * (1 - ease(b, 57.3, 58.97));
    frame(ctx, 960, y, w, 18 * land, () =>
      group(ctx, 960, 540, 1 + zoom, 0, 1, () => {
        ctx.translate(-960 + 79 * zoom, -540 - 135 * zoom);
        scene(ctx, m, 5, d);
      })
    );
    group(ctx, 960, y + (w * 9) / 32 + 53, 1, 0, land * (1 - wide), () => {
      rect(ctx, -544, -39, 382, 81, 15, ice);
      text(ctx, 'Aggiungi zoom', -352, -2, 40, navy, 590);
      rect(ctx, -105, -41, 637, 82, 13, '#111221');
      const x = mix(-90, 517, d / 5);
      if (apply) rect(ctx, 199, -34, 286 * apply, 68, 9, '#8868de');
      line(ctx, x, -44, x, 45, white, 3.6);
      disc(ctx, x, -43, 9, white);
      if (b < 55.12) click(ctx, b, c.zoom, -182, 14);
    });
    mist(ctx, b - 60, 6);
  });
  g.end(
    0.06 * pulse(b, 51.71, 0.29) + 0.03 * pulse(b, 54.65, 0.28) + 0.042 * pulse(b, 58.2, 0.35) + 0.075 * pulse(b, 60, 0.26)
  );
}

function gif(g, m, b, t) {
  const land = ease(b, c.gif, 76.55),
    up = ease(b, c.climb, c.orbit + 0.09);
  const w = mix(1920, 1245, land),
    x = mix(960, 702, land),
    y = mix(540, 519, land);
  const phase = Math.max(0, b - c.loop) % 3;
  g.begin(t);
  g.draw(
    (ctx) => {
      paper(ctx, t, true);
      copy(ctx, 1612, 'Loop it', 'as a GIF.', 'loop', land, true);
      editor(ctx, m, x, y, w, false, 'GIFを編集', land, true);
      frame(ctx, x, y, w, 18 * land, () => scene(ctx, m, 8, 2 + (up > 0 ? 0 : phase), b < c.climb));
      group(ctx, x, y + (w * 9) / 32 + 57, 1, 0, land, () => {
        rect(ctx, -591, -38, 540, 76, 13, ice);
        symbol(ctx, 'loop', -534, 0, 44, navy);
        text(ctx, 'ループのつなぎ目を確認', -292, -4, 35, navy, 800, 'center', 0, 'JP');
        line(ctx, 3, 0, 576, 0, '#7b7e9f', 10);
        disc(ctx, 3 + 191 * phase, 0, 15, ice);
        if (b < c.loop + 0.59) click(ctx, b, c.loop, -83, 14);
      });
    },
    { y: 540 + 1117 * up, x: 960 - 618 * up, rz: -0.024 * land - 0.26 * up, ry: -0.47 * up }
  );
  if (b >= c.climb)
    g.draw((ctx) => {
      mist(ctx, b - c.orbit, 9);
      const [px, py, s, a, bank] = pose(8, 2),
        k = w / 1920;
      const x0 = mix(x + 3 + k * (px - 960), 960, up),
        y0 = mix(y + 9 + k * (py - 540), 540, up);
      group(ctx, 0, 0, 1, 0, 1 - up, () => wake(ctx, x0, y0, k * s, a, 4.19 + up));
      plane(ctx, x0, y0, mix(k * s, 0.817, up), a - 0.024 * (1 - up), bank);
    });
  g.end(0.039 * pulse(b, c.gif + 0.73, 0.28), 0, 47 * pulse(b, 83.49, 0.29));
}

const render = new URLSearchParams(location.search).has('render');
const canvas = document.querySelector('canvas');
if (render) document.body.classList.add('render');
canvas.width = render ? innerWidth : 1920;
canvas.height = (canvas.width * 9) / 16;
for (const font of new Set(c.stops.map((s) => s.font))) {
  if (!(await document.fonts.load(`800 160px ${font}`)).length) throw new Error(`Missing lettering: ${font}`);
}
const icon = new Image();
icon.src = '../assets/release-30/icon.png';
await icon.decode();
const g = makeStage(canvas),
  media = { icon: await createImageBitmap(icon), world: await makeWorld(canvas.width) };
const frozen = new OffscreenCanvas(canvas.width, canvas.height),
  brush = frozen.getContext('2d');
brush.scale(canvas.width / 1920, canvas.height / 1080);
scene(brush, media, 2, 5);
media.still = frozen.transferToImageBitmap();
const shots = [
  [0, takeoff],
  ...c.stops.map(({ at }, i) => [at, (g, m, b, t) => visit(g, m, b, t, i)]),
  [c.freeze, freeze],
  [c.replay, studio],
  [c.gif, gif],
  [c.orbit, returnFlight],
].sort(([a], [b]) => a - b);
function seek(seconds) {
  const t = Math.max(0, Math.min(duration, seconds)),
    b = (t * bpm) / 60;
  shots.findLast(([start]) => b >= start)[1](g, media, b, t);
}
window.__duration = duration;
window.__seek = seek;
window.__reviewTimes = [
  0, 2.66, 4.46, 7.14, 8.86, 10.68, 14.6, 19.05, 24.06, 26.24, 27.23, 29.52, 30.86, 34.43, 35.44, 38.84, 43.63, 47.87, 49.23,
  50.48, 52.98, 55.53, 57.29, 58.97, 62.45, 67.17, 71.94, 73.58, 77.19, 78.42, 83.68, 86.41, 89.7, 94.43, 101.4, 107.65,
].map((b) => b * beat);
window.__problems = [];
seek(0);
window.__ready = true;
if (!render)
  await preview(seek, beat, duration, 'nine-clicks', 'nine-clicks').catch((error) => {
    document.body.append(error.message);
    throw error;
  });
