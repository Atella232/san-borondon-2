// La Feria de las Mareas: aguantar el precio mirando la cara del cliente
import { S, ficha, vendible, cuanto, cliente, oferta, cerrar, acabaFeria, SEG_FERIA, mejorar, comprar } from './reglas.js';
import { TRATOS, ENFADOS, MEJORAS, CULTIVOS } from './contenido.js';
import { $, nodo, ic, panel, boton, Pausa, aviso } from './interfaz.js';
import { son, ambiente } from './sonido.js';
import { Esc } from './mundo.js';
const azarDe = (l) => l[Math.floor(Math.random() * l.length)];
const eligeGenero = () => new Promise((ok) => {
  let elegido = null; const fuera = new Set(), p = panel('¿Qué sacas al puesto?', { alCerrar: () => ok(elegido) }), ks = Object.keys(S.inv).filter(vendible), r = nodo('div', 'rej'); if (!ks.length) { p.c.append(nodo('p', '', 'No tienes nada que vender. Cosecha algo y vuelve: la feria aguanta hasta la noche.')); return; }
  p.c.append(nodo('p', '', 'Sube el precio mientras aguantes. Si el cliente **tiembla**, cierra ya o se va.'.replace(/\*\*(.+?)\*\*/, '<b>$1</b>'))); p.c.lastChild.style.marginBottom = '9px'; for (const k of ks) { const b = nodo('button', 'si', ic(k) + `<b>${S.inv[k]}</b>`); b.setAttribute('aria-label', ficha(k).name); b.onclick = () => { son('ui'); if (fuera.has(k)) fuera.delete(k); else fuera.add(k); b.className = fuera.has(k) ? '' : 'si'; b.style.opacity = fuera.has(k) ? .45 : 1; }; r.append(b); } p.c.append(r);
  p.pie.append(boton('Abrir el puesto', () => { const m = ks.filter((k) => !fuera.has(k)); if (!m.length) return aviso('Deja al menos una cosa.'); elegido = m; p.fuera(); }, 'v g'));
});
export async function jugarFeria() {
  const mesa = await eligeGenero(); if (!mesa) return false; Pausa.n++; ambiente.tema = 'feria';
  const v = nodo('div', 'feria'), ar = nodo('div', 'fArriba', `<span></span><span></span>`), [sT, sO] = ar.children, cl = nodo('div', 'cliente'), bo = nodo('div', 'bocadillo'), me = nodo('div', 'mesa'), tr = nodo('button', 'trato', '¡Trato!'); cl.style.setProperty('--ar', Esc.arCliente || .95); bo.hidden = true; v.append(ar, cl, bo, me, tr); $('#capa').append(v);
  const de = { oro: 0, tratos: 0, idos: 0, racha: 0, mejor: 0 }; let resto = SEG_FERIA, c = null, fase = 'viene', t = 0, prev = performance.now(), ult = -1, acabado;
  const pintaMesa = () => { me.innerHTML = mesa.filter((k) => cuanto(k)).slice(0, 12).map((k) => `<span>${ic(k)}<b>${cuanto(k)}</b></span>`).join(''); }; pintaMesa();
  const pose = (malo) => { cl.style.backgroundPosition = `${(c.cara % 3) * 50}% ${(Math.floor(c.cara / 3) + (malo ? 2 : 0)) * 33.333}%`; };
  const entra = () => { c = cliente(mesa); if (!c) { acaba(); return; } if (c.cara === ult) c.cara = (c.cara + 1) % 6; ult = c.cara; cl.style.transition = 'none'; cl.className = 'cliente'; pose(false); void cl.offsetWidth; cl.style.transition = ''; cl.classList.add('ahi'); fase = 'viene'; t = 0; tr.disabled = true; };
  const sale = (txt, malo) => { fase = 'sale'; t = 0; tr.disabled = true; cl.classList.remove('duda'); if (malo) pose(true); bo.className = 'bocadillo txt'; bo.innerHTML = `<b>${txt}</b>`; setTimeout(() => { cl.className = 'cliente fuera'; bo.hidden = true; }, malo ? 700 : 480); };
  const acaba = () => { if (acabado) { const f = acabado; acabado = null; f(); } };
  tr.addEventListener('pointerdown', (e) => { e.preventDefault(); if (fase !== 'regatea') return; const q = c.t / c.T, p = cerrar(c); if (!p) return; de.tratos++; de.racha = q > .42 ? de.racha + 1 : 0; de.mejor = Math.max(de.mejor, p); const prop = de.racha >= 3 ? 5 * (de.racha - 2) : 0; S.oro += prop; S.feria.total += prop; de.oro += p + prop; son('oro', Math.min(10, de.racha * 2)); const g = nodo('div', 'gana', `+${p + prop}${prop ? ` <small style="font-size:20px">racha ×${de.racha}</small>` : ''}`); v.append(g); setTimeout(() => g.remove(), 1100); pintaMesa(); sale(azarDe(TRATOS), false); });
  await new Promise((ok) => {
    acabado = ok; entra(); const paso = (ahora) => {
      if (!acabado) return; const dt = Math.min(.05, (ahora - prev) / 1000); prev = ahora; if (document.hidden) { requestAnimationFrame(paso); return; } resto -= dt; t += dt; sT.textContent = `${Math.max(0, Math.ceil(resto))} s`; sO.innerHTML = ic('oro') + de.oro;
      if (fase === 'viene' && t > .36) { fase = 'regatea'; bo.hidden = false; bo.className = 'bocadillo'; bo.innerHTML = `${ic(c.k)} × ${c.n}<b></b>`; tr.disabled = false; son('habla', c.cara * 2 - 5); }
      else if (fase === 'regatea') { c.t += dt; const q = c.t / c.T; bo.lastChild.textContent = oferta(c); bo.lastChild.style.color = q > c.lim - .16 ? '#c2371b' : '#2f7d1e'; cl.classList.toggle('duda', q > c.lim - .16); if (q > c.lim) { de.idos++; de.racha = 0; son('mal'); sale(azarDe(ENFADOS), true); } }
      else if (fase === 'sale' && t > .95) { if (resto <= 0) return acaba(); entra(); } if (resto <= 0 && fase !== 'sale') { if (fase === 'viene') return acaba(); if (resto < -6) return acaba(); } requestAnimationFrame(paso);
    }; requestAnimationFrame(paso);
  });
  tr.disabled = true; acabaFeria(); son('gana'); await new Promise((ok) => setTimeout(ok, 500)); await tienda(de); ambiente.tema = null; Pausa.n--; v.remove(); return de;
}
const tienda = (de) => new Promise((ok) => {
  const p = panel(`+${de.oro} de oro`, { alCerrar: ok }); const pinta = () => {
    p.c.innerHTML = `<p>${de.tratos} ${de.tratos === 1 ? 'trato' : 'tratos'}${de.idos ? ` · ${de.idos} se ${de.idos === 1 ? 'fue' : 'fueron'} con las manos vacías` : ' · nadie se fue enfadado'}. Mejor venta: ${de.mejor}.</p>`; p.c.append(nodo('h3', '', `Los barcos también venden. Tienes ${S.oro} de oro.`));
    const ico = { regadera: 'regadera', hueco: 'casa', catalejo: 'catalejo', concha: 'caracola' }; for (const k in MEJORAS) { const m = MEJORAS[k], l = nodo('div', 'fila', ic(ico[k]) + `<p>${m.name}<small>${m.txt}</small></p>`), b = boton(S.mejoras[k] ? 'Tuyo' : ic('oro') + m.precio, () => { if (mejorar(k)) { son('gana'); pinta(); } }, 'p v'); b.disabled = !!S.mejoras[k] || S.oro < m.precio; l.append(b); p.c.append(l); }
    const l = nodo('div', 'fila', ic('s_name') + `<p>3 semillas de ñame<small>Maduro tira el doble al oeste.</small></p>`), b = boton(ic('oro') + CULTIVOS.name.semilla * 3, () => { if (comprar('name', 3)) { son('coge'); pinta(); } }, 'p v'); b.disabled = S.oro < CULTIVOS.name.semilla * 3; l.append(b); p.c.append(l); p.pie.innerHTML = ''; p.pie.append(boton('Volver a la isla', () => p.fuera(), 'v g'));
  }; pinta();
});
