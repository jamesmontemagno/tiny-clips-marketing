export function scoreNine({
  SR,
  BEAT,
  add,
  svf,
  rnd,
  mtof,
  kick,
  kickTimes,
  impact,
  clap,
  hat,
  snareRoll,
  crash,
  synthNote,
  bassNote,
  drums,
  fx,
  music,
  reverbSend,
  cues,
}) {
  const at = (b) => b * BEAT,
    turn = 2 * Math.PI;
  function hit(target, b, sec, room, pan, make) {
    const start = Math.round(SR * at(b));
    for (let n = 0; n < sec * SR; n++) {
      const t = n / SR,
        p = t / sec;
      const y = make(t, p) * Math.min(1, 1350 * t, 48 * (sec - t));
      const side = typeof pan === 'number' ? pan : pan(p);
      add(target, start + n, y, side);
      add(reverbSend, start + n, y * room, side);
    }
  }
  function chime(b, n, g, pan) {
    const f = turn * mtof(n);
    hit(fx, b, 2.6, 0.36, pan, (t) => {
      const p = t * f;
      return (
        g *
        Math.exp(-2.86 * t) *
        (Math.sin(p) + 0.48 * Math.sin(p * 2.011) * Math.exp(-3 * t) + 0.52 * Math.cos(p * 5.063) * Math.exp(-37 * t))
      );
    });
  }
  function click(b, pan, g = 0.93) {
    const filter = svf();
    hit(
      fx,
      b,
      0.138,
      0.12,
      pan,
      (t) =>
        g * Math.exp(-88 * t) * (0.34 * Math.sin(t * 3563 + 1.83 * Math.sin(t * 7244)) + 0.64 * filter(rnd(), 2840, 1, 'bp'))
    );
  }
  function glide(b, length, g, dir = 1) {
    const band = svf();
    let angle = 0;
    hit(
      fx,
      b,
      at(length),
      0.21,
      (p) => dir * (p - 0.5) * 1.47,
      (t, p) => {
        angle += (turn * (682 - 347 * p + 78 * Math.sin(turn * p))) / SR;
        const crest = Math.sin(Math.PI * p) ** 2;
        return g * crest * (0.31 * band(rnd(), 393 + 2815 * crest, 0.83, 'bp') + 0.042 * Math.sin(angle));
      }
    );
  }
  function flick(b, dir) {
    const cut = svf();
    hit(
      fx,
      b,
      0.36,
      0.28,
      (p) => dir * (0.12 + p * 0.46),
      (t, p) =>
        cut(rnd(), 1680 + 2670 * p, 0.74, 'bp') *
        0.49 *
        Math.sin(Math.PI * p) *
        (1 - p) *
        (0.52 + 0.48 * Math.sin(122 * p * p))
    );
    click(b + 0.73, 0.42 * dir);
  }
  function tom(b, n, g, pan) {
    const f = turn * mtof(n),
      lp = svf();
    hit(drums, b, 0.93, 0.23, pan, (t) => {
      const p = t * f + (1 - Math.exp(-21 * t)) * 5;
      return (
        g *
        (Math.exp(-6.86 * t) * Math.tanh(Math.sin(p) + 0.39 * Math.sin(p * 1.513)) +
          0.48 * Math.exp(-28 * t) * lp(rnd(), 3820, 1, 'lp'))
      );
    });
  }
  function bassDrum(b, g) {
    kick(at(b), g);
    kickTimes.push(at(b));
  }
  function lead(b, n, len, g, brass = false) {
    const length = at(len);
    for (const side of [-1, 1]) {
      const f = mtof(n + side * 0.077) * turn,
        start = rnd() * turn;
      hit(music, b, length + 0.7, 0.4, side * 0.48, (t) => {
        const air =
          (1 - Math.exp(-t * 24)) *
          (0.84 + 0.16 * Math.sin(Math.PI * Math.min(t / length, 1))) *
          Math.exp(-Math.max(0, t - length) * 9.5);
        const note = start + f * t + 1.65 * Math.exp(-26 * t) + (0.1 + Math.min(0.44, t * 0.68)) * Math.cos(t * 34 + side);
        return g * air * (Math.sin(note + (brass ? 1.67 : 0.52) * air * Math.sin(note)) + 0.14 * Math.cos(2 * note));
      });
    }
    synthNote(music, at(b), n, length, 0.96 * g, (t) => 1192 + 916 * Math.exp(-t * 4), {
      q: 0.59,
      attack: 0.07,
      release: 0.148,
      voices: 4,
      detune: 0.251,
      pan: brass ? 0.28 : -0.17,
      rev: 0.47,
    });
  }

  // Paper, then two cabin bells. The airport chime grows a note in each city;
  // the same pitches mark the nine lights on the orbit in the reprise.
  flick(0.03, -1);
  chime(0.12, 79, 0.223, -0.2);
  chime(1.25, 74, 0.225, 0.21);
  flick(cues.fold - 0.66, 1);
  flick(cues.fold + 0.21, -1);
  glide(cues.lift, 3.6, 1.24);
  for (const [i, { at: b, pitch, note }] of cues.stops.entries()) {
    glide(b - 0.66, 1.22, 0.86, i % 2 ? -1 : 1);
    click(b + cues.arrival, -0.49);
    chime(b + cues.arrival, pitch, 0.268, -0.38);
    lead(b + cues.arrival, pitch, 1.83, 0.06);
    const gap = i < 8 ? cues.stops[i + 1].note - note : 1.8;
    const pan = 0.39 * Math.cos((i * turn) / 6);
    chime(note, pitch, 0.24, pan);
    lead(note, pitch, gap * 0.9, note < cues.reprise ? 0.035 : 0.073);
    if (note >= cues.reprise) lead(note, pitch - 12, gap * 0.83, 0.061, true);
  }
  for (const [name, pan] of Object.entries({
    click: -0.4,
    menu: 0.45,
    freeze: 0.25,
    lens: 0,
    arrow: 0.13,
    tray: 0.54,
    studio: 0.61,
    zoom: -0.24,
    gif: -0.3,
    loop: -0.28,
    home: 0.39,
  }))
    click(cues[name], pan);
  click(26.36, 0.67);
  click(cues.freeze + 0.16, -0.22, 1.18);
  chime(cues.lens, 81, 0.16, 0.02);
  chime(cues.zoom, 81, 0.156, -0.22);
  for (const b of [cues.roll, cues.loop, cues.loop + 3]) {
    glide(b + 0.7, 1.51, 0.92, -1);
    chime(b + 1.98, 86, 0.136, 0.18);
  }
  for (const b of [49.64, cues.bridge]) glide(b - 0.6, 1.53, 1.28);
  glide(cues.climb - 0.73, 1.69, 1.32);
  glide(cues.dock - 1, 2.89, 1.11);
  flick(cues.home - 0.54, 1);
  chime(cues.home, 79, 0.22, 0.43);
  for (const b of [12, 36, 60, cues.reprise, cues.nine, 96]) {
    crash(at(b), 0.92);
    impact(at(b), 0.48);
  }
  for (const b of [10, 34, 58, 82, 92]) snareRoll(at(b), at(b + 1.8), 0.11, 0.59);
  for (const [b, n, len] of [
    [7, 62, 0.49],
    [7.5, 66, 0.4],
    [8, 67, 2],
    [10, 69, 1.6],
    [15, 71, 0.68],
    [16, 69, 0.74],
    [20, 78, 0.73],
    [21, 74, 1],
    [25, 74, 0.66],
    [26, 71, 0.69],
    [30, 69, 1.65],
    [32, 62, 1.71],
    [34, 69, 1.75],
    [39, 74, 0.56],
    [40, 76, 0.64],
    [44.5, 71, 0.79],
    [45.5, 74, 0.73],
    [49, 76, 1.64],
    [51, 72, 1],
    [53, 69, 1],
    [54.5, 73, 1.45],
    [56, 74, 2.32],
    [58.75, 78, 0.93],
    [63, 79, 0.84],
    [64, 76, 0.72],
    [68, 76, 0.71],
    [69, 74, 0.91],
    [73, 74, 1.1],
    [74.5, 71, 0.91],
    [76, 67, 1.6],
    [78, 71, 1.56],
    [80, 69, 1.48],
    [82, 74, 1.38],
    [96, 83, 1.45],
    [97.5, 81, 0.44],
    [98, 79, 2.36],
    [101, 74, 1.87],
    [103, 79, 1.3],
  ]) {
    lead(b, n, len, b < 95 ? 0.049 : 0.064);
    if (b >= 95) lead(b, n - 12, len * 0.9, 0.054, true);
  }
  const G = [31, 50, 55, 59, 62],
    D = [38, 50, 54, 57, 62],
    Em = [40, 52, 55, 59, 64],
    C = [36, 52, 55, 60, 62],
    Bm = [35, 50, 54, 59, 62],
    Am = [33, 52, 55, 57, 60],
    A = [33, 52, 57, 61, 64];
  const chords = [G, D, C, G, D, D, Em, Am, D, Em, C, G, C, A, D, Am, D, D, G, C, D, null, Em, D, G, C, G];
  return (bar) => {
    const b = 4 * bar;
    if (b === cues.orbit) return;
    if (bar === 26) {
      tom(b, 43, 0.72, 0);
      bassNote(at(b), 31, 0.52, 0.32);
      for (const n of G.slice(1))
        synthNote(music, at(b), n, 0.47, 0.094, (t) => 1600 * Math.exp(-2 * t) + 331, {
          attack: 0.036,
          release: 0.28,
          voices: 4,
          q: 0.61,
          rev: 0.5,
        });
      return;
    }
    const [root, ...notes] = chords[bar];
    const end = b === 24 ? 2.91 : b === 80 ? 3.12 : 4;
    const light = bar < 2 || b === 28 || b === 52 || b === 76,
      big = b >= cues.reprise;
    for (const [j, n] of notes.entries())
      synthNote(
        music,
        at(b),
        n,
        at(end - 0.54),
        big ? 0.086 : 0.051,
        (t) => 550 + (big ? 1820 : 780) * Math.sin(Math.min(Math.PI, t * 2)),
        { attack: 0.187, release: 0.25, detune: 0.177, voices: 4, pan: j % 2 ? 0.54 : -0.49, q: 0.66, rev: 0.46 }
      );
    if (bar === 0) return;
    for (const t of light ? [0, 2] : [0, 1.5, 2.5]) bassDrum(b + t, t === 0 ? 0.9 : 0.55);
    tom(b + 0.028, root + 12, big ? 0.64 : 0.35, -0.4);
    tom(b + 2, root + 19, light ? 0.46 : 0.69, 0.26);
    if (!light) clap(at(b + 2), 0.77);
    if (big) tom(b + 3.5, root + 14, 0.55, 0.16);
    bassNote(at(b), root, at(1.26), 0.34);
    bassNote(at(b + 1.5), root, at(end - 1.68), 0.36);
    for (let i = 0; i < Math.floor(end * 2); i++) {
      const beat = b + i * 0.5,
        accent = i % 3 === 0;
      hat(at(beat), light ? 0.121 : i % 2 ? 0.29 : 0.15, i === 7, -0.42);
      const n = notes[[0, 2, 1, 3, 0, 1, 3, 2][i]];
      synthNote(
        music,
        at(beat),
        n + (big ? 12 : 0),
        at(accent ? 0.38 : 0.23),
        accent ? 0.116 : 0.074,
        (t) => 1084 + 2259 * Math.exp(-12 * t),
        { attack: 0.018, release: 0.063, voices: 4, detune: 0.18, q: 0.66, pan: i % 2 ? -0.64 : 0.65, rev: 0.29, send: 0.07 }
      );
      if (accent && !light)
        synthNote(music, at(beat), root + 12, at(0.316), 0.14, (t) => 562 + 1130 * Math.exp(-t * 9), {
          attack: 0.013,
          release: 0.054,
          detune: 0.21,
          q: 0.65,
          pan: -0.29,
          rev: 0.2,
        });
    }
  };
}
