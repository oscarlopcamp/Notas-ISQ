// Métricas de circuitos (lección 8.17): anchura, profundidad, compuertas por tipo y éxito estimado
// para circuitos de los Módulos 6 y 7. Coinciden con QuantumCircuit.depth(), size() y
// num_nonlocal_gates() de Qiskit 2.6.3.

import { h, clear, append } from '../utils/dom.js';
import { METRIC_CIRCUITS, metrics } from '../utils/qse.js';
import { barChart } from './algo-charts.js';

export function mount(root) {
  let name = 'Par de Bell', e2 = 0.01;
  const seen = new Set(), solved = new Set();
  const GOALS = [
    { text: 'Encuentra el circuito con más profundidad', check: () => seen.has('Estimación de fase de T (t = 3)') },
    { text: 'Compara los seis circuitos', check: () => seen.size === Object.keys(METRIC_CIRCUITS).length },
  ];
  const btns = Object.keys(METRIC_CIRCUITS).map((k) => h('button', { type: 'button', class: 'chip', dataset: { k }, onclick: () => { name = k; render(); } }, k));
  const slider = h('input', { type: 'range', min: '0.001', max: '0.05', step: '0.001', value: String(e2), 'aria-label': 'Error por compuerta de dos qubits', oninput: (e) => { e2 = Number(e.target.value); render(); } });
  const eOut = h('output', {});
  const table = h('dl', { class: 'nc-table' }), chart = h('div', {}), chal = h('ul', { class: 'ab-challenges' });
  root.append(h('div', { class: 'widget-controls' }, btns), h('label', { class: 'al-range' }, h('span', {}, 'Error por compuerta de dos qubits'), slider, eOut), table,
    h('p', { class: 'al-step-title' }, 'Profundidad de los seis circuitos'), chart, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    seen.add(name);
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === name)));
    eOut.textContent = `${(e2 * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;
    const c = METRIC_CIRCUITS[name], m = metrics(c.n, c.ops, { e2 });
    clear(table);
    [['Anchura (qubits)', m.width], ['Profundidad', m.depth], ['Compuertas', m.gates], ['De un qubit', m.one], ['De dos qubits', m.two], ['De tres qubits', m.multi], ['Compuertas T', m.tcount],
      ['Éxito estimado', `${(m.success * 100).toLocaleString('es', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} % (0,1 % de error por compuerta de un qubit; las de tres cuentan como tres de dos)`]].forEach(([a, b]) => append(table, [h('dt', {}, a), h('dd', { class: 'mono' }, String(b))]));
    const names = Object.keys(METRIC_CIRCUITS);
    clear(chart);
    chart.append(barChart(names.map((k) => metrics(METRIC_CIRCUITS[k].n, METRIC_CIRCUITS[k].ops).depth), { labels: ['Bell', 'GHZ', 'QFT', 'DJ', 'Grover', 'QPE'], highlight: [names.indexOf(name)], height: 130, showValues: true, label: 'Profundidad de cada circuito' }));
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
