// Producto tensorial (lección 5.9): dos qubits independientes forman un estado de dos
// qubits cuyas amplitudes son los productos de las de cada uno. Orden de Qiskit: q1 ⊗ q0
// (q0 a la derecha). También: la matriz 4×4 de una compuerta aplicada solo a q0, I ⊗ G.

import { h, clear } from '../utils/dom.js';
import { C, kron, kronVec, matVec, identity, fmt } from '../utils/linalg.js';
import { MATRICES } from './matrix-vector.js';

const R = Math.SQRT1_2;
const STATES = { '|0⟩': [1, 0], '|1⟩': [0, 1], '|+⟩': [R, R], '|−⟩': [R, -R] };
const LABELS = ['00', '01', '10', '11'];
const GOALS = [
  { text: 'Prepara un estado con las cuatro amplitudes iguales', check: (v) => v.every((x) => Math.abs(x[0] - 0.5) < 1e-9) },
  { text: 'Consigue que la única amplitud no nula sea la de |10⟩', check: (v) => Math.abs(v[2][0]) > 0.999 },
  { text: 'Aplica X a q0 partiendo de |00⟩ y observa que da |01⟩', check: (v, s) => s.gate === 'X' && s.q1 === '|0⟩' && s.q0 === '|0⟩' },
];

export function mount(root) {
  const st = { q1: '|0⟩', q0: '|+⟩', gate: 'ninguna' };
  const solved = new Set();
  const pick = (key, label) => h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, label),
    Object.keys(STATES).map((k) => h('button', { type: 'button', class: 'chip mono', dataset: { key, val: k }, onclick: () => { st[key] = k; render(); } }, k)));
  const gateRow = h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Compuerta en q0'),
    ['ninguna', 'X', 'Z', 'H'].map((g) => h('button', { type: 'button', class: 'chip mono', dataset: { key: 'gate', val: g }, onclick: () => { st.gate = g; render(); } }, g)));
  const table = h('div', { class: 'tb-wrap' });
  const result = h('div', { class: 'tb-wrap' });
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(pick('q1', 'Qubit q1 (izquierda)'), pick('q0', 'Qubit q0 (derecha)'), table, gateRow, result,
    h('p', { class: 'small' }, 'El par de Bell (0,707 en |00⟩ y en |11⟩) no aparece nunca en esta tabla: no se puede escribir como el producto de dos estados de un qubit. Por eso está entrelazado (lección 3.7).'),
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    root.querySelectorAll('[data-key]').forEach((b) => b.setAttribute('aria-pressed', String(st[b.dataset.key] === b.dataset.val)));
    const a1 = STATES[st.q1].map((x) => C(x)), a0 = STATES[st.q0].map((x) => C(x));
    const v = kronVec(a1, a0);
    clear(table);
    table.append(h('table', { class: 'mv-table tb-table' }, h('tbody', {},
      h('tr', {}, h('th', {}, 'q1 \\ q0'), a0.map((x, j) => h('th', { class: 'mono' }, `${j}: ${fmt(x)}`))),
      a1.map((y, i) => h('tr', {}, h('th', { class: 'mono' }, `${i}: ${fmt(y)}`), a0.map((x, j) => h('td', { class: 'mono' }, `|${i}${j}⟩ ${fmt(v[2 * i + j])}`)))))));
    clear(result);
    const G = st.gate === 'ninguna' ? identity(2) : MATRICES[st.gate];
    const big = kron(identity(2), G);
    const out = matVec(big, v);
    result.append(
      h('div', { class: 'mv-mat' }, h('span', { class: 'mv-label' }, `I ⊗ ${st.gate === 'ninguna' ? 'I' : st.gate}`), h('table', { class: 'mv-table' }, h('tbody', {}, big.map((row) => h('tr', {}, row.map((x) => h('td', { class: 'mono' }, fmt(x, 2)))))))),
      h('div', { class: 'mv-mat' }, h('span', { class: 'mv-label' }, 'Estado final'), h('table', { class: 'mv-table' }, h('tbody', {}, out.map((x, k) => h('tr', {}, h('td', { class: 'mono' }, `|${LABELS[k]}⟩`), h('td', { class: 'mono' }, fmt(x, 3))))))));
    clear(chal);
    GOALS.forEach((g, k) => { if (g.check(st.gate === 'ninguna' ? v : out, st)) solved.add(k); chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
