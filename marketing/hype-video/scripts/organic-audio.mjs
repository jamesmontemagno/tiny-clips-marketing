import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

// "Small Hours": an original D-major organic-downtempo composition for the 2.4 film.
// Independent arrangement and mix: no legacy loops, samples, risers, or sidechain.
export function writeOrganicScore(outPath, timeline) {
  const { bpm, bars } = timeline;
  if (bpm !== 96 || bars !== 18) throw new Error('The organic score is composed for 96 BPM / 18 bars.');
  const sr = 48000;
  const beat = 60 / bpm;
  const bar = beat * 4;
  const duration = bar * bars;
  const count = Math.round(sr * duration);
  const left = new Float64Array(count);
  const right = new Float64Array(count);
  const sendL = new Float64Array(count);
  const sendR = new Float64Array(count);
  const hz = (note) => 440 * 2 ** ((note - 69) / 12);
  let seed = 0x2400babe;
  function noise() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 0xffffffff * 2 - 1;
  }
  function put(index, value, pan = 0, send = 0) {
    if (index < 0 || index >= count) return;
    const l = value * Math.sqrt((1 - pan) / 2);
    const r = value * Math.sqrt((1 + pan) / 2);
    left[index] += l;
    right[index] += r;
    sendL[index] += l * send;
    sendR[index] += r * send;
  }
  function pluck(time, note, gain, pan = 0, length = 2.4) {
    const start = Math.round(time * sr);
    const frequency = hz(note);
    const delay = Math.round(sr / frequency);
    const string = new Float64Array(delay);
    let low = 0;
    for (let i = 0; i < delay; i++) {
      low = .45 * noise() + .55 * low;
      string[i] = low;
    }
    let pointer = 0;
    for (let i = 0; i < Math.min(length * sr, count - start); i++) {
      const t = i / sr;
      const value = string[pointer];
      string[pointer] = .497 * (value + string[(pointer + 1) % delay]);
      pointer = (pointer + 1) % delay;
      const body = Math.sin(2 * Math.PI * frequency * t) * Math.exp(-t * 3.2) * .19;
      const envelope = Math.min(1, t / .004) * Math.min(1, (length - t) / .12);
      put(start + i, (value + body) * envelope * gain, pan, .3);
    }
  }
  function pad(time, notes, length, gain) {
    for (const [voice, note] of notes.entries()) {
      const frequency = hz(note);
      const start = Math.round(time * sr);
      for (let i = 0; i < Math.min((length + 1.4) * sr, count - start); i++) {
        const t = i / sr;
        const attack = Math.min(1, t / .7);
        const release = Math.max(0, Math.min(1, (length + 1.4 - t) / 1.7));
        const drift = Math.sin(t * .7 + voice) * .0014;
        const tone = Math.sin(2 * Math.PI * frequency * t + drift)
          + .18 * Math.sin(2 * Math.PI * frequency * 2.002 * t);
        put(start + i, tone * attack * release * gain, (voice - 1.5) * .25, .48);
      }
    }
  }
  function bass(time, note, length, gain) {
    const start = Math.round(time * sr);
    const frequency = hz(note);
    for (let i = 0; i < Math.min(length * sr, count - start); i++) {
      const t = i / sr;
      const envelope = Math.min(1, t / .025) * Math.min(1, (length - t) / .16) * Math.exp(-t * 1.6);
      const body = Math.sin(2 * Math.PI * frequency * t) + .18 * Math.sin(2 * Math.PI * frequency * 2 * t);
      put(start + i, body * envelope * gain);
    }
  }
  function handDrum(time, gain, high = false) {
    const start = Math.round(time * sr);
    let phase = 0, filtered = 0;
    const length = .23;
    for (let i = 0; i < length * sr; i++) {
      const t = i / sr;
      phase += (high ? 158 + 30 * Math.exp(-t * 45) : 64 + 53 * Math.exp(-t * 35)) / sr;
      filtered = .25 * noise() + .75 * filtered;
      const body = Math.sin(2 * Math.PI * phase) * Math.exp(-t * (high ? 24 : 18));
      const brush = filtered * Math.exp(-t * 64) * (high ? .28 : .09);
      put(start + i, (body + brush) * gain * Math.min(1, t / .002), high ? .18 : -.08, .045);
    }
  }
  function shaker(time, gain, pan) {
    const start = Math.round(time * sr);
    let previous = 0, filtered = 0;
    const length = .09;
    for (let i = 0; i < length * sr; i++) {
      const t = i / sr;
      const white = noise();
      const high = white - previous;
      previous = white;
      filtered = filtered * .32 + high * .68;
      const envelope = Math.sin(Math.PI * t / length) ** 2 * Math.exp(-t * 35);
      put(start + i, filtered * envelope * gain, pan, .06);
    }
  }
  const harmony = [
    { root: 38, notes: [54, 57, 61, 64] }, // Dmaj9
    { root: 35, notes: [54, 57, 61, 62] }, // Bm9
    { root: 31, notes: [54, 57, 59, 62] }, // Gmaj9
    { root: 33, notes: [52, 57, 59, 61] }, // A6/9
  ];
  const melody = [
    [[.5, 74], [1.75, 78], [3.25, 76]],
    [[.25, 73], [2, 69], [3.5, 74]],
    [[.5, 71], [2.25, 74], [3, 78]],
    [[.75, 76], [2, 73], [3.25, 69]],
  ];
  for (let b = 0; b < 16; b++) {
    const time = b * bar;
    const chord = harmony[Math.floor(b / 2) % 4];
    if (b % 2 === 0) pad(time, chord.notes, bar * 1.7, .019);
    bass(time + .015, chord.root, beat * 1.5, b < 2 ? .11 : .16);
    if (b >= 2) bass(time + beat * 2.65, chord.root + (b % 2 ? 7 : 12), beat * .8, .10);
    const top = melody[b % melody.length];
    for (const [i, [offset, note]] of top.entries()) {
      pluck(time + offset * beat + (i % 2 ? .012 : 0), note, .45, i % 2 ? .3 : -.28);
    }
    if (b >= 2) {
      handDrum(time, .095);
      handDrum(time + beat * 2.05, .06, true);
      if (b % 2) handDrum(time + beat * 3.5, .033, true);
      for (const [i, offset] of [0.5, 1.25, 1.5, 2.5, 3.25, 3.5].entries()) {
        shaker(time + offset * beat + (i % 2 ? .018 : 0), i % 2 ? .035 : .055, i % 2 ? -.4 : .4);
      }
    }
    // The Studio chapter gets a quiet answering phrase, not a build or drop.
    if (b >= 8 && b < 14 && b % 2 === 0) {
      pluck(time + beat * 1.1, chord.notes[1], .23, -.45, 3.1);
      pluck(time + beat * 3.1, chord.notes[3], .19, .45, 3.1);
    }
  }
  pad(16 * bar, [50, 57, 61, 66], 2.1, .023);
  bass(16 * bar, 38, 2.5, .12);
  for (const [i, note] of [69, 73, 78, 74].entries()) {
    pluck(16 * bar + i * .29, note, .34, (i - 1.5) * .2, 3.7);
  }
  // Two short, damped stereo reflections; no pumping or bright impact effects.
  for (const [delay, gain] of [[.173, .26], [.281, .18], [.419, .10]]) {
    const shift = Math.round(delay * sr);
    let dampL = 0, dampR = 0;
    for (let i = shift; i < count; i++) {
      dampL = dampL * .68 + sendR[i - shift] * .32;
      dampR = dampR * .68 + sendL[i - shift] * .32;
      left[i] += dampL * gain;
      right[i] += dampR * gain;
    }
  }
  let peak = 0;
  for (let i = 0; i < count; i++) {
    const t = i / sr;
    const fade = Math.min(1, t / .04) * Math.min(1, (duration - t) / 1.4) ** 1.5;
    left[i] *= fade;
    right[i] *= fade;
    if (!Number.isFinite(left[i]) || !Number.isFinite(right[i])) throw new Error(`Non-finite organic audio at sample ${i}.`);
    peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
  }
  if (peak < .001) throw new Error('Organic score is silent.');
  const gain = .78 / peak;
  const pcm = Buffer.alloc(44 + count * 4);
  pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + count * 4, 4); pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(2, 22);
  pcm.writeUInt32LE(sr, 24); pcm.writeUInt32LE(sr * 4, 28); pcm.writeUInt16LE(4, 32); pcm.writeUInt16LE(16, 34);
  pcm.write('data', 36); pcm.writeUInt32LE(count * 4, 40);
  let sum = 0;
  for (let i = 0; i < count; i++) {
    const l = left[i] * gain, r = right[i] * gain;
    sum += l * l + r * r;
    pcm.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
    pcm.writeInt16LE(Math.round(r * 32767), 46 + i * 4);
  }
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, pcm);
  console.log(`Wrote ${outPath}: "Small Hours", ${duration.toFixed(2)} s, ${bpm} BPM, D major.`);
  console.log(`Peak ${(20 * Math.log10(.78)).toFixed(2)} dBFS; RMS ${(10 * Math.log10(sum / (count * 2))).toFixed(2)} dBFS.`);
}
