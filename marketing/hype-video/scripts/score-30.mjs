// Lift. A bar of the 3.0 arrangement on the hype project's existing synth, send and drum buses.
const harmony = {
  A: [33, 52, 57, 61, 64, 71],
  'A/C#': [37, 52, 57, 61, 64, 69],
  D: [38, 50, 57, 61, 64, 66],
  E: [40, 52, 56, 59, 64, 66],
  'E/G#': [32, 52, 56, 59, 64, 71],
  Bm: [35, 50, 57, 59, 62, 66],
  'F#m': [30, 49, 57, 61, 64, 68],
};
const progression = [
  'A',
  'A',
  'D',
  'E',
  'D',
  'A/C#',
  'F#m',
  'E',
  'D',
  'A',
  'F#m',
  'E',
  'Bm',
  'E',
  'F#m',
  'E/G#',
  'A',
  'E/G#',
  'F#m',
  'D',
  'D',
  'A/C#',
  'Bm',
  'E',
  'D',
  'A/C#',
  'F#m',
  'E',
  'D',
  'E',
  'A',
  'A',
];
const tune = {
  A: [69, 73, 76, 83, 81],
  'A/C#': [73, 71, 69, 64, 71],
  D: [69, 73, 76, 78, 76],
  'F#m': [69, 73, 76, 80, 78],
  E: [73, 71, 68, 64, 68],
  'E/G#': [76, 73, 71, 68, 71],
  Bm: [69, 71, 74, 78, 76],
};

// Re-orchestrate the opening, two lifts and the resolved chord for a 25-second preview.
const shortBars = [0, 4, 5, 6, 7, 8, 14, 15, 16, 17, 29, 30];
export const storeTempo = { bars: shortBars.length, bpm: 115.2 };

export function lift({
  store,
  SR,
  BEAT,
  add,
  rnd,
  svf,
  mtof,
  drums,
  music,
  fx,
  reverbSend,
  delaySend,
  kickTimes,
  kick,
  clap,
  hat,
  snareRoll,
  bassNote,
  synthNote,
  crash,
  impact,
}) {
  const angular = Math.PI * 2;

  function mallet(beat, note, gain, pan = 0, decay = 0.44, target = music) {
    const start = Math.round(beat * BEAT * SR),
      frequency = mtof(note);
    for (let i = 0; i < SR * decay * 6; i++) {
      const t = i / SR,
        a = angular * t * frequency;
      const mod = Math.sin(a * 2.01) * (0.18 + 1.67 * Math.exp(-t * 31));
      const tone = Math.sin(a + mod) + 0.27 * Math.sin(a * 2.002) + 0.175 * Math.sin(a * 4.03) * Math.exp(-t * 9);
      const v = gain * tone * Math.min(1, t / 0.0025) * Math.exp(-t / decay);
      add(target, start + i, v, pan);
      add(delaySend, start + i, v * (target === music ? 0.28 : 0.13), pan);
      add(reverbSend, start + i, v * 0.61, -pan * 0.47);
    }
  }
  function tap(beat, pan, gain = 1) {
    const start = Math.round(beat * BEAT * SR),
      filter = svf();
    for (let i = 0; i < SR * 0.12; i++) {
      const t = i / SR;
      const key = 0.34 * Math.exp(-t * 162) * Math.sin(angular * (506 * t + 1.2 * (1 - Math.exp(-83 * t))));
      const edge = Math.exp(-t * 262) + (t > 0.039 ? 0.61 * Math.exp(-(t - 0.039) * 191) : 0);
      const s = gain * (filter(rnd(), 3460, 1.35, 'bp') * edge * 0.49 + key);
      add(fx, start + i, s, pan);
      add(reverbSend, start + i, 0.22 * s);
    }
  }
  function rush(beat, duration, gain, dir) {
    const start = Math.round((beat * BEAT - duration * 0.63) * SR),
      left = svf(),
      right = svf();
    for (let i = 0; i < SR * duration; i++) {
      const p = i / (SR * duration);
      const f = Math.sin(p * Math.PI) ** 2,
        scope = Math.min(1, (1 - p) * 2.6);
      const hz = 155 + 1182 * f * p * scope;
      const low = left(rnd(), hz, 0.85, 'bp');
      const high = right(rnd(), 0.74 * hz + 3920 * f * p, 1.2, 'bp');
      const v = (low + 0.21 * high) * gain * f * f;
      add(fx, start + i, v, (1 - 2 * p) * dir * 0.94);
      add(reverbSend, start + i, 0.46 * v);
    }
  }
  function thump(beat, gain) {
    kick(beat * BEAT, gain);
    kickTimes.push(beat * BEAT);
  }
  function backbeat(beat, gain) {
    clap(beat * BEAT + 0.011, gain * 0.66);
    synthNote(drums, beat * BEAT, 54, 0.019, 0.22 * gain, () => 1800, {
      attack: 0.001,
      release: 0.043,
      waveform: 'triangle',
      voices: 1,
      rev: 0.34,
    });
  }
  function soundDesign() {
    // Beat numbers match the clicks, swipes and editorial accents in the picture.
    for (const [beat, pan] of [
      [9.2, -0.45],
      [9.65, 0.45],
      [14.7, 0],
      [20, 0],
      [26, -0.3],
      [28, -0.16],
      [31.5, -0.1],
      [33.25, -0.14],
      [37.15, 0],
      [39.25, -0.12],
      [44, -0.28],
      [52, 0.37],
      [64, 0.09],
      [72.5, 0.34],
      [82, -0.23],
      [84, 0.32],
      [91.5, 0.37],
      [92.8, 0.28],
      [100.75, 0.24],
    ])
      tap(beat, pan);
    for (const beat of [89.4, 89.51, 89.78, 89.96, 90.31, 90.56]) tap(beat, 0, 0.37);
    const swings = [
      1.94, 8, 15.97, 24.52, 31.28, 33.74, 39.95, 43, 48, 55.75, 60.78, 64.65, 69.89, 75.45, 88, 96, 104, 115.42, 117.36,
    ];
    swings.forEach((beat, i) => rush(beat, i === 2 || i === 9 || i === 17 ? 1.15 : 0.63, 0.54, i % 2 ? 1 : -1));
    for (const [beat, key] of [
      [20.02, 83],
      [20.21, 88],
      [35.12, 81],
      [39.25, 81],
      [44.04, 83],
      [65.52, 76],
      [66.82, 81],
      [68.12, 83],
      [82, 81],
      [84, 85],
      [100.75, 81],
      [101.02, 88],
    ]) {
      mallet(beat, key, 0.126, 0, 0.154, fx);
    }
    for (const beat of [72.51, 92.81]) {
      [80, 83, 88, 92, 95].forEach((note, i) =>
        mallet(beat + 0.11 * i, note, 0.115 - 0.015 * i, i % 2 ? -0.49 : 0.55, 0.138, fx)
      );
    }
    [104, 105.51, 105.98, 106.87, 107.31].forEach((beat, i) => {
      mallet(beat, [69, 73, 76, 78, 81][i], 0.19, [0, -0.29, 0.29, -0.55, 0.55][i], 0.2, fx);
    });
    const filter = svf();
    const start = Math.round(80 * BEAT * SR);
    for (let i = 0; i < 2.5 * BEAT * SR; i++) {
      const t = i / SR,
        p = t / BEAT;
      const bed = 0.22 * filter(rnd(), 870 + p * 630, 0.9, 'lp');
      add(fx, start + i, bed * Math.min(1, p * 4, (2.5 - p) * 2.2));
    }
    for (const beat of [0, 16, 56, 64, 80, 96, 104, 116, 120])
      impact(beat * BEAT, beat === 0 || beat === 56 || beat === 120 ? 0.64 : 0.32);
    for (const beat of [16, 32, 48, 64, 96]) crash(beat * BEAT, 0.68);
    for (const beat of [16, 56, 64, 96]) snareRoll((beat - 1.5) * BEAT, (beat - 0.3) * BEAT, 0.12, 0.5);
  }
  if (store) {
    for (const beat of [11, 20, 26, 32, 43]) rush(beat, 0.52, 0.34, 1);
    for (const beat of [0, 12, 26, 32, 44]) impact(beat * BEAT, 0.39);
    for (const beat of [1, 6, 28, 30, 38]) tap(beat, beat < 11 ? -0.16 : 0.28, 0.66);
    [76, 80, 83, 88].forEach((note, i) => mallet(38 + i * 0.13, note, 0.09, 0.36 - i * 0.2, 0.16, fx));
    snareRoll(30.75 * BEAT, 31.75 * BEAT, 0.14, 0.46);
  } else {
    soundDesign();
  }

  return (index) => {
    const bar = store ? shortBars[index] : index;
    if (bar === 31) return;
    const b = index * 4;
    const chord = progression[bar],
      [root, ...notes] = harmony[chord];
    const main = (bar >= 4 && bar < 14) || (bar >= 16 && bar < 20) || (bar >= 24 && bar <= 28);
    const bright = main && bar >= 16;
    const stop = [13, 19, 28].includes(bar);
    const last = bar === 30;

    const buildup = [3, 13, 15, 23, 29].includes(bar);
    const filter = (t) =>
      (bright ? 1330 : main ? 741 : bar === 20 ? 342 : 624) + 359 * Math.sin(t * 0.85) + (buildup ? 510 * t * t : 0);
    notes.forEach((pitch, n) => {
      synthNote(music, b * BEAT, pitch, (last ? 4.25 : 3.63) * BEAT, main ? 0.069 : 0.092, filter, {
        pan: n % 2 ? -0.49 : 0.49,
        release: last ? 0.66 : 0.29,
        attack: main ? 0.066 : 0.18,
        voices: 4,
        detune: 0.088,
        q: 0.79,
        rev: 0.52,
      });
    });
    if (main) {
      for (let i = 0; i < (stop ? 3 : 4); ++i) {
        thump(b + i, bright ? 0.91 : 0.83);
        if (i % 2 === 1) backbeat(b + i, bright ? 1 : 0.91);
        hat((b + i + 0.5) * BEAT, bright ? 0.45 : 0.31, bar > 7 && i !== 1, 0.29);
        hat((b + i + 0.78) * BEAT, 0.18, false, -0.24);
        if (i === 1 || i === 2) hat((b + i + 0.28) * BEAT, 0.154, false, -0.35);
      }
      const notesOn = [0.02, 0.52, 0.79, 1.5, 2.27, 2.53, 3.52, 3.78];
      const octaves = [0, 0, 12, 0, 12, 0, 0, bar % 2 ? 12 : 0];
      notesOn.forEach((step, i) => {
        if (stop && step > 3) return;
        bassNote(
          (b + step) * BEAT,
          root + octaves[i],
          BEAT * [0.34, 0.18, 0.16, 0.36, 0.14, 0.31, 0.19, 0.15][i],
          octaves[i] ? 0.25 : 0.46
        );
      });
      for (const step of [0, 0.79, 1.54, 2.26, 3, 3.78]) {
        if (stop && step >= 3) break;
        for (const n of [0, 1, 3]) {
          synthNote(
            music,
            (b + step) * BEAT,
            notes[n] + 12,
            0.085,
            0.052,
            (t) => 520 + (bright ? 2560 : 1780) * Math.exp(-17 * t),
            { pan: n % 2 ? 0.28 : -0.3, attack: 0.007, release: 0.07, detune: 0.1, rev: 0.24, send: 0.08 }
          );
        }
      }
    } else {
      for (const octave of [0, 12]) {
        const gain = (bar === 20 ? 0.068 : 0.115) * (octave ? 0.37 : 1);
        synthNote(music, b * BEAT, root + octave, BEAT * (last ? 3.8 : 3.12), gain, () => 680, {
          attack: 0.074,
          release: last ? 0.52 : 0.15,
          voices: 1,
          waveform: octave ? 'triangle' : 'sine',
        });
      }
      if (bar === 2 || bar === 3 || bar === 22 || bar === 23) {
        thump(b, 0.56);
        thump(b + 1.5, 0.37);
        backbeat(b + 2, 0.62);
      }
    }
    if (!last && bar !== 20 && bar !== 29) {
      [1, 2, 3, 4, 2, 3, 1, 4].forEach((n, i) => {
        if (i % 2 === 1 && !main && bar !== 15 && bar !== 23) return;
        if (stop && i > 5) return;
        synthNote(
          music,
          (b + 0.5 * i + (i % 2) * 0.027) * BEAT,
          notes[n] + 12,
          0.07,
          0.038,
          (t) => 1060 + 2640 * Math.exp(-22 * t),
          { attack: 0.009, release: 0.063, voices: 2, pan: i % 2 ? -0.68 : 0.64, send: 0.46 }
        );
      });
    }
    if (bar === 0 || bar === 29) {
      // Opening sonic mark, reprised as the fan of files resolves to the icon.
      const offset = bar === 0 ? -0.12 : 0;
      for (const [q, n] of [
        [0.14, 64],
        [1, 71],
        [2.24, 73],
        [2.75, 76],
      ])
        mallet(b + q + offset, n, 0.171, 0.1, 0.42);
    } else if (last) {
      for (const [i, n] of [57, 64, 71, 73, 81].entries()) mallet(b + 0.033 * i, n, 0.109, (i - 2) * 0.18, 0.74);
    } else if (bar === 20) {
      mallet(b, 66, 0.107, 0, 0.64);
      mallet(b + 2, 73, 0.12, 0, 0.44);
    } else {
      const hits = bar % 2 ? [0.53, 1.25, 1.95, 3, 3.5] : [0, 0.78, 1.5, 2.5, 3.25];
      hits.forEach((q, i) => {
        if ((stop && q >= 3) || ((!main || bar === 26) && i % 2 === 1)) return;
        const note = tune[chord][i];
        const level = (main ? 0.104 : 0.137) * (i === 3 ? 0.75 : 1);
        mallet(b + q, note, level, ((i % 3) - 1) * 0.16, main ? 0.252 : 0.48);
        if (bright)
          synthNote(music, (b + q) * BEAT, note, 0.16, level * 1.11, (t) => 1100 + 1968 * Math.exp(-9 * t), {
            attack: 0.031,
            release: 0.16,
            voices: 5,
            detune: 0.107,
            pan: -0.14,
            send: 0.18,
            rev: 0.48,
          });
      });
    }
  };
}
