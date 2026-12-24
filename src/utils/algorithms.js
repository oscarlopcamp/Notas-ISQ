// Cálculos del Módulo 7 (algoritmos cuánticos). Todo es exacto salvo donde se indica.
// Convenio de Qiskit: en el índice i de un vector de estado, el qubit 0 es el bit menos
// significativo; la cadena se escribe con q(n−1) a la izquierda (bits(i, n)).
// Los valores coinciden con los programas de las lecciones (CPython 3.14) y con Qiskit 2.6.3.

const TAU = 2 * Math.PI;

/** Cadena de n bits del índice i, con q0 a la derecha (como Qiskit). */
export const bits = (i, n) => i.toString(2).padStart(n, '0');

/** Número de unos de un entero (para productos x·y bit a bit). */
const ones = (v) => { let c = 0; for (let x = v; x > 0; x = Math.floor(x / 2)) c += x % 2; return c; };
const andBits = (a, b) => { let r = 0, p = 1; for (let x = a, y = b; x > 0 && y > 0; x = Math.floor(x / 2), y = Math.floor(y / 2), p *= 2) if (x % 2 && y % 2) r += p; return r; };

// ---------------------------------------------------------------------------
// 7.1 Oráculos de fase y Deutsch–Jozsa
// ---------------------------------------------------------------------------

/** Aplica H a todos los qubits de un vector real: (1/√N) Σ_x (−1)^(x·y) a_x. */
export function hadamardAll(amps) {
  const N = amps.length, s = 1 / Math.sqrt(N);
  return amps.map((_, y) => s * amps.reduce((acc, a, x) => acc + (ones(andBits(x, y)) % 2 ? -a : a), 0));
}

/** Los tres estados del algoritmo de Deutsch–Jozsa para la función f (tabla de 0 y 1). */
export function djSteps(f) {
  const N = f.length, u = 1 / Math.sqrt(N);
  const s1 = f.map(() => u);                      // tras las H
  const s2 = f.map((v) => (v ? -u : u));          // tras el oráculo de fase: (−1)^f(x)
  const s3 = hadamardAll(s2);                     // tras las H finales
  return [s1, s2, s3];
}

/** 'constante', 'balanceada' u 'otra'. */
export function functionKind(f) {
  const s = f.reduce((a, b) => a + b, 0);
  return s === 0 || s === f.length ? 'constante' : s * 2 === f.length ? 'balanceada' : 'otra';
}

/** Consultas clásicas deterministas en el peor caso para n bits de entrada: 2^(n−1) + 1. */
export const classicalWorstCase = (n) => 2 ** (n - 1) + 1;

/** Una función balanceada al azar de N entradas. */
export function randomBalanced(N, random) {
  const idx = [...Array(N).keys()];
  for (let i = N - 1; i > 0; i -= 1) { const j = Math.floor(random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  const f = Array(N).fill(0);
  idx.slice(0, N / 2).forEach((i) => { f[i] = 1; });
  return f;
}

// ---------------------------------------------------------------------------
// 7.2, 7.5–7.7 Amplificación de amplitudes y Grover
// ---------------------------------------------------------------------------

export const uniform = (N) => Array(N).fill(1 / Math.sqrt(N));

/** Oráculo de fase: cambia el signo de las amplitudes marcadas. */
export const oracle = (amps, marked) => amps.map((a, i) => (marked.includes(i) ? -a : a));

/** Difusión (inversión sobre la media): a ↦ 2·media − a. */
export function diffusion(amps) {
  const mean = amps.reduce((s, a) => s + a, 0) / amps.length;
  return amps.map((a) => 2 * mean - a);
}

export const mean = (amps) => amps.reduce((s, a) => s + a, 0) / amps.length;

/** Estado tras k iteraciones de Grover (oráculo + difusión) desde la superposición uniforme. */
export function groverState(N, marked, k) {
  let s = uniform(N);
  for (let i = 0; i < k; i += 1) s = diffusion(oracle(s, marked));
  return s;
}

/** Probabilidad de medir un elemento marcado. */
export const markedProbability = (amps, marked) => marked.reduce((s, i) => s + amps[i] ** 2, 0);

/** Ángulo θ con sen θ = √(M/N): el estado empieza a θ de los «no marcados». */
export const groverTheta = (N, M) => Math.asin(Math.sqrt(M / N));

/** sen²((2k+1)θ): probabilidad de éxito tras k iteraciones. */
export const successProbability = (N, M, k) => (M === 0 ? 0 : Math.sin((2 * k + 1) * groverTheta(N, M)) ** 2);

/** Número de iteraciones que maximiza el éxito (el menor si hay empate). */
export function bestIterations(N, M) {
  if (M === 0 || M >= N) return 0;
  const limit = Math.ceil(Math.PI / (4 * groverTheta(N, M))) + 1;
  let best = 0;
  for (let k = 1; k <= limit; k += 1) if (successProbability(N, M, k) > successProbability(N, M, best) + 1e-12) best = k;
  return best;
}

/** Estimación habitual: ⌊(π/4)·√(N/M)⌋ iteraciones. */
export const groverEstimate = (N, M = 1) => Math.floor((Math.PI / 4) * Math.sqrt(N / M));

/**
 * Modelo simplificado de ruido: en cada iteración, con probabilidad p el estado se
 * convierte en la mezcla total (despolarización global). El éxito es entonces
 * (1−p)^k · sen²((2k+1)θ) + (1 − (1−p)^k) · M/N.
 */
export function noisySuccess(N, M, k, p) {
  const keep = (1 - p) ** k;
  return keep * successProbability(N, M, k) + (1 - keep) * (M / N);
}

/** Iteraciones óptimas con el modelo de ruido anterior (hasta `limit`). */
export function bestNoisyIterations(N, M, p, limit = 12) {
  let best = 0;
  for (let k = 1; k <= limit; k += 1) if (noisySuccess(N, M, k, p) > noisySuccess(N, M, best, p) + 1e-12) best = k;
  return best;
}

/** Búsqueda clásica: consultas medias abriendo cajas al azar hasta encontrar la única marcada. */
export const classicalAverage = (N) => (N + 1) / 2;

/** Muestreo de shots de una distribución (array de probabilidades). */
export function sampleCounts(probs, shots, random) {
  const counts = Array(probs.length).fill(0);
  for (let s = 0; s < shots; s += 1) {
    let u = random(), k = 0;
    while (k < probs.length - 1 && u >= probs[k]) { u -= probs[k]; k += 1; }
    counts[k] += 1;
  }
  return counts;
}

// ---------------------------------------------------------------------------
// 7.3 Transformada cuántica de Fourier
// ---------------------------------------------------------------------------

/**
 * QFT sobre un vector complejo {re, im}: y_k = (1/√N) Σ_j x_j e^{+2πi jk/N}.
 * Coincide con QFTGate de Qiskit. Con inverse, el exponente es negativo.
 */
export function qft({ re, im }, inverse = false) {
  const N = re.length, s = 1 / Math.sqrt(N), sign = inverse ? -1 : 1;
  const out = { re: Array(N).fill(0), im: Array(N).fill(0) };
  for (let k = 0; k < N; k += 1) {
    for (let j = 0; j < N; j += 1) {
      const ang = sign * TAU * ((j * k) % N) / N, c = Math.cos(ang), sn = Math.sin(ang);
      out.re[k] += s * (re[j] * c - im[j] * sn);
      out.im[k] += s * (re[j] * sn + im[j] * c);
    }
  }
  return out;
}

export function basisState(N, x) {
  const re = Array(N).fill(0); re[x] = 1;
  return { re, im: Array(N).fill(0) };
}

/** Superposición uniforme de las x < N con x ≡ offset (mod r). */
export function periodicState(N, r, offset = 0) {
  const xs = [];
  for (let x = offset % r; x < N; x += r) xs.push(x);
  const a = 1 / Math.sqrt(xs.length), re = Array(N).fill(0);
  xs.forEach((x) => { re[x] = a; });
  return { re, im: Array(N).fill(0), support: xs };
}

export const probabilities = ({ re, im }) => re.map((r, i) => r * r + im[i] * im[i]);

/** Fase (en vueltas, de 0 a 1) de una amplitud compleja; null si es casi nula. */
export function phaseTurns(re, im) {
  if (Math.hypot(re, im) < 1e-9) return null;
  const t = Math.atan2(im, re) / TAU;
  const v = t < -1e-12 ? t + 1 : t;
  return Math.abs(v) < 1e-9 || Math.abs(v - 1) < 1e-9 ? 0 : v;
}

// ---------------------------------------------------------------------------
// 7.4 Estimación de fase
// ---------------------------------------------------------------------------

/**
 * Distribución de los t qubits de conteo al estimar la fase φ (en vueltas) de un autovector:
 * P(k) = |(1/2^t) Σ_j e^{2πi j(φ − k/2^t)}|².
 */
export function qpeDistribution(phi, t) {
  const M = 2 ** t;
  return Array.from({ length: M }, (_, k) => {
    let re = 0, im = 0;
    const d = phi - k / M;
    for (let j = 0; j < M; j += 1) { re += Math.cos(TAU * j * d); im += Math.sin(TAU * j * d); }
    return (re * re + im * im) / (M * M);
  });
}

/** Resultado más probable y su probabilidad. */
export function mostLikely(probs) {
  let k = 0;
  probs.forEach((p, i) => { if (p > probs[k] + 1e-12) k = i; });
  return { k, p: probs[k] };
}

/** Distancia entre dos fases en la circunferencia (en vueltas). */
export const phaseError = (a, b) => { const d = Math.abs(a - b) % 1; return Math.min(d, 1 - d); };

// ---------------------------------------------------------------------------
// 7.8–7.11 Factorización y Shor
// ---------------------------------------------------------------------------

export function gcd(a, b) {
  let x = Math.abs(a), y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

/** a^e mod N (para N < 2^26, sin desbordar). */
export function modPow(a, e, N) {
  let r = 1 % N, b = a % N, k = e;
  while (k > 0) { if (k % 2) r = (r * b) % N; b = (b * b) % N; k = Math.floor(k / 2); }
  return r;
}

/** Orden de a módulo N: el menor r > 0 con a^r ≡ 1. Null si a y N no son coprimos. */
export function order(a, N) {
  if (gcd(a, N) !== 1) return null;
  let v = a % N, r = 1;
  while (v !== 1) { v = (v * a) % N; r += 1; }
  return r;
}

/** a^x mod N para x = 0..len−1. */
export const orderSequence = (a, N, len) => Array.from({ length: len }, (_, x) => modPow(a, x, N));

/** División de prueba: primer divisor ≥ 2 y número de divisiones probadas. */
export function trialDivision(N) {
  let d = 2, tries = 0;
  while (d * d <= N) { tries += 1; if (N % d === 0) return { factor: d, other: N / d, divisions: tries }; d += 1; }
  return { factor: null, other: null, divisions: tries };
}

export const isPrime = (n) => n >= 2 && trialDivision(n).factor === null;

/**
 * Pasos clásicos de Shor con a fijo: comprobar el mcd, hallar el orden r y, si r es par
 * y a^(r/2) ≢ −1 (mod N), los factores mcd(a^(r/2) ± 1, N).
 */
export function shorReduction(a, N) {
  const g = gcd(a, N);
  if (g !== 1) return { a, N, gcd: g, lucky: true, ok: true, factors: [g, N / g], reason: `mcd(${a}, ${N}) = ${g}: un factor sin necesidad del período` };
  const r = order(a, N);
  if (r % 2) return { a, N, gcd: 1, r, ok: false, reason: `el período r = ${r} es impar` };
  const half = modPow(a, r / 2, N);
  if (half === N - 1) return { a, N, gcd: 1, r, half, ok: false, reason: `a^(r/2) = ${half} ≡ −1 (mod ${N})` };
  const f1 = gcd(half - 1, N), f2 = gcd(half + 1, N);
  return { a, N, gcd: 1, r, half, ok: true, factors: [f1, f2], reason: `mcd(${half} − 1, ${N}) = ${f1} y mcd(${half} + 1, ${N}) = ${f2}` };
}

/**
 * Distribución exacta del registro de conteo (t qubits) en la búsqueda del orden:
 * mezcla a partes iguales de las estimaciones de fase de s/r, s = 0..r−1.
 */
export function shorDistribution(a, N, t) {
  const r = order(a, N);
  const out = Array(2 ** t).fill(0);
  for (let s = 0; s < r; s += 1) qpeDistribution(s / r, t).forEach((p, k) => { out[k] += p / r; });
  return out;
}

/** Convergentes de la fracción continua de p/q, como pares [numerador, denominador]. */
export function convergents(p, q) {
  const terms = [];
  let x = p, y = q;
  while (y) { terms.push(Math.floor(x / y)); [x, y] = [y, x % y]; }
  const out = [];
  let h0 = 1, h1 = 0, k0 = 0, k1 = 1;          // h_{-1}, h_{-2}, k_{-1}, k_{-2}
  for (const a of terms) {
    const h = a * h0 + h1, k = a * k0 + k1;
    out.push([h, k]);
    [h1, h0, k1, k0] = [h0, h, k0, k];
  }
  return out;
}

/** Del resultado medido k al candidato a período: el primer denominador q < N con a^q ≡ 1. */
export function orderFromMeasurement(k, t, a, N) {
  const conv = convergents(k, 2 ** t).filter(([, q]) => q < N);
  const hit = conv.find(([, q]) => modPow(a, q, N) === 1);
  return { convergents: conv, r: hit ? hit[1] : null, last: conv.length ? conv[conv.length - 1][1] : null };
}

/** Qubits lógicos del circuito de Beauregard (2003) para un número de n bits: 2n + 3. */
export const logicalQubits = (n) => 2 * n + 3;

/** Coste relativo de Shor (crece como n³) respecto a n0 bits. */
export const shorRelative = (n, n0 = 2048) => (n / n0) ** 3;

/** Coste heurístico de la criba general del cuerpo de números, exp(1,923·(ln N)^(1/3)·(ln ln N)^(2/3)). */
export function gnfsLog(n) {
  const lnN = n * Math.LN2;
  return Math.cbrt(64 / 9) * Math.cbrt(lnN) * Math.cbrt(Math.log(lnN)) ** 2;   // logaritmo natural del coste
}
export const gnfsRelative = (n, n0 = 2048) => Math.exp(gnfsLog(n) - gnfsLog(n0));

// ---------------------------------------------------------------------------
// 7.12–7.13 Circuitos variacionales y bucle híbrido
// ---------------------------------------------------------------------------

/** Valores esperados de X, Y y Z tras RY(θ) y RZ(φ) sobre |0⟩ (ángulos en radianes). */
export const expectations = (theta, phi) => ({ x: Math.sin(theta) * Math.cos(phi), y: Math.sin(theta) * Math.sin(phi), z: Math.cos(theta) });

/** Observables de coste: suma de Paulis con pesos. */
export const COSTS = {
  'X + Z': { x: 1, y: 0, z: 1 },
  'X + Y + Z': { x: 1, y: 1, z: 1 },
};

export function cost(theta, phi, w) {
  const e = expectations(theta, phi);
  return w.x * e.x + w.y * e.y + w.z * e.z;
}

/** Mínimo exacto de un observable a·X + b·Y + c·Z en un qubit: −√(a² + b² + c²). */
export const minimumCost = (w) => -Math.hypot(w.x, w.y, w.z);

/**
 * Estimación con shots: cada Pauli con peso no nulo se mide `shots` veces; cada medición
 * da +1 con probabilidad (1 + ⟨P⟩)/2. Devuelve el coste estimado.
 */
export function estimateCost(theta, phi, w, shots, random) {
  const e = expectations(theta, phi);
  let total = 0;
  for (const p of ['x', 'y', 'z']) {
    if (!w[p]) continue;
    const pPlus = (1 + e[p]) / 2;
    let sum = 0;
    for (let s = 0; s < shots; s += 1) sum += random() < pPlus ? 1 : -1;
    total += w[p] * sum / shots;
  }
  return total;
}

/** Circuitos distintos que hay que ejecutar para estimar el coste una vez (uno por Pauli). */
export const circuitsPerCost = (w) => ['x', 'y', 'z'].filter((p) => w[p]).length;

/**
 * Regla del desplazamiento de parámetros: ∂C/∂θ_i = [C(θ_i + π/2) − C(θ_i − π/2)] / 2.
 * `f` recibe un array de parámetros. Es exacta para rotaciones RX, RY y RZ.
 */
export function parameterShift(f, params) {
  return params.map((_, i) => {
    const plus = params.slice(), minus = params.slice();
    plus[i] += Math.PI / 2; minus[i] -= Math.PI / 2;
    return (f(plus) - f(minus)) / 2;
  });
}

/** Un paso de descenso por gradiente: θ ← θ − η·∇C. */
export const gradientStep = (params, grad, rate) => params.map((p, i) => p - rate * grad[i]);
