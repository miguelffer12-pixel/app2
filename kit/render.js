// Renderizador: pinta cada fotograma en Chrome (Playwright) y lo manda por tubería a ffmpeg.
// Uso:
//   node kit/render.js videos/01-fuente-zoo                 -> build/video.mp4 (sin audio), un MP4 por escena y luego se unen
//   node kit/render.js videos/01-fuente-zoo --hoja 1.5      -> build/hoja.jpg (hoja de contactos, un fotograma cada 1,5 s)
//   node kit/render.js videos/01-fuente-zoo --fotos 0,12.5  -> build/foto-<t>.png
//   node kit/render.js videos/01-fuente-zoo --portada 62    -> build/portada.jpg (fotograma t con el título de portada)
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');

const KIT = __dirname;
const vdir = path.resolve(process.argv[2]);
const args = process.argv.slice(3);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const B = path.join(vdir, 'build');
const T = JSON.parse(fs.readFileSync(path.join(B, 'tiempos.json')));
const guion = require(path.join(vdir, 'guion.js'));
const FPS = 30, W = 1080, H = 1920;

const b64 = (f) => fs.readFileSync(f).toString('base64');
const fuentes = ['patrick-hand-latin-400-normal', 'fredoka-latin-700-normal'].map((f, i) =>
  `@font-face{font-family:${i ? 'Fredoka' : 'Patrick'};src:url(data:font/woff2;base64,${b64(path.join(KIT, 'fonts', f + '.woff2'))})}`).join('');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${fuentes}
html,body{margin:0;padding:0;width:${W}px;height:${H}px;overflow:hidden;background:#FBF7EC url(data:image/jpeg;base64,${b64(path.join(KIT, 'assets', 'papel.jpg'))}) 0 0/${W}px ${H}px no-repeat}
svg{display:block;position:absolute;left:0;top:0}</style></head><body><div id="c"></div></body></html>`;

const codigo = [
  ...['cuaderno.js', ...fs.readdirSync(path.join(KIT, 'lib')).filter(f => f !== 'cuaderno.js' && f.endsWith('.js')).sort()].map(f => fs.readFileSync(path.join(KIT, 'lib', f), 'utf8')),
  'var T = ' + JSON.stringify(T) + ';',
  'var GUION = ' + JSON.stringify(guion) + ';',
  fs.readFileSync(path.join(vdir, 'escenas.js'), 'utf8'),
  `function TM(x){ return typeof x === 'number' ? x : M(x); }
   function escenaEn(t){ for (var i=0;i<ESCENAS.length;i++){ var e=ESCENAS[i]; if (t>=TM(e.desde) && t<TM(e.hasta)) return e; } return ESCENAS[ESCENAS.length-1]; }
   function frame(t, extra){
     var e = escenaEn(t), r = e.dibuja(t); if (typeof r === 'string') r = {tinta:r};
     return '<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">' + defsBase(t) +
       (r.fondo||'') + '<g filter="url(#wob)">' + (r.tinta||'') + '</g>' + (r.texto||'') + (e.sinSubs ? '' : subtitulos(t)) + (extra||'') + '</svg>';
   }
   window.pinta = function(t, extra){ document.getElementById('c').innerHTML = frame(t, extra); };`,
].join('\n');

async function nuevaPagina(browser) {
  const p = await browser.newPage({ viewport: { width: W, height: H } });
  await p.setContent(html);
  await p.addScriptTag({ content: codigo });
  await p.evaluate(() => document.fonts.ready);
  return p;
}
async function foto(p, t, extra, tipo) {
  await p.evaluate(([t, e]) => window.pinta(t, e), [t, extra || '']);
  return p.screenshot({ type: tipo || 'jpeg', quality: tipo === 'png' ? undefined : 92 });
}

(async () => {
  const browser = await chromium.launch();
  fs.mkdirSync(B, { recursive: true });

  if (opt('--fotos')) {
    const p = await nuevaPagina(browser);
    for (const t of opt('--fotos').split(',').map(Number)) {
      fs.writeFileSync(path.join(B, `foto-${t}.png`), await foto(p, t, '', 'png'));
    }
    await browser.close(); return;
  }

  if (opt('--portada')) {
    const p = await nuevaPagina(browser);
    const t = Number(opt('--portada'));
    const extra = await p.evaluate(() => (typeof PORTADA === 'function') ? PORTADA() : '');
    await p.evaluate(([t, e]) => { window.pinta(t, e); }, [t, extra]);
    // portada sin subtítulos: se pinta con un tiempo y se superpone el título de portada
    fs.writeFileSync(path.join(B, 'portada.jpg'), await p.screenshot({ type: 'jpeg', quality: 92 }));
    await browser.close(); return;
  }

  if (opt('--hoja')) {
    const paso = Number(opt('--hoja')), dir = path.join(B, 'hoja'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const p = await nuevaPagina(browser);
    let n = 0;
    for (let t = 0.05; t < T.duracion; t += paso) {
      const marca = `<rect x="0" y="0" width="190" height="70" fill="#000" opacity=".6"/><text x="16" y="52" font-family="Patrick" font-size="52" fill="#fff">${t.toFixed(1)}s</text>`;
      fs.writeFileSync(path.join(dir, `f${String(n++).padStart(3, '0')}.jpg`), await foto(p, t, marca));
    }
    await browser.close();
    const cols = 8, filas = Math.ceil(n / cols);
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '1', '-i', path.join(dir, 'f%03d.jpg'),
      '-vf', `scale=270:480,tile=${cols}x${filas}:padding=6:color=white`, '-frames:v', '1', '-q:v', '3', path.join(B, 'hoja.jpg')]);
    console.log('Hoja de contactos:', path.join(B, 'hoja.jpg'), n, 'fotogramas');
    return;
  }

  // ---- render completo: un MP4 por escena ----
  const escenas = await (await nuevaPagina(browser)).evaluate(() => ESCENAS.map(e => [TM(e.desde), TM(e.hasta)]));
  const dirE = path.join(B, 'escenas'); if (!opt('--solo')) fs.rmSync(dirE, { recursive: true, force: true }); fs.mkdirSync(dirE, { recursive: true });
  const solo = opt('--solo') ? opt('--solo').split(',').map(Number) : null;   // --solo 0,3 : vuelve a pintar solo esas escenas
  const tareas = escenas.map(([a, b], i) => ({ i, f0: Math.round(a * FPS), f1: Math.round(b * FPS) })).filter(tk => !solo || solo.includes(tk.i));
  const NW = Math.min(4, tareas.length);
  const t0 = Date.now();
  async function worker() {
    const p = await nuevaPagina(browser);
    while (tareas.length) {
      const tk = tareas.shift();
      const out = path.join(dirE, `e${String(tk.i).padStart(2, '0')}.mp4`);
      const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = tk.f0; f < tk.f1; f++) {
        const buf = await foto(p, f / FPS);
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      }
      ff.stdin.end();
      await new Promise(r => ff.on('close', r));
      console.log(`escena ${tk.i} lista (${tk.f1 - tk.f0} fotogramas)`);
    }
  }
  await Promise.all(Array.from({ length: NW }, worker));
  await browser.close();
  const lista = path.join(dirE, 'lista.txt');
  fs.writeFileSync(lista, escenas.map((_, i) => `file 'e${String(i).padStart(2, '0')}.mp4'`).join('\n'));
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', path.join(B, 'video.mp4')]);
  console.log('Vídeo sin audio:', path.join(B, 'video.mp4'), `(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
})();
