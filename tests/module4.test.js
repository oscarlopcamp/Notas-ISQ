// Pruebas del Módulo 4 (programación con Qiskit). Los datos de compuertas nativas y
// las respuestas de los cuestionarios se obtuvieron con Qiskit 2.6.3 (2026-12-20).

import { suite, equal, assert } from './run.js';
import { toQiskit, CTRL, TARG, SWAP } from '../src/utils/circuit.js';
import { compareSequences } from '../src/utils/gates.js';
import { NATIVE, nativeCount, successOf } from '../src/visualizations/native-cost.js';
import { commands, VERSIONS } from '../src/visualizations/env-setup.js';
import { SETS } from '../src/visualizations/code-quiz.js';

suite('4.2–4.4 Del dibujo al código de Qiskit (toQiskit)', (t) => {
  t('par de Bell', () => equal(toQiskit(2, [['H', null], [CTRL, TARG]]), 'from qiskit import QuantumCircuit\n\nqc = QuantumCircuit(2)\nqc.h(0)\nqc.cx(0, 1)\nqc.measure_all()'));
  t('CZ, SWAP y Toffoli con multi', () => {
    const code = toQiskit(3, [[CTRL, CTRL, null], [SWAP, null, SWAP], [CTRL, CTRL, TARG]], { multi: true });
    assert(code.includes('qc.cz(0, 1)') && code.includes('qc.swap(0, 2)') && code.includes('qc.ccx(0, 1, 2)'), code);
  });
  t('S†, T† y columnas vacías', () => {
    const code = toQiskit(1, [['Sdg'], [null], ['Tdg']], { measure: false });
    assert(code.endsWith('qc.sdg(0)\nqc.tdg(0)') && !code.includes('measure'), code);
  });
  t('se detiene en la primera columna inválida', () => assert(!toQiskit(2, [['H', null], [TARG, null], ['X', null]]).includes('qc.x')));
});

suite('4.6 Comparar secuencias (como Operator de Qiskit)', (t) => {
  t('H,Z,H idéntica a X', () => equal(compareSequences(['H', 'Z', 'H'], ['X']), { equal: true, equiv: true }));
  t('X,Z frente a Z,X: equivalentes, no idénticas (como Qiskit)', () => equal(compareSequences(['X', 'Z'], ['Z', 'X']), { equal: false, equiv: true }));
  t('Y frente a Z,X: equivalentes, no idénticas (como Qiskit)', () => equal(compareSequences(['Y'], ['Z', 'X']), { equal: false, equiv: true }));
  t('T⁴ idéntica a Z; S y Z distintas', () => {
    equal(compareSequences(['T', 'T', 'T', 'T'], ['Z']), { equal: true, equiv: true });
    equal(compareSequences(['S'], ['Z']), { equal: false, equiv: false });
  });
  t('secuencias vacías son la identidad; H,H también', () => equal(compareSequences([], ['H', 'H']), { equal: true, equiv: true }));
});

suite('4.7 Coste en compuertas nativas (datos de Qiskit 2.6.3)', (t) => {
  t('programa de traduccion.py: 20 rz, 6 sx, 8 cx', () => equal(nativeCount(['h', 'h', 'cx', 'cz', 't', 'ccx'], 'cx'), { rz: 20, sx: 6, cx: 8 }));
  t('Toffoli: 6 compuertas de dos qubits en ambas bases', () => { equal(NATIVE.cx.ccx.cx, 6); equal(NATIVE.cz.ccx.cz, 6); });
  t('SWAP: 3 CNOT o 3 CZ', () => { equal(NATIVE.cx.swap, { cx: 3 }); equal(NATIVE.cz.swap.cz, 3); });
  t('éxito: 0,99² con 2 CNOT', () => assert(Math.abs(successOf({ cx: 2 }) - 0.9801) < 1e-12));
  t('cada compuerta de la paleta está en las dos bases', () => Object.keys(NATIVE.cx).forEach((g) => assert(NATIVE.cz[g], g)));
});

suite('4.1 y cuestionarios', (t) => {
  t('comandos: versiones fijas y activación según el sistema', () => {
    const unix = commands('unix', ['aer']), win = commands('win', []);
    assert(unix.includes(`"qiskit==${VERSIONS.qiskit}"`) && unix.includes(`"qiskit-aer==${VERSIONS.aer}"`) && unix.includes('source .venv/bin/activate'));
    assert(win.includes('py -m venv .venv') && win.includes('.venv\\Scripts\\activate') && !win.includes('qiskit-aer'));
  });
  t('cada pregunta tiene una respuesta válida y explicación', () => Object.values(SETS).flat().forEach((q) => assert(q.right >= 0 && q.right < q.options.length && q.why, q.q)));
});
