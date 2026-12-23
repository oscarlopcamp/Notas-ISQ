// ¿Es unitaria? ¿Es hermítica? (lección 5.6). Elige o escribe una matriz de 2×2 y
// comprueba si conserva las probabilidades (U†U = I) y si es igual a su adjunta (H = H†).

import { h, clear } from '../utils/dom.js';
import { C, dagger, matMul, matVec, isUnitary, isHermitian, norm, fmt } from '../utils/linalg.js';

const R = Math.SQRT1_2, c60 = Math.cos(Math.PI / 6), s60 = Math.sin(Math.PI / 6);
export const PRESETS = {
  'X': [[C(0), C(1)], [C(1), C(0)]],
  'H': [[C(R), C(R)], [C(R), C(-R)]],
  'S': [[C(1), C(0)], [C(0), C(0, 1)]],
  'RY(60°)': [[C(c60), C(-s60)], [C(s60), C(c60)]],
  'Proyector |0⟩⟨0|': [[C(1), C(0)], [C(0), C(0)]],
  '2·I': [[C(2), C(0)], [C(0), C(2)]],
  'Z + X': [[C(1), C(1)], [C(1), C(-1)]],
  'Cizalla [[1, 1], [0, 1]]': [[C(1), C(1)], [C(0), C(1)]],
};
const GOALS = [
  { text: 'Encuentra una matriz unitaria y hermítica a la vez', check: (u, hm) => u && hm },
  { text: 'Encuentra una unitaria que no sea hermítica', check: (u, hm) => u && !hm },
  { text: 'Encuentra una hermítica que no sea unitaria', check: (u, hm) => !u && hm },
];
const n = (x) => String(Number(x.toFixed(3))).replace('.', ',').replace('-', '−');

export function mount(root) {
  let name = 'H';
  let M = PRESETS.H.map((r) => r.map((x) => [...x]));
  const solved = new Set();
  const presetBtns = Object.keys(PRESETS).map((k) => h('button', { type: 'button', class: 'chip', onclick: () => { name = k; M = PRESETS[k].map((r) => r.map((x) => [...x])); render(); } }, k));
  const inputs = [0, 1].map((i) => [0, 1].map((j) => h('input', { type: 'number', step: '0.1', class: 'dl-num', 'aria-label': `Parte real de la fila ${i + 1}, columna ${j + 1}`, oninput: (e) => { name = 'Personalizada'; M[i][j] = [Number(e.target.value) || 0, M[i][j][1]]; render(false); } })));
  const view = h('div', { class: 'mv-row' });
  const verdict = h('dl', { class: 'nc-table', 'aria-live': 'polite' });
  const chal = h('ul', { class: 'ab-challenges' });
  const mat = (A, label) => h('div', { class: 'mv-mat' }, h('span', { class: 'mv-label' }, label), h('table', { class: 'mv-table' }, h('tbody', {}, A.map((r) => h('tr', {}, r.map((x) => h('td', { class: 'mono' }, fmt(x, 3))))))));
  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Matriz'), presetBtns),
    h('p', { class: 'small' }, 'O escribe las partes reales de una matriz propia (las partes imaginarias se mantienen):'),
    h('div', { class: 'uc-grid' }, inputs.flat()),
    view, verdict, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render(syncInputs = true) {
    presetBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === name)));
    if (syncInputs) inputs.forEach((row, i) => row.forEach((inp, j) => { inp.value = String(Number(M[i][j][0].toFixed(3))); }));
    const D = dagger(M), DM = matMul(D, M);
    const u = isUnitary(M), hm = isHermitian(M);
    const out = matVec(M, [C(R), C(R)]);
    clear(view);
    view.append(mat(M, 'U'), mat(D, 'U† (adjunta)'), mat(DM, 'U† · U'));
    clear(verdict);
    [['¿Unitaria? (U†U = I)', u ? 'Sí: es una compuerta válida, conserva las probabilidades' : 'No: no puede ser una compuerta'],
      ['¿Hermítica? (U = U†)', hm ? 'Sí: puede describir una magnitud medible' : 'No'],
      ['Aplicada a |+⟩', `longitud ${n(norm(out))} (un estado debe tener longitud 1)`]]
      .forEach(([k, v]) => verdict.append(h('dt', {}, k), h('dd', {}, v)));
    clear(chal);
    GOALS.forEach((g, k) => { if (g.check(u, hm)) solved.add(k); chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
