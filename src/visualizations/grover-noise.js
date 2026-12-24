// Grover con ruido (lección 7.7). Modelo simplificado: en cada iteración, con probabilidad p
// el estado se pierde por completo (despolarización global). Más iteraciones acercan a la
// respuesta, pero también acumulan ruido: el óptimo se desplaza.

import { h, clear } from '../utils/dom.js';
import { successProbability, noisySuccess, bestIterations, bestNoisyIterations } from '../utils/algorithms.js';
import { lineChart } from './algo-charts.js';

const KMAX = 12;
const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;

export function mount(root) {
  let n = 5, p = 0.05;
  let fewer = false, below = false;
  const solved = new Set();
  const GOALS = [
    { text: 'Encuentra un nivel de ruido con el que convenga hacer menos iteraciones que sin ruido', check: () => fewer },
    { text: 'Con 5 qubits, sube el ruido hasta que el mejor resultado no llegue al 50 %', check: () => below },
  ];
  const nBtns = [2, 3, 4, 5, 6].map((v) => h('button', { type: 'button', class: 'chip mono', dataset: { n: String(v) }, onclick: () => { n = v; render(); } }, `${v} qubits`));
  const slider = h('input', { type: 'range', min: '0', max: '0.3', step: '0.005', value: String(p), 'aria-label': 'Probabilidad de error por iteración', oninput: (e) => { p = Number(e.target.value); render(); } });
  const pOut = h('output', {});
  const chart = h('div', {});
  const stats = h('p', { class: 'widget-stats', 'aria-live': 'polite' });
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Qubits (N = 2ⁿ, un marcado)'), nBtns),
    h('label', { class: 'al-range' }, h('span', {}, 'Error por iteración'), slider, pOut),
    chart,
    h('p', { class: 'small' }, 'Discontinua: sin ruido. Continua: con ruido. Gris: adivinar al azar (1/N).'),
    stats,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    nBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n)));
    pOut.textContent = pct(p);
    const N = 2 ** n, ks = [...Array(KMAX + 1).keys()];
    const ideal = ks.map((k) => [k, successProbability(N, 1, k)]);
    const noisy = ks.map((k) => [k, noisySuccess(N, 1, k, p)]);
    const bi = bestIterations(N, 1), bn = bestNoisyIterations(N, 1, p, KMAX);
    if (p > 0 && bn < bi) fewer = true;
    if (n === 5 && noisySuccess(N, 1, bn, p) < 0.5) below = true;
    clear(chart);
    chart.append(lineChart([
      { points: ks.map((k) => [k, 1 / N]), cls: 'muted' },
      { points: ideal, cls: 'alt' },
      { points: noisy, cls: '' },
    ], { x0: 0, x1: KMAX, y0: 0, y1: 1, xTicks: ks, yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => `${v * 100} %`, dots: true, label: 'Probabilidad de éxito según las iteraciones', markers: [{ x: bn, y: noisySuccess(N, 1, bn, p) }] }));
    stats.textContent = `Sin ruido, lo mejor son ${bi} iteraciones (${pct(successProbability(N, 1, bi))}). Con un ${pct(p)} de error por iteración, lo mejor son ${bn} (${pct(noisySuccess(N, 1, bn, p))}). Adivinar al azar: ${pct(1 / N)}.`;
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
