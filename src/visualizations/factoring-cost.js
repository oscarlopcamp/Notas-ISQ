// Multiplicar es fácil, factorizar no (lección 7.8). Multiplica dos primos al instante,
// factoriza el producto por división de prueba y mira cómo crece el coste con los bits.

import { h, clear } from '../utils/dom.js';
import { trialDivision } from '../utils/algorithms.js';

const PAIRS = [[101, 103], [1009, 1013], [10007, 10009], [100003, 100019], [1000003, 1000033]];
const MAXN = 1e13;
const AGE_UNIVERSE_S = 4.35e17;               // unos 13 800 millones de años
const RATE = 1e9;                              // divisiones por segundo (supuesto)

function duration(s) {
  if (s < 1) return 'menos de un segundo';
  if (s < 3600) return `${Math.round(s).toLocaleString('es')} s`;
  if (s < 86400 * 365) return `${(s / 86400).toLocaleString('es', { maximumFractionDigits: 1 })} días`;
  const y = s / (86400 * 365);
  if (s < AGE_UNIVERSE_S) return `${y.toLocaleString('es', { maximumFractionDigits: y < 100 ? 1 : 0, notation: y > 1e9 ? 'scientific' : 'standard' })} años`;
  return `${(s / AGE_UNIVERSE_S).toLocaleString('es', { notation: 'scientific', maximumFractionDigits: 1 })} veces la edad del universo`;
}

export function mount(root) {
  let pair = 2, input = '', result = null, bitsN = 64;
  let bigDone = false, primeDone = false, universe = false;
  const solved = new Set();
  const GOALS = [
    { text: 'Factoriza el producto de 13 cifras', check: () => bigDone },
    { text: 'Escribe un número primo y mira cuántas divisiones hacen falta para saber que lo es', check: () => primeDone },
    { text: 'Encuentra el tamaño en bits a partir del cual la división de prueba tardaría más que la edad del universo', check: () => universe },
  ];

  const pairBtns = PAIRS.map(([p, q], i) => h('button', { type: 'button', class: 'chip mono', dataset: { i: String(i) }, onclick: () => { pair = i; input = String(p * q); field.value = input; result = null; render(); } }, `${p} × ${q}`));
  const field = h('input', { type: 'text', inputmode: 'numeric', class: 'mono', 'aria-label': 'Número que factorizar', value: '', oninput: (e) => { input = e.target.value.trim(); result = null; render(); } });
  const product = h('p', { class: 'widget-stats' });
  const out = h('p', { class: 'widget-stats', 'aria-live': 'polite' });
  const slider = h('input', { type: 'range', min: '16', max: '2048', step: '2', value: String(bitsN), 'aria-label': 'Bits del número', oninput: (e) => { bitsN = Number(e.target.value); render(); } });
  const bitsOut = h('output', {});
  const growth = h('dl', { class: 'nc-table' });
  const chal = h('ul', { class: 'ab-challenges' });

  function factor() {
    const N = Number(input);
    if (!Number.isInteger(N) || N < 4 || N > MAXN) { result = { error: `Escribe un entero entre 4 y ${MAXN.toLocaleString('es')}.` }; render(); return; }
    const t0 = performance.now();
    const r = trialDivision(N);
    result = { N, ...r, ms: performance.now() - t0 };
    if (N === PAIRS[4][0] * PAIRS[4][1]) bigDone = true;
    if (r.factor === null) primeDone = true;
    render();
  }

  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Multiplica dos primos'), pairBtns),
    product,
    h('div', { class: 'btn-row' }, h('label', { class: 'widget-label' }, 'N = ', field),
      h('button', { type: 'button', class: 'btn primary', onclick: factor }, 'Factorizar por división de prueba')),
    out,
    h('p', { class: 'widget-label' }, `Y con números más grandes (a ${RATE.toLocaleString('es')} divisiones por segundo)…`),
    h('label', { class: 'al-range' }, h('span', {}, 'Bits del número'), slider, bitsOut),
    growth,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    pairBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.i) === pair && input === String(PAIRS[pair][0] * PAIRS[pair][1]))));
    const [p, q] = PAIRS[pair];
    product.textContent = `${p} × ${q} = ${(p * q).toLocaleString('es')}: una multiplicación, al instante.`;
    out.textContent = !result ? 'Elige un producto (o escribe un número) y factorízalo.'
      : result.error ? result.error
      : result.factor === null ? `${result.N.toLocaleString('es')} es primo: ${result.divisions.toLocaleString('es')} divisiones (hasta su raíz cuadrada) para saberlo, en ${result.ms.toFixed(0)} ms.`
      : `${result.N.toLocaleString('es')} = ${result.factor.toLocaleString('es')} × ${result.other.toLocaleString('es')}: ${result.divisions.toLocaleString('es')} divisiones, en ${result.ms.toFixed(0)} ms.`;
    // La división de prueba hace hasta √N ≈ 2^(n/2) divisiones con un número de n bits.
    const divisions = 2 ** (bitsN / 2), seconds = divisions / RATE;
    if (seconds > AGE_UNIVERSE_S) universe = true;
    bitsOut.textContent = String(bitsN);
    clear(growth);
    [
      ['Cifras decimales', `unas ${Math.round(bitsN * Math.log10(2))}`],
      ['Divisiones (peor caso)', `2^${bitsN / 2} ≈ ${divisions.toLocaleString('es', { notation: 'scientific', maximumFractionDigits: 2 })}`],
      ['Tiempo', duration(seconds)],
    ].forEach(([a, b]) => growth.append(h('dt', {}, a), h('dd', { class: 'mono' }, b)));
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
