// Lee el código de Qiskit: cada pregunta muestra un fragmento y pide predecir qué hace.
// Las respuestas se comprobaron ejecutando los fragmentos con Qiskit 2.6.3 y Qiskit Aer 0.18.4.

import { h, clear } from '../utils/dom.js';

export const SETS = {
  medicion: [
    { code: 'qc = QuantumCircuit(2, 2)\nqc.x(1)\nqc.measure([0, 1], [0, 1])', q: '¿Qué cadena dan los recuentos?', options: ['01', '10', '11'], right: 1,
      why: 'La X está en q1, que se guarda en el bit 1. En las cadenas de Qiskit el bit 0 va a la derecha: 10.' },
    { code: 'qc = QuantumCircuit(3, 1)\nqc.x(2)\nqc.measure(2, 0)', q: '¿Qué cadena dan los recuentos?', options: ['0', '1', '100'], right: 1,
      why: 'Solo hay un bit clásico. measure(2, 0) guarda en él el qubit 2, que vale 1. La cadena tiene un solo carácter.' },
    { code: 'qc = QuantumCircuit(2)\nqc.h(0)\nqc.measure_all()\nres = sampler.run([qc], shots=100).result()[0]', q: '¿Dónde están los recuentos?', options: ['res.data.c', 'res.data.meas', 'res.counts'], right: 1,
      why: 'measure_all() crea un registro clásico llamado «meas». Si declaras los bits con QuantumCircuit(2, 2), el registro se llama «c».' },
    { code: 'qc = QuantumCircuit(1, 1)\nqc.h(0)\nqc.measure(0, 0)\n# 1000 shots', q: '¿Qué resultado es posible?', options: ["{'0': 1000}", "{'0': 507, '1': 493}", "{'0': 0.5, '1': 0.5}"], right: 1,
      why: 'Los recuentos son números enteros que suman los shots. Con |+⟩ salen cerca de 500 cada uno, nunca siempre lo mismo.' },
  ],
  transpilacion: [
    { code: "transpile(qc, basis_gates=['rz', 'sx', 'x', 'cx'])\n# qc contiene un solo SWAP", q: '¿Cuántas CNOT tiene el resultado?', options: ['1', '3', '6'], right: 1,
      why: 'Un SWAP se construye con tres CNOT alternando el sentido (lección 3.13).' },
    { code: "transpile(qc, basis_gates=['rz', 'sx', 'x', 'cx'])\n# qc contiene una sola Toffoli (ccx)", q: '¿Cuántas CNOT tiene el resultado?', options: ['2', '3', '6'], right: 2,
      why: 'La Toffoli se descompone en 6 CNOT y 13 compuertas de un qubit. Por eso es una compuerta cara.' },
    { code: '# chip en línea de 5 qubits; el circuito pide cx(0, 4) y cx(1, 3)\ntranspile(qc, chip, optimization_level=0)  # 14 CNOT\ntranspile(qc, chip, optimization_level=1)  #  2 CNOT', q: '¿Por qué el nivel 1 necesita muchas menos CNOT?', options: ['Elimina compuertas del programa', 'Coloca los qubits del programa en posiciones vecinas del chip', 'Usa un chip distinto'], right: 1,
      why: 'Con el nivel 0, los qubits del programa se colocan en orden y hacen falta 4 SWAP (12 CNOT extra). Desde el nivel 1, el compilador elige una colocación inicial en la que los pares que interactúan ya son vecinos.' },
  ],
  ruido: [
    { code: 'ruido.add_all_qubit_quantum_error(depolarizing_error(0.02, 2), ["cx"])', q: '¿A qué afecta este error?', options: ['A cada medición', 'A cada CNOT', 'A cada compuerta de un qubit'], right: 1,
      why: 'El 2 de depolarizing_error indica dos qubits, y la lista ["cx"] dice a qué compuertas se añade.' },
    { code: 'ruido.add_all_qubit_readout_error(ReadoutError([[0.97, 0.03], [0.03, 0.97]]))\n# circuito: par de Bell, 1000 shots', q: '¿Qué cambia en los recuentos?', options: ['Nada: el par de Bell no tiene ruido', "Aparecen '01' y '10', unas decenas de veces", 'Salen las cuatro cadenas por igual'], right: 1,
      why: "Con un 3 % de error de lectura por bit, unas 6 de cada 100 ejecuciones leen mal uno de los dos bits. En una prueba salieron 40 '01' y 26 '10' de 1000." },
    { code: 'AerSimulator(seed_simulator=1)\nAerSimulator(noise_model=ruido, seed_simulator=1)', q: '¿Para qué sirve la semilla?', options: ['Para que haya menos ruido', 'Para que el resultado sea reproducible', 'Para elegir el chip'], right: 1,
      why: 'Con la misma semilla, la misma simulación da exactamente los mismos recuentos. Es clave para pruebas y comparaciones (Módulo 8).' },
  ],
};

export function mount(root, { set = 'medicion' } = {}) {
  const questions = SETS[set] || [];
  const answers = {};
  const list = h('div', { class: 'sc-list' });
  const score = h('p', { class: 'widget-stats', 'aria-live': 'polite' });
  root.append(list, score);
  function render() {
    clear(list);
    questions.forEach((it, i) => {
      const a = answers[i];
      list.append(h('div', { class: `sc-item ${a == null ? '' : a === it.right ? 'ok' : 'bad'}` },
        h('pre', { class: 'cb-code' }, h('code', { class: 'language-python' }, it.code)),
        h('p', { class: 'sc-task' }, `${i + 1}. ${it.q}`),
        h('div', { class: 'sc-options', role: 'group', 'aria-label': `Respuesta ${i + 1}` },
          it.options.map((o, k) => h('button', { type: 'button', class: `chip mono ${a != null && k === it.right ? 'sc-correct' : ''}`, 'aria-pressed': String(a === k), onclick: () => { answers[i] = k; render(); } }, o))),
        a == null ? null : h('p', { class: 'sc-why' }, `${a === it.right ? '✓ ' : '✗ '}${it.why}`)));
    });
    const done = Object.keys(answers).length, ok = Object.entries(answers).filter(([i, a]) => questions[i].right === a).length;
    score.textContent = done ? `${ok} de ${done} correctas.` : '';
  }
  render();
}
