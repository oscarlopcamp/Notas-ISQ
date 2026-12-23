// El juego CHSH (lección 6.2). Un árbitro envía un bit al azar a Alice (x) y otro a Bob (y);
// sin comunicarse, responden a y b. Ganan si a y b coinciden, salvo cuando x = y = 1,
// que deben ser distintos. Ninguna estrategia clásica gana más del 75 %; con un par de
// Bell y mediciones en bases giradas se llega al 85,4 %. Semilla fija.

import { h, clear } from '../utils/dom.js';
import { chshWinProbability, classicalStrategies, playChsh } from '../utils/protocols.js';
import { seededRandom } from '../utils/hardware.js';

const pct = (x, d = 1) => `${(x * 100).toLocaleString('es', { maximumFractionDigits: d })} %`;
const deg = (v) => `${String(v).replace('.', ',').replace('-', '−')}°`;
const BEST_CLASSICAL = classicalStrategies().best;

export function mount(root) {
  const random = seededRandom(5);
  let mode = 'clasica', played = null;
  const cl = { a: [0, 1], b: [0, 1] };     // empieza perdiendo (25 %) para que el reto 1 no esté resuelto
  const qu = { a: [0, 0], b: [0, 0] };
  const solved = new Set();
  const GOALS = [
    { text: 'Con una estrategia clásica, gana el 75 % de las rondas', check: (s, w) => s.kind === 'clasica' && Math.abs(w - 0.75) < 1e-9 },
    { text: 'Con la estrategia cuántica, supera el 75 %', check: (s, w) => s.kind === 'cuantica' && w > 0.75 + 1e-9 },
    { text: 'Llega al máximo cuántico: 85,4 %', check: (s, w) => s.kind === 'cuantica' && w > 0.853 },
  ];
  const strategy = () => (mode === 'clasica' ? { kind: 'clasica', a: cl.a, b: cl.b } : { kind: 'cuantica', a: qu.a, b: qu.b });

  const modeBtns = [['clasica', 'Estrategia clásica'], ['cuantica', 'Estrategia cuántica (par de Bell)']].map(([m, t]) =>
    h('button', { type: 'button', class: 'chip', dataset: { val: m }, onclick: () => { mode = m; played = null; render(); } }, t));

  const bitRow = (who, k, label) => h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, label),
    [0, 1].map((v) => h('button', { type: 'button', class: 'chip mono', dataset: { who, k: String(k), v: String(v) }, onclick: () => { cl[who][k] = v; played = null; render(); } }, `responde ${v}`)));
  const classicPanel = h('div', {}, bitRow('a', 0, 'Alice, si recibe 0'), bitRow('a', 1, 'Alice, si recibe 1'), bitRow('b', 0, 'Bob, si recibe 0'), bitRow('b', 1, 'Bob, si recibe 1'));

  const sliders = [];
  const angleRow = (who, k, label) => {
    const out = h('output', { class: 'mono' });
    const input = h('input', { type: 'range', min: '-90', max: '90', step: '2.5', value: '0', 'aria-label': label, oninput: (e) => { qu[who][k] = Number(e.target.value); played = null; render(); } });
    sliders.push(() => { input.value = String(qu[who][k]); out.textContent = deg(qu[who][k]); });
    return h('div', { class: 'widget-controls' }, h('label', { class: 'widget-label' }, label, input), out);
  };
  const quantumPanel = h('div', {},
    h('p', { class: 'small' }, 'Cada uno mide su mitad de un par de Bell en una base girada (lección 5.10); el ángulo depende de la pregunta que recibe. Responde el resultado de la medición.'),
    angleRow('a', 0, 'Alice, si recibe 0: base girada'), angleRow('a', 1, 'Alice, si recibe 1: base girada'),
    angleRow('b', 0, 'Bob, si recibe 0: base girada'), angleRow('b', 1, 'Bob, si recibe 1: base girada'),
    h('p', { class: 'small muted' }, 'Pista: los ángulos que importan son múltiplos de 22,5°.'));

  const table = h('div', { class: 'tb-wrap' });
  const total = h('p', { class: 'widget-stats', 'aria-live': 'polite' });
  const playOut = h('p', { class: 'widget-stats' });
  const chal = h('ul', { class: 'ab-challenges' });

  root.append(
    h('p', { class: 'small' }, 'Reglas: el árbitro envía un bit al azar a Alice (x) y otro a Bob (y). Sin comunicarse, cada uno responde un bit (a y b). Ganan si a = b, salvo cuando x = y = 1: entonces deben responder distinto.'),
    h('div', { class: 'widget-controls' }, modeBtns), classicPanel, quantumPanel, table, total,
    h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn primary', onclick: () => { played = playChsh(strategy(), 1000, random); render(); } }, 'Jugar 1000 rondas')),
    playOut,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.val === mode)));
    classicPanel.hidden = mode !== 'clasica';
    quantumPanel.hidden = mode !== 'cuantica';
    root.querySelectorAll('[data-who]').forEach((b) => b.setAttribute('aria-pressed', String(cl[b.dataset.who][Number(b.dataset.k)] === Number(b.dataset.v))));
    sliders.forEach((f) => f());
    const s = strategy();
    const { per, total: w } = chshWinProbability(s);
    clear(table);
    table.append(h('table', { class: 'mv-table' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Preguntas x, y'), h('th', {}, 'Deben'), h('th', {}, mode === 'clasica' ? 'Responden a, b' : 'Probabilidad de ganar'))),
      h('tbody', {}, per.map(({ x, y, p }) => h('tr', {}, h('td', { class: 'mono' }, `${x}, ${y}`), h('td', {}, x && y ? 'responder distinto' : 'responder igual'),
        h('td', { class: 'mono' }, mode === 'clasica' ? `${s.a[x]}, ${s.b[y]} ${p ? '✓' : '✗'}` : pct(p)))))));
    total.textContent = `Probabilidad de ganar (preguntas al azar): ${pct(w)}. La mejor estrategia clásica de las 16 posibles gana el ${pct(BEST_CLASSICAL, 0)}.`;
    playOut.textContent = played === null ? 'Pulsa «Jugar» para comprobarlo con rondas sorteadas.' : `Resultado: ${played} victorias de 1000 (${pct(played / 1000)}).`;
    clear(chal);
    GOALS.forEach((g, k) => { if (g.check(s, w)) solved.add(k); chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
