// Laboratorio de pruebas de mutación (lección 8.10). Ocho mutantes del par de Bell y cuatro
// pruebas: ¿qué mutantes mata cada combinación de pruebas? Puntuación de mutación.

import { h, clear } from '../utils/dom.js';
import { MUTANTS, MUTATION_TESTS, mutationMatrix } from '../utils/qse.js';

export function mount(root) {
  let active = new Set(['T1']);
  const solved = new Set();
  let full = false, phaseSeen = false, minimal = false;
  const GOALS = [
    { text: 'Consigue una puntuación de mutación del 100 %', check: () => full },
    { text: 'Encuentra los mutantes que sobreviven a la prueba en la base 0/1 (T2)', check: () => phaseSeen },
    { text: 'Llega al 100 % sin usar el vector de estado (solo pruebas que se pueden ejecutar en hardware)', check: () => minimal },
  ];
  const testBtns = Object.entries(MUTATION_TESTS).map(([k, t]) => h('button', { type: 'button', class: 'chip', dataset: { k }, onclick: () => { if (active.has(k)) active.delete(k); else active.add(k); render(); } }, `${k}: ${t.label}`));
  const table = h('table', { class: 'mv-table al-mut' }), score = h('p', { class: 'widget-stats', 'aria-live': 'polite' }), chal = h('ul', { class: 'ab-challenges' });
  root.append(h('p', { class: 'small' }, 'Programa original: H en q0 y CNOT de q0 a q1 (par de Bell). Activa o desactiva pruebas:'),
    h('div', { class: 'widget-controls' }, testBtns), h('div', { class: 'tb-wrap' }, table), score, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    testBtns.forEach((b) => b.setAttribute('aria-pressed', String(active.has(b.dataset.k))));
    const ids = [...active].sort();
    const m = mutationMatrix(ids);
    if (m.score === 1) full = true;
    if (m.score === 1 && !active.has('T4')) minimal = true;
    if (ids.length === 1 && ids[0] === 'T2') phaseSeen = true;
    clear(table);
    table.append(h('thead', {}, h('tr', {}, h('th', {}, 'Mutante'), ...ids.map((t) => h('th', {}, t)), h('th', {}, 'Resultado'))));
    const tb = h('tbody', {});
    m.rows.forEach((r) => tb.append(h('tr', {}, h('td', { style: { textAlign: 'left' } }, `${r.id} · ${r.label}`),
      ...ids.map((t) => h('td', {}, r.killedBy.includes(t) ? '✗ mata' : '·')),
      h('td', {}, r.equivalent ? 'equivalente (no se puede matar)' : r.killedBy.length ? 'muerto' : 'sobrevive'))));
    table.append(tb);
    score.textContent = ids.length ? `Puntuación de mutación: ${m.killed} de ${m.killable} mutantes no equivalentes (${Math.round(100 * m.score)} %). ${m.score < 1 ? 'Los supervivientes señalan comportamientos que tus pruebas no comprueban.' : 'Tus pruebas distinguen todos los mutantes que se pueden distinguir.'}` : 'Activa al menos una prueba.';
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
