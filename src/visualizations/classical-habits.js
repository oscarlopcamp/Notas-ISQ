// Hábitos clásicos frente a un programa cuántico (lección 8.1): imprimir un valor intermedio,
// comparar con assertEqual, copiar una variable y usar el depurador paso a paso.

import { h, clear, append } from '../utils/dom.js';
import { HABITS, probsWithMeasurements, run, probs, sample, statevectorBytes, humanBytes } from '../utils/qse.js';
import { seededRandom } from '../utils/hardware.js';
import { barChart } from './algo-charts.js';

const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;
const TABS = [['print', 'Imprimir un valor intermedio'], ['assert', 'Comprobar con assertEqual'], ['copy', 'Copiar una variable'], ['debug', 'Depurar paso a paso']];

export function mount(root) {
  let tab = 'print', n = 20, runs = [], seeded = false;
  const seen = new Set(), solved = new Set();
  const GOALS = [{ text: 'Prueba los cuatro hábitos', check: () => seen.size === 4 }, { text: 'Encuentra cuántos qubits caben en un portátil de 16 GiB (depurar paso a paso)', check: () => seen.has('fit') }];
  const tabBtns = TABS.map(([k, t]) => h('button', { type: 'button', class: 'chip', dataset: { k }, onclick: () => { tab = k; render(); } }, t));
  const body = h('div', {}), chal = h('ul', { class: 'ab-challenges' });
  root.append(h('div', { class: 'widget-controls' }, tabBtns), body, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    seen.add(tab);
    tabBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === tab)));
    clear(body);
    if (tab === 'print') {
      const sin = probsWithMeasurements(1, HABITS.print.base), con = probsWithMeasurements(1, HABITS.print.ops);
      append(body, [
        h('p', { class: 'small' }, 'Programa: H y otra H sobre |0⟩. Como H deshace H, siempre debería salir 0. Para «ver» el estado entre las dos H, añadimos una medición en medio, como quien añade un print.'),
        h('div', { class: 'al-grid2' },
          h('div', {}, h('p', { class: 'al-step-title' }, 'Sin «print»'), barChart(sin, { labels: ['0', '1'], max: 1, height: 110, showValues: true, label: 'Sin medición intermedia' })),
          h('div', {}, h('p', { class: 'al-step-title' }, 'Con una medición en medio'), barChart(con, { labels: ['0', '1'], max: 1, height: 110, showValues: true, label: 'Con medición intermedia' }))),
        h('p', { class: 'widget-stats' }, `Al observar el estado intermedio, el resultado final cambia: de ${pct(sin[0])} a ${pct(con[0])} de ceros. Medir destruye la superposición que la segunda H necesitaba.`),
      ]);
    } else if (tab === 'assert') {
      append(body, [
        h('p', { class: 'small' }, 'Programa: H sobre |0⟩, 1000 shots. Una prueba clásica comprobaría assert counts["0"] == 500.'),
        h('label', { class: 'sh-noise' }, h('input', { type: 'checkbox', checked: seeded || null, onchange: (e) => { seeded = e.target.checked; runs = []; render(); } }), h('span', {}, 'Fijar la semilla del simulador')),
        h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn primary', onclick: () => {
          const rnd = seeded ? seededRandom(7) : seededRandom(100 + runs.length);
          runs = [...runs, sample([0.5, 0.5], 1000, rnd)[0]].slice(-5); render();
        } }, 'Ejecutar la prueba')),
        h('dl', { class: 'nc-table' }, runs.flatMap((c, i) => [h('dt', {}, `Ejecución ${i + 1}`), h('dd', { class: 'mono' }, `ceros: ${c} · ¿== 500? ${c === 500 ? 'sí' : 'no'} · ¿a menos de 47 de 500? ${Math.abs(c - 500) <= 47 ? 'sí' : 'no'}`)])),
        h('p', { class: 'widget-stats' }, runs.length ? (seeded ? 'Con la semilla fija, todas las ejecuciones dan lo mismo: la prueba es reproducible, aunque el número no sea 500.' : 'El resultado cambia en cada ejecución: una prueba de igualdad exacta falla casi siempre. Hace falta una tolerancia o una prueba estadística (lección 8.9).') : 'Pulsa «Ejecutar la prueba» varias veces.'),
      ]);
    } else if (tab === 'copy') {
      const p = probs(run(2, HABITS.copy.ops));
      append(body, [
        h('p', { class: 'small' }, 'Queremos copiar q0 = |+⟩ en q1 para inspeccionar la copia sin tocar el original. Lo más parecido a copiar es una CNOT. Si q1 fuera una copia de |+⟩, al medir los dos en la base X (aplicando H antes) saldría siempre 00.'),
        barChart(p, { labels: ['00', '01', '10', '11'], max: 1, height: 120, showValues: true, label: 'Medición en la base X tras la «copia»' }),
        h('p', { class: 'widget-stats' }, `Sale 00 con un ${pct(p[0])} y 11 con un ${pct(p[3])}: no hay dos |+⟩, sino un par entrelazado. El teorema de no clonación impide copiar un estado desconocido (lección 3.17).`),
      ]);
    } else {
      const bytes = statevectorBytes(n);
      if (n === 30) seen.add('fit');
      append(body, [
        h('p', { class: 'small' }, 'En un simulador se puede pausar y mirar el vector de estado completo, pero ocupa 2ⁿ números complejos (16 bytes cada uno). En hardware real no se puede mirar en absoluto.'),
        h('label', { class: 'al-range' }, h('span', {}, 'Qubits'), h('input', { type: 'range', min: '10', max: '60', step: '1', value: String(n), 'aria-label': 'Número de qubits', oninput: (e) => { n = Number(e.target.value); render(); } }), h('output', {}, String(n))),
        h('p', { class: 'widget-stats' }, `Vector de estado de ${n} qubits: ${humanBytes(bytes)}. ${bytes <= 16 * 2 ** 30 ? 'Cabe en un portátil de 16 GiB.' : 'No cabe en un portátil de 16 GiB.'}`),
      ]);
    }
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
