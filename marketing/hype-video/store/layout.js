import {
  backdrop,
  clip,
  ease,
  glow,
  gradient,
  group,
  headlineSpacing,
  lifted,
  mix,
  rect,
  span,
  text,
} from '../src/release-30/draw.js';
import { makeAlpine } from '../src/release-30/alpine.js';
import { makeStage } from '../src/release-30/light.js';
import { storeTempo } from '../scripts/score-30.mjs';

export const shots = {
  mac: ['editor', 'studio', 'picker', 'trim', 'loop', 'zoom', 'captions', 'precision'],
  windows: ['tray', 'picker', 'editor', 'record', 'trim', 'library', 'settings', 'studio', 'loop', 'zoom'],
};
export const captions = {
  tray: ['tray-capture-menu', 'Start a screenshot, video, Studio recording or GIF from the system tray.'],
  picker: ['region-picker', 'Choose a region, screen, window or scrolling capture.'],
  editor: ['screenshot-editor', 'Magnify a detail, draw an arrow and number each step.'],
  record: ['video-recording', 'Mark a moment as you record, then return to it in the editor.'],
  trim: ['video-trimmer', 'Set In and Out on the waveform. Keep a copy or continue in Studio.'],
  library: ['clips-library', 'Find a capture, add tags and copy or share it.'],
  settings: ['settings', 'Choose how screenshots are captured, saved and copied.'],
  studio: ['studio-backgrounds', 'Frame a recording with an image from the Studio background gallery.'],
  loop: ['gif-editor', 'Choose a GIF size limit and preview the fitted copy.'],
  zoom: ['studio-zoom', 'Zoom into the action and highlight a click in a Studio recording.'],
  captions: ['studio-captions', 'Edit subtitle text and show captions in your video.'],
  precision: ['precision-tools', 'Sample colors and copy screen measurements.'],
};
const headlines = {
  tray: 'Capture from the system tray.',
  record: 'Mark moments as you record.',
  trim: 'Trim on the waveform.',
  library: 'Find and share your clips.',
  settings: 'Make capture work your way.',
  loop: 'Make GIFs that fit.',
  editor: 'Mark up your screenshots.',
  studio: 'Frame your video in Studio.',
  picker: 'Capture a region, window or page.',
  zoom: 'Zoom in. Highlight clicks.',
  captions: 'Finish with captions.',
  precision: 'Measure pixels. Pick colors.',
};
const sunrise = ['#ffe49d', '#ffabbf'];
const night = ['#8af2ff', '#b9a3ff'];
const gallery = ['apricot-dunes', 'arctic-tide', 'prism-bloom'];
const wide = (key) => key !== 'trim' && key !== 'loop';

function surface(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

async function load(url) {
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch (error) {
    throw new Error(`Missing or invalid image: ${url}`, { cause: error });
  }
  return img;
}

// The window is an unretouched capture. Keep its aspect ratio, title bar, controls and timeline.
function pane(c, img, cx, cy, width, height, round, settled = null, fade = 0) {
  const scale = Math.min(width / img.width, height / img.height);
  const w = scale * img.width,
    h = scale * img.height;
  const x = cx - w / 2,
    y = cy - h / 2;
  lifted(c, x, y, w, h, round, '#202128', 37, '#dcdfff63');
  clip(c, x, y, w, h, round, () => {
    c.drawImage(img, x, y, w, h);
    if (settled && fade) {
      c.globalAlpha = fade;
      c.drawImage(settled, x, y, w, h);
    }
  });
}

function headline(c, copy, x, y, size, colors, available, align = 'center') {
  c.font = `640 ${size}px DM`;
  c.letterSpacing = `${headlineSpacing * size}px`;
  const w = c.measureText(copy).width;
  if (w > available) throw new Error(`Shorten the store headline: ${copy}`);
  const origin = align === 'center' ? x - w / 2 : x;
  const fill = gradient(c, origin, y, origin + w, y, ...colors);
  text(c, copy, x, y, size, fill, 640, align, headlineSpacing);
}

export async function prepare(platform, cache, lengths) {
  const mac = platform === 'mac';
  const base = new URL('../out/store/', import.meta.url);
  const assets = new URL('../assets/release-30/', import.meta.url);
  const font = new FontFace('DM', `url('${new URL('DMSans.ttf', assets)}')`, { weight: '100 1000' });
  document.fonts.add(await font.load());
  const images = {};
  const keys = [
    ...shots[platform].filter((k) => k !== 'precision'),
    ...gallery,
    ...(mac ? ['measure', 'color'] : ['captions']),
  ];
  await Promise.all(
    keys.map(async (key) => {
      images[key] = await load(new URL(`native/${platform}/${key}.png`, base));
    })
  );
  const silk = await load(new URL('cobalt-silk.jpg', assets));
  const dawn = await load(new URL('demo/Sunrise.png', base));
  const mark = mac ? null : await load(new URL('demo/Mark.png', base));
  const alpine = makeAlpine(2);
  const canvas = surface(1920, 1080),
    c = canvas.getContext('2d', { alpha: false });

  function wallpaper(ctx, w, h, age, orange, narrow) {
    backdrop(ctx, silk, -w * 0.04 + h * 0.02 * Math.sin(age), -h * 0.05, w * 1.13, h * 1.1);
    rect(ctx, 0, 0, w, h, 0, gradient(ctx, 0, h, 0, 0, '#080d3680', '#0809303a', '#070923b0'));
    glow(ctx, w * 0.95, h * 0.74, w * 0.53, h * 0.96, orange ? '#ef7394a0' : '#62aaff98');
    glow(ctx, w * 0.16, h * 0.26, w * 0.46, h * 0.71, orange ? '#994ff668' : '#4149ff8c');
    glow(ctx, w * 0.47, h, w * 0.55, h * 0.35, '#516ffba6');
    if (narrow) glow(ctx, w * 0.1, h * 0.5, w * 0.35, h * 0.67, '#060921db');
  }

  function shot(key, artwork = false) {
    const card = surface(2880, 1800),
      ctx = card.getContext('2d', { alpha: false });
    ctx.scale(2, 2);
    ctx.imageSmoothingQuality = 'high';
    const day = ['editor', 'loop', 'precision', 'record', 'picker'].includes(key);
    wallpaper(ctx, 1440, 900, shots[platform].indexOf(key), day, mac && !wide(key));
    const accent = day ? sunrise : night;
    if ((artwork && key !== 'tray') || (mac && wide(key))) {
      headline(ctx, headlines[key], 720, 85, 70, ['#fff', '#fff', ...accent], 1320);
    }
    if (key === 'tray') {
      alpine.view(ctx, 0, 0, 1440, 900, 3.3, 1, 0, false);
      rect(ctx, 0, 0, 1440, 900, 0, gradient(ctx, 0, 0, 1440, 0, '#090b3708', '#09193f28', '#07091fd2'));
      if (artwork) {
        rect(ctx, 0, 0, 1440, 220, 0, gradient(ctx, 0, 0, 0, 220, '#070923e8', '#07092300'));
        headline(ctx, headlines[key], 720, 85, 70, ['#fff', '#fff', ...accent], 1320);
      }
      pane(ctx, images.tray, 995, 430, 660, 431, 19);
    } else if (key === 'picker') {
      const top = mac || artwork ? 192 : 114;
      const w = mac || artwork ? 1160 : 1264;
      pane(ctx, dawn, 720, top + (w * 9) / 32, w, 740, 23);
      pane(ctx, images.picker, 720, top, mac ? 987 : 1080, 104, 14);
    } else if (key === 'record') {
      const w = artwork ? 1088 : 1152;
      const top = artwork ? 235 : 179;
      const h = (w * 9) / 16;
      pane(ctx, mark, 720, top + h / 2, w, h, 1);
      rect(ctx, (1440 - w) / 2 - 2, top - 2, w + 4, h + 4, 2, null, '#ff2d2d', 4);
      pane(ctx, images.record, 720, artwork ? 168 : 98, 904, 106, 14);
    } else if (key === 'precision') {
      pane(ctx, dawn, 675, 490, 1176, 663, 20);
      pane(ctx, images.measure, 1053, 490, 500, 600, 17);
      pane(ctx, images.color, 493, 695, 480, 314, 16);
    } else if (mac && !wide(key)) {
      const trim = key === 'trim';
      pane(ctx, images[key], 906, 450, 982, 734, 16);
      const titles = trim ? ['Trim on the', 'waveform.'] : ['Make GIFs', 'that fit.'];
      const detail = trim
        ? ['Jump to a marked moment.', 'Set In and Out with I and O.']
        : ['Choose a file size limit', 'and preview the fitted loop.'];
      headline(ctx, titles[0], 55, 345, 60, ['#fff', '#fff'], 340, 'left');
      headline(ctx, titles[1], 55, 408, 60, accent, 340, 'left');
      detail.forEach((s, i) => text(ctx, s, 57, 509 + i * 31, 23, '#e3eeff', 495, 'left'));
    } else if (mac || artwork) {
      pane(ctx, images[key], 720, 503, 1220, 684, 20);
    } else {
      pane(ctx, images[key], 720, 450, 1304, 808, 9);
    }
    return png(card);
  }

  function hero() {
    const card = surface(3840, 2160),
      g = makeStage(card);
    g.begin(2);
    g.draw((ctx) => {
      alpine.view(ctx, 0, 0, 1920, 1080, 3, 1, 0, false);
      glow(ctx, 960, 376, 343, 380, '#1c237a93');
      glow(ctx, 944, 537, 291, 164, '#0e185796');
    });
    g.logo(960, 346, 382, 0.11, -0.17, -0.034, -0.38);
    g.end();
    return png(card);
  }

  // Source timing is not identical on the two operating systems. Match events, not clock numbers.
  const cue = {
    editor: [
      [0, 0.04],
      [1, mac ? 0.17 : 0.122],
      [6, mac ? 0.9 : 0.55],
      [7.3, mac ? 0.976 : 0.66],
      [11, 1],
    ],
    trim: [
      [11, 0.035],
      [16, mac ? 0.4 : 0.224],
      [19, mac ? 0.64 : 0.32],
      [20, mac ? 0.648 : 0.33],
    ],
    loop: [
      [20, 0.09],
      [26, mac ? 0.94 : 0.82],
    ],
    studio: [
      [32, 0.02],
      [38, mac ? 0.572 : 0.5],
      [43, 0.97],
    ],
  };
  const scenes = [
    [0, 'editor'],
    [11, 'trim'],
    [20, 'loop'],
    [26, 'studio'],
    [32, 'zoom'],
    [43, 'captions'],
  ];
  async function frame(number) {
    const b = ((number / 30) * storeTempo.bpm) / 60;
    const scene = scenes.findLastIndex(([at]) => b >= at);
    const [start, key] = scenes[scene];
    const day = key === 'editor' || key === 'loop';
    const accent = day ? sunrise : night;
    const arrive = scene === 0 ? 1 : ease(b, start - 0.08, start + 0.69);
    const on = 1 - ease(b, (scenes[scene + 1]?.[0] ?? 49) - 0.38, scenes[scene + 1]?.[0] ?? 49);
    const time = span(b, start, scenes[scene + 1]?.[0] ?? 48);
    const titleOpacity = arrive * on;
    let img;
    if (key === 'studio') img = images[gallery[b >= 30 ? 2 : b >= 28 ? 1 : 0]];
    else if (key === 'captions') img = images.captions;
    else {
      const movie = key === 'zoom' ? 'studio' : key;
      const line = cue[movie];
      const right = line.findIndex(([at]) => at > b);
      const [a, x] = line[right - 1],
        [z, y] = line[right];
      const index = Math.round((lengths[movie] - 1) * mix(x, y, span(b, a, z)));
      img = await load(new URL(`${cache}/${movie}-${index}.png`, base));
    }
    c.imageSmoothingQuality = 'high';
    wallpaper(c, 1920, 1080, b * 0.066, day, !wide(key));
    if (wide(key)) {
      const movement = key === 'editor' ? 1 + 0.04 * ease(time, 0, 0.75) : 1 + 0.034 * ease(b, 26, 38);
      const lift = key === 'studio' ? (1 - arrive) * 20 : 0;
      // Hold the native, lossless result for the default 5-second poster and dissolve into captions.
      const settled = key === 'editor' ? images.editor : key === 'zoom' ? images.captions : null;
      const fade = key === 'editor' ? ease(b, 8, 8.65) : ease(b, 42.37, 43);
      pane(c, img, 960, 595 + lift, 1730, 831 * movement, mac ? 26 : 11, settled, fade);
      group(c, 0, (1 - arrive) * 19, 1, 0, titleOpacity, () => {
        headline(c, headlines[key], 960, 91, 76, ['#fff', '#fff', ...accent], 1740);
      });
    } else {
      const enter = key === 'trim' ? 26 * (1 - arrive) : 0;
      pane(c, img, 1208 + enter, 540, 1264, 896, mac ? 22 : 11);
      const title = key === 'trim' ? ['Trim your', 'recording.'] : ['Set a GIF', 'size limit.'];
      group(c, 0, (1 - arrive) * 21, 1, 0, titleOpacity, () => {
        headline(c, title[0], 106, 482, 94, ['#fff', '#fff'], 453, 'left');
        headline(c, title[1], 106, 579, 94, accent, 453, 'left');
      });
    }
    return png(canvas);
  }
  return { shot, hero, frame };
}

const png = (canvas) => canvas.toDataURL('image/png').split(',')[1];
