// Tres estilos de muestra. Misma escena en los tres para poder comparar.
// Escena: alguien abre una caja vieja y saca una carta. Gancho arriba, subtítulo abajo.
const W = 1080, H = 1920;

const fs = require('fs'), pth = require('path');
const u = (base, f) => 'data:font/woff2;base64,' + fs.readFileSync(pth.join(base, f)).toString('base64');
const fontsCss = (base) => `
@font-face{font-family:Fredoka;font-weight:600;src:url(${u(base,'fredoka-latin-600-normal.woff2')})}
@font-face{font-family:Fredoka;font-weight:700;src:url(${u(base,'fredoka-latin-700-normal.woff2')})}
@font-face{font-family:Patrick;src:url(${u(base,'patrick-hand-latin-400-normal.woff2')})}
@font-face{font-family:Anton;src:url(${u(base,'anton-latin-400-normal.woff2')})}
@font-face{font-family:Bebas;src:url(${u(base,'bebas-neue-latin-400-normal.woff2')})}
html,body{margin:0;padding:0;background:#000}svg{display:block}`;

// ---------- A: PLANO VECTORIAL ----------
function estiloA() {
  const P = { bg1: '#2B2D6E', bg2: '#4B3F9E', piel: '#F2B48C', pelo: '#3A2418', camisa: '#FF6B4A', pant: '#22244F',
    caja: '#D99A52', cajaO: '#B07636', luz: '#FFE38A', carta: '#FFF7E6', txt: '#FFFFFF', key: '#FFD23F' };
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.bg1}"/><stop offset="1" stop-color="${P.bg2}"/></linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${P.luz}" stop-opacity=".9"/><stop offset="1" stop-color="${P.luz}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <!-- desván: ventana redonda y vigas -->
  <circle cx="190" cy="760" r="110" fill="#6E63C8"/><circle cx="190" cy="760" r="90" fill="#9C93E8"/>
  <path d="M190 670v180M100 760h180" stroke="#6E63C8" stroke-width="14"/>
  <polygon points="0,560 540,380 1080,560 1080,600 540,420 0,600" fill="#1E1F52"/>
  <rect x="0" y="1290" width="${W}" height="630" fill="#1E1F52"/>
  <ellipse cx="560" cy="1300" rx="420" ry="40" fill="#17184A"/>
  <!-- luz que sale de la caja -->
  <circle cx="640" cy="1080" r="330" fill="url(#glow)"/>
  <g opacity=".55" fill="${P.luz}">
    <polygon points="640,1110 470,700 560,690"/><polygon points="640,1110 700,660 790,690"/><polygon points="640,1110 880,800 930,870"/>
  </g>
  <!-- caja -->
  <polygon points="520,1110 760,1110 790,1060 490,1060" fill="${P.cajaO}"/>
  <rect x="500" y="1110" width="280" height="190" rx="10" fill="${P.caja}"/>
  <polygon points="500,1110 430,1030 520,1020 560,1110" fill="#E8AE68"/>
  <polygon points="780,1110 860,1035 770,1020 730,1110" fill="#E8AE68"/>
  <rect x="580" y="1180" width="120" height="16" rx="8" fill="${P.cajaO}"/>
  <!-- personaje de rodillas -->
  <g>
    <ellipse cx="350" cy="1300" rx="120" ry="18" fill="#141542"/>
    <path d="M260 1290 q0 -90 70 -100 l90 0 q40 10 40 60 l0 40 z" fill="${P.pant}"/>
    <rect x="270" y="960" width="170" height="250" rx="70" fill="${P.camisa}"/>
    <circle cx="360" cy="880" r="105" fill="${P.piel}"/>
    <path d="M255 870 q5 -120 115 -115 q100 5 100 95 q-40 -45 -110 -40 q-60 5 -105 60z" fill="${P.pelo}"/>
    <ellipse cx="400" cy="890" rx="11" ry="15" fill="#1B1B2F"/><ellipse cx="350" cy="890" rx="11" ry="15" fill="#1B1B2F"/>
    <ellipse cx="380" cy="935" rx="16" ry="12" fill="#7A3B2E"/>
    <path d="M330 850 q20 -12 40 0" stroke="${P.pelo}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M390 850 q20 -12 40 0" stroke="${P.pelo}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <!-- brazos hacia la carta -->
    <path d="M410 1010 q90 10 150 -20" stroke="${P.camisa}" stroke-width="54" fill="none" stroke-linecap="round"/>
    <circle cx="570" cy="985" r="30" fill="${P.piel}"/>
    <!-- carta -->
    <g transform="rotate(-12 610 960)">
      <rect x="560" y="900" width="150" height="105" rx="8" fill="${P.carta}"/>
      <path d="M560 905 l75 55 l75 -55" stroke="#E2C9A0" stroke-width="6" fill="none"/>
      <circle cx="635" cy="962" r="16" fill="#D7263D"/>
    </g>
  </g>
  <!-- GANCHO -->
  <g font-family="Fredoka" font-weight="700" text-anchor="middle">
    <rect x="70" y="190" width="820" height="230" rx="40" fill="#000" opacity=".25"/>
    <text x="480" y="285" font-size="86" fill="${P.txt}">ABRIÓ LA CAJA</text>
    <text x="480" y="385" font-size="86" fill="${P.key}">40 AÑOS DESPUÉS</text>
  </g>
  <!-- SUBTÍTULO -->
  <g font-family="Fredoka" font-weight="700" text-anchor="middle" font-size="80" stroke="#14143C" stroke-width="16" paint-order="stroke" stroke-linejoin="round">
    <text x="480" y="1460"><tspan fill="#fff">dentro había </tspan><tspan fill="${P.key}">UNA CARTA</tspan></text>
  </g>
</svg>`;
}

// ---------- B: CUADERNO / ROTULADOR ----------
function estiloB() {
  const ink = '#1F2433', red = '#E0453A', yel = '#FFD84D', blue = '#3D7BD9';
  let lines = '';
  for (let y = 160; y < H; y += 64) lines += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#A9C6E8" stroke-width="2.5"/>`;
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="wob" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter>
    <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 .07 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="#FBF7EC"/>
  ${lines}
  <line x1="120" y1="0" x2="120" y2="${H}" stroke="#F09A9A" stroke-width="3"/>
  <rect width="${W}" height="${H}" fill="#fff" filter="url(#paper)"/>
  <g filter="url(#wob)" stroke="${ink}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <!-- rayos de rotulador amarillo -->
    <g stroke="${yel}" stroke-width="22" opacity=".9">
      <path d="M650 1060 L560 780"/><path d="M680 1050 L720 760"/><path d="M710 1070 L870 860"/>
    </g>
    <!-- caja -->
    <path d="M500 1110 L790 1110 L790 1300 L500 1300 Z" fill="#E9C28F"/>
    <path d="M500 1110 L430 1030 L540 1020 L580 1110"/><path d="M790 1110 L870 1035 L760 1020 L720 1110"/>
    <path d="M590 1190 L700 1190"/>
    <!-- personaje palito mejorado: cabeza grande -->
    <circle cx="350" cy="870" r="95" fill="#FBF7EC"/>
    <path d="M285 820 q60 -70 140 -10" stroke-width="12"/>
    <circle cx="335" cy="880" r="7" fill="${ink}"/><circle cx="385" cy="880" r="7" fill="${ink}"/>
    <ellipse cx="362" cy="925" rx="14" ry="11" fill="${ink}"/>
    <path d="M350 965 L345 1180"/>
    <path d="M345 1180 L270 1300"/><path d="M345 1180 L430 1250 L430 1300"/>
    <path d="M348 1020 L470 1010 L560 985"/><path d="M348 1040 L300 1140"/>
    <!-- carta -->
    <g transform="rotate(-12 615 955)"><path d="M555 905 L705 905 L705 1005 L555 1005 Z" fill="#fff"/><path d="M555 910 L630 960 L705 910"/></g>
    <circle cx="630" cy="958" r="15" fill="${red}" stroke="none"/>
    <!-- suelo -->
    <path d="M140 1305 Q500 1290 920 1310" stroke-width="7"/>
    <!-- marcas de sorpresa -->
    <path d="M300 760 L280 720"/><path d="M350 745 L350 700"/><path d="M400 760 L420 720"/>
  </g>
  <!-- GANCHO a rotulador -->
  <g font-family="Patrick" text-anchor="middle">
    <path d="M90 210 Q480 180 880 215 L885 410 Q480 430 85 405 Z" fill="${yel}" opacity=".85" filter="url(#wob)"/>
    <text x="485" y="295" font-size="104" fill="${ink}">ABRIÓ LA CAJA</text>
    <text x="485" y="390" font-size="104" fill="${red}">40 AÑOS DESPUÉS</text>
  </g>
  <g font-family="Patrick" text-anchor="middle" font-size="104" stroke="#FBF7EC" stroke-width="18" paint-order="stroke" stroke-linejoin="round">
    <text x="480" y="1460"><tspan fill="${ink}">dentro había </tspan><tspan fill="${blue}">UNA CARTA</tspan></text>
  </g>
</svg>`;
}

// ---------- C: RETRO RISOGRAFÍA ----------
function estiloC() {
  const crema = '#F3E6CC', rojo = '#E2462B', azul = '#1E2A5A', ocre = '#F0A830';
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="8" cy="8" r="4.2" fill="${azul}"/></pattern>
    <pattern id="dotsR" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(15)"><circle cx="7" cy="7" r="3.6" fill="${rojo}"/></pattern>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="5"/><feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.1  0 0 0 0 0.2  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <radialGradient id="fade" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
    <mask id="m"><circle cx="640" cy="1060" r="420" fill="url(#fade)"/></mask>
  </defs>
  <rect width="${W}" height="${H}" fill="${crema}"/>
  <!-- sol / foco de trama -->
  <rect width="${W}" height="${H}" fill="url(#dotsR)" mask="url(#m)" opacity=".8"/>
  <!-- rayos -->
  <g fill="${ocre}" opacity=".9">
    <polygon points="640,1110 480,640 600,630"/><polygon points="640,1110 720,620 830,660"/><polygon points="640,1110 900,780 960,860"/>
  </g>
  <!-- suelo -->
  <rect x="0" y="1300" width="${W}" height="620" fill="${azul}"/>
  <rect x="0" y="1300" width="${W}" height="80" fill="url(#dots)"/>
  <!-- caja -->
  <rect x="500" y="1110" width="280" height="190" fill="${rojo}"/>
  <rect x="500" y="1110" width="280" height="190" fill="url(#dots)" opacity=".35"/>
  <polygon points="500,1110 430,1030 540,1020 580,1110" fill="${azul}"/>
  <polygon points="780,1110 860,1035 760,1020 720,1110" fill="${azul}"/>
  <!-- silueta de personaje -->
  <g fill="${azul}">
    <circle cx="355" cy="875" r="100"/>
    <rect x="270" y="960" width="170" height="250" rx="60"/>
    <path d="M260 1300 q0 -100 70 -110 l90 0 q40 10 40 60 l0 50 z"/>
    <path d="M410 1000 q90 10 150 -20" stroke="${azul}" stroke-width="54" fill="none" stroke-linecap="round"/>
  </g>
  <circle cx="355" cy="875" r="100" fill="url(#dotsR)" opacity=".3"/>
  <!-- ojo y mejilla en crema (detalle mínimo) -->
  <circle cx="400" cy="870" r="13" fill="${crema}"/>
  <!-- carta -->
  <g transform="rotate(-12 615 955)"><rect x="560" y="900" width="150" height="105" fill="${crema}" stroke="${azul}" stroke-width="8"/><path d="M560 905 l75 55 l75 -55" stroke="${azul}" stroke-width="8" fill="none"/></g>
  <circle cx="632" cy="958" r="16" fill="${rojo}"/>
  <!-- marco de póster -->
  <rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="${azul}" stroke-width="10"/>
  <!-- GANCHO -->
  <g font-family="Anton" text-anchor="middle">
    <rect x="80" y="180" width="800" height="270" fill="${azul}"/>
    <text x="480" y="300" font-size="110" fill="${crema}" letter-spacing="2">ABRIÓ LA CAJA</text>
    <text x="480" y="420" font-size="110" fill="${ocre}" letter-spacing="2">40 AÑOS DESPUÉS</text>
  </g>
  <g font-family="Anton" text-anchor="middle" font-size="96" stroke="${azul}" stroke-width="16" paint-order="stroke" stroke-linejoin="round" letter-spacing="1">
    <text x="480" y="1470"><tspan fill="${crema}">DENTRO HABÍA </tspan><tspan fill="${ocre}">UNA CARTA</tspan></text>
  </g>
  <rect width="${W}" height="${H}" fill="#fff" filter="url(#grain)"/>
</svg>`;
}

module.exports = { W, H, fontsCss, estilos: { A: estiloA, B: estiloB, C: estiloC } };
