// Pruebas del Módulo 8 (ingeniería de software cuántico). Los valores coinciden con los programas
// de las lecciones (CPython 3.14) y con Qiskit 2.6.3 + qiskit-ibm-runtime 0.53.0 (2026-12-24).

import { suite, equal, assert } from './run.js';
import {
  run, probs, probsWithMeasurements, equivalent, sameUpToPhase, HABITS, statevectorBytes,
  LIFECYCLE, CIRCUIT_LIFECYCLE, feasibility, LEVELS, amplitudeEncoding, basisEncoding, hybridTime, totalOf,
  costPerTask, costPerSecond, adrMarkdown, gammaQ, chiSquare, PROGRAM_BUGS, BELL_EXPECTED,
  mutationMatrix, BUG_CASES, EQUIV_PAIRS, equivalenceReport, REDUNDANT, optimizeAll, cancelInverses, mergeRotations,
  metrics, METRIC_CIRCUITS, falseAlarm, bonferroni, driftSeries, controlChart, analyzeSmells, SMELL_EXAMPLES, CHALLENGES,
} from '../src/utils/qse.js';
import { seededRandom } from '../src/utils/hardware.js';

const close = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;
const r4 = (v) => Math.round(v * 1e4) / 1e4;

suite('8.1–8.2 Hábitos y ciclo de vida (src/utils/qse.js)', (t) => {
  t('H, H da 0 siempre; con una medición en medio, 50 %', () => {
    equal(probsWithMeasurements(1, HABITS.print.base).map(r4), [1, 0]);
    equal(probsWithMeasurements(1, HABITS.print.ops).map(r4), [0.5, 0.5]);
  });
  t('la «copia» con CNOT de |+⟩ da un par entrelazado: 00 y 11 al 50 % en la base X', () => equal(probs(run(2, HABITS.copy.ops)).map(r4), [0.5, 0, 0, 0.5]));
  t('vector de estado: 30 qubits = 16 GiB', () => assert(statevectorBytes(30) === 16 * 2 ** 30));
  t('ocho fases en cada ciclo (Weder et al., 2022)', () => assert(LIFECYCLE.length === 8 && CIRCUIT_LIFECYCLE.length === 8));
});

suite('8.3–8.8 Viabilidad, diseño, arquitectura y costes', (t) => {
  t('punto de cruce con 1 ns, 10 µs y 1000 operaciones: N ≈ 2,47·10¹⁴ (como viabilidad.py)', () => {
    const f = feasibility({ c: 1e-9, q: 1e-5, k: 1000, N: 1e12 });
    assert(f.crossN > 2.46e14 && f.crossN < 2.48e14 && !f.wins);
  });
  t('con carga de datos no hay punto de cruce', () => { const f = feasibility({ c: 1e-9, q: 1e-7, k: 10, N: 1e18, load: true }); assert(!Number.isFinite(f.crossN) && !f.wins); });
  t('niveles de Qiskit: QFT(4) con 18 CNOT en total y 27 en cadena; MCX de 6 qubits, 216 compuertas', () => {
    assert(LEVELS.QFT[4].all[1] === 18 && LEVELS.QFT[4].line[1] === 27 && LEVELS['X multicontrolada'][6].all[0] === 216);
  });
  t('codificación en amplitudes de 8 valores: 3 qubits y probabilidad 0,367 para el 9 (como codificaciones.py)', () => {
    const a = amplitudeEncoding([5, 1, 3, 7, 2, 9, 4, 6]);
    assert(a.qubits === 3 && r4(a.probs[5]) === 0.3665 && a.cx === 4);
    assert(basisEncoding([5, 1, 3, 7, 2, 9, 4, 6], 4).qubits === 32);
  });
  t('latencia: un trabajo por iteración 1004,4 min y sesión 14,4 min (como latencia.py)', () => {
    const p = { I: 100, C: 3, S: 4000, tau: 200e-6, Q: 600, L: 0.2, P: 0.05 };
    assert(close(totalOf(hybridTime(p, 'trabajos')) / 60, 1004.4167, 1e-3) && close(totalOf(hybridTime(p, 'sesion')) / 60, 14.4167, 1e-3));
  });
  t('costes de ejemplo: 390 por tarea y shot, 960 por segundo (como costes.py)', () => {
    assert(close(costPerTask({ tasks: 300, shots: 1000, perTask: 0.3, perShot: 0.001 }), 390) && close(costPerSecond({ seconds: 600, perSecond: 1.6 }), 960));
  });
  t('el ADR tiene contexto, decisión, consecuencias y alternativas', () => {
    const md = adrMarkdown('loop', 'En el cliente, dentro de una sesión');
    assert(['## Contexto', '## Decisión', '## Consecuencias', '## Alternativas consideradas'].every((x) => md.includes(x)));
  });
});

suite('8.9–8.12 Pruebas, mutación, depuración y equivalencia', (t) => {
  t('valor p de χ²: 0,05 con 3,841 (1 g. l.) y con 5,991 (2 g. l.)', () => assert(close(gammaQ(0.5, 3.841 / 2), 0.05, 1e-3) && close(gammaQ(1, 5.991 / 2), 0.05, 1e-3)));
  t('470/530 en 1000 shots: χ² = 3,6 y p ≈ 0,058 (ejemplo de la lección)', () => { const r = chiSquare([470, 0, 0, 530], BELL_EXPECTED); assert(close(r.stat, 3.6) && close(r.p, 0.0578, 1e-3)); });
  t('un resultado imposible hace fallar la prueba directamente', () => assert(chiSquare([500, 1, 0, 499], BELL_EXPECTED).p === 0));
  t('la Z de más da las mismas probabilidades que el programa correcto', () => equal(probs(run(2, PROGRAM_BUGS.fase.ops)).map(r4), BELL_EXPECTED));
  t('mutación: T2 mata 5 de 7 (71 %); T2 + T3, el 100 %; M8 es equivalente', () => {
    const a = mutationMatrix(['T2']), b = mutationMatrix(['T2', 'T3']);
    assert(a.killed === 5 && a.killable === 7 && b.score === 1 && b.rows.find((r) => r.id === 'M8').equivalent);
  });
  t('los seis casos de errores tienen el síntoma descrito (orden, grados, medición, control, interferencia)', () => {
    const p = Object.fromEntries(BUG_CASES.map((c) => [c.id, probsWithMeasurements(c.n, c.ops).map(r4)]));
    equal([p.orden, p.grados, p.intermedia, p.control, p.interferencia], [[0, 1, 0, 0], [0.276, 0.724], [0.5, 0.5], [0.5, 0.5, 0, 0], [0.5, 0.5]]);
  });
  t('equivalencias como Operator.equiv de Qiskit: HZH ≡ X, SS ≡ Z, CX(1,0) ≡ HH·CX(0,1)·HH, T ≢ S', () => {
    equal(EQUIV_PAIRS.map((p) => equivalent(p.n, p.a, p.b)), [true, true, true, false, false]);
  });
  t('T frente a S: los estímulos de la base no lo ven y los de superposición sí', () => {
    const ts = EQUIV_PAIRS.find((p) => p.id === 'ts');
    assert(!equivalenceReport(ts, { stimuli: 'base', random: seededRandom(1) }).stimuliFound && equivalenceReport(ts, { stimuli: 'azar', random: seededRandom(1) }).stimuliFound);
  });
  t('Bell con una Z al final: distinto, con el mismo histograma', () => {
    const z = EQUIV_PAIRS.find((p) => p.id === 'zfin'), r = equivalenceReport(z, { random: seededRandom(2) });
    assert(!r.exact && !r.histogramDiffers);
  });
});

suite('8.13–8.18 Optimización, operación, mantenimiento y métricas', (t) => {
  t('optimizador: 16 → 5 compuertas y sigue siendo equivalente', () => { const o = optimizeAll(REDUNDANT); assert(o.length === 5 && equivalent(3, REDUNDANT, o)); });
  t('una sola pasada no basta: cancelar deja 8; fusionar, 14', () => assert(cancelInverses(REDUNDANT).length === 8 && mergeRotations(REDUNDANT).length === 14));
  t('métricas como Qiskit: profundidad 2, 4, 6, 5, 9 y 10; QFT con 7 compuertas y 4 de dos qubits', () => {
    equal(Object.values(METRIC_CIRCUITS).map((c) => metrics(c.n, c.ops).depth), [2, 4, 6, 5, 9, 10]);
    const q = metrics(3, METRIC_CIRCUITS['QFT de 3 qubits'].ops);
    assert(q.gates === 7 && q.two === 4 && r4(metrics(4, METRIC_CIRCUITS['GHZ de 4 qubits'].ops).success) === 0.9693);
  });
  t('falsas alarmas: 10 pruebas al 5 % → 0,401; con Bonferroni → 0,049 (como falsas_alarmas.py)', () => assert(r4(falseAlarm(0.05, 10)) === 0.4013 && close(falseAlarm(bonferroni(0.05, 10), 10), 0.0489, 1e-4)));
  t('gráfico de control: con deriva desde el día 35, alarma después del día 35', () => {
    const cc = controlChart(driftSeries({ random: seededRandom(8) }));
    assert(cc.point > 35 && cc.streak > 35 && cc.lower < cc.mu);
  });
  t('detector de smells: IM e IdQ, ROC y LPQ, NC; y ninguno en el ejemplo limpio', () => {
    const ids = (k) => analyzeSmells(SMELL_EXAMPLES[k]).smells.map((s) => s.id).sort();
    equal([ids('Mediciones y qubit inactivo'), ids('Bloque repetido'), ids('Bucle sin parámetros'), ids('Sin problemas')], [['IM', 'IdQ'], ['LPQ', 'ROC'], ['NC'], []]);
  });
  t('mapa de problemas: diez problemas, ninguno resuelto', () => assert(CHALLENGES.length === 10 && CHALLENGES.every((c) => c.status !== 'resuelto')));
  t('sameUpToPhase distingue una fase relativa de una global', () => {
    const a = run(1, [{ g: 'h', q: [0] }]), b = run(1, [{ g: 'h', q: [0] }, { g: 'z', q: [0] }]), c = run(1, [{ g: 'h', q: [0] }, { g: 'x', q: [0] }, { g: 'z', q: [0] }, { g: 'x', q: [0] }, { g: 'z', q: [0] }]);   // Z·X·Z·X = −I
    assert(!sameUpToPhase(a, b) && sameUpToPhase(a, c));
  });
});
