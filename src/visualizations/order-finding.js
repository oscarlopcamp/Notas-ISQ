// Del período a los factores (lección 7.9). La sucesión a^x mod N se repite con período r;
// si r es par y a^(r/2) ≢ −1 (mod N), el mcd de a^(r/2) ± 1 con N da los factores.

import { h, clear } from '../utils/dom.js';
import { gcd, order, orderSequence, shorReduction } from '../utils/algorithms.js';

const NS = [15, 21, 33, 35, 39, 51, 55, 77, 91];

export function mount(root) {
  let N = 15, a = 3;            // empieza con un a «con suerte» para que ningún reto aparezca resuelto
  const flags = { f15: false, odd: false, minus: false, f91: false };
  const solved = new Set();
  const GOALS = [
    { text: 'Factoriza 15 con un a que no comparta factores con 15', check: () => flags.f15 },
    { text: 'Encuentra un a cuyo período sea impar (prueba con N = 21)', check: () => flags.odd },
    { text: 'Encuentra un a con período par pero a^(r/2) ≡ −1', check: () => flags.minus },
    { text: 'Factoriza 91 con el período', check: () => flags.f91 },
  ];
  const nBtns = NS.map((v) => h('button', { type: 'button', class: 'chip mono', dataset: { n: String(v) }, onclick: () => { N = v; a = Math.min(a, N - 1); slider.max = String(N - 1); slider.value = String(a); render(); } }, String(v)));
  const slider = h('input', { type: 'range', min: '2', max: String(N - 1), step: '1', value: String(a), 'aria-label': 'Base a', oninput: (e) => { a = Number(e.target.value); render(); } });
  const aOut = h('output', {});
  const seq = h('div', { class: 'al-seq', role: 'list' });
  const steps = h('dl', { class: 'nc-table' });
  const verdict = h('p', { class: 'widget-stats', 'aria-live': 'polite' });
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Número N'), nBtns),
    h('label', { class: 'al-range' }, h('span', {}, 'Base a'), slider, aOut),
    h('p', { class: 'al-step-title' }, 'a^x mod N para x = 0, 1, 2…'), seq, steps, verdict,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    nBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === N)));
    aOut.textContent = String(a);
    const g = gcd(a, N), r = order(a, N);
    const len = r ? Math.min(Math.max(2 * r + 1, 9), 40) : 12;
    clear(seq);
    orderSequence(a, N, len).forEach((v, x) => seq.append(h('span', { class: v === 1 ? 'one' : '', role: 'listitem' }, String(v), h('small', {}, `x=${x}`))));
    const red = shorReduction(a, N);
    clear(steps);
    const rows = [['mcd(a, N)', `${g}${g === 1 ? ' (no comparten factores: hace falta el período)' : ''}`]];
    if (g === 1) {
      rows.push(['Período r', `${r} (a^${r} mod ${N} = 1)`]);
      rows.push(['¿r es par?', r % 2 ? 'No' : 'Sí']);
      if (r % 2 === 0) rows.push([`a^(r/2) mod ${N}`, `${red.half}${red.half === N - 1 ? ` = ${N} − 1, es decir, −1` : ''}`]);
    }
    rows.forEach(([k, v]) => steps.append(h('dt', {}, k), h('dd', { class: 'mono' }, v)));
    verdict.textContent = red.lucky ? `Suerte: ${red.reason}. ${N} = ${red.factors[0]} × ${red.factors[1]}. Prueba un a sin factores comunes con N.`
      : red.ok ? `✓ ${red.reason}: ${N} = ${Math.min(...red.factors)} × ${Math.max(...red.factors)}.`
      : `Este a no sirve: ${red.reason}. Se elige otro a al azar y se repite.`;
    if (!red.lucky && red.ok && N === 15) flags.f15 = true;
    if (!red.lucky && red.ok && N === 91) flags.f91 = true;
    if (!red.lucky && !red.ok && r % 2 === 1) flags.odd = true;
    if (!red.lucky && !red.ok && r % 2 === 0) flags.minus = true;
    clear(chal);
    GOALS.forEach((gl, i) => { if (gl.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${gl.text}`)); });
  }
  render();
}
