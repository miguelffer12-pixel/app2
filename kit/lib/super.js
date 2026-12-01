// =====================================================================
//  KIT «CUADERNO» — atrezo del súper (vídeo 02). Se carga después de cuaderno.js.
//  Mundo: suelo en y=1300. Mostrador centrado en CX=400, cola hacia la derecha desde XQ=800.
// =====================================================================
var CX = 400, CYT = 1120, XQ = 800, DXQ = 105;
var PAL_P = ['#FFD9B8', '#E8B48A', '#C68B5E', '#8D5A3B', '#F5C9A0'];
var PAL_R = [C.verde, C.morado, C.naranja, C.rosa, C.azul, C.rojo, '#5BC0BE', '#B5838D'];
var PAL_H = ['#3A2418', '#E9C46A', '#1F2433', '#B5562E', '#6B4B3A', '#9AA0AE'];

function camT(c, s) { return cam(c[0], c[1], c[2], s, c[3], c[4]); }
function mezclaCam(a, b, k) { return a.map(function (v, i) { return lerp(v, b[i], k); }); }

// ---------- artículos (base en (0,0)) ----------
function articulo(tipo) {
  switch (tipo % 6) {
    case 0: return mk('M-14 0 L-16 -40 H16 L14 0 Z', C.blanco, 5) + rrect(-17, -50, 34, 12, 3, C.azul, 5);                     // yogur
    case 1: return elip(0, -32, 44, 34, C.verde, 6) + linea('M-28 -46 Q-10 -32 -26 -14 M0 -66 Q16 -32 0 0 M28 -46 Q10 -32 26 -14', 4, C.verdeO); // sandía
    case 2: return mk('M-46 -10 Q-50 -24 -36 -26 L42 -32 Q54 -30 50 -16 Q48 -8 38 -6 L-36 -2 Z', '#E3B36B', 5) + linea('M-20 -22 l6 14 M4 -26 l6 14 M26 -28 l6 14', 3); // pan
    case 3: return rrect(-19, -66, 38, 66, 3, C.blanco, 5) + mk('M-19 -66 L0 -84 L19 -66 Z', C.azul, 5) + rrect(-19, -40, 38, 18, 0, C.azul, 0); // leche
    case 4: return rrect(-19, -46, 38, 46, 7, C.rojo, 5) + rrect(-19, -32, 38, 14, 0, C.blanco, 0) + linea('M-19 -32 H19 M-19 -18 H19', 4); // lata
    default: return rrect(-32, -28, 64, 28, 7, '#E8D8B0', 5) + elip(-16, -28, 9, 12, C.blanco, 4) + elip(2, -28, 9, 12, C.blanco, 4) + elip(20, -28, 9, 12, C.blanco, 4); // huevos
  }
}

// ---------- fondo del súper (estático, se cachea) ----------
var _FONDO = null;
function fondoSuper() {
  if (_FONDO) return _FONDO;
  var pas = ['#F6C9C0', '#C8E3F5', '#D5EDC9', '#FBE3A3', '#E2D3F2', '#FAD5E5'], s = '';
  s += linea('M-400 1300 H1700', 7);
  for (var x = -380; x < 1700; x += 190) s += linea('M' + x + ' 1316 h60', 4, C.grisC);
  [880, 1030, 1180].forEach(function (y0, r) {
    for (var x = -330; x < 1650; x += 44) {
      var h = hash(x * .13 + r * 7.7), col = pas[Math.floor(hash(x * .31 + r) * 6)], px = x + (hash(x) - .5) * 6, d;
      if (h < .3) d = 'M' + (px - 15) + ' ' + y0 + ' v-46 q15 -8 30 0 v46 Z';
      else if (h < .6) d = 'M' + (px - 19) + ' ' + y0 + ' v-60 h38 v60 Z';
      else if (h < .8) d = 'M' + (px - 11) + ' ' + y0 + ' v-52 q0 -14 6 -22 h10 q6 8 6 22 v52 Z';
      else d = 'M' + (px - 20) + ' ' + y0 + ' q-4 -50 20 -54 q24 4 20 54 Z';
      s += '<path d="' + d + '" fill="' + col + '" stroke="' + INK + '" stroke-width="4"/>';
    }
    s += linea('M-400 ' + (y0 + 3) + ' H1700', 7);
  });
  for (var u = -330; u < 1700; u += 440) s += linea('M' + u + ' 800 V1300', 9, C.gris);
  s += rrect(190, 720, 680, 96, 14, C.verde, 7) + txt('SUPER BARATÓN', 530, 790, 70, C.blanco);
  s += rrect(1040, 760, 190, 60, 10, C.amarillo, 6) + txt('LÁCTEOS', 1135, 806, 38, INK);
  _FONDO = s;
  return s;
}

// ---------- gente ----------
// o: { brazos: 'abajo'|'aplaude'|'alto'|'cruzados', fase, mood, bolsa, item, caminar }
function gente(i, o) {
  o = o || {};
  var s = '', rop = PAL_R[i % PAL_R.length], piel = PAL_P[(i * 2) % 5], pelo = PAL_H[(i * 3) % 6], ph = o.fase || 0;
  var br = o.brazos || 'abajo', paso = o.caminar ? Math.sin(ph * 2) * 8 : 0;
  s += linea('M-16 -50 L' + f1(-18 + paso) + ' -2', 10) + linea('M16 -50 L' + f1(18 - paso) + ' -2', 10);
  s += elip(f1(-22 + paso), 0, 17, 8, INK, 0) + elip(f1(22 - paso), 0, 17, 8, INK, 0);
  s += mk('M-40 -50 Q-44 -118 0 -122 Q44 -118 40 -50 Z', rop, 7);
  var hi, hd;                                                  // manos
  if (br === 'aplaude') { var c = Math.sin(ph * 9) * 14; hi = [-10 - c, -92]; hd = [10 + c, -92]; }
  else if (br === 'alto') { var u = Math.sin(ph * 8) * 14; hi = [-52, -190 + u]; hd = [52, -190 - u]; }
  else if (br === 'cruzados') { hi = [14, -84]; hd = [-14, -80]; }
  else { hi = [-50, -50]; hd = [50, -50]; }
  s += linea('M-36 -108 L' + hi[0] + ' ' + hi[1], 10) + circ(hi[0], hi[1], 9, piel, 4) + linea('M36 -108 L' + hd[0] + ' ' + hd[1], 10) + circ(hd[0], hd[1], 9, piel, 4);
  if (o.bolsa) s += at(hd[0], hd[1] + 8, 1, 0, mk('M-22 0 L-26 54 H26 L22 0 Z', '#D9A066', 5) + linea('M-6 0 q6 -24 12 0', 4) + mk('M-10 -4 l4 -42 l8 2 l-2 42 Z', '#E3B36B', 4));
  if (o.item) s += at(hi[0], hi[1] + 4, .9, 0, o.item);
  var hair = [mk('M-48 -8 Q-44 -52 0 -50 Q44 -52 48 -8 Q20 -30 -48 -8 Z', pelo, 6),
    mk('M-48 -8 Q-44 -52 0 -50 Q44 -52 48 -8 Q20 -30 -48 -8 Z', pelo, 6) + circ(-30, -52, 17, pelo, 5),
    mk('M-50 0 Q-52 -54 0 -52 Q52 -54 50 0 L44 40 L34 -10 Q0 -34 -34 -10 L-44 40 Z', pelo, 6),
    mk('M-46 -14 Q0 -64 46 -14 Q20 -30 -46 -14 Z', pelo, 6)][(i + (i >> 2)) % 4];
  s += G('translate(0,-170)', circ(0, 0, 48, piel, 7) + G('scale(.66)', cara(o.mood || 'normal')) + hair);
  return s;
}

// ---------- cola (tinta). L = nº de personas que ya han pagado (continuo) ----------
function colaPersonas(t, n, Lc, o) {
  o = o || {}; var back = '', front = '', out = '';
  for (var i = 0; i < n; i++) {
    var q = Lc - i;                                         // <0: en la cola; >=0: ya pagó
    var fase = t * 2 + i * 1.7, mood = o.mood ? o.mood(i) : 'normal', brazos = o.brazos ? o.brazos(i) : (i % 3 === 0 ? 'cruzados' : 'abajo');
    if (q < 0) {
      var slot = i - Math.max(0, Lc), x = XQ + slot * DXQ, y = 1300 - (i % 2) * 30, sc = 1.55 - (i % 2) * .09;
      var tap = Math.abs(Math.sin(t * 5 + i)) * 5;
      var g = at(x, y - tap * (i % 3 === 0 ? 1 : 0), sc, Math.sin(t * 1.5 + i) * 1.5, gente(i, { brazos: brazos, fase: fase, mood: mood, item: (i % 2) ? articulo(i) : null }));
      if (i % 2) back += g; else front += g;
    } else {
      var k = Math.min(1, q / 1.1), spot = o.spots ? o.spots(i) : [120 + (i % 5) * 120, 1390 + Math.floor(i / 5) * 40];
      var x2 = lerp(XQ - 20, spot[0], eIO(k)), y2 = lerp(1300, spot[1], eIO(k));
      var llego = k >= 1, sal = o.salida ? o.salida(i) : 0;
      if (sal >= 1) continue;
      out += at(x2, lerp(y2, 2150, sal), 1.6 + sal * .8, 0, gente(i, { item: o.itemF ? o.itemF(i) : null, bolsa: true, caminar: !llego, fase: t * 3 + i, mood: llego && o.mood2 ? o.mood2(i) : 'feliz', brazos: llego && o.brazos2 ? o.brazos2(i) : 'abajo' }));
    }
  }
  return { fondo: back + front, delante: out };
}

// ---------- mostrador, registradora, artículos en la cinta ----------
function registradora(o) {
  o = o || {}; var x = CX - 130, y = CYT - 24, s = '';
  s += rrect(x - 70, y - 90, 140, 90, 10, '#D8DDE8', 7) + rrect(x - 52, y - 190, 104, 72, 8, C.marino, 7) + txt(o.total || '0,00', x, y - 138, 44, '#8CFFB0');
  s += linea('M' + (x - 40) + ' ' + (y - 60) + ' h80 M' + (x - 40) + ' ' + (y - 40) + ' h80', 4);
  if (o.cajon > 0) {
    var k = o.cajon;
    s += rrect(x - 66, y - 10, 132, 20 + 20 * k, 4, C.grisC, 6);
    for (var i = 0; i < 4; i++) s += rrect(x - 56 + i * 28, y + 4 - k * 6, 24, 14, 2, C.verde, 4);
  }
  return s;
}
function itemsCinta(ph, o) {
  o = o || {}; var s = '', n0 = Math.floor(ph);
  for (var n = n0 - 1; n <= n0 + 3; n++) {
    var d = n - ph, x = CX + 150 + d * 110, y = CYT - 24;
    if (d < -1 || x > CX + 400) continue;
    if (o.solo !== undefined && n !== o.solo) continue;
    if (d < 0) { var u = -d; y -= 70 * Math.sin(Math.PI * u); s += at(x, y, 1 - .5 * u * u, u * 40, articulo(n + (o.off || 0))); }
    else s += at(x, y, 1, 0, articulo(n + (o.off || 0)));
  }
  return s;
}
function mostradorFrente(o) {
  o = o || {}; var s = '';
  s += rrect(CX - 200, CYT, 400, 182, 10, '#B9C6DD', 8) + rrect(CX - 215, CYT - 26, 430, 30, 8, '#8FA0C2', 8);
  s += rrect(CX - 62, CYT + 40, 124, 78, 8, C.blanco, 5) + txt('SOLO', CX, CYT + 74, 30, C.rojo) + txt('EFECTIVO', CX, CYT + 104, 30, INK);
  s += rrect(CX + 215, CYT - 24, 190, 26, 6, '#4A5068', 7) + circ(CX + 240, CYT - 11, 8, C.gris, 3) + circ(CX + 300, CYT - 11, 8, C.gris, 3) + circ(CX + 360, CYT - 11, 8, C.gris, 3);
  s += rrect(CX + 118, CYT - 34, 78, 14, 4, o.pip ? '#FF4D4D' : '#6B7A99', 5);
  if (o.pip) s += '<path d="M' + (CX + 112) + ' ' + (CYT - 46) + ' L' + (CX + 202) + ' ' + (CYT - 46) + '" stroke="#FF4D4D" stroke-width="5"/>' + txt('PIP', CX + 160, CYT - 96, 54, C.rojo, 'transform="rotate(-6 ' + (CX + 160) + ' ' + (CYT - 96) + ')"');
  return s;
}

// ---------- cartel «VUELVO EN 5 MIN» ----------
// estado k (0..1): 0 original; 1 = «MIN» tachado y «DÍAS» a mano
function cartelVuelvo(x, y, s, rot, k) {
  k = k || 0;
  var c = rrect(-190, -110, 380, k > 0 ? 270 : 200, 14, '#FFF3B0', 7) + txt('VUELVO EN', 0, -34, 62, INK);
  c += '<text x="-78" y="62" font-family="Patrick" font-size="92" fill="' + INK + '" text-anchor="middle">5</text>';
  c += '<text x="56" y="62" font-family="Patrick" font-size="92" fill="' + INK + '" text-anchor="middle">MIN</text>';
  if (k > 0) {
    var kt = prog(k, 0, .45), kd = prog(k, .45, 1);
    c += '<path d="M-30 30 L' + f1(lerp(-30, 142, kt)) + ' ' + f1(lerp(30, 42, kt)) + '" stroke="' + C.rojo + '" stroke-width="10" stroke-linecap="round"/>';
    if (kd > 0) c += '<g opacity="' + Math.min(1, kd * 3) + '" transform="translate(30,148) rotate(-5)"><text x="0" y="0" font-family="Patrick" font-size="100" fill="' + C.rojo + '" text-anchor="middle" stroke="' + C.crema + '" stroke-width="8" paint-order="stroke">DÍAS</text></g>';
  }
  return at(x, y, s || 1, rot || 0, c);
}

// ---------- chaleco colgado, bombilla, reloj ----------
function chalecoColgado(x, y, s) {
  return at(x, y, s || 1, 0, linea('M0 -70 V-40', 6, C.gris) + mk('M-34 -40 L34 -40 L40 20 L-40 20 Z', C.naranja, 7) + linea('M-30 -4 H30', 6, C.blanco) + mk('M-34 -40 L-8 -30 L8 -30 L34 -40', 'none', 6));
}
function bombilla(x, y, s, t) {
  var r = '', pul = 1 + Math.sin(t * 14) * .06;
  for (var i = 0; i < 8; i++) { var a = (i * 45 + 22) * Math.PI / 180; r += linea('M' + f1(Math.cos(a) * 62) + ' ' + f1(Math.sin(a) * 62 - 30) + ' L' + f1(Math.cos(a) * 92) + ' ' + f1(Math.sin(a) * 92 - 30), 7, C.naranja); }
  return at(x, y, (s || 1) * pul, 0, r + circ(0, -30, 40, C.amarillo, 7) + rrect(-18, 6, 36, 24, 5, C.gris, 6) + linea('M-8 -30 L0 -12 L8 -30', 4));
}
function reloj(x, y, r, h, m) {
  var s = circ(0, 0, r, C.blanco, 8);
  for (var i = 0; i < 12; i++) { var a = i * 30 * Math.PI / 180; s += linea('M' + f1(Math.sin(a) * r * .8) + ' ' + f1(-Math.cos(a) * r * .8) + ' L' + f1(Math.sin(a) * r * .9) + ' ' + f1(-Math.cos(a) * r * .9), 5); }
  s += G('rotate(' + f1((h % 12) * 30 + m * .5) + ')', linea('M0 0 L0 -' + f1(r * .5), 9)) + G('rotate(' + f1(m * 6) + ')', linea('M0 0 L0 -' + f1(r * .75), 6, C.rojo)) + punto(0, 0, 8);
  return at(x, y, 1, 0, s);
}

// ---------- cajera ----------
// o: { mood, brazoI, brazoD, objeto (mano der.), objetoI (mano izq.) }
function cajera(o) {
  o = o || {}; var s = '', pelo = '#6B3E2E';
  s += linea('M-14 -120 L-18 -4', 10) + linea('M14 -120 L18 -4', 10) + elip(-22, 0, 18, 8, INK, 0) + elip(22, 0, 18, 8, INK, 0);
  s += mk('M-36 -150 H36 L34 -98 H-34 Z', C.marino, 7);
  s += mk('M-34 -254 Q0 -266 34 -254 L42 -150 Q0 -142 -42 -150 Z', C.verde, 7) + rrect(8, -232, 28, 15, 3, C.blanco, 3);
  var arm = function (sx, ang, lado) {
    var a = ang * Math.PI / 180, L1 = 60, L2 = 52, ex = sx + lado * Math.sin(a) * L1, ey = -236 + Math.cos(a) * L1;
    var a2 = a + (ang > 100 ? -0.3 : 0.25), hx = ex + lado * Math.sin(a2) * L2, hy = ey + Math.cos(a2) * L2;
    return { s: linea('M' + sx + ' -236 L' + f1(ex) + ' ' + f1(ey) + ' L' + f1(hx) + ' ' + f1(hy), 10) + circ(f1(hx), f1(hy), 11, C.piel, 5), hx: hx, hy: hy };
  };
  var A1 = arm(-34, o.brazoI === undefined ? 20 : o.brazoI, -1), A2 = arm(34, o.brazoD === undefined ? 20 : o.brazoD, 1);
  s += A1.s + A2.s;
  if (o.objeto) s += at(A2.hx, A2.hy, 1, 0, o.objeto);
  if (o.objetoI) s += at(A1.hx, A1.hy, 1, 0, o.objetoI);
  s += G('translate(0,-326)', mk('M-70 0 Q-84 60 -54 86 L-44 24 Z', pelo, 6) + mk('M70 0 Q84 60 54 86 L44 24 Z', pelo, 6) + circ(0, 0, 68, C.piel, 8) + cara(o.mood || 'normal') +
    mk('M-70 -8 Q-66 -76 0 -74 Q66 -76 70 -8 Q30 -40 -70 -8 Z', pelo, 6) + circ(-48, -66, 26, pelo, 6));
  return s;
}
function taza() { return mk('M-14 -2 L-12 -34 H14 L16 -2 Z', C.blanco, 5) + linea('M16 -26 q16 2 8 14 l-8 0', 4) + linea('M-4 -44 q-8 -10 0 -18 M6 -44 q-8 -10 0 -18', 4, C.gris); }
function movil() { return rrect(-14, -40, 28, 50, 5, INK, 5) + '<rect x="-9" y="-34" width="18" height="34" fill="' + C.aguaC + '"/>'; }
function billetes() { return at(0, -8, 1, 0, mk('M-30 -4 L30 -22 L34 -6 L-26 12 Z', C.verde, 4) + mk('M-30 -14 L30 -32 L34 -16 L-26 2 Z', '#6FD08C', 4)); }

// ---------- fachada de súper y celda ----------
function fachadaSuper(x) {
  return at(x, 1300, 1, 0, mk('M-260 0 V-480 H260 V0 Z', '#E6D9C0', 8) + rrect(-230, -440, 460, 96, 14, C.verde, 7) + txt('SUPER BARATÓN', 0, -372, 62, C.blanco) +
    mk('M-190 0 V-300 H-30 V0 Z', C.aguaC, 7) + mk('M30 0 V-300 H190 V0 Z', C.aguaC, 7) + linea('M-110 -300 V0 M110 -300 V0', 5, C.aguaO));
}
function celdaFondo() {
  var s = '<rect x="-100" y="500" width="1300" height="800" fill="#D8D0E0"/>';
  for (var r = 0; r < 14; r++) { var y = 500 + r * 60; s += linea('M-100 ' + y + ' H1200', 4, '#B7ADC6'); for (var x = (r % 2) * 70 - 70; x < 1200; x += 140) s += linea('M' + x + ' ' + y + ' v60', 4, '#B7ADC6'); }
  s += linea('M-100 1300 H1200', 8) + rrect(60, 560, 150, 110, 10, '#7FA8D9', 7) + linea('M110 560 V670 M160 560 V670', 7);
  s += mk('M820 1230 H1100 V1270 H820 Z', C.maderaO, 7) + linea('M840 1270 V1300 M1080 1270 V1300', 8);
  return s;
}
function celdaBarras() {
  var s = linea('M-60 640 H1140', 18, C.gris) + linea('M-60 1320 H1140', 18, C.gris);
  for (var x = 0; x <= 1080; x += 90) s += linea('M' + x + ' 640 V1320', 14, C.gris);
  return s;
}
