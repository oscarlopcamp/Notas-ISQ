// Detector de code smells cuánticos (lección 8.16) para un subconjunto de Qiskit. Los nombres de
// los smells son los de la herramienta QSmell (Chen et al., 2023). Editable.

import { h, clear, append } from '../utils/dom.js';
import { analyzeSmells, SMELL_EXAMPLES } from '../utils/qse.js';

export function mount(root) {
  let example = 'Mediciones y qubit inactivo';
  const found = new Set(), solved = new Set();
  let cleaned = false;
  const GOALS = [
    { text: 'Encuentra cinco tipos de smell distintos en los ejemplos', check: () => found.size >= 5 },
    { text: 'Corrige el primer ejemplo hasta que no tenga smells', check: () => cleaned },
  ];
  const exBtns = Object.keys(SMELL_EXAMPLES).map((k) => h('button', { type: 'button', class: 'chip', dataset: { k }, onclick: () => { example = k; area.value = SMELL_EXAMPLES[k]; analyze(); } }, k));
  const area = h('textarea', { class: 'mono cb-code', rows: '14', spellcheck: 'false', 'aria-label': 'Código que analizar', style: { width: '100%' }, oninput: () => analyze() });
  const list = h('dl', { class: 'nc-table' }), note = h('p', { class: 'widget-stats', 'aria-live': 'polite' }), chal = h('ul', { class: 'ab-challenges' });
  root.append(h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Ejemplo'), exBtns), area, note, list, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function analyze() {
    exBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === example)));
    const r = analyzeSmells(area.value);
    r.smells.forEach((s) => found.add(s.id));
    if (example === 'Mediciones y qubit inactivo' && area.value !== SMELL_EXAMPLES[example] && r.smells.length === 0 && r.ops.length > 3) cleaned = true;
    clear(list);
    r.smells.forEach((s) => append(list, [h('dt', {}, `${s.id} · ${s.name}${s.line ? ` (línea ${s.line})` : ''}`), h('dd', {}, s.detail)]));
    note.textContent = r.smells.length ? `${r.smells.length} smell(s) en ${r.ops.length} operaciones.` : `Sin smells detectados en ${r.ops.length} operaciones (lo que no garantiza que el programa sea correcto).`;
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  area.value = SMELL_EXAMPLES[example];
  analyze();
}
