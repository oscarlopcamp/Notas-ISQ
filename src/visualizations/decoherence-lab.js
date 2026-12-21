// Laboratorio de decoherencia: dos experimentos clásicos de caracterización.
//  · Relajación (T1): preparar |1⟩, esperar t y medir.
//  · Desfase (T2): preparar |+⟩, esperar t, mezclar y medir.
// Modelo simplificado: decaimientos exponenciales (src/utils/noise.js).

import { h, svg, clear } from '../utils/dom.js';
import { relaxP1, dephaseP0, clampT2, estimateT1 } from '../utils/noise.js';

const TMAX = 300, W = 420, H = 210, L = 40, B = 30, TOP = 10, RIGHT = 26;
const X = (t) => L + (t / TMAX) * (W - L - RIGHT);
const Y = (p) => TOP + (1 - p) * (H - TOP - B);
const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;
const sample = (p, shots, random) => { let k = 0; for (let i = 0; i < shots; i += 1) if (random() < p) k += 1; return k / shots; };

export function mount(root, { random = Math.random } = {}) {
  let T1 = 100, T2 = 60, t = 50, points = [];
  const pic = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'dl-svg', role: 'img' });
  const slider = (label, min, max, get, set) => {
    const input = h('input', { type: 'range', min: String(min), max: String(max), step: '1', 'aria-label': `${label}, en microsegundos`, oninput: (e) => { set(Number(e.target.value)); render(); } });
    const out = h('output', { class: 'mono' });
    return { row: h('div', { class: 'widget-controls' }, h('label', { class: 'widget-label' }, label, input), out), input, out, get };
  };
  const s1 = slider('T1', 20, 200, () => T1, (v) => { T1 = v; T2 = clampT2(T1, T2); points = []; });
  const s2 = slider('T2', 10, 400, () => T2, (v) => { T2 = clampT2(T1, v); points = []; });
  const st = slider('Espera t', 0, TMAX, () => t, (v) => { t = v; });
  const readout = h('div', { class: 'ab-bars' });
  const note = h('p', { class: 'small', 'aria-live': 'polite' });

  root.append(
    s1.row, s2.row, st.row,
    pic,
    h('p', { class: 'small' }, h('span', { class: 'dl-key relax' }, '■'), ' Relajación: preparar |1⟩, esperar y medir. Probabilidad de seguir en 1.  ',
      h('span', { class: 'dl-key dephase' }, '■'), ' Desfase: preparar |+⟩, esperar, mezclar y medir. Probabilidad de 0 (sin ruido sería siempre 100 %).'),
    h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn primary', onclick: () => {
      points.push({ t, relax: sample(relaxP1(t, T1), 1000, random), dephase: sample(dephaseP0(t, T2), 1000, random) });
      render();
    } }, 'Medir 1000 veces con esta espera'), h('button', { type: 'button', class: 'btn', onclick: () => { points = []; render(); } }, 'Borrar puntos')),
    readout, note);

  const curve = (f, cls) => {
    let d = '';
    for (let k = 0; k <= 120; k += 1) { const tt = (k / 120) * TMAX; d += `${k ? 'L' : 'M'} ${X(tt).toFixed(1)} ${Y(f(tt)).toFixed(1)} `; }
    return svg('path', { d, class: `dl-curve ${cls}` });
  };

  function render() {
    [s1, s2, st].forEach((s) => { s.input.value = String(s.get()); s.out.textContent = `${s.get()} µs`; });
    clear(pic);
    for (const p of [0, 0.5, 1]) pic.append(svg('line', { x1: L, x2: W - RIGHT, y1: Y(p), y2: Y(p), class: 'dl-grid' }), svg('text', { x: L - 6, y: Y(p) + 4, class: 'dl-tick', 'text-anchor': 'end' }, `${p * 100} %`));
    for (const tt of [0, 100, 200, 300]) pic.append(svg('text', { x: X(tt), y: H - 10, class: 'dl-tick', 'text-anchor': 'middle' }, `${tt} µs`));
    pic.append(curve((x) => relaxP1(x, T1), 'relax'), curve((x) => dephaseP0(x, T2), 'dephase'));
    pic.append(svg('line', { x1: X(t), x2: X(t), y1: TOP, y2: H - B, class: 'dl-now' }));
    points.forEach((p) => pic.append(
      svg('circle', { cx: X(p.t), cy: Y(p.relax), r: 4, class: 'dl-pt relax' }),
      svg('circle', { cx: X(p.t), cy: Y(p.dephase), r: 4, class: 'dl-pt dephase' })));
    const pr = relaxP1(t, T1), pd = dephaseP0(t, T2);
    pic.setAttribute('aria-label', `Tras ${t} µs: probabilidad de seguir en 1, ${pct(pr)}; probabilidad de 0 tras mezclar, ${pct(pd)}.`);
    clear(readout);
    [['Relajación: sigue en 1', pr], ['Desfase: 0 tras mezclar', pd]].forEach(([k, v]) => readout.append(h('div', { class: 'ql-bar dl-bar' },
      h('span', {}, k), h('div', { class: 'ql-track' }, h('i', { style: { width: `${v * 100}%` } })), h('b', {}, pct(v)))));
    note.textContent = T2 === 2 * T1
      ? 'T2 no puede superar 2·T1: perder energía también desordena la fase. Por eso el control de T2 se detiene aquí.'
      : `Con t = T1 (${T1} µs), la probabilidad de seguir en 1 baja a un 37 %. El desfase no cambia las probabilidades al medir directamente: solo se nota al mezclar antes de medir, porque la fase deja de estar bien definida (lección 3.6).`;
  }
  render();
  root.append(mysteryPanel(random));
}

/** Estimar el T1 de un qubit desconocido eligiendo tiempos de espera. */
function mysteryPanel(random) {
  let secret, shotsUsed, lastLine, verdict;
  const reset = () => { secret = 30 + Math.round(random() * 120); shotsUsed = 0; lastLine = 'Aún no has medido.'; verdict = ''; };
  reset();
  const tIn = h('input', { type: 'number', min: '1', max: '500', value: '50', 'aria-label': 'Espera en microsegundos', class: 'dl-num' });
  const guessIn = h('input', { type: 'number', min: '1', max: '500', 'aria-label': 'Tu estimación de T1 en microsegundos', class: 'dl-num' });
  const out = h('p', { class: 'mono', 'aria-live': 'polite' });
  const fb = h('p', { class: 'sc-why' });
  const panel = h('div', { class: 'sh-mystery' },
    h('p', { class: 'te-quiz-title' }, 'Reto: estima el T1 de un qubit desconocido'),
    h('p', { class: 'small' }, 'Elige una espera, mide 1000 veces el experimento de relajación y repite con otras esperas. Pista: tras esperar T1, la probabilidad de seguir en 1 es del 37 %.'),
    h('div', { class: 'widget-controls' }, h('label', { class: 'widget-label' }, 'Espera', tIn), h('span', { class: 'small' }, 'µs'),
      h('button', { type: 'button', class: 'btn', onclick: () => {
        const tt = Math.max(1, Number(tIn.value) || 1);
        const p = sample(relaxP1(tt, secret), 1000, random);
        shotsUsed += 1000;
        const est = estimateT1(tt, p);
        lastLine = `Espera ${tt} µs: sigue en 1 el ${pct(p)} de las veces.${Number.isFinite(est) ? ` Eso sugiere T1 ≈ ${Math.round(est)} µs.` : ''}`;
        render();
      } }, 'Medir 1000 veces')),
    out,
    h('div', { class: 'widget-controls' }, h('label', { class: 'widget-label' }, 'Mi estimación de T1', guessIn), h('span', { class: 'small' }, 'µs'),
      h('button', { type: 'button', class: 'btn', onclick: () => {
        const g = Number(guessIn.value);
        const ok = Math.abs(g - secret) <= 0.15 * secret;
        verdict = `${ok ? '✓ Bien' : '✗ Todavía no'}: el T1 era ${secret} µs (te pedimos un margen del 15 %). Usaste ${shotsUsed.toLocaleString('es')} shots.`;
        render();
      } }, 'Comprobar'),
      h('button', { type: 'button', class: 'btn', onclick: () => { reset(); render(); } }, 'Otro qubit')),
    fb);
  function render() { out.textContent = lastLine; fb.textContent = verdict; }
  render();
  return panel;
}
