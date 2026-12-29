export function scorePopOff({
  BEAT,
  SR,
  cues,
  drums,
  fx,
  music,
  reverbSend,
  add,
  mtof,
  rnd,
  svf,
  kick,
  kickTimes,
  clap,
  hat,
  snareRoll,
  bassNote,
  synthNote,
  impact,
  crash,
}) {
  const tau = 2 * Math.PI;
  const at = (b) => b * BEAT;
  function play(b, length, target, pan, room, note) {
    const offset = Math.round(at(b) * SR);
    for (let i = 0; i < length * SR; i++) {
      const t = i / SR;
      const s = note(t, t / length) * Math.min(1, 710 * t, 80 * (length - t));
      add(target, offset + i, s, pan);
      add(reverbSend, offset + i, s * room, pan);
    }
  }

  function horn(b, n, len, velocity = 1, slide = 0) {
    for (const [pan, transpose, volume] of [
      [-0.35, 0, 1],
      [0.25, 0.13, 0.71],
      [0.12, -12.04, 0.79],
    ]) {
      const f = mtof(n + transpose),
        d = at(len);
      let phase = rnd();
      play(b, d + 0.23, music, pan, 0.31, (t) => {
        const rise = 1 - Math.exp(-t * 64);
        const breathe = rise * (0.76 + 0.25 * Math.exp(-t * 12)) * Math.exp(-Math.max(0, t - d) * 32);
        const scoop = slide * Math.min(1, t / d) - 0.92 * (1 - rise) + 0.18 * Math.min(1, t * t * 3) * Math.sin(t * 32);
        phase += (tau * f * 2 ** (scoop / 12)) / SR;
        const buzz = 1.96 * breathe * velocity;
        return 0.074 * velocity * volume * breathe * (Math.sin(phase + buzz * Math.sin(phase)) + 0.4 * Math.sin(phase));
      });
    }
  }
  function whack(b, gain = 1, pan = 0) {
    const bp = svf();
    play(b, 0.39, drums, pan, 0.32, (t) => {
      const skin = Math.sin(tau * (209 * t + 0.8 * (1 - Math.exp(-44 * t))));
      return gain * (0.72 * skin * Math.exp(-t * 27) + bp(rnd(), 2460, 0.57, 'hp') * 0.64 * Math.exp(-t * 17));
    });
  }
  function hit(b, gain = 0.9) {
    kick(at(b), gain);
    kickTimes.push(at(b));
  }
  function key(b, pan = 0) {
    const bp = svf();
    play(
      b,
      0.12,
      fx,
      pan,
      0.09,
      (t) => Math.exp(-57 * t) * (0.49 * Math.sin(8280 * t + 2 * Math.sin(3812 * t)) + 0.8 * bp(rnd(), 2300, 1, 'bp'))
    );
  }
  function zip(b, len, pan, gain = 0.39) {
    const bp = svf();
    play(b, at(len), fx, pan, 0.16, (t, p) => gain * Math.sin(Math.PI * p) * bp(rnd(), 550 + 5400 * p, 0.88, 'bp'));
  }
  function ping(b, n, pan) {
    const w = tau * mtof(n);
    play(
      b,
      0.77,
      fx,
      pan,
      0.22,
      (t) => 0.24 * Math.exp(-5 * t) * Math.sin(w * t + Math.sin(w * 2.88 * t) * Math.exp(-25 * t))
    );
  }
  function press(b, len, pan) {
    zip(b - len, len, pan, 0.42);
    const gear = svf();
    play(b - len, at(len), fx, pan, 0.12, (t, p) => {
      const tooth = Math.exp(-((p * (14 - p * 6)) % 1) * 13);
      return tooth * (0.72 * gear(rnd(), 820, 1.8, 'bp') + 0.21 * Math.sin(1960 * t));
    });
    whack(b, 0.83, pan);
    key(b + 0.09, pan);
  }
  for (const [name, pan] of Object.entries({
    crop: -0.26,
    trim: 0.59,
    arrow: 0.34,
    redact: -0.7,
    find: 0.21,
    approve: 0.32,
    apply: 0.55,
    magnify: 0.28,
    select: -0.38,
    text: -0.69,
    pull: -0.16,
    copy: 0.51,
  }))
    key(cues[name], pan);
  for (const [name, pan] of [
    ['one', -0.23],
    ['two', 0.37],
    ['apply', -0.35],
    ['star', 0.22],
  ]) {
    zip(cues[name] - 0.51, 0.49, pan);
    whack(cues[name], 1.2, pan);
    play(cues[name], 0.36, fx, pan, 0.25, (t) => 0.52 * Math.sin(625 * t + 4.4 * Math.sin(4.5 * t)) * Math.exp(-12 * t));
  }
  for (const [name, n, pan] of [
    ['bend', 81, 0.17],
    ['approve', 76, 0.27],
    ['time', 81, -0.4],
    ['select', 79, -0.45],
    ['star', 86, 0.3],
    ['copy', 86, 0.51],
    ['url', 81, 0],
  ])
    ping(cues[name], n, pan);
  for (const [name, len] of [
    ['unfold', 0.96],
    ['route', 1.8],
    ['detail', 1.1],
    ['invite', 1.2],
  ])
    press(cues[name], len, 0.14);
  for (const cue of [cues.stage, cues.flat, cues.windows, cues.styles, cues.text, cues.press, cues.spread, cues.logo]) {
    zip(cue - 0.84, 1.01, -0.25);
    crash(at(cue), 0.83);
  }
  const tear = svf();
  play(cues.rip - 0.16, 0.48, fx, 0.45, 0.12, (t, p) => {
    const fiber = Math.abs(Math.sin(54 * t + 7 * p * p) + Math.sin(171 * t));
    return tear(rnd(), 1670 + 1560 * p, 0.88, 'bp') * fiber * 0.97 * (1 - p);
  });
  for (const b of [cues.question, cues.rip, cues.spread, cues.logo, cues.url]) impact(at(b), 0.49);

  // D minor brass call. The bend is a trombone glissando; the press uses wider-spaced hits of the same notes.
  for (const b of [0, cues.question, 12, 20, 52, 64, 76, cues.rip, cues.spread, cues.logo]) {
    horn(b, 62, 0.37);
    horn(b + 0.72, 69, 0.24);
    horn(b + 1, 72, b === cues.logo ? 0.63 : 0.83);
  }
  for (const [b, n, len] of [
    [2, 74, 0.8],
    [3.5, 72, 0.27],
    [4, 69, 0.48],
    [8, 74, 1.42],
    [9.5, 77, 0.25],
    [10, 74, 1.3],
    [16, 67, 0.46],
    [17, 72, 0.4],
    [18, 64, 0.7],
    [19.5, 60, 0.34],
    [cues.one, 65, 0.76],
    [cues.two, 69, 0.93],
    [26, 70, 0.33],
    [26.5, 69, 0.33],
    [27, 65, 0.52],
    [cues.arrow, 62, 0.95],
    [cues.bend, 69, 1],
    [34, 73, 0.71],
    [54, 74, 1.14],
    [56, 72, 0.83],
    [58.5, 77, 0.33],
    [cues.time, 74, 0.96],
    [60, 71, 0.72],
    [61, 67, 0.35],
    [62, 71, 0.92],
    [66, 65, 0.83],
    [68, 67, 0.48],
    [69, 72, 0.73],
    [70, 64, 0.62],
    [72, 67, 0.57],
    [cues.star, 74, 0.94],
    [75, 67, 0.37],
    [78, 74, 1.55],
    [80, 73, 0.66],
    [81, 69, 0.4],
    [82, 73, 0.32],
    [82.5, 76, 0.96],
    [88, 74, 1.42],
    [89.5, 77, 0.34],
    [90, 74, 1.32],
    [92, 79, 0.52],
    [93, 77, 0.33],
    [94, 74, 1.22],
    [cues.route, 62, 1.08],
    [cues.detail, 69, 1.22],
    [cues.invite, 72, 1.2],
    [108, 74, 1.03],
    [109.5, 77, 0.34],
    [110, 79, 0.7],
    [cues.url, 74, 2.05],
  ])
    horn(b, n, len, b >= 86 ? 1.13 : 0.94);
  horn(29.58, 62, cues.bend - 29.58, 0.78, 7);
  horn(cues.stage, 50, 0.68, 1.18, -5);
  const roots = [
    38, 38, 34, 38, 36, 38, 34, 38, 33, 38, 38, 36, 33, 38, 34, 31, 38, 36, 31, 38, 33, 38, 34, 31, 38, 38, 38, 31, 38,
  ];
  return (bar) => {
    const b = bar * 4;
    if (bar === 29) return;
    if (bar === 28) {
      hit(b);
      hit(cues.url);
      bassNote(at(cues.url), 38, at(2), 0.31);
      for (const n of [50, 57, 62, 65, 69])
        synthNote(music, at(cues.url), n, at(1.68), 0.075, (t) => 530 + 1850 * Math.exp(-t * 3), {
          attack: 0.032,
          release: 0.38,
          detune: 0.16,
          q: 0.68,
          rev: 0.42,
        });
      return;
    }
    // Leave two bare beats over the edge. The snare and ink return together when the canvas opens.
    if (bar === 21) {
      hit(cues.rip, 1.02);
      crash(at(cues.rip), 1.31);
      whack(b + 3);
      bassNote(at(cues.rip), 38, at(1.85), 0.36);
      return;
    }
    const root = roots[bar],
      stealth = bar >= 9 && bar <= 12,
      half = stealth || [5, 6, 24, 25].includes(bar);
    const cut = bar === 20;
    const kicks = half ? [0, 1.5, 3.25] : bar % 2 ? [0, 1.5, 2, 3.5] : [0, 2, 2.5];
    for (const d of kicks) hit(b + d, d === 0 || d === 2 ? 0.85 : 0.58);
    for (const d of half ? [2] : [1, 3]) {
      if ([cues.one, cues.apply, cues.detail, cues.route, cues.star].includes(b + d)) continue;
      whack(b + d, stealth ? 0.57 : 0.89);
      clap(at(b + d), stealth ? 0.23 : 0.61);
    }
    if ([2, 8, 12, 18, 20, 27].includes(bar)) snareRoll(at(b + 2.55), at(b + (cut ? 3.57 : 3.94)), 0.16, 0.59);
    const walk = [0, 0, 12, 7, 0, 0, 12, bar % 2 ? 7 : 10];
    for (let i = 0; i < (cut ? 7 : 8); i++) {
      const t = at(b + i * 0.5);
      hat(t, i % 2 ? 0.39 : 0.24, !stealth && i % 4 === 3, 0.41);
      if (!stealth || (i !== 1 && i !== 4)) bassNote(t, root + walk[i], at(i % 2 ? 0.33 : 0.41), i % 2 ? 0.29 : 0.4);
      if (i % 2 === 0 || (stealth && i !== 3 && i !== 7)) continue;
      for (const [j, offset] of [12, 19, 24].entries())
        synthNote(music, t + j * 0.008, root + offset, at(0.24), 0.09, (s) => 840 + 3700 * Math.exp(-s * 21), {
          attack: 0.006,
          release: 0.029,
          voices: 3,
          detune: 0.17,
          q: 0.66,
          pan: j % 2 ? -0.67 : 0.49,
          rev: 0.22,
        });
    }
  };
}
