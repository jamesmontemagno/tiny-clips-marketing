"""128 BPM French-touch / Apple-event electronic soundtrack mixed with action-synced Foley.

Everything is synthesized locally at 48 kHz stereo (28 bars = 52.500 s), with zero third-party
samples to license. Run directly to generate out/soundtrack.wav (music + ducked Foley) and
optionally pass --music-only for an instrumental stem.
"""

from pathlib import Path
import sys

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, sosfilt

from foley import DURATION, RATE, render_foley

BPM = 128.0
BEAT = 60.0 / BPM          # 0.46875 s
BAR = BEAT * 4.0           # 1.875 s
S16 = BEAT / 4.0           # 0.1171875 s
BARS = 28                  # 52.500 s exact
N = round(DURATION * RATE)
assert round(BARS * BAR * RATE) == N

# Fm9 -> DbMaj9 -> AbMaj7 -> Eb6/9 (MIDI notes)
CHORDS = [
    [53, 56, 60, 63, 67],  # Fm9
    [49, 53, 56, 60, 63],  # DbMaj9
    [56, 60, 63, 67, 72],  # AbMaj7
    [51, 55, 58, 60, 65],  # Eb6/9
]
BASS_ROOTS = [41, 37, 44, 39]  # F2, Db2, Ab2, Eb2

# Bright uplifting lead motif over the 4-bar cycle (16th-step, MIDI note, length in 16ths, vel)
LEAD_MOTIF = [
    # Bar 0 (Fm9)
    (0, 72, 2, .82), (3, 75, 2, .74), (6, 79, 2, .90), (10, 77, 2, .72), (12, 75, 3, .80),
    # Bar 1 (DbMaj9)
    (16, 72, 2, .85), (19, 75, 2, .76), (22, 80, 3, .95), (26, 79, 2, .78), (28, 75, 3, .80),
    # Bar 2 (AbMaj7)
    (32, 75, 2, .86), (35, 79, 2, .80), (38, 84, 3, 1.0), (42, 82, 2, .82), (44, 79, 3, .84),
    # Bar 3 (Eb6/9)
    (48, 77, 2, .84), (51, 75, 2, .78), (54, 72, 2, .88), (58, 70, 2, .75), (60, 75, 3, .82),
]

ARP_NOTES = [
    [60, 63, 67, 72, 75, 79],
    [60, 63, 68, 72, 75, 80],
    [63, 67, 72, 75, 79, 84],
    [62, 65, 70, 75, 77, 82],
]


def mtof(midi):
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def bandlimited_saw(phase, freq, max_harm=18):
    """Aliasing-free warm sawtooth summed up to Nyquist/2."""
    limit = min(max_harm, max(1, int((RATE * 0.42) / max(freq, 20.0))))
    out = np.zeros_like(phase)
    for k in range(1, limit + 1):
        out += ((-1.0) ** (k + 1)) * np.sin(k * phase) / k
    return out * (2.0 / np.pi)


def lp_filter(signal, cutoff):
    sos = butter(2, min(cutoff, RATE * 0.44), 'lowpass', fs=RATE, output='sos')
    return sosfilt(sos, signal, axis=0)


def bp_filter(signal, lo, hi):
    sos = butter(2, [lo, min(hi, RATE * 0.44)], 'bandpass', fs=RATE, output='sos')
    return sosfilt(sos, signal, axis=0)


def hp_filter(signal, cutoff):
    sos = butter(2, cutoff, 'highpass', fs=RATE, output='sos')
    return sosfilt(sos, signal, axis=0)


def render_music():
    rng = np.random.default_rng(12801)
    drums = np.zeros((N, 2))
    bass = np.zeros((N, 2))
    chords = np.zeros((N, 2))
    lead = np.zeros((N, 2))
    fx = np.zeros((N, 2))
    sidechain = np.ones(N)

    def add_stereo(bus, start_s, sig, gain=1.0, pan=0.0):
        i = round(start_s * RATE)
        if i >= N or i + len(sig) <= 0:
            return
        src0 = max(0, -i)
        dst0 = max(0, i)
        dst1 = min(N, i + len(sig))
        chunk = sig[src0:src0 + (dst1 - dst0)] * gain
        if chunk.ndim == 1:
            bus[dst0:dst1, 0] += chunk * np.sqrt(.5 - .5 * pan)
            bus[dst0:dst1, 1] += chunk * np.sqrt(.5 + .5 * pan)
        else:
            bus[dst0:dst1] += chunk

    def add_kick(at_s, gain=1.0, duck_depth=.60):
        t = np.arange(round(.34 * RATE)) / RATE
        # Punchy 155 -> 45 Hz pitch drop + warm saturation + crisp click
        freq = 45.0 + 115.0 * np.exp(-t / 0.024)
        phase = 2.0 * np.pi * np.cumsum(freq) / RATE
        body = np.sin(phase) * np.exp(-t / 0.135) * (1.0 - np.exp(-t / 0.0012))
        click_t = np.arange(round(.012 * RATE)) / RATE
        click = bp_filter(rng.standard_normal(len(click_t)), 1400, 5200) * np.exp(-click_t / 0.0025)
        sig = np.tanh(body * 1.45) * 0.92
        sig[:len(click)] += click * 0.24
        add_stereo(drums, at_s, sig, gain * 0.78, 0.0)
        # Sidechain pump envelope
        sc_len = round(0.24 * RATE)
        i = round(at_s * RATE)
        if 0 <= i < N:
            end = min(N, i + sc_len)
            u = np.arange(end - i) / RATE
            curve = 1.0 - duck_depth * np.exp(-u / 0.072) * (1.0 - np.exp(-u / 0.004))
            sidechain[i:end] = np.minimum(sidechain[i:end], curve)

    def add_clap(at_s, gain=1.0):
        t = np.arange(round(.24 * RATE)) / RATE
        raw = rng.standard_normal(len(t))
        burst = np.zeros_like(t)
        for ms in (0.0, 0.009, 0.017, 0.025):
            k = round(ms * RATE)
            env = np.exp(-np.maximum(0.0, t - ms) / 0.010)
            env[:k] = 0.0
            burst += env
        clap_n = bp_filter(raw, 900, 6800) * (burst * 0.55 + np.exp(-t / 0.068) * 0.42)
        snare_body = np.sin(2.0 * np.pi * (195.0 + 75.0 * np.exp(-t / 0.015)) * t) * np.exp(-t / 0.048)
        stereo = np.column_stack([
            clap_n + snare_body * 0.36,
            np.roll(clap_n, 14) * 0.96 + snare_body * 0.36,
        ])
        add_stereo(drums, at_s, stereo, gain * 0.44)

    def add_hat(at_s, open_hat=False, gain=1.0, pan=0.0):
        dur = 0.21 if open_hat else 0.055
        t = np.arange(round(dur * RATE)) / RATE
        metal = (
            np.sin(2.0 * np.pi * 6240 * t)
            * np.sin(2.0 * np.pi * 8710 * t)
            + 0.65 * rng.standard_normal(len(t))
        )
        h = hp_filter(metal, 6800)
        decay = 0.072 if open_hat else 0.014
        sig = h * np.exp(-t / decay) * (1.0 - np.exp(-t / 0.0008))
        sig /= max(1e-6, np.max(abs(sig)))
        add_stereo(drums, at_s, sig, gain * (0.19 if open_hat else 0.13), pan)

    def add_tom(at_s, freq, gain=1.0, pan=0.0):
        t = np.arange(round(.22 * RATE)) / RATE
        f = freq * (1.0 + 0.55 * np.exp(-t / 0.028))
        sig = np.tanh(np.sin(2.0 * np.pi * np.cumsum(f) / RATE) * 1.3) * np.exp(-t / 0.085)
        add_stereo(drums, at_s, sig, gain * 0.36, pan)

    def add_bass_note(at_s, midi, length_s, gain=1.0, bright=1.0):
        t = np.arange(round((length_s + 0.04) * RATE)) / RATE
        f = mtof(midi)
        ph1 = 2.0 * np.pi * f * t
        ph2 = 2.0 * np.pi * (f * 1.0035) * t
        sub = np.sin(ph1)
        saw = 0.5 * (bandlimited_saw(ph1, f, 14) + bandlimited_saw(ph2, f * 1.0035, 14))
        # Snappy bass pluck: blend brighter filtered saw on attack, warm body on sustain
        saw_lo = lp_filter(saw, 280 + 360 * bright)
        saw_hi = lp_filter(saw, 950 + 1350 * bright)
        pluck = np.exp(-t / 0.075)
        env = (1.0 - np.exp(-t / 0.004)) * np.where(t < length_s, 1.0, np.exp(-(t - length_s) / 0.014))
        sig = np.tanh((0.72 * sub + 0.42 * saw_lo + 0.34 * bright * pluck * saw_hi) * 1.25) * env
        add_stereo(bass, at_s, sig, gain * 0.43, 0.0)

    def add_chord(at_s, notes, length_s, gain=1.0, bright=1.0, pad=False):
        rel = 0.42 if pad else 0.14
        t = np.arange(round((length_s + rel) * RATE)) / RATE
        out = np.zeros((len(t), 2))
        atk = 0.095 if pad else 0.008
        env = (1.0 - np.exp(-t / atk)) * np.where(t < length_s, np.exp(-t / (1.8 if pad else 0.48)),
                                                  np.exp(-length_s / (1.8 if pad else 0.48)) * np.exp(-(t - length_s) / (rel * 0.38)))
        for idx, midi in enumerate(notes):
            f = mtof(midi)
            pan = -0.48 + 0.96 * (idx / max(1, len(notes) - 1))
            det = 1.0028 if idx % 2 else 0.9972
            ph1 = 2.0 * np.pi * f * t
            ph2 = 2.0 * np.pi * (f * det) * t
            # Warm Rhodes-meets-Juno voice: fundamental + detuned saw + soft bell overtone
            voice = (
                0.55 * np.sin(ph1)
                + 0.30 * bandlimited_saw(ph1, f, 10)
                + 0.24 * bandlimited_saw(ph2, f * det, 10)
                + (0.0 if pad else 0.14 * np.sin(3.0 * ph1) * np.exp(-t / 0.055))
            )
            out[:, 0] += voice * np.sqrt(.5 - .5 * pan)
            out[:, 1] += voice * np.sqrt(.5 + .5 * pan)
        out *= env[:, None] / np.sqrt(len(notes))
        cutoff = (700 + 2600 * bright) if not pad else (550 + 1450 * bright)
        out = lp_filter(out, cutoff)
        add_stereo(chords, at_s, out, gain * (0.24 if pad else 0.30))

    def add_pluck(at_s, midi, length_s, gain=1.0, pan=0.0):
        t = np.arange(round((length_s + 0.22) * RATE)) / RATE
        f = mtof(midi)
        ph = 2.0 * np.pi * f * t
        body = np.sin(ph) + 0.38 * np.sin(2.0 * ph) * np.exp(-t / 0.075) + 0.16 * np.sin(3.0 * ph) * np.exp(-t / 0.032)
        env = (1.0 - np.exp(-t / 0.0025)) * np.exp(-t / (0.14 + 0.55 * length_s))
        add_stereo(lead, at_s, body * env, gain * 0.22, pan)

    def add_riser(start_s, end_s, gain=1.0):
        t = np.arange(round((end_s - start_s) * RATE)) / RATE
        u = t / (end_s - start_s)
        raw = rng.standard_normal(len(t))
        lo = lp_filter(raw, 900)
        hi = hp_filter(raw, 2200)
        shimmer = (1.0 - u) * lo + (u ** 1.6) * hi * 1.4
        env = (u ** 2.4) * (1.0 - np.exp(-(1.0 - u) * 35.0))
        stereo = np.column_stack([shimmer * env, np.roll(shimmer, 29) * env])
        add_stereo(fx, start_s, stereo, gain * 0.20)

    def add_crash(at_s, gain=1.0):
        t = np.arange(round(1.65 * RATE)) / RATE
        c = hp_filter(rng.standard_normal(len(t)), 4600) * np.exp(-t / 0.42) * (1.0 - np.exp(-t / 0.003))
        stereo = np.column_stack([c, np.roll(c, 37) * 0.94])
        add_stereo(fx, at_s, stereo, gain * 0.21)

    # --- Section-aware 28-bar arrangement (52.500 s @ 128 BPM) ---
    # 0.00 - 2.34 s: Atmospheric intro pad + crisp teaser plucks + riser into Studio pullback!
    add_chord(0.0, CHORDS[0], 2.25, gain=0.72, bright=0.28, pad=True)
    for step, note, pan in [(0, 67, -0.3), (3, 72, 0.2), (6, 75, -0.2), (9, 72, 0.3), (12, 79, 0.0), (14, 75, -0.2)]:
        add_pluck(step * S16, note, 0.14, gain=0.55 + 0.04 * step, pan=pan)
    add_riser(0.65, 2.34, gain=0.95)
    add_crash(2.34375, gain=0.85)  # Beat 5 (Bar 1 Beat 1): right on the Studio pullback!

    # First mini-drop on Bar 1 Beats 1-3 (2.34 - 3.75 s) + Bar 2 (3.75 - 5.625 s)
    for beat in (5, 6, 7):
        add_kick(beat * BEAT, gain=0.92, duck_depth=0.52)
    add_clap(5 * BEAT + BEAT, gain=0.85)
    add_bass_note(5 * BEAT, BASS_ROOTS[0] - 12, 0.36, gain=0.88, bright=0.7)
    add_bass_note(6.5 * BEAT, BASS_ROOTS[0], 0.22, gain=0.76, bright=0.8)
    add_chord(5 * BEAT, CHORDS[0], 0.95, gain=0.92, bright=0.78)
    add_riser(4.65, 5.625, gain=0.75)

    for bar in range(2, BARS):
        bar_t = bar * BAR
        chord = CHORDS[bar % 4]
        root = BASS_ROOTS[bar % 4]

        # Section energy profile synced directly to film.js (SHIFT = 7.5 s):
        # Bar 2 (3.75-5.625): Studio Reveal + NOW AVAILABLE
        # Bars 3-6 (5.625-13.125): Launch + Worked Example narrative
        # Bars 7-9 (13.125-18.75): Plan it with your agent + Record VS Code
        # Bars 10-11 (18.75-22.50): Contrast + Blobby Toss (playful fill at bar 11!)
        # Bars 12-14 (22.50-28.125): Copilot Chat (filtered warm breakdown)
        # Bars 15-17 (28.125-33.75): Keep both -> Cut -> Annotate
        # Bars 18-19 (33.75-37.50): 3.8x Zoom rising arp build
        # Bars 20-22 (37.50-43.125): Peak Chorus ("Four shots. One MP4." + dramatic Export breath!)
        # Bars 23-24 (43.125-46.875): Replay + "Built in Studio. Ready to publish."
        # Bar 25 (46.875-48.75): Morph into End Card at 47.50 s
        # Bars 26-27 (48.75-52.50): Resolving End Card ring-out
        in_chat = 12 <= bar <= 14
        in_zoom = 18 <= bar <= 19
        in_peak = 20 <= bar <= 22
        in_outro = bar >= 25

        if in_outro:
            if bar == 25:
                # One final beat before the 47.50 s end-card lock!
                add_kick(bar_t, gain=0.78, duck_depth=0.45)
                add_chord(bar_t, CHORDS[1], 0.55, gain=0.72, bright=0.65)
                # Final lush resolving chord right at 47.50 s (End Card lock)
                add_crash(47.50, gain=0.78)
                add_kick(47.50, gain=0.86, duck_depth=0.42)
                add_bass_note(47.50, BASS_ROOTS[2] - 12, 3.6, gain=0.72, bright=0.25)
                add_chord(47.50, CHORDS[2], 3.9, gain=0.88, bright=0.62, pad=True)
                add_pluck(47.50, 84, 1.4, gain=0.65, pan=0.0)
                add_pluck(47.97, 79, 1.2, gain=0.45, pan=-0.28)
                add_pluck(48.44, 75, 1.5, gain=0.38, pan=0.28)
            continue

        # Brightness & intensity curve
        bright = 0.30 if in_chat else (0.72 + 0.14 * (bar - 18) if in_zoom else (1.0 if in_peak else 0.78))
        groove = 0.58 if in_chat else (1.05 if in_peak else 0.90)

        # Crash accents on big scene arrivals
        if bar in (3, 7, 15, 20, 23):
            add_crash(bar_t, gain=0.78 if bar == 20 else 0.55)

        # --- Drums ---
        for beat in range(4):
            t_b = bar_t + beat * BEAT
            # Dramatic 0.45 s breath on Bar 22 Beats 2-3 (42.0-42.45 s) so the Export click at 42.18 s snaps!
            if bar == 22 and beat >= 2:
                continue
            # Playful beat hiccup during Blobby's flight on Bar 11 Beats 1-2 (21.09-21.56 s)
            if bar == 11 and beat in (1, 2):
                continue
            # Crisp snare stop right before the diagonal slice on Bar 17 Beat 3 (33.28 s)
            if bar == 17 and beat == 3:
                continue

            if not in_chat:
                add_kick(t_b, gain=groove, duck_depth=0.62 if in_peak else 0.54)
            elif beat in (0, 2):
                # Warm minimal pulse in Copilot Chat breakdown
                add_kick(t_b, gain=0.52, duck_depth=0.30)

            if beat in (1, 3) and not in_chat:
                add_clap(t_b, gain=groove)
            elif beat == 3 and in_chat:
                add_clap(t_b, gain=0.36)

        # Playful Blobby tom + clap fill (Bar 11)
        if bar == 11:
            add_tom(bar_t + 1.25 * BEAT, 165, gain=0.85, pan=-0.35)
            add_tom(bar_t + 1.75 * BEAT, 220, gain=0.90, pan=0.0)
            add_tom(bar_t + 2.25 * BEAT, 285, gain=0.95, pan=0.35)
            add_clap(bar_t + 2.50 * BEAT, gain=0.92)

        # 16th-note swinging hi-hats
        for s16 in range(16):
            if bar == 22 and s16 >= 8:
                continue
            if bar == 11 and 4 <= s16 <= 10:
                continue
            swing = 0.007 if (s16 % 2 == 1) else 0.0
            t_h = bar_t + s16 * S16 + swing
            if in_chat:
                if s16 % 4 == 2:
                    add_hat(t_h, open_hat=False, gain=0.42, pan=0.18 if s16 % 8 == 2 else -0.18)
            else:
                is_open = s16 in (6, 14) and (in_peak or bar >= 5)
                vel = 0.92 if s16 % 4 == 2 else (0.48 if s16 % 2 == 0 else 0.34)
                add_hat(t_h, open_hat=is_open, gain=vel * groove, pan=-0.22 if s16 % 2 else 0.22)

        # Snare / riser fills leading into key drops
        if bar in (6, 14, 19):
            add_riser(bar_t + 2.0 * BEAT, bar_t + 4.0 * BEAT, gain=0.85 if bar == 19 else 0.65)
            for k, step in enumerate((12, 13, 14, 15)):
                add_clap(bar_t + step * S16, gain=0.45 + 0.14 * k)

        # --- Syncopated Octave Funk-Electronic Bass ---
        # Pattern: (16th step, octave offset, length in 16ths, velocity)
        bass_pattern = [
            (0, -12, 2.2, 1.00),
            (3, 0, 1.4, 0.78),
            (6, -12, 1.6, 0.88),
            (8, -12, 1.8, 0.92),
            (10, 0, 1.4, 0.80),
            (12, -12, 1.6, 0.86),
            (14, 0, 1.5, 0.84),
        ]
        for step, oct_shift, dur16, vel in bass_pattern:
            if bar == 22 and step >= 8:
                continue
            if in_chat and step not in (0, 6, 8, 12):
                continue
            add_bass_note(bar_t + step * S16, root + oct_shift, dur16 * S16,
                          gain=vel * (0.72 if in_chat else groove), bright=bright)

        # --- French-Touch Poly-Synth Chords + Warm Pad ---
        if bar == 22:
            # Big chord hit before the Export breath
            add_chord(bar_t, chord, 1.7 * BEAT, gain=1.08, bright=1.0)
        elif in_chat:
            add_chord(bar_t, chord, 3.6 * BEAT, gain=0.68, bright=0.24, pad=True)
        else:
            # Bouncy syncopated stabs on 1, & of 2, and 4
            stab_steps = [(0, 2.4, 0.95), (6, 1.8, 0.78), (10, 1.8, 0.74), (14, 1.6, 0.82)]
            for step, dur16, vel in stab_steps:
                if bar == 11 and 4 <= step <= 10:
                    continue
                add_chord(bar_t + step * S16, chord, dur16 * S16, gain=vel * groove, bright=bright)
            if in_peak or 3 <= bar <= 6 or bar in (23, 24):
                add_chord(bar_t, chord, 3.8 * BEAT, gain=0.65 if not in_peak else 0.82, bright=bright * 0.75, pad=True)

        # --- Lead Pluck Motif (Worked Example, Peak Chorus, Resolution) ---
        if bar in (5, 6, 20, 21, 22, 23, 24):
            phase_bar = bar % 4
            for step, note, dur16, vel in LEAD_MOTIF:
                if step // 16 == phase_bar:
                    local = step % 16
                    if bar == 22 and local >= 8:
                        continue
                    pan = -0.26 if (local % 4 < 2) else 0.26
                    lvl = 1.05 if in_peak else 0.78
                    add_pluck(bar_t + local * S16, note, dur16 * S16, gain=vel * lvl, pan=pan)

        # --- Rising 16th-Note Arpeggio through the 3.8x Zoom (Bars 18-19) ---
        if in_zoom:
            arp = ARP_NOTES[bar % 4]
            for s16 in range(16):
                progress = ((bar - 18) * 16 + s16) / 31.0
                note = arp[s16 % len(arp)] + (12 if s16 >= 10 and bar == 19 else 0)
                pan = np.sin(s16 * 0.8) * 0.42
                add_pluck(bar_t + s16 * S16, note, 0.11, gain=(0.45 + 0.58 * progress), pan=pan)

    # Apply ping-pong dotted-8th stereo delay to lead bus
    d1 = round(0.75 * BEAT * RATE)
    d2 = round(1.50 * BEAT * RATE)
    wet_lead = np.copy(lead)
    wet_lead[d1:, 0] += 0.30 * lead[:-d1, 1]
    wet_lead[d1:, 1] += 0.26 * lead[:-d1, 0]
    wet_lead[d2:, 0] += 0.14 * lead[:-d2, 0]
    wet_lead[d2:, 1] += 0.14 * lead[:-d2, 1]

    # Apply sidechain pumping to bass, chords, and lead!
    pumped = bass * (0.25 + 0.75 * sidechain[:, None]) + chords * sidechain[:, None] + wet_lead * (0.55 + 0.45 * sidechain[:, None])

    # Lush short stereo studio reverb on chords + lead + fx
    rev_t = np.arange(round(0.95 * RATE)) / RATE
    reverb_src = 0.42 * chords + 0.50 * wet_lead + 0.35 * fx
    rev_out = np.zeros_like(reverb_src)
    for side in range(2):
        ir = bp_filter(rng.standard_normal(len(rev_t)), 240, 6800) * np.exp(-6.2 * rev_t)
        ir[rev_t < 0.018] = 0.0
        ir *= 0.24 / np.linalg.norm(ir)
        rev_out[:, side] = fftconvolve(reverb_src[:, side], ir)[:N]

    music = drums + pumped + fx + rev_out
    music = hp_filter(music, 30)

    # Smooth fade-out on the last 0.25 s so there is never an end click
    fade = round(0.25 * RATE)
    music[-fade:] *= np.linspace(1.0, 0.0, fade)[:, None]
    return music


def master_mix(music, foley=None):
    if foley is None:
        combined = music * 0.92
    else:
        # Dynamically duck the music ~2.8 dB whenever crisp Foley hits (clicks, typing, throws, Export)
        foley_env = uniform_filter1d(maximum_filter1d(np.max(abs(foley), axis=1), 1601), 2401)
        duck = 1.0 - 0.32 * np.clip(foley_env / 0.32, 0.0, 1.0)
        combined = music * 0.86 * duck[:, None] + foley * 0.92

    # Gentle bus glue + transparent lookahead true-peak limiter (ceiling -1.4 dBFS)
    glued = np.tanh(combined * 1.24) / 1.08
    peaks = maximum_filter1d(np.max(abs(glued), axis=1), 2401, origin=600)
    ceiling = 0.85
    gain = uniform_filter1d(ceiling / np.maximum(ceiling, peaks), 1025)
    signal = glued * gain[:, None]
    assert np.isfinite(signal).all() and np.max(abs(signal)) < 0.88
    return np.rint(signal * 32767).astype(np.int16)


if __name__ == '__main__':
    args = sys.argv[1:]
    music_only = '--music-only' in args
    paths = [a for a in args if not a.startswith('--')]
    dest = Path(paths[0]) if paths else Path(__file__).resolve().parents[1] / 'out' / 'soundtrack.wav'
    dest.parent.mkdir(exist_ok=True)
    music = render_music()
    foley = None if music_only else render_foley()
    signal = master_mix(music, foley)
    with dest.open('xb') as target:
        wavfile.write(target, RATE, signal)
    kind = 'music only' if music_only else 'music + Foley'
    print(f'{dest.name}: {len(signal)} stereo frames at {RATE} Hz ({kind})')
