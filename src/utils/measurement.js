// Unidad 3.6: medición de un qubit en dos bases, shots e histogramas.
// Amplitudes reales (las de las operaciones H, X, Z de la unidad 3.5).

import { basisLabel } from './qubit.js';

const R = Math.SQRT1_2;

/** Probabilidades en la base 0/1: el cuadrado de cada amplitud. */
export const probsZ = (a, b) => ({ '0': a * a, '1': b * b });

/** Probabilidades en la base +/−: se mezcla y se mide (las amplitudes de |+⟩ y |−⟩). */
export const probsX = (a, b) => ({ '+': ((a + b) * R) ** 2, '−': ((a - b) * R) ** 2 });

/**
 * Medición ideal de un qubit (a, b). En la base 'Z' el resultado es '0' o '1';
 * en la base 'X', '+' o '−'. Devuelve el resultado y el estado posterior.
 */
export function measureIn(basis, a, b, random = Math.random) {
  if (basis === 'Z') {
    const one = random() < b * b;
    return { outcome: one ? '1' : '0', after: one ? [0, 1] : [1, 0] };
  }
  const minus = random() < ((a - b) * R) ** 2;
  return { outcome: minus ? '−' : '+', after: minus ? [R, -R] : [R, R] };
}

/** Recuento de `shots` mediciones de una distribución `probs` (lista de 2ⁿ probabilidades). */
export function sampleCounts(probs, shots, random = Math.random) {
  const counts = new Array(probs.length).fill(0);
  for (let i = 0; i < shots; i += 1) {
    let u = random(), x = 0;
    while (x < probs.length - 1 && u >= probs[x]) { u -= probs[x]; x += 1; }
    // Por redondeo, el último índice con probabilidad nula no debe salir nunca.
    while (probs[x] === 0 && x > 0) x -= 1;
    counts[x] += 1;
  }
  return counts;
}

/** Recuento con el formato de Qiskit: {'00': 503, '11': 497}, sin las cadenas que no salieron. */
export function countsDict(counts, n) {
  const out = {};
  counts.forEach((c, x) => { if (c > 0) out[basisLabel(x, n)] = c; });
  return out;
}

/**
 * Distribución de resultados con un modelo de ruido simplificado:
 *  · con probabilidad `depol`, el circuito da una cadena al azar (errores de compuertas);
 *  · después, cada bit se lee mal con probabilidad `readout` (errores de medición).
 */
export function noisyProbs(probs, n, { depol = 0, readout = 0 } = {}) {
  const size = probs.length;
  const mixed = probs.map((p) => (1 - depol) * p + depol / size);
  const out = new Array(size).fill(0);
  for (let x = 0; x < size; x += 1) {
    for (let y = 0; y < size; y += 1) {
      let flips = 0;
      for (let k = 0; k < n; k += 1) flips += ((x ^ y) >> k) & 1;
      out[y] += mixed[x] * readout ** flips * (1 - readout) ** (n - flips);
    }
  }
  return out;
}

/** Distancia total de variación entre dos distribuciones: cuánto se parecen (0 = iguales, 1 = disjuntas). */
export const totalVariation = (p, q) => p.reduce((s, x, i) => s + Math.abs(x - q[i]), 0) / 2;
