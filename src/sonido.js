// Música y sonidos, todo sintetizado
import { S, mar } from './reglas.js';
export const opc = { musica: true, sonido: true }; try { Object.assign(opc, JSON.parse(localStorage.getItem('sbproto.ajustes') || '{}')); } catch { }
let au = null; export const ambiente = { calma: false };
export function guardaOpc() { try { localStorage.setItem('sbproto.ajustes', JSON.stringify(opc)); } catch { } if (au) au.mus.gain.setTargetAtTime(opc.musica ? .5 : 0, au.c.currentTime, .1); }
export function despierta() {
  if (au) { if (au.c.state !== 'running') au.c.resume().catch(() => { }); return; }
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'ambient';
    const c = new (window.AudioContext || window.webkitAudioContext)(), out = c.createDynamicsCompressor(); out.connect(c.destination);
    const mus = c.createGain(), fx = c.createGain(), del = c.createDelay(.6), fb = c.createGain(), lp = c.createBiquadFilter(); mus.gain.value = opc.musica ? .5 : 0; fx.gain.value = .55; del.delayTime.value = .33; fb.gain.value = .28; lp.type = 'lowpass'; lp.frequency.value = 2200;
    mus.connect(out); fx.connect(out); mus.connect(del); del.connect(lp); lp.connect(fb); fb.connect(del); fb.connect(out);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    au = { c, mus, fx, nb, next: 0, step: 0 }; c.resume().catch(() => { }); setInterval(partitura, 90);
  } catch { au = null; }
}
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
function nota(m, t, dur, vol, type, dest, o = {}) { const c = au.c, os = c.createOscillator(), g = c.createGain(); os.type = type; os.frequency.setValueAtTime(hz(m), t); if (o.to !== undefined) os.frequency.exponentialRampToValueAtTime(hz(o.to), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (o.a || .006)); g.gain.exponentialRampToValueAtTime(.0008, t + dur); os.connect(g); if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; g.connect(f); f.connect(dest); } else g.connect(dest); os.start(t); os.stop(t + dur + .03); }
function ruido(t, dur, vol, f, q, dest, type = 'bandpass') { const c = au.c, s = c.createBufferSource(), g = c.createGain(), b = c.createBiquadFilter(); s.buffer = au.nb; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(b); b.connect(g); g.connect(dest); s.start(t, Math.random() * .5, dur + .05); }
const MAJ = [0, 2, 4, 5, 7, 9, 11], DOR = [0, 2, 3, 5, 7, 9, 10], MENOR = [0, 2, 3, 5, 7, 8, 10], LID = [0, 2, 4, 6, 7, 9, 11];
const CANCION = {
  calma: { bpm: 88, root: 60, sc: MAJ, ch: [0, 4, 5, 3, 0, 4, 3, 4], mel: '4.32 1.2. 3.21 0... 4.56 7.6. 5.43 4... 4.32 1.2. 3.45 2... 3.21 0.1. 0... ....' },
  sol: { bpm: 104, root: 62, sc: MAJ, ch: [0, 3, 0, 4, 5, 3, 4, 0], mel: '2424 5.4. 3535 6.5. 2424 7.6. 5432 1... 7675 6.5. 6564 5.4. 5453 4.3. 2.1. 0...' },
  lluvia: { bpm: 80, root: 57, sc: DOR, ch: [0, 3, 0, 6, 5, 3, 0, 0], mel: '4... 3.2. 0... 2... 4... 6.5. 4... .... 7... 6.5. 4... 3.4. 2... 0.1. 0... ....' },
  fuego: { bpm: 96, root: 57, sc: MENOR, ch: [0, 5, 6, 0, 3, 0, 4, 0], mel: '0.02 3.2. 0.02 4.3. 5.54 3.2. 4... .... 7.76 5.4. 5.54 3.2. 4.43 2.1. 0... ....' },
  bruma: { bpm: 72, root: 59, sc: LID, ch: [0, 1, 0, 5, 3, 1, 0, 0], mel: '4... .6.. 3... .... 7... .4.. 5... .... 4... .2.. 3... .1.. 0... .... .... ....' },
  feria: { bpm: 126, root: 62, sc: DOR, ch: [0, 0, 3, 0, 6, 0, 4, 0], mel: '0246 4.2. 0246 7... 7654 5.3. 4321 0... 4567 6.4. 4567 9... 7654 3.4. 2.1. 0...' },
};
function partitura() {
  if (!au || au.c.state !== 'running' || document.hidden) return; const c = au.c; if (au.next < c.currentTime) au.next = c.currentTime + .08;
  while (au.next < c.currentTime + .35) {
    const id = ambiente.tema || (S ? mar() : 'calma'), so = CANCION[id], st = 60 / so.bpm / 2, i = au.step % 64, loop = Math.floor(au.step / 64) % 4, t = au.next, noche = S && S.t > 1200 && !ambiente.tema;
    if (opc.musica) {
      const deg = (d) => so.root + so.sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7), ch = so.ch[Math.floor(i / 8)], m = au.mus, q = i % 8;
      if (q === 0) nota(deg(ch) - 24, t, st * 6, .3, 'triangle', m); if (q === 4 && !noche) nota(deg(ch + 4) - 24, t, st * 3, .2, 'triangle', m);
      const arp = [0, 2, 4, 2, 7, 4, 2, 4][q]; if (!noche || q % 2 === 0) { nota(deg(ch + arp), t, .42, .1, 'triangle', m); nota(deg(ch + arp) + 12, t, .12, .022, 'square', m, { lp: 2600 }); }
      const n = so.mel.replace(/ /g, '')[i]; if (n && n !== '.' && loop !== 3 && !(noche && loop % 2)) nota(deg(+n) + 12, t, st * 2.6, .085, loop === 2 ? 'triangle' : 'square', m, { lp: 1500, a: .02 });
      if (!noche && loop && id !== 'bruma' && id !== 'lluvia') { if (q % 4 === 2) ruido(t, .05, .05, 6500, 1, m); if (q === 0) ruido(t, .08, .07, 160, 1, m); }
    }
    au.step++; au.next += st;
  }
}
const PENTA = [0, 2, 4, 7, 9]; export const sube = (n) => PENTA[n % 5] + 12 * Math.min(2, Math.floor(n / 5));
export function son(n, p = 0, vol = 1) {
  if (!au || !opc.sonido || au.c.state !== 'running') return; const t = au.c.currentTime + .005, f = au.fx, T = (m, d, l, v, ty = 'square', o) => nota(m, t + d, l, v * vol, ty, f, o), R = (d, l, v, q, z, ty) => ruido(t + d, l, v * vol, q, z, f, ty);
  switch (n) {
    case 'ui': T(79, 0, .06, .08); break; case 'habla': T(62 + p + Math.random() * 5, 0, .04, .035); break; case 'paso': R(0, .05, .06, 700 + Math.random() * 300, 1); break;
    case 'limpiar': R(0, .1, .45, 1500, 1); T(64 + p, .02, .06, .06, 'triangle'); break; case 'picar': R(0, .07, .5, 2600, 3); T(88, 0, .05, .08); R(.05, .2, .35, 500, .8); break;
    case 'regar': R(0, .2, .2, 2300, 1.2); R(.05, .16, .14, 3400, 2); T(72 + p, 0, .14, .07, 'sine', { to: 79 + p }); break; case 'sembrar': R(0, .05, .2, 1500, 2); T(67 + p, .02, .09, .11, 'triangle'); break;
    case 'cosechar': T(72 + p, 0, .1, .11); T(79 + p, .05, .16, .1, 'triangle'); break; case 'arrancar': R(0, .16, .45, 420, 1.2); break; case 'coge': T(81, 0, .07, .1, 'triangle'); T(88, .05, .12, .1, 'triangle'); break;
    case 'oro': T(83 + p, 0, .07, .1); T(88 + p, .06, .22, .1); break; case 'come': R(0, .07, .3, 1000, 2); R(.12, .07, .3, 900, 2); T(76, .22, .12, .08, 'triangle'); break;
    case 'mal': T(52, 0, .14, .12); T(48, .12, .2, .12); break; case 'agua': T(74, 0, .16, .2, 'sine', { to: 55 }); R(0, .2, .2, 1200, 1); break;
    case 'gana': [67, 71, 74, 79].forEach((m, i) => T(m, i * .08, .2, .1)); break; case 'corazon': [74, 78, 81].forEach((m, i) => T(m, i * .09, .25, .1, 'triangle')); break;
    case 'tierra': [60, 64, 67, 71, 74, 79].forEach((m, i) => T(m, i * .16, 1.4, .12, 'triangle', { a: .04 })); break; case 'dormir': [72, 67, 64, 60].forEach((m, i) => T(m, i * .2, .5, .12, 'triangle')); break;
    case 'ballena': T(43, 0, 1.3, .3, 'sine', { to: 50, a: .15 }); T(55, .1, 1.2, .1, 'triangle', { to: 62, a: .2 }); break; case 'silbo': T(86, 0, .25, .12, 'sine', { to: 91 }); T(91, .28, .5, .12, 'sine', { to: 84 }); break;
    case 'campana': [96, 103, 108].forEach((m, i) => T(m, i * .01, 1.1 - i * .3, .09 / (i + 1), 'sine')); break; case 'cabra': T(60 + p, 0, .1, .1, 'sawtooth', { lp: 1300 }); [0, 1, 2, 3].forEach((i) => T(63 + p - i % 2, .1 + i * .06, .07, .09, 'sawtooth', { lp: 1300 })); break;
    case 'gaviota': T(88, 0, .16, .03, 'triangle', { to: 82 }); T(89, .22, .2, .03, 'triangle', { to: 80 }); break; case 'timple': [67, 71, 74, 76, 74].forEach((m, i) => T(m, i * .14, .5, .09, 'triangle')); break;
  }
}
