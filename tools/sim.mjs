// Jugador automático: comprueba que una semana es posible y que el dinero tiene sentido.
import * as R from '../src/reglas.js'; import { LUGARES, CULTIVOS, FAM, GENTE } from '../src/contenido.js';
const N = +(process.argv[2] || 200), plan = process.argv[3] || 'mezcla', out = [];
function plantar(fam, n) { const prefs = Object.keys(CULTIVOS).filter((c) => CULTIVOS[c].fam === fam && R.semillas().includes(c)); let c = 's_' + prefs[0]; while (R.cuanto(c) < n && R.comprar(prefs[0], 1)); let h = 0; const S = R.S; S.sel = c; for (const b in R.BANCALES) for (let x = 0; x < R.BANCALES[b][0]; x++) for (let y = 0; y < R.BANCALES[b][1]; y++) { const id = b + x + y; if (h >= n || !R.cuanto(c)) return h; let f = R.faena(id); if ((f === 'limpiar' || f === 'picar') && S.en > 45) { R.hacer(id, f); f = R.faena(id); } S.sel = c; if (f === 'sembrar' && !S.tierra[id]?.c && R.hacer(id, 'sembrar')) h++; } return h; }
for (let i = 0; i < N; i++) {
  const S = R.nueva(i * 7919 + 13), reg = { ferias: 0, oroFeria: [], visitas: new Set(), gente: 0 }; R.dar('s_papa', 8);
  const orden = ['roque'].concat(plan === 'norte' ? ['niebla'] : plan === 'sur' ? ['mediodia'] : i % 2 ? ['niebla', 'mediodia'] : ['mediodia', 'niebla']);
  for (let d = 0; d < 14; d++) {
    const s = R.S; if (s.en_) { reg.visitas.add(s.en_); s.pisados[s.en_] = 1; R.dar('madera', 7); R.dar(s.en_ === 'roque' ? 'sal' : s.en_ === 'niebla' ? 'hierba' : 'platano', 3); const g = LUGARES[s.en_].gente; if (g === 'ubay') R.dar('cencerro', 3); if (g === 'pino') s.cabras.corral = 3; R.ayudar(g); if (R.con(g).ay && R.embarcar(g)) reg.gente++; }
    if (R.hayFeria()) { const antes = s.oro, mesa = Object.keys(s.inv).filter(R.vendible); for (let c = 0; c < 20; c++) { const q = R.cliente(mesa); if (!q) break; q.t = q.T * (.35 + Math.random() * .4); R.cerrar(q); } R.acabaFeria(); reg.ferias++; reg.oroFeria.push(s.oro - antes); }
    const falta = R.diasFeria(); s.meta = falta <= 2 && falta > 0 && s.pisados.roque ? 'feria' : s.meta && !(s.meta in s.pisados) ? s.meta : orden.find((k) => !s.pisados[k] && s.vistos[k]) || (s.pisados.roque ? 'feria' : null);
    // cosecha lo maduro que estorba o si toca vender pronto
    const need = s.meta ? (() => { const m = s.meta === 'feria' ? R.feria() : LUGARES[s.meta]; return [m.x - s.mar.x, m.y - s.mar.y]; })() : [1, 0];
    for (const id in s.tierra) { const t = s.tierra[id]; if (t.c && R.madura(t.c)) R.hacer(id, 'cosechar'); else if (t.c) { const dir = FAM[CULTIVOS[t.c.id].fam].dir; if (dir[0] * need[0] + dir[1] * need[1] < -3) R.hacer(id, 'arrancar'); } }
    if (d === 0) { s.sel = 's_papa'; let n = 0; for (let x = 0; x < 6 && n < 8; x++) for (let y = 0; y < 5 && n < 8; y++) if (R.faena('a' + x + y) === 'sembrar' && R.hacer('a' + x + y, 'sembrar')) n++; }
    else { const t = Math.hypot(...need) || 1, k = 14; const fx = Math.round(Math.abs(need[0]) / t * k), fy = Math.round(Math.abs(need[1]) / t * k); if (s.oro < 60) for (const q of Object.keys(s.inv)) if (R.vendible(q) && s.oro < 90) R.vender(q, 4); const ti = R.tirones(); const fX = need[0] > 0 ? 'fuego' : 'lluvia', fY = need[1] > 0 ? 'sol' : 'bruma'; plantar(fX, Math.max(0, Math.round(fx - ti[fX]))); plantar(fY, Math.max(0, Math.round(fy - ti[fY]))); }
    for (const id in s.tierra) if (R.faena(id) === 'regar') R.hacer(id, 'regar'); R.rascar(); const co = R.consejo(); if (s.meta && co && !co.ok && s.silbos && d > 3) R.silbar(...need);
    if (R.cuanto('papa') && S.bordo.includes('naira')) R.salar('papa', 8); for (const b of s.deriva) R.dar(...b.da);
    if (process.argv.includes('-v') && i === 0) console.log(`d${s.dia} (${s.mar.x.toFixed(1)},${s.mar.y.toFixed(1)}) ${s.en_ || '-'} oro ${s.oro} en ${Math.round(s.en)} meta ${s.meta} rumbo ${R.nombreRumbo(R.rumbo().x, R.rumbo().y)} ${R.rumbo().leguas.toFixed(1)} plantas ${Object.values(s.tierra).filter((t) => t.c).length} ${co ? co.t : ''}`);
    const f = R.feriaDe(Math.ceil((s.dia + 1) / 7)), cerca = Math.hypot(s.mar.x - f.x, s.mar.y - f.y) <= f.r; const ya = s.meta === 'feria' && cerca && s.dia % 7 !== 0; R.dormir({ zarpar: !ya });
  }
  reg.oro = R.S.oro; out.push(reg);
}
const med = (l) => l.sort((a, b) => a - b)[l.length >> 1];
console.log(plan, { ferias1: out.filter((r) => r.oroFeria.length > 0).length / N, ferias2: out.filter((r) => r.ferias > 1).length / N, primeraFeria: med(out.filter((r) => r.oroFeria.length).map((r) => r.oroFeria[0])), oro14: med(out.map((r) => r.oro)), lugares: med(out.map((r) => r.visitas.size)), aBordo: med(out.map((r) => r.gente)) });
