// Pasadas de optimización (lección 8.13): cancelar inversas, fusionar rotaciones y eliminar
// compuertas triviales sobre un circuito con redundancias. Cada pasada conserva la equivalencia.

import { h, clear, append } from '../utils/dom.js';
import { REDUNDANT, OPT_PASSES, optimizeAll, metrics, equivalent } from '../utils/qse.js';
import { drawCircuit } from './circuit-svg.js';
import { CTRL, TARG } from '../utils/circuit.js';

const NAMES = { cancel: 'Cancelar pares inversos', merge: 'Fusionar rotaciones RZ', trivial: 'Eliminar rotaciones nulas' };
const LABEL = { h: 'H', x: 'X', t: 'T', tdg: 'T†', rz: 'RZ', s: 'S', sdg: 'S†', z: 'Z' };

/** Columnas para drawCircuit: una operación por columna. */
function columns(ops) {
  return ops.map((op) => {
    const col = [null, null, null];
    if (op.g === 'cx') { col[op.q[0]] = CTRL; col[op.q[1]] = TARG; } else col[op.q[0]] = LABEL[op.g] ?? op.g;
    return col;
  });
}

export function mount(root) {
  let ops = REDUNDANT.slice(), log = [], e2 = 0.01;
  const solved = new Set();
  const GOALS = [
    { text: 'Aplica las pasadas una a una hasta que no cambie nada', check: () => ops.length === optimizeAll(REDUNDANT).length && log.length >= 3 },
    { text: 'Comprueba que una sola pasada no basta: cancelar deja rotaciones que fusionar y al revés', check: () => log.filter((l) => l.changed).length >= 2 },
  ];
  const pic = h('div', { class: 'tb-wrap' }), table = h('dl', { class: 'nc-table' }), note = h('p', { class: 'widget-stats', 'aria-live': 'polite' }), chal = h('ul', { class: 'ab-challenges' });
  const slider = h('input', { type: 'range', min: '0.001', max: '0.05', step: '0.001', value: String(e2), 'aria-label': 'Error por compuerta de dos qubits', oninput: (e) => { e2 = Number(e.target.value); render(); } });
  const e2Out = h('output', {});
  root.append(
    h('div', { class: 'btn-row' },
      ...Object.keys(OPT_PASSES).map((k) => h('button', { type: 'button', class: 'btn', onclick: () => { const before = ops.length; ops = OPT_PASSES[k](ops); log.push({ k, changed: ops.length !== before }); render(); } }, NAMES[k])),
      h('button', { type: 'button', class: 'btn', onclick: () => { ops = REDUNDANT.slice(); log = []; render(); } }, 'Empezar de nuevo')),
    h('label', { class: 'al-range' }, h('span', {}, 'Error de cada CNOT'), slider, e2Out),
    pic, table, note, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    e2Out.textContent = `${(e2 * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;
    clear(pic);
    pic.append(drawCircuit(3, columns(ops), { measure: false, label: `Circuito con ${ops.length} compuertas` }));
    const m0 = metrics(3, REDUNDANT, { e2 }), m = metrics(3, ops, { e2 });
    clear(table);
    [['Compuertas', `${m.gates} (al principio, ${m0.gates})`], ['CNOT', `${m.two} (al principio, ${m0.two})`], ['Profundidad', `${m.depth} (al principio, ${m0.depth})`],
      ['Éxito estimado', `${(m.success * 100).toLocaleString('es', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} % (al principio, ${(m0.success * 100).toLocaleString('es', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %)`],
      ['¿Equivalente al original?', equivalent(3, REDUNDANT, ops) ? 'sí (comprobado con las matrices)' : 'NO']].forEach(([a, b]) => append(table, [h('dt', {}, a), h('dd', { class: 'mono' }, b)]));
    note.textContent = log.length ? `Pasadas: ${log.map((l) => `${NAMES[l.k]}${l.changed ? '' : ' (sin cambios)'}`).join(' → ')}.` : 'El circuito tiene compuertas que se anulan entre sí y rotaciones que se pueden sumar. Aplica las pasadas.';
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
