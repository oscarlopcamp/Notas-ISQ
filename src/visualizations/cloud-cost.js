// Coste de una ejecución en la nube (lección 8.7). Dos modelos de precio: por tarea más por shot,
// y por segundo de uso de la QPU. Todos los precios son supuestos editables.

import { h, clear, append } from '../utils/dom.js';
import { costPerTask, costPerSecond } from '../utils/qse.js';

const money = (v) => v.toLocaleString('es', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });

export function mount(root) {
  const w = { I: 100, C: 3, S: 1000 }, price = { perTask: 0.3, perShot: 0.001, perSecond: 1.6, secPerTask: 2 };
  let cheaperChanged = false, lastCheaper = null;
  const solved = new Set();
  let bigShots = false;
  const GOALS = [
    { text: 'Cambia los supuestos hasta que el modelo más barato sea el otro', check: () => cheaperChanged },
    { text: 'Sube los shots a 10 000: ¿qué modelo se encarece más?', check: () => bigShots },
  ];
  const num = (obj, key, label, step) => h('label', { class: 'al-range' }, h('span', {}, label),
    h('input', { type: 'number', min: '0', step: String(step), value: String(obj[key]), 'aria-label': label, class: 'mono', oninput: (e) => { obj[key] = Math.max(0, Number(e.target.value) || 0); render(); } }), h('span', {}));
  const table = h('dl', { class: 'nc-table' }), note = h('p', { class: 'widget-stats', 'aria-live': 'polite' }), chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('p', { class: 'widget-label' }, 'Carga de trabajo: un algoritmo variacional'),
    num(w, 'I', 'Iteraciones', 10), num(w, 'C', 'Circuitos por iteración', 1), num(w, 'S', 'Shots por circuito', 100),
    h('p', { class: 'widget-label' }, 'Supuestos de precio (USD, editables)'),
    num(price, 'perTask', 'Por tarea', 0.05), num(price, 'perShot', 'Por shot', 0.0005), num(price, 'perSecond', 'Por segundo de QPU', 0.1), num(price, 'secPerTask', 'Segundos de QPU por tarea', 0.5),
    table, note, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    const tasks = w.I * w.C;
    const a = costPerTask({ tasks, shots: w.S, perTask: price.perTask, perShot: price.perShot });
    const b = costPerSecond({ seconds: tasks * price.secPerTask, perSecond: price.perSecond });
    const cheaper = a <= b ? 'tarea' : 'segundo';
    if (lastCheaper && cheaper !== lastCheaper) cheaperChanged = true;
    lastCheaper = lastCheaper ?? cheaper;
    if (w.S >= 10000) bigShots = true;
    clear(table);
    [['Tareas (circuitos ejecutados)', tasks.toLocaleString('es')], ['Shots en total', (tasks * w.S).toLocaleString('es')],
      ['Modelo por tarea y por shot', money(a)], ['Modelo por segundo de QPU', money(b)]].forEach(([k, v]) => append(table, [h('dt', {}, k), h('dd', { class: 'mono' }, v)]));
    note.textContent = `Con estos supuestos, sale más barato el modelo por ${cheaper}. Los precios reales cambian y dependen del equipo: estos números solo sirven para razonar sobre cómo crece el coste. En el modelo por shot, el coste crece con los shots; en el de tiempo, con la duración de cada tarea.`;
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
