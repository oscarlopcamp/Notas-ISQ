// Unidad 3.5: compuertas de un qubit vistas en la esfera de Bloch.
// El estado se calcula con las matrices de src/utils/circuit.js (amplitudes
// complejas) y se convierte en ángulos de Bloch, que ignoran la fase global.

import { GATES, applyGate, zeroState } from './circuit.js';

const R = Math.SQRT1_2;

/** Estado de un qubit a partir de sus ángulos de Bloch θ y φ (radianes). */
export function stateFromBloch(theta, phi) {
  const s = zeroState(1);
  s.re[0] = Math.cos(theta / 2);
  s.re[1] = Math.sin(theta / 2) * Math.cos(phi);
  s.im[1] = Math.sin(theta / 2) * Math.sin(phi);
  return s;
}

/** Estados con nombre: los cuatro ya vistos en el Módulo 3. */
export const NAMED = {
  '|0⟩': [0, 0],
  '|1⟩': [Math.PI, 0],
  '|+⟩': [Math.PI / 2, 0],
  '|−⟩': [Math.PI / 2, Math.PI],
};

/** Aplica una compuerta de un qubit ('X', 'H', 'S'…). */
export const apply1 = (state, gate) => applyGate(state, gate, 0);

/** Aplica una secuencia de compuertas y devuelve todos los estados intermedios. */
export function runGates(gates, start = zeroState(1)) {
  const out = [start];
  for (const g of gates) out.push(apply1(out[out.length - 1], g));
  return out;
}

/**
 * Ángulos de Bloch de un estado: θ (desde el polo norte) y φ (fase relativa, en [0, 2π)).
 * Se elimina la fase global haciendo real y positiva la amplitud del 0.
 */
export function blochOf(state) {
  const [ar, ai, br, bi] = [state.re[0], state.im[0], state.re[1], state.im[1]];
  const a = Math.hypot(ar, ai), b = Math.hypot(br, bi);
  const theta = 2 * Math.atan2(b, a);
  if (b < 1e-9 || a < 1e-9) return { theta, phi: 0 };
  // fase de b menos fase de a
  let phi = Math.atan2(bi, br) - Math.atan2(ai, ar);
  phi = ((phi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  if (Math.abs(phi - 2 * Math.PI) < 1e-9) phi = 0;
  return { theta, phi };
}

/** Probabilidades de 0 y 1. */
export const probs1 = (state) => {
  const p0 = state.re[0] ** 2 + state.im[0] ** 2;
  return { p0, p1: 1 - p0 };
};

/** ¿Son el mismo estado salvo fase global? (mismo punto de la esfera). */
export function sameState(s, t, tol = 1e-9) {
  // |⟨s|t⟩| = 1 si y solo si difieren en una fase global.
  const re = s.re[0] * t.re[0] + s.im[0] * t.im[0] + s.re[1] * t.re[1] + s.im[1] * t.im[1];
  const im = s.re[0] * t.im[0] - s.im[0] * t.re[0] + s.re[1] * t.im[1] - s.im[1] * t.re[1];
  return Math.abs(Math.hypot(re, im) - 1) < tol;
}

/** Nombre del estado si es uno de los cuatro conocidos; si no, null. */
export function stateName(state) {
  for (const [name, [t, f]] of Object.entries(NAMED)) if (sameState(state, stateFromBloch(t, f))) return name;
  return null;
}

/**
 * Cada compuerta de un qubit es un giro de la esfera de Bloch: eje (x, y, z) y ángulo en grados.
 * x apunta a |+⟩, z a |0⟩ e y al punto del ecuador con fase 90°.
 */
export const GATE_AXES = {
  X: { axis: [1, 0, 0], angle: 180, where: 'del eje que pasa por |+⟩ y |−⟩' },
  Y: { axis: [0, 1, 0], angle: 180, where: 'del eje que pasa por los puntos del ecuador con fase 90° y 270°' },
  Z: { axis: [0, 0, 1], angle: 180, where: 'del eje vertical, que pasa por |0⟩ y |1⟩' },
  H: { axis: [R, 0, R], angle: 180, where: 'del eje diagonal, a medio camino entre |0⟩ y |+⟩' },
  S: { axis: [0, 0, 1], angle: 90, where: 'del eje vertical' },
  T: { axis: [0, 0, 1], angle: 45, where: 'del eje vertical' },
  Sdg: { axis: [0, 0, 1], angle: -90, where: 'del eje vertical' },
  Tdg: { axis: [0, 0, 1], angle: -45, where: 'del eje vertical' },
};

export const gateLabel = (g) => GATES[g]?.label ?? g;

/** Fase relativa en grados enteros (0–359), útil para mostrarla. */
export const phaseDegrees = (state) => Math.round((blochOf(state).phi * 180) / Math.PI) % 360;

// ---------- Módulo 4: ¿hacen lo mismo dos secuencias? (como Operator de Qiskit) ----------

/** Columnas del operador de una secuencia: lo que hace con |0⟩ y con |1⟩. */
function operatorOf(gates) {
  return [0, 1].map((k) => {
    const s = zeroState(1);
    if (k === 1) { s.re[0] = 0; s.re[1] = 1; }
    const out = runGates(gates, s).at(-1);
    return [[out.re[0], out.im[0]], [out.re[1], out.im[1]]];
  }).flat();
}

/**
 * Compara dos secuencias de compuertas de un qubit.
 * equal: mismo operador (Operator(a) == Operator(b)).
 * equiv: iguales salvo una fase global (Operator(a).equiv(Operator(b))).
 */
export function compareSequences(a, b, tol = 1e-9) {
  const u = operatorOf(a), v = operatorOf(b);
  const equal = u.every(([r, i], k) => Math.abs(r - v[k][0]) < tol && Math.abs(i - v[k][1]) < tol);
  // Fase c = u/v tomada de la entrada más grande de v; después se comprueba en todas.
  const k = v.reduce((best, [r, i], idx) => (Math.hypot(r, i) > Math.hypot(...v[best]) ? idx : best), 0);
  const [vr, vi] = v[k], [ur, ui] = u[k], d = vr * vr + vi * vi;
  const cr = (ur * vr + ui * vi) / d, ci = (ui * vr - ur * vi) / d;
  const equiv = Math.abs(Math.hypot(cr, ci) - 1) < tol
    && u.every(([r, i], idx) => Math.abs(r - (cr * v[idx][0] - ci * v[idx][1])) < tol && Math.abs(i - (cr * v[idx][1] + ci * v[idx][0])) < tol);
  return { equal, equiv };
}
