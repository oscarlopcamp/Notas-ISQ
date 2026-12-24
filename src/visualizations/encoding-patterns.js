// Patrones de codificación de datos (lección 8.5): en la base, en ángulos y en amplitudes.
// Qubits y compuertas que cuesta cargar los mismos datos con cada patrón.

import { h, clear, append } from '../utils/dom.js';
import { basisEncoding, angleEncoding, amplitudeEncoding, AMPLITUDE_CX } from '../utils/qse.js';
import { barChart } from './algo-charts.js';

const SETS = { '4 valores': [3, 1, 2, 3], '8 valores': [5, 1, 3, 7, 2, 9, 4, 6], '16 valores': [5, 1, 3, 7, 2, 9, 4, 6, 8, 3, 1, 5, 7, 2, 6, 4] };

export function mount(root) {
  let set = '8 valores', pat = 'amplitudes';
  const seen = new Set(), solved = new Set();
  const GOALS = [
    { text: 'Compara los tres patrones con los mismos datos', check: () => ['base', 'angulos', 'amplitudes'].every((p) => seen.has(`${set}|${p}`)) || ['4 valores', '8 valores', '16 valores'].some((s) => ['base', 'angulos', 'amplitudes'].every((p) => seen.has(`${s}|${p}`))) },
    { text: 'Con 16 valores, encuentra el patrón que usa menos qubits y mira cuántas CNOT exige', check: () => seen.has('16 valores|amplitudes') },
  ];
  const setBtns = Object.keys(SETS).map((k) => h('button', { type: 'button', class: 'chip mono', dataset: { k }, onclick: () => { set = k; render(); } }, k));
  const patBtns = [['base', 'En la base'], ['angulos', 'En ángulos'], ['amplitudes', 'En amplitudes']].map(([k, t]) => h('button', { type: 'button', class: 'chip', dataset: { k }, onclick: () => { pat = k; render(); } }, t));
  const out = h('div', {}), table = h('dl', { class: 'nc-table' }), chal = h('ul', { class: 'ab-challenges' });
  root.append(h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Datos (enteros de 4 bits)'), setBtns),
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Patrón'), patBtns),
    table, out, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    seen.add(`${set}|${pat}`);
    setBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === set)));
    patBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === pat)));
    const data = SETS[set];
    clear(table); clear(out);
    let rows;
    if (pat === 'base') {
      const r = basisEncoding(data, 4);
      rows = [['Qubits', `${r.qubits} (4 por valor)`], ['Compuertas', `${r.gates} X (${r.note})`], ['Qué se obtiene', 'Un único estado de la base, por ejemplo |0101 0001 …⟩: los datos son bits, como en una computadora clásica.']];
    } else if (pat === 'angulos') {
      const r = angleEncoding(data);
      rows = [['Qubits', `${r.qubits} (1 por valor)`], ['Compuertas', `${r.gates} RY (${r.note})`], ['Qué se obtiene', 'Cada qubit gira un ángulo proporcional a su valor: circuito muy poco profundo, pero un qubit por dato.']];
    } else {
      const r = amplitudeEncoding(data);
      rows = [['Qubits', `${r.qubits} (log₂ de ${data.length})`], ['Compuertas', `${r.cx} CNOT en la prueba con Qiskit, además de rotaciones; crece como el número de valores (4, 8, 16, 32 valores: ${Object.values(AMPLITUDE_CX).join(', ')} CNOT)`], ['Qué se obtiene', 'Los valores normalizados son las amplitudes: pocos qubits, pero preparar el estado cuesta del orden de N compuertas y medir solo da una muestra.']];
      out.append(h('p', { class: 'al-step-title' }, 'Probabilidad de cada estado al medir (valor²/suma de cuadrados)'),
        barChart(r.probs, { labels: r.probs.map((_, i) => i.toString(2).padStart(r.qubits, '0')), height: 130, label: 'Probabilidades de la codificación en amplitudes' }));
    }
    rows.forEach(([a, b]) => append(table, [h('dt', {}, a), h('dd', {}, b)]));
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
