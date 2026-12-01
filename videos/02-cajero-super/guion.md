# 02 — El cajero del súper

- **Duración:** 61,2 s (dentro del tramo de 61 a 65 s para monetización).
- **Idea:** un sábado a las 14:00, la cajera se ha ido con un cartel de «VUELVO EN 5 MIN» y la cola lleva 40. Tito se pone un chaleco y se planta en la caja. Cobra tan bien que la cola desaparece y la gente le aplaude. Vuelve la cajera, la caja cuadra (¡sobran 3 €!) y aun así llama a la policía. Ramírez: «Otra vez tú».
- **Planteamiento → pago:**
  - Cartel «VUELVO EN 5 MIN» → en la celda Tito lo tacha y escribe «5 DÍAS».
  - «Tito solo quería un yogur» → en la celda sigue con el yogur en la mano. Nunca lo pagó.
  - Gancho «NO TRABAJABA AHÍ» → Ramírez: «Te has hecho pasar por empleado» → Tito: «¿Del mes?».
- **Coletilla de la serie:** «Otra vez tú» (agente Ramírez).

## Guion (timeline en `guion.js`)

| t | Quién | Texto / acción |
|---|---|---|
| 0,0 | — | GANCHO: «SE PUSO A COBRAR EN EL SÚPER». Tito cobra con chaleco, la cola sonríe. |
| 0,3 | Narrador | Tito se puso a cobrar en el súper. |
| 2,5 | Narrador | Y no trabajaba allí. *(sello rojo «NO TRABAJABA AHÍ»)* |
| 4,6 | — | Tarjeta «SÁBADO, 14:00». |
| 5,6 | Narrador | Sábado, dos de la tarde. Tito solo quería un yogur. *(timbre de la puerta)* |
| 9,0 | Tito | Vuelvo en cinco minutos... ¡Y llevan cuarenta! *(zoom al cartel; «¡40 MIN!»)* |
| 11,9 | Narrador | Y a Tito se le ocurrió una idea. *(bombilla)* |
| 14,1 | Tito | Si cobro yo, se acaba la cola. Es matemática. *(camina hasta el chaleco)* |
| 17,2 | Narrador | Cogió un chaleco, se plantó en la caja... y nadie preguntó nada. |
| 21,1 | Tito | ¡Buenas! Uno con veinte. ¡Siguiente! *(pip del escáner y caja registradora)* |
| 23,0 | Narrador | Cada vez más rápido. *(pips cada vez más rápidos y contador de «CLIENTES»; la cola se vacía)* |
| 27,9 | Narrador | En veinte minutos, la cola había desaparecido. *(aplausos y confeti; Tito sube al mostrador)* |
| 31,1 | Narrador | Una señora le dio un beso. Un niño, un dibujo. |
| 34,8 | Narrador | Y entonces volvió la cajera. *(la gente se va; la cajera abre el cajón y cuenta)* |
| 38,7 | Cajera | Está todo... ¡Y sobran tres euros! |
| 40,9 | Tito | De nada. |
| 41,9 | Narrador | Aun así, llamó a la policía. |
| 44,5 | Ramírez | Tito. |
| 45,5 | Tito | Agente Ramírez. |
| 46,9 | Ramírez | Otra vez tú. |
| 48,1 | Tito | ¡Pero si he vaciado la cola! |
| 49,9 | Ramírez | Te has hecho pasar por empleado. |
| 52,2 | Tito | ¿Del mes? *(estrella en el chaleco)* |
| 53,0 | Ramírez | Al coche. |
| 54,0 | — | Sirena; el coche sale de la puerta del súper. |
| 56,4 | — | Celda: Tito tacha «MIN» y escribe «DÍAS» en el cartel. Tachán. Sin narración. |

## Revisión

### Pasada 1 — Lógica y datos (lo que pondría un escéptico)
- «¿Por qué nadie le pregunta nada?» → La cola solo quiere avanzar; el narrador lo dice («nadie preguntó nada»).
- «¿Y las tarjetas?» → El mostrador lleva el cartel «SOLO EFECTIVO», y por eso la cajera cuenta billetes.
- «¿Eso es un delito?» → Primera versión: «usurpación de funciones». Era un error: ese delito es de funciones públicas y no encaja con un súper. Cambiado a «Te has hecho pasar por empleado», que además da pie a «¿Del mes?».
- «Los 3 € que sobran» → Tito cobra bien y encima da bien el cambio; es el empujón final de lo bueno que era. El chiste es que aun así la cajera llama a la policía.
- Tiempos coherentes: 5 min anunciados / 40 min de cola / 20 min para vaciarla.
- Continuidad: el yogur que Tito iba a comprar no se pierde; vuelve en la celda.

### Pasada 2 — Oído (leído como un actor)
- «¡Buenas! Uno con veinte. ¡Siguiente!» suena a cajero de verdad.
- «Es matemática» (sin «es matemáticas»): como lo diría un cuñado.
- «Aun así, llamó a la policía» va tras un silencio corto para que caiga la frase.
- «¿Del mes?» es lo más corto posible; la voz sube al final.

### Pasada 3 — Impacto
- **Gancho: 8/10.** Escrito en pantalla y sello «NO TRABAJABA AHÍ» a los 2,5 s; ve a Tito de cajero con la cola detrás desde el fotograma 1. Primera versión: 6/10 (empezaba en la cola sin ver a Tito de cajero); reescrita.
- **Final: 8/10.** «VUELVO EN 5 MIN» → «VUELVO EN 5 DÍAS» se entiende en 2 s y no se explica; el yogur en la mano remata. Primera versión: 6/10 (terminaba en el coche).
- Riesgo: la parte del montaje (23–28 s) va sin narración durante unos 3 s; se mantiene porque los pips y el contador sostienen el ritmo.

## Entrega
- `entregas/02-cajero-super/02-cajero-super.mp4` (1080×1920, 30 fps, 61,2 s, −13,9 LUFS, −2,5 dBTP, AAC a 192 kbps)
- `entregas/02-cajero-super/02-cajero-super-portada.jpg`
- `entregas/02-cajero-super/02-cajero-super-post.txt`
