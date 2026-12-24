// ¿Compensa una ventaja cuadrática? (lección 8.3). Modelo de búsqueda no estructurada:
// clásico N/2 operaciones de c segundos; cuántico (π/4)·√N iteraciones de k operaciones
// lógicas de q segundos. Si hay que cargar los N datos clásicos, el cuántico nunca gana.

import { h, clear, append } from '../utils/dom.js';
import { feasibility, humanTime } from '../utils/qse.js';
import { lineChart } from './algo-charts.js';

const C_OPTS = [[1e-10, '0,1 ns'], [1e-9, '1 ns'], [1e-8, '10 ns']];
const Q_OPTS = [[1e-7, '0,1 µs'], [1e-6, '1 µs'], [1e-5, '10 µs'], [1e-4, '100 µs']];
const K_OPTS = [10, 100, 1000, 10000];
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (n) => String(n).split('').map((ch) => SUP[ch] ?? ch).join('');
function sci(v) {
  if (!Number.isFinite(v)) return '—';
  const e = Math.floor(Math.log10(v)), m = v / 10 ** e;
  return `${m.toLocaleString('es', { maximumFractionDigits: 1 })}·10${sup(e)}`;
}

export function mount(root) {
  let c = 1e-9, q = 1e-4, k = 1000, logN = 12, load = false;
  const flags = { win: false, never: false, slow: false }, solved = new Set();
  const GOALS = [
    { text: 'Encuentra una combinación en la que el cuántico gane con N = 10¹²', check: () => flags.win },
    { text: 'Activa la carga de datos y comprueba que el cuántico no gana nunca', check: () => flags.never },
    { text: 'Con 10 µs y 1000 operaciones por consulta, mira cuánto dura el cálculo en el punto de cruce', check: () => flags.slow },
  ];
  const row = (label, opts, get, set, fmt) => h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, label),
    opts.map((o) => { const v = Array.isArray(o) ? o[0] : o; return h('button', { type: 'button', class: 'chip mono', dataset: { v: String(v) }, onclick: () => { set(v); render(); } }, Array.isArray(o) ? o[1] : fmt(o)); }));
  const rows = [
    row('Operación clásica', C_OPTS, () => c, (v) => { c = v; }),
    row('Operación lógica cuántica', Q_OPTS, () => q, (v) => { q = v; }),
    row('Operaciones por consulta al oráculo', K_OPTS, () => k, (v) => { k = v; }, (v) => v.toLocaleString('es')),
  ];
  const slider = h('input', { type: 'range', min: '6', max: '20', step: '1', value: String(logN), 'aria-label': 'Tamaño del problema (exponente de 10)', oninput: (e) => { logN = Number(e.target.value); render(); } });
  const nOut = h('output', {});
  const loadBox = h('input', { type: 'checkbox', onchange: (e) => { load = e.target.checked; render(); } });
  const chart = h('div', {}), table = h('dl', { class: 'nc-table' }), verdict = h('p', { class: 'widget-stats', 'aria-live': 'polite' }), chal = h('ul', { class: 'ab-challenges' });
  root.append(...rows,
    h('label', { class: 'al-range' }, h('span', {}, 'Exponente de N (N = 10ⁿ)'), slider, nOut),
    h('label', { class: 'sh-noise' }, loadBox, h('span', {}, 'Los N datos están en una memoria clásica y hay que cargarlos en el registro cuántico')),
    chart, table, verdict, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    const vals = [c, q, k];
    rows.forEach((r, i) => r.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === vals[i]))));
    const N = 10 ** logN;
    nOut.textContent = String(logN);
    const f = feasibility({ c, q, k, N, load });
    if (f.wins && logN === 12) flags.win = true;
    if (load && !f.wins) flags.never = true;
    if (!load && q === 1e-5 && k === 1000 && c === 1e-9) flags.slow = true;
    const xs = Array.from({ length: 15 }, (_, i) => 6 + i);
    const pts = (fn) => xs.map((x) => [x, Math.log10(fn(10 ** x))]);
    clear(chart);
    chart.append(lineChart([
      { points: pts((n) => feasibility({ c, q, k, N: n, load }).classical), cls: 'alt' },
      { points: pts((n) => feasibility({ c, q, k, N: n, load }).quantum) },
    ], { x0: 6, x1: 20, y0: -6, y1: 12, xTicks: [6, 8, 10, 12, 14, 16, 18], yTicks: [-6, -3, 0, 3, 6, 9, 12], xFmt: (v) => `10${sup(v)}`, yFmt: (v) => `10${sup(v)} s`, label: 'Tiempo clásico (discontinua) y cuántico (continua) según N', markers: [{ x: logN, y: Math.log10(f.quantum) }] }));
    clear(table);
    [['Clásico (N/2 operaciones)', humanTime(f.classical)], ['Cuántico (Grover)', humanTime(f.quantum)],
      ['Punto de cruce', Number.isFinite(f.crossN) ? `N ≈ ${sci(f.crossN)}, tras ${humanTime(f.crossTime)} de cálculo` : 'no existe: cargar los datos ya cuesta lo mismo que buscar']]
      .forEach(([a, b]) => append(table, [h('dt', {}, a), h('dd', { class: 'mono' }, b)]));
    verdict.textContent = f.wins ? '✓ Con estos supuestos, el cuántico gana para este N.' : 'Con estos supuestos, el clásico es más rápido para este N.';
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
