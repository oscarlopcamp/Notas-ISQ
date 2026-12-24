// El bucle híbrido (lección 7.13). Un optimizador clásico ajusta θ y φ por descenso de
// gradiente; el gradiente se calcula con la regla del desplazamiento de parámetros,
// ejecutando el circuito con cada parámetro desplazado ±π/2. Coste: X + Y + Z.

import { h, clear } from '../utils/dom.js';
import { COSTS, cost, minimumCost, estimateCost, circuitsPerCost, parameterShift, gradientStep } from '../utils/algorithms.js';
import { seededRandom } from '../utils/hardware.js';
import { heatmap, lineChart } from './algo-charts.js';

const W = COSTS['X + Y + Z'], MIN = minimumCost(W), D = 180 / Math.PI, START = [0.3, 0.3];
const num = (v, d = 4) => v.toLocaleString('es', { maximumFractionDigits: d, minimumFractionDigits: d }).replace('-', '−');
/** Punto equivalente con θ en [0°, 180°] y φ en [0°, 360°): misma posición en la esfera de Bloch. */
function display([t, p]) {
  let th = ((t % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), ph = p;
  if (th > Math.PI) { th = 2 * Math.PI - th; ph += Math.PI; }
  ph = ((ph % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return [th * D, ph * D];
}

export function mount(root) {
  let random = seededRandom(4);
  let params = START.slice(), rate = 0.3, shots = 0, path = [START.slice()], costs = [cost(...START, W)], circuits = 0;
  let reached = false, rose = false, noisy = false;
  const solved = new Set();
  const GOALS = [
    { text: 'Llega a un coste menor que −1,72 (el mínimo es −√3 ≈ −1,732)', check: () => reached },
    { text: 'Sube la tasa de aprendizaje hasta que el coste aumente en algún paso', check: () => rose },
    { text: 'Con 100 shots por circuito, llega por debajo de −1,65 a pesar del ruido', check: () => noisy },
  ];

  const f = (p) => (shots ? estimateCost(p[0], p[1], W, shots, random) : cost(p[0], p[1], W));
  function step() {
    const g = parameterShift(f, params);
    circuits += 2 * params.length * circuitsPerCost(W);
    params = gradientStep(params, g, rate);
    path.push(params.slice());
    const c = cost(params[0], params[1], W);
    if (c > costs[costs.length - 1] + 1e-9) rose = true;
    costs.push(c);
    if (c < -1.72) reached = true;
    if (shots === 100 && c < -1.65) noisy = true;
  }
  function reset(start = START) { params = start.slice(); path = [start.slice()]; costs = [cost(start[0], start[1], W)]; circuits = 0; random = seededRandom(4); render(); }

  const slider = h('input', { type: 'range', min: '0.05', max: '1.5', step: '0.05', value: String(rate), 'aria-label': 'Tasa de aprendizaje', oninput: (e) => { rate = Number(e.target.value); render(); } });
  const rateOut = h('output', {});
  const shotBtns = [[0, 'exacto'], [1000, '1000'], [100, '100']].map(([v, t]) => h('button', { type: 'button', class: 'chip mono', dataset: { s: String(v) }, onclick: () => { shots = v; render(); } }, t));
  const map = h('div', {}), curve = h('div', {});
  const stats = h('p', { class: 'widget-stats', 'aria-live': 'polite' });
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('label', { class: 'al-range' }, h('span', {}, 'Tasa de aprendizaje η'), slider, rateOut),
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Shots por circuito'), shotBtns),
    h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn primary', onclick: () => { step(); render(); } }, 'Un paso'),
      h('button', { type: 'button', class: 'btn', onclick: () => { for (let i = 0; i < 10; i += 1) step(); render(); } }, '10 pasos'),
      h('button', { type: 'button', class: 'btn', onclick: () => reset() }, 'Reiniciar')),
    map, curve,
    stats,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    rateOut.textContent = num(rate, 2);
    shotBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.s) === shots)));
    clear(map);
    map.append(heatmap((x, y) => cost(x / D, y / D, W), {
      x0: 0, x1: 180, y0: 0, y1: 360, vmin: MIN, vmax: -MIN, path: path.map(display), point: display(params),
      label: 'Camino del optimizador sobre el mapa de coste', xName: 'θ de 0° a 180°', yName: 'φ de 0° a 360°',
      onPick: (x, y) => reset([x / D, y / D]),
    }), h('p', { class: 'small' }, 'Pulsa el mapa para empezar desde otro punto.'));
    clear(curve);
    const last = costs.length - 1;
    curve.append(lineChart([{ points: costs.map((c, i) => [i, c]) }, { points: [[0, MIN], [Math.max(10, last), MIN]], cls: 'muted' }], {
      x0: 0, x1: Math.max(10, last), y0: -2, y1: 2, yTicks: [-2, -1, 0, 1, 2], xTicks: [0, Math.max(10, last)], dots: costs.length < 40, label: 'Coste exacto en cada paso', height: 200,
    }), h('p', { class: 'small' }, 'Coste en cada paso; gris: el mínimo.'));
    const [td, pd] = display(params);
    stats.textContent = `Paso ${last}: θ = ${num(td, 1)}°, φ = ${num(pd, 1)}°, coste exacto ${num(costs[last])} (mínimo ${num(MIN)}). `
      + `Circuitos ejecutados: ${circuits} (${2 * params.length * circuitsPerCost(W)} por paso)${shots ? `, ${(circuits * shots).toLocaleString('es')} shots` : ''}.`;
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
