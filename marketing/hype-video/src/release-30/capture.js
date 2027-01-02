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
  symbol,
  tau,
  text,
  white,
} from './draw.js';
import { cursor, desktops, key, recordControls, ripple, traffic, trimmer } from './app.js';

export function record(g, media, b, t) {
  const time = 4 + (b - 20) * media.beat;
  g.begin(t);
  g.draw((c) => {
    group(c, 960, 540, 1 + 0.5 * (1 - out(b, 15.85, 18.3)), 0, 1, () => {
      c.translate(-960, -540);
      media.video.screen(c, time);
    });
    recordControls(c, b, time);
    if (b < 16.85) desktops(c, b, media.images);
  });
  g.end(0.01 * pulse(b, 16.3, 0.28), 62 * pulse(b, 16, 0.29));
}

export function trim(g, media, b, t) {
  const arrive = ease(b, 23.75, 25.15);
  const push = ease(b, 30.36, 32.15);
  const rest = ease(b, 24.8, 26) * (1 - ease(b, 30.25, 31.19));
  const z = mix(1920 / 820, 0.944, arrive);
  const x = mix(960, 1225, arrive) - 550 * z;
  const y = mix(540, 447, arrive) - 362.625 * z;
  g.begin(t, 1 - push * 0.9, 0.76);
  if (rest > 0)
    g.draw(
      (c) => {
        heading(c, 'Trim on the', 112, 373, 107, ink, out(b, 24.87, 26.15), 'left');
        heading(
          c,
          'waveform.',
          112,
          490,
          116,
          gradient(c, 133, 402, 641, 584, '#2445e2', '#653fd8'),
          out(b, 25.05, 26.4),
          'left'
        );
        group(c, 112, 657 + 82 * (1 - rest), 1, 0, rest, () => {
          key(c, 70, 0, 'I', pulse(b, 26, 0.17));
          key(c, 210, 0, 'O', pulse(b, 28, 0.18));
          text(c, 'In', 70, 107, 33, ink, 580);
          text(c, 'Out', 210, 107, 33, ink, 580);
        });
      },
      { x: 960 - 780 * push, a: 1 - push }
    );
  g.draw(
    (c) => {
      group(c, mix(x, 220, push), mix(y, 76, push), mix(z, 2.8, push), 0, 1, () => {
        trimmer(c, media.video, b, 4 + (b - 20) * media.beat);
      });
    },
    { rx: -0.044 * rest, ry: rest * (0.115 - 0.026 * (b - 26)), rz: rest * (-0.032 + 0.008 * (b - 26)) }
  );
  g.end(
    0.039 * pulse(b, 24.43, 0.23) + 0.05 * pulse(b, 31.22, 0.36),
    26 * pulse(b, 31.28, 0.3),
    21 * pulse(b, 31.25, 0.3),
    0.18 * ease(b, 33.48, 33.75)
  );
}

function arrow(c, p) {
  const x = 1360 - 38 * p - 347 * p * p,
    y = 739 - 483 * p + 169 * p * p;
  const angle = Math.atan2(-483 + 338 * p, -38 - 694 * p);
  const tip = Math.min(109, 200 * p);
  const d = `M1360 739Q${1360 - 19 * p} ${739 - 241.5 * p} ${x} ${y}M${x - tip * Math.cos(angle + 0.73)} ${y - tip * Math.sin(angle + 0.73)} L${x} ${y}l${-tip * Math.cos(angle - 0.73)} ${-tip * Math.sin(angle - 0.73)}`;
  path(c, d, null, '#fff7eb', 47);
  path(c, d, null, '#fb275c', 28);
}
export function lensEdge(c, x, y, r) {
  const chrome = gradient(c, x - r, y - r, x + r, y + r, white, '#c3e4fe', '#fffdf0', '#435db6', white, '#a9c7ff');
  disc(c, x, y, r, null, '#02052066', 19);
  disc(c, x, y, r, null, chrome, 12);
  disc(c, x, y, r - 15, null, '#fff8fb68', 4);
  glow(c, x + 0.47 * r, y - 0.88 * r, 74, 19, '#ffffdb91');
}

function illustratedStill(c, images, video, b) {
  lifted(c, 0, 0, 1920, 1080, 48, white, 73);
  backdrop(c, images.prism, 0, 0, 1920, 1080, 48);
  group(c, 96, 54, 0.9, 0, 1, () => {
    lifted(c, 0, 0, 1920, 1080, 48, ink, 74);
    video.view(c, 0, 0, 1920, 1080, 4, 0, 48);
    const p = out(b, 35, 36.35);
    if (p > 0.05) {
      const r = 324 * p;
      lifted(c, 650 - r, 398 - r, 2 * r, 2 * r, r, ink, 32 * p);
      clip(c, 650 - r, 398 - r, r * 2, r * 2, r, () => {
        group(c, 650, 398, 1 + 0.47 * p, 0, 1, () => {
          c.translate(-650, -398);
          video.screen(c, 4, 0, false);
        });
      });
      lensEdge(c, 650, 398, r);
    }
    const q = ease(b, 36, 37.25);
    if (q > 0.01) arrow(c, q);
    const marker = out(b, 37.1, 38.06) + 0.12 * pulse(b, 37.6, 0.19);
    group(c, 1360, 796, marker, 0, 1, () => {
      disc(c, 0, 0, 81, '#fb275c', white, 8);
      text(c, '1', 0, -1, 89, white, 780);
    });
  });
}

function annotationTools(c, b, alpha) {
  const names = ['pen', 'zoom', 'arrow', 'step', 'pin'];
  const scroll = out(b, 34.5, 35.1) + out(b, 35.86, 36.44) + out(b, 36.97, 37.55) + out(b, 39.06, 39.58);
  group(c, 665, 862 + 125 * (1 - alpha), 1, 0, alpha, () => {
    lifted(c, -276, -59, 552, 118, 37, gradient(c, 0, -59, 0, 59, '#3d4664f9', '#26263cfb'), 48);
    rect(c, 101 * (scroll - 2) - 42, -42, 84, 84, 22, scroll < 1.5 || scroll > 3.4 ? '#5b6cff' : '#f52c61', '#ffffff40');
    names.forEach((name, i) => {
      const x = 101 * (i - 2);
      if (name === 'step') {
        disc(c, x, 0, 20, white);
        text(c, '1', x, 0, 26, ink, 730);
      } else symbol(c, name, x, 0, 47);
    });
    const move = out(b, 37.91, 39.24);
    group(c, 216 + 271 * (1 - move), 12 + 117 * (1 - move), 1, 0, move, () => {
      ripple(c, -14, -12, b, 39.25, white);
      cursor(c, 0, 0, 78, true, pulse(b, 39.25, 0.21));
    });
  });
}

function moodboard(c, p, b) {
  const x = 228 + 194 * (1 - p) - 40 * (b - 40);
  group(c, x, 302, 0.9 + 0.1 * p, 0, p, () => {
    lifted(c, 0, 0, 959, 598, 24, '#f5f3faee', 50);
    traffic(c, 36, 28);
    line(c, 0, 57, 960, 57, '#1f1b5521');
    text(c, 'Moodboard', 500, 29, 23, ink);
    text(c, 'Alpine', 57, 211, 66, ink, 590, 'left', -0.011);
    text(c, 'Color palette', 67, 300, 40, '#56527b', 470, 'left');
    const colors = ['#0c1850', '#4353ae', '#ad75cd', '#ff7a80', '#ffc060', '#fff2ce'];
    clip(c, 68, 382, 822, 155, 14, () => {
      colors.forEach((color, i) => rect(c, 68 + 137 * i, 382, 138, 155, 0, color));
    });
  });
}

export function frame(g, media, b, t) {
  const land = out(b, 33.75, 35.45),
    pin = ease(b, 39.25, 40.65),
    go = ease(b, 42.46, 43.55);
  const keep = land * (1 - pin);
  g.begin(t, 0, 0.8);
  if (pin > 0) g.draw((c) => moodboard(c, pin, b), { a: 1 - go });
  g.draw(
    (c) => {
      group(
        c,
        mix(960, 652, land) + 183 * pin - 291 * go,
        mix(540, 497, land) - 152 * pin + 212 * go,
        mix(1.14, 0.543, land) - 0.168 * pin + 0.68 * go,
        0,
        1,
        () => {
          c.translate(-960, -540);
          illustratedStill(c, media.images, media.video, b);
          group(c, 1820, 101, 1.3 * pin, 0, pin, () => {
            lifted(c, -89, -89, 178, 178, 89, '#4659fa', 42);
            symbol(c, 'pin', 0, 0, 89, white, 1.65, true);
          });
        }
      );
    },
    { ry: (-0.16 + 0.025 * (b - 35)) * keep, rz: (-0.063 + 0.012 * (b - 35)) * keep, rx: 0.055 * keep }
  );
  g.draw((c) => {
    if (b < 39.88)
      group(c, 0, -96 * pin, 1, 0, 1 - ease(b, 39.27, 39.88), () => {
        heading(c, 'Annotate', 1260, 436, 128, white, out(b, 34.5, 35.61), 'left');
        heading(c, 'a frame.', 1260, 574, 128, '#c3d2ff', out(b, 34.65, 35.84), 'left');
      });
    if (b > 39.5)
      group(c, 0, 0, 1, 0, 1 - go, () => {
        heading(c, 'Pin to', 1260, 436, 142, white, out(b, 39.62, 40.59), 'left');
        heading(c, 'screen.', 1260, 586, 142, '#c3d2ff', out(b, 39.76, 40.76), 'left');
      });
    annotationTools(c, b, out(b, 34.22, 35.37) * (1 - pin));
  });
  g.end(0.043 * pulse(b, 33.75, 0.27) + 0.022 * pulse(b, 39.95, 0.22) + 0.08 * pulse(b, 43, 0.18), 0, 0, 0.18 * (1 - land));
}

// Magnify real pixels from the still; derive HEX and nearby shades from the center cell.
export function sample(video) {
  const x = 668,
    y = 310,
    grid = new OffscreenCanvas(15, 15);
  const c = grid.getContext('2d');
  video.view(c, 7 - x, 7 - y, 1920, 1080, 4);
  const color = Array.from(c.getImageData(7, 7, 1, 1).data.slice(0, 3));
  const colors = Array.from(
    { length: 7 },
    (_, i) =>
      '#' +
      color
        .map((k) => {
          const v = Math.max(0, Math.min(255, k + (i - 3) * 16));
          return v.toString(16).padStart(2, '0').toUpperCase();
        })
        .join('')
  );
  return { x, y, grid, colors };
}

export function color(g, { video, pixels }, b, t) {
  const lock = out(b, 43, 44.5),
    slide = ease(b, 47.36, 48.32);
  g.begin(t);
  g.draw(
    (c) => {
      group(c, 582, 492, 1.66 + 0.9 * lock + 0.04 * (b - 45), 0, 1, () => {
        c.translate(-pixels.x, -pixels.y);
        video.screen(c, 4, 0, false);
      });
      rect(c, 0, 0, 1920, 1080, 0, gradient(c, 0, 0, 1545, 22, '#17072900', '#14092d2b', '#0f1130f1', '#0b102bee'));
      group(c, 583, 495, lock, 0, lock, () => {
        lifted(c, -253, -253, 506, 506, 253, ink, 44);
        clip(c, -253, -253, 506, 506, 253, () => {
          c.imageSmoothingEnabled = false;
          c.drawImage(pixels.grid, -300, -300, 600, 600);
          for (let i = -260; i < 260; i += 40) {
            line(c, i, -253, i, 253, '#29134436', 1.45);
            line(c, -253, i, 253, i, '#29134436', 1.45);
          }
          rect(c, -20, -20, 40, 40, 0, null, ink, 10);
          rect(c, -20, -20, 40, 40, 0, null, white, 5);
        });
        lensEdge(c, 0, 0, 253);
        ripple(c, 0, 0, b, 44, white, 227);
      });
      heading(c, 'Pick a color.', 1049, 385, 121, white, out(b, 43.02, 44.2), 'left');
      const lift = out(b, 43.94, 45.4);
      group(c, 1063, 529 + 63 * (1 - lift), 1, 0, lift, () => {
        symbol(c, 'dropper', 29, 14, 60, pixels.colors[3]);
        text(c, pixels.colors[3], 91, 10, 72, pixels.colors[3], 530, 'left', -0.017);
        symbol(c, 'copy', 475, 17, 41, '#ffffffb9');
        for (let i = 0; i < 7; ++i) {
          const pop = out(b, 44.2 + i * 0.115, 45.68 + i * 0.115);
          group(c, i * 91 + 42, 153, pop, 0, 1, () => {
            rect(c, -41, -42, 82, 84, 14, pixels.colors[i], '#ffffff35');
            if (i === 3) symbol(c, 'tick', 0, 0, 43, ink, 2.7);
          });
        }
      });
    },
    { x: 960 - 192 * slide, scale: 1 + 0.22 * slide }
  );
  g.end(0.063 * pulse(b, 43, 0.21), 83 * slide);
}

function filmstrip(c, video, b, beat) {
  const travel = 1070 * (1 - out(b, 48, 50.5));
  group(c, 960 + travel, 596, 1, 0.041 * ease(b, 48, 54.9) - 0.055, 1, () => {
    lifted(c, -3432, -355, 6864, 710, 0, '#13172b', 56);
    for (let i = -24; i <= 19; ++i) {
      for (const sign of [-1, 1]) rect(c, i * 107 - 26, sign * 323 - 11, 52, 22, 6, '#edf1fe');
    }
    for (let i = -2; i <= 1; ++i) {
      const x = i * 1070 - 512;
      const t = i ? 4 + 0.67 * i : 2 + (b - 48) * beat;
      video.view(c, x, -288, 1024, 576, t, 0, 8);
      if (i) rect(c, x, -288, 1024, 576, 8, '#1b1e46a4');
    }
  });
}

export function loop(g, { video, beat }, b, t) {
  const shrink = ease(b, 55.22, 56.38);
  g.begin(t, 1 - shrink, 0.61);
  g.draw(
    (c) => {
      filmstrip(c, video, b, beat);
      heading(c, 'Turn your clip into a GIF.', 960, 124, 107, ink, out(b, 48, 49.3));
      const fly = out(b, 49.35, 51.05);
      group(c, 390, 375, fly, 0, 1, () => {
        lifted(c, -86, -86, 172, 172, 86, gradient(c, 0, -86, 0, 86, '#3cf2d8', '#007f92'), 35, white);
        group(c, 0, 0, 1, tau * (1 - ease(b, 49.7, 53.5)), 1, () => symbol(c, 'loop', 0, 0, 99, white, 2.15));
      });
      const fit = ease(b, 51.73, 52.47),
        lift = out(b, 50.06, 51.43);
      group(c, 1156, 871 + 181 * (1 - lift), 1, 0, lift, () => {
        lifted(c, -374, -81, 748, 162, 32, gradient(c, -340, -47, 363, 81, '#fcfdff', '#e8f3ff'), 48, white);
        text(c, 'File size limit', -320, 0, 44, ink, 580, 'left');
        rect(c, -1, -47, 331, 94, 18, '#ffffff', '#8797c16b', 2);
        clip(c, -1, -47, 331, 94, 18, () => {
          text(c, 'Off', 28, -105 * fit, 43, ink, 530, 'left');
          text(c, 'Under 5 MB', 28, 105 - 105 * fit, 43, ink, 530, 'left');
        });
        symbol(c, 'down', 290, 0, 32, ink);
        const enter = out(b, 50.8, 51.96),
          exit = ease(b, 52.38, 53.62);
        const x = 294 + 140 * (1 - enter) + 74 * exit,
          y = 9 + 142 * (1 - enter) + 80 * exit;
        ripple(c, 290, 0, b, 52, '#2a82da', 81);
        group(c, x, y, 1, 0, enter * (1 - exit), () => cursor(c, 0, 0, 85, false, pulse(b, 52, 0.2)));
      });
    },
    { scale: 1 + 0.31 * shrink, y: 540 + 870 * shrink, a: 1 - shrink }
  );
  g.end(0.03 * shrink, 54 * (1 - out(b, 48, 49.65)), 62 * shrink);
}
