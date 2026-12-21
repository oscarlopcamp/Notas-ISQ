// Compuertas en la esfera de Bloch: cada compuerta de un qubit es un giro de la
// esfera. Se usa en las lecciones 3.11 (X, H, Z) y 3.12 (Y, S, T y sus inversas).
// Simulación exacta con amplitudes complejas (src/utils/gates.js).

import { h, svg, clear, append } from '../utils/dom.js';
import { blochPoint, ketText } from '../utils/qubit.js';
import { GATES } from '../utils/circuit.js';
import { NAMED, stateFromBloch, runGates, blochOf, probs1, sameState, stateName, GATE_AXES, gateLabel } from '../utils/gates.js';
import { project, circlePath } from './bloch-sphere.js';

const W = 300, C = 150;
const MAX = 10;
const deg = (r) => Math.round((r * 180) / Math.PI);
const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;

const CHALLENGES = {
  xhz: [
    { text: 'Desde |0⟩, prepara |−⟩ con dos compuertas', check: (c) => c.start === '|0⟩' && c.seq.length === 2 && c.name === '|−⟩' },
    { text: 'Desde |0⟩, llega a |1⟩ sin usar X', check: (c) => c.start === '|0⟩' && !c.seq.includes('X') && c.name === '|1⟩' },
    { text: 'Aplica al menos cuatro compuertas y termina en el estado del que partiste', check: (c) => c.seq.length >= 4 && c.back },
  ],
  yst: [
    { text: 'Desde |+⟩, llega a |−⟩ usando solo T', check: (c) => c.start === '|+⟩' && c.seq.length > 0 && c.seq.every((g) => g === 'T') && c.name === '|−⟩' },
    { text: 'Desde |+⟩, deja la fase en 270° con una sola compuerta', check: (c) => c.start === '|+⟩' && c.seq.length === 1 && c.mid && c.phase === 270 },
    { text: 'Desde |0⟩, prepara un estado «mitad y mitad» con fase 45°', check: (c) => c.start === '|0⟩' && c.mid && c.phase === 45 },
  ],
};

export function mount(root, { gates = ['X', 'H', 'Z'], challenges = 'xhz', start: start0 = '|0⟩' } = {}) {
  let start = start0, seq = [];
  const solved = new Set();
  const goals = CHALLENGES[challenges] || [];
  const pic = svg('svg', { viewBox: `0 0 ${W} ${W}`, class: 'bs-svg', role: 'img' });
  const startBtns = Object.keys(NAMED).map((k) => h('button', { type: 'button', class: 'chip mono', onclick: () => { start = k; seq = []; render(); } }, k));
  const gateBtns = gates.map((g) => h('button', { type: 'button', class: 'btn mono', title: GATES[g].name, onclick: () => { if (seq.length < MAX) { seq.push(g); render(); } } }, gateLabel(g)));
  const seqOut = h('p', { class: 'mono gs-seq', 'aria-live': 'polite' });
  const stateOut = h('p', { class: 'gs-state' });
  const bars = h('div', { class: 'ab-bars' });
  const explain = h('p', { class: 'small' });
  const chal = h('ul', { class: 'ab-challenges' });

  append(root, [
    h('div', { class: 'bs-layout' },
      pic,
      h('div', { class: 'bs-side' },
        h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Empezar en'), startBtns),
        h('div', { class: 'btn-row', role: 'group', 'aria-label': 'Compuertas' }, gateBtns),
        h('div', { class: 'btn-row' },
          h('button', { type: 'button', class: 'btn', onclick: () => { seq.pop(); render(); } }, 'Deshacer'),
          h('button', { type: 'button', class: 'btn', onclick: () => { seq = []; render(); } }, 'Vaciar')),
        seqOut, stateOut, bars, explain)),
    goals.length ? h('p', { class: 'te-quiz-title' }, 'Retos:') : null, goals.length ? chal : null]);

  function render() {
    startBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === start)));
    gateBtns.forEach((b) => { b.disabled = seq.length >= MAX; });
    const states = runGates(seq, stateFromBloch(...NAMED[start]));
    const s = states.at(-1), { theta, phi } = blochOf(s);
    const name = stateName(s);
    const phase = deg(phi) % 360;

    // Esfera: contorno, ecuador, eje vertical, puntos de referencia y el camino recorrido.
    clear(pic);
    pic.append(svg('circle', { cx: C, cy: C, r: 110, class: 'bs-outline' }), ...circlePath(Math.PI / 2, 'bs-equator'));
    const top = project({ x: 0, y: 0, z: 1 }), bottom = project({ x: 0, y: 0, z: -1 });
    pic.append(svg('line', { x1: top.sx, y1: top.sy, x2: bottom.sx, y2: bottom.sy, class: 'bs-axis' }));
    const label = (p, text, dx = 0, dy = 0) => svg('text', { x: p.sx + dx, y: p.sy + dy, class: 'bs-label', 'text-anchor': 'middle' }, text);
    const px = project({ x: 1, y: 0, z: 0 }), mx = project({ x: -1, y: 0, z: 0 });
    pic.append(label(top, '|0⟩', 0, -8), label(bottom, '|1⟩', 0, 20), label(px, '|+⟩', -14, 16), label(mx, '|−⟩', 14, -8));
    const last = seq.at(-1);
    if (last) {
      const [ax, ay, az] = GATE_AXES[last].axis;
      const a = project({ x: ax * 1.25, y: ay * 1.25, z: az * 1.25 }), b = project({ x: -ax * 1.25, y: -ay * 1.25, z: -az * 1.25 });
      pic.append(svg('line', { x1: a.sx, y1: a.sy, x2: b.sx, y2: b.sy, class: 'gs-axis' }), label(a, gateLabel(last), 0, -6));
    }
    const pts = states.map((st) => { const o = blochOf(st); return project(blochPoint(o.theta, o.phi)); });
    pts.slice(0, -1).forEach((p, k) => pic.append(svg('line', { x1: p.sx, y1: p.sy, x2: pts[k + 1].sx, y2: pts[k + 1].sy, class: 'gs-trail' })));
    pts.slice(0, -1).forEach((p) => pic.append(svg('circle', { cx: p.sx, cy: p.sy, r: 4, class: 'gs-past' })));
    const p = pts.at(-1);
    pic.append(svg('line', { x1: C, y1: C, x2: p.sx, y2: p.sy, class: 'bs-vector' }), svg('circle', { cx: p.sx, cy: p.sy, r: p.depth >= 0 ? 7 : 5, class: `bs-state ${p.depth >= 0 ? '' : 'back'}` }));

    const { p0, p1 } = probs1(s);
    pic.setAttribute('aria-label', `Estado tras ${seq.length} compuertas: ${name ?? `altura ${deg(theta)}°, fase ${phase}°`}. Probabilidad de 0: ${pct(p0)}.`);
    seqOut.textContent = [start, ...seq.map(gateLabel)].join(' → ');
    const real = phase === 0 || phase === 180 || p1 < 1e-9 || p0 < 1e-9;
    const amps = real ? ketText(Math.cos(theta / 2), (phase === 180 ? -1 : 1) * Math.sin(theta / 2)) : null;
    clear(stateOut);
    append(stateOut, [h('b', {}, 'Estado: '), name ?? (amps ? h('span', { class: 'mono' }, amps) : `altura ${deg(theta)}°, fase ${phase}°`),
      name && amps && name !== amps ? h('span', { class: 'mono muted' }, ` = ${amps}`) : null]);
    clear(bars);
    [['0', p0], ['1', p1]].forEach(([k, v]) => bars.append(h('div', { class: 'ql-bar' },
      h('span', {}, k), h('div', { class: 'ql-track' }, h('i', { style: { width: `${v * 100}%` } })), h('b', {}, pct(v)))));
    explain.textContent = last
      ? `${gateLabel(last)}: ${GATE_AXES[last].angle === 180 ? 'media vuelta' : `giro de ${Math.abs(GATE_AXES[last].angle)}°${GATE_AXES[last].angle < 0 ? ' hacia atrás' : ''}`} alrededor ${GATE_AXES[last].where}. ${GATES[last].name}.`
      : 'Pulsa una compuerta: el punto gira por la esfera. La línea discontinua de color es el eje del último giro.';

    const ctx = { start, seq, name, phase, mid: Math.abs(theta - Math.PI / 2) < 1e-6, back: sameState(s, states[0]) };
    clear(chal);
    goals.forEach((g, k) => {
      if (g.check(ctx)) solved.add(k);
      chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`));
    });
  }
  render();
}
