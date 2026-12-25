// Comprueba que se llega a todas partes y vuelca la geometría para dibujarla encima del arte.
import fs from 'node:fs'; import { ISLAS, JUNTO, PUENTE, pisable, camino, centro, CEL } from '../src/islas.js'; import { BANCALES } from '../src/reglas.js';
let mal = 0; const casa = ISLAS.casa.sitio, ini = [1300, 1760]; const topes = casa.solar.slice(0, 2).map(([x, y]) => ({ x, y: y - 90, rx: 190, ry: 80 }));
for (const k of [null, 'roque', 'niebla', 'mediodia']) {
  const M = pisable({ isla: k, vado: true, topes }), [ox, oy] = k ? JUNTO[k] : [0, 0], q = [];
  if (!k) { for (const b in BANCALES) for (let x = 0; x < BANCALES[b][0]; x++) for (let y = 0; y < BANCALES[b][1]; y++) q.push([b + x + y, ...centro(b + x + y)]); for (const s of ['puerta', 'barbilla', 'cajon', 'puesto', 'mar', 'muelle']) q.push([s, ...casa[s]]); casa.solar.forEach((s, i) => q.push(['solar' + i, s[0], s[1] + 60])); ISLAS.casa.paseo.forEach((s, i) => q.push(['paseo' + i, ...s])); }
  else { const I = ISLAS[k]; for (const s in I.sitio) q.push([s, I.sitio[s][0] + ox, I.sitio[s][1] + oy]); for (const c of I.coge) q.push([c[0], c[1] + ox, c[2] + oy]); for (const c of I.campanas || []) q.push(['campana', c[0] + ox, c[1] + oy]); for (const c of I.cabras || []) q.push(['cabra', c[0] + ox, c[1] + oy]); if (I.corral) q.push(['corral', I.corral.dentro[1][0] + ox, I.corral.dentro[1][1] + oy]); I.paseo.forEach((s, i) => q.push(['paseo' + i, s[0] + ox, s[1] + oy])); }
  const t = Date.now(); for (const [n, x, y] of q) { const c = camino(M, ...ini, x, y), f = c && (c.at(-1) || ini), d = f ? Math.hypot(f[0] - x, f[1] - y) : 1e9; if (!c || !c.llega || d > 95) { mal++; console.log(k || 'casa', n, Math.round(x - ox), Math.round(y - oy), c ? (c.llega ? 'queda a ' : 'NO LLEGA, a ') + Math.round(d) : 'sin camino'); } }
  console.log(k || 'casa', q.length, 'destinos', Date.now() - t, 'ms'); fs.writeFileSync(process.argv[2] + '/pisa-' + (k || 'casa') + '.json', JSON.stringify({ W: M.W, H: M.H, H0: M.H0, CEL, ox, oy, g: Buffer.from(M.g).toString('base64'), tapa: ISLAS[k || 'casa'].tapa, campo: k ? null : ISLAS.casa.campo, PUENTE }));
}
console.log(mal ? mal + ' FALLOS' : 'TODO ALCANZABLE');
