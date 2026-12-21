// Pruebas del Módulo 3 (unidades 3.1 a 3.8). Los valores coinciden con los programas
// Python de las lecciones 3.3 y 3.4 (CPython 3.14).

import { suite, equal, assert } from './run.js';
import { probabilities, norm2, isNormalized, normalize, measure, fromTheta, blochProbabilities, blochPoint, ketText, mix, runOps, mixContributions, phaseMixP0, mixQubit, BELL, measurePair, isProduct, basisLabel, productState, ghzState, sampleIndex } from '../src/utils/qubit.js';
import { seededRandom } from '../src/utils/hardware.js';
import { simulate, columnError, probabilitiesOf, applyGate, zeroState, CTRL, TARG, SWAP } from '../src/utils/circuit.js';
import { QUESTIONS } from '../src/visualizations/circuit-quiz.js';
import { runGates, blochOf, sameState, stateName, stateFromBloch, NAMED, probs1, phaseDegrees } from '../src/utils/gates.js';
import { probsZ, probsX, measureIn, sampleCounts, countsDict, noisyProbs, totalVariation } from '../src/utils/measurement.js';
import { relaxP1, dephaseP0, clampT2, estimateT1, syndrome, correct, logicalError, simulateBlocks } from '../src/utils/noise.js';
import { COUPLINGS, distance, minSwaps, cnotsWithSwaps, connected } from '../src/utils/routing.js';
import { TECHS, SCENARIOS } from '../src/visualizations/qubit-anatomy.js';

const close = (a, b, eps = 1e-12) => Math.abs(a - b) < eps;
const R = Math.SQRT1_2;

suite('3.1 El qubit (src/utils/qubit.js)', (t) => {
  t('regla de Born: 0,6|0⟩ + 0,8|1⟩ da 0,36 y 0,64 (como amplitudes.py)', () => {
    const p = probabilities(0.6, 0.8);
    assert(close(p.p0, 0.36, 1e-12) && close(p.p1, 0.64, 1e-12), JSON.stringify(p));
  });
  t('el signo no cambia las probabilidades', () => equal(probabilities(0.6, -0.8), probabilities(0.6, 0.8)));
  t('[1, 1] no está normalizado; normalizado da 1/√2', () => {
    assert(!isNormalized(1, 1) && close(norm2(1, 1), 2));
    const [a, b] = normalize(1, 1);
    assert(close(a, Math.SQRT1_2) && close(b, Math.SQRT1_2) && isNormalized(a, b));
  });
  t('normalizar [3, 4] da [0,6, 0,8]', () => { const [a, b] = normalize(3, 4); assert(close(a, 0.6) && close(b, 0.8)); });
  t('normalizar [0, 0] es un error', () => { let threw = false; try { normalize(0, 0); } catch { threw = true; } assert(threw); });
  t('medir deja el qubit en el estado base del resultado', () => {
    const rnd = seededRandom(3);
    for (let i = 0; i < 50; i += 1) {
      const r = measure(Math.SQRT1_2, Math.SQRT1_2, rnd);
      equal(r.after, r.bit ? [0, 1] : [1, 0]);
      equal(measure(...r.after, rnd).bit, r.bit); // volver a medir repite el resultado
    }
  });
  t('los estados base dan siempre el mismo resultado', () => {
    const rnd = seededRandom(9);
    for (let i = 0; i < 50; i += 1) { equal(measure(1, 0, rnd).bit, 0); equal(measure(0, 1, rnd).bit, 1); }
  });
  t('las frecuencias se acercan a la probabilidad', () => {
    const rnd = seededRandom(11), [a, b] = fromTheta(2 * Math.asin(Math.sqrt(0.8)));
    let ones = 0;
    for (let i = 0; i < 20000; i += 1) ones += measure(a, b, rnd).bit;
    assert(Math.abs(ones / 20000 - 0.8) < 0.015, String(ones / 20000));
  });
  t('Bloch: tabla de bloch.py (0°, 60°, 90°, 120°, 180°)', () => {
    const got = [0, 60, 90, 120, 180].map((d) => Number(blochProbabilities((d * Math.PI) / 180).p0.toFixed(2)));
    equal(got, [1, 0.75, 0.5, 0.25, 0]);
  });
  t('Bloch: P(0) = (1 + altura)/2 y no depende de φ', () => {
    for (let d = 0; d <= 180; d += 15) {
      const th = (d * Math.PI) / 180, p0 = blochProbabilities(th).p0;
      [0, 1, 2, 3].forEach((ph) => assert(close(p0, (1 + blochPoint(th, ph).z) / 2, 1e-12), `θ=${d}`));
    }
  });
  t('Bloch: los puntos están en la esfera de radio 1', () => {
    for (let i = 0; i < 20; i += 1) { const p = blochPoint(i * 0.3, i * 0.7); assert(close(p.x ** 2 + p.y ** 2 + p.z ** 2, 1)); }
  });
  t('fromTheta coincide con la regla de Born', () => {
    const [a, b] = fromTheta(Math.PI / 3);
    assert(close(a * a, blochProbabilities(Math.PI / 3).p0));
  });
  t('ketText escribe los estados como en la lección 3.2', () => {
    equal([ketText(1, 0), ketText(0, 1), ketText(0.6, 0.8), ketText(0.8, -0.6), ketText(0, -1), ketText(Math.SQRT1_2, -Math.SQRT1_2)],
      ['|0⟩', '|1⟩', '0.6|0⟩ + 0.8|1⟩', '0.8|0⟩ − 0.6|1⟩', '−|1⟩', '0.707|0⟩ − 0.707|1⟩']);
  });
});

suite('3.2 Propiedades cuánticas (src/utils/qubit.js)', (t) => {
  const R = Math.SQRT1_2;
  const near = (u, v) => u.every((x, i) => close(x, v[i], 1e-12));
  t('mezcla: |0⟩→|+⟩, |1⟩→|−⟩, |+⟩→|0⟩, |−⟩→|1⟩ (tabla de la lección 3.5)', () => {
    assert(near(mix(1, 0), [R, R]) && near(mix(0, 1), [R, -R]) && near(mix(R, R), [1, 0]) && near(mix(R, -R), [0, 1]));
  });
  t('mezclar dos veces devuelve el estado (como interferencia.py)', () => {
    for (const s of [[0.6, 0.8], [0.8, -0.6], [1, 0]]) assert(near(mix(...mix(...s)), s));
  });
  t('secuencias de la lección 3.8: MM → |0⟩, MSM → |1⟩, MSMSM → −|−⟩, MXM → |0⟩', () => {
    const last = (ops) => runOps(ops).at(-1);
    assert(near(last('MM'), [1, 0]) && near(last('MSM'), [0, 1]) && near(last('MSMSM'), [-R, R]) && near(last('MXM'), [1, 0]));
  });
  t('las contribuciones de una mezcla suman la amplitud de salida', () => {
    const c = mixContributions(R, R), out = mix(R, R);
    assert(close(c.to0[0] + c.to0[1], out[0]) && close(c.to1[0] + c.to1[1], out[1]) && close(c.to1[0] + c.to1[1], 0));
  });
  t('fase: tabla de fase.py (0°, 45°, 90°, 135°, 180°)', () => {
    equal([0, 45, 90, 135, 180].map((d) => Number(phaseMixP0((d * Math.PI) / 180).toFixed(2))), [1, 0.85, 0.5, 0.15, 0]);
  });
  t('fase con amplitudes reales: 0° es |+⟩ y 180° es |−⟩ al mezclar', () => {
    assert(close(phaseMixP0(0), mix(R, R)[0] ** 2) && close(phaseMixP0(Math.PI), mix(R, -R)[0] ** 2));
  });
  t('la fase global no cambia ninguna probabilidad tras mezclar', () => {
    for (const s of [[0.6, 0.8], [R, -R]]) {
      const a = mix(...s), b = mix(-s[0], -s[1]);
      assert(close(a[0] ** 2, b[0] ** 2) && close(a[1] ** 2, b[1] ** 2));
    }
  });
  t('el estado de Bell está entrelazado; |+⟩|+⟩ no', () => assert(!isProduct(BELL) && isProduct([0.5, 0.5, 0.5, 0.5])));
  t('mezclar los dos qubits del estado de Bell lo deja igual (coinciden siempre)', () => {
    assert(near(mixQubit(mixQubit(BELL, 0), 1), BELL));
  });
  t('par clásico mezclado: los cuatro resultados equiprobables (coinciden la mitad)', () => {
    for (const s of [[1, 0, 0, 0], [0, 0, 0, 1]]) mixQubit(mixQubit(s, 0), 1).forEach((x) => assert(close(x * x, 0.25)));
  });
  t('(|01⟩ + |10⟩)/√2 tras mezclar ambos da (|00⟩ − |11⟩)/√2 (ejercicio 3.7)', () => {
    assert(near(mixQubit(mixQubit([0, R, R, 0], 0), 1), [R, 0, 0, -R]));
  });
  t('medir el estado de Bell da solo 00 y 11, con frecuencias parecidas', () => {
    const rnd = seededRandom(21), c = { '00': 0, '01': 0, '10': 0, '11': 0 };
    for (let i = 0; i < 10000; i += 1) c[measurePair(BELL, rnd)] += 1;
    assert(c['01'] === 0 && c['10'] === 0 && Math.abs(c['00'] / 10000 - 0.5) < 0.02, JSON.stringify(c));
  });
  t('measurePair nunca devuelve un resultado de amplitud nula, aunque el redondeo no sume 1', () => {
    for (let k = 0; k < 200; k += 1) assert(measurePair([0, 0, 0, 0.9999999], () => 0.99999999999) === '11');
    assert(measurePair([0.9999999, 0, 0, 0], () => 0.99999999999) === '00');
  });
});

suite('3.3 Sistemas de n qubits (src/utils/qubit.js)', (t) => {
  const R = Math.SQRT1_2;
  t('etiquetas con el convenio de Qiskit: 6 con 3 qubits es 110', () => equal([basisLabel(6, 3), basisLabel(1, 2), basisLabel(8, 4)], ['110', '01', '1000']));
  t('qubit 0 en |+⟩ y qubit 1 en |0⟩ dan 00 y 01 (como la guía de Qiskit y varios_qubits.py)', () => {
    const s = productState([[R, R], [1, 0]]);
    assert(close(s[0], R) && close(s[1], R) && s[2] === 0 && s[3] === 0, JSON.stringify(s));
  });
  t('qubits 1 y 2 en 1 y qubit 0 en 0: solo el número 6', () => {
    const s = productState([[1, 0], [0, 1], [0, 1]]);
    assert(s[6] === 1 && s.filter((a) => a !== 0).length === 1);
  });
  t('n qubits en |+⟩: 2ⁿ amplitudes iguales a 1/√(2ⁿ)', () => {
    for (let n = 1; n <= 5; n += 1) {
      const s = productState(Array(n).fill([R, R]));
      assert(s.length === 2 ** n && s.every((a) => close(a, 1 / Math.sqrt(2 ** n))), `n=${n}`);
    }
  });
  t('los estados producto están normalizados', () => {
    const s = productState([[0.6, 0.8], [R, -R], [0, 1]]);
    assert(close(s.reduce((p, a) => p + a * a, 0), 1));
  });
  t('ejercicio de la lección: P(11) = 0,32', () => assert(close(productState([[0.6, 0.8], [R, R]])[3] ** 2, 0.32)));
  t('con dos qubits, productState coincide con isProduct', () => assert(isProduct(productState([[0.6, 0.8], [R, -R]])) && !isProduct(ghzState(2))));
  t('GHZ: solo 00…0 y 11…1, y medir da siempre todos iguales', () => {
    const rnd = seededRandom(13);
    for (let n = 2; n <= 5; n += 1) {
      const g = ghzState(n);
      for (let i = 0; i < 200; i += 1) { const x = sampleIndex(g, rnd); assert(x === 0 || x === 2 ** n - 1, `n=${n} x=${x}`); }
    }
  });
});

suite('3.4 Circuitos (src/utils/circuit.js)', (t) => {
  const R = Math.SQRT1_2;
  const amps = (n, cols) => Array.from(simulate(n, cols).at(-1).re);
  const near = (u, v) => u.every((x, i) => close(x, v[i], 1e-12));
  t('par de Bell: H en q0 y CNOT q0→q1 (como circuito.py)', () => assert(near(amps(2, [['H', null], [CTRL, TARG]]), [R, 0, 0, R])));
  t('tras la H, solo |00⟩ y |01⟩ (q0 es el bit de la derecha)', () => assert(near(Array.from(simulate(2, [['H', null]])[1].re), [R, R, 0, 0])));
  t('X en q1 da |10⟩ (el ejemplo de la guía de Qiskit)', () => assert(near(amps(2, [[null, 'X']]), [0, 0, 1, 0])));
  t('GHZ de 3 qubits', () => assert(near(amps(3, [['H', null, null], [CTRL, TARG, null], [CTRL, null, TARG]]), [R, 0, 0, 0, 0, 0, 0, R])));
  t('H Z H = X y H H = identidad (lección 3.8)', () => {
    assert(near(amps(1, [['H'], ['Z'], ['H']]), [0, 1]) && near(amps(1, [['H'], ['H']]), [1, 0]));
  });
  t('las mismas operaciones que el simulador de la unidad 3.2', () => {
    const s = applyGate(applyGate(zeroState(1), 'H'), 'Z');
    assert(near(Array.from(s.re), [R, -R]));
  });
  t('columnas inválidas: dos controles, un ⊕ sin ●, compuerta junto a CNOT', () => {
    assert(columnError([CTRL, CTRL]) && columnError([TARG, null]) && columnError([CTRL, TARG, 'H']) && !columnError([CTRL, TARG]) && !columnError(['H', 'X']));
  });
  t('la simulación se detiene en la primera columna inválida', () => equal(simulate(2, [['H', null], [TARG, null], ['X', null]]).length, 2));
  t('ejercicio: H, CNOT y X en q1 dan 10 y 01', () => assert(near(amps(2, [['H', null], [CTRL, TARG], [null, 'X']]), [0, R, R, 0])));
  t('las probabilidades suman 1', () => assert(close(probabilitiesOf(simulate(3, [['H', 'H', 'X'], [null, CTRL, TARG]]).at(-1)).reduce((a, b) => a + b, 0), 1)));
  t('las respuestas del cuestionario coinciden con la simulación', () => {
    const expected = [[1], [2], [0, 1], [1], [0, 3]]; // índices con probabilidad > 0
    QUESTIONS.forEach((q, i) => {
      const nz = probabilitiesOf(simulate(q.n, q.cols).at(-1)).map((p, x) => [p, x]).filter(([p]) => p > 1e-9).map(([, x]) => x);
      equal(nz, expected[i], `pregunta ${i + 1}`);
    });
  });
});


suite('3.5 Compuertas de un qubit (src/utils/gates.js)', (t) => {
  const from = (name) => stateFromBloch(...NAMED[name]);
  const after = (gates, start = '|0⟩') => runGates(gates, from(start)).at(-1);
  t('tabla de la lección 3.11: X, H y Z sobre los cuatro estados', () => {
    const table = { '|0⟩': ['|1⟩', '|+⟩', '|0⟩'], '|1⟩': ['|0⟩', '|−⟩', '|1⟩'], '|+⟩': ['|+⟩', '|0⟩', '|−⟩'], '|−⟩': ['|−⟩', '|1⟩', '|+⟩'] };
    Object.entries(table).forEach(([s, outs]) => ['X', 'H', 'Z'].forEach((g, i) => equal(stateName(after([g], s)), outs[i], `${g}${s}`)));
  });
  t('H Z H = X y H X H = Z en los cuatro estados', () => Object.keys(NAMED).forEach((s) => {
    assert(sameState(after(['H', 'Z', 'H'], s), after(['X'], s)) && sameState(after(['H', 'X', 'H'], s), after(['Z'], s)), s);
  }));
  t('dos veces la misma (X, H, Z) no hace nada', () => ['X', 'H', 'Z'].forEach((g) => assert(sameState(after([g, g], '|+⟩'), from('|+⟩')) && sameState(after([g, g], '|0⟩'), from('|0⟩')), g)));
  t('el orden importa: H, Z da |−⟩ y Z, H da |+⟩', () => { equal(stateName(after(['H', 'Z'])), '|−⟩'); equal(stateName(after(['Z', 'H'])), '|+⟩'); });
  t('fases: T T = S, S S = Z, T⁴ = Z, T⁸ = nada, S S† = nada (como fases.py)', () => {
    const p = (gs) => phaseDegrees(after(gs, '|+⟩'));
    equal([p(['T']), p(['S']), p(['T', 'T']), p(['S', 'S']), p(['T', 'T', 'T', 'T']), p(['S', 'Sdg']), p(['Tdg'])], [45, 90, 90, 180, 180, 0, 315]);
    assert(sameState(after(Array(8).fill('T'), '|+⟩'), from('|+⟩')));
  });
  t('S y T no cambian las probabilidades', () => ['S', 'T', 'Sdg', 'Tdg', 'Z'].forEach((g) => {
    const s = stateFromBloch(1.1, 0.4);
    assert(Math.abs(probs1(runGates([g], s).at(-1)).p0 - probs1(s).p0) < 1e-12, g);
  }));
  t('tras S y H, P(0) = cos²(45°) = 0,5', () => assert(close(probs1(after(['S', 'H'], '|+⟩')).p0, 0.5)));
  t('Y equivale a Z y después X, salvo fase global', () => Object.keys(NAMED).concat([]).forEach((s) => assert(sameState(after(['Y'], s), after(['Z', 'X'], s)), s)));
  t('ángulos de Bloch: H|0⟩ en el ecuador con fase 0; S|+⟩ con fase 90°', () => {
    const b = blochOf(after(['H']));
    assert(close(b.theta, Math.PI / 2) && close(b.phi, 0));
    equal(phaseDegrees(after(['S'], '|+⟩')), 90);
  });
  t('X|−⟩ = −|−⟩: mismo estado salvo fase global', () => {
    const s = after(['X'], '|−⟩');
    assert(close(s.re[0], -R) && close(s.re[1], R) && stateName(s) === '|−⟩');
  });
});

suite('3.5 Compuertas de varios qubits (src/utils/circuit.js)', (t) => {
  const R = Math.SQRT1_2;
  const amps = (n, cols) => Array.from(simulate(n, cols, { multi: true }).at(-1).re);
  const near = (u, v) => u.every((x, i) => close(x, v[i], 1e-12));
  const basis = (n, x) => { const cols = []; for (let q = 0; q < n; q += 1) if ((x >> q) & 1) { const c = Array(n).fill(null); c[q] = 'X'; cols.push(c); } return cols; };
  const unit = (n, x) => Array.from({ length: 2 ** n }, (_, i) => (i === x ? 1 : 0));
  t('SWAP: |01⟩ → |10⟩ y |11⟩ → |11⟩', () => { assert(near(amps(2, [...basis(2, 1), [SWAP, SWAP]]), unit(2, 2))); assert(near(amps(2, [...basis(2, 3), [SWAP, SWAP]]), unit(2, 3))); });
  t('CZ entre dos |+⟩: solo |11⟩ cambia de signo', () => assert(near(amps(2, [['H', 'H'], [CTRL, CTRL]]), [0.5, 0.5, 0.5, -0.5])));
  t('CZ sobre |+⟩|+⟩ entrelaza (como en la lección 3.13)', () => assert(!isProduct(amps(2, [['H', 'H'], [CTRL, CTRL]]))));
  t('H, CZ, H en el objetivo = CNOT (para las cuatro entradas)', () => [0, 1, 2, 3].forEach((x) => {
    const viaCZ = amps(2, [...basis(2, x), [null, 'H'], [CTRL, CTRL], [null, 'H']]);
    const cnot = amps(2, [...basis(2, x), [CTRL, TARG]]);
    assert(near(viaCZ, cnot), `entrada ${x}`);
  }));
  t('tres CNOT alternas = SWAP', () => assert(near(amps(2, [['H', null], ['Z', 'X'], [CTRL, TARG], [TARG, CTRL], [CTRL, TARG]]), amps(2, [['H', null], ['Z', 'X'], [SWAP, SWAP]]))));
  t('Toffoli: tabla de verdad (como compuertas2.py)', () => {
    const out = [0, 1, 2, 3].map((x) => probabilitiesOf(simulate(3, [...basis(3, x), [CTRL, CTRL, TARG]], { multi: true }).at(-1)).findIndex((p) => p > 0.5));
    equal(out, [0, 1, 2, 7]);
  });
  t('columnas válidas con multi: CNOT, Toffoli, CZ y SWAP; inválidas: SWAP suelto, compuerta junto a CZ', () => {
    const m = { multi: true };
    assert(!columnError([CTRL, TARG, null], m) && !columnError([CTRL, CTRL, TARG], m) && !columnError([CTRL, CTRL, null], m) && !columnError([SWAP, null, SWAP], m));
    assert(columnError([SWAP, null, null], m) && columnError([CTRL, CTRL, 'H'], m) && columnError([SWAP, SWAP, SWAP], m) && columnError([CTRL, null, null], m));
  });
  t('sin multi, el editor de la lección 3.10 sigue siendo estricto', () => assert(columnError([CTRL, CTRL]) && columnError([SWAP, SWAP]) && !columnError([CTRL, TARG])));
  t('Y, S y T en el simulador de circuitos: S S = Z sobre |+⟩', () => {
    const s = simulate(1, [['H'], ['S'], ['S']]).at(-1), z = simulate(1, [['H'], ['Z']]).at(-1);
    assert(close(s.re[1], z.re[1]) && close(s.im[1], z.im[1]) && close(z.re[1], -R));
  });
});

suite('3.6 Medición y shots (src/utils/measurement.js)', (t) => {
  t('probabilidades en las dos bases', () => {
    equal(probsZ(0.6, 0.8)['1'].toFixed(2), '0.64');
    assert(close(probsX(R, R)['+'], 1) && close(probsX(R, -R)['−'], 1) && close(probsX(1, 0)['+'], 0.5));
  });
  t('medir en la base +/− deja |+⟩ o |−⟩; medir otra vez repite', () => {
    const rnd = seededRandom(5);
    for (let i = 0; i < 50; i += 1) {
      const r = measureIn('X', 1, 0, rnd);
      equal(r.after, r.outcome === '+' ? [R, R] : [R, -R]);
      equal(measureIn('X', ...r.after, rnd).outcome, r.outcome);
    }
  });
  t('|0⟩ medido en la base +/− da los dos resultados', () => {
    const rnd = seededRandom(8), seen = new Set();
    for (let i = 0; i < 100; i += 1) seen.add(measureIn('X', 1, 0, rnd).outcome);
    equal([...seen].sort(), ['+', '−']);
  });
  t('recuentos: suman los shots y nunca sale una cadena imposible', () => {
    const c = sampleCounts([0.5, 0, 0, 0.5], 5000, seededRandom(2));
    equal(c[0] + c[3], 5000); equal(c[1] + c[2], 0);
    equal(Object.keys(countsDict(c, 2)).sort(), ['00', '11']);
  });
  t('las frecuencias se acercan a las probabilidades', () => {
    const c = sampleCounts([0.36, 0.64], 20000, seededRandom(4));
    assert(Math.abs(c[1] / 20000 - 0.64) < 0.015, c.join());
  });
  t('modelo de ruido: sin ruido no cambia nada; con ruido suma 1 y aparecen 01 y 10', () => {
    const bell = [0.5, 0, 0, 0.5];
    equal(noisyProbs(bell, 2), bell);
    const m = 0.03, nz = noisyProbs(bell, 2, { readout: m });
    assert(close(nz.reduce((a, b) => a + b, 0), 1) && close(nz[1], m * (1 - m)) && close(nz[2], m * (1 - m)));
    const dep = noisyProbs(bell, 2, { depol: 0.2 });
    assert(close(dep[1], 0.05) && close(dep[0], 0.45) && close(totalVariation(bell, dep), 0.1));
  });
});

suite('3.7 Ruido y corrección de errores (src/utils/noise.js)', (t) => {
  t('relajación: tras T1 sigue en 1 el 37 % (como decoherencia.py)', () => assert(close(relaxP1(100, 100), Math.exp(-1)) && relaxP1(0, 50) === 1));
  t('desfase: de 1 a 1/2', () => assert(dephaseP0(0, 60) === 1 && close(dephaseP0(1e9, 60), 0.5) && Number(dephaseP0(100, 60).toFixed(2)) === 0.59));
  t('T2 nunca supera 2·T1', () => { equal(clampT2(100, 250), 200); equal(clampT2(100, 60), 60); });
  t('estimar T1 deshace la relajación (ejemplo de decoherencia.py: 100 µs)', () => { assert(close(estimateT1(50, relaxP1(50, 73)), 73, 1e-9)); equal(Math.round(estimateT1(80, 0.45)), 100); });
  t('código de repetición: corrige cualquier error único', () => [[0, 0, 0], [1, 1, 1]].forEach((good) => [0, 1, 2].forEach((k) => {
    const b = good.map((v, i) => (i === k ? 1 - v : v));
    equal(correct(b), good, `${good} con error en q${k}`);
  })));
  t('dos errores producen un error lógico; el síndrome de 000 es (0, 0)', () => { equal(correct([1, 1, 0]), [1, 1, 1]); equal(correct([1, 0, 1]), [1, 1, 1]); equal(syndrome([0, 0, 0]), [0, 0]); });
  t('error lógico: 3p² − 2p³ con 3 copias, p con 1 y 0,5 en el umbral', () => {
    [0.01, 0.05, 0.2].forEach((p) => assert(close(logicalError(p, 3), 3 * p * p - 2 * p ** 3), String(p)));
    assert(close(logicalError(0.07, 1), 0.07));
    [1, 3, 5, 7].forEach((d) => assert(close(logicalError(0.5, d), 0.5), String(d)));
  });
  t('tabla de repeticion.py', () => equal([1, 3, 5, 7].map((d) => logicalError(0.05, d).toExponential(1)), ['5.0e-2', '7.3e-3', '1.2e-3', '1.9e-4']));
  t('reto del simulador: con p = 5 %, 7 copias es la menor que baja del 0,1 %', () => assert(logicalError(0.05, 5) > 0.001 && logicalError(0.05, 7) < 0.001));
  t('por encima del umbral, repetir empeora', () => assert(logicalError(0.55, 3) > 0.55));
  t('la simulación de bloques se acerca a la fórmula', () => assert(Math.abs(simulateBlocks(0.1, 3, 100000, seededRandom(3)) / 100000 - 0.028) < 0.003));
});

suite('3.8 Hardware: conectividad y tecnologías', (t) => {
  t('distancias en los mapas de acoplamiento', () => {
    equal(distance(COUPLINGS.line5, 0, 4), 4); equal(distance(COUPLINGS.grid6, 0, 5), 3);
    equal(distance(COUPLINGS.ring6, 0, 3), 3); equal(distance(COUPLINGS.ring6, 0, 5), 1);
    assert([1, 2, 3, 4].every((b) => distance(COUPLINGS.all5, 0, b) === 1));
  });
  t('SWAP mínimos y CNOT totales (como enrutado.py)', () => {
    equal([1, 2, 4].map((b) => minSwaps(COUPLINGS.line5, 0, b)), [0, 1, 3]);
    equal([0, 1, 3].map(cnotsWithSwaps), [1, 4, 10]);
    equal(minSwaps(COUPLINGS.grid6, 0, 5), 2);
  });
  t('los enlaces son simétricos', () => assert(connected(COUPLINGS.line5, 1, 0) && !connected(COUPLINGS.line5, 0, 2)));
  t('anatomía: cada tecnología describe todos los ingredientes y cada escenario tiene respuesta', () => {
    TECHS.forEach((tech) => ['qubit', 'prep', 'one', 'two', 'measure', 'noise', 'conn', 'cite'].forEach((k) => assert(tech[k], `${tech.id}.${k}`)));
    SCENARIOS.forEach((s) => assert(TECHS.some((tech) => tech.id === s.right), s.text));
    equal(new Set(SCENARIOS.map((s) => s.right)).size, SCENARIOS.length);
  });
});
