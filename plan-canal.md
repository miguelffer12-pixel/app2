# Plan del canal — «Tito la lía»

Documento de referencia. Cualquier chat que produzca vídeos de este canal lo sigue al pie de la letra.

## 1. Concepto (decidido el 01/12/2026)

- **Protagonista:** Tito, un muñeco de cuaderno que siempre la lía por la ciudad.
- **Regla fija de la serie:** cada vídeo termina con Tito detenido por la **agente Ramírez**, que siempre le suelta «Otra vez tú» (o una variante). Es la coletilla del canal.
- **Tono:** comedia blanca, absurda y con cariño. No es de terror. Tito no es malo: es optimista, impulsivo y con mala suerte. Nadie sale herido de verdad.
- **Formato:** historia cerrada de unos 60 s con el mismo protagonista. Se entiende sin haber visto ninguna otra.
- **Público:** España, de 16 a 45 años. Humor de aquí: calor de agosto, el bar, el metro, el súper, las fiestas del pueblo...

### Por qué este formato (vidIQ, 01/12/2026)
- Las historias animadas narradas de 60–90 s en español están sacando de 8 a 300 veces la media de cuentas pequeñas en TikTok.
- La sátira de la vida en España con un personaje fijo («Cobrar la nómina en España») sacó 118 veces la media de su cuenta.
- Un personaje que se repite hace que la gente te reconozca y vuelva.

## 2. Reparto y voces (Kokoro)

| Personaje | Voz | Velocidad | Cómo habla |
|---|---|---|---|
| Narrador | em_alex | 1.0 | Cercano, como contándoselo a un amigo en el bar. Frases cortas. |
| Tito | em_santa | 1.1 | Optimista, rápido, frases de cuñado simpático. |
| Agente Ramírez | ef_dora | 0.95 | Seca, cansada de Tito. Pocas palabras. |

Personajes de un solo vídeo: se reutiliza una de estas voces cambiando la velocidad.

## 3. Estilo visual: «cuaderno con colores»

- **Fondo:** hoja de libreta (crema #FBF7EC, renglones azules #A9C6E8, margen rojo #F09A9A) con textura de papel.
- **Trazo:** tinta #1F2433 temblorosa, con un filtro de desplazamiento cuya semilla cambia cada 3 fotogramas («boil» de dibujo a mano).
- **Color:** relleno de rotulador plano, ligeramente desplazado del trazo, como coloreado a mano.
- **Paleta de rotulador:** rojo #E0453A, amarillo #FFD84D, azul #3D7BD9, verde #4CB86B, naranja #FF8A3D, rosa #F48FB1, morado #8E6CCF, gris #9AA0AE.
- **Tito:** cabeza grande redonda (piel #FFD9B8), ojos de punto, gorra roja hacia atrás, camiseta amarilla, pantalón azul, brazos y piernas de palito.
- **Agente Ramírez:** uniforme azul marino #2B3A67, gorra de policía con placa amarilla, moño, gesto serio.
- **Letra:** Patrick Hand (rotulador) para títulos y subtítulos.
- **Gancho:** dos líneas arriba, sobre un brochazo de rotulador amarillo.
- **Subtítulos:** de 2 a 4 palabras, tinta oscura con contorno crema; la palabra clave va en color (rojo o azul).

## 4. Normas técnicas (fijas)

- MP4 vertical 1080×1920, 30 fps. Duración de unos 60 s; si se busca monetización, de 61 a 65 s.
- Zonas seguras: nada importante en el 20 % inferior (y > 1536) ni en el 12 % derecho (x > 950).
- Audio: voz al menos 10 dB por encima del fondo. Mezcla final a −14 LUFS y −2 dBTP. AAC a 192 kbps.
- Cada entrega lleva: MP4, portada JPG y texto del post (gancho en la primera línea, unas líneas, de 5 a 8 hashtags en español y recordatorio de marcarlo como contenido generado con IA).
- No se publica nada automáticamente: publica el dueño del canal.

## 5. Cómo se hace

- Código en `kit/` (explicado en `codigo-kit.md`). Cada vídeo vive en `videos/NN-nombre/`.
- El guion es un timeline (`guion.js`): momentos con nombre, silencios y líneas con sus trozos de subtítulo. Todo se coloca con los tiempos reales de la voz.
- Voz: Kokoro (kokoro-onnx), con los modelos en `/home/user/models` (se descargan si faltan).
- Música y efectos generados con numpy/scipy.
- Revisión: hoja de contactos con un fotograma cada 1,5 s, mirada a tamaño de móvil, antes del render final.

## 6. Reglas de guion

- Gancho fuerte en el primer segundo, escrito en pantalla y en la primera línea del post.
- Una idea por vídeo: un sitio de la ciudad, una tontería de Tito y una consecuencia que va a más.
- Lo que se plantea al principio se paga al final. El final sorprende, se entiende en 2 s y no se explica.
- Estructura base: gancho (el peor momento) → «X ANTES» → la idea de Tito → escalada → caos → llega Ramírez («Otra vez tú») → remate visual sin narración.
- Narración natural: frases cortas, español de España, sin calcos del inglés. No narrar lo que ya se ve.
- Revisión en 3 pasadas (lógica, oído, impacto). El gancho y el final necesitan un 8/10 o más. Se guarda en el documento del vídeo.

## 7. Modelos y consumo

- Opus: primer vídeo (crea el kit) y vídeos con mucho dibujo nuevo. Sonnet: vídeos que reutilizan el kit.
- Un chat nuevo por vídeo o por tanda.

## 7b. Lecciones del kit (para ahorrar tiempo)
- Zoom: con la cámara a 1,0 los personajes se ven diminutos en el móvil. Usa 1,3–1,8 en primeros planos y no bajes de 1,0.
- Cada vídeo termina con un remate visual distinto que paga algo del principio (vídeo 1: «PROHIBIDO TITO»; vídeo 2: «VUELVO EN 5 DÍAS»).
- Antes de renderizar: hoja de contactos y 3–4 fotogramas a tamaño real. El render completo tarda unos 3,5 minutos.
- Si el margen voz/fondo del audio sale < 10 dB, bajar `db` (música) y `fxdb` (efectos) en `musica` del `guion.js`.
- Reutilizar un personaje o decorado: está en `kit/lib/` (cuaderno.js y super.js).

## 8. Cola de ideas

| # | Título provisional | Sitio | Estado |
|---|---|---|---|
| 1 | La fuente del zoo | Zoo | Hecho (01/12/2026) |
| 2 | El cajero del súper (la cajera se va 5 min y Tito cobra por ella) | Supermercado | Hecho (01/12/2026) |
| 3 | Patinete sin freno (por la Gran Vía) | Centro | Hecho (01/12/2026) |
| 4 | La siesta en el escaparate de la tienda de colchones | Tienda | Idea |
| 5 | El globo de la fiesta del pueblo (se eleva atado a 200 globos) | Fiestas | Idea |
| 6 | Turista por un día (se cuela en un autobús turístico y acaba de guía) | Bus turístico | Idea |
| 7 | La boda equivocada (entra en la boda que no es y da el discurso) | Iglesia / banquete | Idea |
| 8 | El último churro (pelea por el último churro de la churrería) | Churrería | Idea |
