// Mapa de problemas abiertos de la ingeniería de software cuántico (lección 8.18), agrupados por
// las áreas de la hoja de ruta de Murillo et al. (2025) y por fase del ciclo de vida.

import { h, clear, append } from '../utils/dom.js';
import { CHALLENGES } from '../utils/qse.js';

export function mount(root) {
  let area = 'todas', phase = 'todas';
  const opened = new Set(), solved = new Set();
  const GOALS = [
    { text: 'Filtra por un área y por una fase a la vez', check: () => area !== 'todas' && phase !== 'todas' },
    { text: 'Lee el porqué de cinco problemas', check: () => opened.size >= 5 },
  ];
  const areas = ['todas', ...new Set(CHALLENGES.map((c) => c.area))];
  const phases = ['todas', ...new Set(CHALLENGES.map((c) => c.phase))];
  const sel = (label, opts, set) => h('label', { class: 'al-range' }, h('span', {}, label),
    h('select', { 'aria-label': label, onchange: (e) => { set(e.target.value); render(); } }, opts.map((o) => h('option', { value: o }, o === 'todas' ? 'Todas' : o))), h('span', {}));
  const list = h('div', { class: 'al-steps' }), count = h('p', { class: 'widget-stats', 'aria-live': 'polite' }), chal = h('ul', { class: 'ab-challenges' });
  root.append(sel('Área', areas, (v) => { area = v; }), sel('Fase del ciclo de vida', phases, (v) => { phase = v; }), count, list, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    const rows = CHALLENGES.filter((c) => (area === 'todas' || c.area === area) && (phase === 'todas' || c.phase === phase));
    clear(list);
    rows.forEach((c) => {
      const det = h('details', { class: 'callout' }, h('summary', {}, `${c.status === 'abierto' ? '○ Abierto' : '◐ Avances parciales'} · ${c.title}`),
        h('p', { class: 'small' }, `${c.area} · ${c.phase}`), h('p', {}, c.why));
      det.addEventListener('toggle', () => { if (det.open) { opened.add(c.title); renderGoals(); } });
      list.append(det);
    });
    count.textContent = `${rows.length} problema(s). Ninguno está resuelto del todo: «avances parciales» significa que hay técnicas útiles, pero no una solución general.`;
    renderGoals();
  }
  function renderGoals() {
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); append(chal, [h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)]); });
  }
  render();
}
