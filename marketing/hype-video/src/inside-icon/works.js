import { brassGold as gold, black, enamel, ruby, sapphire, silver, jade } from './metal.js';
import { ease, mix, pulse, tau } from '../release-30/draw.js';

export const key = [1620, 792];
export const eye = [765, 470];

function wheel(part, root, r, turn, gem = ruby) {
  const frame = root.rotate(turn).scale(r, r, r);
  part('gear', frame, gold, 0, 0, 0, 1, 1, 0.057);
  part('ring', frame, black, 0, 0, 0.048, 0.94, 0.94, 0.016);
  for (let i = 0; i < 6; i++) {
    const axis = frame.rotate(i * 60);
    part('bolt', axis, gold, 0.47, 0, 0, 0.42, 0.072, 0.052);
    part('bolt', axis, silver, 0.865, 0, 0.06, 0.029, 0.029, 0.017);
  }
  part('collar', frame, gold, 0, 0, 0.038, 0.25, 0.25, 0.072);
  part('ball', frame, gem, 0, 0, 0.095, 0.16, 0.16, 0.11);
}

function wing(part, frame, near, open, flap) {
  const side = near ? 1 : -1;
  const joint = frame.translate(18, -43, 114 * side);
  const bank = near ? -51 - 22 * flap : -128 - 20 * flap;
  const hinge = joint.rotate(mix(21, bank, open)).rotate(0, side * mix(4, -29 + 25 * flap, open), 0);
  for (let i = 0; i < 9; i++) {
    const length = mix(391 - 16 * i, 470 - 6 * i - i * i * 2.5, open);
    const angle = mix(i * 1.76 - 4, i * 7.48, open);
    part('plume', hinge, i === 0 ? gold : i < 4 ? jade : enamel, 8, 0, 18 - 3 * i, length, 43, 20, angle);
    if (i < 7) part('plume', hinge, i % 3 === 0 ? sapphire : enamel, 9, 0, 39 - 3 * i, length * 0.52, 26, 17, angle + 1.6);
  }
  part('bezel', joint, gold, 0, 0, 17, 86, 86, 22);
  part('ball', joint, black, 0, 0, 36, 72, 72, 24);
  wheel(part, joint.translate(0, 0, 56), 59, bank, ruby);
}

function automaton(part, d) {
  const wind = 720 * ease(d, 0, 1.78),
    lift = ease(d, 1.36, 2.48);
  const flap = Math.sin(tau * (d - 0.83));
  const drift = Math.cos(d * Math.PI);
  const frame = new DOMMatrix()
    .translate(lift * (13 + 28 * drift), 122 + lift * (-119 + 20 * flap) + 19 * pulse(d, 1.38, 0.22), 0)
    .rotate(0, lift * (6 + 14 * Math.sin(Math.PI * d)), lift * (2 + 2.5 * flap));
  wing(part, frame, false, lift, flap);
  for (let i = 0; i < 7; i++) {
    part('plume', frame, i % 2 ? enamel : sapphire, 138, 77, 5 * i, 297 - 11 * i, 36, 13, 16 + i * (4.7 + lift * 2.1));
  }
  const body = frame.rotate(28);
  part('ball', body, black, 0, 0, 0, 248, 134, 128);
  part('bezel', body, gold, 0, 0, 49, 242, 129, 21);
  part('ball', body, enamel, 0, 0, -15, 253, 137, 87);
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 7; i++) {
      const sign = j ? 1 : -1,
        u = (i - 3) / 3.72;
      part(
        'plume',
        body,
        i % 3 ? enamel : jade,
        196 * u - 60,
        sign * 104 * Math.sqrt(1 - u * u),
        81,
        113 - i * 2,
        26,
        21,
        sign * (9 - 36 * u)
      );
    }
  wheel(part, body.translate(-73, 39, 124), 57, wind + d * 90, sapphire);
  part('pinion', body, gold, 20, 50, 119, 34, 34, 6, -wind * 2 - d * 180);
  part('ball', body, ruby, 20, 50, 126, 16, 16, 10);
  wheel(part, body.translate(101, 17, 120), 49, wind + d * 90);
  part('ball', frame, ruby, -154, -74, 14, 93, 119, 105, -36);
  for (let i = 0; i < 7; i++) {
    part('plume', frame, ruby, -243 + i * 21, -132 + 7 * Math.cos(i), 75 + 31 * Math.sin(i * 0.46), 153, 24, 21, 70 - i * 4);
  }
  const skull = frame.translate(-161, -167, 0).rotate(8 * pulse(d, 0.57, 0.34) - 4 * drift * lift);
  part('ball', skull, enamel, 0, 0, 0, 124, 120, 116);
  for (let j = 0; j < 6; j++) {
    part('plume', skull, j > 3 ? jade : enamel, -97, -43 - 7 * j, 101 - 13 * j, 227 - j * 8, 30, 20, 29 - j * 6.6);
    part('plume', skull, j % 2 ? enamel : sapphire, -44, 22, 72 + 6 * j, 175 - j * 5, 23, 27, 53 - j * 7);
  }
  part('plume', skull, black, -81, -1, 60, 256, 16, 17, 174);
  part('plume', skull, gold, -101, 4, 74, 226, 4, 4, 175);
  const bearing = skull.translate(-28, -21, 121);
  part('gear', bearing, gold, 0, 0, 0, 57, 57, 8, wind + d * 90);
  part('collar', bearing, black, 0, 0, 11, 49, 49, 8);
  part('bezel', bearing, gold, 0, 0, 16, 46, 46, 9);
  part('ball', bearing, sapphire, 0, 0, 14, 42, 42, 34);
  part('ball', bearing, black, -3, 0, 36, 25, 25, 18);
  part('bolt', bearing, silver, -12, -15, 52, 6, 6, 4);
  wing(part, frame, true, lift, flap);
}

export function model(metal, d, withKey = true, z = 1, x = 0, y = 0) {
  const camera = new DOMMatrix().translate(0, 0, -5200);
  return metal.paint(camera, 5200 * z, x, y, d * Math.PI, 0, (part) => {
    automaton(part, d);
    if (!withKey) return;
    const hub = new DOMMatrix().translate(key[0] - 960, key[1] - 540, 0);
    part('ring', hub, gold, 0, 0, -4, 131, 131, 9);
    part('bezel', hub, black, 0, 0, 4, 128, 128, 15);
    const axle = hub.rotate(-20 + 720 * ease(d, 0, 1.78));
    part('bolt', axle, gold, 0, 23, 29, 16, 49, 13);
    part('ball', axle, gold, 0, 56, 26, 20, 7, 16);
    part('ball', axle, gold, 0, 24, 27, 23, 8, 15);
    for (const i of [-1, 1]) part('collar', axle, gold, 42 * i, -22, 32, 50, 41, 10, -30 * i);
    part('ball', axle, ruby, 0, 0, 44, 15, 15, 11);
  });
}

export function mechanism(metal, p, b) {
  const swing = Math.sin(Math.PI * p),
    twist = 128 * p;
  const view = new DOMMatrix()
    .rotate(twist)
    .rotate(9 * swing, 11 * Math.sin(p * tau), 0)
    .translate(-179 * Math.sin(tau * p), 149 * swing, -2370 + 4420 * p);
  return metal.paint(view, 1050, 0, 0, b, 1, (part) => {
    for (let j = 0; j < 3; j++) {
      const rack = new DOMMatrix().translate(0, 0, 1190 - 1180 * j).rotate(50 * j - 21);
      const turn = 27 * b * (j % 2 ? -1 : 1);
      part('gear', rack, j === 1 ? black : gold, 0, 0, 0, 529, 529, 84, turn);
      part('bezel', rack, enamel, 0, 0, 68, 474, 474, 27);
      part('ring', rack, silver, 0, 0, 86, 416, 416, 10);
      part('ring', rack, gold, 0, 0, -344, 469, 469, 24);
      for (let i = 0; i < 12; i++) {
        const spoke = rack.rotate(30 * i + turn);
        part('bolt', spoke, i % 3 ? silver : ruby, 450, 0, 94, 17, 9, 14);
        part('bolt', spoke, gold, 454, 0, -204, 19, 18, 234);
      }
      for (let i = 0; i < 5; i++) {
        const axis = rack.rotate(72 * i);
        wheel(part, axis.translate(817, 0, 42), 258, -turn * 2, i % 2 ? ruby : sapphire);
        wheel(part, axis.translate(769, 440, 169), 177, turn * 3);
        part('bolt', axis, black, 817, 0, -566, 46, 46, 672);
      }
    }
    const socket = new DOMMatrix().translate(0, 0, -2360);
    wheel(part, socket, 584, b * 21, sapphire);
    part('bezel', socket, gold, 0, 0, 60, 277, 277, 48);
    part('ball', socket, sapphire, 0, 0, 57, 256, 256, 142);
    part('ball', socket, black, 0, 0, 161, 149, 149, 72);
  });
}

export function faceplate(metal, b, x = 960, y = 540) {
  return metal.paint(new DOMMatrix().translate(0, 0, -2230), 2230, x - 960, y - 540, b, 0.28, (part) => {
    const hub = new DOMMatrix();
    part('gear', hub, black, 0, 0, 0, 482, 482, 58, b * 7.5);
    part('ring', hub, gold, 0, 0, 60, 468, 468, 16);
    part('ring', hub, enamel, 0, 0, 53, 442, 442, 13);
    part('ring', hub, gold, 0, 0, 62, 392, 392, 11);
    for (let i = 0; i < 60; i++) {
      const m = hub.rotate(6 * i);
      part('bolt', m, i % 5 ? silver : gold, 412, 0, 59, i % 5 ? 9 : 19, i % 5 ? 2.4 : 5, 5);
    }
    for (let i = 0; i < 8; i++) {
      const axis = hub.rotate(45 * i + 12);
      wheel(part, axis.translate(761, 0, -32), 258, -b * 15);
      wheel(part, axis.translate(905, 371, 78), 127, b * 30, sapphire);
    }
  });
}
