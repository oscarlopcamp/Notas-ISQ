// Falsas alarmas en la integración continua (lección 8.14): k pruebas estadísticas con un nivel α
// cada una; probabilidad de que alguna falle sin que haya ningún error, y efecto de Bonferroni.

import { h, clear, append } from '../utils/dom.js';
import { falseAlarm, bonferroni } from '../utils/qse.js';
import { lineChart } from './algo-charts.js';

const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;

export function mount(root) {
  let k = 10, alpha = 0.05, bonf = false, runs = 20, seeded = false;
  const flags = { half: false, fixed: false, seed: false }, solved = new Set();
  const GOALS = [
    { text: 'Encuentra cuántas pruebas con α = 0,05 bastan para que más de la mitad de las ejecuciones fallen sin motivo', check: () => flags.half },
    { text: 'Activa Bonferroni y comprueba que la probabilidad vuelve a quedar por debajo de α', check: () => flags.fixed },
    { text: 'Fija las semillas: ¿qué pasa con las falsas alarmas?', check: () => flags.seed },
  ];
  const kSlider = h('input', { type: 'range', min: '1', max: '100', step: '1', value: String(k), 'aria-label': 'Número de pruebas estadísticas', oninput: (e) => { k = Number(e.target.value); render(); } });
  const kOut = h('output', {});
  const alphaBtns = [0.05, 0.01, 0.001].map((v) => h('button', { type: 'button', class: 'chip mono', dataset: { v: String(v) }, onclick: () => { alpha = v; render(); } }, `α = ${v.toLocaleString('es')}`));
  const bonfBox = h('input', { type: 'checkbox', onchange: (e) => { bonf = e.target.checked; render(); } });
  const seedBox = h('input', { type: 'checkbox', onchange: (e) => { seeded = e.target.checked; render(); } });
  const chart = h('div', {}), table = h('dl', { class: 'nc-table' }), note = h('p', { class: 'widget-stats', 'aria-live': 'polite' }), chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('label', { class: 'al-range' }, h('span', {}, 'Pruebas estadísticas'), kSlider, kOut),
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Nivel de cada prueba'), alphaBtns),
    h('label', { class: 'sh-noise' }, bonfBox, h('span', {}, 'Corrección de Bonferroni: usar α/k en cada prueba')),
    h('label', { class: 'sh-noise' }, seedBox, h('span', {}, 'Fijar las semillas del simulador en la integración continua')),
    chart, table, note, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    alphaBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === alpha)));
    kOut.textContent = String(k);
    const a = bonf ? bonferroni(alpha, k) : alpha;
    const p = seeded ? 0 : falseAlarm(a, k);
    if (!bonf && !seeded && alpha === 0.05 && p > 0.5) flags.half = true;
    if (bonf && !seeded && p <= alpha) flags.fixed = true;
    if (seeded) flags.seed = true;
    clear(chart);
    const ks = Array.from({ length: 100 }, (_, i) => i + 1);
    chart.append(lineChart([{ points: ks.map((x) => [x, seeded ? 0 : falseAlarm(bonf ? bonferroni(alpha, x) : alpha, x)]) }], { x0: 1, x1: 100, y0: 0, y1: 1, xTicks: [1, 25, 50, 75, 100], yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => `${v * 100} %`, label: 'Probabilidad de al menos una falsa alarma según el número de pruebas', markers: [{ x: k, y: p }] }));
    clear(table);
    [['α de cada prueba', a.toLocaleString('es', { maximumSignificantDigits: 3 })], ['P(alguna falla sin error)', pct(p)], [`Falsas alarmas en ${runs} ejecuciones al día durante 22 días`, (p * runs * 22).toLocaleString('es', { maximumFractionDigits: 1 })]]
      .forEach(([x, y]) => append(table, [h('dt', {}, x), h('dd', { class: 'mono' }, y)]));
    note.textContent = seeded ? 'Con semillas fijas, cada prueba da siempre el mismo resultado: no hay falsas alarmas intermitentes. Pero una prueba que falla por azar con esa semilla fallará siempre, y conviene cambiar las semillas de vez en cuando de forma controlada.'
      : 'Cada prueba estadística falla con probabilidad α aunque el programa sea correcto. Con muchas pruebas, alguna falla casi siempre: el equipo deja de fiarse de la integración continua.';
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
