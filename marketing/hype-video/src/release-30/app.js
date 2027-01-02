import {
  backdrop,
  clip,
  disc,
  ease,
  glow,
  gradient,
  group,
  heading,
  ink,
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
} from './draw.js';

const macBlue = '#287cff';
const winBlue = '#62caf5';
const cool = '#d0d5e6';
const keyline = '#ffffff29';

export function cursor(c, x, y, h, mac = false, press = 0) {
  group(c, x, y, (h / 61) * (1 - press * 0.19), 0, 1, () => {
    const p = 'M1 0V50L14 37 25 60 34 56 23 34H42Z';
    const m = c.getTransform();
    const size = Math.hypot(m.a, m.b);
    c.shadowBlur = 8 * size;
    c.shadowOffsetY = 6 * size;
    c.shadowColor = '#08103277';
    path(c, p, mac ? '#10101a' : white);
    c.shadowColor = 'transparent';
    path(c, p, null, mac ? white : '#101632', 3.1);
  });
}

export function ripple(c, x, y, b, start, color = white, r = 108) {
  const p = span(b, start, start + 1.2);
  if (p > 0 && p < 1)
    group(c, x, y, 1, 0, (1 - p) ** 2, () => {
      disc(c, 0, 0, r * (1 - (1 - p) ** 2), null, color, 5);
    });
}

export function platform(c, mac, x, y, size, color) {
  const w = size * (mac ? 4.01 : 4.94);
  symbol(c, mac ? 'keyed' : 'windows', x - w / 2 + 0.28 * size, y, size * 0.76, color, 2.25);
  text(c, mac ? 'macOS' : 'Windows', x + 0.48 * size, y, size, color, 590, 'center', -0.013);
}

function menuBar(c) {
  rect(c, 0, 0, 960, 91, 0, '#bbc1ff42');
  rect(c, 206, 8, 91, 75, 18, '#ffffff35');
  symbol(c, 'camera', 251, 45, 52);
  path(c, 'M660 37Q678 22 696 37M666 43Q678 32 690 43M673 50Q678 45 683 50', null, white, 4);
  disc(c, 678, 56, 3, white);
  rect(c, 727, 34, 52, 24, 6, null, white, 2);
  rect(c, 731, 38, 39, 16, 3, white);
  line(c, 784, 43, 784, 49, white, 3);
  rect(c, 819, 31, 34, 12, 6, white);
  rect(c, 819, 49, 34, 12, 6, null, white, 2);
  disc(c, 825, 37, 4, '#284497');
  disc(c, 847, 55, 4, white);
}

export function macMenu(c, b, screenshot = false) {
  const pop = out(b, 9.2, 10.6),
    hover = ease(b, 12.05, 12.55);
  menuBar(c);
  group(c, 192, 101 + 19 * pop, 0.89 + 0.11 * pop, 0, pop, () => {
    lifted(c, 0, 0, 627, 550, 33, gradient(c, 0, 0, 580, 570, '#353963f4', '#1a223cf5', '#333b58f3'), 52);
    const labels = [
      'Screenshot\u2026',
      'Copy Text from Region\u2026',
      'Record Video\u2026',
      'Studio Recording\u2026',
      'Record GIF\u2026',
      'Clips Library\u2026',
    ];
    const icons = ['camera', 'ocr', 'video', 'layers', 'image', 'studio'];
    for (let i = 0; i < labels.length; ++i) {
      const y = 59 + 80 * i + (i === 5 ? 30 : 0);
      if (i === (screenshot ? 0 : 2))
        group(c, 0, 0, 1, 0, hover, () => {
          rect(c, 15, y - 40, 597, 80, 13, macBlue);
          glow(c, 430, y, 177, 56, '#63caff37');
        });
      symbol(c, icons[i], 61, y, 40, white, 1.6);
      text(c, labels[i], 109, y, 36, white, 480, 'left');
    }
    path(c, 'M453 59l9 -10 9 10M483 49h6l12 20h7m-10 -20h10', null, cool, 3.2);
    symbol(c, 'keyed', 536, 59, 29, cool, 2.2);
    text(c, '5', 569, 59, 30, cool, 500);
    line(c, 31, 434, 593, 434, '#ffffff39');
  });
  const go = ease(b, 10.45, 13.25);
  const x = mix(258, screenshot ? 578 : 616, go) + Math.sin(go * Math.PI) * 75,
    y = mix(50, screenshot ? 179 : 356, go);
  ripple(c, x, y, b, 14.7);
  cursor(c, x, y, 71, true, pulse(b, 9.2, 0.16) + pulse(b, 14.7, 0.16));
}

export function tray(c, b, images, studio = false) {
  const selected = studio ? 2 : 1;
  const pop = out(b, 9.65, 11.15),
    hover = ease(b, 12.5, 13.25);
  rect(c, 0, 966, 960, 114, 0, '#faffffe0');
  line(c, 0, 966, 960, 966, white, 2);
  symbol(c, 'windows', 119, 1024, 53, '#227ddd');
  path(c, 'M626 1029l14 -14 14 14', null, ink, 3);
  c.drawImage(images.icon, 697, 1001, 45, 45);
  path(c, 'M789 1014q18 -14 36 0m-29 7q11 -8 22 0m-16 6q5 -4 10 0', null, ink, 3.3);
  disc(c, 807, 1034, 2.5, ink);
  rect(c, 850, 1012, 42, 23, 4, null, ink, 2.8);
  rect(c, 854, 1016, 30, 15, 2, ink);
  line(c, 897, 1019, 897, 1028, ink, 2.5);
  group(c, 490, 960 - 35 * pop, 0.9 + 0.1 * pop, 0, pop, () => {
    c.translate(-388, -546);
    lifted(c, 0, 0, 776, 546, 21, gradient(c, 0, 0, 0, 546, '#fafcfff9', '#ecf1fafa'), 43, white);
    text(c, 'Tiny Clips', 41, 63, 35, ink, 630, 'left');
    text(c, 'Agent control off', 727, 63, 26, '#4b5777', 480, 'right');
    path(c, 'M488 61l6 5 -6 5m11 0h8M483 52h30v24h-30Z', null, '#4b5777', 1.8);
    const icons = ['camera', 'video', 'studio', 'gif'];
    const labels = ['Screenshot', 'Video', 'Studio', 'GIF'];
    for (let i = 0; i < 4; ++i) {
      const x = 120 + 178 * i;
      if (i === selected) group(c, 0, 0, 1, 0, hover, () => rect(c, x - 88, 125, 176, 168, 11, '#c3d9f5', '#859eda7a', 2));
      symbol(c, icons[i], x, 178, 56, i === selected && hover > 0.8 ? '#0558af' : ink, 1.4);
      text(c, labels[i], x, 250, 27, ink, 475);
    }
    for (let i = 0; i < 2; ++i) {
      const x = 39 + i * 356;
      lifted(c, x, 323, 340, 73, 10, '#fcfdff', 2, '#c7cfdf');
      text(c, i ? 'Recent' : 'Open folders', x + 170, 359, 30, ink, 455);
      symbol(c, i ? 'clock' : 'folder', x + 50, 359, 34, ink);
      symbol(c, 'down', x + 296, 359, 26, ink);
    }
    line(c, 0, 437, 776, 437, '#cdd5e5');
    const tools = ['image', 'dropper', 'ocr', 'download', 'book', 'bug', 'settings', 'power'];
    tools.forEach((icon, i) => symbol(c, icon, 100 + i * 88, 491, 37, ink, 1.55));
  });
  const go = ease(b, 10.8, 13.7);
  const x = mix(721, studio ? 631 : 449, go) - Math.sin(go * Math.PI) * 56,
    y = mix(1017, 580, go);
  ripple(c, x, y, b, 14.7, '#2d82df');
  cursor(c, x, y, 71, false, pulse(b, 9.65, 0.16) + pulse(b, 14.7, 0.16));
}

export function desktops(c, b, images) {
  const arrive = ease(b, 7.25, 8.86),
    leave = ease(b, 15.17, 16.85);
  for (const mac of [true, false]) {
    const sign = mac ? -1 : 1;
    group(c, (mac ? 0 : 960) + sign * leave * 960, sign * 1080 * (1 - arrive), 1, 0, 1, () => {
      clip(c, 0, 0, 960, 1080, 0, () => {
        backdrop(c, mac ? images.cobalt : images.prism, -300 + 50 * Math.sin(b * 0.33), 0, 1540, 1080);
        if (mac) {
          rect(c, 0, 0, 960, 1080, 0, gradient(c, 0, 0, 960, 1080, '#224df26b', '#13194050', '#16093090'));
          macMenu(c, b);
        } else {
          rect(c, 0, 0, 960, 1080, 0, gradient(c, 0, 0, 900, 1080, '#adc9ff38', '#d8caff34', '#5273d994'));
          tray(c, b, images);
        }
        const title = out(b, mac ? 8.3 : 8.52, 9.9);
        group(c, 0, sign * 140 * (1 - title), 1, 0, title, () =>
          platform(c, mac, 480, mac ? 864 : 199, 128, mac ? white : ink)
        );
      });
    });
  }
}

export function brackets(c, x, y, w, h, r, pen, color = white) {
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const cx = x + (i * w) / 2,
        cy = y + (j * h) / 2;
      path(c, `M${cx - i * r} ${cy}H${cx}v${-r * j}`, null, color, pen);
    }
}

export function recordControls(c, b, t) {
  const arrive = out(b, 15.85, 17.45),
    leave = ease(b, 22.8, 23.75);
  group(c, 0, 0, 1, 0, arrive * (1 - leave), () => {
    rect(c, 0, 505, 1920, 575, 0, gradient(c, 0, 505, 0, 993, '#0b123900', '#080d38c9', '#070929e3'));
    const inset = 44 + 174 * (1 - arrive);
    brackets(c, 960, 540, 1920 - inset * 2, 1080 - inset * 2, 99, 6);
    if (b < 19.74) {
      const hide = ease(b, 19.04, 19.74);
      group(c, 0, -82 * hide, 1, 0, 1 - hide, () =>
        heading(c, 'One screen recording.', 960, 719, 137, white, out(b, 16.1, 17.22))
      );
    }
    heading(c, 'Mark the moment.', 960, 719, 142, white, out(b, 19.56, 20.52));
    group(c, 960, 924 + 88 * (1 - arrive), 1, 0, 1, () => {
      lifted(c, -348, -61, 696, 122, 49, gradient(c, 0, -61, 0, 61, '#363553ef', '#1f253ffa'), 34);
      disc(c, -294, 0, 13, '#ff4b5a');
      text(c, `00:0${Math.floor(t)}`, -196, 0, 40, white, 550, 'center', 0, 'monospace');
      const on = b >= 20;
      const purple = '#ac4fff';
      symbol(c, 'mic', -90, 0, 37);
      for (const [i, color] of [purple, macBlue, '#f59b22', '#7d8295', '#ff4751'].entries()) {
        rect(c, -45 + 74 * i, -31, 62, 62, 17, color);
      }
      if (on) glow(c, -14, 0, 92, 93, '#ba61ff82');
      symbol(c, 'flag', on ? -25 : -14, 0, 32, white, 2.3, on);
      if (on) text(c, '1', 2, 0, 22, white, 700);
      for (const x of [49, 64]) rect(c, x, -13, 7, 26, 2, white);
      path(c, 'M145 4a13 13 0 1 1 -3 -13m3 -6v10h-10', null, white, 3.3);
      path(c, 'M193 -10h27M200 -15h13M197 -6h19l-1 21h-17Z', white, white, 2.7);
      rect(c, 269, -13, 26, 26, 4, white);
      const move = out(b, 18.1, 19.95);
      group(c, -10 + 262 * (1 - move), 11 + 99 * (1 - move), 1, 0, move * (1 - ease(b, 21, 22)), () => {
        ripple(c, -5, -8, b, 20, '#ebceff', 108);
        cursor(c, 0, 0, 65, true, pulse(b, 20, 0.17));
      });
    });
  });
}

export function key(c, x, y, label, press) {
  group(c, x, y, 1, 0, 1, () => {
    lifted(
      c,
      -58,
      -39,
      116,
      106,
      26,
      gradient(c, -58, 0, 58, 0, '#b2b7de', '#7f86ac', '#b0b7d5', '#dfe5fb'),
      18,
      '#8189c497'
    );
    group(c, 0, 13 * press, 1, 0, 1, () => {
      rect(c, -58, -55, 116, 105, 25, gradient(c, -20, -50, 50, 54, white, '#e4ebff'), '#afb5db', 1.6);
      rect(c, -50, -48, 100, 89, 19, null, white, 2.5);
      if (press) glow(c, 0, 0, 89 * press, 66 * press, '#ff973982');
      text(c, label, 0, -4, 47, ink, 600);
    });
  });
}

function ui(c, label, x, y, size = 21, color = white, align = 'left', weight = 480) {
  text(c, label, x, y, size, color, weight, align, -0.008);
}
function button(c, x, y, w, label, icon, open = false, bg = '#ffffff15', fg = white, h = 41) {
  rect(c, x, y - h / 2, w, h, 9, bg, keyline);
  if (icon) symbol(c, icon, x + 24, y, 23, fg);
  if (label) ui(c, label, x + w / 2 + (icon ? 13 : 0) - (open ? 10 : 0), y, 21, fg, 'center');
  if (open) symbol(c, 'down', x + w - 22, y, 17, fg);
}
export function traffic(c, x, y) {
  ['#ff6058', '#ffbe2e', '#37cc48'].forEach((color, i) => disc(c, x + i * 30, y, 9, color, '#11111120'));
}

const time = (sec) => `0:0${sec.toFixed(1)}`;
const shape = Array.from({ length: 370 }, (_, i) => {
  const envelope = Math.max(0.035, Math.sin(0.091 * i - 0.6) * 0.27 + Math.sin(0.185 * i) * 0.23 + 0.55);
  return envelope * (0.31 + 0.66 * Math.abs(Math.sin(i * 2.2)) ** 2);
});
function track(c, x, y, w, h, start, end, now, accent, mark) {
  const at = (t) => x + (t * w) / 8;
  rect(c, x, y - h / 2, w, h, 5, '#dfe7ff12');
  rect(c, at(start), y - h / 2, at(end) - at(start), h, 3, `${accent}38`);
  for (let i = 0; i < shape.length; i++) {
    const t = (8 * i) / shape.length,
      height = Math.max(1, shape[i] * h * 0.47);
    line(c, at(t), y - height, at(t), y + height, t >= start && t <= end ? accent : '#dbe4fd4f', w / 480);
  }
  for (const u of [at(start) - 21, at(end)]) {
    rect(c, u, y - h / 2, 22, h, 6, accent);
    rect(c, u + 9, y - h * 0.22, 4, h * 0.44, 2, white);
  }
  const center = at(4);
  path(c, `M${center - 8} ${y - h / 2 - 10}h16v12l-8 10-8-10Z`, mark);
  line(c, center, y - h / 2, center, y + h / 2, mark, 2.7);
  line(c, at(now), y - h / 2 - 5, at(now), y + h / 2 + 5, white, 3.6);
}

export function trimmer(c, video, b, recordTime) {
  const moment = '#db71ff';
  const playhead =
    b < 26
      ? mix(Math.min(recordTime, 6), 2, ease(b, 24.75, 25.94))
      : 2 + 4 * ease(b, 26.21, 27.9) - 2 * ease(b, 28.49, 29.55);
  const selected = b < 26 ? 8 : b < 28 ? 6 : 4;
  lifted(c, 0, 0, 1100, 910, 27, gradient(c, 0, 0, 970, 880, '#28283a', '#1d1c2c', '#242637'), 45, '#b3b5dd');
  traffic(c, 33, 29);
  ui(c, 'Trim Video \u2014 Alpine.mp4', 128, 29, 23, white, 'left', 610);
  rect(c, 16, 61, 1068, 60, 12, '#ffffff0b');
  button(c, 30, 91, 147, 'Frame', 'camera', true, b >= 31.5 ? macBlue : undefined);
  button(c, 192, 91, 177, 'Selection', 'cut', true);
  rect(c, 400, 82, 19, 19, 6, '#ffffff20', keyline);
  ui(c, 'Remove audio', 436, 91);
  button(c, 711, 91, 163, 'Reset Edits', 'undo');
  ui(c, 'Delete Original\u2026', 1066, 91, 20, cool, 'right');
  rect(c, 16, 132, 1068, 658, 15, '#ffffff0e');
  rect(c, 16, 132, 1068, 461.25, [15, 15, 0, 0], '#0d0e16');
  video.view(c, 140, 132, 820, 461.25, playhead);
  for (const [i, icon] of ['prev', 'play', 'next'].entries())
    button(c, 39 + i * 58, 627, 49, '', icon, false, undefined, white, 36);
  symbol(c, 'prev', 245, 628, 21);
  symbol(c, 'flag', 283, 628, 23, moment, 2, true);
  symbol(c, 'next', 318, 628, 21);
  ui(c, `${time(playhead)} / 0:08.0`, 360, 627, 22, cool);
  ui(c, 'Output speed', 927, 627, 21, cool, 'right');
  button(c, 945, 627, 112, '1x', null, true);
  button(c, 40, 755, 116, 'Set In (I)');
  ui(c, time(b < 26 ? 0 : 2), 181, 755);
  ui(c, `${selected} s selected`, 550, 755, 22, white, 'center', 610);
  ui(c, time(b < 28 ? 8 : 6), 900, 755, 21, white, 'right');
  button(c, 921, 755, 139, 'Set Out (O)');
  const float = ease(b, 25.2, 26.19) * (1 - ease(b, 29.45, 30.53));
  group(c, 550, 692, 1 + 0.12 * float, 0, 1, () => {
    if (float > 0) group(c, 0, 0, 1, 0, float, () => lifted(c, -529, -36, 1058, 72, 13, '#39394a', 26));
    track(c, -483, 0, 966, 47, 2 * out(b, 26, 26.65), 8 - 2 * out(b, 28, 28.65), playhead, '#ffa137', moment);
  });
  rect(c, 16, 804, 1068, 88, 15, '#ffffff0e');
  button(c, 52, 839, 248, 'Continue in Studio', 'wand', false, undefined, white, 44);
  ui(c, 'Saves an editable draft, not an MP4.', 176, 874, 16, cool, 'center');
  line(c, 350, 818, 350, 878, keyline, 1);
  ui(c, `MP4   \u00b7   ${selected} s   \u00b7   1x   \u00b7   Audio`, 382, 833, 22, white, 'left', 600);
  ui(c, 'Keeps the original', 382, 864, 17, cool);
  if (b >= 26) button(c, 776, 848, 104, 'Cancel');
  button(c, 896, 848, 164, b < 26 ? 'Done' : 'Save a Copy', null, false, macBlue, white, 48);
  if (b <= 30.52) return;
  const open = out(b, 31.5, 32.34),
    hover = out(b, 31.95, 32.48);
  group(c, 32, 115, 0.87 + 0.13 * open, 0, open, () => {
    lifted(c, 0, 0, 315, 155, 13, '#24243bf9', 19);
    group(c, 0, 0, 1, 0, hover, () => rect(c, 6, 6, 303, 44, 9, macBlue));
    line(c, 14, 56, 300, 56, keyline, 1);
    ['Annotate This Frame', 'Copy Frame', 'Save Frame as Image'].forEach((label, i) => {
      const y = i ? 35 + i * 44 : 28;
      symbol(c, ['pen', 'copy', 'download'][i], 31, y, 22);
      ui(c, label, 59, y);
    });
  });
  const a = out(b, 30.52, 31.45),
    next = ease(b, 31.55, 32.82);
  const x = 145 + 350 * (1 - a) + 161 * next,
    y = 92 + 104 * (1 - a) + 60 * next;
  group(c, x, y, 1, 0, a, () => {
    ripple(c, 0, 0, b, 33.25, white, 58);
    cursor(c, 0, 0, 44, true, pulse(b, 31.5, 0.15) + pulse(b, 33.25, 0.19));
  });
}

function slider(c, x, y, w, f) {
  line(c, x, y, x + w, y, '#c0c4d59c', 6);
  line(c, x, y, x + w * f, y, winBlue, 6);
  disc(c, x + w * f, y, 14, '#383f51', '#a4a8bb6b');
  disc(c, x + w * f, y, 8, winBlue);
}

export function framed(c, video, bg, t, night, padding) {
  backdrop(c, bg, 0, 0, 1920, 1080);
  const w = 1920 * (1 - 2 * padding);
  const h = (w * 9) / 16,
    r = 32 + 140 * padding;
  lifted(c, 1920 * padding, 1080 * padding, w, h, r, '#252e64', 67);
  video.view(c, 1920 * padding, 1080 * padding, w, h, t, night, r);
}

export function studio(c, images, video, b) {
  const change = out(b, 62.65, 64.3);
  lifted(c, 0, 0, 1460, 882, 17, gradient(c, 45, 16, 1231, 874, '#292c40', '#171b2a', '#22283c'), 49, '#adb6d697');
  c.drawImage(images.icon, 23, 12, 35, 35);
  ui(c, 'Studio', 78, 28, 20);
  line(c, 1266, 28, 1286, 28, cool, 1.7);
  rect(c, 1340, 18, 19, 19, 2, null, cool, 1.6);
  path(c, 'M1414 18l19 19m-19 0 19-19', null, cool, 1.6);
  line(c, 1, 57, 1459, 57, keyline, 1);
  ui(c, 'Alpine.mp4', 25, 95, 24, white, 'left', 650);
  ui(c, '1920 \u00d7 1080', 171, 96, 19, cool);
  button(c, 671, 96, 140, 'Project', null, true);
  symbol(c, 'undo', 842, 95, 25);
  group(c, 891, 95, 1, 0, 1, () => {
    c.scale(-1, 1);
    symbol(c, 'undo', 0, 0, 25, '#ffffff6e');
  });
  button(c, 926, 96, 144, 'Styles', 'layers', true, b > 63.6 ? '#647df98f' : undefined);
  button(c, 1084, 96, 163, 'Canvas', 'screen', true);
  button(c, 1268, 96, 171, 'Export', 'download', true, winBlue, ink);
  line(c, 1, 134, 1459, 134, keyline, 1);
  rect(c, 0, 135, 987, 554, 0, '#121422');
  const t = 4 + (b - 62) * 0.32;
  group(c, 35, 155, 0.475, 0, 1, () => framed(c, video, images.prism, t, 0, 0.032 + 0.069 * change));
  rect(c, 987, 135, 473, 554, 0, '#ffffff09');
  const controls = ['image', 'screen', 'zoom', 'pen', 'cut', 'captions', 'mic'];
  const names = ['Background', 'Screen', 'Zoom', 'Annotate', 'Cut', 'Captions', 'Audio'];
  line(c, 1324, 134, 1324, 689, keyline, 1);
  rect(c, 1329, 140, 125, 75, 10, '#ffffff15');
  rect(c, 1329, 163, 5, 30, 2, winBlue);
  controls.forEach((name, i) => {
    const y = 166 + i * 77;
    symbol(c, name, 1391, y, 28, i ? cool : winBlue);
    ui(c, names[i], 1391, y + 29, 16, i ? cool : white, 'center');
  });
  ui(c, 'Background', 1014, 175, 26, white, 'left', 610);
  ui(c, 'Style', 1014, 225, 19, cool);
  rect(c, 1014, 251, 282, 48, 8, '#ffffff12', keyline);
  ui(c, 'Image', 1029, 274);
  symbol(c, 'down', 1272, 275, 19);
  ui(c, 'Padding', 1014, 340, 19, cool);
  ui(c, `${Math.round(3 + 7 * change)}%`, 1296, 340, 18, white, 'right');
  slider(c, 1019, 380, 268, 0.08 + 0.17 * change);
  rect(c, 1014, 421, 50, 55, 8, '#ffffff19', keyline);
  symbol(c, 'plus', 1039, 449, 22);
  [images.prism, images.apricot, images.arctic, images.cobalt].forEach((img, i) => {
    const x = 1072 + 58 * i;
    backdrop(c, img, x, 421, 50, 55, 8);
    if (!i) rect(c, x - 2, 419, 54, 59, 9, null, winBlue, 4);
  });
  backdrop(c, images.prism, 1014, 498, 282, 159, 13);
  line(c, 0, 689, 1460, 689, keyline, 1);
  symbol(c, 'prev', 46, 732, 25);
  symbol(c, 'play', 94, 732, 24);
  symbol(c, 'next', 142, 732, 25);
  symbol(c, 'flag', 190, 732, 26, winBlue);
  ui(c, `${time(t - 2)} / 0:04.0`, 220, 732, 20, cool);
  button(c, 574, 733, 229, 'Add zoom effect', 'zoom');
  button(c, 816, 733, 97, 'Cut', 'cut');
  button(c, 926, 733, 116, 'Speed', 'clock');
  button(c, 1084, 733, 170, 'Start here', 'prev');
  button(c, 1267, 733, 168, 'End here', 'next');
  ui(c, 'Trim', 36, 819);
  track(c, 161, 820, 1243, 56, 2, 6, t, winBlue, winBlue);
  const p = ease(b, 63.15, 63.96);
  cursor(c, mix(1040 + 45 * change, 1030, p), mix(380, 108, p), 49, false, pulse(b, 64, 0.16));
}
