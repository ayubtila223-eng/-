"""Procedurally synthesizes the scene's sound effects into public/*.wav (numpy only)."""
import numpy as np, wave, os
SR = 44100
rng = np.random.default_rng(7)
OUT = os.path.join(os.path.dirname(__file__), "..", "public")

def save(name, x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    x = x / max(1e-9, np.abs(x).max()) * 0.9
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def t(d): return np.arange(int(d * SR)) / SR
def onepole_lp(x, a):
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc); y[i] = acc
    return y
def lp(x, cutoff):
    a = 1 - np.exp(-2 * np.pi * cutoff / SR)
    # vectorised via scipy-less IIR approximation: run in chunks with python loop (short files OK)
    return onepole_lp(x, a)
def bp(x, lo, hi): return lp(x, hi) - lp(x, lo)
def env(n, att, rel):
    e = np.ones(n); a = int(att * SR); r = int(rel * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e
def reverb(x, wet=0.35):
    y = x.copy()
    for d, g in [(0.031, .5), (0.047, .42), (0.071, .35), (0.113, .28), (0.167, .2), (0.241, .14)]:
        k = int(d * SR); y[k:] += g * wet * x[:-k]
    return y

# --- ambience: low drone + filtered brown noise + slow wind, 16 s
d = 16; tt = t(d)
brown = np.cumsum(rng.standard_normal(len(tt))); brown -= np.convolve(brown, np.ones(4410) / 4410, "same"); brown /= np.abs(brown).max()
drone = 0.5 * np.sin(2 * np.pi * 55 * tt) + 0.3 * np.sin(2 * np.pi * 55.7 * tt) + 0.2 * np.sin(2 * np.pi * 82.4 * tt + np.sin(tt * .7))
wind = lp(rng.standard_normal(len(tt)), 500) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * tt) ** 2)
amb = 0.5 * drone + 0.6 * brown + 2.5 * wind
save("ambience.wav", amb * env(len(tt), 1.5, 1.5))

# --- spinning wheel: rhythmic wooden creak (resonant clicks + pitch-wobbling squeak), one cycle ~1.6 s
d = 16; tt = t(d); out = np.zeros(len(tt))
period = 1.6
for k in range(int(d / period)):
    s = int(k * period * SR)
    # treadle knock
    n = int(0.12 * SR); kt = np.arange(n) / SR
    knock = np.sin(2 * np.pi * 180 * kt) * np.exp(-kt * 40) + 0.3 * rng.standard_normal(n) * np.exp(-kt * 90)
    out[s:s + n] += knock * 0.8
    # creak: stick-slip pulses with drifting rate
    cs = s + int(0.25 * SR); cn = int(0.7 * SR); ct = np.arange(cn) / SR
    rate = 38 + 14 * np.sin(np.pi * ct / 0.7) + rng.uniform(-3, 3)
    phase = np.cumsum(rate / SR); pulses = (np.diff(np.floor(phase), prepend=0) > 0).astype(float)
    ring = np.exp(-np.arange(int(0.012 * SR)) / SR * 400) * np.sin(2 * np.pi * 950 * np.arange(int(0.012 * SR)) / SR)
    creak = np.convolve(pulses, ring)[:cn] * np.sin(np.pi * ct / 0.7)
    end = min(len(out), cs + cn); out[cs:end] += 0.6 * creak[:end - cs]
save("wheel.wav", reverb(out, 0.5))

# --- whispers: band-passed noise with syllable-like amplitude modulation, panned L/R
d = 6; tt = t(d)
def whisper_ch(seed):
    r = np.random.default_rng(seed)
    nz = bp(r.standard_normal(len(tt)), 1800, 6500)
    syl = np.zeros(len(tt)); pos = 0
    while pos < len(tt):
        L = int(r.uniform(0.08, 0.22) * SR); g = int(r.uniform(0.03, 0.35) * SR)
        seg = np.sin(np.linspace(0, np.pi, L)) ** 2 * r.uniform(0.4, 1)
        syl[pos:pos + L] = seg[:len(syl[pos:pos + L])]; pos += L + g
    formant = np.sin(2 * np.pi * r.uniform(2, 4) * tt) * 0.3 + 0.7
    return reverb(nz * syl * formant, 0.6)
wl, wr = whisper_ch(1), whisper_ch(2)
e = env(len(tt), 1.0, 1.5)
save("whispers.wav", np.stack([wl * e, wr * e * 0.8], 1))

# --- door creak: slow stick-slip with rising pitch, 1.6 s
d = 1.6; tt = t(d)
rate = np.interp(tt, [0, .5, 1.2, 1.6], [20, 55, 90, 40])
phase = np.cumsum(rate / SR); pulses = (np.diff(np.floor(phase), prepend=0) > 0).astype(float)
rn = int(0.02 * SR); rt = np.arange(rn) / SR
ring = np.exp(-rt * 180) * (np.sin(2 * np.pi * 620 * rt) + 0.5 * np.sin(2 * np.pi * 1340 * rt))
door = np.convolve(pulses, ring)[:len(tt)] * env(len(tt), 0.1, 0.4)
save("door.wav", reverb(door, 0.6))

# --- sting for glowing eyes: low rising hum + shimmer, 1.8 s
d = 1.8; tt = t(d)
f = np.interp(tt, [0, 1.8], [70, 95])
sting = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR)
sting += 0.15 * np.sin(2 * np.pi * 1760 * tt) * np.sin(2 * np.pi * 6 * tt)
save("sting.wav", reverb(sting * env(len(tt), 0.6, 0.8), 0.5))

# --- whoosh for the leap, 0.6 s
d = 0.6; tt = t(d)
nz = rng.standard_normal(len(tt))
cut = np.interp(tt, [0, .3, .6], [300, 3000, 500])
wh = np.zeros_like(nz); acc = 0
for i in range(len(nz)):
    a = 1 - np.exp(-2 * np.pi * cut[i] / SR); acc += a * (nz[i] - acc); wh[i] = acc
save("whoosh.wav", wh * np.sin(np.pi * tt / d) ** 2)

# --- thud on landing, 0.5 s
d = 0.5; tt = t(d)
f = np.interp(tt, [0, .5], [110, 45])
thud = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) + 0.4 * lp(rng.standard_normal(len(tt)), 900) * np.exp(-tt * 25)
save("thud.wav", thud)

# --- thread zips (tying up), 1.4 s: several quick rising swishes
d = 1.4; tt = t(d); zz = np.zeros(len(tt))
for k, st in enumerate([0.0, 0.3, 0.55, 0.8, 1.05]):
    n = int(0.22 * SR); s = int(st * SR); zt = np.arange(n) / SR
    zf = np.interp(zt, [0, .22], [600, 2400])
    sw = np.sin(2 * np.pi * np.cumsum(zf) / SR) * 0.2 + bp(rng.standard_normal(n), 1500, 5000)
    zz[s:s + n] += sw * np.sin(np.pi * zt / .22) ** 2
save("zip.wav", reverb(zz, 0.3))
print("ok")
