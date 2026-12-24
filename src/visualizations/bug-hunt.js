// Caza de errores (lección 8.11): seis programas con un síntoma. Elige el diagnóstico y mira
// el resultado observado frente al corregido.

import { h, clear, append } from '../utils/dom.js';
import { BUG_CASES, probsWithMeasurements, bits } from '../utils/qse.js';
import { barChart } from './algo-charts.js';

export function mount(root) {
  let idx = 0;
  const answers = {}, solved = new Set();
  const GOALS = [
    { text: 'Diagnostica bien los seis casos', check: () => BUG_CASES.every((c) => answers[c.id] === c.answer) },
    { text: 'Diagnostica bien al menos tres a la primera', check: () => Object.values(first).filter(Boolean).length >= 3 },
  ];
  const first = {};
  const caseBtns = BUG_CASES.map((c, i) => h('button', { type: 'button', class: 'chip mono', dataset: { i: String(i) }, onclick: () => { idx = i; render(); } }, String(i + 1)));
  const body = h('div', {}), chal = h('ul', { class: 'ab-challenges' });
  root.append(h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Caso'), caseBtns), body, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    caseBtns.forEach((b, i) => { b.setAttribute('aria-pressed', String(i === idx)); const c = BUG_CASES[i]; b.textContent = `${i + 1}${answers[c.id] === c.answer ? ' ✓' : ''}`; });
    const c = BUG_CASES[idx];
    const labels = [...Array(2 ** c.n).keys()].map((i) => bits(i, c.n));
    const observed = probsWithMeasurements(c.n, c.ops);
    const done = answers[c.id] === c.answer;
    clear(body);
    append(body, [
      h('p', { class: 'al-step-title' }, c.title),
      h('pre', { class: 'cb-code mono' }, c.code),
      h('p', { class: 'small' }, `${c.expect}. Se observa:`),
      barChart(observed, { labels, max: 1, height: 110, showValues: true, label: 'Resultado observado' }),
      h('div', { class: 'btn-row' }, c.options.map((o, k) => h('button', { type: 'button', class: 'btn', 'aria-pressed': String(answers[c.id] === k), onclick: () => { if (!(c.id in first)) first[c.id] = k === c.answer; answers[c.id] = k; render(); } }, o))),
      answers[c.id] === undefined ? h('p', { class: 'widget-stats' }, '¿Cuál es el diagnóstico?')
        : h('p', { class: 'widget-stats' }, `${done ? '✓ Correcto. ' : '✗ No es eso. '}${done ? c.why : 'Vuelve a mirar el código y el síntoma.'}`),
      done && c.fix ? h('div', {}, h('p', { class: 'small' }, 'Tras corregirlo:'), barChart(probsWithMeasurements(c.n, c.fix), { labels, max: 1, height: 110, showValues: true, label: 'Resultado corregido' })) : null,
    ]);
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
