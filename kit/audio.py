"""Música, efectos y mezcla final. Todo sintetizado con numpy/scipy.
Uso: python3 kit/audio.py videos/01-fuente-zoo
Salida: build/mezcla.wav (ya a -14 LUFS / -2 dBTP) y un informe de niveles.
"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly

SR = 48000
rng = np.random.default_rng(3)

def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=None):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r is not None:
        nr = min(n, int(r * SR)); e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
def expdec(n, tau): return np.exp(-np.arange(n) / SR / tau)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def chirp(f0, f1, d, curve=1.0):
    t = tt(d); k = (t / d) ** curve; f = f0 + (f1 - f0) * k
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def noise(d): return rng.normal(0, 1, int(d * SR))
def norm(x, peak=0.9): m = np.max(np.abs(x)) + 1e-9; return x / m * peak

# ---------------- efectos ----------------
def fx_pop():
    d = .09; return norm(chirp(500, 1100, d) * expdec(int(d * SR), .03), .6)
def fx_swish():
    d = .35; t = tt(d); n = noise(d)
    out = np.zeros_like(n)
    for i, (lo) in enumerate(np.linspace(600, 4000, 8)):
        seg = slice(int(i * len(n) / 8), int((i + 1) * len(n) / 8)); out[seg] = bp(n, lo, lo * 1.8)[seg]
    return norm(out * np.sin(np.pi * t / d) ** 2, .5)
def fx_derrite():
    d = .3; x = chirp(320, 70, d, .6) * expdec(int(d * SR), .09) + .3 * lp(noise(d), 800) * expdec(int(d * SR), .04)
    return norm(x, .8)
def fx_brillo():
    out = np.zeros(int(1.0 * SR))
    for i, f in enumerate([1568, 2093, 2637, 3136, 4186]):
        s = int(i * .07 * SR); n = len(out) - s; t = np.arange(n) / SR
        out[s:] += np.sin(2 * np.pi * f * t) * np.exp(-t / .25) * .5
    return norm(out, .45)
def fx_salto():
    d = .4; t = tt(d); f = 180 + 520 * (t / d) + 40 * np.sin(2 * np.pi * 18 * t)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), .005, .1), .55)
def fx_chapuzon(d=1.1, peso=1.0):
    n = int(d * SR); x = lp(noise(d), 3500) * expdec(n, .22) + hp(noise(d), 2500) * expdec(n, .08) * .5
    x += peso * np.sin(2 * np.pi * np.cumsum(np.linspace(120, 50, n)) / SR) * expdec(n, .12) * 1.5
    # gotitas
    for i in range(14):
        s = int((.15 + rng.random() * (d - .3)) * SR); m = int(.05 * SR)
        if s + m < n: x[s:s + m] += np.sin(2 * np.pi * (900 + rng.random() * 1400) * np.arange(m) / SR) * np.exp(-np.arange(m) / SR / .012) * .6
    return norm(x, .85)
def fx_burbujas():
    d = 2.2; out = np.zeros(int(d * SR))
    for i in range(22):
        s = int(rng.random() * (d - .1) * SR); m = int(.06 * SR); f0 = 280 + rng.random() * 500
        out[s:s + m] += chirp(f0, f0 * 2.2, .06) * np.exp(-np.arange(m) / SR / .02)
    return norm(out * np.linspace(.6, 1, len(out)), .5)
def fx_emerge():
    d = 1.6; n = int(d * SR)
    x = lp(noise(d), 300) * np.sin(np.pi * np.arange(n) / n) * 2 + chirp(60, 140, d) * np.exp(-np.arange(n) / SR / .8)
    x[int(.35 * SR):] += fx_chapuzon(d - .35, 1.4)[:n - int(.35 * SR)] * .9
    return norm(x, .95)
def fx_gruñido():
    d = .9; t = tt(d); f = 62 + 10 * np.sin(2 * np.pi * 3 * t)
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    x = lp(saw * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)), 500) * np.sin(np.pi * t / d) ** .7
    return norm(x, .8)
def fx_camaras():
    d = 1.3; out = np.zeros(int(d * SR))
    for i in range(7):
        s = int((rng.random() * (d - .1)) * SR); m = int(.04 * SR)
        out[s:s + m] += hp(noise(.04), 2000) * np.exp(-np.arange(m) / SR / .006)
        s2 = s + int(.05 * SR); out[s2:s2 + m] += hp(noise(.04), 1500) * np.exp(-np.arange(m) / SR / .008) * .7
    return norm(out, .5)
def fx_inspira():
    d = 1.7; t = tt(d); n = noise(d)
    out = np.zeros_like(n)
    for i, (a, b) in enumerate([(0, .45), (.6, 1.05), (1.15, 1.7)]):  # «ah… ah… ah…»
        s, e = int(a * SR), int(b * SR); seg = bp(n, 500 + i * 300, 1800 + i * 600)[s:e]
        out[s:e] = seg * np.sin(np.linspace(0, np.pi, e - s)) * (0.5 + .25 * i)
    return norm(out, .45)
def fx_estornudo():
    d = .7; n = int(d * SR)
    x = bp(noise(d), 2000, 7000) * np.exp(-np.arange(n) / SR / .12) * 1.2 + lp(noise(d), 900) * np.exp(-np.arange(n) / SR / .2)
    x += np.sin(2 * np.pi * np.cumsum(np.linspace(140, 40, n)) / SR) * np.exp(-np.arange(n) / SR / .15) * 1.5
    x[:int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR))
    return norm(x, .95)
def fx_vuelo():
    d = 2.2; t = tt(d); f = 500 + 900 * np.sin(np.pi * t / d * .9)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.8 + .2 * np.sin(2 * np.pi * 6 * t))
    return norm(x * env(len(t), .05, .3), .4)
def fx_aterriza():
    d = .5; n = int(d * SR)
    x = np.sin(2 * np.pi * np.cumsum(np.linspace(110, 45, n)) / SR) * np.exp(-np.arange(n) / SR / .12) * 1.4 + lp(noise(d), 400) * np.exp(-np.arange(n) / SR / .06)
    return norm(x, .9)
def fx_sirena():
    d = 2.2; t = tt(d); f = np.where((t * 2.2) % 1 < .5, 660, 880)
    f = lp(f.astype(float), 30); x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return norm(lp(x, 3000) * env(len(t), .05, .9) * np.linspace(1, .4, len(t)), .45)
def fx_tachan():
    out = np.zeros(int(1.8 * SR))
    for s0, notas, dur in [(0, [261.6, 329.6, 392.0], .16), (.22, [349.2, 440.0, 523.3, 698.5], 1.4)]:
        s = int(s0 * SR); n = int(dur * SR); t = np.arange(n) / SR; acc = np.zeros(n)
        for f in notas:
            for det in (-.003, .003): acc += 2 * ((f * (1 + det) * t) % 1) - 1
        acc = lp(acc, 2600) * env(n, .01, min(.5, dur * .6)) * (np.exp(-t / .6) * .6 + .4)
        out[s:s + n] += acc
    return norm(out, .7)


# ---- efectos del súper (vídeo 02) ----
def _pitido(f=1900, d=.05, v=1.0):
    t = tt(d); return np.sin(2 * np.pi * f * t) * np.exp(-t / .03) * v
def fx_pip():
    x = np.zeros(int(.12 * SR)); p = _pitido(); x[:len(p)] = p; return norm(x, .7)
PIPS_A, PIPS_B = 2.5, .45        # misma fórmula que en escenas.js: fase = A*t + B*t^2
def fx_pips():
    d = 4.8; out = np.zeros(int(d * SR)); n = 1
    while True:
        tn = (-PIPS_A + np.sqrt(PIPS_A ** 2 + 4 * PIPS_B * n)) / (2 * PIPS_B)
        if tn > d - .1: break
        p = _pitido(1900 if n % 2 else 2300, .05); s = int(tn * SR); out[s:s + len(p)] += p; n += 1
    return norm(out, .6)
def fx_aplausos():
    d = 5.2; out = np.zeros(int(d * SR)); dens = lambda u: np.sin(np.pi * min(1, u)) ** .6
    for _ in range(520):
        u = rng.random(); s = int(u * (d - .1) * SR)
        if rng.random() > dens(u) + .15: continue
        m = int(.03 * SR); out[s:s + m] += bp(noise(.03), 1200, 5500) * np.exp(-np.arange(m) / SR / .006) * (.4 + rng.random() * .6)
    return norm(lp(out, 6000), .8)
def fx_timbre():
    out = np.zeros(int(1.2 * SR))
    for s0, f in [(0, 880), (.3, 660)]:
        t = np.arange(int(.9 * SR)) / SR; x = (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t / .22)
        s = int(s0 * SR); out[s:s + len(x)] += x[:len(out) - s]
    return norm(out, .6)
def fx_idea():
    d = .5; t = tt(d); f = np.where(t < .12, 1319, 1760); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .2)
    return norm(x * env(len(t), .004, .1), .5)
def fx_caja():
    out = np.zeros(int(1.0 * SR)); n = int(.12 * SR)
    out[:n] += lp(noise(.12), 1200) * np.exp(-np.arange(n) / SR / .04) * .8
    s = int(.1 * SR); t = np.arange(int(.9 * SR)) / SR
    cling = (np.sin(2 * np.pi * 2400 * t) + .6 * np.sin(2 * np.pi * 3100 * t) + .3 * np.sin(2 * np.pi * 4300 * t)) * np.exp(-t / .3)
    out[s:s + len(cling)] += cling[:len(out) - s] * .8
    return norm(out, .7)
def fx_reja():
    d = 1.6; t = tt(d); x = np.zeros_like(t)
    for f, a in [(523, 1), (1443, .7), (2824, .5), (4655, .35), (6100, .25)]: x += a * np.sin(2 * np.pi * f * t) * np.exp(-t / (.5 if f < 2000 else .25))
    x[:int(.01 * SR)] += hp(noise(.01), 2000) * 2
    return norm(x, .8)


# ---- efectos de la calle (vídeo 03) ----
def fx_motor(d=20.0):
    t = tt(d); f = 150 + 40 * np.sin(2 * np.pi * .3 * t) + 30 * t / d
    ph = np.cumsum(f) / SR
    x = (2 * (ph % 1) - 1) * .5 + np.sin(2 * np.pi * ph * 2) * .4 + np.sin(2 * np.pi * 1200 * t * (1 + .08 * np.sin(2 * np.pi * .5 * t))) * .05
    x = lp(x, 1800) * env(len(t), .3, min(.6, d / 4))
    return norm(x, .6)
def fx_ladridos():
    d = 2.6; out = np.zeros(int(d * SR))
    for i, (s0, f0) in enumerate([(0, 520), (.28, 430), (.55, 600), (.95, 480), (1.25, 560), (1.6, 450), (1.9, 580)]):
        n = int(.16 * SR); t = np.arange(n) / SR; f = f0 * (1 - .35 * t / .16)
        b = (np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(4 * np.pi * np.cumsum(f) / SR) + .4 * bp(noise(.16), 700, 2500)) * np.exp(-t / .07)
        s = int(s0 * SR); out[s:s + n] += b[:len(out) - s]
    return norm(out, .7)
def fx_chirrido():
    d = 1.1; n = int(d * SR); t = np.arange(n) / SR
    cen = 3200 - 1700 * t / d; x = np.zeros(n)
    for i in range(0, n, 1024):
        seg = noise(1024 / SR)[:min(1024, n - i)]; x[i:i + len(seg)] = bp(seg, max(300, cen[i] * .85), cen[i] * 1.15)
    x *= (1 - t / d) ** .5 * 2
    x[int(.95 * SR):] += 0
    return norm(x, .8)
def fx_esposas():
    out = np.zeros(int(.8 * SR))
    for s0 in (0, .2):
        s = int(s0 * SR); n = int(.2 * SR); t = np.arange(n) / SR
        out[s:s + n] += (hp(noise(.2), 3000) * np.exp(-t / .01) * 1.2 + np.sin(2 * np.pi * 3300 * t) * np.exp(-t / .08) + np.sin(2 * np.pi * 5100 * t) * np.exp(-t / .05) * .5)
    return norm(out, .6)

FX = {k[3:]: v for k, v in globals().items() if k.startswith('fx_')}
GAIN_FX = {'motor': .1, 'ladridos': .4, 'chirrido': .6, 'esposas': .55, 'pip': .45, 'pips': .4, 'aplausos': .5, 'timbre': .5, 'idea': .5, 'caja': .7, 'reja': .8, 'pop': .5, 'swish': .5, 'derrite': .8, 'brillo': .55, 'salto': .55, 'chapuzon': .9, 'burbujas': .55, 'emerge': 1.0,
           'gruñido': .8, 'camaras': .6, 'inspira': .65, 'estornudo': 1.0, 'vuelo': .5, 'aterriza': .9, 'sirena': .55, 'tachan': .8}

# ---------------- música ----------------
def pluck(f, d, bright=.5):
    n = int(d * SR); N = max(2, int(SR / f)); buf = rng.uniform(-1, 1, N) * 0.8; out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % N]
        buf[i % N] = bright * buf[i % N] + (1 - bright) * 0.5 * (buf[i % N] + buf[(i + 1) % N]) * .996
    return out
def pluck_fast(f, d):
    # Karplus-Strong vectorizado por bloques del periodo
    n = int(d * SR); N = max(2, int(round(SR / f))); buf = rng.uniform(-1, 1, N); out = np.zeros(n)
    pos = 0
    while pos < n:
        m = min(N, n - pos); out[pos:pos + m] = buf[:m]
        nb = 0.5 * (buf + np.roll(buf, -1)) * .994; buf = nb; pos += N
    return out * np.exp(-np.arange(n) / SR / .9)
def musica(dur, bpm, paradas):
    beat = 60 / bpm; n = int(dur * SR) + SR; mus = np.zeros(n); bass = np.zeros(n); perc = np.zeros(n)
    acordes = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]
    bajos = [65.4, 55.0, 87.3, 98.0]
    patron = [0, 2, 1, 2, 0, 2, 1, 2]
    nb = int(dur / beat) + 2
    for b in range(nb):
        t0 = b * beat; ac = (b // 4) % 4; ch = acordes[ac]
        for h in range(2):  # corcheas
            s = int((t0 + h * beat / 2) * SR); idx = patron[(b * 2 + h) % 8]
            f = ch[idx] * (2 if (b % 8 >= 4 and h == 1) else 1)
            p = pluck_fast(f, .5) * (.5 if h else .65)
            e = min(n, s + len(p)); mus[s:e] += p[:e - s]
        # bajo saltarín en negras
        s = int(t0 * SR); m = int(beat * .8 * SR); tb = np.arange(m) / SR
        fb = bajos[ac] * (1.5 if b % 2 else 1)
        bb = (np.sin(2 * np.pi * fb * tb) + .3 * np.sin(4 * np.pi * fb * tb)) * np.exp(-tb / .25)
        e = min(n, s + m); bass[s:e] += bb[:e - s] * .8
        # percusión: bombo 1 y 3, chasquido 2 y 4, shaker en corcheas
        if b % 2 == 0:
            m = int(.18 * SR); k = np.sin(2 * np.pi * np.cumsum(np.linspace(130, 45, m)) / SR) * np.exp(-np.arange(m) / SR / .06)
            perc[s:s + m] += k * .9
        else:
            m = int(.12 * SR); perc[s:s + m] += bp(noise(.12), 1200, 5000) * np.exp(-np.arange(m) / SR / .03) * .45
        for h in range(2):
            s2 = int((t0 + h * beat / 2) * SR); m = int(.05 * SR)
            perc[s2:s2 + m] += hp(noise(.05), 6000) * np.exp(-np.arange(m) / SR / .015) * (.25 if h else .15)
    x = lp(mus, 5000) * .7 + bass * .9 + perc * .8
    # paradas dramáticas
    g = np.ones(n)
    for a, b in paradas:
        ia, ib = int(a * SR), int(b * SR); fade = int(.08 * SR)
        g[ia:ib] = 0; g[max(0, ia - fade):ia] *= np.linspace(1, 0, min(fade, ia)); g[ib:ib + int(.3 * SR)] *= np.linspace(0, 1, len(g[ib:ib + int(.3 * SR)]))
    return (x * g)[:int(dur * SR)]

# ---------------- mezcla ----------------
def main(vdir):
    B = os.path.join(vdir, 'build')
    T = json.load(open(os.path.join(B, 'tiempos.json')))
    g = json.loads(subprocess.check_output(['node', '-e', f"console.log(JSON.stringify(require('{os.path.abspath(vdir)}/guion.js')))"]))
    dur = T['duracion']; n = int(dur * SR) + 1
    voz = np.zeros(n); fx = np.zeros(n)
    for lid, Lx in T['lineas'].items():
        a, sr = sf.read(os.path.join(B, 'voz', lid + '.wav'))
        a = resample_poly(a, SR, sr); s = int(Lx['ini'] * SR); e = min(n, s + len(a)); voz[s:e] += a[:e - s]
    voz = hp(voz, 80)
    for it in g['sfx']:
        fn = FX[it['sfx']]
        x = (fn(T['momentos'][it['hasta']] - T['momentos'][it['at']] - it.get('off', 0)) if 'hasta' in it else fn()) * GAIN_FX.get(it['sfx'], .7)
        s = int((T['momentos'][it['at']] + it.get('off', 0)) * SR); s = max(0, s); e = min(n, s + len(x)); fx[s:e] += x[:e - s]
    paradas = [(T['momentos'][a], T['momentos'][b]) for a, b in g['musica']['para']] + [(T['momentos'][g['musica'].get('fin', 'final')], dur + 1)]
    mus = musica(dur, g['musica']['bpm'], paradas); mus = np.pad(mus, (0, n - len(mus)))
    # ducking: música baja cuando hay voz
    habla = np.zeros(n)
    for Lx in T['lineas'].values(): habla[int(Lx['ini'] * SR):int(Lx['fin'] * SR)] = 1
    k = int(.25 * SR); suave = np.convolve(habla, np.ones(k) / k, 'same')
    meter = pyln.Meter(SR)
    lv = meter.integrated_loudness(voz)
    voz *= 10 ** ((-16 - lv) / 20)
    lm = meter.integrated_loudness(mus); mus *= 10 ** ((g['musica'].get('db', -26) - lm) / 20)   # base de la música
    mus *= 1 - suave * (1 - 10 ** (-6 / 20))                             # -6 dB más mientras se habla
    lf = meter.integrated_loudness(fx[np.abs(fx) > 0] if np.any(fx) else fx); fx *= 10 ** ((g['musica'].get('fxdb', -22) - lf) / 20)
    fondo = mus + fx
    # comprobar margen voz/fondo en los tramos con voz
    idx = habla > 0
    lv2 = meter.integrated_loudness(voz[idx]); lf2 = meter.integrated_loudness(fondo[idx])
    print(f'Voz: {lv2:.1f} LUFS · Fondo bajo la voz: {lf2:.1f} LUFS · margen {lv2 - lf2:.1f} dB (mínimo 10)')
    mezcla = voz + fondo
    sf.write(os.path.join(B, 'mezcla_bruta.wav'), np.stack([mezcla, mezcla], 1).astype(np.float32), SR, subtype='FLOAT')
    # normalización: ganancia a -14 LUFS + limitador a -3 dBFS (deja margen para el AAC), dos vueltas
    bruta = os.path.join(B, 'mezcla_bruta.wav'); final = os.path.join(B, 'mezcla.wav')
    gain = -14 - meter.integrated_loudness(mezcla)
    for _ in range(3):
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', bruta, '-af',
                        f'volume={gain:.2f}dB,alimiter=limit=0.70:attack=1:release=60:level=false,aresample=48000', '-ar', '48000', final], check=True)
        y, _ = sf.read(final); li = meter.integrated_loudness(y)
        if abs(li + 14) < 0.15: break
        gain += -14 - li
    print(f'Mezcla final: {li:.2f} LUFS')
    print('Mezcla lista:', os.path.join(B, 'mezcla.wav'))

if __name__ == '__main__':
    main(sys.argv[1])
