// Simulador de circuitos de pocos qubits (vector de estado) para el Módulo 3.
// Convenio de Qiskit: el qubit 0 es el bit menos significativo (el de la derecha
// en las cadenas) y la línea de arriba en los diagramas.
// Las amplitudes se guardan como números complejos ({re, im}). Con H, X, Z, CNOT,
// CZ, SWAP y Toffoli siempre son reales; Y, S y T (unidad 3.5) las hacen complejas.

const R = Math.SQRT1_2;

/** Compuertas de un qubit: matrices 2×2 de números complejos [[a, b], [c, d]]. */
export const GATES = {
  H: { label: 'H', name: 'Mezcla (Hadamard)', matrix: [[[R, 0], [R, 0]], [[R, 0], [-R, 0]]] },
  X: { label: 'X', name: 'Intercambio de 0 y 1', matrix: [[[0, 0], [1, 0]], [[1, 0], [0, 0]]] },
  Z: { label: 'Z', name: 'Cambio de signo del 1', matrix: [[[1, 0], [0, 0]], [[0, 0], [-1, 0]]] },
  Y: { label: 'Y', name: 'Z y después X (salvo fase global)', matrix: [[[0, 0], [0, -1]], [[0, 1], [0, 0]]] },
  S: { label: 'S', name: 'Fase de 90°', matrix: [[[1, 0], [0, 0]], [[0, 0], [0, 1]]] },
  T: { label: 'T', name: 'Fase de 45°', matrix: [[[1, 0], [0, 0]], [[0, 0], [R, R]]] },
  Sdg: { label: 'S†', name: 'Deshace S (fase de −90°)', matrix: [[[1, 0], [0, 0]], [[0, 0], [0, -1]]] },
  Tdg: { label: 'T†', name: 'Deshace T (fase de −45°)', matrix: [[[1, 0], [0, 0]], [[0, 0], [R, -R]]] },
};

/**
 * Celdas de una columna: null (nada), una compuerta de GATES, 'ctrl' (punto de control),
 * 'targ' (⊕) o 'swap' (×). Combinaciones válidas en una columna:
 *   · solo compuertas de un qubit;
 *   · un ● y un ⊕ (CNOT);
 *   · con `multi`: dos ● y un ⊕ (Toffoli), dos ● solos (CZ) o dos × (SWAP).
 */
export const CTRL = 'ctrl';
export const TARG = 'targ';
export const SWAP = 'swap';
const MULTI = [CTRL, TARG, SWAP];

export function zeroState(n) {
  const re = new Float64Array(2 ** n), im = new Float64Array(2 ** n);
  re[0] = 1;
  return { n, re, im };
}

const copy = (s) => ({ n: s.n, re: Float64Array.from(s.re), im: Float64Array.from(s.im) });

export function applyGate(state, gate, q) {
  const s = copy(state), m = GATES[gate].matrix, step = 1 << q;
  for (let x = 0; x < s.re.length; x += 1) {
    if (x & step) continue;
    const y = x | step;
    const [ar, ai, br, bi] = [state.re[x], state.im[x], state.re[y], state.im[y]];
    const mul = ([cr, ci], vr, vi) => [cr * vr - ci * vi, cr * vi + ci * vr];
    const [p, q1] = [mul(m[0][0], ar, ai), mul(m[0][1], br, bi)];
    const [r, t] = [mul(m[1][0], ar, ai), mul(m[1][1], br, bi)];
    s.re[x] = p[0] + q1[0]; s.im[x] = p[1] + q1[1];
    s.re[y] = r[0] + t[0]; s.im[y] = r[1] + t[1];
  }
  return s;
}

/** X controlada por uno o varios qubits: si todos los controles valen 1, intercambia 0 y 1 en el objetivo. */
export function applyMCX(state, controls, target) {
  const s = copy(state), mask = controls.reduce((m, c) => m | (1 << c), 0), t = 1 << target;
  for (let x = 0; x < s.re.length; x += 1) {
    if ((x & mask) === mask && !(x & t)) {
      const y = x | t;
      [s.re[x], s.re[y]] = [state.re[y], state.re[x]];
      [s.im[x], s.im[y]] = [state.im[y], state.im[x]];
    }
  }
  return s;
}

/** CNOT: si el qubit de control vale 1, intercambia 0 y 1 en el objetivo. */
export const applyCX = (state, control, target) => applyMCX(state, [control], target);

/** CZ: cambia el signo de las amplitudes en las que los dos qubits valen 1. Es simétrica. */
export function applyCZ(state, a, b) {
  const s = copy(state), mask = (1 << a) | (1 << b);
  for (let x = 0; x < s.re.length; x += 1) if ((x & mask) === mask) { s.re[x] = -s.re[x]; s.im[x] = -s.im[x]; }
  return s;
}

/** SWAP: intercambia los valores de dos qubits. */
export function applySwap(state, a, b) {
  const s = copy(state), ma = 1 << a, mb = 1 << b;
  for (let x = 0; x < s.re.length; x += 1) {
    if ((x & ma) && !(x & mb)) {
      const y = (x & ~ma) | mb;
      [s.re[x], s.re[y]] = [state.re[y], state.re[x]];
      [s.im[x], s.im[y]] = [state.im[y], state.im[x]];
    }
  }
  return s;
}

const count = (col, g) => col.filter((c) => c === g).length;

/** ¿Es válida una columna? Devuelve un mensaje de error o null. Con `multi` admite CZ, SWAP y Toffoli. */
export function columnError(col, { multi = false } = {}) {
  const ctrls = count(col, CTRL), targs = count(col, TARG), swaps = count(col, SWAP);
  if (ctrls + targs + swaps === 0) return null;
  const others = col.some((c) => c && !MULTI.includes(c));
  if (!multi) {
    if (swaps > 0) return 'Este editor no tiene SWAP.';
    if (targs !== 1 || ctrls !== 1) return 'Una CNOT necesita exactamente un punto de control (●) y un objetivo (⊕) en la misma columna.';
    if (others) return 'En una columna con CNOT no puede haber otras compuertas.';
    return null;
  }
  if (others) return 'Una compuerta de varios qubits ocupa toda la columna: no puede haber otras compuertas en ella.';
  if (swaps > 0) return swaps === 2 && ctrls + targs === 0 ? null : 'Un SWAP necesita exactamente dos × en la misma columna, sin otros símbolos.';
  if (targs === 1 && (ctrls === 1 || ctrls === 2)) return null; // CNOT o Toffoli
  if (targs === 0 && ctrls === 2) return null; // CZ
  return 'Combinaciones válidas: ● y ⊕ (CNOT), ● ● y ⊕ (Toffoli), ● ● (CZ) o × × (SWAP).';
}

const positions = (col, g) => col.reduce((acc, c, q) => (c === g ? [...acc, q] : acc), []);

/** Aplica una columna completa (que se supone válida). */
export function applyColumn(state, col) {
  const ctrls = positions(col, CTRL), targs = positions(col, TARG), swaps = positions(col, SWAP);
  if (swaps.length === 2) return applySwap(state, swaps[0], swaps[1]);
  if (targs.length === 1 && ctrls.length > 0) return applyMCX(state, ctrls, targs[0]);
  if (ctrls.length === 2) return applyCZ(state, ctrls[0], ctrls[1]);
  return col.reduce((s, g, q) => (g && GATES[g] ? applyGate(s, g, q) : s), state);
}

/** Estado tras cada columna: [inicial, tras col 1, …]. Se detiene en la primera columna inválida. */
export function simulate(n, columns, options = {}) {
  const states = [zeroState(n)];
  for (const col of columns) {
    if (columnError(col, options)) break;
    states.push(applyColumn(states[states.length - 1], col));
  }
  return states;
}

export const probabilitiesOf = (s) => Array.from(s.re, (r, x) => r * r + s.im[x] * s.im[x]);

// ---------- Módulo 4: del dibujo al código de Qiskit ----------
const QISKIT_NAMES = { H: 'h', X: 'x', Z: 'z', Y: 'y', S: 's', T: 't', Sdg: 'sdg', Tdg: 'tdg' };

/**
 * Código de Qiskit equivalente a un circuito del editor (columnas válidas).
 * Usa los mismos métodos que Qiskit 2.x: h, x, cx, cz, swap, ccx, measure_all…
 */
export function toQiskit(n, columns, { multi = false, measure = true } = {}) {
  const lines = ['from qiskit import QuantumCircuit', '', `qc = QuantumCircuit(${n})`];
  for (const col of columns) {
    if (columnError(col, { multi })) break;
    const ctrls = positions(col, CTRL), targs = positions(col, TARG), swaps = positions(col, SWAP);
    if (swaps.length === 2) lines.push(`qc.swap(${swaps[0]}, ${swaps[1]})`);
    else if (targs.length === 1 && ctrls.length === 2) lines.push(`qc.ccx(${ctrls[0]}, ${ctrls[1]}, ${targs[0]})`);
    else if (targs.length === 1 && ctrls.length === 1) lines.push(`qc.cx(${ctrls[0]}, ${targs[0]})`);
    else if (ctrls.length === 2) lines.push(`qc.cz(${ctrls[0]}, ${ctrls[1]})`);
    else col.forEach((g, q) => { if (g && QISKIT_NAMES[g]) lines.push(`qc.${QISKIT_NAMES[g]}(${q})`); });
  }
  if (measure) lines.push('qc.measure_all()');
  return lines.join('\n');
}
