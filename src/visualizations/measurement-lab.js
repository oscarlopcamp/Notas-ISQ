// Laboratorio de medición: prepara un qubit, mídelo en la base 0/1 o en la base +/−
// y observa el estado que queda después. Medición ideal (src/utils/measurement.js).

import { h, clear } from '../utils/dom.js';
import { ketText } from '../utils/qubit.js';
import { probsZ, probsX, measureIn } from '../utils/measurement.js';

const R = Math.SQRT1_2;
const PREPS = { '|0⟩': [1, 0], '|1⟩': [0, 1], '|+⟩': [R, R], '|−⟩': [R, -R], '0,6|0⟩ + 0,8|1⟩': [0.6, 0.8] };
const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;
const CHALLENGES = [
  { text: 'Mide dos veces seguidas en la misma base. ¿Cambia el resultado?', check: (log) => log.length >= 2 && log.at(-1).basis === log.at(-2).basis },
  { text: 'Partiendo de |0⟩, obtén un 1 solo midiendo (sin preparar otro estado)', check: (log) => log.some((m) => m.prep === '|0⟩' && m.basis === 'Z' && m.outcome === '1') },
  { text: 'Con |+⟩, consigue cinco resultados «+» seguidos', check: (log) => { const t = log.slice(-5); return t.length === 5 && t.every((m) => m.prep === '|+⟩' && m.outcome === '+'); } },
];

export function mount(root, { random = Math.random } = {}) {
  let prep = '|+⟩', state = PREPS[prep];
  const log = [];
  const solved = new Set();
  const prepBtns = Object.keys(PREPS).map((k) => h('button', { type: 'button', class: 'chip mono', onclick: () => { prep = k; state = PREPS[k]; log.push({ sep: true, prep: k }); render(); } }, k));
  const stateOut = h('p', { class: 'gs-state', 'aria-live': 'polite' });
  const barsZ = h('div', { class: 'ab-bars' }), barsX = h('div', { class: 'ab-bars' });
  const logOut = h('ol', { class: 'ml-log', 'aria-label': 'Últimas mediciones' });
  const chal = h('ul', { class: 'ab-challenges' });
  const doMeasure = (basis) => {
    const r = measureIn(basis, state[0], state[1], random);
    log.push({ basis, outcome: r.outcome, prep, before: ketText(...state) });
    state = r.after;
    render();
  };

  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Preparar'), prepBtns),
    stateOut,
    h('div', { class: 'ml-grid' },
      h('div', {}, h('p', { class: 'widget-label' }, 'Si mides en la base 0/1'), barsZ,
        h('button', { type: 'button', class: 'btn primary', onclick: () => doMeasure('Z') }, 'Medir en la base 0/1')),
      h('div', {}, h('p', { class: 'widget-label' }, 'Si mides en la base +/− (mezclar, medir y deshacer la mezcla)'), barsX,
        h('button', { type: 'button', class: 'btn primary', onclick: () => doMeasure('X') }, 'Medir en la base +/−'))),
    h('p', { class: 'widget-label' }, 'Registro (lo más reciente, arriba)'), logOut,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    prepBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === prep)));
    clear(stateOut);
    stateOut.append(h('b', {}, 'Estado actual: '), h('span', { class: 'mono' }, ketText(...state)));
    const bar = (el, probs) => { clear(el); Object.entries(probs).forEach(([k, v]) => el.append(h('div', { class: 'ql-bar' }, h('span', {}, k), h('div', { class: 'ql-track' }, h('i', { style: { width: `${v * 100}%` } })), h('b', {}, pct(v))))); };
    bar(barsZ, probsZ(...state));
    bar(barsX, probsX(...state));
    clear(logOut);
    const shown = log.filter((m) => !m.sep).slice(-8).reverse();
    shown.forEach((m) => logOut.append(h('li', { class: 'mono' }, `${m.basis === 'Z' ? 'base 0/1' : 'base +/−'}: ${m.outcome}   (antes: ${m.before})`)));
    if (!shown.length) logOut.append(h('li', { class: 'muted' }, 'Aún no has medido.'));
    // Para los retos, solo cuentan las mediciones desde la última preparación.
    const since = log.slice(log.findLastIndex((m) => m.sep) + 1);
    clear(chal);
    CHALLENGES.forEach((c, k) => {
      if (c.check(since)) solved.add(k);
      chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${c.text}`));
    });
  }
  render();
}
