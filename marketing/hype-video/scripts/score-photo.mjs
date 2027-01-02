const tau = 2 * Math.PI;

function instruments({ BEAT, SR, rnd, svf, add, mtof, fx, music, kick, kickTimes, reverbSend, synthNote }) {
  const at = b => b * BEAT;
  function hit(b, g = 1) {
    kick(at(b), g);
    kickTimes.push(at(b));
  }
  function play(bus, b, time, pan, room, sample) {
    const start = Math.round(at(b) * SR);
    for (let i = 0; i < SR * time; i++) {
      const t = i / SR;
      const v = sample(t, t / time) * Math.min(1, 800 * t, 65 * (time - t));
      add(bus, start + i, v, pan);
      add(reverbSend, start + i, v * room, pan);
    }
  }
  function bell(b, midi, g, pan = 0) {
    const f = mtof(midi) * tau;
    play(fx, b, 1.2, pan, 0.38, t => {
      const wood = Math.sin(t * f + 2.38 * Math.exp(-19 * t) * Math.sin(3.51 * t * f));
      return g * (wood + 0.31 * Math.sin(2.013 * f * t)) * Math.exp(-5.8 * t);
    });
  }
  function click(b, pan, g = 1) {
    const filter = svf();
    play(fx, b, 0.16, pan, 0.14, t => {
      const switchNoise = filter(rnd(), 3200, 1.8, 'bp') * Math.exp(-235 * t);
      const caseTone = Math.sin(t * 1752 - 12 * Math.exp(-90 * t)) * Math.exp(-43 * t);
      return g * (0.63 * switchNoise + 0.42 * caseTone);
    });
  }
  function swish(from, to, pan = 0, g = 0.3) {
    const filter = svf();
    play(fx, from, at(to - from), pan, 0.23, (t, p) => {
      const air = filter(rnd(), 340 + 3380 * p * p, 0.87, 'bp');
      return g * air * Math.sin(Math.PI * p) ** 1.4;
    });
  }
  function chord(b, notes, hold, g, open) {
    notes.forEach((n, i) => {
      synthNote(music, at(b) + i * 0.007, n, at(hold), g, t => 610 + open * Math.exp(-6 * t), {
        voices: 5, q: 0.75, detune: 0.16, attack: 0.022, release: 0.13,
        rev: 0.32, pan: i % 2 ? 0.5 : -0.5,
      });
    });
  }
  function lead(b, n, hold, g) {
    synthNote(music, at(b), n, at(hold), g, t => 1200 + 2900 * Math.exp(-12 * t), {
      detune: 0.17, release: 0.085, q: 0.7, send: 0.094, rev: 0.32,
    });
  }
  return { at, hit, bell, click, swish, chord, lead };
}

export function blueHour(kit) {
  const { cues: a, bassNote, clap, hat, crash, impact, snareRoll } = kit;
  const { at, hit, bell, click, swish, chord, lead } = instruments(kit);
  const em = [40, 55, 59, 62, 66], c = [36, 55, 59, 62, 64];
  const g = [31, 55, 59, 62, 69], d = [38, 54, 57, 62, 64], am = [33, 55, 57, 60, 64];
  const bars = [em, c, g, d, am, em, c, d, c, g, d, g];
  for (const start of [0, a.beta]) {
    for (const [i, n, hold] of [[0, 71, 0.44], [0.75, 74, 0.4], [1.5, 79, 1.15], [3, 78, 0.32], [3.5, 74, 0.26], [4, 76, 1]]) {
      bell(start + i, n, 0.23);
      lead(start + i, n, hold, 0.167);
    }
  }
  for (const [b, n] of [[6, 71], [6.5, 67], [7, 64], [8, 62], [13, 69], [13.75, 66], [14.5, 62],
    [28, 74], [28.75, 78], [29.5, 81], [31, 78], [32, 79], [33.5, 76], [34.5, 74], [42, 74], [42.5, 69]]) {
    lead(b, n, 0.41, 0.132);
  }
  for (const b of [a.ticket, a.pass, a.map, a.photo, a.beta]) {
    swish(b - 1.1, b + 0.3);
    impact(at(b), b === a.beta ? 0.76 : 0.36);
  }
  click(a.lens, -0.24);
  bell(a.lens, 74, 0.32, -0.24);
  swish(a.draw, a.point, -0.56);
  bell(a.point, 81, 0.32, -0.34);
  for (const b of [a.guest, a.code]) {
    click(b, 0.28);
    swish(b, b + 1.25, 0.38, 0.42);
    click(b + 1.1, 0.55, 0.57);
  }
  a.stamps.forEach((b, i) => {
    const pan = (i - 1) * 0.49;
    click(b, pan);
    bell(b, [71, 74, 79][i], 0.42, pan);
  });
  for (const [b, n] of [[a.start, 76], [a.frame, 79], [a.frame + 0.5, 83], [a.frame + 0.86, 86], [a.url, 86]]) {
    bell(b, n, 0.185, 0.25);
  }
  snareRoll(at(33), at(35.6), 0.08, 0.49);
  return bar => {
    const b = 4 * bar;
    const [bass, ...notes] = bars[bar];
    if (bar === 11) {
      hit(b, 0.82);
      chord(b, notes, 2.45, 0.21, 1920);
      bassNote(at(b), bass, at(1.85), 0.63);
      for (const [i, note] of [71, 74, 79].entries()) bell(b + i * 0.34, note, 0.31);
      return;
    }
    if (bar === 4 || bar === 5 || bar === 8) {
      // The two redaction strokes take the place of the backbeat.
      hit(b, 0.9);
      chord(b, notes, 3.19, 0.179, bar === 8 ? 2400 : 520);
      bassNote(at(b), bass, at(2.46), 0.57);
      if (bar === 5) clap(at(b + 3), 0.87);
      return;
    }
    if ([0, 2, 6, 9].includes(bar)) crash(at(b), 0.65);
    for (const i of [0, 1, 2, 3]) {
      hit(b + i);
      bassNote(at(b + i + 0.47), bass + (i === 3 && bar % 2 ? 12 : 0), at(0.39), 0.59);
      if (i % 2) clap(at(b + i), 0.98);
      hat(at(b + i + 0.5), 0.43, true, 0.21);
      hat(at(b + i + 0.78), 0.27, false, -0.39);
    }
    for (const i of [0, 1.5, 2.75]) chord(b + i, notes, i ? 0.44 : 1.12, 0.17, 2230);
  };
}

export function shortcut(kit) {
  const { cues: a, music, synthNote, bassNote, hat, clap, crash, impact } = kit;
  const { at, hit, bell, click, swish, chord, lead } = instruments(kit);
  const fm = [29, 56, 60, 63, 67], ab = [32, 55, 60, 63, 68];
  const db = [37, 53, 56, 60, 63], eb = [39, 55, 58, 60, 65];
  const bars = [fm, fm, ab, db, eb, fm, db, eb, fm, db, ab];
  for (const [b, pan] of [[a.ctrl, -0.23], [a.press, 0.23], [a.magnify, -0.47], [a.lens, 0], [a.selectArrow, -0.38], [a.arrow, 0.37],
    [a.bend, 0.27], [a.prism, 0.53], [a.apply, 0.57], [a.save, -0.36], [a.confirm, 0.32],
    [a.export, 0.22], [a.download, 0.4], [a.url, 0]]) {
    click(b, pan, 1.12);
    click(b + 0.19, pan, 0.43);
  }
  for (const [from, to] of [[a.press, a.paste], [a.magnify, a.lens], [a.arrow, a.tip], [a.bend, a.bend + 0.87],
    [a.background - 1, a.background], [a.download, a.download + 1.41], [a.keys - 0.91, a.keys + 0.38]]) swish(from, to);
  for (const [b, n] of [[a.press, 72], [a.lens, 80], [a.tip, 73], [a.bend + 0.74, 75], [a.prism, 77],
    [a.confirm, 77], [a.confirm + 0.32, 80], [a.download, 79], [a.download + 0.48, 82], [a.url, 80]]) bell(b, n, 0.262);
  for (const b of [a.paste, a.background, a.download, a.keys]) impact(at(b), 0.54);
  for (const start of [0, 8, 32]) {
    for (const [i, pitch] of [[0, 72], [0.25, 75], [1, 68], [1.75, 70], [2.5, 72], [3.25, 68], [4, 65]]) {
      lead(start + i, pitch, i === 4 ? 1.5 : 0.245, 0.17);
    }
  }
  return bar => {
    const b = 4 * bar;
    const [bass, ...notes] = bars[bar];
    if (bar === 10) {
      hit(b);
      bassNote(at(b), bass, at(1.75), 0.62);
      chord(b, notes, 2, 0.183, 1745);
      lead(b, 68, 1.08, 0.15);
      bell(b + 0.48, 80, 0.32);
      return;
    }
    const quiet = bar === 6 || bar === 7;
    for (const i of quiet ? [0] : [0, 1.75, 2.5]) hit(b + i, i === 1.75 ? 0.72 : 1);
    if (bar === 1 || bar === 4 || bar === 8) crash(at(b), 0.72);
    for (const i of quiet ? [2] : [1, 3]) clap(at(b + i), 1);
    if (!quiet) {
      for (let i = 0; i < 16; i++) {
        hat(at(b + i * 0.25 + (i % 2 ? 0.059 : 0)), i % 2 ? 0.21 : 0.42, i === 10, i % 2 ? -0.3 : 0.26);
      }
    }
    for (const i of quiet ? [0] : [0, 1.5, 2.75, 3.5]) {
      const pitch = bass + (i === 1.5 ? 12 : i === 3.5 ? 7 : 0);
      const duration = at(quiet ? 2.3 : i === 0 ? 0.93 : 0.31);
      bassNote(at(b + i), pitch, duration, 0.647);
      synthNote(music, at(b + i), pitch + 12, duration, 0.095, t => 290 + 850 * Math.exp(-15 * t), { q: 1.9 });
    }
    for (const i of quiet ? [0] : [0.5, 2, 3.25]) chord(b + i, notes, quiet ? 3 : 0.368, 0.156, quiet ? 425 : 1500);
    if (bar >= 3 && bar <= 7 || bar === 9) {
      for (const i of [0, 1, 2, 3, 4, 5]) {
        synthNote(music, at(b + i * 0.5), 12 + notes[[1, 3, 2, 0, 3, 2][i]], 0.067, 0.075, () => 2450,
          { waveform: 'triangle', pan: i % 2 ? -0.48 : 0.48, send: 0.14, release: 0.067 });
      }
    }
  };
}
