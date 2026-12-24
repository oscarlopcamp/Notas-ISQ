// Estimación de fase (lección 7.4). Una compuerta U deja su autovector igual salvo una fase
// e^(2πiφ). Con t qubits de conteo, el resultado k da la estimación φ ≈ k/2^t.

import { h, clear } from '../utils/dom.js';
import { qpeDistribution, mostLikely, phaseError, sampleCounts, bits } from '../utils/algorithms.js';
import { seededRandom } from '../utils/hardware.js';
import { barChart } from './algo-charts.js';

const PRESETS = [['Z', 1 / 2], ['S', 1 / 4], ['T', 1 / 8], ['Fase 1/3', 1 / 3], ['Fase 0,3', 0.3]];
const num = (v, d = 4) => v.toLocaleString('es', { maximumFractionDigits: d });
const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;

export function mount(root) {
  const random = seededRandom(21);
  let phi = 1 / 8, t = 2, name = 'T', shots = null;
  const tSeenThird = new Set(), solved = new Set();
  let exactT = false, third = false;
  const GOALS = [
    { text: 'Estima la fase de T con certeza (100 %) usando los menos qubits de conteo posibles', check: () => exactT },
    { text: 'Con la fase 1/3, prueba al menos tres valores de t: ninguno da el 100 %', check: () => tSeenThird.size >= 3 },
    { text: 'Estima 1/3 con un error menor que 0,01 en el resultado más probable', check: () => third },
  ];

  const presetBtns = PRESETS.map(([n, v]) => h('button', { type: 'button', class: 'chip', dataset: { n }, onclick: () => { phi = v; name = n; slider.value = String(v); shots = null; render(); } }, n));
  const slider = h('input', { type: 'range', min: '0', max: '0.999', step: '0.001', value: String(phi), 'aria-label': 'Fase φ en vueltas', oninput: (e) => { phi = Number(e.target.value); name = null; shots = null; render(); } });
  const phiOut = h('output', {});
  const tBtns = [1, 2, 3, 4, 5, 6, 7].map((v) => h('button', { type: 'button', class: 'chip mono', dataset: { t: String(v) }, onclick: () => { t = v; shots = null; render(); } }, String(v)));
  const chart = h('div', {});
  const stats = h('p', { class: 'widget-stats', 'aria-live': 'polite' });
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Compuerta (autovector |1⟩)'), presetBtns),
    h('label', { class: 'al-range' }, h('span', {}, 'Fase φ (vueltas)'), slider, phiOut),
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Qubits de conteo t'), tBtns),
    h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn primary', onclick: () => { shots = sampleCounts(qpeDistribution(phi, t), 100, random); render(); } }, 'Ejecutar 100 shots')),
    chart, stats,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    presetBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.n === name)));
    tBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.t) === t)));
    phiOut.textContent = num(phi, 3);
    const M = 2 ** t, probs = qpeDistribution(phi, t), best = mostLikely(probs);
    const est = best.k / M, err = phaseError(est, phi);
    if (name === 'T' && t === 3 && best.p > 0.999) exactT = true;
    if (Math.abs(phi - 1 / 3) < 1e-9) { tSeenThird.add(t); if (err < 0.01) third = true; }
    clear(chart);
    chart.append(barChart(shots ? shots.map((c) => c / 100) : probs, {
      labels: [...Array(M).keys()].map((k) => (M <= 16 ? bits(k, t) : String(k))), highlight: [best.k], max: 1, height: 150,
      label: shots ? 'Frecuencias en 100 shots' : 'Probabilidad de cada resultado k',
    }));
    stats.textContent = `${shots ? 'Frecuencias en 100 shots. ' : 'Probabilidades exactas. '}Resultado más probable: k = ${best.k} (${bits(best.k, t)}), con ${pct(best.p)} → φ ≈ ${best.k}/${M} = ${num(est)}. Error: ${num(err)}. ${best.p > 0.999 ? 'φ es exactamente k/2^t: la estimación es segura.' : 'φ no es de la forma k/2^t: el resultado se reparte entre los valores cercanos.'}`;
    clear(chal);
    GOALS.forEach((g, k) => { if (g.check()) solved.add(k); chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
