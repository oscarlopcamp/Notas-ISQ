// Niveles de abstracción (lección 8.4): una instrucción de alto nivel frente a sus compuertas
// nativas, con todos los qubits conectados o en cadena. Cifras de Qiskit 2.6.3 (src/utils/qse.js).

import { h, clear, append } from '../utils/dom.js';
import { LEVELS } from '../utils/qse.js';
import { barChart } from './algo-charts.js';

export function mount(root) {
  let comp = 'QFT', n = 4;
  const seen = new Set(), solved = new Set();
  const GOALS = [
    { text: 'Encuentra un caso en que una sola instrucción se convierte en más de 200 compuertas', check: () => [...seen].some((k) => { const [c, m] = k.split('|'); return LEVELS[c][m].all[0] > 200; }) },
    { text: 'Encuentra un caso en que la conectividad en cadena más que duplica las CNOT', check: () => [...seen].some((k) => { const [c, m] = k.split('|'); const L = LEVELS[c][m]; return L.line[1] > 2 * L.all[1]; }) },
  ];
  const compBtns = Object.keys(LEVELS).map((k) => h('button', { type: 'button', class: 'chip', dataset: { k }, onclick: () => { comp = k; render(); } }, k));
  const nBtns = [3, 4, 5, 6].map((v) => h('button', { type: 'button', class: 'chip mono', dataset: { n: String(v) }, onclick: () => { n = v; render(); } }, `${v} qubits`));
  const chart = h('div', {}), table = h('dl', { class: 'nc-table' }), note = h('p', { class: 'widget-stats' }), chal = h('ul', { class: 'ab-challenges' });
  root.append(h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Componente'), compBtns),
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Tamaño'), nBtns),
    chart, table, note, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    seen.add(`${comp}|${n}`);
    compBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === comp)));
    nBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n)));
    const L = LEVELS[comp][n];
    clear(chart);
    chart.append(barChart([1, L.all[0], L.line[0]], { labels: ['alto nivel', 'nativas: todos conectados', 'nativas: en cadena'], height: 150, showValues: true, highlight: [0], label: 'Número de compuertas en cada nivel' }));
    clear(table);
    [['Alto nivel', `1 instrucción (${comp === 'QFT' ? `QFTGate(${n})` : `MCXGate(${n - 1})`})`],
      ['Nativas, todos conectados', `${L.all[0]} compuertas, ${L.all[1]} CNOT, profundidad ${L.all[2]}`],
      ['Nativas, en cadena', `${L.line[0]} compuertas, ${L.line[1]} CNOT, profundidad ${L.line[2]}`]].forEach(([a, b]) => append(table, [h('dt', {}, a), h('dd', { class: 'mono' }, b)]));
    note.textContent = 'Compuertas nativas rz, sx, x y cx, con optimization_level=1 (Qiskit 2.6.3). La abstracción hace el código legible, pero el coste real solo se ve al bajar de nivel: hay que medirlo antes de dar por buena una arquitectura.';
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
