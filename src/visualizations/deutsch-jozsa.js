// Deutsch–Jozsa con 3 qubits (lección 7.1). Construye una función f de 3 bits y mira las
// amplitudes tras las H, tras el oráculo de fase (una consulta) y tras las H finales.
// En el modo «función oculta», decide si es constante o balanceada con una sola ejecución.

import { h, clear, append } from '../utils/dom.js';
import { djSteps, functionKind, bits, randomBalanced, classicalWorstCase, sampleCounts } from '../utils/algorithms.js';
import { seededRandom } from '../utils/hardware.js';
import { barChart } from './algo-charts.js';

const N = 8, LABELS = [...Array(N).keys()].map((i) => bits(i, 3));
const PRESETS = [
  ['Constante 0', () => Array(N).fill(0)],
  ['Constante 1', () => Array(N).fill(1)],
  ['Balanceada: x impar', () => LABELS.map((_, x) => x % 2)],
  ['Balanceada: x ≥ 4', () => LABELS.map((_, x) => (x >= 4 ? 1 : 0))],
];
const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;

export function mount(root) {
  const random = seededRandom(17);
  let mode = 'construir', f = PRESETS[2][1]();
  let hidden = null, asked = new Set(), shot = null, verdict = '', answered = false;
  const seen = new Set(), solved = new Set();
  let wins = 0;
  const GOALS = [
    { text: 'Construye una función constante y comprueba que siempre sale 000', check: () => seen.has('constante') },
    { text: 'Construye una función balanceada: 000 no sale nunca', check: () => seen.has('balanceada') },
    { text: 'Construye una función que no sea ni lo uno ni lo otro: 000 sale a veces', check: () => seen.has('otra') },
    { text: 'Acierta 3 funciones ocultas con una sola ejecución del circuito y sin consultas clásicas', check: () => wins >= 3 },
  ];

  const modeBtns = [['construir', 'Construir f'], ['oculta', 'Función oculta']].map(([k, t]) => h('button', { type: 'button', class: 'chip', dataset: { mode: k }, onclick: () => { mode = k; if (k === 'oculta' && !hidden) newHidden(); render(); } }, t));
  const body = h('div', {});
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Modo'), modeBtns),
    body,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function newHidden() {
    hidden = random() < 0.5 ? (random() < 0.5 ? Array(N).fill(0) : Array(N).fill(1)) : randomBalanced(N, random);
    asked = new Set(); shot = null; verdict = ''; answered = false;
  }

  function stepCharts(fn) {
    const [s1, s2, s3] = djSteps(fn);
    const probs = s3.map((a) => a * a);
    return h('div', { class: 'al-steps' },
      h('p', { class: 'al-step-title' }, '1 · Tras las H: las 8 entradas a la vez'),
      barChart(s1, { signed: true, labels: LABELS, max: 1, height: 120, label: 'Amplitudes tras las H' }),
      h('p', { class: 'al-step-title' }, '2 · Tras el oráculo de fase (una consulta): signo − donde f(x) = 1'),
      barChart(s2, { signed: true, labels: LABELS, max: 1, height: 120, label: 'Amplitudes tras el oráculo' }),
      h('p', { class: 'al-step-title' }, '3 · Tras las H finales: las amplitudes interfieren'),
      barChart(s3, { signed: true, labels: LABELS, max: 1, height: 120, highlight: [0], label: 'Amplitudes finales' }),
      h('p', { class: 'widget-stats' }, `Probabilidad de medir 000: ${pct(probs[0])}.`));
  }

  function renderBuild() {
    const kind = functionKind(f);
    seen.add(kind);
    const cells = LABELS.map((lab, x) => h('div', { class: 'al-cell-in' },
      h('button', { type: 'button', class: 'chip mono', 'aria-pressed': String(f[x] === 1), 'aria-label': `f(${lab}) = ${f[x]}`, onclick: () => { f = f.slice(); f[x] = 1 - f[x]; render(); } }, String(f[x])),
      h('small', {}, lab)));
    append(body, [
      h('p', { class: 'small' }, 'Pulsa una casilla para cambiar f(x) entre 0 y 1. Debajo de cada casilla, la entrada x.'),
      h('div', { class: 'al-truth' }, cells),
      h('div', { class: 'btn-row' }, PRESETS.map(([t, make]) => h('button', { type: 'button', class: 'btn', onclick: () => { f = make(); render(); } }, t))),
      h('p', { class: 'widget-stats' }, `Esta f es ${kind === 'otra' ? 'ni constante ni balanceada' : kind} (vale 1 en ${f.reduce((a, b) => a + b, 0)} de 8 entradas).`),
      stepCharts(f),
    ]);
  }

  function renderHidden() {
    const known = [...asked].sort((a, b) => a - b);
    const queryBtns = LABELS.map((lab, x) => h('button', { type: 'button', class: 'chip mono', disabled: asked.has(x) || answered || null, onclick: () => { asked.add(x); render(); } }, asked.has(x) ? `f(${lab}) = ${hidden[x]}` : `f(${lab})?`));
    const answer = (guess) => {
      if (answered) return;
      answered = true;
      const truth = functionKind(hidden);
      const ok = guess === truth;
      if (ok && shot !== null && asked.size === 0) wins += 1;
      verdict = ok ? `✓ Correcto: era ${truth}.${asked.size ? ` Usaste ${asked.size} consultas clásicas.` : ' Con una sola consulta.'}` : `✗ No: era ${truth}.`;
      render();
    };
    append(body, [
      h('p', { class: 'small' }, `La función oculta es constante o balanceada. Con consultas clásicas, en el peor caso necesitas ${classicalWorstCase(3)} de las 8 entradas para estar seguro. El circuito consulta el oráculo una sola vez.`),
      h('p', { class: 'widget-label' }, 'Consultas clásicas (una entrada cada vez)'),
      h('div', { class: 'btn-row' }, queryBtns),
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn primary', disabled: shot !== null || null, onclick: () => { const p = djSteps(hidden)[2].map((a) => a * a); shot = sampleCounts(p, 1, random).indexOf(1); render(); } }, 'Ejecutar el circuito (una consulta)'),
        h('button', { type: 'button', class: 'btn', disabled: answered || null, onclick: () => answer('constante') }, 'Es constante'),
        h('button', { type: 'button', class: 'btn', disabled: answered || null, onclick: () => answer('balanceada') }, 'Es balanceada'),
        h('button', { type: 'button', class: 'btn', onclick: () => { newHidden(); render(); } }, 'Nueva función oculta')),
      h('p', { class: 'widget-stats', 'aria-live': 'polite' },
        shot === null ? 'Aún no has ejecutado el circuito.' : `El circuito midió ${LABELS[shot]}.`,
        known.length ? ` Consultas clásicas: ${known.length}.` : '',
        verdict ? ` ${verdict}` : '',
        ` Aciertos con una sola ejecución: ${wins}.`),
    ]);
  }

  function render() {
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    clear(body);
    if (mode === 'construir') renderBuild(); else renderHidden();
    clear(chal);
    GOALS.forEach((g, k) => { if (g.check()) solved.add(k); chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
