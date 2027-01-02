export function multiball({
  BEAT,
  SR,
  add,
  svf,
  mtof,
  rnd,
  fx,
  music,
  drums,
  reverbSend,
  delaySend,
  kick,
  kickTimes,
  clap,
  hat,
  crash,
  impact,
  bassNote,
  synthNote,
  snareRoll,
  cues: a,
}) {
  const tau = Math.PI * 2,
    at = (b) => BEAT * b,
    pan = (x) => (0.72 * (x - 960)) / 960;
  function sound(bus, b, len, side, space, fn, echo = 0) {
    const start = Math.round(at(b) * SR);
    for (let i = 0; i < len * SR; i++) {
      const t = i / SR,
        y = fn(t, t / len) * Math.min(1, 1240 * t, (len - t) * 92);
      add(bus, start + i, y, side);
      add(reverbSend, start + i, y * space, side);
      if (echo) add(delaySend, start + i, y * echo, side);
    }
  }
  function knock(b, side, g) {
    const bp = svf();
    sound(fx, b, 0.26, side, 0.19, (t) => {
      const snap = Math.sin(t * 6180 + 2.67 * Math.sin(2341 * t)) * Math.exp(-64 * t);
      const pop = Math.sin(1042 * t + 6 * (1 - Math.exp(-78 * t))) * Math.exp(-22 * t);
      return g * (0.53 * pop + 0.45 * snap + bp(rnd(), 3550, 1.31, 'bp') * 0.98 * Math.exp(-84 * t));
    });
  }
  function bell(b, n, side, g = 0.25) {
    const f = mtof(n) * tau;
    sound(
      fx,
      b,
      1.35,
      side,
      0.34,
      (t) => g * Math.exp(-4.6 * t) * Math.sin(f * t + 2.65 * Math.sin(t * f * 2.735) * Math.exp(-17 * t)),
      0.052
    );
  }
  function sweep(b, len, side) {
    let phase = 0;
    const hp = svf();
    sound(fx, b - len, at(len), side, 0.18, (t, p) => {
      phase += (tau * (168 + 875 * p * p)) / SR;
      return p * (0.052 * Math.sin(phase + Math.sin(phase * 2)) + 0.35 * hp(rnd(), 1800 + 5141 * p, 0.76, 'bp'));
    });
  }
  function chip(b, n, len, g, side) {
    const hz = mtof(n) * tau;
    sound(
      music,
      b,
      at(len) + 0.12,
      side,
      0.14,
      (t) => {
        const p = hz * t + 0.95 * Math.exp(-21 * t) + 0.12 * Math.sin(36 * t);
        const e = Math.min(1, 170 * t) * Math.exp(-33 * Math.max(0, t - at(len)));
        return g * e * (Math.sin(p) + 0.28 * Math.sin(3 * p) - 0.14 * Math.sin(4 * p) + 0.09 * Math.sin(7 * p));
      },
      0.084
    );
  }

  const notes = [67, 75, 79, 72, 77, 82, 84, 79, 75];
  for (const [b, x, , i] of a.run) {
    if (i !== undefined) {
      knock(b, pan(x), 0.61);
      bell(b, notes[i], pan(x));
      chip(b, notes[i] - 12, 0.39, 0.087, pan(x));
    }
  }
  a.lanes.forEach((b, i) => {
    const p = -0.47 + 0.32 * i;
    knock(b, p, 0.83);
    chip(b, [65, 68, 72, 75][i], 0.47, 0.121, p);
    bell(b, [77, 80, 84, 87][i], p, 0.11);
  });
  for (const keys of a.play)
    for (const [b, x, , target] of keys.slice(1, -1)) {
      if (b === a.audio || b === a.drop) continue;
      knock(b, pan(x), target === undefined ? 0.64 : 0.53);
      if (target !== undefined) bell(b, [72, 79, 75][target], pan(x), b < a.audio ? 0.22 : 0.146);
    }
  for (const [b, p, g] of [
    [a.plunger, -0.36, 1],
    [a.kick, -0.44, 1.55],
    [a.essentials, -0.4, 0.66],
    [a.shutter, 0.21, 1.25],
    [a.shutter + 0.19, 0.19, 0.75],
    [a.ellipse, 0.22, 0.69],
    [a.image, 0.42, 0.68],
    [a.paste, 0.14, 0.87],
    [a.twist, -0.08, 0.72],
    [a.on, 0, 0.77],
    [a.off, -0.26, 0.57],
    [a.add, 0.52, 0.89],
    [a.land, -0.36, 0.75],
  ])
    knock(b, p, g);
  for (const [b, l, p] of [
    [a.kick, 1.61, -0.44],
    [a.tools, 0.76, -0.18],
    [a.shot, 0.81, 0.52],
    [a.studio, 0.76, -0.21],
    [a.drop, 0.72, 0.34],
    [a.end, 1.36, 0],
  ])
    sweep(b, l, p);
  for (const [b, n] of [
    [0.06, 79],
    [0.37, 84],
    [a.essentials, 72],
    [a.focus, 79],
    [a.paste, 82],
    [a.twist, 79],
    [a.on, 72],
    [a.drop, 84],
    [a.land, 79],
    [a.land + 0.36, 84],
  ])
    bell(b, n, 0.18, 0.21);
  for (const b of [a.languages, a.tools, a.shutter, a.studio, a.drop, a.end]) impact(at(b), b === a.drop ? 0.86 : 0.39);
  for (const b of [0, a.kick, a.tools, 28, 36, a.drop, a.game, a.end]) crash(at(b), b === a.drop ? 1.21 : 0.68);

  // A staccato bonus riff before the shutter, answered in wide octaves when the Music row lands.
  for (const [b, n, len] of [
    [0, 67, 0.35],
    [0.5, 72, 0.64],
    [1.5, 75, 0.29],
    [2, 74, 0.68],
    [3, 70, 0.42],
    [3.5, 67, 0.32],
    [4, 72, 1.11],
    [14, 67, 0.41],
    [14.5, 70, 0.65],
    [15.5, 74, 0.31],
    [20, 74, 0.96],
    [21.5, 71, 0.54],
    [28, 67, 0.35],
    [28.5, 72, 0.64],
    [29.5, 75, 0.29],
    [30, 74, 0.68],
    [31, 70, 0.55],
    [32, 67, 1.18],
    [34, 62, 0.57],
    [35, 65, 0.62],
    [36, 67, 1.35],
    [38, 75, 0.64],
    [40, 74, 0.46],
    [40.5, 71, 0.31],
    [41, 74, 0.31],
    [41.5, 79, 0.31],
    [46, 67, 0.44],
    [46.5, 72, 0.74],
    [47.5, 75, 0.35],
    [48, 79, 1.39],
    [49.5, 77, 0.42],
    [50, 75, 0.82],
    [51, 72, 0.57],
    [52, 74, 0.68],
    [53, 77, 1.42],
    [54.5, 75, 0.4],
    [55, 74, 0.75],
    [56, 72, 1.56],
  ]) {
    chip(b, n, len, 0.082, 0);
    if (b >= a.drop)
      for (const [pitch, side] of [
        [n, -0.52],
        [n - 12, 0.46],
      ])
        synthNote(music, at(b), pitch, at(len), 0.166, (t) => 1513 + 2639 * Math.exp(-5 * t), {
          attack: 0.03,
          release: 0.13,
          detune: 0.22,
          voices: 5,
          q: 0.67,
          rev: 0.32,
          pan: side,
        });
  }
  function beat(b, g) {
    kick(at(b), g);
    kickTimes.push(at(b));
  }
  const cm = [36, 55, 60, 63, 67],
    ab = [32, 56, 60, 63, 67],
    eb = [39, 55, 58, 63, 67],
    bb = [34, 53, 58, 62, 65],
    fm = [29, 53, 56, 60, 63],
    g = [31, 55, 59, 62, 67];
  const harmony = [cm, cm, ab, bb, fm, g, cm, eb, bb, cm, g, cm, ab, bb, cm];
  // Leave air before the import. The file is selected by the user in Studio, not by the agent.
  return (bar) => {
    const b = 4 * bar,
      [root, ...chord] = harmony[bar];
    if (bar === 14) {
      beat(b, 0.89);
      bassNote(at(b), root, 0.52, 0.33);
      for (const n of chord)
        synthNote(music, at(b), n, 0.42, 0.123, (t) => 2430 * Math.exp(-1.8 * t) + 378, {
          attack: 0.05,
          release: 0.32,
          voices: 5,
          q: 0.61,
          rev: 0.45,
        });
      return;
    }
    const end = b === 40 ? a.audio : b === 20 ? a.shutter : b + 4,
      first = b === 44 ? a.drop : b;
    if (bar === 10) {
      snareRoll(at(a.audio), at(a.add - 0.71), 0.15, 0.42);
      sweep(a.add - 0.7, 1.96, -0.25);
    }
    const big = b >= 44,
      light = b === 24;
    for (let i = first; i < end; i++) {
      if (i % 2 === 0 || big) beat(i, light ? 0.4 : big ? 0.85 : 0.76);
      if (i % 4 === 1 && !big && !light) beat(i + 0.5, 0.48);
      if (i % 2) {
        clap(at(i), light ? 0.56 : 1.08);
        sound(drums, i, 0.3, 0, 0.14, (t) => 0.43 * Math.sin(1199 * t - 3.5 * Math.exp(-32 * t)) * Math.exp(-23 * t));
      }
      hat(at(i + 0.5), light ? 0.16 : 0.43, !light, 0.23);
      bassNote(at(i), root, at(0.35), light ? 0.16 : 0.335);
      bassNote(at(i + 0.52), root + (i % 2 ? 7 : 12), at(0.26), light ? 0.12 : 0.324);
      if (big || i % 2 === 0)
        chord.forEach((n, j) =>
          synthNote(
            music,
            at(i + 0.45),
            n,
            at(big ? 0.42 : 0.26),
            big ? 0.091 : 0.063,
            (t) => 863 + 2122 * Math.exp(-14 * t),
            { q: 0.61, attack: 0.019, voices: 4, rev: 0.23, pan: j % 2 ? -0.62 : 0.52 }
          )
        );
      for (let j = 0; j < 4; j++)
        chip(i + j * 0.25, chord[(i + 3 * j) % 4] + 12, 0.134, light ? 0.017 : 0.029, j % 2 ? 0.64 : -0.61);
    }
  };
}
