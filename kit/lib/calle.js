// =====================================================================
//  KIT «CUADERNO» — atrezo de calle (vídeo 03): Gran Vía, patinete, terraza, turistas, perros, estatua.
//  Mundo: suelo en y=1300. Tito va montado en TX; el mundo se desplaza hacia la izquierda con S(t).
// =====================================================================
var TX = 420;

// S(t): recorrido acumulado a partir de claves de velocidad [[t, v], ...] (lineal entre claves)
function crearSS(keys, dur) {
  var dt = 1 / 120, n = Math.ceil(dur / dt) + 2, a = [], s = 0, j = 0;
  for (var i = 0; i < n; i++) {
    var t = i * dt;
    while (j < keys.length - 2 && t > keys[j + 1][0]) j++;
    var k0 = keys[j], k1 = keys[j + 1], v = lerp(k0[1], k1[1], clamp((t - k0[0]) / (k1[0] - k0[0]), 0, 1));
    a.push(s); s += v * dt;
  }
  return function (t) { var x = clamp(t / dt, 0, n - 2), i = Math.floor(x); return lerp(a[i], a[i + 1], x - i); };
}

// ---------- fondo: edificios con parallax, farolas, calzada ----------
function edificios(S) {
  var s = '', cols = ['#F2E3C6', '#F6C9C0', '#CDE7D3', '#C8E3F5', '#F5DDA6', '#E2D3F2'], f = .35, w = 330, i0 = Math.floor(S * f / w) - 1;
  for (var i = i0; i < i0 + 6; i++) {
    var x = i * w - S * f - 60, h = 640 + hash(i * 3.1) * 260, top = 1290 - h, col = cols[((i % 6) + 6) % 6];
    s += mk('M' + f1(x) + ' 1290 V' + f1(top) + ' H' + f1(x + w - 10) + ' V1290 Z', col, 6) + linea('M' + f1(x - 6) + ' ' + f1(top + 30) + ' H' + f1(x + w - 4), 8);
    var filas = Math.floor((h - 220) / 130);
    for (var r = 0; r < filas; r++) for (var c = 0; c < 3; c++) {
      var wx = x + 36 + c * 100, wy = top + 80 + r * 130;
      s += '<rect x="' + f1(wx) + '" y="' + f1(wy) + '" width="58" height="84" rx="6" fill="' + C.cielo + '" stroke="' + INK + '" stroke-width="5"/>' + linea('M' + f1(wx - 9) + ' ' + f1(wy + 98) + ' h76', 5);
    }
    s += '<rect x="' + f1(x + 30) + '" y="1170" width="' + (w - 70) + '" height="120" rx="6" fill="' + C.aguaC + '" stroke="' + INK + '" stroke-width="5"/>';
  }
  return s + '<rect x="-900" y="0" width="3400" height="1292" fill="#FBF7EC" opacity=".55"/>';
}
function calzada(S) {
  var s = linea('M-400 1300 H1800', 8), x0 = -(S % 180);
  for (var x = x0 - 400; x < 1800; x += 180) s += linea('M' + f1(x) + ' 1382 h90', 7, C.grisC);
  var k0 = Math.floor(S / 640) - 1;
  for (var k = k0; k < k0 + 4; k++) { var fx = k * 640 + 300 - S + 0; s += linea('M' + f1(fx) + ' 1300 V990', 9, C.gris) + mk('M' + f1(fx - 20) + ' 990 h40 l-6 -26 h-28 Z', C.amarillo, 5); }
  return s;
}

// ---------- patinete (suelo en 0). S: recorrido para girar las ruedas ----------
function patinete(S) {
  var rot = S / 26 * 57.3, rueda = function (cx) { return at(cx, -26, 1, rot, circ(0, 0, 26, INK, 6) + circ(0, 0, 9, C.grisC, 4) + linea('M-22 0 H22 M0 -22 V22', 3, C.gris)); };
  return rueda(-110) + rueda(150) + mk('M-142 -30 Q-112 -70 -82 -30 L-88 -36 Q-112 -60 -136 -36 Z', C.rojo, 5) +
    rrect(-122, -66, 278, 18, 8, C.azul, 7) + linea('M150 -26 L124 -205', 10) + linea('M104 -205 H146', 11);
}
// mantel como capa (coordenadas de Tito: pies en 0,0; hombros en y=-200)
function capaMantel(t, caida) {
  caida = caida || 0; var n = 6, top = [], bot = [], s = '';
  for (var i = 0; i <= n; i++) {
    var x = -16 - i * 48, w = Math.sin(t * 14 - i * .9) * (8 + i * 4) * (1 - caida);
    top.push([x, -206 + w * .5 + caida * 60 * i / n]); bot.push([x - 8, -96 + w * 1.4 + caida * (90 + 20 * i)]);
  }
  var d = 'M' + top.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join(' L') + ' L' + bot.slice().reverse().map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join(' L') + ' Z';
  s += mk(d, C.blanco, 6);
  for (var j = 1; j < n; j += 2) s += linea('M' + f1(top[j][0]) + ' ' + f1(top[j][1]) + ' L' + f1(bot[j][0]) + ' ' + f1(bot[j][1]), 4, C.rojo);
  return s;
}

// ---------- terraza ----------
function mesaTerraza(x, tela, susto, i, color) {
  var s = linea('M' + x + ' 1135 V860', 7, C.gris) + mk('M' + (x - 170) + ' 900 Q' + x + ' 780 ' + (x + 170) + ' 900 Z', color, 7) + linea('M' + (x - 170) + ' 900 q28 24 56 0 q28 24 56 0 q28 24 56 0 q28 24 56 0', 5);
  s += at(x - 88, 1255, 1.1, 0, gente(i, { mood: susto ? 'susto' : 'feliz' })) + at(x + 88, 1255, 1.1, 0, gente(i + 3, { mood: susto ? 'susto' : 'normal' }));
  s += linea('M' + x + ' 1150 V1296', 9) + elip(x, 1298, 44, 8, INK, 0) + elip(x, 1128, 108, 24, '#D9A066', 6);
  if (tela) s += mk('M' + (x - 106) + ' 1128 Q' + x + ' 1156 ' + (x + 106) + ' 1128 L' + (x + 128) + ' 1214 Q' + x + ' 1236 ' + (x - 128) + ' 1214 Z', C.blanco, 6) + linea('M' + (x - 54) + ' 1142 V1220 M' + (x + 4) + ' 1146 V1226 M' + (x + 60) + ' 1142 V1220', 3, C.rojo);
  s += elip(x - 44, 1120, 28, 8, C.blanco, 4) + elip(x + 44, 1120, 28, 8, C.blanco, 4) + mk('M' + (x - 8) + ' 1122 l-2 -34 h20 l-2 34 Z', C.aguaC, 4);
  return s;
}

// ---------- perros ----------
function perro(t, x, y, i, run, esc) {
  var cols = ['#C98A4B', '#3A3A46', '#E9D9B8', '#8D5A3B', '#9AA0AE'], col = cols[i % 5], ph = t * 18 + i * 1.3, s = '';
  var a1 = run ? Math.sin(ph) * 22 : 0, a2 = run ? Math.sin(ph + 3) * 22 : 0;
  var pata = function (px, a) { return linea('M' + px + ' -22 L' + f1(px + a) + ' 0', 8); };
  s += pata(-26, a1) + pata(-14, a2) + pata(18, a2) + pata(30, a1);
  s += linea('M-40 -40 q-24 ' + (run ? -30 : -10) + ' -30 ' + (run ? -12 : 10), 7);
  s += elip(0, -38, 44, 24, col, 6) + circ(46, -54, 22, col, 6) + mk('M52 -54 q22 4 20 14 q-14 6 -26 -2 Z', col, 5) + punto(54, -60, 4) + mk('M34 -70 q-8 22 6 30 q8 -14 0 -30 Z', '#6B4B3A', 5);
  return at(x, y, esc || 1, 0, s);
}

// ---------- estatua viviente (pies en 0,0) ----------
function estatua(mira) {
  var pl = '#C9CED8', pd = '#A7AEBD', s = linea('M-14 -50 L-16 0', 10, pd) + linea('M14 -50 L16 0', 10, pd);
  s += mk('M-34 -50 Q-38 -108 0 -112 Q38 -108 34 -50 Z', pl, 7) + linea('M-30 -100 L-52 -70 L-30 -56', 9, pd) + linea('M30 -100 L52 -150 L40 -190', 9, pd);
  s += linea('M40 -190 V-214', 4, C.verde) + circ(40, -222, 11, C.rojo, 4);
  s += G('translate(0,-146)', circ(0, 0, 40, pl, 7) + G('scale(.55)', cara('normal', mira || [0, 0])) + rrect(-26, -84, 52, 46, 4, '#555B6B', 6) + elip(0, -40, 44, 10, '#555B6B', 6));
  return s;
}
function pedestal() { return rrect(-70, -62, 140, 62, 4, '#B7ADC6', 7) + txt('SE AGRADECEN', 0, -26, 22, INK); }
