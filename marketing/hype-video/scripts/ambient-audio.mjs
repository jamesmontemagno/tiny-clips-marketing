import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

// "Afterlight" (v2): clean, sparkling chill-ambient electronica — airy pads,
// crystal-glass melodic droplets, warm sub-bass, and a whisper-soft demo pulse,
// mastered quietly (~ -24.5 LUFS) to sit cleanly underneath the product film.
export function writeAmbientScore(path, { bpm, bars }) {
  if (!Number.isFinite(bpm) || bpm <= 0 || !Number.isInteger(bars) || bars <= 0) {
    throw new Error('The ambient score needs a positive tempo and bar count.');
  }
  const rate = 48000;
  const beat = 60 / bpm;
  const barSec = beat * 4;
  const duration = bars * barSec;
  const frames = Math.round(duration * rate);
  const padL = new Float64Array(frames), padR = new Float64Array(frames);
  const arpL = new Float64Array(frames), arpR = new Float64Array(frames);
  const lowL = new Float64Array(frames), lowR = new Float64Array(frames);
  const tau = 2 * Math.PI;
  const mtof = (note) => 440 * 2 ** ((note - 69) / 12);
  const smooth = (v) => { const p = Math.min(1, Math.max(0, v)); return p * p * (3 - 2 * p); };

  function addPan(bufL, bufR, i, sample, pan) {
    if (i < 0 || i >= frames) return;
    bufL[i] += sample * Math.sqrt((1 - pan) / 2);
    bufR[i] += sample * Math.sqrt((1 + pan) / 2);
  }

  // Clean, glassy stereo pad chord with gentle chorus detune (no seasick pitch wobble).
  function padChord(startSec, lenSec, notes, gain, bright = 0.25) {
    const start = Math.round(startSec * rate);
    const total = Math.round((lenSec + 1.1) * rate);
    const end = Math.min(frames, start + total);
    const span = (end - start) / rate;
    const attack = Math.min(1.15, span * .32);
    const release = Math.min(1.85, span * .42);
    for (const [v, note] of notes.entries()) {
      const f = mtof(note);
      const pan = (v - (notes.length - 1) / 2) * .32;
      const lGain = gain * Math.sqrt((1 - pan) / 2);
      const rGain = gain * Math.sqrt((1 + pan) / 2);
      const ph0 = (v * 1.37 + note * .29) % tau;
      for (let i = start; i < end; i++) {
        const t = (i - start) / rate;
        const env = smooth(t / attack) * smooth((span - t) / release);
        const swell = .75 + .25 * Math.sin((t / span) * Math.PI);
        const c1 = Math.sin(tau * f * t + ph0);
        const c2 = Math.sin(tau * f * 1.0011 * t + ph0 + .7);
        const c3 = Math.sin(tau * f * 0.9989 * t + ph0 - .5);
        const oct = Math.sin(tau * f * 2 * t + ph0) * bright * swell * .22;
        const fifth = Math.sin(tau * f * 3 * t + ph0) * bright * swell * .06;
        padL[i] += lGain * env * (.58 * c1 + .24 * c2 + .18 * c3 + oct + fifth);
        padR[i] += rGain * env * (.58 * c1 + .24 * c3 + .18 * c2 + oct - fifth * .5);
      }
    }
  }

  // Soft-attack crystal bell / felt-mallet ambient droplet for uplifting forward motion.
  function droplet(timeSec, note, gain, pan, decay = 1.65) {
    const start = Math.round(timeSec * rate);
    const len = Math.min(frames - start, Math.round(decay * 2.1 * rate));
    if (len <= 0 || start < 0) return;
    const f = mtof(note);
    for (let i = 0; i < len; i++) {
      const t = i / rate;
      const env = smooth(t / .016) * Math.exp(-t / decay);
      const air = Math.exp(-t / (decay * .28));
      const tone = Math.sin(tau * f * t)
        + .24 * air * Math.sin(tau * f * 2 * t)
        + .09 * air * Math.sin(tau * f * 3 * t)
        + .05 * Math.exp(-t / .09) * Math.sin(tau * f * 4.01 * t);
      addPan(arpL, arpR, start + i, tone * env * gain, pan);
    }
  }

  // Clean, warm sine sub-bass anchoring chord roots with zero mud.
  function subBass(timeSec, note, lenSec, gain) {
    const start = Math.round(timeSec * rate);
    const end = Math.min(frames, Math.round((timeSec + lenSec) * rate));
    const f = mtof(note);
    for (let i = start; i < end; i++) {
      const t = (i - start) / rate;
      const env = smooth(t / .08) * smooth((lenSec - t) / .35) * Math.exp(-t * .28);
      const s = (Math.sin(tau * f * t) + .12 * Math.sin(tau * f * 2 * t)) * env * gain;
      lowL[i] += s * .707;
      lowR[i] += s * .707;
    }
  }

  // Whisper-soft ambient pulse (muted low thump + gentle breath tick) for demo lift.
  function softPulse(timeSec, gain) {
    const start = Math.round(timeSec * rate);
    const len = Math.min(frames - start, Math.round(.24 * rate));
    if (len <= 0 || start < 0) return;
    let phase = 0;
    for (let i = 0; i < len; i++) {
      const t = i / rate;
      phase += (48 + 34 * Math.exp(-t * 28)) / rate;
      const env = smooth(t / .008) * Math.exp(-t * 14);
      const s = Math.sin(tau * phase) * env * gain;
      lowL[i] += s * .707;
      lowR[i] += s * .707;
    }
  }

  // Uplifting F-major / Lydian-tinted 4-chord cycle (Fmaj9 -> Cmaj9 -> Dm9 -> Bbmaj9).
  const cycle = [
    { root: 41, pad: [53, 60, 64, 67], arp: [69, 72, 76, 79, 76, 72] }, // Fmaj9
    { root: 36, pad: [52, 55, 59, 62], arp: [67, 71, 74, 79, 74, 71] }, // Cmaj9
    { root: 38, pad: [53, 57, 60, 64], arp: [69, 72, 76, 81, 76, 72] }, // Dm9
    { root: 34, pad: [50, 53, 57, 60], arp: [69, 72, 74, 77, 74, 72] }, // Bbmaj9
  ];

  // Arrange dynamically across all bars (scales cleanly to any bar count).
  const endSection = Math.max(bars - 2, 1);
  for (let b = 0; b < endSection; b++) {
    const t0 = b * barSec;
    const chord = cycle[Math.floor(b / 2) % cycle.length];
    const progress = b / bars;
    const inIntro = b < 3;
    const inCh1Title = b >= 3 && b < 5;
    const inDemo1 = b >= 5 && b < 12;
    const inCh2Title = b >= 12 && b < 14;
    const inDemo2 = b >= 14 && b < endSection;

    if (b % 2 === 0) {
      const bright = inIntro ? .18 : inDemo2 ? .42 : .30;
      padChord(t0, barSec * 1.92, chord.pad, .11, bright);
      subBass(t0 + .02, chord.root, barSec * 1.88, inIntro ? .13 : .17);
    }

    // Sparkling melodic droplet pattern — sparse in intro/titles, lifted & airy in demos.
    const steps = inIntro ? [0, 1.5, 3]
      : (inCh1Title || inCh2Title) ? [0, 1, 2.5, 3.5]
        : [0, .5, 1.5, 2, 2.5, 3.5];
    steps.forEach((stepBeat, idx) => {
      const note = chord.arp[(idx + (b % 2) * 2) % chord.arp.length] + (inDemo2 && idx === 3 ? 12 : 0);
      const pan = ((idx % 2 === 0 ? -1 : 1) * (.26 + .16 * (idx % 3)));
      const level = (inIntro ? .11 : inDemo2 ? .16 : .14) * (idx % 2 === 0 ? 1 : .78);
      droplet(t0 + stepBeat * beat, note, level, pan, inIntro ? 1.9 : 1.35);
    });

    // High airy counter-sparkle on chapter entrances and Studio multi-clip lift.
    if (b === 3 || b === 12 || (inDemo2 && b % 2 === 0)) {
      droplet(t0 + beat * .5, chord.arp[3] + 12, .075, .42, 2.2);
      droplet(t0 + beat * 2.25, chord.arp[2] + 12, .065, -.38, 2.0);
    }

    // Gentle ambient heartbeat pulse only during the two feature demos.
    if (inDemo1 || inDemo2) {
      const pGain = inDemo2 ? .145 : .115;
      softPulse(t0, pGain);
      softPulse(t0 + beat * 2, pGain * .82);
      if (inDemo2 && b % 2 === 1) softPulse(t0 + beat * 3.5, pGain * .55);
    }
    void progress;
  }

  // Graceful resolution over the outro bars: warm Fmaj9 swell + two lingering chimes.
  const outroStart = endSection * barSec;
  padChord(outroStart, Math.max(1.5, duration - outroStart - .8), [53, 60, 64, 69], .11, .24);
  subBass(outroStart + .02, 41, Math.max(1.8, duration - outroStart - .9), .13);
  droplet(outroStart + .15, 76, .12, -.25, 2.4);
  droplet(outroStart + beat * 1.5, 81, .10, .28, 2.6);
  droplet(outroStart + beat * 3.0, 77, .09, .05, 2.8);

  // Clean high-pass on pad (removes < 130 Hz mud) & gentle low-pass on arp (silky highs).
  let hpL = 0, hpR = 0, lpL = 0, lpR = 0;
  const hpCoeff = Math.exp(-tau * 130 / rate);
  const lpCoeff = Math.exp(-tau * 6200 / rate);
  const wetL = new Float64Array(frames), wetR = new Float64Array(frames);
  for (let i = 0; i < frames; i++) {
    hpL = hpCoeff * hpL + (1 - hpCoeff) * padL[i];
    hpR = hpCoeff * hpR + (1 - hpCoeff) * padR[i];
    const cleanPadL = padL[i] - hpL;
    const cleanPadR = padR[i] - hpR;
    lpL = lpCoeff * lpL + (1 - lpCoeff) * arpL[i];
    lpR = lpCoeff * lpR + (1 - lpCoeff) * arpR[i];
    padL[i] = cleanPadL; padR[i] = cleanPadR;
    arpL[i] = lpL; arpR[i] = lpR;
    wetL[i] = cleanPadL * .45 + lpL * .85;
    wetR[i] = cleanPadR * .45 + lpR * .85;
  }

  // Dotted-eighth stereo ping-pong echo on the crystal droplets + diffused ambient air.
  const left = new Float64Array(frames), right = new Float64Array(frames);
  const echoLag = Math.round(beat * .75 * rate);
  const echo2Lag = Math.round(beat * 1.5 * rate);
  for (let i = 0; i < frames; i++) {
    const e1L = i >= echoLag ? arpR[i - echoLag] * .32 : 0;
    const e1R = i >= echoLag ? arpL[i - echoLag] * .32 : 0;
    const e2L = i >= echo2Lag ? arpL[i - echo2Lag] * .16 : 0;
    const e2R = i >= echo2Lag ? arpR[i - echo2Lag] * .16 : 0;
    left[i] = padL[i] + arpL[i] + lowL[i] + e1L + e2L;
    right[i] = padR[i] + arpR[i] + lowR[i] + e1R + e2R;
  }

  for (const [sec, mixAmt] of [[.083, .14], [.137, .12], [.223, .10], [.347, .07]]) {
    const lag = Math.round(sec * rate);
    let dL = 0, dR = 0;
    for (let i = lag; i < frames; i++) {
      dL += .22 * (wetL[i - lag] - dL);
      dR += .22 * (wetR[i - lag] - dR);
      left[i] += mixAmt * dR;
      right[i] += mixAmt * dL;
    }
  }

  // Gentle fade-in and resolved 2.6s ending tail; master cleanly at low, comfortable volume.
  let peak = 0, squares = 0;
  for (let i = 0; i < frames; i++) {
    const fadeIn = smooth(i / (rate * .25));
    const fadeOut = smooth((frames - 1 - i) / (rate * 2.6));
    left[i] *= fadeIn * fadeOut;
    right[i] *= fadeIn * fadeOut;
    peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
    squares += left[i] ** 2 + right[i] ** 2;
  }
  if (!Number.isFinite(squares) || !squares || !Number.isFinite(peak) || !peak) {
    throw new Error('Invalid ambient mix.');
  }
  const rms = Math.sqrt(squares / (2 * frames));
  // Lower target RMS (~ -24.5 LUFS) with generous headroom, keeping audible signal above check floor.
  const gain = Math.min(.36 / peak, .046 / rms);
  const wav = Buffer.alloc(44 + frames * 4);
  wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22);
  wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 4, 28); wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34);
  wav.write('data', 36); wav.writeUInt32LE(frames * 4, 40);
  for (let i = 0; i < frames; i++) {
    wav.writeInt16LE(Math.round(left[i] * gain * 32767), 44 + 4 * i);
    wav.writeInt16LE(Math.round(right[i] * gain * 32767), 46 + 4 * i);
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, wav);
  console.log(`Wrote ${path}: "Afterlight", ${duration.toFixed(2)} s, clean ambient stereo (${(20 * Math.log10(peak * gain)).toFixed(1)} dBFS peak).`);
}
