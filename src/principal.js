// Arranque, controles, objetivos y el hilo del día
import { S, nueva, usar, empaquetar, abrir, NOCHE, ALBA, faena, dar, rascar, rumbo, ruta, consejo, hayFeria, diasFeria, feria, con, cumplido, ayudar, embarcar, huecos, frase, MADERA, dormir, mar, cuanto, tiene, comer, clamp, ficha, nombreRumbo } from './reglas.js';
import { CULTIVOS, LUGARES, GENTE, NAUZET, MARES } from './contenido.js';
import { ISLAS, JUNTO, centro, casillaEn } from './islas.js';
import { carga, cargaIsla, cargaEstilo, medidas, BASE, Img, Tapas, recorta, icono } from './arte.js';
import { VERSION } from './datos.js';
import { son, despierta, ambiente } from './sonido.js';
import { V, Cam, P, Esc, ajusta, aMundo, aPantalla, mapa, monta, marea, avanza, dibuja, vePara, alto, pose, alSaco, letrero, corazones, salpica, solares, cajaPos, cajaViva, Aviso, lienzo, lejos } from './mundo.js';
import { $, nodo, ic, aviso, rotulo, fundido, panel, boton, pregunta, hablan, bolsa, comercio, salmuera, cartaNautica, cineNoche, marcador, barraSemillas, botonAccion, Pausa, reiniciaMarcador, hora } from './interfaz.js';
import { jugarFeria } from './feria.js';

const LLAVE = 'sbproto.partida'; let jugando = false, arrancar = false, ocupado = false, prevT = 0, guardaEn = 10;
const VECINO = { roque: 'naira', niebla: 'ubay', mediodia: 'pino' };
const apunta = (t) => { S.log.push([S.dia, hora(S.t), Math.round(S.seg || 0), t]); if (S.log.length > 240) S.log.shift(); };
function guarda() { if (!S || !jugando) return; S.pos = [Math.round(P.x), Math.round(P.y)]; S.cuando = Date.now(); try { localStorage.setItem(LLAVE, empaquetar()); } catch { aviso('No se ha podido guardar.'); } }
function lee() { try { const t = localStorage.getItem(LLAVE); return t ? abrir(t) : null; } catch { return null; } }

// ---- Objetivo del momento y a dónde apunta la flecha ----
const plantadas = () => Object.values(S.tierra).filter((t) => t.c).length;
function objetivo() {
  const s = ISLAS.casa.sitio, a = (x, y, ico, al = 150) => ({ x, y, ic: ico, alto: al }), nz = Esc.vecinos.find((v) => v.id === 'nauzet'); Esc.guia = null;
  if (S.paso === 0) return { t: 'Habla con don Nauzet', m: nz && a(nz.x, nz.y, 'farol', 330) };
  if (S.paso === 1) { const n = plantadas(); Esc.guia = GUIA.filter((id) => !S.tierra[id] || !S.tierra[id].c); return { t: `Pasa el dedo por los surcos para sembrar <b>${Math.min(8, n)}/8</b>`, m: a(...centro('a22'), 'papa', 100) }; }
  if (S.paso === 2) { const l = Object.keys(S.tierra).filter((k) => S.tierra[k].c); Esc.guia = l.filter((k) => !S.tierra[k].w); return { t: `Ahora riégalas: otra pasada <b>${l.length - Esc.guia.length}/${l.length}</b>`, m: a(...centro('a22'), 'regadera', 100) }; }
  if (S.paso === 3) return { t: 'Ráscale la barbilla a Jasconia', m: a(...s.barbilla, 'corazon', 60) };
  if (S.paso === 4) return { t: 'A dormir: la isla nada de noche', m: a(...s.puerta, 'luna', 130) };
  if (hayFeria() && S.feria.ult !== S.dia) return { t: '<b>¡Hoy hay feria!</b> Tu puesto está en la playa', m: a(...s.puesto, 'farol', 420) };
  if (S.en_) { const id = VECINO[S.en_], g = GENTE[id], c = con(id), ve = Esc.vecinos.find((v) => v.id === id); if (!S.bordo.includes(id)) {
    const aq = ve ? a(ve.x, ve.y, 'corazon', 330) : null; if (!c.met) return { t: S.pisados[S.en_] ? 'Hay alguien ahí. Acércate' : '<b>¡Tierra!</b> Cruza por la aleta', m: P.x < 3000 && !S.pisados[S.en_] ? a(...s.muelle, 'mapa', 60) : aq };
    if (!c.ay) { if (cumplido(id)) return { t: `Llévaselo a ${g.name}`, m: aq }; if (id === 'naira') { const n = cuanto('papa'), mad = Object.keys(S.tierra).filter((k) => S.tierra[k].c && S.tierra[k].c.id === 'papa' && faena(k) === 'cosechar'); return { t: `Papas para Naira <b>${Math.min(5, n)}/5</b>${mad.length ? '. ¡Las tuyas están listas!' : ''}`, m: mad.length ? a(...centro(mad[0]), 'papa', 160) : null }; } if (id === 'ubay') return { t: `Campanillas de Ubay <b>${cuanto('cencerro')}/3</b>. Sigue los círculos y el sonido` }; const cb = Esc.cabras.find((q) => q.en !== true), pt = ISLAS.mediodia.corral.puerta; return { t: `Cabras en el corral <b>${S.cabras.corral}/3</b>. Ponte detrás y empújalas`, m: cb && Math.hypot(cb.x - P.x, cb.y - P.y) > 700 ? a(cb.x, cb.y, 'leche', 180) : a(pt[0] + JUNTO.mediodia[0], pt[1] + JUNTO.mediodia[1], 'casa', 130) }; }
    if (huecos() > 0) { const n = cuanto('madera'), md = Esc.cosas.find((q) => q.k === 'madera'); return n < MADERA ? { t: `Madera para la cabaña de ${g.name} <b>${n}/${MADERA}</b>`, m: md ? a(md.x, md.y, 'madera', 90) : null } : { t: `Dile a ${g.name} que suba`, m: aq }; }
  } }
  if (S.paso === 5) return { t: 'Don Nauzet quiere contarte algo', m: nz && a(nz.x, nz.y, 'farol', 330) };
  const cj = Esc.cajas.find(cajaViva); if (cj) { const [x, y] = cajaPos(cj); return { t: '¡Una caja a la deriva! Corre a la orilla', m: a(x, y, 'caja', 130) }; }
  if (S.meta) { const c = consejo(), n = S.meta === 'feria' ? 'la feria' : S.pisados[S.meta] ? LUGARES[S.meta].name : 'la isla nueva'; return { t: `Hacia ${n}. ${c.t}` }; }
  const d = diasFeria(); return { t: `${d ? `Feria en ${d} ${d > 1 ? 'días' : 'día'}. ` : ''}${d ? 'Abre la carta' : 'Elige destino en la carta'}` };
}
const GUIA = ['a11', 'a21', 'a31', 'a41', 'a12', 'a22', 'a32', 'a42'];

// ---- Qué se puede tocar ----
function tocables() {
  const s = ISLAS.casa.sitio, l = [];
  if (S.paso >= 4) l.push({ t: 'Dormir', ic: 'luna', x: s.puerta[0], y: s.puerta[1], r: 150, f: irADormir }); if (S.paso >= 3) l.push({ t: 'Comerciar', ic: 'oro', x: s.cajon[0], y: s.cajon[1], r: 170, f: () => comercio() });
  if (S.rasca !== S.dia && S.paso !== 1 && S.paso !== 2) l.push({ t: 'Rascar', ic: 'corazon', x: s.barbilla[0], y: s.barbilla[1], r: 230, alto: 400, f: rascarla });
  if (hayFeria() && S.feria.ult !== S.dia) l.push({ t: 'Vender', ic: 'farol', x: s.puesto[0], y: s.puesto[1], r: 330, f: feriar });
  for (const v of Esc.vecinos) l.push({ t: 'Hablar', ic: 'corazon', x: v.x, y: v.y, r: 235, alto: 240, v, f: () => charla(v) });
  for (const c of Esc.cosas) l.push(c.t === 'campana' ? { t: 'Coger', ic: 'cencerro', x: c.x, y: c.y, r: 190, f: () => { Esc.cosas.splice(Esc.cosas.indexOf(c), 1); S.campOk[c.n] = 1; dar('cencerro'); alSaco('cencerro', c.x, c.y); son('campana'); pose('coger'); } } : { t: 'Coger', ic: c.k, x: c.x, y: c.y, r: 150, f: () => recoge(c) });
  for (const c of Esc.cajas) if (cajaViva(c)) { const [x, y] = cajaPos(c); l.push({ t: 'Pescar', ic: 'caja', x, y, r: 420, f: () => abreCaja(c) }); }
  if (S.en_ === 'roque' && !S.cofre) { const [x, y] = ISLAS.roque.sitio.cofre; l.push({ t: 'Abrir', ic: 'caja', x: x + JUNTO.roque[0], y: y + JUNTO.roque[1], r: 200, f: cofre }); }
  return l;
}
function recoge(c) { const n = c.k === 'madera' ? 3 : c.k === 'sal' ? 2 : 1; Esc.cosas.splice(Esc.cosas.indexOf(c), 1); S.cogido[c.id] = 1; dar(c.k, n); alSaco(c.k, c.x, c.y, n); letrero(c.x, c.y - 120, '+' + n); son('coge'); pose('coger'); }
function abreCaja(c) { const o = Esc.cajas.indexOf(c), [x, y] = cajaPos(c); c.ok = 1; S.deriva[o].ok = 1; const [k, n] = c.da; dar(k, n); salpica(x, y, ['#e9fbff', '#9adbe6'], 14, 300); alSaco(k, x, y, n); son('agua'); setTimeout(() => son('coge'), 160); aviso(`${n} × ${ficha(k).name}`, k); pose('triunfo', .7); }
function cofre() { S.cofre = 1; dar('s_pimienta', 6); dar('ambar'); S.oro += 80; son('tierra'); pose('triunfo', 1); corazones(P.x, P.y - 200, 5); aviso('80 de oro', 'oro'); aviso('Seis semillas de pimienta picona', 's_pimienta'); aviso('Ámbar gris: en la feria vale una fortuna', 'ambar'); apunta('cofre'); }
async function rascarla() { if (!rascar()) return; Cam.quieta = true; P.cara = 'b'; pose('saluda', 1.6); Esc.rascada = 3.4; son('ballena'); corazones(1800, 560, 12); setTimeout(() => son('corazon'), 500); setTimeout(() => { Cam.quieta = false; }, 1700); aviso('Jasconia nadará dos leguas más esta noche', 'corazon'); if (S.paso === 3) { S.paso = 4; apunta('rascada'); setTimeout(() => { S.t = Math.max(S.t, 1140); }, 900); } }
async function feriar() { const r = await jugarFeria(); reiniciaMarcador(); if (r) { apunta(`feria ${r.oro} oro, ${r.tratos} tratos, ${r.idos} idos`); S.t = Math.max(S.t, 1080); guarda(); } }

// ---- Conversaciones ----
const alegre = (l) => (/[!¡]|¿/.test(l) ? 1 : 0);
async function charla(v) {
  if (ocupado) return; ocupado = true; v.via = null; v.quieto = 1; v.cara = 'f'; v.izq = P.x < v.x; P.izq = v.x < P.x; P.cara = 'f'; const id = v.id, g = GENTE[id], c = con(id), nuevo = c.hablo !== S.dia; if (nuevo) { c.hablo = S.dia; c.am++; }
  try {
    if (id === 'nauzet') {
      if (S.paso === 0) { await hablan(id, NAUZET.intro, { cara: (l, i) => [1, 0, 1, 0][i] }); dar('s_papa', 8); S.sel = 's_papa'; S.paso = 1; aviso('Ocho semillas de papa', 's_papa'); son('coge'); apunta('intro'); return; }
      if (S.paso === 5 && S.dia >= 2 && !S.nzFeria) { S.nzFeria = 1; await hablan(id, NAUZET.feria, { cara: 1 }); S.paso = 6; S.meta = S.meta || 'feria'; apunta('sabe de la feria'); }
      const l = NAUZET.charla[(S.dia + (c.v = (c.v || 0) + 1)) % NAUZET.charla.length], r = await hablan(id, [l], { cara: alegre, ops: ['Comerciar', 'Hasta luego'] }); if (r === 0) comercio('comprar'); return;
    }
    if (S.bordo.includes(id)) { if (id === 'ubay' && nuevo) son('timple'); const l = frase(id); if (nuevo) corazones(v.x, v.y - 220, 3); const ops = id === 'naira' ? ['Salar cosecha', 'Hasta luego'] : undefined, r = await hablan(id, [l], { cara: alegre, ops }); if (id === 'naira' && r === 0) await salmuera(); return; }
    if (!c.met) { c.met = 1; S.pisados[S.en_] = 1; await hablan(id, g.hola, { cara: (l, i) => (i === 1 ? 1 : 0) }); await hablan(id, [g.pide], { cara: 0 }); apunta('conoce a ' + id); mapa(); if (!cumplido(id)) return; }
    if (!c.ay) { if (!cumplido(id)) { await hablan(id, [g.pide], { cara: 2 }); return; } ayudar(id); son('corazon'); corazones(v.x, v.y - 240, 8); await hablan(id, g.gracias, { cara: (l, i) => (i ? 2 : 1) }); apunta('ayuda a ' + id); }
    if (huecos() < 1) { await hablan(id, ['No te queda sitio a bordo. Si algún día ensanchas la isla, ya sabes dónde estoy.'], { cara: 2 }); return; }
    const falta = MADERA - cuanto('madera'), r = await hablan(id, [g.sube], { cara: 2, ops: [falta > 0 ? `Voy a por madera: faltan ${falta}` : `Sube a bordo (${MADERA} de madera)`, 'Hoy no'] }); if (r === 1) { await hablan(id, g.no, { cara: 0 }); return; } if (falta > 0) { aviso('Hay madera por esta isla: sigue la flecha', 'madera'); return; }
    embarcar(id); await hablan(id, [g.abordo[0]], { cara: 1 }); await fundido(1); const [x, y] = solares()[S.bordo.length - 1]; P.x = x + 60; P.y = y + 150; alto(); await monta(); Cam.x = P.x; Cam.y = P.y - 160; await fundido(0); son('gana'); corazones(x, y - 300, 12); rotulo(`${g.name} a bordo`, g.don); await new Promise((ok) => setTimeout(ok, 2600)); await hablan(id, [g.abordo[1]], { cara: 1 }); if (id === 'pino') S.cabras.d = null; apunta('embarca ' + id); guarda();
  } finally { ocupado = false; reiniciaMarcador(); }
}

// ---- Dormir ----
async function irADormir() {
  if (ocupado) return; if (S.paso < 4) { aviso(['Aún no es hora. Don Nauzet te espera.', 'Primero, las papas.', 'Primero, riega.', 'Primero, dale las buenas noches a Jasconia.'][S.paso]); return; }
  const r = rumbo(), q = ruta(), sin = !r.leguas, donde = q.lugar && q.lugar !== S.en_ && S.vistos[q.lugar] ? (S.pisados[q.lugar] ? LUGARES[q.lugar].name : 'una tierra que ya se ve') : null, manana = donde ? `Amanecerás en <b>${donde}</b>.` : q.feria ? 'Amanecerás en <b>la feria</b>.' : sin ? 'No hay nada plantado que tire: Jasconia no se moverá.' : `Jasconia nadará <b>${Math.round(r.leguas)} leguas al ${nombreRumbo(r.x, r.y)}</b>.`;
  const seco = Object.keys(S.tierra).filter((k) => faena(k) === 'regar').length, f = diasFeria() === 1 && !hayFeria() ? '<br>Mañana es la feria.' : ''; const ops = sin || S.paso === 4 ? [sin ? 'Dormir' : 'Dormir y navegar', 'Todavía no'] : [S.en_ ? 'Dormir y zarpar' : 'Dormir y navegar', S.en_ ? 'Dormir y quedarme en puerto' : 'Dormir y quedarme aquí', 'Todavía no'], n = await pregunta('¿Se acaba el día?', `<p>${manana}${f}${seco ? `<br><span style="color:#b3421f">Quedan ${seco} plantas sin regar.</span>` : ''}</p>`, ops); if (n === ops.length - 1) return; await acostarse(sin || n === 0, false);
}
async function acostarse(zarpar, desmayo) {
  if (ocupado) return; ocupado = true; alto(); try {
    await fundido(1); const antes = S.oro, r = dormir({ zarpar, desmayo }); S.pasoDia = S.oro; apunta(`${r.leguas} leguas → ${r.lugar || MARES[r.mar]}${r.feria ? ' (feria)' : ''}`); if (S.paso === 4) S.paso = 5; P.x = 1290; P.y = 1790; P.cara = 'f'; P.izq = false; P.pose = null; Cam.plano = null; S.pos = [P.x, P.y]; if (S.en_ && S.en_ !== r.de) ; guarda(); const lista = monta(); $('#fundido').style.opacity = 0; await cineNoche(r); await lista; Cam.x = P.x; Cam.y = P.y - 90; arrancar = false; reciente = true;
    const llega = S.en_ && S.en_ !== r.de; if (llega) { const [ox, oy] = JUNTO[S.en_], ex = ox + 1500, ey = oy + 2100; Cam.x = ex; Cam.y = ey; await fundido(0); son('tierra'); rotulo(S.pisados[S.en_] ? LUGARES[S.en_].name : '¡Tierra a la vista!', S.pisados[S.en_] ? 'Jasconia ha apoyado la aleta en la playa' : LUGARES[S.en_].visto); await new Promise((ok) => { Cam.plano = { t: -1.5, d: 2.6, x0: ex, y0: ey, x1: () => P.x, y1: () => P.y - 90, fin: ok }; }); }
    else { await fundido(0); rotulo(`Día ${S.dia}`, r.feria ? '¡Feria de las Mareas!' : MARES[mar()] + (r.mar !== r.marAntes && mar() !== 'calma' ? `. ${Object.values(CULTIVOS).filter((q) => q.fam === mar()).map((q) => q.name).join(' y ')} crecen el doble` : '')); if (r.feria) { son('gana'); await new Promise((ok) => { Cam.plano = { t: 0, d: 1.8, x0: Cam.x, y0: Cam.y, x1: () => 1500, y1: () => 4250, fin: () => setTimeout(() => { Cam.plano = { t: 0, d: 1.5, x0: 1500, y0: 4250, x1: () => P.x, y1: () => P.y - 90, fin: ok }; }, 900) }; }); } }
    const vis = r.nuevos.filter((k) => k !== S.en_).length; if (vis) aviso(vis > 1 ? `En el horizonte hay ${vis} islas nuevas. Mira la carta.` : 'En el horizonte hay una isla nueva. Mira la carta.', 'mapa');
    if (llega && !S.nzLlega) { S.nzLlega = 1; const v = Esc.vecinos.find((q) => q.id === 'nauzet'); v.x = P.x + 210; v.y = P.y + 40; await hablan('nauzet', NAUZET.llegada, { cara: 1 }); }
    if (r.perdida) aviso('Te has perdido la feria. Ya hay otra en la carta.', 'farol'); guarda();
  } finally { ocupado = false; reiniciaMarcador(); }
}

// ---- Controles ----
const dedos = new Map(); let gesto = null, pinza = null;
function abajo(e) {
  despierta(); if (!jugando || Pausa.n || ocupado) return; dedos.set(e.pointerId, [e.clientX, e.clientY]); try { lienzo.setPointerCapture(e.pointerId); } catch { }
  if (dedos.size === 2) { soltarPalo(); if (gesto && gesto.t === 'pinta') Cam.quieta = false; gesto = null; const [a, b] = [...dedos.values()]; pinza = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: V.z }; return; }
  const [x, y] = aMundo(e.clientX, e.clientY), id = P.x < 3800 && e.clientY < V.h * .86 ? casillaEn(x, y, .12) : null, f = id && faenaDe(id); if (f) { gesto = { t: 'pinta', f, u: [x, y], x0: e.clientX, y0: e.clientY }; Cam.quieta = true; P.via = null; P.fin = null; P.palo = null; encola(id, f); return; } gesto = { t: 'toque', x0: e.clientX, y0: e.clientY, h: performance.now() };
}
const faenaDe = (id) => faena(id, arrancar ? 'arrancar' : null);
function encola(id, f) { if (faenaDe(id) !== f || P.cola.some((q) => q.id === id)) return; if (f === 'sembrar' && P.cola.filter((q) => q.a === f).length >= cuanto(S.sel)) return; P.cola.push({ id, a: f }); if (P.cola.length > 1) son('ui', 0, .35); }
function moviendo(e) {
  if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinza && dedos.size === 2) { const [a, b] = [...dedos.values()]; V.z = clamp(pinza.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinza.d, .15, .5); return; } if (!gesto) return;
  if (gesto.t === 'pinta') { const q = aMundo(e.clientX, e.clientY), d = Math.hypot(q[0] - gesto.u[0], q[1] - gesto.u[1]), n = Math.max(1, Math.ceil(d / 30)); for (let i = 1; i <= n; i++) { const id = casillaEn(gesto.u[0] + (q[0] - gesto.u[0]) * i / n, gesto.u[1] + (q[1] - gesto.u[1]) * i / n, .05); if (id) encola(id, gesto.f); } gesto.u = q; return; }
  let dx = e.clientX - gesto.x0, dy = e.clientY - gesto.y0; const d = Math.hypot(dx, dy); if (gesto.t === 'toque' && d > 11) { gesto.t = 'palo'; const p = $('#palo'); p.hidden = false; p.style.left = gesto.x0 + 'px'; p.style.top = gesto.y0 + 'px'; } if (gesto.t === 'palo') { const R = 52; if (d > R) { dx *= R / d; dy *= R / d; } if (d > R * 1.7) { gesto.x0 += (e.clientX - gesto.x0) * (1 - R * 1.7 / d); gesto.y0 += (e.clientY - gesto.y0) * (1 - R * 1.7 / d); $('#palo').style.left = gesto.x0 + 'px'; $('#palo').style.top = gesto.y0 + 'px'; } $('#palo i').style.transform = `translate(${dx}px,${dy}px)`; P.palo = { x: dx / R, y: dy / R }; }
}
const soltarPalo = () => { P.palo = null; $('#palo').hidden = true; $('#palo i').style.transform = ''; };
function arriba(e) {
  if (!dedos.delete(e.pointerId)) return; if (dedos.size < 2) pinza = null; const q = gesto; if (dedos.size) return; gesto = null; if (!q) return; if (q.t === 'pinta') { Cam.quieta = false; return; } if (q.t === 'palo') { soltarPalo(); return; } if (e.type === 'pointercancel' || Pausa.n || ocupado) return;
  const [x, y] = aMundo(q.x0, q.y0); let m = null, dm = 1e9; for (const t of tocables()) { const al = t.alto || 130, dx = x - t.x, dy = y - (t.y - al / 2), k = Math.hypot(dx / 120, dy / (al * .5 + 70)); if (k < 1 && k < dm) { dm = k; m = t; } } const [cx, cy] = [1800, 450]; if (!m && Math.hypot(x - cx, y - cy) < 430 && y < 760) m = tocables().find((t) => t.t === 'Rascar');
  if (m) { if (Math.hypot(P.x - m.x, P.y - m.y) < m.r) { alto(); m.f(); return; } const v = m.v; vePara(v ? v.x + (P.x < v.x ? -130 : 130) : m.x, m.y + (v ? 10 : 40), () => { const o = tocables().find((t) => t.t === m.t && (v ? t.v === v : Math.hypot(t.x - m.x, t.y - m.y) < 90)); if (o && Math.hypot(P.x - o.x, P.y - o.y) < o.r + 120) o.f(); }); if (v) v.quieto = 4; } else vePara(x, y); son('ui', 0, .5); salpica(x, y, 'rgba(255,248,214,.9)', 5, 60);
}
lienzo.addEventListener('pointerdown', abajo); lienzo.addEventListener('pointermove', moviendo); lienzo.addEventListener('pointerup', arriba); lienzo.addEventListener('pointercancel', arriba);
for (const n of ['pointerup', 'touchend']) window.addEventListener(n, despierta, { passive: true }); document.addEventListener('gesturestart', (e) => e.preventDefault()); document.addEventListener('touchmove', (e) => { if (!e.target.closest || !e.target.closest('.cuerpo')) e.preventDefault(); }, { passive: false }); window.addEventListener('contextmenu', (e) => e.preventDefault()); document.addEventListener('dblclick', (e) => e.preventDefault());
const teclas = new Set(); window.addEventListener('keydown', (e) => { teclas.add(e.key.toLowerCase()); if (e.key === ' ' && !Pausa.n && cerca) { cerca.f(); } teclea(); }); window.addEventListener('keyup', (e) => { teclas.delete(e.key.toLowerCase()); teclea(); });
const teclea = () => { const h = (a, b) => (teclas.has(a) || teclas.has(b) ? 1 : 0), x = h('arrowright', 'd') - h('arrowleft', 'a'), y = h('arrowdown', 's') - h('arrowup', 'w'); P.palo = jugando && (x || y) ? { x, y } : null; };
$('#brujula').onclick = () => { if (!Pausa.n && !ocupado) { son('ui'); cartaNautica(() => { apunta('usa la carta'); }); } }; $('#saco').onclick = () => { if (!Pausa.n && !ocupado) { son('ui'); bolsa(menu); } }; $('#accion').onclick = () => { if (!Pausa.n && !ocupado && cerca) { alto(); cerca.f(); } };
$('#meta').onclick = () => { if (Pausa.n || ocupado) return; const m = objetivo().m; if (m && !Cam.plano) { const x0 = Cam.x, y0 = Cam.y; Cam.plano = { t: 0, d: .7, x0, y0, x1: () => m.x, y1: () => m.y, fin: () => { Cam.plano = { t: -.8, d: .7, x0: m.x, y0: m.y, x1: () => P.x, y1: () => P.y - 90 }; } }; } else if (!m) $('#brujula').click(); };
Aviso.fallo = () => { son('mal'); aviso('Estás agotado. Come algo o duerme.', 'energia'); };
Aviso.hecho = (a) => { if (a === 'cosechar') S.cos = (S.cos || 0) + 1; if (S.paso === 1 && plantadas() >= 8) { S.paso = 2; P.cola = []; setTimeout(() => hablan('nauzet', NAUZET.regar, { cara: 1 }), 350); apunta('sembradas'); } else if (S.paso === 2 && Object.values(S.tierra).every((t) => !t.c || t.w)) { S.paso = 3; setTimeout(() => hablan('nauzet', NAUZET.rascar, { cara: 1 }), 350); apunta('regadas'); } };
Aviso.cabra = (n) => { aviso(n < 3 ? `¡Dentro! Van ${n}` : '¡Las tres! Doña Pino te espera', 'leche'); };

// ---- Menú y copia ----
function informe() { const l = S.log.map((q) => `d${q[0]} ${q[1]} (${Math.floor(q[2] / 60)}m) ${q[3]}`); return `San Borondón 2 · ${VERSION}\nDía ${S.dia}, ${S.oro} de oro, ${Math.round((S.seg || 0) / 60)} min jugados\nA bordo: ${S.bordo.map((b) => GENTE[b].name).join(', ') || 'nadie'} · Ferias: ${S.feria.hechas} (${S.feria.total} de oro)\nCosechas: ${S.cuenta.cosechas} · Leguas: ${Math.round(S.cuenta.casillas)}\n\n${l.join('\n')}\n\nLo que me ha aburrido o liado:\n`; }
async function copia(t) { try { await navigator.clipboard.writeText(t); aviso('Copiado. Pégalo donde quieras.'); } catch { const p = panel('Copia este texto'), a = nodo('textarea'); a.value = t; a.style.cssText = 'width:100%;height:220px;font:14px monospace;-webkit-user-select:text;user-select:text'; p.c.append(a); a.focus(); a.select(); } }
function menu() { const p = panel('Más'); p.c.innerHTML = `<p style="font-weight:600">Mover: arrastra el dedo por cualquier sitio.<br>Ir o hablar: toca.<br>Trabajar: pasa el dedo por los surcos.<br>Acercar: dos dedos.</p>`; p.pie.append(boton('Copiar informe de la partida', () => copia(informe()), 'v g'), boton('Volver a la portada', () => { guarda(); p.fuera(); jugando = false; $('#hud').hidden = true; portada(); }, 'g')); p.pie.append(nodo('p', '', `<small style="opacity:.7">Versión ${VERSION}</small>`)); }

// ---- Bucle ----
// Solo si el móvil no llega a 25 imágenes por segundo de forma sostenida baja la densidad un poco
const Rit = { n: 0, t: 0, malos: 0 }; function ritmo(dt) { Rit.n++; Rit.t += dt; if (Rit.t < 2) return; Rit.malos = Rit.t / Rit.n > .04 ? Rit.malos + 1 : 0; Rit.n = Rit.t = 0; if (Rit.malos >= 4 && V.tope > 2) { V.tope -= .5; Rit.malos = 0; ajusta(); apunta('baja densidad a ' + V.tope); } }
let reciente = false, cerca = null, tCerca = 0, mar0 = false;
function bucle(ahora) {
  requestAnimationFrame(bucle); const dt = Math.min(.05, (ahora - prevT) / 1000 || 0); prevT = ahora; if (!S || !Img.casa) return;
  const parado = !jugando || Pausa.n > 0 || ocupado; avanza(dt, parado);
  if (!parado) { S.seg = (S.seg || 0) + dt; if (S.paso >= 4 || (S.paso > 0 && S.t < 1130)) S.t += dt * (S.paso < 4 ? 1.6 : 3); if ((guardaEn -= dt) < 0) { guardaEn = 10; guarda(); } if (S.en_ === 'roque' && marea() !== mar0) { mar0 = marea(); mapa(); const [ox, oy] = JUNTO.roque; if (!mar0 && P.x - ox > 2540 && P.y - oy < 1130) { P.x = ox + 2520; P.y = oy + 1330; S.en = Math.max(5, S.en - 10); son('agua'); aviso('La marea te ha devuelto a la roca. −10 de energía', 'lluvia'); } else if (mar0 && P.x > 3800) aviso('Baja la marea: asoman unas piedras', 'concha'); } if (S.t >= NOCHE) { aviso('No te tienes en pie.', 'luna'); acostarse(true, true); return; }
    if (S.en_ && P.x > 4300 && !S.pisados[S.en_]) { S.pisados[S.en_] = 1; rotulo(LUGARES[S.en_].name, MARES[LUGARES[S.en_].fam]); son('gana'); apunta('pisa ' + S.en_); }
    if (S.en_ === 'niebla' && (tCerca += dt) > 2.2) { tCerca = 0; const c = Esc.cosas.filter((q) => q.t === 'campana').map((q) => Math.hypot(q.x - P.x, q.y - P.y)).sort((a, b) => a - b)[0]; if (c < 1500) son('campana', 0, clamp(1.2 - c / 1500, .08, 1)); } }
  for (const v of Esc.vecinos) { const c = con(v.id); v.nota = v.id === 'nauzet' ? (S.paso === 0 || (S.paso === 5 && !S.en_) || (S.paso === 5 && S.bordo.length) ? '!' : null) : !S.bordo.includes(v.id) ? (!c.met || cumplido(v.id) && !c.ay || c.ay && huecos() > 0 && cuanto('madera') >= MADERA ? '!' : null) : c.hablo !== S.dia ? '…' : null; }
  let o = null; if (jugando) { cerca = null; if (!parado || Pausa.n) { let d = 1; if (Math.hypot(P.x - 1290, P.y - 1790) > 380) reciente = false; for (const t of tocables()) { const q = Math.hypot(t.x - P.x, t.y - P.y) / t.r; if (q < d && !(reciente && t.t === 'Dormir')) { d = q; cerca = t; } } } o = objetivo(); marcador(o, dt); for (const v of Esc.vecinos) v.marca = !!(o.m && Math.abs(o.m.x - v.x) < 2 && Math.abs(o.m.y - v.y) < 2); const enCampo = P.x < 3800 && P.y > 1700; barraSemillas(S.paso > 0 && enCampo, arrancar, (k) => { son('ui'); if (k) { S.sel = k; arrancar = false; } else { arrancar = !arrancar; if (arrancar) aviso('Pasa el dedo por lo que quieras arrancar', 'azada'); } }); botonAccion(parado ? null : cerca); $('#hud').style.opacity = Pausa.n ? .25 : 1; $('#hud').style.pointerEvents = Pausa.n ? 'none' : ''; }
  if (document.querySelector('.feria,.noche') || (!jugando && !$('#titulo').hidden)) return; // tapado entero: no se pinta debajo
  ritmo(dt); dibuja(o && o.m && !Pausa.n && !ocupado && !Cam.plano ? [o.m] : []);
}
async function empieza(sigue) {
  despierta(); const g = sigue && lee(); if (g) usar(g); else { nueva(); S.log = []; } for (const id in S.gente) S.gente[id].hablo = S.gente[id].hablo || 0; P.x = S.pos ? S.pos[0] : 1330; P.y = S.pos ? S.pos[1] : 1790; alto(); await monta(); if (g && Esc.M && !Esc.M.ok(P.x, P.y)) { P.x = 1300; P.y = 1780; } Cam.x = P.x; Cam.y = P.y - 90; mar0 = marea(); jugando = true; prevT = performance.now(); $('#titulo').style.opacity = 0; setTimeout(() => { $('#titulo').hidden = true; }, 500); $('#hud').hidden = false; reiniciaMarcador(); const s = $('#saco').getBoundingClientRect(); Esc.saco = [s.left + s.width / 2, s.top + s.height / 2]; guarda();
  if (!g) { const j = [1800, 480]; Cam.x = j[0]; Cam.y = j[1]; Cam.plano = { t: -1.6, d: 3, x0: j[0], y0: j[1], x1: () => P.x, y1: () => P.y - 90 }; setTimeout(() => son('ballena'), 500); }
}
function portada() {
  const g = lee(), b = $('#tBotones'); $('#titulo').hidden = false; $('#titulo').style.opacity = 1; b.innerHTML = ''; const listo = () => { if (g) b.append(boton(`Seguir · día ${g.dia}`, () => empieza(true), 'v g'), boton('Empezar de nuevo', async () => { if (await pregunta('¿Borrar la partida?', '<p>Se pierde la de este prototipo. La del primer juego no se toca.</p>', ['Volver', 'Empezar de nuevo']) === 1) empieza(false); }, 'g')); else b.append(boton('Empezar', () => empieza(false), 'v g')); }; if (portada.ok) return listo();
  const e = nodo('p', '', 'Cargando…'); e.style.cssText = 'text-align:center;color:#fff;text-shadow:0 2px 4px #123'; b.append(e); let n = 0; const tot = BASE.length + 10, uno = () => { e.textContent = `Cargando ${Math.min(100, Math.round(++n / tot * 100))} %`; }; Promise.all([cargaEstilo(uno), ...BASE.map((k) => carga(k).then(uno))]).then(() => { Tapas.casa = Tapas.casa || recorta('casa'); const ar = ([w, h]) => w / 3 / (h / 4); Esc.arCara = ar(medidas.retratos); Esc.arCliente = ar(medidas.clientes); portada.ok = 1; e.remove(); listo(); }).catch(() => { e.innerHTML = 'No se han podido cargar las imágenes.'; b.append(boton('Reintentar', () => location.reload(), 'v g')); });
}
async function sinConexion() {
  const e = $('#tEstado'), di = (t) => { e.textContent = t; }; di('Versión ' + VERSION); if (!('serviceWorker' in navigator) || location.protocol === 'file:') return; const listo = async () => { for (const k of await caches.keys()) if (k === 'sbproto-' + VERSION && (await (await caches.open(k)).keys()).length > 20) return true; return false; };
  navigator.serviceWorker.addEventListener('message', (m) => { if (!m.data) return; if (m.data.sb === 'baja') di(`Guardando para jugar sin conexión: ${m.data.n} de ${m.data.de}`); if (m.data.sb === 'listo') di(`Listo para jugar sin conexión · versión ${VERSION}`); });
  if (await listo() && navigator.serviceWorker.controller) di(`Listo para jugar sin conexión · versión ${VERSION}`); try { const r = await navigator.serviceWorker.register('sw.js'); r.update().catch(() => { }); await navigator.serviceWorker.ready; if (await listo()) di(`Listo para jugar sin conexión · versión ${VERSION}`); let v = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (v && !jugando) location.reload(); v = true; }); } catch { if (!(await listo().catch(() => false))) di(`Versión ${VERSION}. Aún no se ha guardado: abre el juego con conexión.`); } if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
}
window.addEventListener('resize', () => { ajusta(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { guarda(); dedos.clear(); gesto = null; pinza = null; soltarPalo(); Cam.quieta = false; } else { prevT = performance.now(); despierta(); } }); window.addEventListener('pagehide', guarda);
$('#saco').innerHTML = ic('semilla'); if (/[?&]sa/.test(location.search)) { document.documentElement.style.setProperty('--st', '62px'); document.documentElement.style.setProperty('--sb', '34px'); }
setTimeout(ajusta, 60); ajusta(); portada(); if (!/[?&]dev/.test(location.search)) sinConexion(); requestAnimationFrame(bucle);
if (/[?&]dev/.test(location.search)) window.SB = { get S() { return S; }, P, Cam, V, Esc, Pausa, Img, irADormir, acostarse, feriar, charla, tocables, objetivo, mapa, monta, empieza, guarda, vePara, centro, dibuja, avanza, get ocupado() { return ocupado; }, faena, encola, dar, puerta: ISLAS.mediodia.corral.puerta.map((v, i) => v + JUNTO.mediodia[i]), cofre: ISLAS.roque.sitio.cofre.map((v, i) => v + JUNTO.roque[i]), R: { hayFeria, cumplido, rumbo, ruta, consejo } };
