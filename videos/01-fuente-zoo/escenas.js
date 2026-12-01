// Escenas del vídeo 01 — «La fuente del zoo». Cada escena: { desde, hasta, dibuja(t) }.
// desde/hasta: nombre de momento del guion o número de segundos. dibuja devuelve
// { fondo, tinta (con trazo tembloroso), texto (sin temblor) } o un texto SVG (= tinta).

// ---- mundo de la piscina ----
var PX = 540, PY = 1130, PRX = 310, PRY = 115, WY = 1125;
var CLIP = '<defs><clipPath id="ca"><rect x="-3000" y="-6000" width="8000" height="' + (6000 + WY) + '"/></clipPath></defs>';
function sumergido(s) { return '<g clip-path="url(#ca)">' + s + '</g>'; }
function fondoZoo(t) {
  var s = '';
  s += arbol(170, 1000, .85) + arbol(900, 990, .95);
  s += arbusto(330, 1000, 220, C.verdeO) + arbusto(720, 995, 260, C.verde) + arbusto(560, 1000, 180, C.verdeO);
  s += valla(150, 940, 1010, 80);
  s += linea('M130 1260 q30 -24 40 0 M860 1280 q30 -24 40 0 M170 1320 q20 -20 30 0', 5, C.verdeO);
  return s;
}
function ramaCartel() { // rama que tapa la mitad del cartel (va encima del texto)
  var s = '<g>' + linea('M150 760 Q300 830 520 900', 12, C.maderaO);
  [[260, 850, 40], [300, 885, 50], [350, 880, 48], [400, 890, 50], [450, 895, 48], [495, 895, 40], [280, 910, 40], [340, 915, 44], [400, 920, 46], [460, 915, 42], [370, 860, 30]].forEach(function (h, i) {
    s += '<ellipse cx="' + h[0] + '" cy="' + h[1] + '" rx="' + h[2] + '" ry="' + (h[2] * .62) + '" fill="' + (i % 2 ? C.verde : C.verdeO) + '" stroke="' + INK + '" stroke-width="6" transform="rotate(' + (i * 23 % 50 - 25) + ' ' + h[0] + ' ' + h[1] + ')"/>';
  });
  return s + '</g>';
}
function cartelProhibido() {
  return mk('M372 1010 V900 H388 V1010 Z', C.madera, 6) +
    rrect(250, 770, 260, 135, 10, C.blanco, 7);
}
function textoCartel() { return txt('PROHIBIDO', 380, 830, 58, C.rojo) + txt('BAÑARSE', 380, 885, 52, INK); }
function camT(c, s) { return cam(c[0], c[1], c[2], s, c[3], c[4]); }
function mezclaCam(a, b, k) { return a.map(function (v, i) { return lerp(v, b[i], k); }); }

// posición de Tito flotando
function titoFlota(t, x, mood, mira, extra) {
  var bob = Math.sin(t * 2.4) * 6;
  return sumergido(at(x, WY + 140 + bob, 1, -12 + Math.sin(t * 1.7) * 3, tito(Object.assign({ mood: mood, sinPiernas: true, brazoI: 155, brazoD: 155, mira: mira }, extra || {}))));
}

var ESCENAS = [
  // 1. GANCHO: Tito flotando feliz… y unos ojos detrás
  { desde: 'inicio', hasta: 'antes', sinSubs: true, dibuja: function (t) {
    var z = lerp(1.7, 1.8, eIO(prog(t, 0, M('antes'))));
    var t2 = L('l02').ini, parpa = (t > t2 + .6 && t < t2 + .75);
    var w = CLIP + fondoZoo(t) + piscina(PX, PY, PRX, PRY) +
      chorro(t, 615, WY - 4, 64) +
      sumergido(at(700, WY + 90, .7, 0, gertrudis({ ojos: parpa ? 'cerrados' : (t > t2 ? 'enfadada' : 'abiertos'), mira: [-10, 2] }))) +
      titoFlota(t, 520, 'feliz') + piscinaFrente(PX, PY, PRX, PRY, WY);
    var tx = titular(['SE METIÓ EN LA FUENTE', 'DEL ZOO'], 475, 270, 90, [INK, C.azul], C.amarillo);
    if (t >= t2) {
      var k = eBack(prog(t, t2, t2 + .25));
      tx += at(475, 560, 1.6 - .6 * k, -6, '<g opacity="' + Math.min(1, k * 2) + '">' +
        '<rect x="-370" y="-70" width="740" height="120" rx="14" fill="' + C.crema + '" stroke="' + C.rojo + '" stroke-width="12"/>' +
        txt('NO ERA UNA FUENTE', 0, 28, 96, C.rojo) + '</g>');
      // flecha a los ojos
      var k2 = prog(t, t2 + .5, t2 + .9);
      if (k2 > 0) tx += '<g opacity="' + k2 + '">' + linea('M620 650 Q740 820 715 1010', 9, C.rojo) + linea('M688 985 L715 1018 L742 982', 9, C.rojo) + '</g>';
    }
    return { tinta: camT([545, 1080, z, 475, 1060], w), texto: tx };
  } },

  // 2. MEDIA HORA ANTES
  { desde: 'antes', hasta: 'paseo', sinSubs: true, dibuja: function (t) {
    var t0 = M('antes'), a = -(t - t0) * 720;
    var reloj = at(475, 1180, 1, 0, circ(0, 0, 110, C.blanco, 8) + linea('M0 0 L0 -70', 9) + G('rotate(' + f1(a) + ')', linea('M0 0 L50 0', 7, C.rojo)) + punto(0, 0, 10));
    return { tinta: reloj, texto: tarjeta(t, t0, 'MEDIA HORA ANTES', C.amarillo) };
  } },

  // 3. Paseo con calor: farmacia a 41 °C y el helado que se derrite
  { desde: 'paseo', hasta: 'lave', dibuja: function (t) {
    var t0 = M('paseo'), td = M('derrite');
    var anda = t < td, scroll = (Math.min(t, td) - t0) * 110;
    var s = sol(t, 780, 470, 78);
    var mundo = '';
    mundo += arbol(260, 1300, .9) + arbol(980, 1300, 1) + arbol(1500, 1300, .9);
    mundo += arbusto(620, 1300, 200, C.verdeO) + arbusto(1250, 1300, 240, C.verde);
    // cartel de farmacia con temperatura
    mundo += mk('M692 1300 V860 H708 V1300 Z', C.gris, 6) + at(700, 760, 1, 0, mk('M-30 -90 H30 V-30 H90 V30 H30 V90 H-30 V30 H-90 V-30 H-30 Z', C.verde, 7));
    mundo += rrect(600, 870, 200, 80, 10, INK, 6);
    mundo += linea('M-200 1300 H2200', 7);
    var txtF = '<text x="' + f1(700 - scroll) + '" y="932" font-family="Patrick" font-size="66" fill="' + C.naranja + '" text-anchor="middle">41 °C</text>';
    var w = s + G('translate(' + f1(-scroll) + ',0)', mundo + txtF.replace(/x="[^"]+"/, 'x="700"'));
    // helado
    var kd = prog(t, td, td + 1.2), cayo = t >= td + 1.2;
    var hel = cayo ? mk('M-26 -6 L0 70 L26 -6 Z', '#E8B86A', 6) : helado(kd);
    var mood = anda ? 'incomodo' : (t < L('l04').ini ? 'susto' : 'triste');
    var mira = anda ? [0, 0] : (t < L('l04').ini ? [8, -6] : [0, 2]);
    var bob = anda ? Math.abs(Math.sin(t * 9)) * 8 : 0;
    var bd = anda ? 40 : lerp(40, 75, eOut(prog(t, td, td + .4)));
    w += at(400, 1300 - bob, 1.05, 0, tito({ paso: anda ? t * 9 : null, mood: mood, mira: mira, brazoD: bd, brazoI: anda ? 20 + Math.sin(t * 9) * 15 : 15, objeto: at(0, -40, 1, 0, hel) }));
    if (cayo) {
      var kc = prog(t, td + 1.2, td + 1.35);
      w += at(520, 1300, 1, 0, '<g transform="scale(' + (0.4 + .6 * kc) + ',' + (0.4 + .6 * kc) + ')">' + mk('M-70 0 Q-60 -26 -20 -22 Q0 -40 30 -24 Q70 -26 76 0 Z', C.rosa, 6) + circ(-10, -26, 16, '#9BE0C0', 5) + '</g>');
    }
    // gotas de sudor
    if (anda) w += linea('M' + f1(470) + ' ' + f1(940 + (t * 120) % 60) + ' q8 14 0 20 q-8 -6 0 -20', 4, C.aguaO);
    var c3 = [420, 1150, 1.45, 450, 1150];
    return { tinta: s + camT(c3, w.slice(s.length)) };
  } },

  // 4. La ve: la «fuente». Y el cartel tapado por una rama
  { desde: 'lave', hasta: 'salto', dibuja: function (t) {
    var t5 = L('l05').ini, t6 = L('l06').ini, tc = M('cartel'), t7 = L('l07');
    var cTito = [220, 1000, 1.9, 475, 1000], cPisc = [430, 1060, 1.3, 475, 1020], cCart = [330, 880, 2.0, 475, 960];
    var c = mezclaCam(cTito, cPisc, eIO(prog(t, t5 + .4, t5 + 1.2)));
    c = mezclaCam(c, cCart, eIO(prog(t, tc, tc + .6)));
    var glow = prog(t, t5 + .5, t5 + 1.2) * (1 - prog(t, tc, tc + .4));
    var w = CLIP + fondoZoo(t);
    if (glow > 0) {
      var rays = ''; for (var i = 0; i < 9; i++) { var a = (-160 + i * 17.5 + Math.sin(t) * 3) * Math.PI / 180; rays += '<path d="M' + PX + ' ' + PY + ' L' + f1(PX + Math.cos(a) * 900 - 30) + ' ' + f1(PY + Math.sin(a) * 900) + ' L' + f1(PX + Math.cos(a) * 900 + 30) + ' ' + f1(PY + Math.sin(a) * 900) + ' Z" fill="' + C.amarillo + '" opacity="' + (.35 * glow) + '"/>'; }
      w = CLIP + rays + fondoZoo(t);
    }
    w += cartelProhibido();
    w += piscina(PX, PY, PRX, PRY) + chorro(t, 650, WY - 4, 70) + piscinaFrente(PX, PY, PRX, PRY, WY);
    if (glow > 0) for (var j = 0; j < 4; j++) w += brillo(PX - 200 + j * 130, PY - 60 + (j % 2) * 50, 22 + 10 * Math.sin(t * 6 + j), t * 60 + j * 20);
    var mood = t < t5 ? 'incomodo' : (t < t6 ? 'susto' : (t < tc ? 'enamorado' : (t < t7.fin - .9 ? 'duda' : 'normal')));
    var mira = t < tc ? [8, 0] : [10, -8];
    var encoge = prog(t, t7.fin - .9, t7.fin - .6) * (1 - prog(t, t7.fin - .1, t7.fin + .2));
    w += at(170, 1250, .9, 0, tito({ mood: mood, mira: mira, brazoI: 15 + 95 * encoge, brazoD: 15 + 95 * encoge }));
    var tx = '';
    if (t > tc + .3 && t < t7.fin - .9) w += interrog(110, 860, .8);
    tx += camT(c, textoCartel() + ramaCartel());
    return { tinta: camT(c, w), texto: tx };
  } },

  // 5. ¡Al agua! Felicidad (9 segundos)
  { desde: 'salto', hasta: 'chorro', dibuja: function (t) {
    var t0 = M('salto'), k = prog(t, t0, t0 + .55);
    var w = CLIP + fondoZoo(t) + cartelProhibido() + piscina(PX, PY, PRX, PRY) + chorro(t, 650, WY - 4, 70);
    var tx = textoCartel() + ramaCartel();
    if (k < 1) {
      var x = lerp(170, 470, k), y = lerp(1250, WY + 140, k) - 330 * Math.sin(Math.PI * k);
      w += piscinaFrente(PX, PY, PRX, PRY, WY) + at(x, y, lerp(.9, 1, k), lerp(0, -200, eIn(k)), tito({ mood: 'feliz', brazoI: 160, brazoD: 160, paso: 1.2 }));
    } else {
      w += titoFlota(t, 470, t < L('l09').ini + .6 ? 'feliz' : 'cerrados') + piscinaFrente(PX, PY, PRX, PRY, WY);
    }
    w += sumergido(salpicon(prog(t, t0 + .55, t0 + 1.35), 470, WY, 1.1));
    var z = lerp(1.45, 1.65, eIO(prog(t, M('feliz'), M('chorro'))));
    var cx5 = lerp(530, 480, eIO(prog(t, M('feliz'), M('chorro'))));
    return { tinta: camT([cx5, 1060, z, 475, 1020], w), texto: camT([cx5, 1060, z, 475, 1020], tx) };
  } },

  // 6. Se acaba el chorrito… y sube algo
  { desde: 'chorro', hasta: 'gertrudis', dibuja: function (t) {
    var t0 = M('chorro'), ts = M('sube');
    var hj = 70 * (1 - prog(t, t0, t0 + .35));
    var ks = eBack(prog(t, ts, ts + .7));
    var hy = lerp(WY + 520, WY - 60, ks);
    var w = CLIP + fondoZoo(t) + cartelProhibido() + piscina(PX, PY, PRX, PRY) + chorro(t, 650, WY - 4, hj);
    if (t < ts) w += burbujas(t, 600, WY - 6, 7, 1 + prog(t, t0, ts));
    w += sumergido(at(560, hy, 1, 0, gertrudis({ ojos: 'enfadada', mira: [0, -10] })));
    var tm = t < L('l10').ini ? 'normal' : 'duda', mira = [Math.sin(t * 3) * 10, 0];
    if (t < ts) w += titoFlota(t, 470, tm, mira);
    else {
      var tx0 = lerp(470, 560, eOut(prog(t, ts, ts + .3))), ty = Math.min(WY + 140, hy - 190);
      w += at(tx0, ty, .85, Math.sin(t * 14) * 6 * (1 - prog(t, ts + .7, ts + 1.6)), tito({ mood: 'susto', brazoI: 120 + Math.sin(t * 18) * 30, brazoD: 120 - Math.sin(t * 18) * 30 }));
    }
    w += piscinaFrente(PX, PY, PRX, PRY, WY) + sumergido(salpicon(prog(t, ts, ts + 1.0), 560, WY, 1.8));
    var sh = shake(t, ts, .9, 16);
    var c = mezclaCam([480, 1060, 1.65, 475, 1020], [560, 860, 1.3, 475, 900], eIO(prog(t, ts, ts + .6)));
    c[3] += sh[0]; c[4] += sh[1];
    var tx = camT(c, textoCartel() + ramaCartel());
    if (t > L('l10').ini) tx += '';
    return { tinta: camT(c, w), texto: tx };
  } },

  // 7. Gertrudis. Tonelada y media. Y cuarenta móviles
  { desde: 'gertrudis', hasta: 'picor', dibuja: function (t) {
    var t11 = L('l11'), t12 = L('l12'), t13 = L('l13'), tm = M('moviles'), tg = M('gertrudis') + 3.0;
    var bob = Math.sin(t * 2) * 5, hy = WY - 60 + bob;
    var boca = 0.35 * Math.sin(Math.PI * prog(t, tg, tg + .9));
    var w = CLIP + fondoZoo(t) + cartelProhibido() + piscina(PX, PY, PRX, PRY);
    w += sumergido(at(560, hy, 1, 0, gertrudis({ ojos: 'enfadada', mira: [0, -10], boca: boca })));
    var saluda = t > t13.ini && t < t13.fin + .3;
    w += at(560, hy - 190, .85, Math.sin(t * 3) * 4, tito({ mood: t < t13.ini ? 'susto' : 'incomodo', mira: [0, 4], brazoI: 75 + Math.sin(t * 5) * 12, brazoD: saluda ? 150 + Math.sin(t * 16) * 18 : 75 - Math.sin(t * 5) * 12 }));
    w += piscinaFrente(PX, PY, PRX, PRY, WY);
    // gente con móviles
    var kp = eOut(prog(t, tm, tm + .5));
    if (kp > 0) {
      var gente = '';
      [[150, 0], [270, 1], [390, 2], [800, 3]].forEach(function (p, i) {
        var fl = hash(Math.floor(t * 5) + i * 13) > .72;
        gente += at(p[0], 1340 + (1 - kp) * 300, .95, 0, persona(i + 1, 0, 0, true, fl));
      });
      w += gente + valla(110, 900, 1360, 70);
    }
    var tx = textoCartel() + ramaCartel();
    // etiqueta «GERTRUDIS» y «1.500 kg»
    var ke = prog(t, t11.ini + .8, t11.ini + 1.1);
    if (ke > 0) tx += '<g opacity="' + ke + '">' + txt('GERTRUDIS', 780, 600, 64, C.morado, 'stroke="' + C.crema + '" stroke-width="10" paint-order="stroke"') +
      linea('M790 620 Q810 700 740 770', 7, C.morado) + linea('M740 746 L736 776 L766 768', 7, C.morado) + '</g>';
    var kk = eBack(prog(t, t12.ini + .2, t12.ini + .45));
    if (kk > 0) tx += at(790, 930, kk, 8, brocha(0, -16, 230, 90, C.amarillo, 0) + txt('1.500 kg', 0, 12, 64, INK));
    var c = [560, 860, 1.3, 475, 900];
    return { tinta: camT(c, w), texto: camT(c, tx) };
  } },

  // 8. Picor de nariz… ¡ACHÍS!
  { desde: 'picor', hasta: 'vuelo', dibuja: function (t) {
    var tp = M('picor'), te = M('estornudo');
    var n = t < te ? eIO(prog(t, tp + .8, te - .1)) + Math.sin(t * 40) * .04 * prog(t, tp + 1.5, te) : lerp(1, .1, eOut(prog(t, te, te + .3)));
    var ojos = t > te - .6 && t < te + .5 ? 'cerrados' : 'enfadada';
    var boca = t > te - .8 && t < te ? .25 : 0;
    var bob = Math.sin(t * 2) * 5, hy = WY - 60 + bob;
    var sh = shake(t, te, .8, 24);
    var w = CLIP + fondoZoo(t) + cartelProhibido() + piscina(PX, PY, PRX, PRY);
    w += sumergido(at(560, hy, 1, 0, gertrudis({ ojos: ojos, mira: [0, -10], nariz: n, boca: boca })));
    var kl = prog(t, te, te + .6);
    var titoY = hy - 190 - 2400 * eOut(kl), titoR = 720 * kl;
    var tmood = t < L('l16').ini ? 'incomodo' : 'panico';
    w += at(560, titoY, .85, titoR + Math.sin(t * 20) * 3 * (1 - kl), tito({ mood: tmood, gorra: kl <= 0, mira: [0, 8], brazoI: 80 + Math.sin(t * 9) * 15, brazoD: 80 - Math.sin(t * 9) * 15 }));
    // gorra que se queda atrás y cae al agua
    if (kl > 0) {
      var kg = prog(t, te, te + 1.1), gx = 560 + 120 * kg, gy = hy - 190 - 310 - 260 * Math.sin(Math.PI * kg * .9) + 400 * kg * kg;
      if (kg < 1) w += at(gx, Math.min(gy, WY), .85, kg * 300, gorraSuelta());
      else w += sumergido(at(680, WY + 22, .85, -10, gorraSuelta()));
      w += salpicon(prog(t, te + 1.1, te + 1.6), 680, WY, .6);
    }
    w += piscinaFrente(PX, PY, PRX, PRY, WY);
    // estornudo: chorro de agua y gotas hacia delante
    var ks = prog(t, te, te + .7);
    if (ks > 0 && ks < 1) {
      var sp = '';
      for (var i = 0; i < 16; i++) {
        var a = (-150 + i * 8) * Math.PI / 180, d = 120 + 700 * eOut(ks) * (0.6 + hash(i) * .5);
        sp += circ(f1(560 + Math.cos(a) * d * .9), f1(hy - 10 - Math.sin(a) * d * .5 + 200 * ks * ks), f1(16 - 10 * ks), C.aguaC, 4);
      }
      sp += lineasMov(560, hy - 140, -90, 5, 160 * (1 - ks));
      w += '<g opacity="' + (1 - ks * .6) + '">' + sp + '</g>';
    }
    var z = t < te ? lerp(1.3, 1.7, eIO(prog(t, tp, te - .2))) : lerp(1.7, 1.3, eOut(prog(t, te, te + .4)));
    var c = [560, t < te ? lerp(860, 900, prog(t, tp, te)) : 860, z, 475 + sh[0], 900 + sh[1]];
    var tx = camT(c, textoCartel() + ramaCartel());
    if (t >= te) {
      var ka = eBack(prog(t, te, te + .25)), fa = 1 - prog(t, te + .9, te + 1.2);
      tx += at(475, 460, ka, -8, '<g opacity="' + fa + '">' + txt('¡ACHÍS!', 0, 40, 190, C.azul, 'stroke="' + INK + '" stroke-width="8" paint-order="stroke" stroke-linejoin="round"') + '</g>');
    }
    return { tinta: camT(c, w), texto: tx };
  } },

  // 9. Vuela por encima de la valla del zoo
  { desde: 'vuelo', hasta: M('vuelo') + 2.45, dibuja: function (t) {
    var t0 = M('vuelo'), k = prog(t, t0, t0 + 2.45);
    var s = '';
    // nubes y pájaros (se desplazan para dar sensación de velocidad)
    var off = k * 600;
    [[200, 520, 1], [760, 700, 1.3], [420, 900, .9], [980, 450, 1.1], [1150, 820, 1]].forEach(function (n) {
      var x = n[0] - off; s += at(x, n[1], n[2], 0, mk('M-90 0 Q-100 -50 -40 -50 Q-20 -90 30 -70 Q90 -80 90 -20 Q110 10 60 10 H-70 Q-110 10 -90 0 Z', C.blanco, 6));
    });
    s += at(700 - off * .6, 600, 1, 0, linea('M-30 0 q15 -18 30 0 q15 -18 30 0', 6)) + at(820 - off * .6, 650, .8, 0, linea('M-30 0 q15 -18 30 0 q15 -18 30 0', 6));
    // abajo: valla del zoo y cartel
    var by = 1250 + k * 200;
    s += linea('M-50 ' + f1(by + 80) + ' H1200', 7) + valla(-40, 1120, by + 80, 110) + at(330 - off * .5, by - 60, 1, 0, rrect(-110, -60, 220, 100, 10, C.verde, 6));
    var tx = '<text x="' + f1(330 - off * .5) + '" y="' + f1(by - 60 + 8) + '" font-family="Patrick" font-size="64" fill="' + C.blanco + '" text-anchor="middle">ZOO</text>';
    // Tito volando en arco
    var x = lerp(-150, 1150, k), y = 1250 - 750 * Math.sin(Math.PI * k);
    s += lineasMov(x - 80, y + 60, -35 + k * 50, 3, 120);
    s += at(x, y, 1.25, k * 900, tito({ mood: 'panico', gorra: false, brazoI: 140 + Math.sin(t * 14) * 30, brazoD: 140 - Math.sin(t * 14) * 30 }));
    return { tinta: s, texto: tx };
  } },

  // 10. Aterriza en brazos de la agente Ramírez. «Otra vez tú»
  { desde: M('vuelo') + 2.45, hasta: 'sirena', dibuja: function (t) {
    var tl = M('ramirez') - 0.45, t0 = M('vuelo') + 2.45;
    var s = arbol(110, 1330, .9) + arbusto(960, 1330, 200, C.verdeO) + linea('M-50 1330 H1200', 7);
    s += cochePolicia(t, 760, 1330, 0, .8);
    var kl = prog(t, tl, tl + .25);
    var brazos = lerp(10, 82, eOut(prog(t, tl - .25, tl)));
    var rmood = t < L('l20').ini ? 'seria' : (t < L('l22').ini ? 'harta' : 'seria');
    var rx = 420, ry = 1330;
    var sh = shake(t, tl, .4, 10);
    s += at(rx, ry, 1, 0, ramirez({ mood: rmood, brazoI: brazos, brazoD: brazos }));
    // Tito: cae desde arriba girando y acaba tumbado en sus brazos
    var titoS = .78, hx = rx, hy = ry - 232;
    var tmood = t < L('l19').ini ? 'panico' : (t < L('l21').ini ? 'incomodo' : (t < L('l22').ini ? 'panico' : 'triste'));
    if (t < tl) {
      var kf = prog(t, t0, tl), y = lerp(-300, hy, eIn(kf));
      s += at(hx, y, titoS, lerp(360, -90, kf), tito({ mood: 'panico', gorra: false, brazoI: 150, brazoD: 150 }));
    } else {
      var squash = 1 - .12 * Math.sin(Math.PI * kl);
      var ruega = t > L('l21').ini && t < L('l21').fin;
      s += at(hx + 180 * titoS, hy + 8, titoS, -90, G('scale(1,' + squash + ')', tito({ mood: tmood, gorra: false, mira: [-4, -6], brazoI: ruega ? 150 + Math.sin(t * 14) * 15 : 40, brazoD: ruega ? 150 - Math.sin(t * 14) * 15 : 40 })));
      if (kl < 1) s += lineasMov(hx, hy - 80, -90, 3, 80 * (1 - kl));
    }
    return { tinta: camT([480 - sh[0], 1150 - sh[1], 1.4, 475, 1150], s) };
  } },

  // 11. Al coche. Sirena y se van
  { desde: 'sirena', hasta: 'final', sinSubs: true, dibuja: function (t) {
    var t0 = M('sirena'), k = eIn(prog(t, t0 + .3, t0 + 1.9));
    var cx = lerp(470, 1500, k);
    var s = arbol(110, 1330, .9) + arbusto(960, 1330, 200, C.verdeO) + linea('M-50 1330 H1200', 7);
    var cara_ = circ(0, -26, 30, C.piel, 6) + G('translate(0,-26) scale(.42)', cara('triste')) + circ(-26, 4, 9, C.piel, 4) + circ(26, 4, 9, C.piel, 4);
    s += cochePolicia(t, cx, 1330, 8, .9, cara_);
    if (k > .02) s += lineasMov(cx - 280, 1250, 0, 3, 140) + at(cx - 300, 1310, 1, 0, circ(0, 0, 24 + 30 * k, C.grisC, 5));
    return { tinta: camT([480, 1150, 1.4, 475, 1150], s) };
  } },

  // 12. AL DÍA SIGUIENTE: el cartel nuevo del zoo (y Gertrudis con la gorra)
  { desde: 'final', hasta: 'fin', sinSubs: true, dibuja: function (t) {
    var t0 = M('final'), kc = eBack(prog(t, t0 + .45, t0 + .8));
    var s = CLIP;
    var gx = 750, gWY = 1300;
    s += arbol(940, 1210, .8);
    s += elip(gx, gWY + 10, 250, 86, C.grisC, 8) + elip(gx, gWY + 10, 220, 70, C.agua, 6);
    s += '<g clip-path="url(#cb)">' + at(gx, gWY + 70, .8, 0, gertrudis({ ojos: 'contenta', gorra: true })) + '</g>';
    s += '<defs><clipPath id="cb"><rect x="-3000" y="-6000" width="8000" height="' + (6000 + gWY) + '"/></clipPath></defs>';
    s += linea('M' + (gx - 200) + ' ' + gWY + ' Q' + gx + ' ' + (gWY + 12) + ' ' + (gx + 200) + ' ' + gWY, 5, C.aguaO);
    // cartel grande
    var cart = mk('M-14 120 V560 H14 V120 Z', C.madera, 6) + rrect(-250, -330, 500, 470, 18, C.blanco, 9);
    cart += G('translate(0,-90) scale(1.05)', circ(0, 0, 72, C.piel, 8) + cara('normal') + mk('M-66 -22 Q-60 -82 0 -84 Q60 -82 66 -22 Q0 -40 -66 -22 Z', C.rojo, 7) + mk('M-62 -26 Q-104 -30 -112 -10 Q-80 -6 -58 -14 Z', C.rojo, 6));
    s += at(400, 820, 1, -2, cart);
    var prohib = '<g opacity="' + Math.min(1, kc) + '" transform="translate(400,725) scale(' + f1(kc * 100) / 100 + ')">' +
      '<circle cx="0" cy="0" r="120" fill="none" stroke="' + C.rojo + '" stroke-width="22"/><path d="M-85 -85 L85 85" stroke="' + C.rojo + '" stroke-width="22"/></g>';
    var tx = prohib + at(400, 820, 1, -2, txt('PROHIBIDO', 0, -230, 86, C.rojo) + txt('TITO', 0, 110, 104, INK));
    tx += titular(['AL DÍA SIGUIENTE'], 475, 330, 84, [INK], C.amarillo);
    return { tinta: s, texto: tx };
  } },
];

// Portada: fotograma del gancho + marca del canal
var PORTADA = function () {
  return '<g transform="translate(40,60) rotate(-4)">' + brocha(150, 0, 300, 70, C.rojo, 0) +
    '<text x="150" y="16" font-family="Patrick" font-size="52" fill="#fff" text-anchor="middle">TITO LA LÍA</text></g>';
};
