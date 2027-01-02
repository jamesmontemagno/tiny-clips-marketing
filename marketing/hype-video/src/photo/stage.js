import { preview } from '../film-preview.js';
import { makeStage } from '../release-30/light.js';
import { glow, group, out, path, pulse, span } from '../release-30/draw.js';

export function pop(b, start, length = 1) {
  const t = span(b, start, start + length);
  return out(t, 0, 0.84) + 0.12 * Math.sin(t * Math.PI) * pulse(t, 0.52, 0.19);
}

export function glint(c, x, y, size, b, start) {
  const t = span(b, start, start + 1.25);
  if (t === 0 || t === 1) return;
  group(c, x, y, size * Math.sin(Math.PI * t), t * 1.66, 1, () => {
    glow(c, 0, 0, 0.72, 0.72, '#fffacbae');
    path(c, 'M0 -1 Q.04 -.04 1 0 Q.04 .04 0 1 Q-.04 .04 -1 0 Q-.04 -.04 0 -1Z', '#fffdf4');
  });
}

export async function compose(cut, files, shots, reviewBeats) {
  const { bars, bpm } = window.HYPE_CREATIVE;
  const duration = bars * 4 * 60 / bpm;
  const render = new URLSearchParams(location.search).has('render');
  if (render) document.body.classList.add('render');
  const canvas = document.querySelector('canvas');
  canvas.width = render ? innerWidth : 1920;
  canvas.height = canvas.width * 9 / 16;
  for (const font of ['800 120px DM', '120px Script']) {
    if (!(await document.fonts.load(font)).length) throw new Error(`Missing font: ${font}`);
  }
  const media = {};
  await Promise.all(['icon', ...files].map(async (name) => {
    const img = new Image();
    img.src = name === 'icon' ? '../assets/release-31/icon.png' : `../assets/photo/${name}.webp`;
    await img.decode();
    media[name] = await createImageBitmap(img);
  }));
  const stage = makeStage(canvas);
  function seek(seconds) {
    const t = Math.max(0, Math.min(duration, seconds));
    const beat = t * bpm / 60;
    const [, paint] = shots.findLast(([start]) => beat >= start);
    stage.begin(t);
    paint(stage, media, beat);
  }
  window.__seek = seek;
  window.__duration = duration;
  window.__reviewTimes = reviewBeats.map((beat) => beat * 60 / bpm);
  window.__problems = [];
  seek(0);
  window.__ready = true;
  if (!render) await preview(seek, 60 / bpm, duration, cut, cut).catch((error) => {
    document.body.append(error.message);
    throw error;
  });
}
