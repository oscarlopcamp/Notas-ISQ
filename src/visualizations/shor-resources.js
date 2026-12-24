// ¿Cuánto cuesta Shor? (lección 7.11). Tendencias, no predicciones: qubits lógicos del
// circuito de Beauregard (2n + 3), coste de Shor que crece como n³ y coste heurístico de
// la mejor factorización clásica conocida (criba general del cuerpo de números).

import { h, clear } from '../utils/dom.js';
import { logicalQubits, shorRelative, gnfsRelative } from '../utils/algorithms.js';

const SIZES = [4, 64, 256, 512, 1024, 2048, 3072, 4096];
const times = (v) => (v >= 1e4 || v < 1e-3 ? v.toLocaleString('es', { notation: 'scientific', maximumFractionDigits: 1 }) : v.toLocaleString('es', { maximumFractionDigits: 3 }));

export function mount(root) {
  let n = 2048, overhead = 0;
  const visited = new Set(), solved = new Set();
  let thousand = false;
  const GOALS = [
    { text: 'Encuentra el menor tamaño de la lista que necesita más de 1000 qubits lógicos', check: () => thousand },
    { text: 'Compara 2048 y 4096 bits: ¿cuánto crece cada coste al duplicar la clave?', check: () => visited.has(2048) && visited.has(4096) },
  ];
  const sizeBtns = SIZES.map((v) => h('button', { type: 'button', class: 'chip mono', dataset: { n: String(v) }, onclick: () => { n = v; render(); } }, `${v} bits`));
  const ohBtns = [[0, 'no suponer nada'], [100, '100'], [500, '500'], [1000, '1000']].map(([v, t]) => h('button', { type: 'button', class: 'chip', dataset: { v: String(v) }, onclick: () => { overhead = v; render(); } }, t));
  const table = h('dl', { class: 'nc-table' });
  const note = h('p', { class: 'widget-stats', 'aria-live': 'polite' });
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Tamaño del número'), sizeBtns),
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Supón qubits físicos por cada lógico'), ohBtns),
    table, note,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    visited.add(n);
    sizeBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n)));
    ohBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === overhead)));
    const q = logicalQubits(n);
    if (q > 1000 && SIZES.filter((s) => logicalQubits(s) > 1000)[0] === n) thousand = true;
    clear(table);
    const rows = [
      ['Cifras decimales', `unas ${Math.round(n * Math.log10(2))}`],
      ['Qubits lógicos (2n + 3)', q.toLocaleString('es')],
      ['Trabajo de Shor (∝ n³)', `×${times(shorRelative(n))} respecto a 2048 bits`],
      ['Mejor algoritmo clásico conocido', `×${times(gnfsRelative(n))} respecto a 2048 bits`],
    ];
    if (overhead) rows.splice(2, 0, ['Qubits físicos (con tu supuesto)', (q * overhead).toLocaleString('es')]);
    rows.forEach(([k, v]) => table.append(h('dt', {}, k), h('dd', { class: 'mono' }, v)));
    note.textContent = `Al pasar de ${n} a ${2 * n} bits, el trabajo de Shor se multiplica por 8; el del mejor algoritmo clásico conocido, por unas ${times(gnfsRelative(2 * n, n))}. `
      + 'Son tendencias: no incluyen constantes ni la corrección de errores, que domina el coste real.';
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
