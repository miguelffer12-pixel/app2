# Código nuevo del vídeo 03 («Patinete sin freno»)

## `kit/lib/calle.js`
- `crearSS(claves, dur)` devuelve `S(t)`, el recorrido acumulado a partir de claves de velocidad `[[t, v], …]`. Con él, un obstáculo que pasa junto a Tito en el instante `Tp` está a `SS(Tp) - SS(t)` píxeles de Tito. Así los gags caen justo en la frase del guion.
- `edificios(S)`, `calzada(S)`: fondo de la Gran Vía con parallax (el fondo se aclara con una capa crema para que destaquen los personajes).
- `patinete(S)`: patinete de perfil (suelo en 0, ruedas que giran con `S`). Tito va encima con los pies en y=1238; la mano derecha llega al manillar con `brazoD: 50`.
- `capaMantel(t, caida)`, `mesaTerraza(x, tela, susto, i, color)`, `perro(t, x, y, i, corre, escala)`, `estatua(mira)`, `pedestal()`.
- `ramirez({pie})` (en `cuaderno.js`): `pie` de 0 a 1 estira la pierna derecha para pisar el guardabarros.

## `videos/03-patinete-gran-via/escenas.js`
- `calleDibuja(t)` pinta todo el recorrido; se reutiliza en varias escenas (de 8 a 10 s cada una) para que el render vaya en paralelo.
- Una escena larga conviene partirla en varias entradas de `ESCENAS` con la misma función `dibuja`.
- Cámara: `CAMA` (primer plano de Tito) se mezcla con `CAMB` (más abierta, para que quepa Ramírez en el primer plano).

## `kit/audio.py`
- Efectos nuevos: `motor(d)` (duración según `hasta` en el efecto), `ladridos`, `chirrido`, `esposas`.
- En `guion.js`, `{ sfx: 'motor', at: 'calle', hasta: 'freno' }` dura desde `calle` hasta `freno`.
- Niveles por vídeo en `musica`: `db` (música, -26 por defecto) y `fxdb` (efectos, -22 por defecto). Si el margen voz/fondo sale por debajo de 10 dB, bajar estos valores.
