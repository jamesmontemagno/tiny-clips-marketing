"""Unpitched, action-synced Foley for Make this promo. No source recording is read."""

from pathlib import Path
import sys

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, sosfilt

RATE = 48000
rng = np.random.default_rng(4207)
audio = np.zeros((45 * RATE, 2))


def time(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def noise(t, lo, hi):
    f = butter(2, [lo, hi], 'bandpass', fs=RATE, output='sos')
    a = sosfilt(f, rng.standard_normal(len(t) + 2048))[2048:]
    return a / a.std()


def add(start, signal, gain, pan):
    i = round(start * RATE)
    signal = gain * signal
    audio[i:i + len(signal), 0] += signal * np.sqrt(.5 - .5 * pan)
    audio[i:i + len(signal), 1] += signal * np.sqrt(.5 + .5 * pan)


def contact(at, gain, pan, firm=False):
    t = time(.16)
    speed = rng.uniform(.84, 1.15)
    onset = (1 - np.exp(-3000 * t)) * np.minimum((.16 - t) * 1000, 1)
    grain = .61 * noise(t, 1050, 6100) * np.exp(-240 * t)
    body = .85 * noise(t, 210, 1270 * speed) * np.exp(-t / (.018 if firm else .010))
    if firm:
        body += .37 * noise(t, 105, 420) * np.exp(-t / .034)
    snap = (body + grain) * onset
    add(at, snap, gain / np.max(abs(snap)), pan)


def click(at, gain, pan=0):
    contact(at, gain, pan, True)
    contact(at + rng.uniform(.027, .057), .44 * gain, pan)


def lock(at, gain, pan=0, decay=.1):
    t = time(decay * 7)
    force = (1 - np.exp(-320 * t)) * np.exp(-t / decay)
    body = noise(t, 46, 162) + .36 * noise(t, 180, 500) * np.exp(-t / .05)
    signal = body * force
    add(at, signal, gain / np.max(abs(signal)), pan)


def sweep(start, crest, stop, gain, left, right, weight=.85):
    t = time(stop - start)
    width = np.where(t < crest - start, crest - start, stop - crest)
    x = (t - crest + start) / width
    env = np.maximum(0, 1 - x * x) ** 3
    bright = np.exp(-((x + .12) / .38) ** 2)
    close = .61 * noise(t, 155, 735) + weight * (.85 + .25 * x) * noise(t, 46, 219)
    air = (.14 + .28 * bright) * noise(t, 540, 1930) + .08 * bright * noise(t, 1480, 6050)
    pan = left + (right - left) * (.5 + .50 * np.tanh(2.7 * x))
    add(start, env * (close + air), .107 * gain, pan)
    add(start, env * noise(t, 180, 1100), .018 * gain, -pan)


def draw(start, end, gain, left, right):
    t = time(end - start)
    u = t / (end - start)
    envelope = (1 - (u * 2 - 1) ** 2) ** 1.8
    grit = noise(t, 780, 4300) * (.65 + .16 * abs(noise(t, 20, 65)))
    add(start, envelope * grit, .028 * gain, left + (right - left) * u)


def type_keys(start, end, pan):
    at = start
    while at < end:
        contact(at, rng.uniform(.20, .37), pan + rng.uniform(-.24, .24), True)
        contact(at + rng.uniform(.027, .065), rng.uniform(.07, .11), pan)
        at += rng.uniform(.036, .115)


def hook(offset, level):
    sweep(offset, offset + .46, offset + .95, 1.27 * level, -.37, .39)
    contact(offset + .543, .52 * level, -.38)
    contact(offset + .684, .47 * level, 0)
    lock(offset + .826, .76 * level, .05, .16)
    click(offset + .827, .68 * level, .22)


def cues():
    hook(.0, 1)
    sweep(2.3, 2.72, 3.46, 1.30, .05, .47, 1.19)
    click(3.04, .63)
    sweep(4.69, 5.12, 5.46, .86, .55, -.48)
    draw(5.25, 5.85, .38, .14, .53)

    sweep(6.45, 6.84, 7.12, .71, -.14, .36, .54)
    for at, level in [(7.45, .34), (7.91, .38), (8.4, .38), (8.86, .46)]:
        click(at, level, .25)
    sweep(9.56, 9.8, 10.04, .44, .44, -.32, .24)
    click(9.935, .67, -.4)
    draw(10.015, 10.53, .48, .18, .51)
    sweep(11.17, 11.55, 12.19, .95, .36, -.09)
    contact(11.875, .49, .12, True)

    sweep(12.76, 12.998, 13.39, .94, .53, -.43)
    contact(13.53, .56, -.19, True)
    sweep(13.64, 13.929, 14.24, .86, -.30, .29, .55)
    lock(14.48, .48, -.13, .065)
    sweep(14.85, 15.17, 15.49, .82, .42, -.02, .40)
    lock(15.22, .44, .21, .055)
    type_keys(15.535, 16.03, -.06)
    type_keys(16.17, 17.37, .04)
    click(18.274, .73, .43)
    sweep(18.275, 18.422, 18.75, .56, .30, -.15, .28)
    contact(19.942, .27, -.31)

    sweep(20.93, 21.25, 21.65, 1.03, -.02, -.38)
    click(21.845, .44, -.30)
    click(22.392, .50, -.30)
    sweep(22.67, 22.9, 23.14, .34, -.48, -.21, .3)
    sweep(23.53, 23.8, 24.08, .59, .03, -.53, .62)
    click(23.975, .55, -.23)
    sweep(24.63, 24.807, 25.218, .82, -.11, .12)

    draw(25.735, 26.028, .77, -.34, .02)
    contact(26.001, .67, -.12)
    sweep(25.985, 26.185, 26.499, .96, -.53, .42, .70)
    contact(26.194, .39, .23, True)
    click(26.98, .58, -.36)
    sweep(27.19, 27.517, 27.9, .64, -.42, .17, .37)
    click(27.994, .40, -.10)
    contact(28.334, .41, .03, True)
    sweep(28.35, 29.73, 30.31, 1.26, -.28, .18, 1.03)
    lock(29.993, .61, .04, .104)
    sweep(31.03, 31.53, 31.977, 1.08, .34, -.26)
    sweep(32.57, 32.972, 33.42, .72, -.53, .28)
    draw(33.44, 34.25, .34, -.45, .50)
    click(34.68, .67, .20)

    sweep(34.80, 35.095, 35.47, .85, .28, -.25)
    hook(35.07, .69)
    sweep(36.016, 36.366, 36.842, .67, .33, -.26)
    type_keys(36.89, 37.65, .4)
    contact(37.783, .4, .37, True)
    sweep(38.80, 39.423, 40.004, 1.14, -.36, 0, 1.02)
    click(39.57, .61)
    lock(39.716, .82, 0, .32)
    sweep(39.53, 39.96, 42.13, .44, -.1, .23, .58)


def master():
    center = np.mean(audio, axis=1)
    t = time(.64)
    for side in range(2):
        room = noise(t, 114, 5900) * np.exp(-13 * t)
        room[t < .025] = 0
        room *= .10 / np.linalg.norm(room)
        audio[:, side] += fftconvolve(center, room)[:len(center)]
    mix = 1.65 * sosfilt(butter(2, 38, 'highpass', fs=RATE, output='sos'), audio, axis=0)
    high = maximum_filter1d(np.max(abs(mix), axis=1), 2401, origin=672)
    gain = uniform_filter1d(.74 / np.maximum(.74, high), 913)
    signal = mix * gain[:, None]
    assert np.isfinite(signal).all() and np.max(abs(signal)) < .75
    return np.rint(signal * 32767).astype(np.int16)


if __name__ == '__main__':
    dest = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / 'out' / 'foley.wav'
    dest.parent.mkdir(exist_ok=True)
    cues()
    signal = master()
    with dest.open('xb') as target:
        wavfile.write(target, RATE, signal)
    print(f'{dest.name}: {len(signal)} stereo frames at {RATE} Hz')
