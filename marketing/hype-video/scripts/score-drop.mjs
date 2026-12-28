export function scoreDrop({
  SR,
  BEAT,
  cues,
  rnd,
  svf,
  mtof,
  add,
  drums,
  music,
  fx,
  reverbSend,
  kickTimes,
  kick,
  clap,
  hat,
  snareRoll,
  bassNote,
  synthNote,
  crash,
  impact,
  riser,
}) {
  const turn = Math.PI * 2;
  const at = (b) => b * BEAT;
  const fm = [29, 53, 60, 65, 68],
    db = [37, 56, 61, 65, 68];
  const ab = [32, 51, 56, 60, 68],
    eb = [39, 55, 58, 63, 67];
  const bb = [34, 53, 58, 61, 65],
    c = [36, 55, 60, 64, 67];
  const harmony = [
    fm,
    fm,
    db,
    fm,
    fm,
    c,
    db,
    eb,
    fm,
    fm,
    bb,
    db,
    c,
    fm,
    eb,
    db,
    db,
    bb,
    c,
    fm,
    ab,
    db,
    db,
    bb,
    bb,
    c,
    c,
    fm,
    db,
    ab,
    eb,
    db,
    eb,
    fm,
  ];

  function hit(b, length, target, pan, room, signal) {
    const start = Math.round(at(b) * SR);
    for (let n = 0; n < length * SR; n++) {
      const s = signal(n / SR);
      add(target, start + n, s, pan);
      add(reverbSend, start + n, s * room, pan);
    }
  }

  function taiko(b, gain, pan, pitch) {
    const wood = svf();
    hit(b, 0.95, drums, pan, 0.28, (t) => {
      const p = turn * (pitch * t + 1.25 * (1 - Math.exp(-t * 21)));
      const skin = Math.sin(p) + 0.51 * Math.sin(1.586 * p) + 0.29 * Math.sin(2.14 * p);
      return gain * (Math.tanh(skin) * Math.exp(-t * 7.5) + wood(rnd(), 920, 1, 'bp') * Math.exp(-t * 39));
    });
  }

  function stomp(b, g = 1) {
    kick(at(b), 0.78 * g);
    kickTimes.push(at(b));
    taiko(b + 0.023, 0.44 * g, -0.32, 82);
    taiko(b + 0.054, 0.31 * g, 0.4, 92);
  }

  function chime(b, note, gain, pan) {
    const f = mtof(note);
    hit(b, 1.9, fx, pan, 0.48, (t) => {
      const p = turn * f * t;
      return gain * Math.exp(-3.65 * t) * Math.sin(p + 2.2 * Math.sin(2.01 * p) * Math.exp(-18 * t));
    });
  }

  function tap(b, pan, gain = 1) {
    const click = svf();
    hit(
      b,
      0.12,
      fx,
      pan,
      0.12,
      (t) =>
        gain *
        (0.37 * Math.sin(4380 * t + 1.3 * Math.sin(7300 * t)) + 0.94 * click(rnd(), 3150, 1.25, 'bp')) *
        Math.exp(-77 * t)
    );
  }

  function horn(b, note, length, gain) {
    for (const octave of [0, 12]) {
      synthNote(
        music,
        at(b),
        note + octave,
        at(length),
        octave ? gain * 0.62 : gain,
        (t) => 1200 + 1800 * Math.exp(-3.7 * t) + 450 * Math.sin(5.6 * t),
        { attack: 0.064, release: 0.17, voices: 5, detune: 0.17, q: 0.63, pan: octave ? 0.25 : -0.15, rev: 0.55 }
      );
    }
  }

  // The pad, the raw take and both edited plays have the same attack.
  for (const b of [cues.hook, cues.take, cues.replay, cues.finale]) {
    riser(at(b - 1.85), at(b), 0.57);
    tap(b, 0);
    impact(at(b), 0.57);
    const f = mtof(41);
    hit(b, 1.7, music, 0, 0.08, (t) => {
      const p = turn * (f * t + 2.7 * (1 - Math.exp(-t * 23)));
      return 0.13 * Math.tanh(1.8 * Math.sin(p + Math.sin(3 * p) * (1 + 1.6 * Math.exp(-9 * t)))) * Math.exp(-2.9 * t);
    });
    chime(b, 77, 0.16, 0.25);
  }
  for (const [label, pan] of Object.entries({
    menu: 0.21,
    screenshot: 0.55,
    region: -0.2,
    lens: -0.36,
    arrow: -0.2,
    tray: 0.7,
    studio: 0.54,
    record: 0.34,
    stop: 0.22,
    zoom: -0.18,
    burst: 0.36,
    noise: -0.48,
    level: 0.07,
    edit: 0,
    apply: 0.5,
    highlight: 0.34,
    kit: 0.33,
    save: 0.53,
  }))
    tap(cues[label], pan);
  tap(cues.shutter, -0.17, 1.3);
  tap(cues.shutter + 0.18, 0.22, 0.82);
  tap(cues.kit + 0.6, 0.31);
  tap(cues.kit + 1.2, 0.31);
  riser(at(78.28), at(80), 0.37);
  crash(at(80), 1.36);
  for (const [b, n, pan] of [
    [cues.lens, 79, -0.35],
    [cues.level, 77, 0],
    [cues.apply, 79, 0.42],
    [cues.files, 73, -0.56],
    [cues.files + 0.48, 77, 0],
    [cues.files + 0.96, 80, 0.56],
  ])
    chime(b, n, 0.18, pan);
  for (const b of [8, 12, 24, 40, 60, 72, 84, 94, 104, cues.files, cues.logo]) {
    if (b !== 24) riser(at(b - 1.36), at(b), 0.36);
    crash(at(b), b === 84 || b === 94 ? 0.43 : 0.96);
  }

  // A fourth up, another tone up, then back through the minor third.
  for (const start of [cues.hook, 32, cues.take, cues.replay, cues.finale, cues.logo]) {
    const answer = start === cues.take ? 55 : 56;
    for (const [d, n, len] of [
      [0, 53, 1.2],
      [1.5, 58, 0.45],
      [2, 60, 1.36],
      [3.5, answer, 0.42],
    ]) {
      horn(start + d, n, len, start >= cues.finale ? 0.19 : 0.155);
    }
  }
  for (const [b, n, len] of [
    [6, 53, 1.8],
    [8, 56, 2.8],
    [36, 65, 3.5],
    [58, 51, 1.7],
    [80, 63, 2],
    [82, 60, 1.6],
    [112, 65, 3.4],
    [115.5, 67, 0.45],
    [116, 68, 2.75],
    [119, 65, 0.85],
    [120, 67, 2],
    [122, 63, 1.45],
    [124, 61, 1.4],
    [125.5, 68, 0.46],
    [126, 65, 1.9],
    [128, 63, 2.95],
  ])
    horn(b, n, len, 0.16);

  return (bar) => {
    const b = bar * 4;
    if (b >= cues.resolve) {
      if (b === cues.resolve) {
        impact(at(b), 0.75);
        bassNote(at(b), 29, at(3.5), 0.33);
        for (const n of [53, 60, 65, 68, 72]) {
          synthNote(music, at(b), n, at(2), 0.087, (t) => 490 + 2100 * Math.exp(-t), {
            release: 0.58,
            q: 0.66,
            attack: 0.084,
            rev: 0.62,
          });
        }
        chime(b, 77, 0.18, 0);
      }
      return;
    }
    const [root, ...notes] = harmony[bar];
    if (bar >= 21 && bar <= 24) {
      for (const n of notes)
        synthNote(music, at(b), n, at(3.6), 0.045, () => 850, { attack: 0.33, release: 0.32, q: 0.68, rev: 0.52 });
      taiko(b, 0.41, -0.16, 70);
      chime(b + 0.5, notes[2], 0.13, 0.36);
      chime(b + 2.25, notes[1], 0.09, -0.29);
      for (const d of [1.5, 3, 3.5]) hat(at(b + d), 0.105, false, -0.46);
      return;
    }
    const build = [5, 12, 18, 25, 26, 32].includes(bar);
    const big = bar < 3 || bar >= 27 || [8, 9, 13, 14, 19, 20].includes(bar);
    const limit = bar === 5 ? cues.shutter - b : build && bar !== 25 ? 3.5 : 4;
    const pickup = bar === 0 || bar === 13;
    if (build) snareRoll(at(b), at(b + limit - 0.14), 0.16, 0.65);
    for (const d of pickup ? [0, 2, 3.5] : build ? [0, 1.5] : bar % 2 ? [0, 1.5, 3] : [0, 0.75, 2.75]) {
      stomp(b + d, d === 0 || (pickup && d === 2) ? 1 : 0.67);
    }
    if (!build && !pickup) {
      clap(at(b + 2), big ? 1.18 : 0.9);
      taiko(b + 2, 0.72, 0.05, 145);
      if (bar % 2) {
        taiko(b + 3.5, 0.56, -0.42, 122);
        taiko(b + 3.75, 0.47, 0.42, 103);
      }
    }
    bassNote(at(b), root, at(pickup ? 1.3 : 1.45), 0.35);
    const d = pickup ? 2 : 1.5;
    bassNote(at(b + d), root, at(limit - d - 0.06), big ? 0.36 : 0.31);
    for (let i = 0; i < limit * 2; i++) {
      const t = at(b + i / 2);
      const accent = i % 3 === 0;
      const n = notes[[0, 1, 0, 2, 1, 0, 3, 1][i]];
      synthNote(
        music,
        t,
        n + (bar >= 25 ? 12 : 0),
        at(accent ? 0.32 : 0.21),
        accent ? 0.113 : 0.069,
        (s) => 1200 + 3050 * Math.exp(-13 * s),
        { attack: 0.028, release: 0.065, q: 0.65, detune: 0.19, pan: i % 2 ? -0.53 : 0.59, rev: 0.34, send: 0.09 }
      );
      if (accent)
        synthNote(music, t, root + 12, at(0.31), 0.105, (s) => 440 + 1450 * Math.exp(-11 * s), {
          voices: 4,
          attack: 0.019,
          release: 0.076,
          q: 0.78,
          rev: 0.18,
        });
      hat(t, i % 2 ? 0.26 : 0.14, big && i === 5, i % 2 ? 0.42 : -0.27);
    }
  };
}
