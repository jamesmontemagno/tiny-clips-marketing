import { strike } from './wave.js';
import { cursor } from '../release-30/app.js';
import { caption } from '../release-30/studio.js';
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
  path,
  pulse,
  rect,
  span,
  tau,
  text,
  white,
} from '../release-30/draw.js';

export const padY = 745;
export const crest = 1.52;
export const words = 'Hit the Drop pad.';
const icons = [
  'M-40 9h15l10-28 9 38L1 4l8 5h31',
  'M-42 5Q-27-33-8 0T24 6Q34-11 43-7',
  'M-39 0h11m10-11v22m12-33v44M6-16v32M18-8v16M28 0h11',
  'M-41 12l24-24v24L8-12v24L33-12v24',
  'M-34-17q20 17 0 34m25-29q15 12 0 24M17-9q10 9 0 18M37-4q5 4 0 8',
];
const metal = (c, y, h, ...colors) => gradient(c, 0, y, 0, y + h, ...colors);

function controls(c, d) {
  const power = strike(d);
  rect(c, 0, 0, 1920, 104, 0, metal(c, 0, 104, '#0b0f26ee', '#120920c9'));
  for (const y of [42, 54, 66]) path(c, `M48 ${y}q21-15 34 0t34 0`, null, '#ffc66d', 5);
  text(c, 'SWELL', 150, 50, 44, white, 820, 'left', 0.08);
  for (let i = 0; i < 16; ++i) {
    const x = 702 + 32 * i + 8 * Math.floor(i / 4);
    const lit = i === Math.floor((d / 6 - Math.floor(d / 6)) * 16);
    rect(c, x, 41, 19, 19, 5, lit ? '#ffbf55' : i % 4 ? '#c4c2ff63' : '#f9f5ffb4');
  }
  text(c, '144 BPM', 1860, 51, 36, '#dce1ff', 640, 'right', 0.08);

  group(c, 960, padY, 1, 0, 1, () => {
    glow(c, 0, 80, 1050, 286, '#0a081edf');
    lifted(c, -786, -129, 1572, 274, 47, metal(c, -125, 274, '#8993ae', '#080817', '#1b1d36', '#4a4960', '#121326'), 60);
    rect(c, -786, -143, 1572, 271, 44, metal(c, -143, 271, '#555578', '#1d203a', '#0c0e20', '#30354d'), '#d9d6ffb0', 2);
    for (const s of [-1, 1]) {
      for (const y of [-106, 92]) {
        disc(c, s * 743, y, 9, '#12162b', '#888a9e', 2);
        line(c, s * 743 - 4, y + 4, s * 743 + 4, y - 4, '#878ba9', 2.4);
      }
      const x = s * 695;
      rect(c, x - 35, -92, 70, 170, 13, '#080c1c', '#8590ba64');
      for (const side of [-1, 1]) {
        const height = 3 + 7 * power + (2 - power) * Math.sin(tau * d + side + s);
        for (let i = 0; i < 12; i++)
          rect(
            c,
            x + side * 13 - 10,
            58 - i * 12,
            21,
            8,
            2,
            height < i ? '#242940' : i < 8 ? '#6ee8ff' : i < 10 ? '#ffbd56' : '#fe537a'
          );
      }
    }
    for (const [i, label] of ['Kick', 'Bass', 'DROP', 'Lead', 'Echo'].entries()) {
      const hot = i === 2,
        x = (i - 2) * 250,
        press = hot ? 12 * pulse(d, 0, 0.17) : 0;
      const key = hot ? '#2e1731' : '#dee5ff';
      rect(c, x - 120, -107, 240, 207, 28, '#080914', '#6b7091');
      if (hot) group(c, x, 0, 1, 0, 0.45 + 0.55 * power, () => glow(c, 0, 0, 260, 237, '#ff822ed9'));
      rect(c, x - 112, -96, 224, 184, 21, hot ? '#b94a26' : '#292d45');
      group(c, x, -11 + press, 1, 0, 1, () => {
        rect(
          c,
          -112,
          -89,
          224,
          173,
          21,
          hot ? metal(c, -89, 173, '#fff299', '#ffc361', '#ff8c43') : metal(c, -89, 173, '#747ca3', '#494f75', '#363e5b'),
          hot ? '#fff4ab' : '#b3bee6',
          2
        );
        if (hot) group(c, 0, 0, 1, 0, power, () => rect(c, -112, -89, 224, 173, 21, '#fffad7bd'));
        group(c, 0, -28, 1, 0, 1, () => path(c, icons[i], null, key, hot ? 6.6 : 4.8));
        text(c, label, 0, 31, hot ? 46 : 42, key, hot ? 950 : 590, 'center', hot ? 0.025 : 0);
      });
    }
  });
}

export function rays(c, x, y, r, progress, color) {
  for (let i = 0; i < 8; i++) {
    group(c, x, y, 1, (i * tau) / 8, 1 - progress, () => {
      const a = r * (0.3 + 0.9 * (1 - (1 - progress) ** 2)),
        end = a + r * 0.56 * (1 - progress);
      line(c, a, 0, end, 0, ink, r * 0.162);
      line(c, a, 0, end, 0, color, r * 0.111);
    });
  }
}

export function pad(
  c,
  view,
  d,
  { zoom = 0, pointer = false, burst = false, burstTime = d, ui = 1, flight = 0, bank = 0 } = {}
) {
  group(c, 960, padY - 195 * zoom, 1 + 1.43 * zoom, 0, 1, () => {
    c.translate(-960, -padY);
    c.drawImage(view(d, flight, bank), 0, 0, 1920, 1080);
    group(c, 0, 0, 1, 0, ui, () => {
      controls(c, d);
      if (pointer) {
        const drift = 1 - ease(d, -2, -0.38) + ease(d, 1, 3.5);
        const x = 1053 + 264 * drift,
          y = 666 - 82 * drift;
        if (burst && burstTime >= 0 && burstTime < 1.18) rays(c, x, y, 83, span(burstTime, 0, 1.18), '#6dffff');
        cursor(c, x, y, burst ? 70 : 51, false, pulse(d, 0, 0.18));
      }
    });
  });
}

// Source, animation and cursor repeat after six beats. The edit, not the recording, supplies the zoom and rays.
export function finished(c, media, d, subtitled = true) {
  backdrop(c, media.cobalt, 0, 0, 1920, 1080);
  lifted(c, 96, 54, 1728, 972, 39, ink, 68);
  const zoom = ease(d, -1.98, -0.6) * (1 - ease(d, 0.72, 1.55));
  clip(c, 96, 54, 1728, 972, 38, () =>
    group(c, 96, 54, 0.9, 0, 1, () => {
      pad(c, media.view, d, { zoom, pointer: true, burst: true });
    })
  );
  if (subtitled) caption(c, words);
}
