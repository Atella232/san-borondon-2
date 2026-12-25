// Junta src/ en un solo index.html. Uso: node build.mjs <versión> [carpeta]
import fs from 'node:fs'; import path from 'node:path';
const v = process.argv[2] || 'dev', R = path.dirname(new URL(import.meta.url).pathname), O = process.argv[3] || R, lee = (f) => fs.readFileSync(path.join(R, f), 'utf8');
const ORDEN = ['contenido', 'reglas', 'islas', 'datos', 'arte', 'sonido', 'mundo', 'interfaz', 'feria', 'principal'], vistos = {};
const datos = `const VERSION = ${JSON.stringify(v)};\nconst ATLAS = ${JSON.stringify(Object.fromEntries(['gente', 'campo', 'vida', 'jasconia'].map((n) => [n, JSON.parse(lee('img/' + n + '.json'))])))};\nconst ICONOS = ${lee('img/iconos.json')};\n`;
const js = ORDEN.map((n) => {
  let s = n === 'datos' ? datos : lee(`src/${n}.js`); s = s.replace(/^import [^;]*;(\s*import [^;]*;)*/gm, '').replace(/^export /gm, '').replace(/; export (const|let|function)/g, '; $1');
  for (const m of s.matchAll(/^(?:async )?(?:const|let|function)\s+([\w$]+)/gm)) { if (vistos[m[1]]) throw new Error(`Nombre repetido: ${m[1]} en ${vistos[m[1]]} y ${n}`); vistos[m[1]] = n; } return `// ---- ${n}\n${s}`;
}).join('\n');
if (/^\s*(import|export) /m.test(js)) throw new Error('queda un import/export');
fs.mkdirSync(O, { recursive: true }); fs.writeFileSync(path.join(O, 'index.html'), lee('src/plantilla.html').replace('/*CSS*/', () => lee('src/estilo.css')).replace('/*JS*/', () => js.replaceAll('</script', '<\\/script')).replaceAll('__VERSION__', v));
const imgs = fs.readdirSync(path.join(R, 'img')).filter((f) => f.endsWith('.webp')).map((f) => 'img/' + f); fs.writeFileSync(path.join(O, 'sw.js'), lee('src/sw.js').replaceAll('__VERSION__', v).replace('/*IMG*/', JSON.stringify(imgs).slice(1, -1)));
fs.writeFileSync(path.join(O, 'manifest.webmanifest'), lee('src/manifest.webmanifest'));
if (O !== R) { fs.mkdirSync(path.join(O, 'img'), { recursive: true }); for (const f of imgs) fs.copyFileSync(path.join(R, f), path.join(O, f)); for (const s of [180, 192, 512]) fs.copyFileSync(path.join(R, `icon-${s}.png`), path.join(O, `icon-${s}.png`)); }
console.log('ok', v, Math.round(js.length / 1024) + ' KB de código,', imgs.length, 'imágenes');
