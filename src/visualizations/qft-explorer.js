// La QFT de 3 qubits (lección 7.3). Con una entrada |x⟩, la salida tiene las 8 amplitudes
// del mismo tamaño y fases que avanzan x/8 de vuelta en cada paso. Con una entrada periódica,
// la salida concentra la probabilidad en picos separados N/r.

import { h, clear, svg } from '../utils/dom.js';
import { qft, basisState, periodicState, probabilities, phaseTurns, bits } from '../utils/algorithms.js';
import { barChart } from './algo-charts.js';

const N = 8, LABELS = [...Array(N).keys()].map((i) => bits(i, 3));
const turns = (t) => {
  if (t === null) return '—';
  const k = Math.round(t * 8);
  if (Math.abs(t * 8 - k) < 1e-6) return k === 0 ? '0' : ['', '1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8'][k];
  return t.toFixed(2);
};

export function mount(root) {
  let mode = 'base', x = 1, r = 4, offset = 0;
  const offsetsR2 = new Set(), solved = new Set();
  let sawR3 = false;
  const GOALS = [
    { text: 'Encuentra la entrada |x⟩ cuya salida avanza un cuarto de vuelta en cada paso', check: () => mode === 'base' && x === 2 },
    { text: 'Con una entrada de período 4, comprueba que la salida tiene picos en 000, 010, 100 y 110', check: () => mode === 'periodo' && r === 4 },
    { text: 'Con período 2, cambia el punto de partida: las probabilidades de salida no cambian', check: () => offsetsR2.size >= 2 },
    { text: 'Prueba un período que no divide a 8 (3, 5, 6 o 7): los picos ya no son exactos', check: () => sawR3 },
  ];

  const modeBtns = [['base', 'Entrada |x⟩'], ['periodo', 'Entrada periódica']].map(([k, t]) => h('button', { type: 'button', class: 'chip', dataset: { mode: k }, onclick: () => { mode = k; render(); } }, t));
  const controls = h('div', {});
  const out = h('div', {});
  const stats = h('p', { class: 'widget-stats', 'aria-live': 'polite' });
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Entrada'), modeBtns), controls, out, stats,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  const dial = (re, im, label) => {
    const t = phaseTurns(re, im), mag = Math.hypot(re, im);
    const ang = (t ?? 0) * 2 * Math.PI, L = 18 * Math.min(1, mag * Math.sqrt(N));
    return h('div', { class: 'al-dial' },
      svg('svg', { viewBox: '0 0 48 48', role: 'img', 'aria-label': `Amplitud de ${label}: fase ${turns(t)} de vuelta` },
        svg('circle', { cx: 24, cy: 24, r: 20 }),
        mag > 1e-9 ? svg('line', { x1: 24, y1: 24, x2: 24 + L * Math.cos(ang), y2: 24 - L * Math.sin(ang) }) : null,
        svg('circle', { cx: 24, cy: 24, r: 2.5, class: 'al-dial-c' })),
      h('span', {}, label), h('span', {}, turns(t)));
  };

  function render() {
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    clear(controls); clear(out);
    if (mode === 'base') {
      controls.append(h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'x'),
        LABELS.map((lab, i) => h('button', { type: 'button', class: 'chip mono', 'aria-pressed': String(i === x), onclick: () => { x = i; render(); } }, `|${lab}⟩`))));
      const y = qft(basisState(N, x));
      out.append(h('p', { class: 'al-step-title' }, `Salida: las 8 amplitudes de la QFT de |${LABELS[x]}⟩ (fase en vueltas)`),
        h('div', { class: 'al-dials' }, LABELS.map((lab, k) => dial(y.re[k], y.im[k], lab))));
      stats.textContent = `Las 8 amplitudes miden 1/√8 ≈ 0,354: medir daría cualquier resultado con un 12,5 %. La información está en las fases: avanzan ${turns(x / 8)} de vuelta de una a la siguiente.`;
    } else {
      if (offset >= r) offset = 0;
      if (r === 2) offsetsR2.add(offset);
      if (N % r) sawR3 = true;
      controls.append(
        h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Período r'),
          [1, 2, 3, 4, 5, 6, 7].map((v) => h('button', { type: 'button', class: 'chip mono', 'aria-pressed': String(v === r), onclick: () => { r = v; render(); } }, String(v)))),
        h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Empieza en'),
          [...Array(r).keys()].map((v) => h('button', { type: 'button', class: 'chip mono', 'aria-pressed': String(v === offset), onclick: () => { offset = v; render(); } }, String(v)))));
      const input = periodicState(N, r, offset);
      const pOut = probabilities(qft(input));
      out.append(
        h('p', { class: 'al-step-title' }, `Entrada: superposición de ${input.support.join(', ')} (cada ${r})`),
        barChart(probabilities(input), { labels: LABELS, max: 1, height: 110, highlight: input.support, label: 'Probabilidades de la entrada' }),
        h('p', { class: 'al-step-title' }, 'Salida de la QFT: probabilidades'),
        barChart(pOut, { labels: LABELS, max: 1, height: 130, highlight: pOut.map((p, i) => (p > 0.05 ? i : -1)).filter((i) => i >= 0), label: 'Probabilidades de la salida', showValues: true }));
      stats.textContent = N % r === 0
        ? `Picos exactos en los múltiplos de 8/${r} = ${N / r}: el resultado medido revela el período.`
        : `8/${r} ≈ ${(N / r).toLocaleString('es', { maximumFractionDigits: 2 })} no es entero: la probabilidad se concentra cerca de sus múltiplos, sin picos exactos.`;
    }
    clear(chal);
    GOALS.forEach((g, k) => { if (g.check()) solved.add(k); chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
