// Escenas del vídeo 02 — «El cajero del súper». Usa kit/lib/cuaderno.js y kit/lib/super.js.
var PIPS_A = 2.5, PIPS_B = 0.45;                       // misma fórmula que kit/audio.py (fx_pips)
var NP = 12;                                           // personas en la cola
var SPOTS = [[70, 1385], [790, 1385], [200, 1385], [920, 1385], [330, 1385], [1050, 1385], [135, 1440], [855, 1440], [265, 1440], [985, 1440], [395, 1440], [1115, 1440]];
var TOTALES = ['0,00', '1,20', '3,40', '4,10', '7,30', '8,00', '9,40', '2,15'];

// personas que ya han pagado (continuo)
function Lg(t) {
  var tp = M('pip1') + .6, tm = M('montaje');
  if (t < tp) return 0;
  if (t < tm) return clamp((t - tp) / .5, 0, 1);
  return Math.min(NP + 1.5, 1 + (t - tm) / .38);
}
function phMontaje(t) { var u = Math.max(0, t - M('montaje')); return 1 + PIPS_A * u + PIPS_B * u * u; }
function titoCaja(x, o, esc) { return at(x, 1215, esc || 1, 0, tito(Object.assign({ sinPiernas: true, chaleco: true }, o))); }
function confeti(t, t0, n) {
  var s = '', cols = [C.rojo, C.amarillo, C.azul, C.verde, C.rosa, C.naranja];
  for (var i = 0; i < n; i++) {
    var u = ((t - t0) * .5 + hash(i) ) % 1, x = 40 + hash(i + 5) * 1000 + Math.sin(t * 3 + i) * 30, y = 360 + u * 1100;
    s += '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="16" height="10" fill="' + cols[i % 6] + '" stroke="' + INK + '" stroke-width="2" transform="rotate(' + f1(t * 200 + i * 40) + ' ' + f1(x) + ' ' + f1(y) + ')"/>';
  }
  return s;
}
function dibujo() { return rrect(-30, -76, 60, 74, 3, C.blanco, 4) + linea('M-18 -34 q10 -14 18 0 q8 14 18 0', 3, C.rojo) + circ(0, -56, 8, C.amarillo, 3); }
function corazon(x, y, s) { return at(x, y, s, 0, mk('M0 14 l-22 -22 a12 12 0 0 1 22 -16 a12 12 0 0 1 22 16 Z', C.rojo, 5)); }

var ESCENAS = [
  // 1. GANCHO: Tito de cajero, cola contenta, gancho en pantalla
  { desde: 'inicio', hasta: 'antes', sinSubs: true, dibuja: function (t) {
    var ph = t * 1.4, pip = (ph % 1) < .3, t2 = L('l02').ini;
    var cp = colaPersonas(t, NP, 0, { mood: function () { return 'feliz'; }, brazos: function () { return 'abajo'; } });
    var w = fondoSuper() + cp.fondo + registradora({ total: TOTALES[Math.floor(ph) % 8] }) +
      titoCaja(CX + 60, { mood: 'feliz', mira: [8, 0], brazoI: 30, brazoD: 70 + Math.sin(ph * 6.28) * 28 }) +
      mostradorFrente({ pip: pip }) + itemsCinta(ph);
    var z = lerp(1.7, 1.8, eIO(prog(t, 0, M('antes'))));
    var tx = titular(['SE PUSO A COBRAR', 'EN EL SÚPER'], 475, 270, 90, [INK, C.azul], C.amarillo);
    if (t >= t2) {
      var k = eBack(prog(t, t2, t2 + .25));
      tx += at(475, 560, 1.6 - .6 * k, -6, '<g opacity="' + Math.min(1, k * 2) + '"><rect x="-370" y="-70" width="740" height="120" rx="14" fill="' + C.crema + '" stroke="' + C.rojo + '" stroke-width="12"/>' +
        txt('NO TRABAJABA AHÍ', 0, 28, 96, C.rojo) + '</g>');
      var k2 = prog(t, t2 + .5, t2 + .9);
      if (k2 > 0) tx += '<g opacity="' + k2 + '">' + linea('M250 650 Q170 760 290 880', 9, C.rojo) + linea('M262 850 L292 888 L318 846', 9, C.rojo) + '</g>';
    }
    return { tinta: camT([480, 1100, z, 475, 1060], w), texto: tx };
  } },

  // 2. SÁBADO, 14:00
  { desde: 'antes', hasta: 'entra', sinSubs: true, dibuja: function (t) {
    return { tinta: reloj(475, 1180, 110, 14, 0), texto: tarjeta(t, M('antes'), 'SÁBADO, 14:00', C.amarillo) };
  } },

  // 3. Tito entra con su yogur, ve la cola y el cartel
  { desde: 'entra', hasta: 'idea', dibuja: function (t) {
    var t0 = M('entra'), tc = M('cola'), l4 = L('l04'), llega = eOut(prog(t, t0, tc));
    var tx = lerp(1320, 780, llega), anda = llega < 1;
    var cp = colaPersonas(t, NP, 0, { mood: function (i) { return i % 3 === 0 ? 'incomodo' : 'normal'; } });
    var mood = t < l4.ini ? 'normal' : 'susto', mira = t < l4.ini ? [0, 0] : [-10, -4];
    var w = fondoSuper() + chalecoColgado(110, 1040, 1) + cp.fondo + registradora({ total: '0,00' }) + mostradorFrente({}) +
      cartelVuelvo(CX + 60, CYT - 150, .7, -2, 0) +
      at(tx, 1385, 1.1, 0, tito({ paso: anda ? t * 9 : null, mood: mood, mira: mira, brazoD: 60, brazoI: 20 + (anda ? Math.sin(t * 9) * 12 : 0), objeto: articulo(0) }));
    var c = mezclaCam([680, 1100, 1.0, 475, 900], [600, 1130, 1.4, 475, 930], eIO(prog(t, tc - .2, tc + .6)));
    var tg = '', ke = eBack(prog(t, l4.fin - .9, l4.fin - .6));
    if (ke > 0) tg = camT(c, at(CX + 60, CYT - 330, ke, -6, brocha(0, -16, 250, 96, C.amarillo, 0) + txt('¡40 MIN!', 0, 18, 76, C.rojo)));
    return { tinta: camT(c, w), texto: tg };
  } },

  // 4. Idea: bombilla y camina hasta el chaleco
  { desde: 'idea', hasta: 'caja', dibuja: function (t) {
    var ti = M('idea'), l5 = L('l05'), tc = M('caja');
    var camina = eIO(prog(t, ti + 2.3, tc)), tx = lerp(780, 125, camina), moviendo = camina > 0 && camina < 1;
    var cp = colaPersonas(t, NP, 0, { mood: function (i) { return i % 3 === 0 ? 'incomodo' : 'normal'; } });
    var w = fondoSuper() + chalecoColgado(110, 1040, 1) + cp.fondo + registradora({ total: '0,00' }) + mostradorFrente({}) + cartelVuelvo(CX + 60, CYT - 150, .7, -2, 0);
    var mood = t < ti + 1.4 ? 'susto' : 'feliz';
    w += at(tx, 1385, 1.1, 0, tito({ paso: moviendo ? t * 10 : null, mood: mood, brazoD: 60, brazoI: 20 + (moviendo ? Math.sin(t * 10) * 14 : 0), objeto: articulo(0) }));
    if (t > ti + 1.4 && t < ti + 2.6) w += bombilla(tx, 1385 - 440, 1, t);
    var c = mezclaCam([600, 1130, 1.4, 475, 930], [300, 1150, 1.1, 475, 940], eIO(prog(t, ti + 1.8, tc)));
    return { tinta: camT(c, w) };
  } },

  // 5. Coge el chaleco, se planta en la caja y cobra el primer yogur
  { desde: 'caja', hasta: 'montaje', dibuja: function (t) {
    var tc = M('caja'), tp = M('pip1'), peg = prog(t, tc + .2, tc + .6);
    var vest = t > tc + .6, rodea = eIO(prog(t, tc + 1.0, tc + 1.6)), cruza = eIO(prog(t, tc + 1.6, tc + 2.6));
    var ph = 1 + (t - tp) * 1.2, pip = (t > tp && t < tp + .3);
    var cp = colaPersonas(t, NP, Lg(t), { spots: function (i) { return SPOTS[i]; }, mood: function (i) { return t > tc + 2.8 && t < tp ? 'duda' : 'normal'; }, mood2: function () { return 'feliz'; } });
    var w = fondoSuper() + (vest ? '' : chalecoColgado(110, 1040, 1)) + cp.fondo + registradora({ total: t > tp + .05 ? '1,20' : '0,00' });
    var fy = lerp(1385, 1215, rodea), fx = lerp(125, CX + 60, cruza), esc = lerp(1.1, 1, rodea);
    var mood = t < tc + 2.6 ? (t < tc + 1.0 ? 'normal' : 'incomodo') : (t > tp ? 'feliz' : 'normal');
    var bd = t < tc + .8 ? lerp(60, 170, peg) : (t > tp - .2 && t < tp + .6 ? 75 + Math.sin((t - tp) * 20) * 20 : 40);
    var viaTito = at(fx, fy, esc, 0, tito({ sinPiernas: rodea >= 1, paso: (rodea > 0 && rodea < 1) || (cruza > 0 && cruza < 1) ? t * 10 : null, chaleco: vest, mood: mood, mira: [t > tc + 2.6 ? 8 : 0, 0], brazoD: bd, brazoI: 25 }));
    w += viaTito + mostradorFrente({ pip: pip }) + (t > tp - 1.4 ? itemsCinta(ph, { solo: 1 }) : '') + cp.delante;
    var c = mezclaCam([300, 1150, 1.1, 475, 940], [CX + 150, 1110, 1.4, 475, 950], eIO(prog(t, tc + 1.4, tc + 2.8)));
    return { tinta: camT(c, w) };
  } },

  // 6. Montaje: cada vez más rápido, la cola se vacía
  { desde: 'montaje', hasta: 'aplauso', dibuja: function (t) {
    var ph = phMontaje(t), pip = (ph % 1) < .3, u = t - M('montaje');
    var cp = colaPersonas(t, NP, Lg(t), { spots: function (i) { return SPOTS[i]; }, mood2: function () { return 'feliz'; }, mood: function () { return 'feliz'; } });
    var f = ph * 6.283;
    var w = fondoSuper() + cp.fondo + registradora({ total: TOTALES[Math.floor(ph) % 8] }) +
      titoCaja(CX + 60, { mood: 'feliz', mira: [Math.sin(f) * 6, 0], brazoD: 70 + Math.sin(f) * 40, brazoI: 70 - Math.sin(f) * 40 }) +
      mostradorFrente({ pip: pip }) + itemsCinta(ph, { off: 2 }) + cp.delante;
    var sh = shake(t, M('montaje') + .3, 4.5, 6 * Math.min(1, u / 2));
    var c = [CX + 190 + sh[0], 1110 + sh[1], lerp(1.2, 1.0, eIO(prog(t, M('montaje') + 2.5, M('aplauso')))), 475, 960];
    var nCli = Math.min(60, Math.floor((ph - 1) * 2.6));
    var tx = at(475, 470, 1, -3, brocha(0, -4, 520, 140, C.amarillo, 0) + txt('CLIENTES: ' + nCli, 0, 28, 84, INK));
    return { tinta: camT(c, w), texto: tx };
  } },

  // 7. La gente aplaude. Beso y dibujo
  { desde: 'aplauso', hasta: 'cajera', dibuja: function (t) {
    var ta = M('aplauso'), l10b = L('l10b'), beso = t > l10b.ini + .6, dib = t > l10b.ini + 1.6;
    var cp = colaPersonas(t, NP, NP + 2, { spots: function (i) { return SPOTS[i]; },
      mood2: function (i) { return i === 4 && beso ? 'enamorado' : 'feliz'; },
      brazos2: function (i) { return (i === 8 && dib) ? 'alto' : 'aplaude'; },
      itemF: function (i) { return (i === 8 && dib) ? dibujo() : null; } });
    var salta = Math.abs(Math.sin(t * 7)) * 14;
    var w = fondoSuper() + registradora({ total: '9,40' }) + mostradorFrente({}) +
      at(CX + 60, CYT - 26 - salta, 1, 0, tito({ chaleco: true, mood: 'feliz', brazoI: 160 + Math.sin(t * 9) * 12, brazoD: 160 - Math.sin(t * 9) * 12 })) + cp.delante;
    if (beso) w += corazon(SPOTS[4][0] - 10, 1385 - 400, 1 + .2 * Math.sin(t * 8)) + corazon(SPOTS[4][0] + 40, 1385 - 450, .7);
    var c = [480, 1180, .92, 475, 930];
    return { tinta: camT(c, w) + confeti(t, ta, 30) };
  } },

  // 8. Vuelve la cajera, cuenta la caja… y sobran tres euros
  { desde: 'cajera', hasta: 'llama', dibuja: function (t) {
    var tj = M('cajera'), tcu = M('cuentas'), l12 = L('l12'), l13 = L('l13');
    var entra = eIO(prog(t, tj, tj + 1.4)), sube = eIO(prog(t, tj + 1.4, tj + 2.1)), poner = eIO(prog(t, tj + 2.1, tj + 2.6));
    var cx = lerp(-130, 100, entra); cx = lerp(cx, 360, poner);
    var cy = lerp(1385, 1235, sube);
    var cajon = eIO(prog(t, tcu + .2, tcu + .6)) * (1 - prog(t, l13.fin, l13.fin + .3));
    var cuenta = t > tcu + .4 && t < l12.ini;
    var cm = t < tcu ? 'normal' : (t < l12.ini ? 'duda' : 'feliz');
    var salida = function (i) { return eIn(prog(t, tj + .1 + (i % 4) * .08, tj + 1.0)); };
    var cp = colaPersonas(t, NP, NP + 2, { spots: function (i) { return SPOTS[i]; }, mood2: function () { return 'susto'; }, brazos2: function () { return 'abajo'; }, salida: salida });
    var tmood = t < tj + 1.4 ? 'feliz' : (t < l12.ini ? 'incomodo' : 'feliz');
    var tx = lerp(CX + 60, 610, eIO(prog(t, tj + 1.6, tj + 2.5)));
    var w = fondoSuper() + registradora({ total: t < l12.ini ? '9,40' : '12,40', cajon: cajon });
    w += at(cx, cy, 1, 0, cajera({ mood: cm, brazoI: cuenta ? 120 + Math.sin(t * 12) * 10 : 20, brazoD: cuenta ? 110 - Math.sin(t * 12) * 10 : (t < tj + 2.1 ? 60 : 20),
      objeto: t < tj + 2.1 ? taza() : null, objetoI: cajon > .5 ? billetes() : null }));
    w += at(tx, 1215, 1, 0, tito({ sinPiernas: true, chaleco: true, mood: tmood, mira: [-10, 0], brazoD: t > l13.ini ? 150 : 30, brazoI: 30 }));
    w += mostradorFrente({}) + cp.delante;
    var c = mezclaCam([480, 1180, .92, 475, 930], [CX + 130, 1100, 1.3, 475, 940], eIO(prog(t, tj + 1.6, tj + 2.8)));
    var tg = '';
    if (t > l12.ini + .9) tg = camT(c, at(CX + 60, 640, eBack(prog(t, l12.ini + .9, l12.ini + 1.2)), -6, brocha(0, -10, 220, 96, C.verde, 0) + txt('+3 €', 0, 22, 78, C.blanco)));
    return { tinta: camT(c, w), texto: tg };
  } },

  // 9. Llama a la policía. Llega Ramírez
  { desde: 'llama', hasta: 'sirena', dibuja: function (t) {
    var tl = M('llama'), tr = M('ramirez'), l17 = L('l17'), l18 = L('l18'), l19 = L('l19'), l20 = L('l20'), l21 = L('l21');
    var entra = eIO(prog(t, tr - 1.4, tr - .1)), rx = lerp(-160, 190, entra), andaR = entra > 0 && entra < 1;
    var rmood = t < l17.ini ? 'seria' : 'harta';
    var senala = t > l19.ini && t < l19.fin + .2;
    var w = fondoSuper() + registradora({ total: '12,40' });
    w += at(360, 1235, 1, 0, cajera({ mood: 'cerrados', brazoD: t > tl + .1 && t < tr - .6 ? 150 : 90, brazoI: 90, objeto: t > tl + .1 && t < tr - .6 ? movil() : null }));
    var tm = t < l17.ini ? 'incomodo' : (t < l21.ini ? 'susto' : 'triste');
    w += at(610, 1215, 1, 0, tito({ sinPiernas: true, chaleco: true, mood: tm, mira: [-10, 0], brazoI: 30, brazoD: t > l20.ini - .1 && t < l20.fin ? 150 : 30 }));
    w += mostradorFrente({});
    if (t > l20.ini && t < l20.fin + .9) w += brillo(610 + 20, 1215 - 150, 30 + 8 * Math.sin(t * 10), t * 80);
    w += at(rx, 1405, 1.0, 0, ramirez({ mood: rmood, brazoI: 12 + (andaR ? Math.sin(t * 9) * 18 : 0), brazoD: senala ? 80 : 12 }));
    if (t > l18.ini - .1 && t < l18.ini + .5) w += exclam(610 + 60, 1215 - 400, 1);
    var c = [400, 1150, 1.35, 475, 950];
    return { tinta: camT(c, w) };
  } },

  // 10. Al coche: sirena
  { desde: 'sirena', hasta: 'celda', sinSubs: true, dibuja: function (t) {
    var t0 = M('sirena'), k = eIn(prog(t, t0 + .3, t0 + 2.2)), cx = lerp(560, 1700, k);
    var s = fachadaSuper(180) + arbol(960, 1300, .8) + linea('M-50 1300 H1200', 7);
    var cara_ = circ(0, -26, 30, C.piel, 6) + G('translate(0,-26) scale(.42)', cara('triste')) + circ(-26, 4, 9, C.piel, 4) + circ(26, 4, 9, C.piel, 4);
    s += cochePolicia(t, cx, 1300, 8, .9, cara_);
    if (k > .02) s += lineasMov(cx - 280, 1220, 0, 3, 140) + at(cx - 300, 1285, 1, 0, circ(0, 0, 24 + 30 * k, C.grisC, 5));
    return { tinta: camT([480, 1150, 1.4, 475, 1150], s) };
  } },

  // 11. Celda: «VUELVO EN 5 MIN» → «5 DÍAS»
  { desde: 'celda', hasta: 'fin', sinSubs: true, dibuja: function (t) {
    var t0 = M('celda'), k = prog(t, t0 + .7, t0 + 2.3), escribe = k > 0 && k < 1;
    var s = celdaFondo();
    s += at(420, 1300, 1, 0, tito({ sinPiernas: false, gorra: true, mood: t < t0 + .6 ? 'triste' : 'feliz', mira: [8, 0], brazoI: 40, objetoI: articulo(0), brazoD: t < t0 + .7 ? 25 : 75 + Math.sin(t * 22) * (escribe ? 14 : 0) }));
    s += celdaBarras();
    s += cartelVuelvo(690, 1010, 1, -3, k);
    s += at(990, 1405, .95, 0, ramirez({ mood: t > t0 + 2.3 ? 'cerrados' : 'seria', brazoI: 12, brazoD: 12 }));
    return { tinta: camT([600, 1130, 1.15, 475, 960], s) };
  } },
];

// Portada: fotograma del gancho + marca del canal
var PORTADA = function () {
  return '<g transform="translate(40,60) rotate(-4)">' + brocha(150, 0, 300, 70, C.rojo, 0) +
    '<text x="150" y="16" font-family="Patrick" font-size="52" fill="#fff" text-anchor="middle">TITO LA LÍA</text></g>';
};
