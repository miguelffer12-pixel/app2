# Código nuevo del vídeo 02 («El cajero del súper»)

Todo el código está en el repositorio. Este documento solo resume lo que se añadió al kit (ver `codigo-kit.md` para el resto).

## `kit/lib/super.js` (atrezo del súper; `render.js` carga ahora todos los `kit/lib/*.js`)
- Constantes del mundo: suelo en y=1300, mostrador centrado en `CX=400`, tapa del mostrador en `CYT=1120`, cola desde `XQ=800` hacia la derecha.
- `fondoSuper()` estanterías con productos, banner «SUPER BARATÓN» y suelo (se calcula una vez).
- `gente(i, {brazos:'abajo|aplaude|alto|cruzados', mood, bolsa, item})` gente de relleno con las mismas caras que Tito.
- `colaPersonas(t, n, Lc, {spots, mood, mood2, brazos2, itemF, salida})` cola de n personas; `Lc` = cuántas han pagado (continuo); los que pagan caminan a su sitio `spots[i]`.
- `mostradorFrente({pip})`, `registradora({total, cajon})`, `itemsCinta(ph, {off, solo})` caja del súper: los artículos pasan por el escáner cuando la fase `ph` es un número entero (el pip del audio sale de la misma fórmula).
- `articulo(n)` yogur, sandía, pan, leche, lata, huevos.
- `cajera({mood, brazoI, brazoD, objeto, objetoI})`, `taza()`, `movil()`, `billetes()`.
- `cartelVuelvo(x, y, escala, rot, k)` cartel; con `k` de 0 a 1 se tacha «MIN» y aparece «DÍAS».
- `chalecoColgado`, `bombilla`, `reloj`, `fachadaSuper`, `celdaFondo`, `celdaBarras`, `camT`, `mezclaCam`.
- `tito({chaleco:true})` (en `cuaderno.js`): chaleco naranja.

## Truco para poner a Tito detrás de un mostrador
Se dibuja con `sinPiernas:true` a y=1215 (más arriba que el suelo, como si estuviera más al fondo), entre la registradora y `mostradorFrente()`, que le tapa el cuerpo.

## `kit/audio.py`
- Efectos nuevos: `pip`, `pips` (aceleran con `fase = 2,5·t + 0,45·t²`, la misma fórmula que `phMontaje` en `escenas.js`), `aplausos`, `timbre`, `idea`, `caja`, `reja`.
- `musica.fin` en `guion.js`: nombre del momento donde se corta la música (por defecto `final`).

## `kit/voz.py`
- Personaje nuevo `cajera`: `ef_dora` a velocidad 1,12.

## `kit/render.js`
- `--solo 3,10` vuelve a pintar solo esas escenas (por número) y reúne el vídeo con las demás.
