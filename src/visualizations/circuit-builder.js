// Editor de circuitos: coloca compuertas en una cuadrícula, recorre el circuito
// columna a columna y mide. Simulación exacta del vector de estado (src/utils/circuit.js).
// Con { tools: 'multi' } (lección 3.13) añade SWAP, CZ (● ●) y Toffoli (● ● ⊕), y retos.

import { h, clear, append } from '../utils/dom.js';
import { CTRL, TARG, SWAP, simulate, columnError, probabilitiesOf, toQiskit } from '../utils/circuit.js';
import { basisLabel, sampleIndex } from '../utils/qubit.js';
import { drawCircuit } from './circuit-svg.js';

const COLS = 6;
const TOOLS_BASIC = [['H', 'H · mezcla'], ['X', 'X · intercambio'], ['Z', 'Z · signo'], [CTRL, '● control'], [TARG, '⊕ objetivo'], [null, 'Borrar']];
const TOOLS_MULTI = [['H', 'H'], ['X', 'X'], ['Z', 'Z'], [CTRL, '● control'], [TARG, '⊕ objetivo'], [SWAP, '× SWAP'], [null, 'Borrar']];
const MULTI_MARKS = [CTRL, TARG, SWAP];
const empty = (n) => Array.from({ length: COLS }, () => Array(n).fill(null));
const PRESETS_BASIC = {
  'Un qubit mezclado': [1, [['H']]],
  'Mezclar dos veces': [1, [['H'], ['H']]],
  'Mezclar, signo, mezclar': [1, [['H'], ['Z'], ['H']]],
  'Par de Bell': [2, [['H', null], [CTRL, TARG]]],
  'GHZ de 3 qubits': [3, [['H', null, null], [CTRL, TARG, null], [CTRL, null, TARG]]],
};
const PRESETS_MULTI = {
  'Par de Bell': [2, [['H', null], [CTRL, TARG]]],
  'SWAP: mover un 1': [2, [['X', null], [SWAP, SWAP]]],
  'CZ entre dos |+⟩': [2, [['H', 'H'], [CTRL, CTRL]]],
  'Toffoli: 1 AND 1': [3, [['X', 'X', null], [CTRL, CTRL, TARG]]],
  'Toffoli: 1 AND 0': [3, [['X', null, null], [CTRL, CTRL, TARG]]],
};
const prob = (states, x) => probabilitiesOf(states.at(-1))[x] ?? 0;
const has = (grid, pred) => grid.some((col) => pred(col));
const countIn = (grid, g) => grid.flat().filter((c) => c === g).length;
const CHALLENGES = {
  multi: [
    { text: 'Con 3 qubits, lleva un 1 de q0 a q2 usando una sola X y ningún ⊕', check: (n, grid, st) => n === 3 && countIn(grid, 'X') === 1 && countIn(grid, TARG) === 0 && prob(st, 4) > 0.999 },
    { text: 'Construye una CNOT sin ⊕: con una X en q0, H y una CZ (● ●), consigue |11⟩ con certeza', check: (n, grid, st) => n === 2 && countIn(grid, TARG) === 0 && countIn(grid, 'X') === 1 && has(grid, (c) => c.filter((g) => g === CTRL).length === 2) && prob(st, 3) > 0.999 },
    { text: 'Con una Toffoli, consigue que q2 valga 1 con certeza (1 AND 1)', check: (n, grid, st) => n === 3 && has(grid, (c) => c.filter((g) => g === CTRL).length === 2 && c.includes(TARG)) && probabilitiesOf(st.at(-1)).every((p, x) => p < 1e-9 || (x & 4)) },
  ],
};
const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;

export function mount(root, { preset = 'Par de Bell', tools = 'basic', challenges = null, code = false } = {}) {
  const multi = tools === 'multi';
  const TOOLS = multi ? TOOLS_MULTI : TOOLS_BASIC;
  const PRESETS = multi ? PRESETS_MULTI : PRESETS_BASIC;
  const sim = (k, g) => simulate(k, g, { multi });
  const colErr = (c) => columnError(c, { multi });
  const goals = CHALLENGES[challenges] || [];
  const solved = new Set();
  const chal = h('ul', { class: 'ab-challenges' });
  const codeOut = code ? h('pre', { class: 'cb-code', 'aria-label': 'Código de Qiskit equivalente' }, h('code', { class: 'language-python' })) : null;
  let n = 2, grid = empty(2), tool = 'H', view = COLS, counts = null;
  const toolBtns = TOOLS.map(([t, label]) => h('button', { type: 'button', class: 'chip mono', onclick: () => { tool = t; render(); } }, label));
  const nBtns = [1, 2, 3].map((k) => h('button', { type: 'button', class: 'chip', onclick: () => { n = k; grid = empty(k); view = COLS; counts = null; render(); } }, `${k} qubit${k > 1 ? 's' : ''}`));
  const presetSel = h('select', { 'aria-label': 'Cargar un ejemplo', onchange: (e) => { if (e.target.value) load(e.target.value); e.target.value = ''; } },
    h('option', { value: '' }, 'Cargar un ejemplo…'), Object.keys(PRESETS).map((k) => h('option', { value: k }, k)));
  const pic = h('div', { class: 'cb-scroll' });
  const err = h('p', { class: 'cb-error', 'aria-live': 'polite' });
  const stepIn = h('input', { type: 'range', min: '0', max: String(COLS), step: '1', 'aria-label': 'Ver el estado tras la columna', oninput: (e) => { view = Number(e.target.value); render(); } });
  const stepOut = h('output', { class: 'mono' });
  const table = h('div', { class: 'qr-table' });

  append(root, [
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Qubits'), nBtns, presetSel),
    h('div', { class: 'widget-controls cb-palette', role: 'group', 'aria-label': 'Herramienta' }, h('span', { class: 'widget-label' }, 'Coloca'), toolBtns),
    h('p', { class: 'small muted' }, multi
      ? 'Elige una herramienta y pulsa una casilla. En una misma columna: ● y ⊕ es una CNOT; ● ● y ⊕, una Toffoli; ● ● solos, una CZ; × ×, un SWAP.'
      : 'Elige una herramienta y pulsa una casilla del circuito. Una CNOT necesita un ● y un ⊕ en la misma columna.'),
    pic, err,
    code ? h('p', { class: 'widget-label' }, 'El mismo circuito en Qiskit') : null, codeOut,
    h('div', { class: 'widget-controls' }, h('label', { class: 'widget-label' }, 'Estado tras la columna', stepIn), stepOut),
    table,
    h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn primary', onclick: () => {
        const s = sim(n, grid).at(-1);
        counts = new Array(2 ** n).fill(0);
        const probs = probabilitiesOf(s), amps = probs.map(Math.sqrt);
        for (let i = 0; i < 1000; i += 1) counts[sampleIndex(amps)] += 1;
        view = COLS; // los recuentos corresponden al final del circuito
        render();
      } }, 'Ejecutar 1000 veces y medir'),
      h('button', { type: 'button', class: 'btn', onclick: () => { grid = empty(n); counts = null; view = COLS; render(); } }, 'Vaciar')),
    goals.length ? h('p', { class: 'te-quiz-title' }, 'Retos:') : null, goals.length ? chal : null]);

  function load(name) {
    const [k, cols] = PRESETS[name];
    n = k; grid = empty(k);
    cols.forEach((c, i) => { grid[i] = [...c]; });
    view = COLS; counts = null; render();
  }

  function place(q, k) {
    const col = grid[k];
    if (MULTI_MARKS.includes(tool)) col.forEach((g, i) => { if (g && !MULTI_MARKS.includes(g)) col[i] = null; }); // una compuerta de varios qubits ocupa la columna
    else if (tool) col.forEach((g, i) => { if (MULTI_MARKS.includes(g)) col[i] = null; });
    col[q] = col[q] === tool ? null : tool;
    counts = null; render();
  }

  function render() {
    toolBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(TOOLS[i][0] === tool)));
    nBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === n)));
    const bad = grid.findIndex((c) => colErr(c));
    err.textContent = bad >= 0 ? `Columna ${bad + 1}: ${colErr(grid[bad])} La simulación se detiene ahí.` : '';
    const states = sim(n, grid);
    const last = states.length - 1;
    view = Math.min(view, last);
    stepIn.max = String(last); stepIn.value = String(view);
    stepOut.textContent = view === 0 ? 'inicio' : `${view} de ${last}`;
    clear(pic);
    pic.append(drawCircuit(n, grid, { onCell: place, active: view > 0 && view < last ? view - 1 : -1, label: `Circuito de ${n} qubits` }));

    const s = states[view], probs = probabilitiesOf(s);
    clear(table);
    table.append(h('div', { class: 'qr-row head' }, ['Estado base', 'En decimal', 'Amplitud', 'Probabilidad', counts && view === last ? 'Veces (de 1000)' : ''].map((t) => h('span', {}, t))));
    probs.forEach((p, x) => {
      const a = Math.abs(s.im[x]) < 1e-12 ? s.re[x] : NaN;
      table.append(h('div', { class: `qr-row ${p < 1e-12 ? 'zero' : ''}` },
        h('span', { class: 'mono' }, `|${basisLabel(x, n)}⟩`), h('span', { class: 'mono' }, String(x)),
        h('span', { class: 'qr-amp' }, h('i', { class: a < 0 ? 'neg' : '', style: { width: `${Math.sqrt(p) * 100}%` } }), h('b', { class: 'mono' }, (Math.abs(a) < 1e-12 ? 0 : a).toFixed(3).replace('-', '−'))),
        h('span', { class: 'mono' }, pct(p)),
        h('span', { class: 'mono' }, counts && view === last ? String(counts[x]) : '')));
    });
    if (codeOut) codeOut.firstChild.textContent = toQiskit(n, grid, { multi });
    if (goals.length) {
      clear(chal);
      goals.forEach((g, k) => {
        if (bad < 0 && g.check(n, grid, states)) solved.add(k);
        chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`));
      });
    }
  }
  load(preset in PRESETS ? preset : 'Par de Bell');
}

