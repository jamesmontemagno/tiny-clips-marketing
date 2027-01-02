import { preview } from '../film-preview.js';
import { makeStage } from '../release-30/light.js';
import { brackets, platform } from '../release-30/app.js';
import { disc, ease, glow, gradient, group, lifted, mix, out, pulse, rect, symbol, text, white } from '../release-30/draw.js';
import { makeVinyl } from './vinyl.js';
import { navy, singer, yellow } from './toys.js';
import { candy, intro, lead, solo, sparkle, sprinkle, wash } from './venue.js';
import { loop, screenshot, settings, studio } from './features.js';

const { cast, cues, bpm, bars } = window.HYPE_CREATIVE;
const beat = 60 / bpm,
  duration = bars * 4 * beat;
const render = new URLSearchParams(location.search).has('render');
const canvas = document.querySelector('canvas');
if (render) document.body.classList.add('render');
canvas.width = render ? innerWidth : 1920;
canvas.height = (canvas.width * 9) / 16;
for (const font of new Set(cast.map((p) => p.font))) {
  if (!(await document.fonts.load(`800 92px ${font}`)).length) throw new Error(`Missing lettering: ${font}`);
}
const icon = new Image();
icon.src = '../assets/release-30/icon.png';
await icon.decode();
const g = makeStage(canvas),
  media = { icon: await createImageBitmap(icon), vinyl: makeVinyl(canvas.width) };
const bitmap = new OffscreenCanvas(canvas.width, canvas.height),
  c = bitmap.getContext('2d');
c.scale(canvas.width / 1920, canvas.height / 1080);
wash(c, cast[2].stage);
lead(c, media, 2, cues.shutter, 528);
media.still = bitmap.transferToImageBitmap();

function chorus(g, m, b, t) {
  const entrance = out(b, cues.chorus, cues.chorus + 1.59),
    end = ease(b, cues.end - 0.84, cues.end + 0.72);
  const label = 1 - ease(b, cues.end - 0.92, cues.end - 0.13),
    hold = out(b, cues.end, cues.end + 1.55);
  g.begin(t, 1);
  g.draw((c) => {
    wash(c, '#ffe052', -1);
    sprinkle(c, 961, 557, 958, 518, b);
  });
  const dx = mix(555, 287, end),
    dy = mix(296, 264, end);
  g.draw(
    (c) => {
      const w = dx * 3 + 102,
        h = dy * 3 + 90;
      const cx = 960,
        cy = 523,
        x = cx - w / 2,
        y = cy - h / 2;
      lifted(c, x, y + 23, w, h, 94, navy, 50);
      rect(c, x, y, w, h + 17, 90, gradient(c, x, 540, x + w, 540, '#614ee8', '#2548a4', '#211873'));
      rect(c, x, y, w, h, 89, gradient(c, x, 0, x + w, 1055, '#8c71fe', '#4062eb', '#4832aa'), '#b1dcff', 4);
      brackets(c, cx, cy, w - 69, h - 62, 84, 12);
      const toys = [];
      cast.forEach(({ stage, name }, i) => {
        const x = 960 + ((i % 3) - 1) * dx,
          y = 526 + (Math.floor(i / 3) - 1) * dy;
        const light = out(b, cues.chorus + i * 0.056, cues.chorus + i * 0.056 + 1);
        const tw = dx - 23,
          th = dy - 22,
          tx = x - (1 - end) * 136;
        rect(c, x - tw / 2, y - th / 2, tw, th + 9, 51, '#201575');
        rect(c, x - tw / 2, y - th / 2, tw, th, 51, stage, '#ffffff95', 3.8);
        rect(
          c,
          x - tw / 2,
          y - th / 2,
          tw,
          th,
          51,
          gradient(c, 0, y - th / 2, 0, y + th / 2, '#7c479c6b', '#fff4b64a', '#ffffff39', '#513cab5b')
        );
        glow(c, tx, y + th * 0.377, 117, 24, '#36164499');
        const size = (0.292 - 0.012 * end) * (0.72 + 0.28 * light) * (1 + 0.053 * pulse(light, 0.8, 0.12));
        toys.push([i, tx, y + (i === 8 || i === 1 ? 4 : -8), size]);
        const names = name.split(' ');
        group(c, x + 117, y, 1, 0, light * label, () => {
          names.forEach((word, n) =>
            text(c, word, 0, 57 * (n - (names.length - 1) / 2), word === 'Portuguese' ? 41 : 48, navy, 735, 'center', -0.011)
          );
        });
        sparkle(c, tx - 93, y - 87, 21 * pulse((b + i * 0.12) % 2, 0.94, 0.42));
      });
      m.vinyl(c, (part) => {
        for (const [i, x, y, s] of toys) singer(part, i, b, x, y, s);
      });
    },
    {
      scale: mix(2.63, 1, entrance) - 0.046 * end,
      x: 960 + 411 * end + 344 * (1 - entrance),
      y: 540 - 83 * (1 - entrance),
      ry: -0.27 * (1 - entrance) + 0.09 * end,
      rz: -0.042 * end,
    }
  );
  if (hold) {
    g.logo(
      463,
      211,
      210 * hold,
      0.13,
      1.45 * (1 - hold) - 0.28 + 0.08 * Math.sin(t * 2),
      -0.13,
      1.7 * Math.sin((b - 84) * 0.71)
    );
    g.draw(
      (c) => {
        candy(c, 'Tiny Clips', 462, 446, 159, 766);
        text(c, 'Now in 9 languages', 461, 611, 74, navy, 686, 'center', -0.013);
        platform(c, true, 325, 723, 47, navy);
        disc(c, 457, 725, 4, navy);
        platform(c, false, 611, 723, 47, navy);
        lifted(c, 185, 813, 551, 120, 61, navy, 29);
        text(c, 'tinyclips.app', 425, 867, 60, white, 628);
        symbol(c, 'arrow', 669, 873, 42, yellow, 2.55);
      },
      { a: hold, x: 960 - 252 * (1 - hold) }
    );
  }
  g.end(0.085 * (1 - entrance), 26 * pulse(b, cues.end, 0.32));
}

const shots = [
  [0, intro],
  ...cast.map(({ start }, i) => [start, (g, m, b, t) => solo(g, m, b, t, i)]),
  [cues.shutter, screenshot],
  [cues.record, studio],
  [cues.gif, loop],
  [cues.settings, settings],
  [cues.chorus, chorus],
].sort(([a], [b]) => a - b);
function seek(seconds) {
  const t = Math.max(0, Math.min(duration, seconds)),
    b = t / beat;
  shots.findLast(([at]) => b >= at)[1](g, media, b, t);
}
window.__duration = duration;
window.__seek = seek;
window.__reviewTimes = [
  0, 2.23, 4.64, 7.53, 11.38, 15.53, 20.58, 23.38, 26.79, 29.75, 34.72, 38.29, 41.09, 42.87, 44.67, 48.81, 51.72, 56.79,
  58.65, 60.82, 61.33, 64.73, 66.61, 69.62, 71.19, 73.61, 75.12, 76.02, 76.37, 78.51, 81.38, 81.89, 83.39, 86.47, 87.5, 89.98,
].map((b) => b * beat);
window.__problems = [];
seek(0);
window.__ready = true;
if (!render)
  await preview(seek, beat, duration, 'hello-show', 'hello-show').catch((error) => {
    document.body.append(error.message);
    throw error;
  });
