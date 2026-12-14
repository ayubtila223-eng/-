"""Extra procedural sounds for the storyboard shots (numpy only): winter wind, warm pad, room tone, breathing, thread tension."""
import numpy as np, wave, os
SR = 44100
rng = np.random.default_rng(11)
OUT = os.path.join(os.path.dirname(__file__), "..", "public")

def save(name, x, peak=0.9):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    x = x / max(1e-9, np.abs(x).max()) * peak
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def t(d): return np.arange(int(d * SR)) / SR
def lp_var(x, cut):
    cut = np.broadcast_to(cut, x.shape)
    a = 1 - np.exp(-2 * np.pi * cut / SR)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc); y[i] = acc
    return y
def env(n, att, rel):
    e = np.ones(n); a = int(att * SR); r = int(rel * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e

# winter wind: two noise bands with slow gusts, stereo
d = 8.5; tt = t(d)
gust = 0.5 + 0.5 * np.sin(2 * np.pi * 0.13 * tt + 1) * np.sin(2 * np.pi * 0.07 * tt)
chs = []
for k in range(2):
    nz = rng.standard_normal(len(tt))
    cut = 350 + 900 * (0.5 + 0.5 * np.sin(2 * np.pi * (0.09 + 0.02 * k) * tt + k))
    low = lp_var(nz, cut) - lp_var(nz, 120)
    whistle = 0.06 * np.sin(2 * np.pi * np.cumsum(700 + 120 * np.sin(2 * np.pi * 0.2 * tt + k)) / SR) * gust
    chs.append((low * (0.4 + gust) + whistle) * env(len(tt), 1.0, 1.0))
save("winter_wind.wav", np.stack(chs, 1))

# warm pad: soft major chord with slow swell
d = 8.5; tt = t(d)
pad = sum(a * np.sin(2 * np.pi * f * tt + p) for f, a, p in [(220, .5, 0), (277.2, .35, 1), (329.6, .3, 2), (440, .15, 3), (110, .4, 0)])
pad *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * tt) ** 2
save("warm_pad.wav", lp_var(pad, 1200) * env(len(tt), 3, 2), 0.5)

# room tone: muffled wind behind glass + faint mains hum of the LED clock
d = 6.5; tt = t(d)
muffled = lp_var(rng.standard_normal(len(tt)), 220) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.1 * tt))
hum = 0.04 * np.sin(2 * np.pi * 50 * tt) + 0.02 * np.sin(2 * np.pi * 100 * tt)
save("room_tone.wav", (muffled * 3 + hum) * env(len(tt), 0.8, 0.8), 0.6)

# sleepy breathing: filtered noise swells, ~3.2 s cycle
d = 6.5; tt = t(d)
cyc = (tt % 3.2) / 3.2
inhale = np.where(cyc < 0.4, np.sin(np.pi * cyc / 0.4), 0)
exhale = np.where((cyc > 0.45) & (cyc < 0.95), np.sin(np.pi * (cyc - 0.45) / 0.5), 0)
nz = rng.standard_normal(len(tt))
br = lp_var(nz, 900) - lp_var(nz, 250)
save("breath.wav", br * (inhale * 0.7 + exhale) ** 1.5 * env(len(tt), 0.3, 0.5), 0.6)

# thread tension: thin rising glissando with tremolo + bowed-string grit
d = 6.5; tt = t(d)
f = np.interp(tt, [0, d], [900, 1500])
tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * tt))
grit = lp_var(rng.standard_normal(len(tt)), 3000) * 0.3 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.5 * tt))
low = 0.5 * np.sin(2 * np.pi * 55 * tt)
save("tension.wav", (tone * 0.35 + grit + low) * env(len(tt), 1.5, 0.8), 0.6)
print("ok")

# heartbeat: lub-dub, speeding up from ~70 to ~110 bpm
d = 5.2; tt = t(d); hb = np.zeros(len(tt)); pos = 0.2
while pos < d - 0.3:
    bpm = np.interp(pos, [0, d], [70, 112])
    for off, amp in [(0, 1.0), (0.16, 0.7)]:
        s = int((pos + off) * SR); n = int(0.18 * SR); bt = np.arange(n) / SR
        f = np.interp(bt, [0, 0.18], [70, 38])
        beat = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-bt * 22) * amp
        e = min(len(hb), s + n); hb[s:e] += beat[: e - s]
    pos += 60 / bpm
save("heartbeat.wav", hb)

# riser: detuned rising tones + filtered noise swell
d = 5.2; tt = t(d)
f = np.interp(tt, [0, d], [80, 240]) * (1 + 0.15 * (tt / d) ** 3)
r = sum(np.sin(2 * np.pi * np.cumsum(f * m) / SR) for m in (1, 1.012, 1.5, 2.03))
nz = lp_var(rng.standard_normal(len(tt)), np.interp(tt, [0, d], [300, 4000]))
save("riser.wav", (r * 0.25 + nz * 0.8) * (tt / d) ** 1.5 * env(len(tt), 0.2, 0.15))
print("ok2")

# morning: soft warm room tone + sparrow chirps
d = 5.5; tt = t(d)
m = lp_var(rng.standard_normal(len(tt)), 180) * 0.6
for k in range(14):
    st = rng.uniform(0.2, d - 0.5)
    for j in range(int(rng.integers(2, 5))):
        s = int((st + j * 0.11) * SR); n = int(0.07 * SR); ct = np.arange(n) / SR
        f0 = rng.uniform(3200, 4600)
        f = f0 + np.sin(np.pi * ct / 0.07) * rng.uniform(600, 1400)
        chirp = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * ct / 0.07) ** 2 * 0.35
        e = min(len(m), s + n); m[s:e] += chirp[: e - s]
pad = sum(a * np.sin(2 * np.pi * fr * tt) for fr, a in [(261.6, .2), (329.6, .15), (392, .12)])
save("morning.wav", (m + pad * 0.5) * env(len(tt), 0.8, 0.8), 0.6)

# phew: relieved exhale
d = 1.0; tt = t(d)
nz = rng.standard_normal(len(tt))
ph = (lp_var(nz, 1400) - lp_var(nz, 300)) * np.sin(np.pi * tt / d) ** 1.2 * np.exp(-tt * 1.2)
save("phew.wav", ph, 0.7)
print("ok3")
