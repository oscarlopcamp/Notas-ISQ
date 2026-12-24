// Registros de decisiones de arquitectura para sistemas con componentes cuánticos (lección 8.8).
// Elige una decisión y una opción: consecuencias y el ADR en Markdown, listo para copiar.

import { h, clear, append } from '../utils/dom.js';
import { DECISIONS, adrMarkdown } from '../utils/qse.js';

export function mount(root) {
  let topic = 'loop', choice = Object.keys(DECISIONS.loop.options)[1];
  const seenTopics = new Set(), seenChoices = new Set(), solved = new Set();
  const GOALS = [
    { text: 'Revisa las cuatro decisiones', check: () => seenTopics.size === 4 },
    { text: 'Compara las tres opciones de una misma decisión', check: () => Object.keys(DECISIONS).some((t) => Object.keys(DECISIONS[t].options).every((o) => seenChoices.has(`${t}|${o}`))) },
  ];
  const topicBtns = Object.entries(DECISIONS).map(([k, d]) => h('button', { type: 'button', class: 'chip', dataset: { k }, onclick: () => { topic = k; choice = Object.keys(d.options)[0]; render(); } }, d.title));
  const optRow = h('div', { class: 'widget-controls' }), table = h('dl', { class: 'nc-table' });
  const pre = h('pre', { class: 'cb-code mono', 'aria-label': 'ADR en Markdown' });
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Decisión'), topicBtns), optRow, table,
    h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn', onclick: () => navigator.clipboard?.writeText(pre.textContent) }, 'Copiar el ADR')),
    pre, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    seenTopics.add(topic); seenChoices.add(`${topic}|${choice}`);
    topicBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === topic)));
    const d = DECISIONS[topic];
    clear(optRow);
    append(optRow, [h('span', { class: 'widget-label' }, 'Opción'), Object.keys(d.options).map((o) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(o === choice), onclick: () => { choice = o; render(); } }, o))]);
    const o = d.options[choice];
    clear(table);
    append(table, [h('dt', {}, 'Contexto'), h('dd', {}, d.context), h('dt', {}, 'A favor'), h('dd', {}, o.pro.join(' · ')), h('dt', {}, 'En contra'), h('dd', {}, o.con.join(' · '))]);
    pre.textContent = adrMarkdown(topic, choice);
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
