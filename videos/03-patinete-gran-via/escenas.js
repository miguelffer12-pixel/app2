// Escenas del vídeo 03 — «Patinete sin freno». Usa kit/lib/cuaderno.js, super.js (gente) y calle.js.
var TS = M('freno');
var TPM = L('l08').ini - 0.2, TPT = L('l08b').ini + 0.8, TPP = L('l09').fin - 0.05, TPE = L('l12').ini + 1.6;
var SS = crearSS([[0, 0], [M('calle') - .4, 0], [M('calle') + 1.2, 260], [TPP, 260], [TPP + 1.0, 380], [TS - .0001, 380], [TS, 0], [300, 0]], 80);
var CAMA = [480, 1150, 1.7, 330, 1090], CAMB = [330, 1150, 1.35, 475, 1040];

// Tito en patinete (+ capa, estatua a bordo). f: {capa 0..1, caida, estatua, lean, mood, mira, brazoI, mirEst}
function tren(t, S, f) {
  var lean = f.lean === undefined ? 8 : f.lean, s = at(TX, 1300, 1, 0, patinete(S));
  if (f.capa) s += at(TX, 1238, 1, lean, G('scale(' + f1(f.capa * 100) / 100 + ',1)', capaMantel(t, f.caida)));
  if (f.estatua) s += at(TX - 95, 1238, 1.15, 0, estatua(f.mirEst));
  s += at(TX, 1238, 1, lean, tito({ mood: f.mood || 'normal', mira: f.mira || [6, 0], brazoD: 50, brazoI: f.brazoI === undefined ? 20 : f.brazoI }));
  return s;
}
function perrosAdelante(t, run, pull) {
  var s = '', hx = TX + 122, hy = 1100;
  for (var k = 0; k < 5; k++) {
    var x = TX + 240 + k * 62 + (pull || 0), y = 1300 + (k % 2) * 8;
    s += linea('M' + hx + ' ' + hy + ' L' + f1(x + 36) + ' ' + f1(y - 58), 4);
  }
  for (var k2 = 4; k2 >= 0; k2--) s += perro(t, TX + 240 + k2 * 62 + (pull || 0), 1300 + (k2 % 2) * 8, k2, run, 1);
  return s;
}

function calleDibuja(t) {
  var S = SS(t), parado = t >= TS, k = t - TS, tc = M('calle');
  var dxM = SS(TPM) - S, dxT = SS(TPT) - S, dxP = SS(TPP) - S, dxE = SS(TPE) - S;
  var l4 = L('l04'), l5 = L('l05'), l13 = L('l13'), l17 = L('l17'), l19 = L('l19'), l20 = L('l20');
  var w = edificios(S) + calzada(S);

  // terraza
  if (dxM > -800 && dxM < 800) for (var j = 0; j < 3; j++) {
    var mx = TX + dxM + (j - 1) * 270;
    w += mesaTerraza(mx, j !== 1 || t < TPM, mx < TX + 120, j * 2, [C.rojo, C.azul, C.naranja][j]);
  }
  // turistas
  if (dxT > -800 && dxT < 800) for (var i = 0; i < 5; i++) {
    var gx = TX + dxT + (i - 2) * 105, fl = Math.abs(dxT) < 450 && hash(Math.floor(t * 9) + i * 3) > .62;
    w += at(gx, 1300, 1.4, 0, gente(i + 1, { brazos: 'alto', item: movil(), mood: 'feliz', fase: t + i }));
    if (fl) w += brillo(gx - 74, 1300 - 330, 30, t * 90 + i * 30);
  }
  // dueño de los perros + perros sentados
  var pulled = t >= TPP;
  if (dxP > -800 && dxP < 800) {
    var ox = TX + dxP;
    w += at(ox, 1300, 1.5, 0, gente(4, { brazos: pulled ? 'alto' : 'abajo', mood: pulled ? 'susto' : 'normal', fase: t }));
    if (!pulled) for (var d = 0; d < 5; d++) { var px = ox + 100 + d * 55; w += linea('M' + (ox + 55) + ' 1195 L' + f1(px + 36) + ' ' + (1242 + (d % 2) * 8), 4) + perro(t, px, 1300 + (d % 2) * 8, d, false, .95); }
  }
  // pedestal y estatua
  if (dxE > -800 && dxE < 800) {
    w += at(TX + dxE, 1300, 1.2, 0, pedestal());
    if (t < TPE) w += at(TX + dxE, 1226, 1.15, 0, estatua(t > l13.ini && t < l13.fin + 2.6 ? [Math.sin(t * 5) * 9, 0] : [0, 0]));
  }
  var tb = prog(t, TPE, TPE + .5), aBordo = t >= TPE + .5;
  if (t >= TPE && !aBordo) w += at(lerp(TX + dxE, TX - 95, eOut(tb)), lerp(1226, 1238, tb) - 90 * Math.sin(Math.PI * tb), 1.15, 0, estatua());

  // Tito + patinete
  var mood = t < l4.ini ? 'normal' : (t < l4.fin ? 'duda' : (t < tc ? 'incomodo' : (t < TPM - .8 ? 'incomodo' : 'panico')));
  if (t >= l13.ini && t < l13.fin + 2.7) mood = 'duda';
  if (parado) mood = k < 1.6 ? 'susto' : 'incomodo';
  var mira = t < l4.ini ? [Math.sin(t * 2) * 8, 0] : (t < l4.fin ? [Math.sin((t - l4.ini) * 3) * 10, 0] : (t >= l13.ini && t < l13.fin + 2.7 ? [-12, -2] : [6, 0]));
  var panic = t > TPM - .8 && !parado;
  var lean = 6 + (t > TPP ? 8 : 0) + (parado ? 44 * Math.exp(-k * 5) * Math.cos(k * 13) : 0);
  w += tren(t, S, { capa: t >= TPM ? eBack(prog(t, TPM, TPM + .25)) : 0, caida: parado ? prog(t, TS, TS + .4) : 0, estatua: aBordo, lean: lean, mood: mood, mira: mira,
    brazoI: panic ? 140 + Math.sin(t * 10) * 20 : (t > l4.ini && t < l4.fin ? 60 : 20),
    mirEst: t > l13.ini && t < l13.fin + 2.7 ? [Math.sin(t * 5) * 9, 0] : [0, 0] });
  if (t > l4.ini + .3 && t < l4.fin - .2) w += interrog(TX - 20, 1238 - 410, .7);
  // perros tirando
  if (t >= TPP) {
    var tp = eOut(prog(t, TPP, TPP + .9)), lur = parado ? 40 * Math.exp(-k * 7) * Math.sin(k * 12) : 0;
    if (tp >= 1) w += perrosAdelante(t, !parado, lur);
    else for (var q = 4; q >= 0; q--) {
      var x0 = TX + dxP + 100 + q * 55, x1 = TX + 240 + q * 62;
      w += perro(t, lerp(x0, x1, tp), 1300 + (q % 2) * 8, q, true, 1);
    }
  }
  // líneas de velocidad
  if (!parado && S > 40 && t > tc + .6) w += lineasMov(TX - 150, 1130, 0, 3, 120 + 40 * Math.sin(t * 20)) + lineasMov(TX - 140, 1250, 0, 2, 100);
  // Ramírez (carril de primer plano)
  if (t >= M('espera')) {
    var u = eIn(prog(t, TS - .55, TS)), xr = lerp(TX + 330, TX - 225, u), yr = lerp(1296, 1345, u), sc = lerp(.45, 1.15, u);
    var pie = prog(t, TS - .3, TS - .02) * (1 - prog(t, l20.ini - .3, l20.ini));
    w += at(xr, yr, sc, 0, ramirez({ mood: t < l19.ini ? 'seria' : 'harta', pie: pie, brazoI: 12, brazoD: 12 }));
  }
  var sh = parado ? shake(t, TS, .5, 16) : [0, 0], c = mezclaCam(CAMA, CAMB, eIO(prog(t, M('espera'), M('espera') + 1.2)));
  return { tinta: camT([c[0] - sh[0], c[1] - sh[1], c[2], c[3], c[4]], w) };
}

var ESCENAS = [
  // 1. GANCHO: el tren completo a toda velocidad
  { desde: 'inicio', hasta: 'antes', sinSubs: true, dibuja: function (t) {
    var S = 430 * t + 500, t2 = L('l02').ini;
    var w = edificios(S) + calzada(S);
    w += tren(t, S, { capa: 1, estatua: true, lean: 14 + Math.sin(t * 6) * 3, mood: 'panico', mira: [8, 0], brazoI: 145 + Math.sin(t * 10) * 20 });
    w += perrosAdelante(t, true, 0) + lineasMov(TX - 150, 1130, 0, 3, 140 + 40 * Math.sin(t * 20)) + lineasMov(TX - 140, 1250, 0, 2, 110);
    var tx = titular(['ALQUILÓ UN PATINETE', 'Y NO ENCONTRÓ EL FRENO'], 475, 270, 76, [INK, C.azul], C.amarillo);
    if (t >= t2) {
      var k = eBack(prog(t, t2, t2 + .25));
      tx += at(475, 560, 1.6 - .6 * k, -6, '<g opacity="' + Math.min(1, k * 2) + '"><rect x="-340" y="-70" width="680" height="120" rx="14" fill="' + C.crema + '" stroke="' + C.rojo + '" stroke-width="12"/>' +
        txt('¡NO FRENA!', 0, 28, 96, C.rojo) + '</g>');
    }
    return { tinta: camT([TX + 60, 1150, 1.6, 330, 1170], w), texto: tx };
  } },

  // 2. UN MINUTO ANTES
  { desde: 'antes', hasta: 'paseo', sinSubs: true, dibuja: function (t) {
    var t0 = M('antes');
    return { tinta: reloj(475, 1180, 110, 10, 58 + (t - t0) * 1.6), texto: tarjeta(t, t0, 'UN MINUTO ANTES', C.amarillo) };
  } },

  // 3. Tito, parado, mira el manillar: «¿Freno?» y arranca
  { desde: 'paseo', hasta: 'calle', dibuja: calleDibuja },

  // 4. El paseo por la Gran Vía
  { desde: 'calle', hasta: 'turistas', dibuja: calleDibuja },
  { desde: 'turistas', hasta: 'estatua', dibuja: calleDibuja },
  { desde: 'estatua', hasta: 'espera', dibuja: calleDibuja },
  { desde: 'espera', hasta: 'conpie', dibuja: calleDibuja },
  { desde: 'conpie', hasta: 'final', dibuja: calleDibuja },

  // 5. Final: Ramírez se lleva el patinete; Tito, esposado, corriendo detrás
  { desde: 'final', hasta: 'fin', sinSubs: true, dibuja: function (t) {
    var u = t - M('final'), S = SS(TS) + (u < .9 ? 380 * u * u / 1.8 : 380 * (u - .45)), xs = 520, on = Math.floor(u * 6) % 2;
    var w = edificios(S) + calzada(S) + at(xs, 1300, 1, 0, patinete(S));
    w += at(xs - 95, 1238, 1.15, 0, estatua());
    var run = u * 13;
    w += at(130, 1300 - Math.abs(Math.sin(run)) * 10, 1, 4, tito({ paso: run, mood: 'incomodo', mira: [10, 0], brazoD: 100, brazoI: 30 + Math.sin(run) * 30 }));
    w += at(xs + 35, 1238, 1, 0, ramirez({ mood: u > 3.6 ? 'cerrados' : 'harta', brazoD: 22, brazoI: 62 }));
    w += '<path d="M412 1038 Q340 1090 263 1074" fill="none" stroke="' + INK + '" stroke-width="7" stroke-dasharray="14 8" stroke-linecap="round"/>';
    w += circ(xs + 125, 1090, 12, on ? C.azul : C.rojo, 5) + (on ? '<circle cx="' + (xs + 125) + '" cy="1090" r="48" fill="' + C.azul + '" opacity=".22"/>' : '<circle cx="' + (xs + 125) + '" cy="1090" r="48" fill="' + C.rojo + '" opacity=".22"/>');
    w += lineasMov(40, 1180, 0, 2, 90);
    return { tinta: camT([340, 1130, 1.25, 475, 1000], w) };
  } },
];

// Portada: fotograma del gancho + marca del canal
var PORTADA = function () {
  return '<g transform="translate(40,60) rotate(-4)">' + brocha(150, 0, 300, 70, C.rojo, 0) +
    '<text x="150" y="16" font-family="Patrick" font-size="52" fill="#fff" text-anchor="middle">TITO LA LÍA</text></g>';
};
