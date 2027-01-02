export function scoreIcon({
  SR,
  BEAT,
  cues,
  add,
  svf,
  mtof,
  rnd,
  music,
  fx,
  drums,
  reverbSend,
  kickTimes,
  kick,
  snareRoll,
  bassNote,
  synthNote,
  impact,
  crash,
}) {
  const at = (b) => b * BEAT,
    tau = Math.PI * 2;
  function strike(b, sec, track, room, pan, sample) {
    const first = Math.round(at(b) * SR);
    for (let i = 0; i < sec * SR; i++) {
      const t = i / SR,
        v = sample(t, t / sec) * Math.min(1, t * 1400, (sec - t) * 52);
      add(track, first + i, v, pan);
      add(reverbSend, first + i, v * room, pan);
    }
  }
  function tick(b, g, pan) {
    const bp = svf();
    strike(b, 0.16, fx, 0.12, pan, (t) => {
      const brass = Math.sin(t * 7514 + 3.16 * Math.sin(t * 11381)) * Math.exp(-t * 96);
      return (
        g *
        (0.55 * brass +
          0.5 * bp(rnd(), 4720, 1.53, 'bp') * Math.exp(-t * 118) +
          0.39 * Math.sin(2336 * t) * Math.exp(-73 * t))
      );
    });
  }
  function wind(b, len, teeth, g, from, to) {
    for (let i = 0; i < teeth; i++) {
      const p = (i + 0.42) / teeth,
        pos = Math.acos(1 - 2 * p) / Math.PI;
      tick(b + pos * len, (0.75 + 0.25 * Math.cos(Math.PI * i)) * g, from + (to - from) * pos);
    }
  }
  function glass(b, n, g, pan) {
    const f = mtof(n) * tau;
    strike(
      b,
      2.3,
      fx,
      0.36,
      pan,
      (t) =>
        g *
        0.2 *
        Math.exp(-t * 2.93) *
        (Math.sin(t * f) * (1 + 0.14 * Math.cos(t * 15)) +
          0.41 * Math.sin(t * f * 3.99) * Math.exp(-t * 17) +
          0.057 * Math.sin(t * f * 6.218) * Math.exp(-t * 12))
    );
  }
  function sweep(end, len, g, pan) {
    const bp = svf();
    strike(end - len, at(len), fx, 0.22, pan, (t, p) => g * p * p * bp(rnd(), 420 + 4780 * p * p, 0.75, 'bp'));
  }
  function drum(b, n, g, pan = 0) {
    const tone = tau * mtof(n),
      bp = svf();
    strike(b, 0.92, drums, 0.24, pan, (t) => {
      const p = t * tone + 6.3 * (1 - Math.exp(-31 * t));
      return (
        g *
        (Math.exp(-6.82 * t) * Math.tanh(Math.sin(p) + 0.53 * Math.sin(p * 1.512)) +
          0.6 * Math.exp(-32 * t) * bp(rnd(), 2100, 1.2, 'bp'))
      );
    });
  }
  function thud(b, n, g = 1) {
    kick(at(b), 0.68 * g);
    kickTimes.push(at(b));
    drum(b + 0.032, n + 12, g * 0.46, -0.32);
  }
  function cello(b, n, len, g, pan) {
    synthNote(music, at(b), n, at(len), g, (t) => 570 + 2700 * Math.exp(-t * 13), {
      attack: 0.03,
      release: 0.068,
      q: 0.67,
      detune: 0.16,
      voices: 4,
      pan,
      rev: 0.33,
    });
  }
  function legato(b, n, len, g, strings = false) {
    for (const [pan, bend] of [
      [-0.47, -0.06],
      [0.51, 0.092],
    ]) {
      const p0 = rnd() * tau,
        duration = at(len),
        pitch = tau * mtof(n + bend);
      strike(b, duration + 0.75, music, 0.41, pan, (t) => {
        const u = Math.min(t / duration, 1);
        const env =
          (1 - Math.exp(-t * 25)) * (0.88 + 0.25 * Math.sin(Math.PI * u)) * Math.exp(-Math.max(0, t - duration) * 9);
        const phase = p0 + t * pitch + Math.sin(t * 32 + p0) * Math.min(1, t * 2) * 0.62;
        const tone = strings
          ? Math.sin(phase + 0.96 * env * Math.sin(phase))
          : 0.76 * Math.sin(phase + 1.46 * env * Math.sin(phase)) + 0.41 * Math.sin(phase);
        return g * env * tone;
      });
    }
    synthNote(music, at(b), n, at(len), g * 0.87, (t) => 1780 + 910 * Math.sin(Math.min(2.6, t * 5.3)), {
      voices: 5,
      attack: 0.077,
      release: 0.22,
      detune: 0.22,
      q: 0.64,
      pan: strings ? 0.31 : -0.28,
      rev: 0.45,
    });
  }

  for (const [name, pan] of Object.entries({
    tick: 0,
    menu: 0.18,
    screenshot: 0.45,
    screen: 0,
    window: 0.28,
    region: -0.28,
    styles: -0.1,
    style: 0,
    lens: 0.67,
    arrow: 0.58,
    callout: 0.23,
    more: 0.68,
    pin: 0.58,
    reference: 0.71,
    directGif: -0.52,
    video: -0.37,
    production: -0.22,
    tray: 0.52,
    studio: 0.56,
    webcam: 0.26,
    record: 0.69,
    take: 0.68,
    stop: 0.56,
    grab: 0.65,
    reveal: -0.13,
    zoom: -0.11,
    aim: 0.49,
    import: 0.36,
    apply: 0.48,
    wind: 0.36,
    export: 0.22,
    highlight: 0.64,
    gif: 0.69,
    join: -0.26,
    last: 0.45,
  }))
    tick(cues[name], name === 'zoom' ? 0.5 : 0.95, pan);
  tick(cues.shutter, 1.35, 0.49);
  tick(cues.shutter + 0.15, 1.2, -0.11);
  wind(cues.iris, 1.44, 21, 0.57, -0.63, 0.63);
  wind(cues.grab, cues.reveal - cues.grab, 21, 0.46, 0.66, -0.23);
  for (const b of [cues.take, cues.wind]) wind(b, 1.78, 24, 0.54, 0.52, 0.23);
  wind(cues.spool, 4.4, 47, 0.62, -0.6, 0.56);
  tick(cues.close, 1.16, 0);
  for (const [cue, n, pan] of [
    ['eye', 74, 0],
    ['style', 82, 0.16],
    ['lens', 79, 0.46],
    ['callout', 81, 0.05],
    ['pin', 82, -0.49],
    ['loupe', 79, 0.08],
    ['directGif', 74, -0.32],
    ['video', 79, 0.04],
    ['production', 82, 0.54],
    ['webcam', 82, -0.53],
    ['reveal', 79, 0.58],
    ['aim', 82, 0.47],
    ['apply', 81, 0.5],
    ['fly', 86, 0],
    ['highlight', 79, 0.47],
    ['close', 81, 0],
  ])
    glass(cues[cue], n, 1, pan);
  for (const [cue, len, g] of [
    ['dive', 2, 0.5],
    ['eye', 1.5, 0.52],
    ['shutter', 1.3, 0.41],
    ['loupe', 1.4, 0.57],
    ['record', 1.4, 0.35],
    ['pause', 0.86, 0.24],
    ['aim', 1.2, 0.26],
    ['fly', 2.7, 0.65],
    ['spool', 1, 0.35],
    ['close', 2, 0.49],
    ['name', 1.21, 0.44],
  ])
    sweep(cues[cue], len, g, -0.23);
  for (const b of [cues.dive, cues.eye, cues.loupe, cues.reveal, cues.fly, cues.return, cues.name])
    impact(at(b), b === cues.fly ? 0.85 : 0.47);
  for (const b of [cues.directGif, cues.video, cues.production]) wind(b - 0.46, 0.53, 7, 0.46, -0.3, 0.21);
  for (const b of [4, 12, 28, 36, 44, 52, 62, 74, 90, 98, 110, 114, 118, 134, 138])
    crash(at(b), b === cues.fly ? 1.36 : 0.64);

  // The watch chimes D-G-B flat; the coda answers in major.
  for (const b of [1, 25, 79, cues.join, cues.join + 2, cues.join + 4, 143]) {
    glass(b, 74, 0.92, -0.47);
    glass(b + 0.5, 79, 0.88, 0.08);
    glass(b + 1.25, b === 143 ? 83 : 82, 0.75, 0.51);
  }
  for (const [b, n, len] of [
    [4, 55, 1.5],
    [5.5, 62, 0.48],
    [6, 65, 1.8],
    [8, 67, 2.86],
    [10.95, 65, 0.94],
    [16, 65, 1.28],
    [18, 69, 1.5],
    [20.5, 66, 2.33],
    [28, 62, 1.42],
    [29.5, 67, 0.44],
    [30, 70, 1.47],
    [31.5, 69, 0.45],
    [32, 67, 2.3],
    [34.5, 70, 0.91],
    [35.5, 72, 0.45],
    [36, 74, 1.29],
    [37.5, 72, 0.41],
    [38, 69, 1.7],
    [40, 70, 0.89],
    [41.5, 65, 0.48],
    [42, 62, 1.9],
    [44, 67, 1.84],
    [46, 70, 1.49],
    [48, 67, 2.4],
    [50.5, 63, 1.08],
    [cues.directGif, 62, 1.1],
    [54, 62, 1.1],
    [cues.video, 67, 2.26],
    [58.5, 69, 1.02],
    [cues.production, 70, 1.29],
    [62, 55, 1.42],
    [63.5, 62, 0.45],
    [64, 65, 1.87],
    [66, 67, 2.74],
    [69, 70, 1],
    [70, 69, 1.86],
    [72, 62, 1.6],
    [74, 67, 2.9],
    [86, 62, 1.5],
    [87.5, 67, 0.48],
    [88, 70, 1.9],
    [90, 72, 3.4],
    [94, 67, 2.83],
    [98, 70, 1.35],
    [99.5, 67, 0.49],
    [100, 65, 1.6],
    [102, 69, 2.93],
    [105, 72, 0.89],
    [106, 69, 1.3],
    [cues.fly, 74, 2.81],
    [113, 72, 0.44],
    [113.5, 74, 0.46],
    [114, 79, 3.42],
    [117.5, 77, 0.47],
    [118, 74, 2.33],
    [120.5, 72, 1.4],
    [122, 67, 3.36],
    [134, 62, 1.4],
    [135.5, 66, 0.49],
    [136, 69, 1.23],
    [138, 71, 1.88],
    [140, 74, 1.9],
    [142, 67, 2.95],
  ]) {
    const high = (b >= cues.fly && b < 124) || b >= cues.name;
    legato(b, n, len, high ? 0.068 : 0.052, true);
    if (high || b < 11) legato(b, n - 12, len * 0.95, 0.056);
  }
  const gm = [31, 50, 55, 58, 62],
    eb = [39, 51, 55, 58, 67],
    bb = [34, 53, 58, 62, 65],
    f = [29, 53, 57, 60, 65],
    cm = [36, 51, 55, 60, 67],
    d = [38, 50, 54, 57, 62],
    major = [31, 50, 55, 59, 62];
  // Two beats on the final detent; the rest of the band enters together at beat 62.
  const chords = [
    gm,
    gm,
    eb,
    bb,
    f,
    d,
    gm,
    gm,
    eb,
    f,
    bb,
    eb,
    cm,
    gm,
    eb,
    bb,
    gm,
    eb,
    d,
    gm,
    gm,
    gm,
    gm,
    cm,
    eb,
    bb,
    f,
    f,
    bb,
    eb,
    bb,
    cm,
    gm,
    gm,
    d,
    major,
    major,
  ];
  return (bar) => {
    const b = bar * 4 - (bar > 15 ? 2 : 0);
    if (b >= 146 || b === 82) return;
    const [root, ...notes] = chords[bar];
    if (b === cues.production) {
      thud(b, root);
      bassNote(at(b), root, at(1.56), 0.34);
      snareRoll(at(b + 0.5), at(b + 2), 0.19, 0.64);
      return;
    }
    const sparse = [0, 24, 48, 78, 86, 126, 130, 142].includes(b);
    const wide = (b >= cues.fly && b < 126) || b >= cues.name;
    for (const [j, n] of notes.entries())
      synthNote(
        music,
        at(b + (bar === 0 ? 1 : 0)),
        n,
        at(sparse ? 2 : 3.34),
        wide ? 0.081 : 0.048,
        (t) => 620 + 810 * Math.sin(Math.min(Math.PI, t * 1.4)),
        { attack: 0.28, release: 0.265, voices: 4, detune: 0.16, q: 0.67, pan: j % 2 ? -0.51 : 0.56, rev: 0.32 }
      );
    if (sparse) {
      if (![0, 24, 78].includes(b)) drum(b, root + 12, 0.6);
      if ([0, 48, 130].includes(b)) snareRoll(at(b + 2.4), at(b + 4), 0.17, 0.57);
      return;
    }
    const stop = [20, 44, 74, 106, 134].includes(b) ? 3.27 : 4;
    thud(b, root);
    thud(b + (wide ? 1.5 : 2.5), root, 0.76);
    if (wide) thud(b + 3, root, 0.59);
    drum(b + 2, root + 24, 0.71, 0.24);
    drum(b + 2.05, root + 19, 0.54, -0.42);
    bassNote(at(b), root, at(1.44), 0.34);
    bassNote(at(b + 1.52), root, at(stop - 1.6), 0.31);
    for (let j = 0; j < stop * 4; j++) {
      const k = b + j / 4,
        strong = [0, 3, 6, 8, 11, 14].includes(j);
      tick(k, j % 2 ? 0.094 : 0.17, j % 2 ? -0.61 : 0.65);
      if (strong) cello(k, root + 12, 0.31, 0.154, -0.31);
      if (j % 2 === 0 || strong || b === cues.play)
        cello(
          k,
          notes[[0, 1, 3, 2, 1, 2, 3, 1][j % 8]] + (wide ? 12 : 0),
          strong ? 0.27 : 0.16,
          strong ? 0.081 : 0.065,
          0.42
        );
    }
    if ([32, 40, 70, 94, 106, 122, 134].includes(b)) snareRoll(at(b + 2.12), at(b + stop), 0.14, 0.63);
  };
}
