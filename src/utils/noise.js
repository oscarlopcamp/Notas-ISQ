// Unidad 3.7: ruido, decoherencia (T1 y T2) y el código de repetición.
// Modelos simplificados: decaimientos exponenciales y errores independientes.

/** Relajación: probabilidad de seguir midiendo 1 tras esperar t con un qubit preparado en |1⟩. */
export const relaxP1 = (t, T1) => Math.exp(-t / T1);

/**
 * Desfase: un qubit en |+⟩ espera t, se mezcla y se mide. Sin ruido daría siempre 0;
 * con el tiempo, la fase se desordena y la probabilidad de 0 tiende a 1/2.
 */
export const dephaseP0 = (t, T2) => 0.5 + 0.5 * Math.exp(-t / T2);

/** En cualquier qubit se cumple T2 ≤ 2·T1: perder energía también desordena la fase. */
export const clampT2 = (T1, T2) => Math.min(T2, 2 * T1);

/** Estima T1 a partir de una probabilidad medida p tras esperar t: T1 = −t / ln p. */
export const estimateT1 = (t, p) => (p > 0 && p < 1 ? -t / Math.log(p) : NaN);

// ---------- Código de repetición (lección 3.17) ----------

/** Comprobaciones de paridad de 3 bits: ¿q0 y q1 coinciden?, ¿q1 y q2 coinciden? (1 = no coinciden). */
export const syndrome = ([b0, b1, b2]) => [b0 ^ b1, b1 ^ b2];

/** Qué qubit corregir según el síndrome; −1 si no hay que corregir nada. */
export function correctionFor([s01, s12]) {
  if (s01 && !s12) return 0;
  if (s01 && s12) return 1;
  if (!s01 && s12) return 2;
  return -1;
}

/** Corrige un bloque de 3 bits a partir de su síndrome (sin mirar los datos). */
export function correct(bits) {
  const k = correctionFor(syndrome(bits));
  return k < 0 ? [...bits] : bits.map((b, i) => (i === k ? 1 - b : b));
}

/** Coeficiente binomial C(n, k). */
export function binom(n, k) {
  let r = 1;
  for (let i = 1; i <= k; i += 1) r = (r * (n - k + i)) / i;
  return r;
}

/**
 * Probabilidad de error lógico de un código de repetición de d copias (d impar), si cada
 * qubit sufre un error con probabilidad p: falla cuando se equivocan más de la mitad.
 */
export function logicalError(p, d) {
  let s = 0;
  for (let k = (d + 1) / 2; k <= d; k += 1) s += binom(d, k) * p ** k * (1 - p) ** (d - k);
  return s;
}

/** Simula `blocks` bloques de d bits con errores independientes; devuelve cuántos fallan. */
export function simulateBlocks(p, d, blocks, random = Math.random) {
  let fails = 0;
  for (let i = 0; i < blocks; i += 1) {
    let errors = 0;
    for (let k = 0; k < d; k += 1) if (random() < p) errors += 1;
    if (errors > d / 2) fails += 1;
  }
  return fails;
}
