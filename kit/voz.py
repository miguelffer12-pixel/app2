"""Genera la voz de cada línea del guion con Kokoro y calcula los tiempos reales.
Uso: python3 kit/voz.py videos/01-fuente-zoo
Salida: <video>/build/voz/<id>.wav y <video>/build/tiempos.json
"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf

MODELOS = os.environ.get('KOKORO_DIR', '/home/user/models')
VOCES = {  # personaje: (voz, velocidad)
    'narrador': ('em_alex', 1.0),
    'tito': ('em_santa', 1.1),
    'ramirez': ('ef_dora', 0.95),
    'cajera': ('ef_dora', 1.12),   # misma voz que Ramírez, más rápida y alegre
}
SR = 24000

def cargar_guion(vdir):
    js = f"console.log(JSON.stringify(require('{os.path.abspath(vdir)}/guion.js')))"
    return json.loads(subprocess.check_output(['node', '-e', js]))

def recortar(a, umbral=0.012, margen=0.03):
    idx = np.where(np.abs(a) > umbral)[0]
    if len(idx) == 0: return a
    i0 = max(0, idx[0] - int(margen * SR)); i1 = min(len(a), idx[-1] + int(margen * SR))
    return a[i0:i1]

def main(vdir):
    g = cargar_guion(vdir)
    out = os.path.join(vdir, 'build', 'voz'); os.makedirs(out, exist_ok=True)
    cache_f = os.path.join(out, 'cache.json')
    cache = json.load(open(cache_f)) if os.path.exists(cache_f) else {}
    k = None
    durs = {}
    for it in g['items']:
        if 'id' not in it: continue
        voz, vel = VOCES[it['q']]
        clave = f"{voz}|{vel}|{it['t']}"
        wav = os.path.join(out, it['id'] + '.wav')
        if cache.get(it['id']) != clave or not os.path.exists(wav):
            if k is None:
                from kokoro_onnx import Kokoro
                k = Kokoro(f'{MODELOS}/kokoro-v1.0.onnx', f'{MODELOS}/voices-v1.0.bin')
            a, sr = k.create(it['t'], voice=voz, speed=vel, lang='es')
            a = recortar(np.asarray(a, dtype=np.float32))
            sf.write(wav, a, sr); cache[it['id']] = clave
        durs[it['id']] = sf.info(wav).duration
    json.dump(cache, open(cache_f, 'w'))
    # tiempos
    t = 0.0; T = {'momentos': {}, 'lineas': {}}
    for it in g['items']:
        if 'm' in it: T['momentos'][it['m']] = round(t, 3)
        elif 'p' in it: t += it['p']
        else:
            d = durs[it['id']]; L = {'q': it['q'], 'ini': round(t, 3), 'fin': round(t + d, 3), 'subs': []}
            if it.get('subs'):
                # reparte el tiempo de la línea entre los trozos según su número de letras
                pesos = [len(s.replace('*', '')) + 3 for s in it['subs']]; tot = sum(pesos); acc = t
                for s, w in zip(it['subs'], pesos):
                    dd = d * w / tot; L['subs'].append({'txt': s, 'ini': round(acc, 3), 'fin': round(acc + dd, 3)}); acc += dd
            T['lineas'][it['id']] = L; t += d
    T['duracion'] = round(t, 3)
    json.dump(T, open(os.path.join(vdir, 'build', 'tiempos.json'), 'w'), indent=1, ensure_ascii=False)
    print('Duración total: %.2f s' % t)

if __name__ == '__main__':
    main(sys.argv[1])
