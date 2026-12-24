// Pruebas del Módulo 7 (algoritmos cuánticos). Los valores coinciden con los programas de
// las lecciones (CPython 3.14) y con Qiskit 2.6.3 + Qiskit Aer 0.18.4 (2026-12-24).

import { suite, equal, assert } from './run.js';
import {
  djSteps, functionKind, classicalWorstCase,
  uniform, oracle, diffusion, groverState, markedProbability, successProbability, bestIterations, groverEstimate, noisySuccess, bestNoisyIterations,
  qft, basisState, periodicState, probabilities, phaseTurns,
  qpeDistribution, mostLikely, phaseError,
  gcd, modPow, order, trialDivision, shorReduction, shorDistribution, convergents, orderFromMeasurement,
  logicalQubits, shorRelative, gnfsRelative,
  COSTS, cost, minimumCost, parameterShift, gradientStep, estimateCost,
} from '../src/utils/algorithms.js';
import { seededRandom } from '../src/utils/hardware.js';

const close = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;
const r3 = (v) => Math.round(v * 1000) / 1000;

suite('7.1 Deutsch–Jozsa (src/utils/algorithms.js)', (t) => {
  const p000 = (f) => djSteps(f)[2][0] ** 2;
  t('constante → P(000) = 1; balanceada → 0 (como deutsch_jozsa.py)', () => {
    assert(close(p000(Array(8).fill(0)), 1) && close(p000(Array(8).fill(1)), 1));
    assert(close(p000([0, 1, 0, 1, 0, 1, 0, 1]), 0) && close(p000([0, 0, 0, 0, 1, 1, 1, 1]), 0));
  });
  t('«solo x = 0» da P(000) = 0,5625', () => assert(close(p000([1, 0, 0, 0, 0, 0, 0, 0]), 0.5625)));
  t('f = x0 XOR x2 da siempre 101 (como Qiskit)', () => assert(close(djSteps([0, 1, 0, 1, 1, 0, 1, 0])[2][5] ** 2, 1)));
  t('clasifica funciones y peor caso clásico 2^(n−1) + 1', () => {
    equal([functionKind([0, 0, 0, 0]), functionKind([0, 1, 1, 0]), functionKind([1, 0, 0, 0])], ['constante', 'balanceada', 'otra']);
    equal([classicalWorstCase(3), classicalWorstCase(10)], [5, 513]);
  });
});

suite('7.2 Amplificación de amplitudes', (t) => {
  t('N = 8: 0,781, 0,945, 0,330 y 0,012 (como amplificacion.py)', () => equal([1, 2, 3, 4].map((k) => r3(markedProbability(groverState(8, [5], k), [5]))), [0.781, 0.945, 0.33, 0.012]));
  t('la fórmula sen²((2k+1)θ) coincide con la simulación', () => [0, 1, 2, 3, 5].forEach((k) => assert(close(successProbability(16, 1, k), markedProbability(groverState(16, [3], k), [3])))));
  t('la difusión no cambia el estado uniforme y conserva la norma', () => {
    const u = uniform(8);
    assert(diffusion(u).every((a, i) => close(a, u[i])));
    const s = diffusion(oracle(u, [2]));
    assert(close(s.reduce((acc, a) => acc + a * a, 0), 1));
  });
  t('iteraciones óptimas: N = 4 → 1, 8 → 2, 16 → 3, 32 → 4; M = 2 de 8 → 1 (100 %)', () => {
    equal([4, 8, 16, 32].map((N) => bestIterations(N, 1)), [1, 2, 3, 4]);
    assert(bestIterations(8, 2) === 1 && close(successProbability(8, 2, 1), 1));
  });
});

suite('7.3 QFT', (t) => {
  t('período 4 desde 1: picos de 0,25 en 0, 2, 4 y 6 (como qft.py y QFTGate)', () => equal(probabilities(qft(periodicState(8, 4, 1))).map(r3), [0.25, 0, 0.25, 0, 0.25, 0, 0.25, 0]));
  t('|2⟩ da fases que avanzan un cuarto de vuelta', () => {
    const y = qft(basisState(8, 2));
    equal(y.re.map((re, k) => r3(phaseTurns(re, y.im[k]))), [0, 0.25, 0.5, 0.75, 0, 0.25, 0.5, 0.75]);
  });
  t('período 3 con N = 8: 0,375 en 0 y 0,243 en 3 y 5', () => {
    const p = probabilities(qft(periodicState(8, 3, 0))).map(r3);
    assert(p[0] === 0.375 && p[3] === 0.243 && p[5] === 0.243, String(p));
  });
  t('la QFT inversa deshace la QFT', () => {
    const x = periodicState(8, 2, 1), y = qft(qft(x), true);
    assert(y.re.every((v, i) => close(v, x.re[i])) && y.im.every((v) => close(v, 0)));
  });
});

suite('7.4 Estimación de fase', (t) => {
  t('T (1/8) con t = 3 da 001 con probabilidad 1 (como Qiskit)', () => { const m = mostLikely(qpeDistribution(1 / 8, 3)); assert(m.k === 1 && close(m.p, 1)); });
  t('1/3 con t = 3 da 011 con 0,688; con t = 6, 21/64 con 0,684', () => {
    const a = mostLikely(qpeDistribution(1 / 3, 3)), b = mostLikely(qpeDistribution(1 / 3, 6));
    assert(a.k === 3 && r3(a.p) === 0.688 && b.k === 21 && r3(b.p) === 0.684);
  });
  t('error < 0,01 con t = 6, no con t = 5', () => {
    const e = (t_) => phaseError(mostLikely(qpeDistribution(1 / 3, t_)).k / 2 ** t_, 1 / 3);
    assert(e(6) < 0.01 && e(5) > 0.01);
  });
  t('las probabilidades suman 1', () => assert(close(qpeDistribution(0.3, 5).reduce((a, b) => a + b, 0), 1)));
});

suite('7.5–7.7 Grover: consultas y ruido', (t) => {
  t('(π/4)·√N: 3, 12, 25 y 804 para N = 16, 256, 1024 y 2^20', () => equal([16, 256, 1024, 2 ** 20].map((N) => groverEstimate(N)), [3, 12, 25, 804]));
  t('con un 20 % de ruido y N = 32, lo mejor son 3 iteraciones (0,474)', () => {
    assert(bestNoisyIterations(32, 1, 0.2) === 3 && r3(noisySuccess(32, 1, 3, 0.2)) === 0.474 && r3(noisySuccess(32, 1, 4, 0.2)) === 0.428);
  });
  t('sin ruido, el modelo coincide con la fórmula ideal', () => assert(close(noisySuccess(16, 1, 3, 0), successProbability(16, 1, 3))));
  t('ejercicio 7.7: N = 8 y p = 0,3, una iteración (0,584) gana a dos (0,527)', () => assert(r3(noisySuccess(8, 1, 1, 0.3)) === 0.584 && r3(noisySuccess(8, 1, 2, 0.3)) === 0.527));
});

suite('7.8–7.11 Factorización y Shor', (t) => {
  t('división de prueba: 1000002 divisiones para 1000003 × 1000033 (como factorizar.py)', () => { const r = trialDivision(1000003 * 1000033); assert(r.factor === 1000003 && r.divisions === 1000002); });
  t('orden de 7 módulo 15 = 4 y potencias 1, 7, 4, 13', () => assert(order(7, 15) === 4 && [0, 1, 2, 3].map((x) => modPow(7, x, 15)).join() === '1,7,4,13'));
  t('reducción para N = 15: solo a = 14 falla (como periodo.py)', () => {
    const fails = [2, 4, 7, 8, 11, 13, 14].filter((a) => !shorReduction(a, 15).ok);
    equal(fails, [14]);
    equal(shorReduction(7, 15).factors.slice().sort((a, b) => a - b), [3, 5]);
  });
  t('N = 21: 4 y 16 tienen período impar; 5, 17 y 20 dan −1', () => {
    const odd = [], minus = [];
    for (let a = 2; a < 21; a += 1) if (gcd(a, 21) === 1) { const r = shorReduction(a, 21); if (!r.ok) (r.r % 2 ? odd : minus).push(a); }
    equal([odd, minus], [[4, 16], [5, 17, 20]]);
  });
  t('N = 35, a = 2: orden 12 y factores 5 y 7', () => { const r = shorReduction(2, 35); assert(r.r === 12 && r.factors.slice().sort((a, b) => a - b).join() === '5,7'); });
  t('Shor N = 15, a = 7, t = 8: cuatro picos de 0,25 en 0, 64, 128 y 192 (como shor.py y Qiskit)', () => {
    const d = shorDistribution(7, 15, 8);
    equal(d.map((p, k) => [k, r3(p)]).filter(([, p]) => p > 0.001), [[0, 0.25], [64, 0.25], [128, 0.25], [192, 0.25]]);
  });
  t('fracciones continuas: 192/256 → r = 4; 128/256 → candidato 2 que falla; 85/512 con a = 2, N = 21 → r = 6', () => {
    equal(convergents(192, 256), [[0, 1], [1, 1], [3, 4]]);
    assert(orderFromMeasurement(192, 8, 7, 15).r === 4 && orderFromMeasurement(128, 8, 7, 15).r === null && orderFromMeasurement(85, 9, 2, 21).r === 6);
  });
  t('recursos: 4099 qubits lógicos para 2048 bits; Shor ×8 y criba ×8,4·10^11 al duplicar (como recursos.py)', () => {
    assert(logicalQubits(2048) === 4099 && close(shorRelative(4096), 8));
    const g = gnfsRelative(4096);
    assert(g > 8.3e11 && g < 8.5e11, String(g));
  });
});

suite('7.12–7.13 Variacionales y bucle híbrido', (t) => {
  const W = COSTS['X + Y + Z'];
  t('X + Z con RY(θ): 1, 1,414, 0 y −1,414 en 0°, 45°, 135° y 225° (como variacional.py y el Estimator)', () => {
    equal([0, 45, 135, 225].map((g) => r3(cost(g * Math.PI / 180, 0, COSTS['X + Z'])) + 0), [1, 1.414, 0, -1.414]);
  });
  t('mínimo de X + Y + Z: −√3', () => assert(close(minimumCost(W), -Math.sqrt(3))));
  t('la regla del desplazamiento coincide con la derivada numérica', () => {
    const f = (p) => cost(p[0], p[1], W), p = [0.3, 0.7], g = parameterShift(f, p);
    const h_ = 1e-6, num = (f([p[0] + h_, p[1]]) - f([p[0] - h_, p[1]])) / (2 * h_);
    assert(close(g[0], num, 1e-6));
  });
  t('descenso con tasa 0,3 desde (0,3; 0,3): coste −1,4620 al empezar el paso 6 y −1,7319 al empezar el 12 (como Qiskit)', () => {
    let p = [0.3, 0.3]; const costs = [cost(p[0], p[1], W)];
    const f = (q) => cost(q[0], q[1], W);
    for (let i = 0; i < 12; i += 1) { p = gradientStep(p, parameterShift(f, p), 0.3); costs.push(f(p)); }
    assert(Math.round(costs[5] * 1e4) / 1e4 === -1.462 && Math.round(costs[11] * 1e4) / 1e4 === -1.7319, `${costs[5]} ${costs[11]}`);
  });
  t('con tasa 1,5 el coste sube en algún paso', () => {
    let p = [0.3, 0.3]; const f = (q) => cost(q[0], q[1], W); let prev = f(p), rose = false;
    for (let i = 0; i < 20; i += 1) { p = gradientStep(p, parameterShift(f, p), 1.5); const c = f(p); if (c > prev + 1e-9) rose = true; prev = c; }
    assert(rose);
  });
  t('la estimación con shots se acerca al valor exacto (10 000 shots, error < 0,05)', () => {
    const e = estimateCost(2, 4, W, 10000, seededRandom(1));
    assert(Math.abs(e - cost(2, 4, W)) < 0.05, String(e));
  });
});
