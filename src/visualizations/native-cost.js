// Coste en compuertas nativas: escribe un programa con compuertas de alto nivel y mira
// en cuántas compuertas nativas se convierte en dos chips con bases distintas.
// Datos: transpile(qc, basis_gates=…, optimization_level=0) con Qiskit 2.6.3,
// compuerta a compuerta (sin optimizar entre compuertas). Comprobado el 2026-12-20.

import { h, clear } from '../utils/dom.js';

export const NATIVE = {
  cx: { // base de IBM con CNOT: rz, sx, x, cx
    h: { rz: 2, sx: 1 }, x: { x: 1 }, y: { rz: 1, x: 1 }, z: { rz: 1 }, s: { rz: 1 }, t: { rz: 1 },
    cx: { cx: 1 }, cz: { rz: 4, sx: 2, cx: 1 }, swap: { cx: 3 }, ccx: { rz: 11, sx: 2, cx: 6 },
  },
  cz: { // base con CZ: rz, sx, x, cz
    h: { rz: 2, sx: 1 }, x: { x: 1 }, y: { rz: 1, x: 1 }, z: { rz: 1 }, s: { rz: 1 }, t: { rz: 1 },
    cx: { rz: 4, sx: 2, cz: 1 }, cz: { cz: 1 }, swap: { sx: 6, cz: 3 }, ccx: { rz: 35, sx: 14, cz: 6 },
  },
};
const PALETTE = ['h', 'x', 'y', 'z', 's', 't', 'cx', 'cz', 'swap', 'ccx'];
const ERR1 = 0.001, ERR2 = 0.01; // errores ilustrativos por compuerta (lección 2.6)
const TWO = ['cx', 'cz'];

/** Suma de compuertas nativas de un programa en una base. */
export function nativeCount(program, base) {
  const total = {};
  for (const g of program) for (const [n, k] of Object.entries(NATIVE[base][g])) total[n] = (total[n] || 0) + k;
  return total;
}

/** Probabilidad de éxito con errores independientes (modelo de la lección 2.6). */
export function successOf(total) {
  let p = 1;
  for (const [n, k] of Object.entries(total)) p *= (1 - (TWO.includes(n) ? ERR2 : ERR1)) ** k;
  return p;
}

export function mount(root) {
  let program = ['h', 'cx', 'ccx'];
  const pal = PALETTE.map((g) => h('button', { type: 'button', class: 'btn mono', onclick: () => { if (program.length < 12) { program.push(g); render(); } } }, g));
  const progOut = h('p', { class: 'mono gs-seq', 'aria-live': 'polite' });
  const table = h('div', { class: 'nc-table' });
  root.append(
    h('p', { class: 'small' }, 'Añade compuertas a tu programa (como métodos de QuantumCircuit). Debajo, en qué se convierten en dos chips: uno cuya compuerta de dos qubits es CNOT y otro cuya compuerta es CZ.'),
    h('div', { class: 'btn-row', role: 'group', 'aria-label': 'Compuertas' }, pal),
    progOut,
    h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn', onclick: () => { program.pop(); render(); } }, 'Deshacer'),
      h('button', { type: 'button', class: 'btn', onclick: () => { program = []; render(); } }, 'Vaciar')),
    table);
  function render() {
    progOut.textContent = program.length ? `programa: ${program.join(', ')}` : 'programa vacío';
    clear(table);
    for (const base of ['cx', 'cz']) {
      const total = nativeCount(program, base);
      const n = Object.values(total).reduce((a, b) => a + b, 0), two = total[base] || 0;
      table.append(
        h('b', {}, base === 'cx' ? 'Chip con CNOT' : 'Chip con CZ'),
        h('span', { class: 'mono' }, `${n} nativas (${two} de dos qubits) · ${Object.entries(total).map(([k, v]) => `${k}×${v}`).join(' ') || '—'} · éxito ≈ ${(successOf(total) * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`));
    }
  }
  render();
}
