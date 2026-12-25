// Carga de imágenes y dibujo de piezas. Las posiciones van siempre en unidades de mundo.
import { ISLAS, ANCHO, ALTO } from './islas.js';
import { ATLAS, ICONOS, VERSION } from './datos.js';
export const K = .85, Img = {}, Tapas = {};
const enCurso = {};
async function baja(n) { // la cobertura falla: se reintenta
  for (let i = 0; ; i++) try { const r = await fetch(`img/${n}.webp?v=${VERSION}`); if (!r.ok) throw new Error(n + ' ' + r.status); return await r.blob(); } catch (e) { if (i >= 4) throw e; await new Promise((ok) => setTimeout(ok, 400 * (i + 1))); }
}
export function carga(n) {
  if (Img[n]) return Promise.resolve(Img[n]); if (enCurso[n]) return enCurso[n];
  return enCurso[n] = (async () => { const b = await baja(n); let im; try { im = await createImageBitmap(b); } catch { im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); } delete enCurso[n]; return Img[n] = im; })().catch((e) => { delete enCurso[n]; throw e; });
}
// Los fondos y botones de la hoja de estilo se bajan igual, con reintento, y se enganchan ya en memoria
export async function cargaEstilo(alUno) {
  const h = document.querySelector('style'), l = [...new Set([...h.textContent.matchAll(/url\(img\/([\w-]+)\.webp\)/g)].map((m) => m[1]))], u = {}; await Promise.all(l.map(async (n) => { const b = await baja(n); u[n] = URL.createObjectURL(b); const i = new Image(); i.src = u[n]; await i.decode().catch(() => { }); medidas[n] = [i.naturalWidth, i.naturalHeight]; alUno(); }));
  h.textContent = h.textContent.replace(/url\(img\/([\w-]+)\.webp\)/g, (t, n) => `url(${u[n]})`);
}
export const medidas = {};
export const BASE = ['casa', 'casa-espuma', 'casa-bajio', 'mar', 'gente', 'campo', 'vida', 'jasconia', 'iconos', 'casa-mini', 'roque-mini', 'niebla-mini', 'mediodia-mini', 'carta'];
export async function cargaIsla(k) { await Promise.all([carga(k), carga(k + '-espuma'), carga(k + '-bajio')]); if (!Tapas[k]) Tapas[k] = recorta(k); for (const q in ISLAS) if (q !== 'casa' && q !== k && Img[q]) { Img[q].close && Img[q].close(); delete Img[q]; delete Tapas[q]; } }
// Trozos de la isla que tapan a quien pasa por detrás
export function recorta(k) {
  return ISLAS[k].tapa.map((t) => {
    let x0, y0, x1, y1; if (t.e) { x0 = t.e.x - t.e.rx; x1 = t.e.x + t.e.rx; y0 = t.e.y - t.e.ry; y1 = t.e.y + t.e.ry; } else { const xs = t.p.map((q) => q[0]), ys = t.p.map((q) => q[1]); x0 = Math.min(...xs); x1 = Math.max(...xs); y0 = Math.min(...ys); y1 = Math.max(...ys); }
    const c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * K) + 2; c.height = Math.ceil((y1 - y0) * K) + 2; const g = c.getContext('2d'); g.beginPath();
    if (t.e) g.ellipse((t.e.x - x0) * K, (t.e.y - y0) * K, t.e.rx * K, t.e.ry * K, 0, 0, 7); else t.p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo']((q[0] - x0) * K, (q[1] - y0) * K)); g.clip(); g.drawImage(Img[k], Math.round(-x0 * K), Math.round(-y0 * K));
    return { x0, y0, x1, y1, c, b: t.b, l: t.l };
  });
}
export const delante = (t, x, y) => { if (!t.l) return y < t.b; const [a, b, c, d] = t.l, q = Math.max(0, Math.min(1, (x - a) / (c - a || 1))); return y < b + (d - b) * q; };
export function medida(at, id) { const q = ATLAS[at][id]; return { w: q[2] / K, h: q[3] / K, ax: q[4] / K }; }
export function pieza(g, at, id, x, y, o = {}) {
  const q = ATLAS[at][id]; if (!q) return; const s = (o.s || 1) / K, w = q[2] * s, h = q[3] * s * (o.sy || 1), ax = q[4] * s; if (o.a !== undefined) g.globalAlpha = o.a;
  if (o.flip || o.r) { g.save(); g.translate(x, y); if (o.r) g.rotate(o.r); if (o.flip) g.scale(-1, 1); g.drawImage(Img[at], q[0], q[1], q[2], q[3], -ax, -h, w, h); g.restore(); } else g.drawImage(Img[at], q[0], q[1], q[2], q[3], x - ax, y - h, w, h);
  if (o.a !== undefined) g.globalAlpha = 1;
}
export function icono(g, id, x, y, s) { const i = ICONOS.indexOf(id); if (i < 0) return; g.drawImage(Img.iconos, (i % 6) * 128, Math.floor(i / 6) * 128, 128, 128, x - s / 2, y - s / 2, s, s); }
// Dibuja solo la parte de la isla que se ve
export function isla(g, n, ox, oy, v) {
  const im = Img[n]; if (!im) return; const x0 = Math.max(0, v.x0 - ox), y0 = Math.max(0, v.y0 - oy), x1 = Math.min(ANCHO, v.x1 - ox), y1 = Math.min(ALTO, v.y1 - oy); if (x1 <= x0 || y1 <= y0) return;
  const kx = im.width / ANCHO, ky = im.height / ALTO, a = Math.floor(x0 * kx), b = Math.floor(y0 * ky), c = Math.min(im.width - a, Math.ceil((x1 - x0) * kx) + 2), d = Math.min(im.height - b, Math.ceil((y1 - y0) * ky) + 2); g.drawImage(im, a, b, c, d, ox + a / kx, oy + b / ky, c / kx, d / ky);
}
let luzCanvas; export function luz(g, x, y, r, a, color = '255,196,110') { luzCanvas = luzCanvas || {}; let c = luzCanvas[color]; if (!c) { c = luzCanvas[color] = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), d = q.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, `rgba(${color},.9)`); d.addColorStop(.35, `rgba(${color},.42)`); d.addColorStop(1, `rgba(${color},0)`); q.fillStyle = d; q.fillRect(0, 0, 128, 128); } g.globalAlpha = a; g.drawImage(c, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }
