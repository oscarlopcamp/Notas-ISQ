// Pruebas del Módulo 6 (protocolos de comunicación). Los valores coinciden con los
// programas de las lecciones (CPython 3.14) y con Qiskit 2.6.3 + Qiskit Aer 0.18.4.

import { suite, equal, assert } from './run.js';
import {
  ALICE_ACTIONS, noSignaling, chshProbabilities, chshWinProbability, classicalStrategies, playChsh, CHSH_OPTIMAL,
  qubitFromBloch, bobBeforeCorrection, correct, correctionFor, fidelity, bobWithoutBits,
  encodingFor, superdense, eavesdropperOne, superdenseWithSpy,
} from '../src/utils/protocols.js';
import { seededRandom } from '../src/utils/hardware.js';

const close = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

suite('6.1 No señalización (src/utils/protocols.js)', (t) => {
  t('Bob ve 1 con probabilidad 0,5 haga lo que haga Alice (como no_senalizacion.py)', () => ALICE_ACTIONS.forEach((a) => assert(close(noSignaling(a).bobOne, 0.5), a)));
  t('la correlación sí cambia: coinciden 1, 0, 1 y 0,5 con nada, X, Z y H', () => equal(ALICE_ACTIONS.map((a) => Number(noSignaling(a).agree.toFixed(6))), [1, 0, 1, 0.5]));
});

suite('6.2 El juego CHSH', (t) => {
  t('la mejor de las 16 estrategias clásicas gana el 75 % (como chsh.py)', () => { const c = classicalStrategies(); equal(c.list.length, 16); assert(close(c.best, 0.75)); });
  t('la estrategia cuántica óptima gana cos²(22,5°) ≈ 0,854 en cada pareja de preguntas', () => {
    const { per, total } = chshWinProbability(CHSH_OPTIMAL);
    assert(close(total, Math.cos(Math.PI / 8) ** 2) && per.every((q) => close(q.p, total)));
  });
  t('con Bob en 30° y −30° gana 0,842 (ejercicio de la lección)', () => assert(close(chshWinProbability({ kind: 'cuantica', a: [0, 45], b: [30, -30] }).total, 0.8415, 1e-3)));
  t('P(iguales) = cos²(α − β) y las probabilidades suman 1', () => {
    const P = chshProbabilities(10, 40);
    assert(close(P[0][0] + P[1][1], Math.cos(Math.PI / 6) ** 2) && close(P[0][0] + P[0][1] + P[1][0] + P[1][1], 1));
  });
  t('jugando 10 000 rondas, la estrategia óptima supera claramente el 75 % (Qiskit: 3418 de 4000)', () => {
    const w = playChsh(CHSH_OPTIMAL, 10000, seededRandom(3)) / 10000;
    assert(w > 0.83 && w < 0.88, String(w));
  });
});

suite('6.3 Teleportación', (t) => {
  const psi = qubitFromBloch(60, 90);
  t('cada resultado de Alice sale con probabilidad 1/4', () => {
    for (const m0 of [0, 1]) for (const m1 of [0, 1]) assert(close(bobBeforeCorrection(psi, m0, m1).prob, 0.25));
  });
  t('con la corrección adecuada, Bob tiene el estado con fidelidad 1 en los cuatro casos', () => {
    for (const m0 of [0, 1]) for (const m1 of [0, 1]) assert(close(fidelity(psi, correct(bobBeforeCorrection(psi, m0, m1).state, correctionFor(m0, m1))), 1));
  });
  t('antes de corregir, en el caso 10 Bob tiene X|ψ⟩ (como teleportacion.py: [0,8i, 0,6])', () => {
    const p = [[0.6, 0], [0, 0.8]];
    const { state } = bobBeforeCorrection(p, 0, 1);
    assert(close(state[0][1], 0.8) && close(state[1][0], 0.6));
  });
  t('una corrección equivocada falla: en el caso 01 (Z), aplicar X no da el estado', () => assert(fidelity(psi, correct(bobBeforeCorrection(psi, 1, 0).state, { x: true })) < 0.99));
  t('sin los bits, Bob tiene la mezcla total I/2', () => {
    const rho = bobWithoutBits(psi);
    assert(close(rho[0][0][0], 0.5) && close(rho[1][1][0], 0.5) && close(Math.hypot(...rho[0][1]), 0));
  });
});

suite('6.4 Codificación superdensa', (t) => {
  t('Bob lee el mensaje enviado con probabilidad 1 (como superdensa.py y Qiskit)', () => ['00', '01', '10', '11'].forEach((m) => assert(close(superdense(encodingFor(m)).read[m], 1), m)));
  t('los cuatro mensajes dan Φ+, Φ−, Ψ+ y Ψ−', () => equal(['00', '01', '10', '11'].map((m) => superdense(encodingFor(m)).name), ['Φ+', 'Φ−', 'Ψ+', 'Ψ−']));
  t('quien intercepta el qubit de Alice obtiene 1 con probabilidad 0,5 con cualquier mensaje', () => ['00', '01', '10', '11'].forEach((m) => assert(close(eavesdropperOne(encodingFor(m)), 0.5))));
  t('tras la interceptación, Bob acierta el bit izquierdo y el derecho sale al azar (Qiskit Aer)', () => {
    const d = superdenseWithSpy(encodingFor('10'));
    assert(close(d['10'], 0.5) && close(d['11'], 0.5) && close(d['00'] + d['01'], 0));
  });
});
