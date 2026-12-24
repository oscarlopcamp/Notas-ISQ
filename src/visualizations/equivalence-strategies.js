// ¿Son equivalentes dos circuitos? (lección 8.12). Tres estrategias: comparar las matrices,
// simular entradas al azar (de la base o con superposición) y comparar histogramas.

import { h, clear, append } from '../utils/dom.js';
import { EQUIV_PAIRS, equivalenceReport } from '../utils/qse.js';
import { seededRandom } from '../utils/hardware.js';

export function mount(root) {
  let pair = 'hzh', stimuli = 'base', report = null, seed = 1;
  const flags = { ts: false, zfin: false }, solved = new Set();
  const GOALS = [
    { text: 'Encuentra una pareja distinta que el histograma no distingue', check: () => flags.zfin },
    { text: 'Encuentra una pareja que las entradas de la base no distinguen, pero las entradas con superposición sí', check: () => flags.ts },
  ];
  const pairBtns = EQUIV_PAIRS.map((p) => h('button', { type: 'button', class: 'chip mono', dataset: { k: p.id }, onclick: () => { pair = p.id; report = null; render(); } }, p.label));
  const stimBtns = [['base', 'Entradas de la base (|0⟩, |1⟩…)'], ['azar', 'Entradas al azar con superposición']].map(([k, t]) => h('button', { type: 'button', class: 'chip', dataset: { k }, onclick: () => { stimuli = k; report = null; render(); } }, t));
  const table = h('dl', { class: 'nc-table' }), note = h('p', { class: 'widget-stats', 'aria-live': 'polite' }), chal = h('ul', { class: 'ab-challenges' });
  root.append(h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Pareja'), pairBtns),
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Estímulos'), stimBtns),
    h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn primary', onclick: () => { seed += 1; report = equivalenceReport(EQUIV_PAIRS.find((p) => p.id === pair), { stimuli, k: 4, random: seededRandom(seed) }); render(); } }, 'Comprobar con las tres estrategias')),
    table, note, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    pairBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === pair)));
    stimBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === stimuli)));
    clear(table);
    if (report) {
      append(table, [
        h('dt', {}, 'Matrices (exacto)'), h('dd', { class: 'mono' }, report.exact ? 'iguales salvo fase global: equivalentes' : 'distintas: NO equivalentes'),
        h('dt', {}, `Simular ${report.tried} entrada(s)`), h('dd', { class: 'mono' }, report.stimuliFound ? 'se encontró una diferencia' : 'no se encontró ninguna diferencia'),
        h('dt', {}, 'Histograma desde |0…0⟩'), h('dd', { class: 'mono' }, report.histogramDiffers ? 'distinto' : 'igual'),
      ]);
      if (!report.exact && !report.histogramDiffers && pair === 'zfin') flags.zfin = true;
      if (pair === 'ts' && stimuli === 'base' && !report.stimuliFound) flags.tsBase = true;
      if (pair === 'ts' && stimuli === 'azar' && report.stimuliFound) flags.tsAzar = true;
      if (flags.tsBase && flags.tsAzar) flags.ts = true;
    }
    note.textContent = !report ? 'Elige una pareja y una clase de estímulos, y comprueba.'
      : report.exact ? 'Equivalentes: ninguna estrategia encuentra diferencias, pero solo la comparación de las matrices lo demuestra.'
      : `No son equivalentes. ${report.histogramDiffers ? '' : 'El histograma no lo ve: la diferencia es de fase. '}${report.stimuliFound ? 'La simulación con entradas la ha encontrado.' : 'La simulación con estas entradas no la ha encontrado: una prueba que pasa no demuestra la equivalencia.'}`;
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
