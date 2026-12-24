// Prueba estadística de un programa cuántico (lección 8.9): χ² frente a la distribución esperada
// del par de Bell. Errores para probar, número de shots, nivel de significación y repetición
// de la prueba para medir falsas alarmas y potencia.

import { h, clear, append } from '../utils/dom.js';
import { PROGRAM_BUGS, BELL_EXPECTED, run, probs, sample, chiSquare } from '../utils/qse.js';
import { seededRandom } from '../utils/hardware.js';
import { barChart } from './algo-charts.js';

const LABELS = ['00', '01', '10', '11'];
const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;

export function mount(root) {
  const random = seededRandom(12);
  let bug = 'angulo', shots = 1000, alpha = 0.01, last = null, rate = null;
  const flags = { caught: false, invisible: false, power: false }, solved = new Set();
  const GOALS = [
    { text: 'Detecta la rotación imprecisa con una sola ejecución de la prueba', check: () => flags.caught },
    { text: 'Repite la prueba con la Z de más: falla tan poco como el programa correcto (el error es invisible en la base 0/1)', check: () => flags.invisible },
    { text: 'Repite la prueba 200 veces con el programa correcto y mira cuántas falsas alarmas da', check: () => flags.power },
  ];
  const bugBtns = Object.entries(PROGRAM_BUGS).map(([k, b]) => h('button', { type: 'button', class: 'chip', dataset: { k }, onclick: () => { bug = k; last = null; rate = null; render(); } }, b.label));
  const shotBtns = [100, 1000, 10000].map((v) => h('button', { type: 'button', class: 'chip mono', dataset: { v: String(v) }, onclick: () => { shots = v; last = null; rate = null; render(); } }, v.toLocaleString('es')));
  const alphaBtns = [0.05, 0.01, 0.001].map((v) => h('button', { type: 'button', class: 'chip mono', dataset: { v: String(v) }, onclick: () => { alpha = v; last = null; rate = null; render(); } }, `α = ${v.toLocaleString('es')}`));
  const chart = h('div', {}), table = h('dl', { class: 'nc-table' }), verdict = h('p', { class: 'widget-stats', 'aria-live': 'polite' }), chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Error introducido'), bugBtns),
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Shots'), shotBtns),
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Significación'), alphaBtns),
    h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn primary', onclick: () => { last = once(); render(); } }, 'Ejecutar la prueba'),
      h('button', { type: 'button', class: 'btn', onclick: () => { let f = 0; for (let i = 0; i < 200; i += 1) if (once().fail) f += 1; rate = f / 200; if (bug === 'ninguno') flags.power = true; render(); } }, 'Repetir 200 veces')),
    chart, table, verdict, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function once() {
    const p = probs(run(2, PROGRAM_BUGS[bug].ops));
    const counts = sample(p, shots, random);
    const t = chiSquare(counts, BELL_EXPECTED);
    return { counts, ...t, fail: t.p < alpha };
  }

  function render() {
    bugBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === bug)));
    shotBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === shots)));
    alphaBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === alpha)));
    clear(chart); clear(table);
    if (last) {
      chart.append(barChart(last.counts.map((c) => c / shots), { labels: LABELS, max: 1, height: 120, showValues: true, label: 'Frecuencias observadas' }));
      append(table, [h('dt', {}, 'Esperado'), h('dd', { class: 'mono' }, '00: 50 %, 11: 50 %'),
        h('dt', {}, 'χ²'), h('dd', { class: 'mono' }, last.impossible ? 'aparece un resultado imposible' : last.stat.toLocaleString('es', { maximumFractionDigits: 2 })),
        h('dt', {}, 'Valor p'), h('dd', { class: 'mono' }, last.p.toLocaleString('es', { maximumFractionDigits: 4 }))]);
      if (last.fail && bug === 'angulo' && rate === null) flags.caught = true;
    }
    if (rate !== null && bug === 'fase' && rate <= alpha + 0.03) flags.invisible = true;
    verdict.textContent = rate !== null
      ? `En 200 repeticiones, la prueba falló el ${pct(rate)} de las veces. ${bug === 'ninguno' ? `Son falsas alarmas: se esperaba alrededor de α = ${pct(alpha)}.` : bug === 'fase' ? 'Esta prueba no puede ver un error de fase: hace falta medir en otra base o comparar el vector de estado.' : 'Es la potencia de la prueba: la probabilidad de detectar este error.'}`
      : last ? (last.fail ? `✗ La prueba falla (p < ${alpha.toLocaleString('es')}): el programa no se comporta como se esperaba.` : `✓ La prueba pasa (p ≥ ${alpha.toLocaleString('es')}). Ojo: pasar no demuestra que no haya errores.`) : 'Elige un error, los shots y la significación, y ejecuta la prueba.';
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
