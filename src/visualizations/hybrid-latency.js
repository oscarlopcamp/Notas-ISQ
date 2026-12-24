// ¿Dónde se va el tiempo de un bucle híbrido? (lección 8.6). Cola, red, QPU y cálculo clásico
// según el modo de ejecución: un trabajo por iteración, sesión o bucle junto a la QPU.

import { h, clear, append } from '../utils/dom.js';
import { hybridTime, totalOf, humanTime } from '../utils/qse.js';
import { barChart } from './algo-charts.js';

const MODES = [['trabajos', 'Un trabajo por iteración'], ['sesion', 'Sesión (una sola cola)'], ['cerca', 'Bucle junto a la QPU']];
const SLIDERS = [
  ['I', 'Iteraciones del optimizador', 10, 500, 10, 100, (v) => String(v)],
  ['C', 'Circuitos por iteración', 1, 20, 1, 3, (v) => String(v)],
  ['S', 'Shots por circuito', 100, 10000, 100, 4000, (v) => v.toLocaleString('es')],
  ['Q', 'Espera en cola por trabajo (s)', 0, 3600, 30, 600, (v) => humanTime(v)],
];

export function mount(root) {
  const p = { I: 100, C: 3, S: 4000, Q: 600, tau: 200e-6, L: 0.2, P: 0.05 };
  let mode = 'sesion';
  const seenModes = new Set(), solved = new Set();
  let tiny = false;
  const GOALS = [
    { text: 'Con un trabajo por iteración, comprueba que la QPU trabaja menos del 1 % del tiempo', check: () => tiny },
    { text: 'Compara los tres modos con los mismos parámetros', check: () => seenModes.size === 3 },
  ];
  const modeBtns = MODES.map(([k, t]) => h('button', { type: 'button', class: 'chip', dataset: { k }, onclick: () => { mode = k; render(); } }, t));
  const outs = {};
  const sliders = SLIDERS.map(([key, label, min, max, step, val, fmt]) => {
    const o = h('output', {}); outs[key] = [o, fmt];
    return h('label', { class: 'al-range' }, h('span', {}, label), h('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(val), 'aria-label': label, oninput: (e) => { p[key] = Number(e.target.value); render(); } }), o);
  });
  const chart = h('div', {}), table = h('dl', { class: 'nc-table' }), note = h('p', { class: 'widget-stats', 'aria-live': 'polite' }), chal = h('ul', { class: 'ab-challenges' });
  root.append(h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Modo'), modeBtns), ...sliders,
    h('p', { class: 'small' }, 'Supuestos fijos: 200 µs por shot, 0,2 s de red por ida y vuelta y 50 ms de cálculo clásico por iteración.'),
    chart, table, note, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    seenModes.add(mode);
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === mode)));
    Object.entries(outs).forEach(([k, [o, fmt]]) => { o.textContent = fmt(p[k]); });
    const t = hybridTime(p, mode), total = totalOf(t);
    if (mode === 'trabajos' && t.qpu / total < 0.01) tiny = true;
    clear(chart);
    chart.append(barChart([t.queue, t.network, t.qpu, t.classical].map((v) => v / 60), { labels: ['cola', 'red', 'QPU', 'clásico'], height: 140, highlight: [2], showValues: true, label: 'Minutos en cada parte del bucle' }));
    clear(table);
    MODES.forEach(([k, name]) => { const tt = totalOf(hybridTime(p, k)); append(table, [h('dt', {}, name), h('dd', { class: 'mono' }, `${humanTime(tt)}${k === mode ? '  ◀' : ''}`)]); });
    note.textContent = `Total: ${humanTime(total)}. La QPU trabaja el ${(100 * t.qpu / total).toLocaleString('es', { maximumFractionDigits: 1 })} % del tiempo. ${mode === 'trabajos' ? 'Cada iteración vuelve a esperar en la cola.' : mode === 'sesion' ? 'Una sesión espera una vez y mantiene el equipo durante el bucle.' : 'Con el bucle desplegado cerca de la QPU, también desaparece la red entre iteraciones.'}`;
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
