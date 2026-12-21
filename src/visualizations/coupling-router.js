// Enrutador: el programa pide una CNOT entre dos qubits que en el chip no están
// conectados. Acércalos intercambiándolos con SWAP por los enlaces del mapa de
// acoplamiento, como hace el compilador. Lógica en src/utils/routing.js.

import { h, svg, clear } from '../utils/dom.js';
import { COUPLINGS, connected, minSwaps, cnotsWithSwaps } from '../utils/routing.js';

const LETTERS = 'ABCDEF';
const ERR = 0.01; // error por CNOT del modelo (lección 2.6)
const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;

export function mount(root, { random = Math.random } = {}) {
  let mapId = 'line5', map = COUPLINGS[mapId], place, want, swaps, done, best;
  const solved = new Set();
  const mapBtns = Object.entries(COUPLINGS).map(([id, m]) => h('button', { type: 'button', class: 'chip', onclick: () => { mapId = id; map = m; newTask(); } }, m.name));
  const pic = svg('svg', { class: 'cr-svg', role: 'img' });
  const task = h('p', { class: 'gs-state', 'aria-live': 'polite' });
  const status = h('p', { class: 'sc-why', 'aria-live': 'polite' });
  const applyBtn = h('button', { type: 'button', class: 'btn primary', onclick: () => { done = true; render(); } }, 'Aplicar la CNOT');
  const chal = h('ul', { class: 'ab-challenges' });

  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Chip'), mapBtns),
    task,
    h('p', { class: 'small' }, 'Los círculos son posiciones del chip; las letras, los qubits de tu programa. Pulsa un enlace para intercambiar (SWAP) los qubits de sus extremos. Cuando los dos qubits de la CNOT estén unidos por un enlace, aplícala.'),
    pic,
    h('div', { class: 'btn-row' }, applyBtn,
      h('button', { type: 'button', class: 'btn', onclick: () => { place = map.pos.map((_, i) => i); swaps = 0; done = false; render(); } }, 'Deshacer los SWAP'),
      h('button', { type: 'button', class: 'btn', onclick: newTask }, 'Otra petición')),
    status,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function newTask() {
    const n = map.pos.length;
    place = map.pos.map((_, i) => i); // place[posición] = qubit lógico
    let a, b, tries = 0;
    do { a = Math.floor(random() * n); b = Math.floor(random() * n); tries += 1; } while ((a === b || (connected(map, a, b) && tries < 50 && mapId !== 'all5')));
    want = [a, b]; swaps = 0; done = false;
    best = minSwaps(map, a, b);
    render();
  }

  function swapEdge(u, v) {
    if (done) return;
    [place[u], place[v]] = [place[v], place[u]];
    swaps += 1; render();
  }

  function render() {
    mapBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === map.name)));
    const xs = map.pos.map(([x]) => x), ys = map.pos.map(([, y]) => y);
    const S = 80, pad = 34;
    const W = (Math.max(...xs) - Math.min(...xs)) * S + 2 * pad, H = (Math.max(...ys) - Math.min(...ys)) * S + 2 * pad;
    const P = (i) => [pad + (map.pos[i][0] - Math.min(...xs)) * S, pad + (map.pos[i][1] - Math.min(...ys)) * S];
    pic.setAttribute('viewBox', `0 0 ${W} ${H}`);
    pic.style.maxWidth = `${W}px`;
    const posOf = (q) => place.indexOf(q);
    const [pa, pb] = want.map(posOf);
    const ready = connected(map, pa, pb);
    clear(pic);
    map.edges.forEach(([u, v]) => {
      const [x1, y1] = P(u), [x2, y2] = P(v);
      const hot = (u === pa && v === pb) || (u === pb && v === pa);
      pic.append(svg('line', { x1, y1, x2, y2, class: `cr-edge ${hot ? 'hot' : ''}` }),
        svg('line', { x1, y1, x2, y2, class: 'cr-hit', tabindex: '0', role: 'button', 'aria-label': `SWAP entre las posiciones ${u} y ${v} (qubits ${LETTERS[place[u]]} y ${LETTERS[place[v]]})`,
          onclick: () => swapEdge(u, v), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); swapEdge(u, v); } } }));
    });
    map.pos.forEach((_, i) => {
      const [x, y] = P(i), q = place[i], key = want.includes(q);
      pic.append(svg('circle', { cx: x, cy: y, r: 17, class: `cr-node ${key ? 'key' : ''}` }),
        svg('text', { x, y: y + 5, class: 'cr-letter', 'text-anchor': 'middle' }, LETTERS[q]),
        svg('text', { x: x + 15, y: y - 15, class: 'dl-tick' }, String(i)));
    });
    pic.setAttribute('aria-label', `Chip «${map.name}». Qubit ${LETTERS[want[0]]} en la posición ${pa} y qubit ${LETTERS[want[1]]} en la ${pb}; ${ready ? 'están conectados' : 'no están conectados'}.`);
    task.textContent = `Tu programa pide: CNOT entre ${LETTERS[want[0]]} y ${LETTERS[want[1]]}. SWAP usados: ${swaps}.`;
    applyBtn.disabled = !ready || done;
    if (done) {
      const cnots = cnotsWithSwaps(swaps), ok = swaps === best;
      if (ok) solved.add(mapId);
      status.textContent = `${ok ? '✓ Con el mínimo de SWAP.' : `Funciona, pero bastaban ${best} SWAP.`} Cada SWAP son 3 CNOT, así que la «CNOT» de tu programa se ejecuta como ${cnots} CNOT. Con un ${ERR * 100} % de error en cada una, el éxito baja de ${pct(1 - ERR)} a ${pct((1 - ERR) ** cnots)}.`;
    } else status.textContent = ready ? 'Ya están conectados: puedes aplicar la CNOT.' : 'Todavía no están conectados: acércalos con SWAP.';
    clear(chal);
    [['line5', 'Línea de 5'], ['grid6', 'Rejilla de 2 × 3'], ['ring6', 'Anillo de 6']].forEach(([id, name]) => chal.append(h('li', { class: solved.has(id) ? 'ok' : '' }, `${solved.has(id) ? '✓' : '○'} Resuelve una petición en el chip «${name}» con el mínimo de SWAP`)));
  }
  newTask();
}
