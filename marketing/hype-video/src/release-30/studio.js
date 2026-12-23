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
  random,
  rect,
  span,
  symbol,
  tau,
  text,
  white,
} from './draw.js';
import { cursor, framed, ripple, studio } from './app.js';
import { switchX, switchY } from './alpine.js';

export function foil(c, x, y, w, t) {
  const p = Math.sin(t * 1.42) * 0.34;
  return gradient(
    c,
    x + w * (p - 0.7),
    y - 0.34 * w,
    x + w * (p + 0.61),
    y + 0.32 * w,
    '#938bff',
    '#9ed8ff',
    '#ecfffe',
    '#d9fdff',
    '#839dff',
    '#c091ff',
    '#ffdebe',
    '#f9afff',
    '#bfb8ff'
  );
}

export function continueTitle(g, media, b, t) {
  const come = out(b, 56, 57.27),
    zoom = ease(b, 60, 61.43);
  g.begin(t, 0, 0.96);
  g.draw(
    (c) => {
      glow(c, 933, 563, 859, 385, '#4445ef68');
      heading(c, 'Continue in', 960, 237, 105, white, out(b, 55.8, 57.02));
      heading(c, 'Studio', 960, 525, 419, foil(c, 960, 512, 1172, t), out(b, 55.93, 57.46));
      const p = out(b, 56.8, 57.95);
      group(c, 0, 77 * (1 - p), 1, 0, p, () => text(c, 'No export needed.', 960, 836, 66, white, 490));
    },
    { scale: 0.94 + 0.065 * come + 5 * zoom, ry: 0.12 * (1 - come), a: 1 - 0.8 * zoom }
  );
  g.end(0.1 * zoom, 0, 35 * (1 - come));
}

const focus = { beat: 70.55, x: 1318, y: 384, scale: 3.71 };
const takeTime = (media, b) => 4.7 + (b - 64.2) * media.beat;

function plates(c, media, b, up, fly) {
  const { video, images } = media;
  const styles = [images.prism, images.apricot, images.arctic, images.cobalt];
  const pads = [0.101, 0.077, 0.107, 0.083];
  const turns = [65.5, 66.8, 68.1];
  const selected = turns.reduce((n, beat) => n + ease(b, beat - 0.38, beat + 0.38), 0);
  const i = Math.floor(selected),
    progress = selected - i;
  const change = out(b, 65.02, 66.22);
  const cx = mix(mix(721, 1251, up), focus.x - (switchX - 960) * focus.scale, fly);
  const cy = mix(mix(511, 547, up), focus.y - (switchY - 540) * focus.scale, fly);
  const size = mix(mix(0.475, 0.54, up), focus.scale / (1 - pads.at(-1) * 2), fly);
  group(c, cx, cy, size, 0, 1, () => {
    c.translate(-960, -540);
    for (const j of [2, 1]) {
      const dy = (j === 2 ? -114 : 88) * up;
      group(c, 960, 540 + dy, 1 - j * 0.05, (j === 2 ? -0.074 : 0.058) * up, up, () => {
        lifted(c, -960, -540, 1920, 1080, 50, ink, 37);
        backdrop(c, styles[3 - j], -960, -540, 1920, 1080, 49);
        rect(c, -960, -540, 1920, 1080, 49, null, '#ffffff99', 3);
      });
    }
    lifted(c, 0, 0, 1920, 1080, 47 * up, ink, 66 * up);
    clip(c, 0, 0, 1920, 1080, 47 * up, () => {
      const time = takeTime(media, b);
      const pad = mix(pads[i], pads[Math.min(3, i + 1)], progress);
      framed(c, video, styles[i], time, 0, pad);
      if (progress > 0) {
        const x = -178 + progress * 2276;
        c.save();
        c.clip(new Path2D(`M-240 0H${x + 178}l-356 1080H-240Z`));
        framed(c, video, styles[i + 1], time, 0, pad);
        c.restore();
        line(c, x + 178, 0, x - 178, 1080, '#fffaf5c4', 4);
      }
    });
    rect(c, 0, 0, 1920, 1080, 47 * up, null, '#ffffff96', 2.5);
  });
  const leave = ease(b, 69.12, 69.59);
  group(c, -381 * leave, 0, 1, 0, 1 - leave, () => {
    heading(c, 'Save your', 115, 365, 116, white, out(b, 64.69, 65.77), 'left');
    heading(c, 'style.', 115, 501, 144, '#ccd3ff', out(b, 64.87, 65.95), 'left');
    group(c, 165, 704 + 110 * (1 - change), 1, 0, change, () => {
      styles.forEach((image, n) => backdrop(c, image, n * 111 - 43, -43, 86, 86, 43));
      disc(c, selected * 111, 0, 50, null, white, 4);
    });
  });
}

export function styles(g, media, b, t) {
  if (b >= focus.beat) return point(g, media, b, t);
  const appear = out(b, 60.75, 63.15),
    up = ease(b, 64, 65.43),
    fly = ease(b, 69.23, focus.beat);
  g.begin(t, 0, 1.08);
  if (up < 1)
    g.draw(
      (c) => {
        group(c, 230, 99, 1, 0, 1, () => studio(c, media.images, media.video, b));
      },
      {
        scale: 0.52 + 0.48 * appear - 0.19 * up,
        ry: 0.64 - 0.64 * appear + 0.033 * (64.2 - b),
        rz: -0.076 * (1 - appear),
        rx: -0.31 * (1 - appear) + 0.27 * up,
        y: 541 + 214 * up,
        a: 1 - up,
      }
    );
  const tilt = up * (1 - ease(b, 69.1, 69.6));
  if (up > 0)
    g.draw((c) => plates(c, media, b, up, fly), {
      ry: tilt * (0.087 - 0.022 * (b - 65)),
      rz: tilt * (-0.024 + 0.008 * (b - 65)),
    });
  const shutter = pulse(b, 69.8, 0.27);
  g.end(
    0.081 * pulse(b, 60.75, 0.36) + 0.072 * shutter,
    28 * pulse(b, 64.7, 0.22) - 52 * shutter,
    9 * shutter,
    0.16 * (1 - appear)
  );
}

function confetti(c, x, y, progress, scale) {
  if (progress <= 0 || progress >= 1) return;
  const r = random(1007),
    flight = 1 - (1 - progress) ** 2;
  const paint = ['#58e2fd', '#856ffc', '#ff42be', '#ff686d', '#ffcd53', '#6bf99b'];
  for (let i = 0; i < 14; ++i) {
    const a = (tau * (i + r())) / 14,
      reach = (0.5 + 0.9 * r()) * flight * scale;
    const sz = scale * 0.14 * (0.7 + 0.9 * r());
    const spin = tau * r() + (2 * r() - 1) * 10 * progress;
    const dx = reach * Math.cos(a),
      dy = reach * Math.sin(a) + scale * 0.8 * progress ** 2;
    group(c, x + dx, y + dy, 1, spin, 1 - progress ** 2, () =>
      rect(c, -sz * 0.5, -sz * 0.25, sz, sz * 0.5, 1, paint[i % 6])
    );
  }
}

function take(c, video, t, dark, progress) {
  const x = switchX + 52,
    y = switchY + 8;
  video.screen(c, t, dark);
  confetti(c, x, y, progress, 101);
}

function point(g, media, b, t) {
  const { video } = media;
  const arrive = out(b, focus.beat, 71.75),
    dark = ease(b, 72.5, 73.7),
    back = ease(b, 74.63, 76.32);
  const tall = mix(focus.scale + 0.08 * arrive, 1, back);
  const anchorX = mix(focus.x, switchX, back),
    anchorY = mix(focus.y + 0.71 * (b - focus.beat), switchY, back);
  const arriveCursor = out(b, 70.5, 72.49);
  const width = 630 - 340 * (1 - out(b, 76, 77.94)),
    left = 1791 - width,
    top = 960 - (width * 9) / 16;
  g.begin(t);
  g.draw((c) => {
    group(c, anchorX, anchorY, tall, 0, 1, () => {
      c.translate(-switchX, -switchY);
      take(c, video, takeTime(media, b), dark, span(b, 72.5, 74.6));
      const x = switchX + 52 - 148 * (1 - arriveCursor),
        y = switchY + 8 + 117 * (1 - arriveCursor);
      const bump = pulse(b, 72.48, 0.18) - pulse(b, 72.82, 0.19) * 0.58;
      group(c, x, y, 1, 0, arrive * (1 - ease(b, 74.15, 75.37)), () => cursor(c, 0, 0, 64, false, bump));
    });
    group(c, -255 * back, 0, 1, 0, arrive * (1 - back), () => {
      rect(c, 0, 0, 1245, 1080, 0, gradient(c, 0, 0, 1062, 0, '#0a1139f9', '#191553bc', '#041c5900'));
      group(c, 123, 311, 1, 0, arrive, () => {
        symbol(c, 'layers', 21, 0, 46, '#b5e4ff');
        text(c, 'Studio recordings', 65, 0, 41, '#c6ebff', 540, 'left');
      });
      heading(c, 'Spotlight', 116, 471, 137, white, out(b, 70.47, 71.65), 'left');
      heading(c, 'every click.', 116, 623, 137, white, out(b, 70.59, 71.72), 'left');
    });
    if (back > 0)
      group(c, 0, 0, 1, 0, back, () => {
        rect(c, 0, 551, 1920, 529, 0, gradient(c, 0, 551, 0, 1080, '#070f2e00', '#050d368b', '#040925d8'));
        heading(c, 'Layer in video.', 115, 846, 131, white, out(b, 75.46, 76.65), 'left');
        const into = out(b, 75.52, 76.13);
        group(c, 0, 78 * (1 - into), 1, 0, into, () => {
          const height = (width * 9) / 16;
          lifted(c, left, top, width, height, 26, ink, 45);
          video.view(c, left, top, width, height, t + 0.72, 0, 26, false);
          const edit = 1 - ease(b, 78.24, 79.62);
          group(c, 0, 0, 1, 0, edit, () => {
            rect(c, left - 8, top - 8, width + 16, height + 16, 0, null, '#83baff', 3);
            for (const x of [left - 8, left + width + 8])
              for (const y of [top - 8, top + height + 8]) disc(c, x, y, 10, white, '#508eff', 2);
            cursor(c, left - 8, top - 8, 71);
          });
        });
      });
    rect(c, 0, 0, 1920, 1080, 0, `rgba(6,10,33,${ease(b, 79.21, 80.36)})`);
  });
  g.end(0.052 * pulse(b, 75.51, 0.31), 35 * pulse(b, 75.51, 0.28));
}

function voiceWave(c, t, noise, level, stretch) {
  const r = random(324),
    amplitude = mix(0.66, 1, level) * stretch;
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let lane = 0; lane < 3; ++lane) {
    const start = ['#33dffe', '#615dff', '#ed376e'][lane];
    const end = ['#7d4dff', '#15cdff', '#ff933f'][lane];
    const tint = gradient(c, 77, 0, 1850, 0, `${start}00`, start, end, `${end}00`);
    const phase = t * 3.88 + 0.33 * lane + 2.73 * (lane % 2);
    const center = 514 + 233 * lane + 241 * Math.cos(t * 1.7 + lane * 2);
    glow(c, center + 182, 546, 610, 251, `${start}2c`);
    for (let i = 0; i < 48; ++i) {
      const stripe = i / 48;
      const w = new Path2D();
      for (let x = 0; x <= 1920; x += 6) {
        const sweep = stripe * 1.78 * Math.cos(x / 539 + t + lane);
        const f = Math.sin(phase + x / 131 + (lane * x) / 723 + sweep);
        const drift = 83 * Math.sin(0.5 * phase + x / 243 + stripe);
        const mass = drift + 223 * f * pulse(x, center + 277, 600);
        const grit = noise * (r() - 0.5) * 45 * Math.cos(x / 11 + t * 7);
        w.lineTo(x, 537 + amplitude * ((0.5 + 0.5 * stripe) * mass + grit));
      }
      c.globalAlpha = (i % 47 === 0 ? 0.6 : 0.25) / (1 + noise * 0.73);
      path(c, w, null, tint, 1.75);
    }
    c.globalAlpha = 1;
  }
  c.restore();
}

function toggle(c, x, label, b, trigger) {
  const on = ease(b, trigger - 0.18, trigger + 0.59),
    rise = out(b, 80 + (trigger - 82) * 0.15, 81.73);
  group(c, x, 872 + 97 * (1 - rise), 1, 0, rise, () => {
    text(c, label, -58, 0, 48);
    rect(c, 128, -31, 106, 62, 31, '#ffffff2a', '#ffffff73', 2);
    group(c, 0, 0, 1, 0, on, () => {
      glow(c, 181, 0, 110, 110, '#42aec247');
      rect(c, 128, -31, 106, 62, 31, gradient(c, 128, 0, 222, 0, '#4759f8', '#28b9ef'), '#a9cfff');
    });
    disc(c, 159 + 44 * on, 0, 23, white);
    ripple(c, 200, 0, b, trigger, '#aeefff', 107);
  });
}

export function voice(g, media, b, t) {
  const quiet = ease(b, 82, 83.42),
    level = out(b, 84, 85.75);
  const leave = ease(b, 87, 88.24);
  g.begin(t, 0, 0.3);
  g.draw((c) => {
    voiceWave(c, t, 1 - quiet, level, (1 - leave) * out(b, 79.87, 80.95));
    group(c, 0, 0, 1, 0, 1 - leave, () => {
      heading(c, 'Clean up your voice.', 960, 189, 128, white, out(b, 80, 81.23));
      toggle(c, 653, 'Reduce noise', b, 82);
      toggle(c, 1227, 'Level voice', b, 84);
    });
  });
  g.end(0, 0, 18 * leave);
}

export const words = 'Switch to night mode.';
export function caption(c, message) {
  rect(c, 558, 934, 804, 109, 18, '#050719d9');
  text(c, message, 960, 982, 65, white, 625);
}

export function captions(g, { video }, b, t) {
  const grow = out(b, 88, 89.32),
    apply = ease(b, 91.56, 92.86),
    exit = ease(b, 95.3, 96.4);
  g.begin(t, 0, 0.76);
  g.draw(
    (c) => {
      heading(c, 'Caption the final cut.', 960, 138, 116, white, out(b, 88, 89.11));
      const width = mix(1268, 1353, apply),
        h = (width * 9) / 16;
      group(c, 960, 623 - 60 * (1 - grow), 1, 0, 1, () => {
        lifted(c, -width / 2, (-h * grow) / 2, width, Math.max(1, h * grow), 30, ink, 54);
        clip(c, -width / 2, (-h * grow) / 2, width, Math.max(1, h * grow), 30, () => {
          group(c, -width / 2, -h / 2, width / 1920, 0, 1, () => {
            take(c, video, t, ease(b, 92.8, 94.02), span(b, 92.8, 95.04));
            const travel = ease(b, 91.73, 92.79);
            cursor(c, switchX + 52 - 411 * (1 - travel), switchY + 8 + 300 * (1 - travel), 84, false, pulse(b, 92.8, 0.16));
            if (apply > 0.57) caption(c, words);
          });
        });
      });
      const edit = out(b, 88.55, 89.36) * (1 - apply);
      group(c, 960, 830 + 87 * (1 - edit), 1 - 0.25 * apply, 0, edit, () => {
        lifted(c, -757, -103, 1514, 206, 41, gradient(c, 0, -103, 0, 103, '#fdfbff', '#ddeaff'), 50, white);
        symbol(c, 'captions', -638, -2, 89, '#3659dc');
        rect(c, -529, -63, 876, 127, 14, white, '#d1dcf9', 2);
        line(c, -513, 62, 329, 62, '#527cf1', 5);
        const phrase = words.slice(0, 10 + Math.ceil((words.length - 10) * span(b, 89.35, 90.66)));
        text(c, phrase, -467, 0, 60, ink, 490, 'left');
        const x = -463 + c.measureText(phrase).width;
        if (b < 90.93) line(c, x, -33, x, 31, '#3b70ef', 3.7);
        rect(c, 390, -64, 296, 128, 21, '#315ae6');
        text(c, 'Apply', 538, -1, 53, white, 595);
        const snap = out(b, 90.3, 91.5);
        group(c, 605 + 142 * (1 - snap), 23 + 119 * (1 - snap), 1, 0, snap, () => {
          ripple(c, 0, 0, b, 91.5, white, 104);
          cursor(c, 0, 0, 91, false, pulse(b, 91.5, 0.16));
        });
      });
    },
    { scale: 1 - 0.55 * exit, x: 960 + 137 * exit, a: 1 - 0.41 * exit }
  );
  g.end(0.04 * exit, 0, 33 * (1 - grow));
}
