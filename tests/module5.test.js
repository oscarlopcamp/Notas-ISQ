// Pruebas del Módulo 5 (matemáticas). Los valores coinciden con los programas de
// las lecciones (CPython 3.14) y, donde se indica, con Qiskit 2.6.3.

import { suite, equal, assert } from './run.js';
import { C, add, mul, conj, abs, arg, polar, fmt, inner, norm, normalize, matVec, matMul, dagger, identity, matNear, isUnitary, isHermitian, kron, kronVec, outer, trace, eigenSym2, densityOf, mix, purity, blochVector } from '../src/utils/linalg.js';
import { MATRICES, sequenceMatrix } from '../src/visualizations/matrix-vector.js';
import { PRESETS } from '../src/visualizations/unitary-checker.js';

const close = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;
const R = Math.SQRT1_2;

suite('5.1 Números complejos (src/utils/linalg.js)', (t) => {
  t('i · i = −1 y |3 + 4i| = 5 (como complejos.py)', () => { assert(close(mul(C(0, 1), C(0, 1))[0], -1)); equal(abs(C(3, 4)), 5); });
  t('z · conj(z) = |z|²', () => { const z = C(3, 4), p = mul(z, conj(z)); assert(close(p[0], 25) && close(p[1], 0)); });
  t('al multiplicar, los módulos se multiplican y las fases se suman', () => {
    const p = mul(polar(2, Math.PI / 6), polar(1.5, Math.PI / 3));
    assert(close(abs(p), 3) && close(arg(p), Math.PI / 2));
  });
  t('formato con coma y signo −', () => { equal(fmt(C(0.5, -0.866)), '0,5 − 0,866i'); equal(fmt(C(0, 1)), 'i'); equal(fmt(C(-1, 0)), '−1'); });
  t('suma', () => equal(add(C(1, 2), C(3, -1)), [4, 1]));
});

suite('5.2–5.4 Vectores, bases y proyectores', (t) => {
  t('⟨0|+⟩ = 0,707 y ⟨+|−⟩ = 0', () => { assert(close(inner([C(1), C(0)], [C(R), C(R)])[0], R)); assert(close(abs(inner([C(R), C(R)], [C(R), C(-R)])), 0)); });
  t('con complejos se conjuga: ⟨v|v⟩ de [1, i] es 2', () => assert(close(inner([C(1), C(0, 1)], [C(1), C(0, 1)])[0], 2)));
  t('⟨+|i⟩ = 0,5 + 0,5i (como vectores.py)', () => { const z = inner([C(R), C(R)], normalize([C(1), C(0, 1)])); assert(close(z[0], 0.5) && close(z[1], 0.5)); });
  t('normalizar [3, 4i] da [0,6, 0,8i]', () => { const v = normalize([C(3), C(0, 4)]); assert(close(v[0][0], 0.6) && close(v[1][1], 0.8) && close(norm(v), 1)); });
  t('coordenadas de 0,6|0⟩ + 0,8|1⟩ en la base +/− (como bases.py)', () => {
    const psi = [C(0.6), C(0.8)];
    assert(close(inner([C(R), C(R)], psi)[0], 0.98995, 1e-5) && close(inner([C(R), C(-R)], psi)[0], -0.141421, 1e-5));
  });
  t('proyector |+⟩⟨+|: P·P = P y P|−⟩ = 0 (como braket.py)', () => {
    const P = outer([C(R), C(R)], [C(R), C(R)]);
    assert(matNear(matMul(P, P), P) && matVec(P, [C(R), C(-R)]).every((x) => abs(x) < 1e-12));
  });
});

suite('5.5–5.8 Matrices y operadores', (t) => {
  t('S·H ≠ H·S, y S·H coincide con Operator de Qiskit', () => {
    const SH = sequenceMatrix(['H', 'S']), HS = sequenceMatrix(['S', 'H']);
    assert(!matNear(SH, HS));
    assert(matNear(SH, [[C(R), C(R)], [C(0, R), C(0, -R)]]));
  });
  t('S†S = I', () => assert(matNear(matMul(dagger(MATRICES.S), MATRICES.S), identity(2))));
  t('identidades: H,Z,H = X; T,T = S; S,S = Z (como compuertas_matrices.py)', () => {
    assert(matNear(sequenceMatrix(['H', 'Z', 'H']), MATRICES.X) && matNear(sequenceMatrix(['T', 'T']), MATRICES.S) && matNear(sequenceMatrix(['S', 'S']), MATRICES.Z));
  });
  t('Y = i·X·Z', () => assert(matNear(MATRICES.Y, matMul(MATRICES.X, MATRICES.Z).map((r) => r.map((x) => mul(C(0, 1), x))))));
  t('unitarias y hermíticas (como operadores.py)', () => {
    const v = (k) => [isUnitary(PRESETS[k]), isHermitian(PRESETS[k])];
    equal(v('H'), [true, true]); equal(v('S'), [true, false]); equal(v('Z + X'), [false, true]); equal(v('Cizalla [[1, 1], [0, 1]]'), [false, false]); equal(v('RY(60°)'), [true, false]);
  });
  t('autovalores y autovectores de Z, X y H (como autovalores.py)', () => {
    const x = eigenSym2(0, 1, 0), hh = eigenSym2(R, R, -R), z = eigenSym2(1, 0, -1);
    assert(close(x[0].value, 1) && close(x[1].value, -1) && close(x[0].vector[0], R) && close(x[1].vector[1], -R));
    assert(close(hh[0].vector[0], 0.92388, 1e-5) && close(hh[0].vector[1], 0.382683, 1e-5));
    equal(z.map((e) => e.vector), [[1, 0], [0, 1]]);
    equal(eigenSym2(2, 1, 2).map((e) => e.value), [3, 1]);
  });
});

suite('5.9–5.12 Sistemas compuestos, medición y densidad', (t) => {
  t('|0⟩ ⊗ |+⟩ = (0,707, 0,707, 0, 0) (como tensorial.py y Qiskit)', () => equal(kronVec([C(1), C(0)], [C(R), C(R)]).map((x) => Number(x[0].toFixed(3))), [0.707, 0.707, 0, 0]));
  t('I ⊗ H coincide con Operator(qc) de Qiskit para H en q0', () => {
    const IH = kron(identity(2), MATRICES.H);
    assert(close(IH[0][1][0], R) && close(IH[1][1][0], -R) && close(IH[2][3][0], R) && close(IH[0][2][0], 0));
  });
  t('pureza: 1 para |+⟩, 0,5 para la moneda, 0,58 para la mezcla 70/30', () => {
    const plus = densityOf([C(R), C(R)]);
    const coin = mix([0.5, 0.5], [densityOf([C(1), C(0)]), densityOf([C(0), C(1)])]);
    const m73 = mix([0.7, 0.3], [densityOf([C(1), C(0)]), densityOf([C(0), C(1)])]);
    assert(close(purity(plus), 1) && close(purity(coin), 0.5) && close(purity(m73), 0.58));
  });
  t('vector de Bloch de |+⟩ = (1, 0, 0), de |0⟩ = (0, 0, 1) y de la moneda = 0', () => {
    const b = blochVector(densityOf([C(R), C(R)])), z = blochVector(densityOf([C(1), C(0)]));
    assert(close(b.x, 1) && close(b.z, 0) && close(z.z, 1) && close(z.x, 0));
    const c = blochVector(mix([0.5, 0.5], [densityOf([C(1), C(0)]), densityOf([C(0), C(1)])]));
    assert(close(Math.hypot(c.x, c.y, c.z), 0));
  });
  t('traza de una matriz de densidad = 1', () => assert(close(trace(densityOf(normalize([C(0.6), C(0, 0.8)])))[0], 1)));
});
