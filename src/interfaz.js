// Paneles, conversaciones, carta, noche y marcador
import { S, ficha, base, cuanto, comer, vender, vendible, precioCajon, comprar, semillas, rumbo, tirones, ruta, consejo, feria, hayFeria, diasFeria, nombreRumbo, silbar, mar, maxEn, salar } from './reglas.js';
import { FAM, MARES, CULTIVOS, LUGARES, GENTE, LIMITE } from './contenido.js';
import { Img, icono } from './arte.js';
import { ICONOS } from './datos.js';
import { son, opc, guardaOpc } from './sonido.js';
import { Esc } from './mundo.js';

export const $ = (q) => document.querySelector(q);
export function nodo(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
export function ic(k) { // icono de cualquier objeto: semillas y conservas llevan el cultivo encima
  const uno = (n, dentro = '') => { const i = Math.max(0, ICONOS.indexOf(n)); return `<i class="ic" style="background-position:${(i % 6) * 20}% ${Math.floor(i / 6) * 20}%">${dentro}</i>`; };
  if (k.startsWith('s_')) return uno('semilla', uno(k.slice(2))); if (k.startsWith('c_')) return uno('conserva', uno(k.slice(2))); return uno(k);
}
export const Pausa = { n: 0 }; const capa = () => $('#capa');
export function aviso(txt, k) { const a = nodo('div', 'aviso', (k ? ic(k) : '') + `<span>${txt}</span>`), c = $('#avisos'); c.append(a); while (c.children.length > 3) c.firstChild.remove(); setTimeout(() => { a.style.transition = 'opacity .4s'; a.style.opacity = 0; setTimeout(() => a.remove(), 420); }, 2300 + txt.length * 22); }
export function rotulo(t, s) { const r = nodo('div', 'rotulo', `<b>${t}</b><span>${s || ''}</span>`); capa().append(r); setTimeout(() => r.remove(), 3600); }
export const fundido = (a) => new Promise((ok) => { $('#fundido').style.opacity = a; setTimeout(ok, 360); });
export function panel(titulo, { cierra = true, alCerrar } = {}) {
  Pausa.n++; const v = nodo('div', 'velo'), m = nodo('div', 'marco'), c = nodo('div', 'cuerpo'), pie = nodo('div', 'pie'); if (titulo) m.append(nodo('h2', '', titulo)); m.append(c, pie); v.append(m); capa().append(v);
  const p = { v, m, c, pie, abierto: true, fuera() { if (!p.abierto) return; p.abierto = false; Pausa.n--; v.remove(); alCerrar && alCerrar(); } };
  if (cierra) { const x = nodo('button', 'x', '✕'); x.setAttribute('aria-label', 'Cerrar'); x.onclick = () => { son('ui'); p.fuera(); }; m.append(x); v.addEventListener('click', (e) => { if (e.target === v) p.fuera(); }); } return p;
}
export function boton(txt, f, cls = '') { const b = nodo('button', 'b ' + cls, txt); b.onclick = () => { son('ui'); f(b); }; return b; }
export const pregunta = (titulo, html, ops) => new Promise((ok) => { const p = panel(titulo, { cierra: false }); p.c.innerHTML = html; ops.forEach((o, i) => p.pie.append(boton(o, () => { p.fuera(); ok(i); }, 'g' + (i === 0 ? ' v' : '')))); });
const marcado = (t) => t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const FILA = { nauzet: 0, naira: 1, ubay: 2, pino: 3 }, VOZ = { nauzet: -8, naira: 4, ubay: -3, pino: 1 };
export function hablan(quien, lineas, { cara = 0, ops } = {}) {
  return new Promise((ok) => {
    Pausa.n++; const g = GENTE[quien], v = nodo('div', 'charla'), f = nodo('div', 'cara'), m = nodo('div', 'marco'), t = nodo('div', 'texto'), s = nodo('span', 'sigue', '▼'); f.style.setProperty('--ar', Esc.arCara || .83); m.append(nodo('div', 'nombre', `${g.name} <small>· ${g.role}</small>`), t, s); v.append(f, m); capa().append(v); let i = 0, n = 0, reloj = 0, listo = false, desde = 0;
    const pinta = () => { const l = lineas[i], q = typeof cara === 'function' ? cara(l, i) : cara; f.style.backgroundPosition = `${q * 50}% ${FILA[quien] * 33.333}%`; t.innerHTML = marcado(l); listo = false; s.hidden = true; desde = performance.now(); const w = document.createTreeWalker(t, 4), tx = []; while (w.nextNode()) tx.push([w.currentNode, w.currentNode.data]); const tot = tx.reduce((a, q2) => a + q2[1].length, 0); n = 0; clearInterval(reloj); reloj = setInterval(() => { n += 2; let r = n; for (const [no, d] of tx) { no.data = d.slice(0, Math.max(0, r)); r -= d.length; } if (n % 6 === 0) son('habla', VOZ[quien]); if (n >= tot) fin(); }, 26); t._todo = () => { for (const [no, d] of tx) no.data = d; }; };
    const fin = () => { clearInterval(reloj); t._todo(); listo = true; const ult = i === lineas.length - 1; s.hidden = ult && !!ops; if (ult && ops && !m.querySelector('.pie')) { const p = nodo('div', 'pie'); ops.forEach((o, k) => p.append(boton(o, () => cierra(k), k === 0 ? 'v' : ''))); m.append(p); } };
    const cierra = (r) => { clearInterval(reloj); Pausa.n--; v.remove(); ok(r); };
    v.addEventListener('click', (e) => { if (e.target.closest('button')) return; if (!listo) { if (performance.now() - desde > 120) fin(); return; } if (i < lineas.length - 1) { i++; son('ui'); pinta(); } else if (!ops) cierra(0); }); pinta();
  });
}
// ---- Bolsa ----
export function bolsa(alMenu) {
  const p = panel('Bolsa'); const pinta = (sel) => {
    p.c.innerHTML = ''; p.pie.innerHTML = ''; const ks = Object.keys(S.inv); if (!ks.length) p.c.append(nodo('p', '', 'Vacía. De momento.')); const r = nodo('div', 'rej'); for (const k of ks) { const b = nodo('button', k === sel ? 'si' : '', ic(k) + `<b>${S.inv[k]}</b>`); b.setAttribute('aria-label', ficha(k).name); b.onclick = () => { son('ui'); pinta(k); }; r.append(b); } p.c.append(r);
    if (sel && cuanto(sel)) { const f = ficha(sel), q = f.cultivo && CULTIVOS[f.cultivo]; p.c.append(nodo('div', 'consejo', `<b>${f.name}</b>${q ? ` · tira al ${FAM[q.fam].rumbo}` : ''}<br><span style="font-weight:600;font-size:14px">${q ? q.txt + ' ' : ''}${f.e ? `Comerlo da ${f.e} de energía. ` : ''}${vendible(sel) ? `En el cajón, ${precioCajon(sel)} de oro. En la feria, desde ${f.precio}.` : ''}</span>`)); p.c.lastChild.style.marginTop = '10px'; if (f.e) { const b = boton(`Comer (+${f.e} energía)`, () => { const e = comer(sel); if (e) { son('come'); aviso(`+${e} de energía`, 'energia'); } else aviso('No tienes hambre.'); pinta(cuanto(sel) ? sel : null); }, 'v'); if (S.en >= maxEn()) b.disabled = true; p.pie.append(b); } if (f.tipo === 'semilla') p.pie.append(boton('Plantar esta', () => { S.sel = sel; p.fuera(); }, 'v')); }
    const o = nodo('div', '', ''); o.style.cssText = 'display:flex;gap:7px;justify-content:space-between'; o.append(boton(opc.musica ? 'Música: sí' : 'Música: no', () => { opc.musica = !opc.musica; guardaOpc(); pinta(sel); }, 'p'), boton(opc.sonido ? 'Sonido: sí' : 'Sonido: no', () => { opc.sonido = !opc.sonido; guardaOpc(); pinta(sel); }, 'p'), boton('Más', () => { p.fuera(); alMenu(); }, 'p')); p.pie.append(o);
  }; pinta(S.sel);
}
// ---- Comercio de casa ----
export function comercio(pest = 'vender') {
  const p = panel(''); const h = nodo('div'); h.style.cssText = 'display:flex;gap:7px;padding-right:38px;margin-bottom:5px'; p.m.prepend(h);
  const pinta = () => {
    h.innerHTML = ''; h.append(boton('Vender', () => { pest = 'vender'; pinta(); }, pest === 'vender' ? 'p v' : 'p'), boton('Semillas', () => { pest = 'comprar'; pinta(); }, pest === 'comprar' ? 'p v' : 'p'), nodo('span', 'fam', ic('oro') + `<b style="font-size:18px">${S.oro}</b>`)); h.lastChild.style.marginLeft = 'auto'; p.c.innerHTML = ''; p.pie.innerHTML = '';
    if (pest === 'vender') { const ks = Object.keys(S.inv).filter(vendible); if (!ks.length) p.c.append(nodo('p', '', 'Nada que vender todavía.')); for (const k of ks) { const f = ficha(k), l = nodo('div', 'fila', ic(k) + `<p>${f.name} × ${S.inv[k]}<small>${precioCajon(k)} de oro cada una</small></p>`); l.append(boton('1', () => { son('oro'); vender(k, 1); pinta(); }, 'p'), boton('Todo', () => { son('oro', 2); vender(k, 999); pinta(); }, 'p v')); p.c.append(l); } if (ks.length) p.pie.append(nodo('p', 'consejo', `El cajón paga la mitad. En la feria pagan entero y más${diasFeria() ? `, y ${diasFeria() === 1 ? 'es mañana' : `faltan ${diasFeria()} días`}` : ''}.`)); }
    else for (const c of semillas()) { const q = CULTIVOS[c], l = nodo('div', 'fila', ic('s_' + c) + `<p>${q.name} <span class="fam">${ic(q.fam)}${FAM[q.fam].rumbo}</span><small>${q.semilla} de oro · ${q.dias} días${q.re ? ` y cada ${q.re}` : ''}. ${q.txt}</small></p>`), v = (n) => { const b = boton('' + n, () => { if (comprar(c, n)) { son('coge'); S.sel = 's_' + c; pinta(); } else { son('mal'); aviso('No te llega el oro.'); } }, 'p' + (n > 1 ? ' v' : '')); if (S.oro < q.semilla * n) b.disabled = true; return b; }; l.append(v(1), v(5)); p.c.append(l); }
  }; pinta();
}
export function salmuera() { return new Promise((ok) => { const p = panel('¿Qué ponemos en sal?', { alCerrar: () => ok(false) }), ks = Object.keys(S.inv).filter((k) => CULTIVOS[k]); p.c.append(nodo('p', '', S.salmuera ? `Hoy ya hay ${S.salmuera.n} en el barreño.` : 'Hasta ocho por noche. Por la mañana valen casi el doble.')); if (!S.salmuera) for (const k of ks) { const l = nodo('div', 'fila', ic(k) + `<p>${CULTIVOS[k].name} × ${S.inv[k]}</p>`); l.append(boton('A la sal', () => { salar(k, 8); son('agua'); p.fuera(); }, 'p v')); p.c.append(l); } }); }
// ---- Carta ----
const TAM = 1000, aCarta = (x, y) => [TAM / 2 + x / (LIMITE + 2) * TAM / 2, TAM / 2 + y / (LIMITE + 2) * TAM / 2];
function pintaCarta(c) {
  const g = c.getContext('2d'); g.clearRect(0, 0, TAM, TAM); if (Img.carta) g.drawImage(Img.carta, 0, 0, TAM, TAM); const txt = (t, x, y, s = 34, col = '#4a2c1a') => { g.font = `800 ${s}px ui-rounded,system-ui,sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = 'rgba(255,246,222,.92)'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
  g.strokeStyle = 'rgba(120,70,40,.5)'; g.lineWidth = 4; g.setLineDash([4, 12]); g.beginPath(); S.ruta.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...aCarta(...q))); g.stroke(); g.setLineDash([]);
  for (const k in LUGARES) { const l = LUGARES[k]; if (!S.vistos[k]) continue; const [x, y] = aCarta(l.x, l.y), im = Img[k + '-mini'], h = 150, w = im ? h * im.width / im.height : 100; if (im) { g.globalAlpha = S.pisados[k] ? 1 : .8; g.drawImage(im, x - w / 2, y - h / 2, w, h); g.globalAlpha = 1; } txt(S.pisados[k] ? l.name : '¿…?', x, y + h / 2 + 28); if (S.meta === k) aro(x, y); }
  const f = feria(), [fx, fy] = aCarta(f.x, f.y); g.fillStyle = 'rgba(224,120,40,.16)'; g.strokeStyle = 'rgba(180,70,20,.65)'; g.lineWidth = 5; g.setLineDash([14, 9]); g.beginPath(); g.arc(fx, fy, f.r / (LIMITE + 2) * TAM / 2, 0, 7); g.fill(); g.stroke(); g.setLineDash([]); icono(g, 'farol', fx, fy - 10, 92); txt(`Feria · día ${f.dia}`, fx, fy + 66, 32, '#9c3a14'); if (S.meta === 'feria') aro(fx, fy);
  function aro(x, y) { g.strokeStyle = '#c2371b'; g.lineWidth = 9; g.beginPath(); g.arc(x, y, 92, 0, 7); g.stroke(); }
  const r = rumbo(), [x, y] = aCarta(S.mar.x, S.mar.y); if (r.leguas) { const q = ruta(), [a, b] = aCarta(q.x, q.y), [a2, b2] = aCarta(S.mar.x + r.x * 40, S.mar.y + r.y * 40); g.strokeStyle = 'rgba(200,60,30,.35)'; g.lineWidth = 5; g.setLineDash([3, 14]); g.beginPath(); g.moveTo(x, y); g.lineTo(a2, b2); g.stroke(); g.setLineDash([]); g.strokeStyle = '#c2371b'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(a, b); g.stroke(); g.beginPath(); g.arc(a, b, 15, 0, 7); g.fillStyle = '#fff3d6'; g.fill(); g.stroke(); }
  const im = Img['casa-mini']; if (im) { const h = 104, w = h * im.width / im.height; g.drawImage(im, x - w / 2, y - h / 2, w, h); } g.fillStyle = '#c2371b'; g.beginPath(); g.moveTo(x - 13, y - 82); g.lineTo(x + 13, y - 82); g.lineTo(x, y - 58); g.fill();
}
export function cartaNautica(alCambiar) {
  const p = panel('Carta de navegación'), d = nodo('div', 'carta'), c = nodo('canvas'); c.width = c.height = TAM; d.append(c); const info = nodo('div'); p.c.append(d, info);
  const pinta = () => {
    pintaCarta(c); const r = rumbo(), t = tirones(), mx = Math.max(6, ...Object.values(t)), q = ruta(), a = consejo(); info.innerHTML = `<div class="barras">${['fuego', 'lluvia', 'sol', 'bruma'].map((f) => `<span>${ic(f)}${FAM[f].rumbo}<i class="q"><u style="width:${t[f] / mx * 100}%;background:${FAM[f].color}"></u></i></span>`).join('')}</div>`;
    const m = a ? `<b>${S.meta === 'feria' ? 'Rumbo a la feria' : 'Rumbo a ' + (S.pisados[S.meta] ? LUGARES[S.meta].name : 'esa isla')}.</b> ${a.t}` : 'Toca una isla o el farol para marcar tu destino.'; info.append(nodo('div', 'consejo', m + `<br><span style="font-weight:600;font-size:14px">${r.silbo ? 'Has silbado: ' : ''}${r.leguas ? `Esta noche: ${q.lugar && S.vistos[q.lugar] ? (S.pisados[q.lugar] ? LUGARES[q.lugar].name : 'tierra a la vista') : `${Math.round(r.leguas)} leguas al ${nombreRumbo(r.x, r.y)}`}.` : 'Esta noche no se moverá: no hay nada plantado que tire.'}</span>`));
    p.pie.innerHTML = ''; if (a && !a.ok && S.silbos && !S.silbo) { const z = S.meta === 'feria' ? feria() : LUGARES[S.meta]; p.pie.append(boton('Silbar: que vaya derecha esta noche', () => { if (silbar(z.x - S.mar.x, z.y - S.mar.y)) { son('silbo'); setTimeout(() => son('ballena'), 700); aviso('Jasconia te ha entendido.', 'caracola'); alCambiar && alCambiar('silbo'); pinta(); } }, 'v')); }
  };
  c.addEventListener('click', (e) => { const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * TAM, y = (e.clientY - b.top) / b.height * TAM; let m = null, dm = 120; for (const k in LUGARES) if (S.vistos[k]) { const [a, z] = aCarta(LUGARES[k].x, LUGARES[k].y), w = Math.hypot(a - x, z - y); if (w < dm) { dm = w; m = k; } } const f = feria(), [a, z] = aCarta(f.x, f.y); if (Math.hypot(a - x, z - y) < dm) m = 'feria'; if (m) { S.meta = S.meta === m ? null : m; son('ui'); alCambiar && alCambiar(); pinta(); } }); pinta();
}
// ---- Noche ----
export function cineNoche(r) {
  return new Promise((ok) => {
    Pausa.n++; const v = nodo('div', 'noche'), dir = r.leguas ? nombreRumbo(r.hasta.x - r.desde.x, r.hasta.y - r.desde.y) : ''; v.append(nodo('div', 'n1', `Noche ${r.dia}<small>${r.leguas ? `Jasconia nada ${String(r.leguas).replace('.', ',')} leguas al ${dir}` : 'Jasconia duerme en el sitio'}</small>`)); if (r.leguas) v.append(nodo('div', 'avance', `<i>${ic('brujula')}</i>`));
    const l = []; if (r.desmayo) l.push('Te has dormido de pie. Mañana lo notarás.'); if (r.maduras) l.push(`${r.maduras} ${r.maduras > 1 ? 'plantas están listas' : 'planta está lista'} para cosechar.`); if (r.setas) l.push(`${r.setas > 1 ? `Han salido ${r.setas} setas nuevas` : 'Ha salido una seta nueva'} por su cuenta.`); if (r.sal) l.push(`Naira ha puesto en sal ${r.sal.n} de ${CULTIVOS[r.sal.k].name.toLowerCase()}.`); if (r.leche) l.push('Doña Pino te deja dos litros de leche.'); if (r.llueve) l.push('Llueve. Hoy se riega solo.'); if (r.feria) l.push('Se oyen barcos. Muchos.'); else if (r.lugar && r.lugar !== r.de) l.push('Huele a tierra.');
    const n = nodo('div', 'n2'); l.slice(0, 4).forEach((t, i) => { const p = nodo('p', '', t); p.style.animationDelay = 1 + i * .65 + 's'; n.append(p); }); v.append(n); capa().append(v); son('dormir'); setTimeout(() => son('ballena'), 900); let ido = false; const fin = async () => { if (ido) return; ido = true; await fundido(1); Pausa.n--; v.remove(); ok(); }, reloj = setTimeout(fin, 4200 + l.length * 550); v.addEventListener('click', () => { if (v._t && performance.now() - v._t > 700) { clearTimeout(reloj); fin(); } }); v._t = performance.now();
  });
}
// ---- Marcador ----
const Hud = {}; const pon = (id, k, f) => { if (Hud[id] !== k) { Hud[id] = k; f(k); } };
export const hora = (t) => `${Math.floor(t / 60) % 24}:${String(Math.floor(t % 60 / 10) * 10).padStart(2, '0')}`;
export function marcador(obj, dt) {
  pon('dia', S.dia, (v) => { $('#hDia').textContent = 'Día ' + v; }); pon('hora', hora(S.t), (v) => { $('#hHora').textContent = v; }); pon('oro', S.oro, (v) => { $('#hOro').innerHTML = ic('oro') + v; }); pon('en', Math.ceil(S.en), (v) => { $('#hEn u').style.width = v / maxEn() * 100 + '%'; $('#hEn').className = v < 22 ? 'poca' : ''; });
  const r = rumbo(); Hud.a = Hud.a || 0; const T = Esc.T; if (r.leguas) { const obj2 = Math.atan2(r.x, -r.y); let d = obj2 - Hud.a; d = Math.atan2(Math.sin(d), Math.cos(d)); Hud.v = (Hud.v || 0) * .9 + d * .028; Hud.a += Hud.v + Math.sin(T * 1.7) * .0016; } else Hud.a += Math.sin(T * .6) * .008; $('#aguja').style.transform = `translate(-50%,-50%) rotate(${Hud.a.toFixed(3)}rad)`; $('#aguja').style.opacity = r.leguas ? 1 : .35;
  pon('rumbo', r.leguas ? `${Math.round(r.leguas)} leguas` : 'sin rumbo', (v) => { $('#hRumbo').textContent = v; }); pon('meta', obj ? obj.t : '', (v) => { $('#meta').hidden = !v; $('#meta').innerHTML = v; });
}
export function barraSemillas(ve, arr, alTocar) {
  const ks = ve ? Object.keys(S.inv).filter((k) => k.startsWith('s_')) : [], hay = ve && Object.values(S.tierra).some((t) => t.c); pon('sem', ks.map((k) => k + S.inv[k]).join() + S.sel + arr + hay, () => { const c = $('#semillas'); c.innerHTML = ''; if (hay && S.dia > 1) { const b = nodo('button', 'chip arr' + (arr ? ' si' : ''), ic('azada')); b.setAttribute('aria-label', 'Arrancar'); b.onclick = () => alTocar(null); c.append(b); } for (const k of ks.slice(0, 7)) { const b = nodo('button', 'chip' + (S.sel === k && !arr ? ' si' : ''), ic(base(k)) + `<b>${S.inv[k]}</b>`); b.setAttribute('aria-label', ficha(k).name); b.onclick = () => alTocar(k); c.append(b); } });
}
export function botonAccion(a) { pon('acc', a ? a.ic + a.t : '', (v) => { const b = $('#accion'); b.hidden = !v; if (v) { b.innerHTML = ic(a.ic) + `<span>${a.t}</span>`; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; } }); }
export const reiniciaMarcador = () => { for (const k in Hud) delete Hud[k]; };
