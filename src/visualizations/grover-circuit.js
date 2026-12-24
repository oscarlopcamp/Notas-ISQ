// Grover con 2 o 3 qubits (lección 7.6): elige las cadenas marcadas y el número de
// iteraciones; mira el circuito de una iteración (oráculo + difusión) y el resultado.

import { h, clear, append } from '../utils/dom.js';
import { CTRL } from '../utils/circuit.js';
import { groverState, markedProbability, bestIterations, groverTheta, sampleCounts, bits } from '../utils/algorithms.js';
import { seededRandom } from '../utils/hardware.js';
import { drawCircuit } from './circuit-svg.js';
import { barChart } from './algo-charts.js';

const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;

/** Columnas del circuito de una iteración: por cada marcado, X donde hay 0, Z multicontrolada, X; después la difusión. */
function iterationColumns(n, marked) {
  const cols = [];
  const col = (fill) => Array.from({ length: n }, (_, q) => fill(q));
  marked.forEach((m) => {
    const s = bits(m, n), zeros = (q) => s[n - 1 - q] === '0';
    if ([...Array(n).keys()].some(zeros)) cols.push(col((q) => (zeros(q) ? 'X' : null)));
    cols.push(col(() => CTRL));
    if ([...Array(n).keys()].some(zeros)) cols.push(col((q) => (zeros(q) ? 'X' : null)));
  });
  cols.push(col(() => 'H'), col(() => 'X'), col(() => CTRL), col(() => 'X'), col(() => 'H'));
  return cols;
}

export function mount(root) {
  const random = seededRandom(8);
  let n = 3, marked = [5], k = 1;
  const solved = new Set();
  const GOALS = [
    { text: 'Con 2 qubits y una cadena marcada, llega al 100 % con una iteración', check: () => n === 2 && marked.length === 1 && k === 1 },
    { text: 'Con 3 qubits y una marcada, encuentra el número de iteraciones que da más de un 94 %', check: () => n === 3 && marked.length === 1 && markedProbability(groverState(8, marked, k), marked) > 0.94 },
    { text: 'Con 3 qubits y dos marcadas, llega al 100 % con una sola iteración', check: () => n === 3 && marked.length === 2 && k === 1 },
    { text: 'Marca 4 de las 8 cadenas: comprueba que Grover no mejora el 50 % de adivinar', check: () => n === 3 && marked.length === 4 && k >= 1 },
  ];

  const nBtns = [2, 3].map((v) => h('button', { type: 'button', class: 'chip mono', dataset: { n: String(v) }, onclick: () => { n = v; marked = [2 ** v - 1 - (v === 3 ? 2 : 0)]; render(); } }, `${v} qubits`));
  const markRow = h('div', { class: 'widget-controls' });
  const kBtns = [0, 1, 2, 3, 4, 5, 6].map((v) => h('button', { type: 'button', class: 'chip mono', dataset: { k: String(v) }, onclick: () => { k = v; render(); } }, String(v)));
  const pic = h('div', { class: 'tb-wrap' });
  const chart = h('div', {});
  const stats = h('p', { class: 'widget-stats', 'aria-live': 'polite' });
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Tamaño'), nBtns),
    markRow,
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Iteraciones k'), kBtns),
    h('p', { class: 'al-step-title' }, 'Una iteración: oráculo y difusión (se repite k veces tras las H iniciales)'), pic,
    h('p', { class: 'al-step-title' }, 'Probabilidades al medir'), chart, stats,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    const N = 2 ** n;
    nBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n)));
    kBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.k) === k)));
    clear(markRow);
    append(markRow, [h('span', { class: 'widget-label' }, 'Cadenas marcadas'),
      [...Array(N).keys()].map((i) => h('button', { type: 'button', class: 'chip mono', 'aria-pressed': String(marked.includes(i)), onclick: () => {
        marked = marked.includes(i) ? marked.filter((m) => m !== i) : [...marked, i].sort((a, b) => a - b); render();
      } }, bits(i, n)))]);
    clear(pic);
    pic.append(drawCircuit(n, marked.length ? iterationColumns(n, marked) : [], { measure: false, label: `Una iteración de Grover con ${n} qubits` }));
    const state = groverState(N, marked, k), probs = state.map((a) => a * a);
    const p = markedProbability(state, marked), counts = sampleCounts(probs, 1000, random);
    clear(chart);
    chart.append(barChart(probs, { labels: [...Array(N).keys()].map((i) => bits(i, n)), highlight: marked, max: 1, height: 140, label: 'Probabilidad de cada cadena', showValues: true }));
    const M = marked.length;
    stats.textContent = M === 0 ? 'Marca al menos una cadena.'
      : `P(marcada) = ${pct(p)} tras ${k} iteración(es); en 1000 shots, ${marked.reduce((s, i) => s + counts[i], 0)} dieron una cadena marcada. `
        + `θ = ${(groverTheta(N, M) * 180 / Math.PI).toLocaleString('es', { maximumFractionDigits: 1 })}°; lo mejor son ${bestIterations(N, M)} iteración(es).`
        + (M * 2 >= N ? ' Con la mitad o más marcadas, adivinar ya acierta como mínimo la mitad de las veces: Grover no ayuda.' : '');
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
