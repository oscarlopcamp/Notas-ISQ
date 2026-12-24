// Búsqueda no estructurada (lección 7.5). Abre cajas hasta encontrar la marcada: es lo
// que hace un algoritmo clásico. Debajo, cuántas consultas necesitaría Grover.

import { h, clear } from '../utils/dom.js';
import { classicalAverage, groverEstimate, successProbability } from '../utils/algorithms.js';
import { seededRandom } from '../utils/hardware.js';

const BOXES = 16;
const big = (v) => (v < 1e6 ? Math.round(v).toLocaleString('es') : v.toLocaleString('es', { notation: 'scientific', maximumFractionDigits: 2 }));
const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;

export function mount(root) {
  const random = seededRandom(13);
  let secret = 0, opened = new Set(), found = false, games = [], n = 10;
  let bigRatio = false, oneQuery = false;
  const solved = new Set();
  const GOALS = [
    { text: 'Juega 3 partidas y mira tu media de consultas', check: () => games.length >= 3 },
    { text: 'Encuentra un tamaño en que Grover necesite al menos 1000 veces menos consultas', check: () => bigRatio },
    { text: 'Encuentra el tamaño en que a Grover le basta una consulta para acertar seguro', check: () => oneQuery },
  ];

  const grid = h('div', { class: 'al-boxes' });
  const gameStats = h('p', { class: 'widget-stats', 'aria-live': 'polite' });
  const slider = h('input', { type: 'range', min: '2', max: '60', step: '1', value: String(n), 'aria-label': 'Número de bits n (N = 2^n elementos)', oninput: (e) => { n = Number(e.target.value); render(); } });
  const nOut = h('output', {});
  const table = h('dl', { class: 'nc-table' });
  const chal = h('ul', { class: 'ab-challenges' });

  function newGame() { secret = Math.floor(random() * BOXES); opened = new Set(); found = false; render(); }

  root.append(
    h('p', { class: 'small' }, `Hay ${BOXES} cajas y solo una tiene el premio. No hay ninguna pista: abrir una caja es hacer una consulta al oráculo («¿es esta?»).`),
    grid,
    h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn', onclick: newGame }, 'Nueva partida')),
    gameStats,
    h('p', { class: 'widget-label' }, 'Y si la lista fuera más grande…'),
    h('label', { class: 'al-range' }, h('span', {}, 'Bits n (N = 2ⁿ)'), slider, nOut),
    table,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    clear(grid);
    for (let i = 0; i < BOXES; i += 1) {
      const isOpen = opened.has(i), hit = isOpen && i === secret;
      grid.append(h('button', {
        type: 'button', class: `al-box${isOpen ? ' open' : ''}${hit ? ' found' : ''}`, disabled: (found || isOpen) || null, 'aria-label': `Caja ${i}${isOpen ? (hit ? ', premio' : ', vacía') : ''}`,
        onclick: () => { opened.add(i); if (i === secret) { found = true; games.push(opened.size); } render(); },
      }, hit ? '★' : isOpen ? '·' : String(i)));
    }
    const avg = games.length ? games.reduce((a, b) => a + b, 0) / games.length : null;
    const k = groverEstimate(BOXES);
    gameStats.textContent = `${found ? `¡Encontrado en ${opened.size} consultas! ` : `Consultas en esta partida: ${opened.size}. `}`
      + `${games.length ? `Partidas: ${games.length}, media ${avg.toLocaleString('es', { maximumFractionDigits: 1 })} consultas. ` : ''}`
      + `De media, un algoritmo clásico necesita ${classicalAverage(BOXES)}; Grover, ${k} consultas con un ${pct(successProbability(BOXES, 1, k))} de acierto.`;

    const N = 2 ** n, cl = classicalAverage(N), gr = Math.max(1, groverEstimate(N)), ratio = cl / gr;
    if (ratio >= 1000) bigRatio = true;
    if (n === 2) oneQuery = true;
    nOut.textContent = String(n);
    clear(table);
    [
      ['Elementos N', big(N)],
      ['Clásico (media)', `${big(cl)} consultas`],
      ['Grover', `${big(gr)} consultas (éxito ${pct(successProbability(N, 1, gr))})`],
      ['Grover consulta', `${big(ratio)} veces menos`],
    ].forEach(([a, b]) => table.append(h('dt', {}, a), h('dd', { class: 'mono' }, b)));
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  newGame();
}
