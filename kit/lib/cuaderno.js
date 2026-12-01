// =====================================================================
//  KIT «CUADERNO CON COLORES» — librería de dibujo (se ejecuta en Chrome)
//  Todo son funciones puras que devuelven SVG en texto.
//  Coordenadas del lienzo: 1080x1920. Zona segura: x<950, y<1536.
// =====================================================================
var W = 1080, H = 1920, FPS = 30;
var INK = '#1F2433';
var C = {
  rojo: '#E0453A', amarillo: '#FFD84D', azul: '#3D7BD9', verde: '#4CB86B', verdeO: '#2F8F4E',
  naranja: '#FF8A3D', rosa: '#F48FB1', morado: '#8E6CCF', gris: '#9AA0AE', grisC: '#C9CDD6',
  piel: '#FFD9B8', crema: '#FBF7EC', agua: '#7CC8EE', aguaO: '#4FA6DA', aguaC: '#C4E8FA',
  marino: '#2B3A67', hipo: '#A99BD6', hipoO: '#8A7BC0', blanco: '#FFFFFF', madera: '#C98A4B', maderaO: '#9C6431',
  cielo: '#BFE3F7',
};

// ---------- utilidades de tiempo ----------
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function lerp(a, b, k) { return a + (b - a) * k; }
function prog(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }        // 0..1 entre a y b
function eIO(k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
function eOut(k) { return 1 - Math.pow(1 - k, 3); }
function eIn(k) { return k * k * k; }
function eBack(k) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); }
function eElastic(k) { if (k === 0 || k === 1) return k; return Math.pow(2, -10 * k) * Math.sin((k * 10 - .75) * (2 * Math.PI / 3)) + 1; }
function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function f1(x) { return Math.round(x * 10) / 10; }
function M(name) { return T.momentos[name]; }                            // tiempo de un momento
function L(id) { return T.lineas[id]; }                                  // {ini, fin} de una línea

// ---------- primitivas ----------
// trazo con relleno de rotulador desplazado (como coloreado a mano)
function mk(d, fill, sw, extra) {
  sw = sw || 8; extra = extra || '';
  var s = '';
  if (fill && fill !== 'none') s += '<path d="' + d + '" fill="' + fill + '" transform="translate(5,4)" ' + extra + '/>';
  s += '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round" ' + extra + '/>';
  return s;
}
function linea(d, sw, col) { return '<path d="' + d + '" fill="none" stroke="' + (col || INK) + '" stroke-width="' + (sw || 8) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
function circ(cx, cy, r, fill, sw) { return mk('M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0Z', fill, sw); }
function elip(cx, cy, rx, ry, fill, sw) { return mk('M' + (cx - rx) + ' ' + cy + 'a' + rx + ' ' + ry + ' 0 1 0 ' + (2 * rx) + ' 0a' + rx + ' ' + ry + ' 0 1 0 ' + (-2 * rx) + ' 0Z', fill, sw); }
function punto(cx, cy, r, col) { return '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + r + '" fill="' + (col || INK) + '"/>'; }
function rrect(x, y, w, h, r, fill, sw) {
  var d = 'M' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + r) + 'V' + (y + h - r) + 'Q' + (x + w) + ' ' + (y + h) + ' ' + (x + w - r) + ' ' + (y + h) + 'H' + (x + r) + 'Q' + x + ' ' + (y + h) + ' ' + x + ' ' + (y + h - r) + 'V' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'Z';
  return mk(d, fill, sw);
}
function G(tr, inner) { return '<g transform="' + tr + '">' + inner + '</g>'; }
function at(x, y, s, r, inner) { return G('translate(' + f1(x) + ',' + f1(y) + ') rotate(' + f1(r || 0) + ') scale(' + (s || 1) + ')', inner); }
function txt(s, x, y, size, col, extra) {
  return '<text x="' + f1(x) + '" y="' + f1(y) + '" font-family="Patrick" font-size="' + size + '" fill="' + (col || INK) + '" text-anchor="middle" ' + (extra || '') + '>' + s + '</text>';
}

// ---------- filtro de trazo tembloroso («boil» cada 3 fotogramas) ----------
function defsBase(t) {
  var seed = (Math.floor(t * FPS / 3) % 7) + 1;
  return '<defs><filter id="wob" x="-5%" y="-5%" width="110%" height="110%" filterUnits="userSpaceOnUse">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="' + seed + '"/>' +
    '<feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';
}

// cámara: lleva el punto (fx,fy) al punto de pantalla (sx,sy) con zoom z
function cam(fx, fy, z, inner, sx, sy) {
  sx = sx === undefined ? 475 : sx; sy = sy === undefined ? 900 : sy;
  return G('translate(' + f1(sx) + ',' + f1(sy) + ') scale(' + z + ') translate(' + f1(-fx) + ',' + f1(-fy) + ')', inner);
}
// sacudida de cámara determinista
function shake(t, t0, dur, amp) {
  var k = prog(t, t0, t0 + dur); if (k <= 0 || k >= 1) return [0, 0];
  var a = amp * (1 - k); return [Math.sin(t * 90) * a, Math.cos(t * 77) * a];
}

// ---------- caras ----------
function cara(mood, mira, r) {
  mira = mira || [0, 0]; r = r || 72;
  var mx = mira[0], my = mira[1], s = '';
  var ex = 25, ey = -6;
  switch (mood) {
    case 'feliz':
      s += linea('M' + (-ex - 13) + ' ' + ey + ' q13 -16 26 0', 7) + linea('M' + (ex - 13) + ' ' + ey + ' q13 -16 26 0', 7);
      s += mk('M-28 22 Q0 58 28 22 Z', C.rojo, 6);
      break;
    case 'susto':
      s += circ(-ex, ey - 4, 16, C.blanco, 5) + circ(ex, ey - 4, 16, C.blanco, 5) + punto(-ex + mx, ey - 4 + my, 6) + punto(ex + mx, ey - 4 + my, 6);
      s += elip(4, 36, 12, 16, C.rojo, 6);
      break;
    case 'panico':
      s += circ(-ex, ey - 6, 18, C.blanco, 5) + circ(ex, ey - 6, 18, C.blanco, 5) + punto(-ex + mx, ey - 6 + my, 5) + punto(ex + mx, ey - 6 + my, 5);
      s += mk('M-26 28 q8 -8 13 0 q8 8 13 0 q8 -8 13 0 q8 8 13 0 L26 46 L-26 46 Z', C.rojo, 6);
      s += linea('M' + (r * .9) + ' -40 q10 18 0 26 q-10 -8 0 -26', 4, C.aguaO);
      break;
    case 'triste':
      s += punto(-ex + mx, ey + my, 7) + punto(ex + mx, ey + my, 7);
      s += linea('M-44 -30 l24 8 M44 -30 l-24 8', 6);
      s += linea('M-18 38 q18 -16 36 0', 6);
      break;
    case 'duda':
      s += punto(-ex + mx, ey + my, 7) + punto(ex + mx, ey + my, 7);
      s += linea('M14 -34 q14 -12 30 -2', 6) + linea('M-40 -26 h24', 6);
      s += linea('M-14 34 q8 -6 14 0 q8 6 16 0', 6);
      break;
    case 'enamorado':
      var hz = function (x) { return mk('M' + x + ' ' + (ey + 10) + ' l-14 -14 a8 8 0 0 1 14 -10 a8 8 0 0 1 14 10 Z', C.rojo, 4); };
      s += hz(-ex) + hz(ex) + mk('M-26 22 Q0 54 26 22 Z', C.rojo, 6);
      break;
    case 'cerrados':
      s += linea('M' + (-ex - 12) + ' ' + ey + ' h24', 6) + linea('M' + (ex - 12) + ' ' + ey + ' h24', 6) + linea('M-16 30 q16 12 32 0', 6);
      break;
    case 'incomodo':
      s += punto(-ex + mx, ey + my, 7) + punto(ex + mx, ey + my, 7);
      s += linea('M-24 34 h48', 6) + linea('M-24 34 l-6 -5 M24 34 l6 -5', 5);
      s += linea('M' + (r * .85) + ' -44 q10 18 0 26 q-10 -8 0 -26', 4, C.aguaO);
      break;
    default: // normal
      s += punto(-ex + mx, ey + my, 7) + punto(ex + mx, ey + my, 7);
      s += linea('M-16 28 q16 12 32 0', 6);
  }
  return s;
}

// ---------- TITO ----------
// o: { mood, mira:[x,y], brazoI, brazoD (grados: 0 = colgando, 90 = horizontal, 170 = arriba),
//      paso (fase de andar, en radianes o null), sinPiernas, gorra (true), mojado, objeto: svg en la mano derecha }
function tito(o) {
  o = o || {};
  var s = '', bi = o.brazoI === undefined ? 20 : o.brazoI, bd = o.brazoD === undefined ? 20 : o.brazoD;
  // piernas
  if (!o.sinPiernas) {
    var sw = o.paso === undefined || o.paso === null ? 0 : Math.sin(o.paso) * 26;
    var leg = function (hx, ang) {
      var a = ang * Math.PI / 180, kx = hx + Math.sin(a) * 52, ky = -80 + Math.cos(a) * 52;
      var fx = kx + Math.sin(a * .6) * 44, fy = ky + Math.cos(a * .6) * 44;
      return linea('M' + hx + ' -80 L' + f1(kx) + ' ' + f1(ky) + ' L' + f1(fx) + ' ' + f1(fy), 9) +
        mk('M' + f1(fx - 6) + ' ' + f1(fy) + ' q14 -8 28 0 q2 8 -6 8 h-20 Z', C.rojo, 6);
    };
    s += leg(-14, -8 + sw) + leg(14, 8 - sw);
    s += mk('M-34 -122 H34 L36 -80 H4 L0 -96 L-4 -80 H-36 Z', C.azul, 7);
  }
  // cuerpo (camiseta)
  s += mk('M-30 -212 Q0 -222 30 -212 L40 -160 L28 -156 L30 -118 Q0 -112 -30 -118 L-28 -156 L-40 -160 Z', C.amarillo, 7);
  if (o.chaleco) s += mk('M-30 -212 L-8 -208 L-10 -118 Q-20 -114 -30 -118 L-28 -156 L-40 -160 Z', C.naranja, 6) +
    mk('M30 -212 L8 -208 L10 -118 Q20 -114 30 -118 L28 -156 L40 -160 Z', C.naranja, 6) +
    linea('M-26 -148 H-12 M12 -148 H26', 5, C.blanco);
  // brazos
  var arm = function (sx, ang, lado) {
    var a = ang * Math.PI / 180, L1 = 58, L2 = 50;
    var ex = sx + lado * Math.sin(a) * L1, ey = -196 + Math.cos(a) * L1;
    var a2 = a + lado * 0.0 + (ang > 100 ? -0.3 : 0.25);
    var hx = ex + lado * Math.sin(a2) * L2, hy = ey + Math.cos(a2) * L2;
    return { s: linea('M' + sx + ' -196 L' + f1(ex) + ' ' + f1(ey) + ' L' + f1(hx) + ' ' + f1(hy), 9) + circ(f1(hx), f1(hy), 10, C.piel, 5), hx: hx, hy: hy };
  };
  var A1 = arm(-30, bi, -1), A2 = arm(30, bd, 1);
  s += A1.s + A2.s;
  if (o.objeto) s += at(A2.hx, A2.hy, 1, 0, o.objeto);
  if (o.objetoI) s += at(A1.hx, A1.hy, 1, 0, o.objetoI);
  // cuello y cabeza
  s += G('translate(0,-290)', circ(0, 0, 72, C.piel, 8) + cara(o.mood || 'normal', o.mira) +
    (o.gorra === false ? '' :
      mk('M-66 -22 Q-60 -82 0 -84 Q60 -82 66 -22 Q0 -40 -66 -22 Z', C.rojo, 7) + mk('M-62 -26 Q-104 -30 -112 -10 Q-80 -6 -58 -14 Z', C.rojo, 6) + punto(0, -84, 6)) +
    (o.mojado ? linea('M50 -60 q8 14 0 20 q-8 -6 0 -20', 4, C.aguaO) + linea('M-58 10 q8 14 0 20 q-8 -6 0 -20', 4, C.aguaO) : ''));
  return s;
}
function gorraSuelta() { return mk('M-66 -22 Q-60 -82 0 -84 Q60 -82 66 -22 Q0 -40 -66 -22 Z', C.rojo, 7) + mk('M-62 -26 Q-104 -30 -112 -10 Q-80 -6 -58 -14 Z', C.rojo, 6) + punto(0, -84, 6); }

// ---------- AGENTE RAMÍREZ ----------
// o: { mood: 'seria'|'harta'|'cerrados', brazoI, brazoD, brazos: 'cargar', senyala }
function ramirez(o) {
  o = o || {};
  var s = '';
  // piernas
  var pk = o.pie || 0, fx2 = lerp(22, 118, pk), fy2 = lerp(-4, -48, pk);
  s += linea('M-16 -130 L-22 -4', 11) + linea('M16 -130 Q' + f1(lerp(22, 70, pk)) + ' ' + f1(lerp(-70, -150, pk)) + ' ' + f1(fx2) + ' ' + f1(fy2), 11);
  s += mk('M-46 -6 q20 -10 32 0 v8 h-32 Z', INK, 4) + at(fx2, fy2 + 2, 1, 0, mk('M-10 -6 q20 -10 32 0 v8 h-32 Z', INK, 4));
  s += mk('M-36 -150 H36 L32 -96 H-32 Z', C.marino, 7);
  // chaqueta
  s += mk('M-36 -282 Q0 -292 36 -282 L46 -150 Q0 -140 -46 -150 Z', C.marino, 7);
  s += linea('M-44 -160 H44', 8, INK) + rrect(-10, -168, 20, 16, 3, C.amarillo, 4);
  s += mk('M18 -262 l10 6 l-4 12 l-12 0 l-4 -12 Z', C.amarillo, 4); // placa
  // brazos
  var arm = function (sx, ang, lado) {
    var a = ang * Math.PI / 180, L1 = 66, L2 = 58;
    var ex = sx + lado * Math.sin(a) * L1, ey = -266 + Math.cos(a) * L1;
    var a2 = a + (ang > 60 ? -0.15 : 0.2);
    var hx = ex + lado * Math.sin(a2) * L2, hy = ey + Math.cos(a2) * L2;
    var d = 'M' + sx + ' -266 L' + f1(ex) + ' ' + f1(ey) + ' L' + f1(hx) + ' ' + f1(hy);
    return linea(d, 30) + linea(d, 20, C.marino) + circ(f1(hx), f1(hy), 12, C.piel, 5);
  };
  s += arm(-38, o.brazoI === undefined ? 12 : o.brazoI, -1) + arm(38, o.brazoD === undefined ? 12 : o.brazoD, 1);
  // cabeza
  var face = '';
  var ey = -6;
  if (o.mood === 'harta') face += linea('M-36 ' + ey + ' h22 M14 ' + ey + ' h22', 7) + linea('M-38 -20 h26 M12 -20 h26', 6) + linea('M-16 34 h32', 6);
  else if (o.mood === 'cerrados') face += linea('M-36 ' + ey + ' q11 8 22 0 M14 ' + ey + ' q11 8 22 0', 6) + linea('M-16 34 h32', 6);
  else face += punto(-24, ey, 7) + punto(24, ey, 7) + linea('M-40 -24 l26 8 M40 -24 l-26 8', 7) + linea('M-16 34 h32', 6);
  s += G('translate(0,-350)',
    circ(-62, 10, 24, '#5A3A2A', 6) + // moño
    circ(0, 0, 66, C.piel, 8) + face +
    mk('M-70 -26 Q-60 -86 0 -88 Q60 -86 70 -26 Z', C.marino, 7) + mk('M-74 -26 H74 Q60 -8 -74 -18 Z', INK, 5) +
    mk('M-10 -66 l10 -10 l10 10 l-10 12 Z', C.amarillo, 4));
  return s;
}

// ---------- GERTRUDIS (hipopótamo, de frente) ----------
// o: { ojos: 'abiertos'|'cerrados'|'enfadada'|'contenta', nariz: 0..1 (hinchada), boca: 0..1, gorra: bool, mira:[x,y] }
function gertrudis(o) {
  o = o || {};
  var s = '', n = o.nariz || 0, b = o.boca || 0, mx = (o.mira || [0, 0])[0], my = (o.mira || [0, 0])[1];
  // orejas
  s += elip(-130, -175, 30, 26, C.hipo, 7) + elip(-130, -175, 14, 12, C.rosa, 0) + elip(130, -175, 30, 26, C.hipo, 7) + elip(130, -175, 14, 12, C.rosa, 0);
  // cabeza
  s += mk('M-170 -40 Q-175 -190 0 -195 Q175 -190 170 -40 Z', C.hipo, 8);
  // ojos sobre bultos
  var ojo = function (x) {
    var e = elip(x, -165, 44, 38, C.hipo, 7) + elip(x, -165, 24, 24, C.blanco, 5);
    if (o.ojos === 'cerrados' || o.ojos === 'contenta') e += linea('M' + (x - 22) + ' -165 q22 ' + (o.ojos === 'contenta' ? '-16' : '12') + ' 44 0', 6);
    else {
      e += punto(x + mx, -160 + my, 10);
      if (o.ojos === 'enfadada') e += mk('M' + (x - 30) + ' -192 L' + (x + 30) + ' -176 L' + (x + 30) + ' -196 L' + (x - 30) + ' -196 Z', C.hipo, 6).replace(/translate\(5,4\)/, 'translate(0,0)');
    }
    return e;
  };
  s += ojo(-70) + ojo(70);
  // hocico
  var hy = 40 + b * 30;
  s += mk('M-215 ' + (hy - 20) + ' Q-225 -80 0 -80 Q225 -80 215 ' + (hy - 20) + ' Q210 ' + (hy + 130) + ' 0 ' + (hy + 135) + ' Q-210 ' + (hy + 130) + ' -215 ' + (hy - 20) + ' Z', C.hipo, 8);
  // boca abierta
  if (b > 0.05) {
    s += mk('M-150 ' + (hy + 40) + ' Q0 ' + (hy + 40 + 110 * b) + ' 150 ' + (hy + 40) + ' Q0 ' + (hy + 60) + ' -150 ' + (hy + 40) + ' Z', '#7A2E3A', 6);
    s += mk('M-90 ' + (hy + 46) + ' v' + (30 * b) + ' h22 v' + (-30 * b) + 'Z', C.blanco, 4) + mk('M68 ' + (hy + 46) + ' v' + (30 * b) + ' h22 v' + (-30 * b) + 'Z', C.blanco, 4);
  } else s += linea('M-150 ' + (hy + 40) + ' Q0 ' + (hy + 70) + ' 150 ' + (hy + 40), 7);
  // mofletes y fosas nasales
  s += '<ellipse cx="-150" cy="' + (hy + 10) + '" rx="30" ry="18" fill="' + C.rosa + '" opacity=".7"/><ellipse cx="150" cy="' + (hy + 10) + '" rx="30" ry="18" fill="' + C.rosa + '" opacity=".7"/>';
  var nr = 16 + n * 22;
  s += elip(-62, hy - 40, nr, nr * 1.2, '#6E5FA8', 6) + elip(62, hy - 40, nr, nr * 1.2, '#6E5FA8', 6);
  if (o.gorra) s += at(-10, -186, 1.35, -8, gorraSuelta());
  return s;
}

// ---------- decorados ----------
function sol(t, x, y, r) {
  var s = '', rot = t * 12;
  for (var i = 0; i < 12; i++) { var a = (i * 30 + rot) * Math.PI / 180; s += linea('M' + f1(x + Math.cos(a) * (r + 18)) + ' ' + f1(y + Math.sin(a) * (r + 18)) + ' L' + f1(x + Math.cos(a) * (r + 52)) + ' ' + f1(y + Math.sin(a) * (r + 52)), 9, C.naranja); }
  s += circ(x, y, r, C.amarillo, 8);
  // gafas de sol y sonrisa malvada
  s += mk('M' + (x - 52) + ' ' + (y - 14) + ' h40 q0 30 -20 30 q-20 0 -20 -30 Z M' + (x + 12) + ' ' + (y - 14) + ' h40 q0 30 -20 30 q-20 0 -20 -30 Z', INK, 5) + linea('M' + (x - 12) + ' ' + (y - 12) + ' h24', 5);
  s += linea('M' + (x - 26) + ' ' + (y + 34) + ' q26 16 52 -4', 6);
  return s;
}
function termometro(x, y, temp) {
  var s = rrect(x - 26, y - 280, 52, 270, 26, C.blanco, 7) + circ(x, y, 42, C.rojo, 7);
  var hh = clamp(temp / 45, 0, 1.06) * 250;
  s += '<rect x="' + (x - 12) + '" y="' + f1(y - hh) + '" width="24" height="' + f1(hh) + '" fill="' + C.rojo + '"/>';
  for (var i = 0; i < 5; i++) s += linea('M' + (x + 26) + ' ' + (y - 60 - i * 45) + ' h18', 5);
  return s;
}
function helado(derrite) {
  derrite = derrite || 0; // 0 entero, 1 derretido del todo
  var s = mk('M-26 -6 L0 70 L26 -6 Z', '#E8B86A', 6) + linea('M-16 6 L10 50 M16 6 L-6 46', 3);
  var sc = 1 - derrite * .7;
  s += G('translate(0,' + f1(-6 + derrite * 14) + ') scale(1,' + sc + ')', circ(0, -26, 30, C.rosa, 6) + circ(-4, -64, 26, '#9BE0C0', 6));
  if (derrite > .05) {
    s += mk('M-22 -8 q-4 ' + f1(20 + derrite * 90) + ' -10 ' + f1(30 + derrite * 100) + ' q6 6 12 0 q-2 -40 4 -26 Z', C.rosa, 4);
    s += mk('M14 -8 q2 ' + f1(14 + derrite * 50) + ' 8 ' + f1(20 + derrite * 60) + ' q6 4 10 -2 q-6 -10 -4 -18 Z', C.rosa, 4);
  }
  return s;
}
function arbusto(x, y, w, col) {
  col = col || C.verde; var h = w * .55;
  var d = 'M' + (x - w / 2) + ' ' + y + ' q-10 ' + (-h * .7) + ' ' + (w * .2) + ' ' + (-h * .75) + ' q' + (w * .1) + ' ' + (-h * .5) + ' ' + (w * .32) + ' ' + (-h * .2) +
    ' q' + (w * .22) + ' ' + (-h * .35) + ' ' + (w * .34) + ' ' + (h * .15) + ' q' + (w * .2) + ' ' + (h * .1) + ' ' + (w * .14) + ' ' + (h * .8) + ' Z';
  return mk(d, col, 7);
}
function arbol(x, y, s) {
  return at(x, y, s || 1, 0, mk('M-18 0 L-12 -170 H12 L18 0 Z', C.maderaO, 7) + arbusto(0, -150, 260, C.verde) + arbusto(-40, -230, 180, C.verdeO));
}
function valla(x0, x1, y, h) {
  h = h || 90; var s = '';
  s += linea('M' + x0 + ' ' + (y - h * .75) + ' H' + x1, 8) + linea('M' + x0 + ' ' + (y - h * .3) + ' H' + x1, 8);
  for (var x = x0; x <= x1; x += 70) s += mk('M' + (x - 9) + ' ' + y + ' V' + (y - h) + ' l9 -12 l9 12 V' + y + ' Z', C.madera, 6);
  return s;
}
// piscina («fuente») vista en perspectiva: dibuja la parte de atrás, el agua; frontal() tapa lo que está bajo el agua
function piscina(cx, cy, rx, ry) {
  return elip(cx, cy, rx + 34, ry + 22, C.grisC, 8) + elip(cx, cy, rx, ry, C.agua, 7) +
    linea('M' + (cx - rx * .6) + ' ' + (cy - ry * .2) + ' q40 -12 80 0 q40 12 80 0', 5, C.aguaC) +
    linea('M' + (cx + rx * .1) + ' ' + (cy + ry * .3) + ' q40 -12 80 0 q40 12 80 0', 5, C.aguaC);
}
function piscinaFrente(cx, cy, rx, ry, yAgua) {
  // agua delante (tapa lo sumergido) + borde delantero de piedra
  var d = 'M' + (cx - rx) + ' ' + yAgua + ' H' + (cx + rx) + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx - rx) + ' ' + yAgua + ' Z';
  var s = '<path d="M' + (cx - rx) + ' ' + cy + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + cy + ' L' + (cx + rx) + ' ' + yAgua + ' L' + (cx - rx) + ' ' + yAgua + ' Z" fill="' + C.agua + '" opacity=".93"/>';
  s += linea('M' + (cx - rx) + ' ' + yAgua + ' Q' + cx + ' ' + (yAgua + 14) + ' ' + (cx + rx) + ' ' + yAgua, 5, C.aguaO);
  s += '<path d="M' + (cx - rx - 34) + ' ' + cy + ' A' + (rx + 34) + ' ' + (ry + 22) + ' 0 0 0 ' + (cx + rx + 34) + ' ' + cy + ' L' + (cx + rx) + ' ' + cy + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx - rx) + ' ' + cy + ' Z" fill="' + C.grisC + '"/>';
  s += linea('M' + (cx - rx - 34) + ' ' + cy + ' A' + (rx + 34) + ' ' + (ry + 22) + ' 0 0 0 ' + (cx + rx + 34) + ' ' + cy, 8);
  s += linea('M' + (cx - rx) + ' ' + cy + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + cy, 6);
  for (var i = 1; i < 8; i++) { var a = Math.PI * i / 8; s += linea('M' + f1(cx - Math.cos(a) * (rx + 2)) + ' ' + f1(cy + Math.sin(a) * (ry + 2)) + ' L' + f1(cx - Math.cos(a) * (rx + 32)) + ' ' + f1(cy + Math.sin(a) * (ry + 20)), 5); }
  return s;
}
function chorro(t, x, y, h) {
  if (h <= 2) return '';
  var s = mk('M' + (x - 8) + ' ' + y + ' Q' + (x - 4) + ' ' + (y - h * .6) + ' ' + x + ' ' + (y - h) + ' Q' + (x + 4) + ' ' + (y - h * .6) + ' ' + (x + 8) + ' ' + y + ' Z', C.aguaC, 5);
  for (var i = 0; i < 6; i++) {
    var k = (t * 1.6 + i / 6) % 1, ang = (i % 2 ? 1 : -1) * (20 + i * 9);
    var dx = Math.sin(ang * Math.PI / 180) * 60 * k, dy = -h - 30 * Math.sin(k * Math.PI) + 60 * k * k;
    s += circ(f1(x + dx), f1(y + dy), 6, C.aguaC, 3);
  }
  return s;
}
function burbujas(t, x, y, n, fuerza) {
  var s = ''; for (var i = 0; i < n; i++) { var k = (t * 1.3 + hash(i) ) % 1; s += circ(f1(x + (hash(i + 9) - .5) * 120 + Math.sin(t * 6 + i) * 8), f1(y - k * 40), 6 + hash(i + 3) * 10 * (fuerza || 1), C.aguaC, 4); }
  return s;
}
function salpicon(k, x, y, sz) {
  // k 0..1: corona de agua y gotas que salen y caen
  if (k <= 0 || k >= 1) return '';
  var s = '', e = eOut(k), sc = sz || 1;
  for (var i = 0; i < 12; i++) {
    var a = (-170 + i * (160 / 11)) * Math.PI / 180, v = 260 * sc * (0.7 + hash(i) * .6);
    var dx = Math.cos(a) * v * k, dy = Math.sin(a) * v * k + 420 * sc * k * k;
    s += circ(f1(x + dx), f1(y + dy), f1((14 - 10 * k) * sc + 4), C.aguaC, 4);
  }
  var hh = 150 * sc * Math.sin(k * Math.PI);
  s += mk('M' + (x - 120 * sc) + ' ' + y + ' L' + (x - 90 * sc) + ' ' + f1(y - hh) + ' L' + (x - 50 * sc) + ' ' + f1(y - hh * .4) + ' L' + x + ' ' + f1(y - hh * 1.1) + ' L' + (x + 50 * sc) + ' ' + f1(y - hh * .4) + ' L' + (x + 90 * sc) + ' ' + f1(y - hh) + ' L' + (x + 120 * sc) + ' ' + y + ' Z', C.aguaC, 6);
  return s;
}
function lineasMov(x, y, ang, n, largo) {
  var s = '', a = ang * Math.PI / 180;
  for (var i = 0; i < n; i++) { var o = (i - (n - 1) / 2) * 34; var px = x - Math.sin(a) * o, py = y + Math.cos(a) * o; s += linea('M' + f1(px) + ' ' + f1(py) + ' l' + f1(-Math.cos(a) * largo) + ' ' + f1(-Math.sin(a) * largo), 6); }
  return s;
}
function brillo(x, y, r, rot) { return at(x, y, r / 30, rot || 0, mk('M0 -30 Q4 -4 30 0 Q4 4 0 30 Q-4 4 -30 0 Q-4 -4 0 -30 Z', C.amarillo, 5)); }
function exclam(x, y, s) { return at(x, y, s || 1, 8, mk('M-10 -70 h20 l-4 50 h-12 Z', C.rojo, 6) + circ(0, -2, 9, C.rojo, 5)); }
function interrog(x, y, s) { return at(x, y, s || 1, 8, '<text x="0" y="0" font-family="Patrick" font-size="130" fill="' + C.azul + '" stroke="' + INK + '" stroke-width="5" paint-order="stroke" text-anchor="middle">?</text>'); }
function persona(i, x, y, movil, flash) {
  var pieles = ['#FFD9B8', '#E8B48A', '#C68B5E', '#8D5A3B', '#F5C9A0'];
  var ropa = [C.verde, C.morado, C.naranja, C.rosa, C.azul, C.rojo];
  var pelo = ['#3A2418', '#E9C46A', '#1F2433', '#B5562E', '#6B4B3A'];
  var s = mk('M-48 0 Q-50 -90 0 -96 Q50 -90 48 0 Z', ropa[i % ropa.length], 7);
  s += G('translate(0,-140)', circ(0, 0, 46, pieles[i % 5], 7) + mk('M-46 -6 Q-40 -56 0 -54 Q40 -56 46 -6 Q20 -26 -46 -6 Z', pelo[(i * 3) % 5], 6) +
    punto(-15, 6, 5) + punto(15, 6, 5) + elip(0, 26, 6, 8, INK, 0));
  if (movil) {
    s += linea('M30 -70 L58 -170', 8) + at(64, -200, 1, 6, rrect(-22, -38, 44, 72, 8, INK, 5) + '<rect x="-14" y="-30" width="28" height="52" fill="' + C.aguaC + '"/>');
    if (flash) s += at(64, -240, 1, 0, brillo(0, 0, 34, 15));
  }
  return s;
}
function cochePolicia(t, x, y, v, s, ventana) {
  // v: velocidad (para girar ruedas); ventana: svg dentro de la ventana trasera
  var rot = -t * v * 3;
  var r = '';
  r += mk('M-250 -40 Q-250 -100 -200 -104 L-120 -108 L-70 -190 L120 -190 L180 -108 L240 -100 Q270 -96 270 -40 L270 -10 L-250 -10 Z', C.blanco, 8);
  r += '<path d="M-245 -70 H268 V-48 H-245 Z" fill="' + C.azul + '"/>';
  r += '<text x="10" y="-52" font-family="Patrick" font-size="34" fill="' + C.blanco + '" text-anchor="middle">POLICÍA</text>';
  r += mk('M-56 -178 L-12 -178 L-12 -114 L-104 -114 Z', C.aguaC, 6) + mk('M8 -178 L110 -178 L160 -114 L8 -114 Z', C.aguaC, 6);
  if (ventana) r += G('translate(-50,-118)', ventana);
  var on = Math.floor(t * 6) % 2;
  r += rrect(-30, -214, 30, 24, 6, on ? C.azul : '#9DB8E8', 5) + rrect(4, -214, 30, 24, 6, on ? '#F2A6A0' : C.rojo, 5);
  if (Math.floor(t * 6) % 2) r += '<circle cx="-15" cy="-202" r="40" fill="' + C.azul + '" opacity=".25"/>'; else r += '<circle cx="19" cy="-202" r="40" fill="' + C.rojo + '" opacity=".25"/>';
  var rueda = function (wx) { return at(wx, -10, 1, rot, circ(0, 0, 46, INK, 6) + circ(0, 0, 20, C.grisC, 5) + linea('M-18 0 H18', 5)); };
  r += rueda(-150) + rueda(170);
  return at(x, y, s || 1, 0, r);
}

// ---------- textos de pantalla ----------
// brochazo de rotulador detrás de un texto
function brocha(x, y, w, h, col, rot) {
  var d = 'M' + (x - w / 2) + ' ' + (y - h / 2 + 6) + ' Q' + x + ' ' + (y - h / 2 - 10) + ' ' + (x + w / 2) + ' ' + (y - h / 2 + 4) + ' L' + (x + w / 2 + 6) + ' ' + (y + h / 2 - 2) + ' Q' + x + ' ' + (y + h / 2 + 12) + ' ' + (x - w / 2 - 4) + ' ' + (y + h / 2 - 4) + ' Z';
  return '<path d="' + d + '" fill="' + col + '" opacity=".9" transform="rotate(' + (rot || 0) + ' ' + x + ' ' + y + ')"/>';
}
function titular(lineas, x, y, size, cols, fondo) {
  var s = '', lh = size * 0.98;
  var w = 0; lineas.forEach(function (l) { w = Math.max(w, l.length * size * 0.42); });
  if (fondo) s += brocha(x, y + (lineas.length - 1) * lh / 2 - size * .3, w + 70, lh * lineas.length + 40, fondo, -1.2);
  lineas.forEach(function (l, i) { s += txt(l, x, y + i * lh, size, cols[i % cols.length], 'stroke="' + C.crema + '" stroke-width="10" paint-order="stroke" stroke-linejoin="round"'); });
  return s;
}
// tarjeta tipo «MEDIA HORA ANTES»
function tarjeta(t, t0, texto, col) {
  var k = eBack(prog(t, t0, t0 + .35));
  return at(475, 900, 0.6 + 0.4 * k, -3,
    brocha(0, -30, texto.length * 52 + 80, 150, col || C.amarillo, 0) +
    txt(texto, 0, 12, 118, INK));
}

// ---------- subtítulos (2–4 palabras, palabra clave resaltada) ----------
function subtitulos(t) {
  var best = null;
  for (var id in T.lineas) {
    var Lx = T.lineas[id];
    for (var i = 0; i < Lx.subs.length; i++) {
      var sb = Lx.subs[i], fin = (i === Lx.subs.length - 1) ? sb.fin + 0.25 : sb.fin;
      if (t >= sb.ini && t < fin) best = sb;
    }
  }
  if (!best) return '';
  var k = eBack(prog(t, best.ini, best.ini + 0.12));
  var parts = best.txt.split(/(\*[^*]+\*)/).filter(Boolean);
  var spans = parts.map(function (p) {
    return p[0] === '*' ? '<tspan fill="' + C.rojo + '">' + p.slice(1, -1).toUpperCase() + '</tspan>' : '<tspan>' + p + '</tspan>';
  }).join('');
  var len = best.txt.replace(/\*/g, '').length, size = len > 19 ? 84 : 96;
  return G('translate(475,1440) scale(' + (0.85 + 0.15 * k).toFixed(3) + ')',
    '<text x="0" y="0" font-family="Patrick" font-size="' + size + '" fill="' + INK + '" text-anchor="middle" stroke="' + C.crema + '" stroke-width="16" paint-order="stroke" stroke-linejoin="round">' + spans + '</text>');
}
