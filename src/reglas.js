// Reglas del juego. No toca pantalla ni sonido: se puede simular en Node.
import { FAM, CULTIVOS, BASICAS, COSAS, LUGARES, FERIAS, LIMITE, MEJORAS, GENTE } from './contenido.js';

export const VERSION_PARTIDA = 1;
export const ALBA = 360, NOCHE = 1440; // minutos del día
// Bancales de casa: columnas × filas. El dibujo decide dónde caen.
export const BANCALES = { a: [6, 5], b: [6, 4], c: [5, 4] };

export let S = null;
export const usar = (o) => (S = o);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function azar() { S.rng = (S.rng + 0x6D2B79F5) | 0; let t = Math.imul(S.rng ^ (S.rng >>> 15), 1 | S.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
export const elige = (l) => l[Math.floor(azar() * l.length)];

export function nueva(semilla = Date.now() | 0) {
  S = {
    v: VERSION_PARTIDA, rng: semilla | 0, dia: 1, t: ALBA, en: 100, oro: 60, paso: 0,
    mar: { x: 0, y: 0 }, en_: null, zarpar: 1, silbo: null, silbos: 1, rasca: 0, meta: null, ruta: [[0, 0]],
    inv: {}, tierra: {}, sel: null, vistos: {}, pisados: {}, cogido: {}, deriva: [],
    gente: { nauzet: { a: 1, met: 0, hablo: 0, am: 0 } }, bordo: [], mejoras: {}, salmuera: null, cabras: { corral: 0 },
    feria: { hechas: 0, ult: 0, total: 0 }, log: [], cuenta: { cosechas: 0, casillas: 0, tratos: 0 }, fin: 0,
  };
  // Malas hierbas y piedras de salida: el primer bancal está casi limpio
  for (const b in BANCALES) for (let x = 0; x < BANCALES[b][0]; x++) for (let y = 0; y < BANCALES[b][1]; y++) {
    const r = azar(), lim = b === 'a' ? .1 : .55; if (r < lim) S.tierra[b + x + y] = { m: r < lim * .75 ? 'hierba' : 'piedra' };
  }
  for (let x = 0; x < 4; x++) for (let y = 0; y < 2; y++) delete S.tierra['a' + (x + 1) + (y + 1)];
  mirar(); return S;
}

// ---------- Inventario ----------
export const cuanto = (k) => S.inv[k] || 0;
export function dar(k, n = 1) { S.inv[k] = cuanto(k) + n; if (k.startsWith('s_') && !S.sel) S.sel = k; }
export function quitar(k, n = 1) { if (cuanto(k) < n) return false; S.inv[k] -= n; if (!S.inv[k]) { delete S.inv[k]; if (S.sel === k) S.sel = Object.keys(S.inv).find((q) => q.startsWith('s_')) || null; } return true; }
export const tiene = (need) => Object.entries(need).every(([k, n]) => cuanto(k) >= n);
export const base = (k) => k.replace(/^(s|c)_/, '');
export function ficha(k) { // s_: semilla, c_: en conserva
  const b = base(k); if (k.startsWith('s_')) return { id: k, tipo: 'semilla', name: 'Semilla de ' + CULTIVOS[b].name.toLowerCase(), precio: Math.floor(CULTIVOS[b].semilla * .5), cultivo: b };
  if (k.startsWith('c_')) return { id: k, tipo: 'conserva', name: CULTIVOS[b].name + ' en sal', precio: Math.round(CULTIVOS[b].precio * 1.8), e: CULTIVOS[b].e, cultivo: b };
  if (CULTIVOS[b]) return { id: k, tipo: 'cosecha', name: CULTIVOS[b].name, precio: CULTIVOS[b].precio, e: CULTIVOS[b].e, cultivo: b };
  return { id: k, tipo: 'cosa', ...COSAS[b] };
}
export function comer(k) { const f = ficha(k); if (!f.e || S.en >= maxEn() || !quitar(k)) return 0; const e = Math.min(f.e, maxEn() - S.en); S.en += e; return Math.ceil(e); }
export const maxEn = () => 100;

// ---------- Bancal ----------
export const casilla = (id) => { const b = id[0], x = +id[1], y = +id[2]; return BANCALES[b] && x < BANCALES[b][0] && y < BANCALES[b][1] ? { b, x, y } : null; };
export const vecinas = (id) => { const { b, x, y } = casilla(id), o = []; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + i, v = y + j; if (u >= 0 && v >= 0 && u < BANCALES[b][0] && v < BANCALES[b][1]) o.push(b + u + v); } return o; };
export const madura = (c) => !!c && c.g >= CULTIVOS[c.id].dias;
export const etapa = (c) => { const d = CULTIVOS[c.id].dias; return c.g >= d ? 3 : c.g >= d / 2 ? 2 : c.g > 0 ? 1 : 0; };
export const conSombra = (id) => vecinas(id).some((v) => { const c = S.tierra[v] && S.tierra[v].c; return c && CULTIVOS[c.id].sombra && etapa(c) >= 2; });
export const humeda = (id) => { const t = S.tierra[id]; return !!t && (t.w || conSombra(id) || vecinas(id).some((v) => { const c = S.tierra[v] && S.tierra[v].c; return c && CULTIVOS[c.id].encharca && etapa(c) >= 1; })); };
export const COSTE = { limpiar: 3, picar: 4, regar: 1, sembrar: 0, cosechar: 0, arrancar: 0 };
export const coste = (a) => a === 'regar' && S.mejoras.regadera ? 0 : COSTE[a];
// Qué se puede hacer en una casilla. `modo` arrancar lo cambia todo.
export function faena(id, modo) {
  const t = S.tierra[id];
  if (modo === 'arrancar') return t && t.c ? 'arrancar' : null;
  if (t && t.m) return t.m === 'piedra' ? 'picar' : 'limpiar';
  if (!t || !t.c) return S.sel && cuanto(S.sel) ? 'sembrar' : null;
  if (madura(t.c)) return 'cosechar';
  return humeda(id) ? null : 'regar';
}
export function hacer(id, a) {
  if (faena(id, a === 'arrancar' ? 'arrancar' : null) !== a) return null;
  const c = coste(a); if (S.en < c) return { fallo: 'energia' }; S.en -= c;
  const t = S.tierra[id] || (S.tierra[id] = {}); let r = { a };
  if (a === 'limpiar') { delete t.m; if (azar() < .16) { const s = 's_' + elige(BASICAS); dar(s); r.da = [s, 1]; } }
  else if (a === 'picar') { delete t.m; if (azar() < .4) { dar('sal'); r.da = ['sal', 1]; } }
  else if (a === 'regar') t.w = 1;
  else if (a === 'sembrar') { const k = S.sel; quitar(k); t.c = { id: base(k), g: 0, ex: 0 }; }
  else if (a === 'arrancar') delete t.c;
  else if (a === 'cosechar') {
    const q = CULTIVOS[t.c.id]; let n = q.da ? q.da[0] + Math.floor(azar() * (q.da[1] - q.da[0] + 1)) : 1; if (q.engorda) n = 1 + Math.floor(t.c.ex / 2);
    dar(t.c.id, n); r.da = [t.c.id, n]; r.gorda = q.engorda ? t.c.ex : 0; if (r.gorda > 1) { S.oro += 0; }
    S.cuenta.cosechas += n; if (q.re) { t.c.g = q.dias - q.re; } else delete t.c;
  }
  if (!t.c && !t.m && !t.w) delete S.tierra[id];
  return r;
}

// ---------- Rumbo ----------
export function mareDe(x, y) { if (Math.hypot(x, y) < 5) return 'calma'; return Math.abs(x) > Math.abs(y) ? (x > 0 ? 'fuego' : 'lluvia') : (y > 0 ? 'sol' : 'bruma'); }
export const mar = () => mareDe(S.mar.x, S.mar.y);
export const tironDe = (c) => { const q = CULTIVOS[c.id], e = etapa(c); return q.w * (e >= 3 ? (q.pesado ? 2 : 1) : e >= 1 ? .7 : .35); };
export function tirones() { const o = { fuego: 0, sol: 0, lluvia: 0, bruma: 0 }; for (const k in S.tierra) { const c = S.tierra[k].c; if (c) o[CULTIVOS[c.id].fam] += tironDe(c); } return o; }
export function rumbo() {
  const t = tirones(); let x = 0, y = 0; for (const f in t) { x += FAM[f].dir[0] * t[f]; y += FAM[f].dir[1] * t[f]; }
  let m = Math.hypot(x, y); const extra = (S.rasca === S.dia ? 2 : 0) + (S.bordo.includes('ubay') ? 1 : 0);
  if (S.silbo) return { x: S.silbo[0], y: S.silbo[1], fuerza: m, leguas: 8 + extra, silbo: 1 };
  if (m < .5) return { x: 0, y: 0, fuerza: m, leguas: 0 };
  return { x: x / m, y: y / m, fuerza: m, leguas: Math.min(12, clamp(4 + m * .55, 4, 10) + extra) };
}
export const NOMBRE_RUMBO = ['este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste', 'norte', 'nordeste'];
export const nombreRumbo = (x, y) => NOMBRE_RUMBO[(Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8];
export const semana = () => Math.ceil(S.dia / 7);
export function feriaDe(n) { const [x, y] = FERIAS[(n - 1) % FERIAS.length]; return { x, y, r: 5, dia: n * 7 }; }
export const feria = () => feriaDe(semana());
export const hayFeria = () => S.dia % 7 === 0 && Math.hypot(S.mar.x - feria().x, S.mar.y - feria().y) <= feria().r + .01;
export const diasFeria = () => feria().dia - S.dia;
// Dónde se amanece: recorre la ruta y para en la primera tierra que roce
export function ruta(desde = S.mar, r = rumbo(), salida = S.en_) {
  if (!r.leguas) return { x: desde.x, y: desde.y, lugar: salida, n: 0 };
  const n = Math.ceil(r.leguas * 4), f = feriaDe(Math.ceil((S.dia + 1) / 7)), maniana = S.dia + 1;
  for (let i = 1; i <= n; i++) {
    const d = r.leguas * i / n, x = clamp(desde.x + r.x * d, -LIMITE, LIMITE), y = clamp(desde.y + r.y * d, -LIMITE, LIMITE);
    for (const k in LUGARES) if (k !== salida && Math.hypot(x - LUGARES[k].x, y - LUGARES[k].y) <= LUGARES[k].r) return { x: LUGARES[k].x, y: LUGARES[k].y, lugar: k, n: d };
    if (maniana === f.dia && Math.hypot(x - f.x, y - f.y) <= 2) return { x: f.x, y: f.y, lugar: null, n: d, feria: 1 };
  }
  return { x: clamp(desde.x + r.x * r.leguas, -LIMITE, LIMITE), y: clamp(desde.y + r.y * r.leguas, -LIMITE, LIMITE), lugar: null, n: r.leguas };
}
export const vista = () => (S.mejoras.catalejo ? 2 : 1) * (S.bordo.includes('ubay') ? 1.7 : 1) * 12.5;
export function mirar() { const n = []; for (const k in LUGARES) if (!S.vistos[k] && Math.hypot(S.mar.x - LUGARES[k].x, S.mar.y - LUGARES[k].y) <= vista()) { S.vistos[k] = 1; n.push(k); } return n; }
// Consejo en palabras para llegar al destino marcado
export function consejo() {
  if (!S.meta) return null; const m = S.meta === 'feria' ? feria() : LUGARES[S.meta], dx = m.x - S.mar.x, dy = m.y - S.mar.y, d = Math.hypot(dx, dy); if (d < 1) return { d, ok: 1, t: 'Ya estás ahí.' };
  const r = rumbo(), nec = []; if (Math.abs(dx) > d * .25) nec.push(dx > 0 ? 'fuego' : 'lluvia'); if (Math.abs(dy) > d * .25) nec.push(dy > 0 ? 'sol' : 'bruma');
  if (!r.leguas) return { d, ok: 0, t: 'Sin rumbo. Planta algo de ' + nec.map((f) => FAM[f].name).join(' y ') + '.' };
  const cruz = r.x * dy - r.y * dx, a = Math.atan2(cruz, r.x * dx + r.y * dy), g = Math.round(Math.abs(a) * 180 / Math.PI); // desvío
  const tol = Math.asin(Math.min(1, (m.r - .4) / d)); if (Math.abs(a) <= tol) return { d, ok: 1, t: 'Vas bien: ' + Math.max(1, Math.ceil((d - m.r) / r.leguas)) + (Math.ceil((d - m.r) / r.leguas) > 1 ? ' noches.' : ' noche.') };
  // qué familia corrige más
  let mejor = null, ma = 9; const t = tirones(); for (const f in FAM) { let x = 0, y = 0; for (const h in t) { x += FAM[h].dir[0] * t[h]; y += FAM[h].dir[1] * t[h]; } x += FAM[f].dir[0] * 1.5; y += FAM[f].dir[1] * 1.5; const b = Math.abs(Math.atan2(x * dy - y * dx, x * dx + y * dy)); if (b < ma) { ma = b; mejor = f; } }
  return { d, ok: 0, fam: mejor, t: `Te desvías ${g}°. Añade ${FAM[mejor].name} (tira al ${FAM[mejor].rumbo}).` };
}
export function rascar() { if (S.rasca === S.dia) return false; S.rasca = S.dia; return true; }
export function silbar(x, y) { if (S.silbos < 1 || S.silbo) return false; const m = Math.hypot(x, y); S.silbos--; S.silbo = [x / m, y / m]; return true; }

// ---------- Comercio ----------
export const precioCajon = (k) => Math.max(1, Math.floor(ficha(k).precio * .55));
export const vendible = (k) => { const f = ficha(k); return f.tipo !== 'semilla' && !f.clave && f.precio > 0; };
export function vender(k, n) { n = Math.min(n, cuanto(k)); if (!n || !vendible(k)) return 0; const p = precioCajon(k) * n; quitar(k, n); S.oro += p; return p; }
export function comprar(c, n) { const p = CULTIVOS[c].semilla * n; if (S.oro < p) return false; S.oro -= p; dar('s_' + c, n); return true; }
export const semillas = () => BASICAS.concat(S.pisados.roque ? 'pimienta' : [], S.pisados.niebla ? 'te' : [], S.pisados.mediodia ? 'sandia' : [], S.feria.hechas ? 'name' : []);
export function mejorar(k) { const m = MEJORAS[k]; if (S.mejoras[k] || S.oro < m.precio) return false; S.oro -= m.precio; S.mejoras[k] = 1; if (k === 'concha') S.silbos++; mirar(); return true; }

// ---------- Gente ----------
export const huecos = () => 2 + (S.mejoras.hueco ? 1 : 0) - S.bordo.length;
export const con = (id) => S.gente[id] || (S.gente[id] = { a: 0, met: 0, hablo: 0, am: 0, ay: 0 });
export const cumplido = (id) => GENTE[id].tarea === 'cabras' ? S.cabras.corral >= 3 : tiene(GENTE[id].need);
export function ayudar(id) { const g = GENTE[id]; if (con(id).ay || !cumplido(id)) return false; for (const k in g.need) quitar(k, g.need[k]); con(id).ay = 1; con(id).am = 2; return true; }
export const MADERA = 6;
export function embarcar(id) { if (S.bordo.includes(id) || huecos() < 1 || !quitar('madera', MADERA)) return false; S.bordo.push(id); con(id).a = 1; mirar(); return true; }
export function frase(id) { // la más pertinente que no se haya dicho aún
  const g = GENTE[id], p = con(id), dichas = p.d || (p.d = {}), ev = g.ev || {}, opts = [];
  if (hayFeria()) opts.push('feria'); opts.push('mar:' + mar()); for (const b of S.bordo) if (b !== id) opts.push('con:' + b); if (S.bordo.includes('pino') && id !== 'pino') opts.push('cabra'); if (id === 'pino') opts.push('cabra');
  const cs = new Set(Object.values(S.tierra).filter((t) => t.c).map((t) => t.c.id)); for (const c of cs) opts.push('cultivo:' + c);
  for (const o of opts) if (ev[o] && !dichas[o]) { dichas[o] = 1; return ev[o]; }
  const l = (p.am >= 4 ? g.charla.flat() : g.charla[0]).filter((x, i) => !dichas['c' + i + x.length]); if (!l.length) { p.d = {}; return elige(g.charla.flat()); }
  const x = l[0]; const todas = p.am >= 4 ? g.charla.flat() : g.charla[0]; dichas['c' + todas.indexOf(x) + x.length] = 1; return x;
}
export function salar(k, n) { if (S.salmuera || !CULTIVOS[k]) return false; n = Math.min(n, 8, cuanto(k)); if (!n) return false; quitar(k, n); S.salmuera = { k, n }; return true; }

// ---------- Noche ----------
export function dormir({ zarpar = true, desmayo = false } = {}) {
  const r = { desde: { ...S.mar }, de: S.en_, avisos: [], dia: S.dia }; const rb = rumbo();
  const sale = zarpar && rb.leguas > 0; r.rumbo = rb; const fin = sale ? ruta() : { x: S.mar.x, y: S.mar.y, lugar: S.en_, n: 0 };
  S.mar = { x: fin.x, y: fin.y }; S.en_ = fin.lugar; S.silbo = null; r.hasta = { ...S.mar }; r.lugar = fin.lugar; r.leguas = Math.round(fin.n * 10) / 10; r.sale = sale; S.cuenta.casillas += r.leguas; S.ruta.push([S.mar.x, S.mar.y]); if (S.ruta.length > 40) S.ruta.shift();
  const m = mar(); r.mar = m; r.marAntes = mareDe(r.desde.x, r.desde.y);
  // crecer
  const crece = []; for (const id in S.tierra) { const t = S.tierra[id]; if (!t.c) { continue; } const q = CULTIVOS[t.c.id]; if (madura(t.c)) { if (q.engorda) t.c.ex = Math.min(4, (t.c.ex || 0) + 1); continue; } if (humeda(id)) crece.push([t, q.fam === m ? 2 : 1]); else t.c.sed = (t.c.sed || 0) + 1; }
  for (const [t, n] of crece) { t.c.g += n; t.c.sed = 0; if (madura(t.c)) r.maduras = (r.maduras || 0) + 1; }
  // las setas se extienden
  const nuevas = []; for (const id in S.tierra) { const c = S.tierra[id].c; if (c && CULTIVOS[c.id].extiende && madura(c) && azar() < (m === 'bruma' ? .9 : .5)) { const l = vecinas(id).filter((v) => !S.tierra[v] || (!S.tierra[v].c && !S.tierra[v].m)); if (l.length) nuevas.push(elige(l)); } }
  for (const id of new Set(nuevas)) { (S.tierra[id] || (S.tierra[id] = {})).c = { id: 'seta', g: 0, ex: 0 }; r.setas = (r.setas || 0) + 1; }
  for (const id in S.tierra) { const t = S.tierra[id]; t.w = m === 'lluvia' ? 1 : 0; if (!t.c && !t.m && !t.w) delete S.tierra[id]; }
  if (m === 'lluvia') r.llueve = 1;
  // vecinos
  if (S.salmuera) { dar('c_' + S.salmuera.k, S.salmuera.n); r.sal = S.salmuera; S.salmuera = null; }
  if (S.bordo.includes('pino')) { dar('leche', 2); r.leche = 2; }
  for (const b of S.bordo) con(b).am += .5;
  S.dia++; S.t = ALBA; S.en = desmayo ? 60 : 100; r.desmayo = desmayo; if ((S.dia - 1) % 7 === 0) S.silbos = 1 + (S.mejoras.concha ? 1 : 0);
  S.cogido = {}; S.deriva = []; if (!S.en_) { const n = 4 + Math.floor(azar() * 3); for (let i = 0; i < n; i++) S.deriva.push({ h: ALBA + 40 + Math.floor(i * 900 / n + azar() * 90), l: Math.floor(azar() * 4), da: botin() }); }
  r.nuevos = mirar(); r.feria = hayFeria(); if (S.meta && S.meta !== 'feria' && S.en_ === S.meta) S.meta = null; if (S.meta === 'feria' && r.feria) S.meta = null;
  r.perdida = S.dia % 7 === 1 && S.feria.ult < S.dia - 1 && S.dia > 7; return r;
}
export function botin() { const x = azar(); if (x < .42) return ['madera', 2 + Math.floor(azar() * 2)]; if (x < .7) return ['s_' + elige(semillas()), 2 + Math.floor(azar() * 2)]; if (x < .82) return ['s_name', 2]; if (x < .97) return ['concha', 1 + Math.floor(azar() * 2)]; return ['ambar', 1]; }

// ---------- Feria ----------
export const SEG_FERIA = 60;
export function cliente(mesa) { // mesa: [k,...]; devuelve qué pide y cuánto aguanta
  const l = mesa.filter((k) => cuanto(k) > 0); if (!l.length) return null; const k = elige(l), n = Math.min(cuanto(k), 1 + Math.floor(azar() * 3)), p = ficha(k).precio;
  return { k, n, base: p * n, T: 4.2 + azar() * 1.6, lim: .5 + azar() * .5, cara: Math.floor(azar() * 6), t: 0 };
}
export const oferta = (c) => Math.round(c.base * (1 + .9 * Math.min(1, c.t / c.T)));
export function cerrar(c) { if (c.t / c.T > c.lim) return 0; const n = Math.min(c.n, cuanto(c.k)); if (!n) return 0; const p = Math.round(oferta(c) * n / c.n); quitar(c.k, n); S.oro += p; S.feria.total += p; S.cuenta.tratos++; return p; }
export function acabaFeria() { S.feria.hechas++; S.feria.ult = S.dia; }

// ---------- Guardado ----------
export const empaquetar = () => JSON.stringify(S);
export function abrir(txt) { const o = JSON.parse(txt); if (!o || o.v !== VERSION_PARTIDA || !o.tierra || !o.mar) throw new Error('partida no válida'); return o; }
