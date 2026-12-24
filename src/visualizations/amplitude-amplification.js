// Amplificación de amplitudes (lección 7.2): oráculo (cambia el signo de los marcados) y
// difusión (inversión sobre la media), con las barras de amplitud y la imagen geométrica:
// cada iteración gira el estado un ángulo 2θ hacia los marcados.

import { h, clear, svg } from '../utils/dom.js';
import { uniform, oracle, diffusion, mean, markedProbability, groverTheta, bestIterations, bits } from '../utils/algorithms.js';
import { barChart } from './algo-charts.js';

const SIZES = [4, 8, 16, 32];
const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;

export function mount(root) {
  let N = 8, marked = [5], state = uniform(8), log = [], queries = 0;
  let peak = 0, dropped = false, diffusionAtStart = false;
  const solved = new Set();
  const GOALS = [
    { text: 'Con N = 8 y un elemento marcado, supera el 90 % de probabilidad', check: () => N === 8 && marked.length === 1 && markedProbability(state, marked) > 0.9 },
    { text: 'Sigue iterando hasta que la probabilidad vuelva a bajar', check: () => dropped },
    { text: 'Con N = 4 y un elemento marcado, llega al 100 % con una sola iteración', check: () => N === 4 && marked.length === 1 && log.length === 2 && markedProbability(state, marked) > 0.999 },
    { text: 'Aplica la difusión al principio, sin oráculo, y comprueba que no cambia nada', check: () => diffusionAtStart },
  ];

  const sizeBtns = SIZES.map((n) => h('button', { type: 'button', class: 'chip mono', dataset: { n: String(n) }, onclick: () => { N = n; marked = [Math.min(5, n - 1)]; reset(); } }, `N = ${n}`));
  const chart = h('div', {});
  const geo = h('div', {});
  const stats = h('p', { class: 'widget-stats', 'aria-live': 'polite' });
  const chal = h('ul', { class: 'ab-challenges' });

  function reset() { state = uniform(N); log = []; queries = 0; peak = markedProbability(state, marked); render(); }
  function apply(op) {
    const before = markedProbability(state, marked);
    if (op === 'D' && log.length === 0) diffusionAtStart = true;
    if (op === 'O') { state = oracle(state, marked); queries += 1; }
    else state = diffusion(state);
    log.push(op);
    const now = markedProbability(state, marked);
    if (peak > 0.5 && now < before - 1e-9 && op === 'D') dropped = true;
    peak = Math.max(peak, now);
    render();
  }

  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Tamaño de la lista'), sizeBtns),
    h('p', { class: 'small' }, 'Pulsa una barra para marcarla o desmarcarla (las marcadas, en azul). La línea verde es la media de las amplitudes.'),
    h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn', onclick: () => apply('O') }, 'Oráculo (cambia el signo)'),
      h('button', { type: 'button', class: 'btn', onclick: () => apply('D') }, 'Difusión (invierte sobre la media)'),
      h('button', { type: 'button', class: 'btn primary', onclick: () => { apply('O'); apply('D'); } }, 'Iteración completa'),
      h('button', { type: 'button', class: 'btn', onclick: reset }, 'Volver al inicio')),
    chart,
    geo,
    stats,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function drawGeometry() {
    // Plano de dos dimensiones: eje horizontal «no marcados», vertical «marcados».
    const good = marked.reduce((s, i) => s + state[i] ** 2, 0);
    const gs = Math.sign(marked.length ? state[marked[0]] : 1) || 1;
    const others = [...state.keys()].filter((i) => !marked.includes(i));
    const bad = others.reduce((s, i) => s + state[i] ** 2, 0);
    const bs = Math.sign(others.length ? state[others[0]] : 1) || 1;
    const x = bs * Math.sqrt(bad), y = gs * Math.sqrt(good);
    const c = 110, R = 90, th = groverTheta(N, marked.length || 1);
    return svg('svg', { viewBox: '0 0 220 220', class: 'al-svg', style: 'max-width:240px', role: 'img', 'aria-label': `Estado en el plano: ${pct(good)} en los marcados` },
      svg('circle', { cx: c, cy: c, r: R, class: 'cp-unit' }),
      svg('line', { x1: 10, x2: 210, y1: c, y2: c, class: 'al-axis' }), svg('line', { x1: c, x2: c, y1: 10, y2: 210, class: 'al-axis' }),
      svg('text', { x: 212, y: c - 4, class: 'al-tick', 'text-anchor': 'end' }, 'no marcados'),
      svg('text', { x: c + 4, y: 18, class: 'al-tick' }, 'marcados'),
      svg('line', { x1: c, y1: c, x2: c + R * Math.cos(th), y2: c - R * Math.sin(th), class: 'al-mean' }),
      svg('line', { x1: c, y1: c, x2: c + R * x, y2: c - R * y, class: 'cp-arrow z' }),
      svg('circle', { cx: c + R * x, cy: c - R * y, r: 4, class: 'cp-dot z' }));
  }

  function render() {
    sizeBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === N)));
    clear(chart);
    chart.append(barChart(state, {
      signed: true, labels: [...state.keys()].map((i) => (N <= 8 ? bits(i, Math.log2(N)) : String(i))), highlight: marked, meanLine: mean(state), max: 1, height: 190,
      label: 'Amplitudes de la lista',
      onBar: (i) => { marked = marked.includes(i) ? marked.filter((m) => m !== i) : [...marked, i].sort((a, b) => a - b); reset(); },
    }));
    clear(geo);
    geo.append(drawGeometry(), h('p', { class: 'small' }, 'Discontinua: el estado inicial. Cada iteración gira la flecha hacia «marcados».'));
    const p = markedProbability(state, marked);
    const iters = log.join('').split('OD').length - 1;
    stats.textContent = marked.length === 0 ? 'Marca al menos un elemento.'
      : `Operaciones: ${log.join(' ') || 'ninguna'} · consultas al oráculo: ${queries} · P(marcado) = ${pct(p)} · iteraciones completas: ${iters} · lo mejor para N = ${N} y ${marked.length} marcado${marked.length > 1 ? 's' : ''}: ${bestIterations(N, marked.length)} iteración(es).`;
    clear(chal);
    GOALS.forEach((g, k) => { if (g.check()) solved.add(k); chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`)); });
  }
  reset();
}
