// Paisaje de coste de un circuito variacional de un qubit (lección 7.12): RY(θ) y, en el
// segundo caso, RZ(φ). El coste es el valor esperado de X + Z o de X + Y + Z.
// Con shots, el coste se estima y sale con error.

import { h, clear } from '../utils/dom.js';
import { COSTS, cost, minimumCost, estimateCost, circuitsPerCost } from '../utils/algorithms.js';
import { seededRandom } from '../utils/hardware.js';
import { lineChart, heatmap } from './algo-charts.js';

const D = Math.PI / 180;
const num = (v, d = 3) => (Math.abs(v) < 5e-4 ? 0 : v).toLocaleString('es', { maximumFractionDigits: d, minimumFractionDigits: d }).replace('-', '−');

export function mount(root) {
  const random = seededRandom(31);
  let which = 'X + Z', theta = 60, phi = 0, shots = 1000, estimates = [];
  const hundred = [], solved = new Set();
  let one = false, two = false;
  const GOALS = [
    { text: 'Con X + Z, baja el coste por debajo de −1,4', check: () => one },
    { text: 'Con X + Y + Z, acércate a menos de 0,02 del mínimo −√3 ≈ −1,732', check: () => two },
    { text: 'Estima el mismo punto tres veces con 100 shots: cada vez sale un valor distinto', check: () => hundred.length >= 3 },
  ];
  const costBtns = Object.keys(COSTS).map((k) => h('button', { type: 'button', class: 'chip mono', dataset: { k }, onclick: () => { which = k; estimates = []; hundred.length = 0; if (k !== 'X + Z' && theta > 180) { theta = 180; tSlider.value = '180'; } render(); } }, k === 'X + Z' ? 'X + Z (un parámetro)' : 'X + Y + Z (dos parámetros)'));
  const tSlider = h('input', { type: 'range', min: '0', max: '360', step: '1', value: String(theta), 'aria-label': 'Ángulo θ en grados', oninput: (e) => { theta = Number(e.target.value); estimates = []; hundred.length = 0; render(); } });
  const pSlider = h('input', { type: 'range', min: '0', max: '360', step: '1', value: String(phi), 'aria-label': 'Ángulo φ en grados', oninput: (e) => { phi = Number(e.target.value); estimates = []; hundred.length = 0; render(); } });
  const tOut = h('output', {}), pOut = h('output', {});
  const pRow = h('label', { class: 'al-range' }, h('span', {}, 'φ (RZ)'), pSlider, pOut);
  const shotBtns = [100, 1000, 10000].map((v) => h('button', { type: 'button', class: 'chip mono', dataset: { s: String(v) }, onclick: () => { shots = v; render(); } }, String(v)));
  const pic = h('div', {});
  const stats = h('p', { class: 'widget-stats', 'aria-live': 'polite' });
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Observable de coste'), costBtns),
    h('label', { class: 'al-range' }, h('span', {}, 'θ (RY)'), tSlider, tOut), pRow,
    pic,
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Shots por circuito'), shotBtns,
      h('button', { type: 'button', class: 'btn', onclick: () => {
        const v = estimateCost(theta * D, phi * D, COSTS[which], shots, random);
        estimates = [...estimates, v].slice(-5);
        if (shots === 100) hundred.push(v);
        render();
      } }, 'Estimar con shots')),
    stats,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    const w = COSTS[which], two_ = which !== 'X + Z';
    costBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === which)));
    shotBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.s) === shots)));
    pRow.hidden = !two_;
    tSlider.max = two_ ? '180' : '360';
    const ph = two_ ? phi : 0;
    tOut.textContent = `${theta}°`; pOut.textContent = `${phi}°`;
    const c = cost(theta * D, ph * D, w), min = minimumCost(w);
    if (!two_ && c < -1.4) one = true;
    if (two_ && c - min < 0.02) two = true;
    clear(pic);
    if (!two_) {
      const pts = Array.from({ length: 73 }, (_, i) => [i * 5, cost(i * 5 * D, 0, w)]);
      pic.append(lineChart([{ points: pts }], { x0: 0, x1: 360, y0: -2, y1: 2, xTicks: [0, 90, 180, 270, 360], yTicks: [-2, -1, 0, 1, 2], xFmt: (v) => `${v}°`, label: 'Coste según θ', markers: [{ x: theta, y: c }] }));
    } else {
      pic.append(heatmap((x, y) => cost(x * D, y * D, w), {
        x0: 0, x1: 180, y0: 0, y1: 360, vmin: min, vmax: -min, point: [theta, phi],
        label: 'Mapa del coste: oscuro es bajo', xName: 'θ de 0° a 180°', yName: 'φ de 0° a 360°',
        onPick: (x, y) => { theta = Math.round(x); phi = Math.round(y); tSlider.value = String(theta); pSlider.value = String(phi); estimates = []; hundred.length = 0; render(); },
      }), h('p', { class: 'small' }, 'Pulsa el mapa para elegir θ y φ. Más oscuro, coste más bajo.'));
    }
    stats.textContent = `Coste exacto: ${num(c)} · mínimo posible: ${num(min)}. Cada estimación ejecuta ${circuitsPerCost(w)} circuitos (uno por cada término) con ${shots.toLocaleString('es')} shots cada uno.`
      + (estimates.length ? ` Estimaciones: ${estimates.map((v) => num(v)).join('; ')}.` : '');
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
