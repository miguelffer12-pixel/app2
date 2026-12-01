# Código del kit «Cuaderno con colores»

Esto es todo lo necesario para que cualquier chat produzca un vídeo nuevo de «Tito la lía». Se escribió desde cero porque en el proyecto no había ningún `codigo-*.md` del canal de stickman.

## Estructura

```
kit/
  fonts/            fuentes (Patrick Hand = rotulador; Fredoka, Anton y Bebas de reserva)
  assets/papel.jpg  hoja de libreta de fondo (la genera kit/papel.py)
  lib/cuaderno.js   librería de dibujo: Tito, Ramírez, Gertrudis, decorados, subtítulos…
  voz.py            voz con Kokoro y cálculo de tiempos reales  -> build/voz/*.wav, build/tiempos.json
  render.js         fotogramas en Chrome → ffmpeg                -> build/video.mp4, hoja.jpg, portada.jpg
  audio.py          música, efectos y mezcla                     -> build/mezcla.wav (-14 LUFS, -2 dBTP)
  entrega.sh        une vídeo y audio, hace la portada y comprueba -> entregas/<vídeo>/
videos/NN-nombre/
  guion.js          timeline (momentos, silencios, líneas con trozos de subtítulo, efectos)
  escenas.js        dibujo de cada escena en función del tiempo
  guion.md          guion legible + sección Revisión
  post.txt          texto del post
```

## Pasos para un vídeo nuevo

```bash
# 0) una vez por máquina (si faltan)
pip install kokoro-onnx soundfile scipy pyloudnorm
mkdir -p /home/user/models && cd /home/user/models
curl -L -C - -o kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -L -C - -o voices-v1.0.bin  https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
cd /home/user/app2

# 1) copiar la carpeta de un vídeo anterior como plantilla y escribir guion.js
python3 kit/voz.py videos/NN-nombre                  # voz + tiempos (repetir hasta que dure 61–65 s)
node kit/render.js videos/NN-nombre --hoja 1.5       # hoja de contactos: revisar como en el móvil
node kit/render.js videos/NN-nombre --fotos 12.5,40  # fotogramas sueltos a tamaño real
node kit/render.js videos/NN-nombre                  # render completo (unos 3 min para 60 s)
node kit/render.js videos/NN-nombre --solo 0,7       # vuelve a pintar solo esas escenas y reúne el vídeo
python3 kit/audio.py videos/NN-nombre                # música + efectos + mezcla
bash kit/entrega.sh videos/NN-nombre 3.5             # MP4 final + portada (fotograma 3,5 s) + post
```

## El timeline (`guion.js`)

```js
{ m: 'salto' }                                         // momento con nombre (no dura nada)
{ p: 0.6 }                                             // silencio
{ id: 'l05', q: 'narrador', t: 'Y entonces, la vio.',  // línea: quién, texto para la voz
  subs: ['Y entonces,', 'la *vio*.'] }                 // subtítulos de 2–4 palabras; *clave* en rojo
sfx: [{ sfx: 'chapuzon', at: 'salto', off: 0.55 }]     // efecto colgado de un momento
musica: { bpm: 104, para: [['sube', 'gertrudis']] }    // tramos en los que la música se corta
```
- Voces: narrador `em_alex` 1.0 · Tito `em_santa` 1.1 · Ramírez `ef_dora` 0.95 (en `kit/voz.py`).
- Los tiempos de los trozos de subtítulo se reparten dentro de la línea según su número de letras.
- `voz.py` guarda una caché: solo vuelve a generar las líneas que cambian.

## Las escenas (`escenas.js`)

```js
var ESCENAS = [
  { desde: 'salto', hasta: 'chorro', sinSubs: false, dibuja: function (t) {
      return { fondo: '', tinta: '<svg con trazo tembloroso>', texto: '<svg sin temblor (letreros)>' };
  } },
];
var PORTADA = function () { return '<svg extra para la portada>'; };
```
- `t` es el tiempo global en segundos. Usa `M('momento')` y `L('l05').ini / .fin` en lugar de números fijos.
- `desde` y `hasta` pueden ser un nombre de momento o un número de segundos (por ejemplo `M('vuelo') + 2.45`).
- La capa `tinta` recibe el filtro de trazo tembloroso, que cambia cada 3 fotogramas; `texto` se pinta limpio encima.
- Cámara: `cam(fx, fy, zoom, svg, sx, sy)` lleva el punto del mundo (fx, fy) al punto de pantalla (sx, sy). Por defecto, (475, 900).
- Zona segura: lo importante, con x < 950 e y < 1536. Los subtítulos van en (475, 1440).

## Librería `kit/lib/cuaderno.js` (resumen)

| Función | Qué dibuja |
|---|---|
| `tito({mood, mira, brazoI, brazoD, paso, sinPiernas, gorra, objeto})` | Tito con los pies en (0,0) y la cabeza en y = -290. Expresiones (`mood`): normal, feliz, susto, panico, triste, duda, enamorado, cerrados, incomodo. |
| `ramirez({mood, brazoI, brazoD})` | Agente Ramírez (≈420 px de alto). `mood`: seria, harta, cerrados. |
| `gertrudis({ojos, nariz, boca, gorra, mira})` | Hipopótama de frente, con el centro de la cabeza en (0,0). |
| `cara(mood, mira)` | Solo la cara, reutilizable. |
| `piscina / piscinaFrente / chorro / burbujas / salpicon` | Agua. Para ocultar lo que queda bajo el agua: `clipPath` con `sumergido()`. |
| `arbol, arbusto, valla, sol, termometro, helado, persona, cochePolicia` | Decorados y atrezo. |
| `brillo, exclam, interrog, lineasMov` | Recursos de cómic. |
| `titular(lineas, x, y, size, colores, fondo)` | Gancho con brochazo de rotulador. |
| `tarjeta(t, t0, 'MEDIA HORA ANTES')` | Tarjeta de transición. |
| `subtitulos(t)` | Subtítulo dinámico con «pop» y la palabra clave en rojo. |
| `prog, eIO, eOut, eBack, shake, hash` | Tiempo, curvas de animación, sacudida y azar determinista. |

## Sonido (`kit/audio.py`)
- Efectos sintetizados: pop, swish, derrite, brillo, salto, chapuzon, burbujas, emerge, gruñido, camaras, inspira, estornudo, vuelo, aterriza, sirena, tachan. Para añadir uno, crea una función `fx_nombre()` y ya se puede usar en `guion.js`.
- Música: ukelele (Karplus-Strong) en Do–Lam–Fa–Sol, bajo saltarín, bombo y shaker. Se corta en los tramos `para` y desde el momento `final`.
- Niveles: la voz a -16 LUFS, la música base a -26 y 6 dB más baja mientras se habla, los efectos a -22. El script avisa del margen entre voz y fondo (mínimo 10 dB; en el vídeo 01 salió 13,7).
- Final: ganancia hasta -14 LUFS y limitador a -3 dBFS, para que tras el AAC quede por debajo de -2 dBTP.
