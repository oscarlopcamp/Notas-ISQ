// Matrices de compuertas (lecciones 5.5 y 5.8): encadena compuertas, mira la matriz de
// cada una, el producto (en orden inverso al del circuito) y el estado resultante.

import { h, clear } from '../utils/dom.js';
import { C, matMul, matVec, identity, matNear, fmt } from '../utils/linalg.js';

const R = Math.SQRT1_2;
const T = [R, R];
export const MATRICES = {
  X: [[C(0), C(1)], [C(1), C(0)]],
  Y: [[C(0), C(0, -1)], [C(0, 1), C(0)]],
  Z: [[C(1), C(0)], [C(0), C(-1)]],
  H: [[C(R), C(R)], [C(R), C(-R)]],
  S: [[C(1), C(0)], [C(0), C(0, 1)]],
  T: [[C(1), C(0)], [C(0), T]],
};
const INPUTS = { '|0⟩': [C(1), C(0)], '|1⟩': [C(0), C(1)], '|+⟩': [C(R), C(R)] };

/** Matriz de una secuencia aplicada de izquierda a derecha: M = G_k · … · G_1. */
export const sequenceMatrix = (seq) => seq.reduce((M, g) => matMul(MATRICES[g], M), identity(2));

const matView = (M, label) => h('div', { class: 'mv-mat' }, h('span', { class: 'mv-label' }, label),
  h('table', { class: 'mv-table' }, h('tbody', {}, M.map((row) => h('tr', {}, row.map((x) => h('td', { class: 'mono' }, fmt(x, 3))))))));
const vecView = (v, label) => h('div', { class: 'mv-mat' }, h('span', { class: 'mv-label' }, label),
  h('table', { class: 'mv-table' }, h('tbody', {}, v.map((x) => h('tr', {}, h('td', { class: 'mono' }, fmt(x, 3)))))));

const GOALS = [
  { text: 'Con dos compuertas, consigue exactamente la matriz de Z', check: (seq, M) => seq.length === 2 && matNear(M, MATRICES.Z) },
  { text: 'Encuentra dos compuertas cuyo producto sea la identidad (no hacer nada)', check: (seq, M) => seq.length === 2 && matNear(M, identity(2)) },
  { text: 'Comprueba que el orden importa: H y después S no da la misma matriz que S y después H', check: (seq) => seq.join() === 'H,S' || seq.join() === 'S,H' },
];

export function mount(root) {
  let seq = ['H'], input = '|0⟩';
  const solved = new Set();
  const seqOut = h('p', { class: 'mono gs-seq', 'aria-live': 'polite' });
  const mats = h('div', { class: 'mv-row' });
  const product = h('div', { class: 'mv-row' });
  const note = h('p', { class: 'small' });
  const inBtns = Object.keys(INPUTS).map((k) => h('button', { type: 'button', class: 'chip mono', onclick: () => { input = k; render(); } }, k));
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('div', { class: 'btn-row', role: 'group', 'aria-label': 'Compuertas' }, Object.keys(MATRICES).map((g) => h('button', { type: 'button', class: 'btn mono', onclick: () => { if (seq.length < 4) { seq.push(g); render(); } } }, g))),
    seqOut,
    h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn', onclick: () => { seq.pop(); render(); } }, 'Deshacer'),
      h('button', { type: 'button', class: 'btn', onclick: () => { seq = []; render(); } }, 'Vaciar')),
    h('p', { class: 'widget-label' }, 'La matriz de cada compuerta'), mats,
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Estado de entrada'), inBtns),
    h('p', { class: 'widget-label' }, 'Producto y resultado'), product, note,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    inBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === input)));
    seqOut.textContent = seq.length ? `circuito: ${seq.join(' → ')}` : 'circuito vacío (la identidad)';
    clear(mats);
    seq.forEach((g, k) => mats.append(matView(MATRICES[g], `${k + 1}. ${g}`)));
    const M = sequenceMatrix(seq);
    clear(product);
    product.append(matView(M, seq.length ? `${[...seq].reverse().join(' · ')}` : 'I'), h('span', { class: 'mv-op' }, '×'), vecView(INPUTS[input], input), h('span', { class: 'mv-op' }, '='), vecView(matVec(M, INPUTS[input]), 'resultado'));
    note.textContent = seq.length > 1
      ? `Fíjate en el orden: en el circuito se aplica primero ${seq[0]}, pero en el producto de matrices ${seq[0]} va a la derecha, la más cercana al vector.`
      : 'Cada fila de la matriz por la columna del vector da una amplitud del resultado.';
    clear(chal);
    GOALS.forEach((g, k) => { if (g.check(seq, M)) solved.add(k); chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
