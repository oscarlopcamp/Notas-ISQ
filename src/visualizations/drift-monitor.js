// Monitor de deriva (lección 8.15): fidelidad diaria de un circuito de referencia (datos sintéticos)
// con un gráfico de control: límite μ − kσ y regla de racha de 8 días bajo la media.

import { h, clear, append } from '../utils/dom.js';
import { driftSeries, controlChart } from '../utils/qse.js';
import { seededRandom } from '../utils/hardware.js';
import { lineChart } from './algo-charts.js';

const n4 = (v) => v.toLocaleString('es', { minimumFractionDigits: 4, maximumFractionDigits: 4 });

export function mount(root) {
  let slope = -0.001, k = 3, seed = 8;
  const flags = { early: false, none: false }, solved = new Set();
  const GOALS = [
    { text: 'Con la deriva media, compara qué regla avisa antes: el límite o la racha', check: () => flags.early },
    { text: 'Quita la deriva y comprueba si el gráfico da falsas alarmas con k = 2', check: () => flags.none },
  ];
  const slopeBtns = [[0, 'sin deriva'], [-0.001, 'lenta'], [-0.002, 'media'], [-0.004, 'rápida']].map(([v, t]) => h('button', { type: 'button', class: 'chip', dataset: { v: String(v) }, onclick: () => { slope = v; render(); } }, t));
  const kBtns = [2, 3].map((v) => h('button', { type: 'button', class: 'chip mono', dataset: { v: String(v) }, onclick: () => { k = v; render(); } }, `μ − ${v}σ`));
  const chart = h('div', {}), table = h('dl', { class: 'nc-table' }), note = h('p', { class: 'widget-stats', 'aria-live': 'polite' }), chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Deriva desde el día 35'), slopeBtns),
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Límite de alarma'), kBtns),
    h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn', onclick: () => { seed += 1; render(); } }, 'Otros datos (otra semilla)')),
    chart, table, note, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    slopeBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === slope)));
    kBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === k)));
    const s = driftSeries({ slope, random: seededRandom(seed) });
    const cc = controlChart(s, { k });
    if (slope === -0.002 && k === 3) flags.early = true;
    if (slope === 0 && k === 2) flags.none = true;
    const ys = s.map((v, d) => [d, v]);
    clear(chart);
    chart.append(lineChart([{ points: ys }, { points: [[0, cc.lower], [59, cc.lower]], cls: 'alt' }, { points: [[0, cc.mu], [59, cc.mu]], cls: 'muted' }],
      { x0: 0, x1: 59, y0: 0.88, y1: 0.97, xTicks: [0, 10, 20, 30, 40, 50], yTicks: [0.88, 0.91, 0.94, 0.97], yFmt: (v) => v.toLocaleString('es'), dots: true, label: 'Fidelidad diaria (continua), media (gris) y límite de alarma (discontinua)',
        markers: [cc.point, cc.streak].filter((d) => d >= 0).map((d) => ({ x: d, y: s[d] })) }));
    clear(table);
    [['Referencia (días 0–19)', `media ${n4(cc.mu)}, desviación ${n4(cc.sd)}`], ['Límite inferior', n4(cc.lower)],
      ['Primer punto bajo el límite', cc.point >= 0 ? `día ${cc.point}` : 'ninguno'], ['Racha de 8 días bajo la media', cc.streak >= 0 ? `día ${cc.streak}` : 'ninguna']]
      .forEach(([a, b]) => append(table, [h('dt', {}, a), h('dd', { class: 'mono' }, b)]));
    note.textContent = slope === 0
      ? (cc.point >= 0 || cc.streak >= 0 ? 'Sin deriva, alguna regla avisa igualmente: es una falsa alarma. Un límite más estricto (k = 2) avisa antes, pero se equivoca más.' : 'Sin deriva, ninguna regla avisa con estos datos.')
      : `La deriva empieza el día 35. ${cc.point >= 0 || cc.streak >= 0 ? `El primer aviso llega el día ${Math.min(...[cc.point, cc.streak].filter((d) => d >= 0))}.` : 'Ninguna regla la detecta todavía.'} Datos sintéticos: la forma de la deriva real depende del equipo.`;
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
