// No señalización (lección 6.1): Alice y Bob comparten pares de Bell. Haga lo que haga
// Alice con su qubit, Bob, mirando solo sus resultados, ve siempre 0 y 1 al 50 %.
// Lo que cambia es la correlación entre los dos, y para verla hacen falta los
// resultados de Alice, que llegan por un canal clásico. Semilla fija.

import { h, clear } from '../utils/dom.js';
import { ALICE_ACTIONS, noSignaling, sampleJoint } from '../utils/protocols.js';
import { seededRandom } from '../utils/hardware.js';

const LABEL = { nada: 'Nada', X: 'X', Z: 'Z', H: 'H' };
const pct = (x) => `${Math.round(x * 100)} %`;

export function mount(root) {
  const random = seededRandom(11);
  let action = 'nada', share = false, last = null;
  const log = {};                      // acción → { n, ones, agree }
  const solved = new Set();
  const GOALS = [
    { text: 'Prueba las cuatro acciones de Alice (al menos 100 pares con cada una)', check: () => ALICE_ACTIONS.every((a) => log[a]?.n >= 100) },
    { text: 'Con el canal clásico activado, encuentra una acción con la que los resultados no coincidan nunca', check: () => share && last && last.n >= 100 && last.agree === 0 },
    { text: 'Con el canal clásico activado, encuentra una acción con la que coincidan solo la mitad de las veces', check: () => share && last && last.n >= 100 && Math.abs(last.agree / last.n - 0.5) < 0.1 },
  ];

  const actionBtns = ALICE_ACTIONS.map((a) => h('button', { type: 'button', class: 'chip mono', dataset: { val: a }, onclick: () => { action = a; last = null; render(); } }, LABEL[a]));
  const shareBox = h('input', { type: 'checkbox', onchange: (e) => { share = e.target.checked; render(); } });
  const bob = h('div', { class: 'hl-bars', 'aria-live': 'polite' });
  const compare = h('p', { class: 'widget-stats' });
  const table = h('div', { class: 'tb-wrap' });
  const chal = h('ul', { class: 'ab-challenges' });

  function run(n) {
    const { joint } = noSignaling(action);
    const r = { n, ones: 0, agree: 0 };
    for (let i = 0; i < n; i += 1) { const o = sampleJoint(joint, random); r.ones += o.bob; r.agree += o.alice === o.bob ? 1 : 0; }
    last = r;
    const acc = log[action] ?? { n: 0, ones: 0, agree: 0 };
    log[action] = { n: acc.n + n, ones: acc.ones + r.ones, agree: acc.agree + r.agree };
    render();
  }

  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Alice, antes de medir, aplica a su qubit'), actionBtns),
    h('div', { class: 'btn-row' }, [100, 1000].map((n) => h('button', { type: 'button', class: 'btn', onclick: () => run(n) }, `Repartir y medir ${n} pares`))),
    h('p', { class: 'te-quiz-title' }, 'Lo que ve Bob (solo sus resultados):'), bob,
    h('label', { class: 'sh-noise' }, shareBox, h('span', {}, 'Alice envía sus resultados a Bob por un canal clásico (un mensaje normal, como mucho a la velocidad de la luz) y Bob los compara con los suyos')),
    compare, table,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    actionBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.val === action)));
    clear(bob);
    const zeros = last ? last.n - last.ones : 0;
    [['0', zeros], ['1', last ? last.ones : 0]].forEach(([k, c]) => bob.append(h('div', { class: `hl-bar ${k === '1' ? 'one' : ''}` },
      h('span', {}, k), h('div', { class: 'hl-track' }, h('i', { style: { width: last ? `${(c / last.n) * 100}%` : '0%' } })), h('b', {}, last ? String(c) : '—'))));
    compare.textContent = !last ? 'Pulsa un botón para repartir pares de Bell y medirlos.'
      : share ? `Comparando con los resultados de Alice: coinciden en ${last.agree} de ${last.n} pares (${pct(last.agree / last.n)}).`
        : 'Sin los resultados de Alice, Bob no puede saber qué acción eligió: solo ve 0 y 1 al azar.';
    clear(table);
    const rows = ALICE_ACTIONS.filter((a) => log[a]).map((a) => h('tr', {}, h('td', { class: 'mono' }, LABEL[a]), h('td', { class: 'mono' }, String(log[a].n)),
      h('td', { class: 'mono' }, pct(log[a].ones / log[a].n)), h('td', { class: 'mono' }, share ? pct(log[a].agree / log[a].n) : '(necesita el canal clásico)')));
    if (rows.length) table.append(h('table', { class: 'mv-table' }, h('thead', {}, h('tr', {}, h('th', {}, 'Acción de Alice'), h('th', {}, 'Pares'), h('th', {}, 'Bob obtiene 1'), h('th', {}, 'Coinciden'))), h('tbody', {}, rows)));
    clear(chal);
    GOALS.forEach((g, k) => { if (g.check()) solved.add(k); chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
