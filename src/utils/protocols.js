// Módulo 6: protocolos de comunicación cuántica.
// Todo se calcula con el simulador de vector de estado de src/utils/circuit.js
// (orden de Qiskit: q0 es el bit de la derecha). Valores comprobados con Qiskit 2.6.3.
//
//   · Par de Bell Φ+: H en q0 y CNOT de q0 a q1. Alice tiene q0 y Bob q1 (lecciones 6.1, 6.2 y 6.4).
//   · Teleportación: q0 es el estado de Alice, q1 su mitad del par y q2 la de Bob (lección 6.3).

import { zeroState, applyGate, applyCX, probabilitiesOf } from './circuit.js';

const R = Math.SQRT1_2;
const DEG = Math.PI / 180;

/** Par de Bell Φ+ = (|00⟩ + |11⟩)/√2. */
export const bellPair = () => applyCX(applyGate(zeroState(2), 'H', 0), 0, 1);

/** Probabilidades de un registro de dos qubits como objeto { '00': p, … } (cadenas q1q0). */
const asStrings = (s) => Object.fromEntries(probabilitiesOf(s).map((p, x) => [x.toString(2).padStart(s.n, '0'), p]));

// ---------- 6.1 No señalización ----------

/** Acciones que Alice puede hacer sobre su qubit (q0) antes de que ambos midan. */
export const ALICE_ACTIONS = ['nada', 'X', 'Z', 'H'];

/**
 * Alice aplica `action` a su qubit; después cada uno mide el suyo.
 * Devuelve las probabilidades conjuntas (cadena «bob alice», q1q0), la de que Bob
 * obtenga 1 y la de que los dos resultados coincidan.
 */
export function noSignaling(action) {
  let s = bellPair();
  if (action !== 'nada') s = applyGate(s, action, 0);
  const joint = asStrings(s);
  return { joint, bobOne: joint['10'] + joint['11'], agree: joint['00'] + joint['11'] };
}

/** Sortea una ronda: { alice, bob } con las probabilidades conjuntas. */
export function sampleJoint(joint, random = Math.random) {
  let u = random(), last = '00';
  for (const [k, p] of Object.entries(joint)) { if (p > 0) last = k; if (u < p) return { bob: Number(k[0]), alice: Number(k[1]) }; u -= p; }
  return { bob: Number(last[0]), alice: Number(last[1]) };
}

// ---------- 6.2 El juego CHSH ----------

/** Vectores de la base girada un ángulo t (grados) en el plano de amplitudes reales (lección 5.3). */
const basis = (t) => [[Math.cos(t * DEG), Math.sin(t * DEG)], [-Math.sin(t * DEG), Math.cos(t * DEG)]];

/**
 * Alice mide su mitad de Φ+ en la base girada α y Bob la suya en la girada β.
 * La amplitud del resultado (a, b) es el producto interno con u_a(α) ⊗ u_b(β) (lecciones 5.9 y 5.10).
 * Devuelve P[a][b].
 */
export function chshProbabilities(alpha, beta) {
  const A = basis(alpha), B = basis(beta);
  return [0, 1].map((a) => [0, 1].map((b) => ((A[a][0] * B[b][0] + A[a][1] * B[b][1]) * R) ** 2));
}

/** Regla del juego: ganan si los resultados coinciden, salvo cuando las dos preguntas son 1, que deben diferir. */
export const chshWins = (x, y, a, b) => (a !== b) === (x === 1 && y === 1);

/**
 * Probabilidad de ganar de una estrategia para cada pregunta (x, y) y en promedio.
 *   clásica:  { kind: 'clasica', a: [a(0), a(1)], b: [b(0), b(1)] }  (respuestas fijas)
 *   cuántica: { kind: 'cuantica', a: [α0, α1], b: [β0, β1] }        (ángulos en grados)
 */
export function chshWinProbability(strategy) {
  const per = [];
  for (const x of [0, 1]) for (const y of [0, 1]) {
    let p;
    if (strategy.kind === 'clasica') p = chshWins(x, y, strategy.a[x], strategy.b[y]) ? 1 : 0;
    else {
      const P = chshProbabilities(strategy.a[x], strategy.b[y]);
      p = [0, 1].reduce((s, a) => s + [0, 1].reduce((t, b) => t + (chshWins(x, y, a, b) ? P[a][b] : 0), 0), 0);
    }
    per.push({ x, y, p });
  }
  return { per, total: per.reduce((s, q) => s + q.p, 0) / 4 };
}

/** Las 16 estrategias clásicas deterministas y la mejor probabilidad de ganar (0,75). */
export function classicalStrategies() {
  const list = [];
  for (const a0 of [0, 1]) for (const a1 of [0, 1]) for (const b0 of [0, 1]) for (const b1 of [0, 1]) {
    const s = { kind: 'clasica', a: [a0, a1], b: [b0, b1] };
    list.push({ ...s, win: chshWinProbability(s).total });
  }
  return { list, best: Math.max(...list.map((s) => s.win)) };
}

/** Juega `rounds` rondas con preguntas al azar. Devuelve las victorias. */
export function playChsh(strategy, rounds, random = Math.random) {
  let wins = 0;
  for (let i = 0; i < rounds; i += 1) {
    const x = random() < 0.5 ? 0 : 1, y = random() < 0.5 ? 0 : 1;
    let a, b;
    if (strategy.kind === 'clasica') { a = strategy.a[x]; b = strategy.b[y]; } else {
      const P = chshProbabilities(strategy.a[x], strategy.b[y]);
      const u = random();
      const cum = [P[0][0], P[0][0] + P[0][1], P[0][0] + P[0][1] + P[1][0]];
      [a, b] = u < cum[0] ? [0, 0] : u < cum[1] ? [0, 1] : u < cum[2] ? [1, 0] : [1, 1];
    }
    if (chshWins(x, y, a, b)) wins += 1;
  }
  return wins;
}

/** Estrategia cuántica óptima: Alice 0° y 45°, Bob 22,5° y −22,5°. Gana con probabilidad cos²(22,5°) ≈ 0,854. */
export const CHSH_OPTIMAL = { kind: 'cuantica', a: [0, 45], b: [22.5, -22.5] };

// ---------- 6.3 Teleportación ----------

/** Estado de un qubit (lista de dos complejos [re, im]) a partir de sus ángulos de Bloch θ y φ, en grados. */
export const qubitFromBloch = (thetaDeg, phiDeg = 0) => {
  const t = (thetaDeg * DEG) / 2, f = phiDeg * DEG;
  return [[Math.cos(t), 0], [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f)]];
};

/**
 * Pasos del protocolo con el estado `psi` en q0:
 *   0 inicio, 1 par de Bell entre q1 y q2, 2 CNOT de q0 a q1, 3 H en q0.
 * Devuelve los cuatro vectores de estado de 3 qubits.
 */
export function teleportSteps(psi) {
  const s = zeroState(3);
  s.re[0] = psi[0][0]; s.im[0] = psi[0][1]; s.re[1] = psi[1][0]; s.im[1] = psi[1][1];
  const bell = applyCX(applyGate(s, 'H', 1), 1, 2);
  const cx = applyCX(bell, 0, 1);
  return [s, bell, cx, applyGate(cx, 'H', 0)];
}

/**
 * Qubit de Bob justo después de que Alice mida m0 (q0) y m1 (q1), antes de corregir.
 * Cada resultado sale con probabilidad 1/4 y deja a Bob con X^m1 Z^m0 |ψ⟩.
 */
export function bobBeforeCorrection(psi, m0, m1) {
  const s = teleportSteps(psi)[3];
  const idx = (k) => m0 + 2 * m1 + 4 * k;
  const v = [[s.re[idx(0)], s.im[idx(0)]], [s.re[idx(1)], s.im[idx(1)]]];
  const n = Math.hypot(v[0][0], v[0][1], v[1][0], v[1][1]);
  return { prob: n * n, state: v.map(([a, b]) => [a / n, b / n]) };
}

/** Correcciones de Bob: primero X, después Z (como en el circuito). */
export function correct(v, { x = false, z = false } = {}) {
  let w = v;
  if (x) w = [w[1], w[0]];
  if (z) w = [w[0], [-w[1][0], -w[1][1]]];
  return w;
}

/** Corrección que corresponde a los dos bits de Alice: X si m1 = 1, Z si m0 = 1. */
export const correctionFor = (m0, m1) => ({ x: m1 === 1, z: m0 === 1 });

/** Fidelidad |⟨u|v⟩|²: 1 si son el mismo estado (salvo una fase global). */
export function fidelity(u, v) {
  const re = u[0][0] * v[0][0] + u[0][1] * v[0][1] + u[1][0] * v[1][0] + u[1][1] * v[1][1];
  const im = u[0][0] * v[0][1] - u[0][1] * v[0][0] + u[1][0] * v[1][1] - u[1][1] * v[1][0];
  return re * re + im * im;
}

/**
 * Lo que ve Bob si no recibe los bits: la mezcla de los cuatro casos, cada uno con
 * probabilidad 1/4. Devuelve su matriz de densidad 2×2 de complejos: siempre I/2.
 */
export function bobWithoutBits(psi) {
  const rho = [[[0, 0], [0, 0]], [[0, 0], [0, 0]]];
  for (const m0 of [0, 1]) for (const m1 of [0, 1]) {
    const { prob, state: v } = bobBeforeCorrection(psi, m0, m1);
    for (const i of [0, 1]) for (const j of [0, 1]) {
      // v_i · conj(v_j)
      rho[i][j][0] += prob * (v[i][0] * v[j][0] + v[i][1] * v[j][1]);
      rho[i][j][1] += prob * (v[i][1] * v[j][0] - v[i][0] * v[j][1]);
    }
  }
  return rho;
}

// ---------- 6.4 Codificación superdensa ----------

/** Compuertas que Alice aplica a su qubit para cada mensaje «ab»: X si a = 1, Z si b = 1. */
export const encodingFor = (msg) => ({ x: msg[0] === '1', z: msg[1] === '1' });

const BELL = {
  'Φ+': [R, 0, 0, R],
  'Ψ+': [0, R, R, 0],
  'Φ−': [R, 0, 0, -R],
  'Ψ−': [0, R, -R, 0],
};

/** Nombre del estado de Bell de un registro de dos qubits (con amplitudes reales), salvo fase global. */
export function bellName(s) {
  for (const [name, v] of Object.entries(BELL)) {
    const ip = v.reduce((acc, a, k) => acc + a * s.re[k], 0);
    if (Math.abs(Math.abs(ip) - 1) < 1e-9) return name;
  }
  return null;
}

/**
 * Alice aplica X y/o Z a su qubit (q0) del par; Bob deshace el par (CNOT de q0 a q1 y H en q0) y mide.
 * Devuelve el estado compartido tras la codificación, su nombre y las probabilidades de lo que lee Bob.
 */
export function superdense({ x = false, z = false } = {}) {
  let s = bellPair();
  if (x) s = applyGate(s, 'X', 0);
  if (z) s = applyGate(s, 'Z', 0);
  const decoded = applyGate(applyCX(s, 0, 1), 'H', 0);
  return { shared: s, name: bellName(s), read: asStrings(decoded) };
}

/** Lo que obtiene un tercero que intercepta el qubit de Alice y lo mide: P(1), siempre 0,5. */
export function eavesdropperOne({ x = false, z = false } = {}) {
  const p = asStrings(superdense({ x, z }).shared);
  return p['01'] + p['11'];
}

/**
 * Lo que lee Bob si un tercero midió antes el qubit de Alice (en la base 0/1): la medición
 * colapsa el par y Bob ya no recibe el mensaje con certeza. Devuelve { '00': p, … }.
 */
export function superdenseWithSpy({ x = false, z = false } = {}) {
  const { shared } = superdense({ x, z });
  const out = { '00': 0, '01': 0, '10': 0, '11': 0 };
  for (const e of [0, 1]) {
    // Colapso: se queda con las amplitudes en las que q0 vale e y se reescala.
    const s = zeroState(2);
    s.re[0] = 0;
    let norm2 = 0;
    for (let k = 0; k < 4; k += 1) if ((k % 2) === e) { s.re[k] = shared.re[k]; s.im[k] = shared.im[k]; norm2 += shared.re[k] ** 2 + shared.im[k] ** 2; }
    if (norm2 < 1e-12) continue;
    const n = Math.sqrt(norm2);
    for (let k = 0; k < 4; k += 1) { s.re[k] /= n; s.im[k] /= n; }
    const read = asStrings(applyGate(applyCX(s, 0, 1), 'H', 0));
    for (const key of Object.keys(out)) out[key] += norm2 * read[key];
  }
  return out;
}
