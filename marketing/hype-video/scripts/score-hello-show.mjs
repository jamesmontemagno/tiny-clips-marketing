export function scoreHello({
  SR,
  BEAT,
  add,
  rnd,
  mtof,
  svf,
  drums,
  music,
  fx,
  reverbSend,
  kick,
  kickTimes,
  clap,
  hat,
  snareRoll,
  bassNote,
  crash,
  cues,
  song,
}) {
  const tau = Math.PI * 2;
  function sound(bus, b, duration, pan, wet, fn) {
    const first = Math.round(b * BEAT * SR);
    for (let j = 0; j < SR * duration; j++) {
      const t = j / SR,
        y = fn(t) * Math.min(1, t * 570, (duration - t) * 100);
      add(bus, first + j, y, pan);
      add(reverbSend, first + j, y * wet, pan);
    }
  }

  // Different sized resonators over one pitched source. The little pitch scoop and delayed
  // vibrato give the clay singers a voice without imitating speech or any regional accent.
  const vowels = [
    [780, 1190, 2550],
    [510, 888, 2510],
    [331, 2320, 2920],
    [350, 720, 2370],
  ];
  function sing({ i, at, n, v, len, gain }) {
    const pan = at >= cues.chorus ? ((i % 3) - 1) * 0.52 : [-0.15, 0.15, -0.15][i % 3];
    const size = [1.12, 1.22, 1.04, 0.9, 1.24, 1.14, 1, 1.17, 1.31][i];
    const f = mtof(n + (at >= cues.chorus ? (i - 4) * 0.025 : 0));
    const formants = vowels[v].map((hz) => hz * size);
    const harmonics = Array.from({ length: Math.floor(5500 / f) }, (_, j) => {
      const res = (k, width) => Math.exp(-(((f * (j + 1) - formants[k]) / width) ** 2));
      return (j === 0 ? 0.81 : 0.15 / (j + 1)) + 0.92 * res(0, 180) + 0.52 * res(1, 205) + 0.153 * res(2, 331);
    });
    const volume = (0.154 * gain) / Math.hypot(...harmonics);
    let phase = rnd() * tau;
    sound(music, at, BEAT * len + 0.17, pan, 0.18, (t) => {
      const envelope = (1 - Math.exp(-55 * t)) * Math.exp(-26 * Math.max(0, t - len * BEAT));
      const vibrato = Math.sin(2 * i + t * (33.7 + i * 0.27)) * 0.013 * Math.min(1, t * 2.8);
      phase += (tau * f * (1 - 0.17 * Math.exp(-48 * t) + vibrato)) / SR;
      const p = Math.cos(phase) * 2;
      let s0 = 0,
        s1 = Math.sin(phase),
        y = 0;
      for (const h of harmonics) {
        y += s1 * h;
        const next = s1 * p - s0;
        s0 = s1;
        s1 = next;
      }
      return volume * envelope * y;
    });
  }
  song.forEach(sing);

  function keys(b, n, g, pan, len = 0.15) {
    const w = tau * mtof(n);
    sound(
      music,
      b,
      len + 0.46,
      pan,
      0.2,
      (t) =>
        g * Math.sin(w * t + 1.47 * Math.sin(2 * w * t) * Math.exp(-23 * t)) * Math.exp(-t * 1.39 - 16 * Math.max(0, t - len))
    );
  }
  function pop(b, n, pan) {
    const w = tau * mtof(n);
    sound(fx, b, 0.5, pan, 0.18, (t) => 0.39 * Math.sin(w * t + 6.4 * Math.exp(-37 * t)) * Math.exp(-14 * t));
  }
  function tap(b, pan, gain = 1) {
    const filt = svf();
    sound(
      fx,
      b,
      0.13,
      pan,
      0.07,
      (t) => gain * (0.73 * filt(rnd(), 3212, 0.9, 'bp') + 0.28 * Math.sin(t * 6802)) * Math.exp(-52 * t)
    );
  }
  for (const [cue, n, pan] of [
    ['nine', 81, 0],
    ['lens', 83, 0.43],
    ['mark', 79, 0.41],
    ['record', 74, -0.31],
    ['zoom', 81, 0.4],
    ['gif', 76, -0.43],
    ['join', 73, 0.49],
    ['pick', 74, 0],
    ['reopen', 81, 0],
    ['chorus', 83, 0.16],
    ['end', 81, -0.2],
  ])
    pop(cues[cue], n, pan);
  tap(cues.shutter, -0.2, 1.55);
  tap(cues.shutter + 0.14, 0.09, 1.39);
  tap(cues.pick, -0.4);
  tap(cues.pick + 0.5, 0.38);
  tap(cues.quit, 0);
  for (const b of [cues.nine, 10, 28, cues.zoom, 46, cues.gif, cues.settings, cues.reopen, cues.chorus, cues.end]) {
    const filt = svf();
    sound(
      fx,
      b - 0.73,
      0.53,
      -0.34,
      0.2,
      (t) => 0.48 * filt(rnd(), 520 + 6020 * t, 1.49, 'bp') * Math.sin((Math.PI * t) / 0.53) ** 2
    );
    crash(b * BEAT, 0.67);
  }
  for (const b of [cues.join, cues.join + 2]) {
    for (let j = 0; j < 4; j++) keys(b + j * 0.38, [73, 76, 81, 76][j], 0.11, 0.28);
  }
  for (const b of [5, 27, 45, 75, 85]) snareRoll(b * BEAT, (b + 0.93) * BEAT, 0.11, 0.45);
  const D = [38, 54, 57, 62, 64],
    G = [31, 55, 59, 62, 66],
    Bm = [35, 54, 57, 59, 62],
    A = [33, 52, 57, 61, 64],
    Em = [40, 55, 59, 62, 64];
  const chords = [
    D,
    D,
    G,
    G,
    A,
    D,
    D,
    Em,
    Em,
    D,
    D,
    Bm,
    G,
    A,
    D,
    D,
    G,
    G,
    D,
    D,
    D,
    Bm,
    G,
    Bm,
    Bm,
    G,
    G,
    A,
    A,
    Em,
    A,
    A,
    D,
    G,
    Bm,
    Bm,
    G,
    A,
    Bm,
    Bm,
    G,
    A,
    A,
    D,
  ];
  function down(b, gain) {
    kick(b * BEAT, gain);
    kickTimes.push(b * BEAT);
  }
  function pair(b) {
    if (b >= 88) return;
    const [root, ...harmony] = chords[b / 2];
    if (b === 86) {
      down(b, 0.92);
      bassNote(b * BEAT, root, 0.62, 0.32);
      crash(b * BEAT, 0.96);
      harmony.forEach((n, i) => keys(b + i * 0.057, n, 0.076, i % 2 ? 0.41 : -0.52, 0.7));
      pop(cues.bow + 0.86, 86, 0);
      return;
    }
    const pause = b === cues.shutter || b === 70;
    const light = b >= cues.settings && b < cues.chorus;
    if (!pause) {
      down(b, 0.7);
      if (b % 4 === 2 && !light) down(b + 0.68, 0.48);
      clap((b + 1) * BEAT, light ? 0.83 : 1.26);
      sound(drums, b + 1, 0.34, -0.14, 0.14, (t) => 0.48 * Math.sin(1228 * t - 3 * Math.exp(-44 * t)) * Math.exp(-23 * t));
      for (let j = 0; j < 8; j++)
        hat((b + 0.25 * j + (j % 2) * 0.064) * BEAT, [0.17, 0.06, 0.36, 0.1][j % 4], j === 6 && b % 4 === 0, 0.42);
      bassNote(b * BEAT, root, 0.28, 0.45);
      if (!light) bassNote((b + 0.74) * BEAT, root + 12, 0.09, 0.36);
      bassNote((b + 1.18) * BEAT, root + (b % 4 ? 7 : 0), 0.138, 0.32);
      bassNote((b + 1.58) * BEAT, root + 12, 0.114, 0.36);
    }
    for (const [k, n] of harmony.entries()) {
      keys(b + 0.5 + k * 0.018, n, 0.05, -0.51, pause ? 0.38 : 0.1);
      if (!light && !pause) keys(b + 1.51 - k * 0.016, n, 0.045, 0.54);
    }
    if (b >= cues.chorus) harmony.forEach((n, j) => keys(b + j * 0.12, n + 12, 0.035, ((j % 2) - 0.5) * 1.18, 0.46));
  }
  return (bar) => {
    pair(bar * 4);
    pair(bar * 4 + 2);
  };
}
