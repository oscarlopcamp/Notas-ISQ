// Autovectores en el plano (lección 5.7): gira un vector y mira hacia dónde lo lleva la
// matriz. Cuando el resultado queda sobre la misma recta, el vector es un autovector,
// y el factor por el que se estira (o se invierte) es su autovalor.

import { h, svg, clear } from '../utils/dom.js';
import { eigenSym2 } from '../utils/linalg.js';

const S = 260, M = S / 2, U = 80;
const R = Math.SQRT1_2;
export const OPERATORS = {
  Z: [1, 0, -1], X: [0, 1, 0], H: [R, R, -R], 'Z + X': [1, 1, -1], '[[2, 1], [1, 2]]': [2, 1, 2],
};
const n3 = (x) => String(Number(x.toFixed(3))).replace('.', ',').replace('-', '−');

export function mount(root) {
  let op = 'X', angle = 20, show = false;
  const found = new Set();
  const opBtns = Object.keys(OPERATORS).map((k) => h('button', { type: 'button', class: 'chip mono', onclick: () => { op = k; found.clear(); show = false; render(); } }, k));
  const out = h('output', { class: 'mono' });
  const input = h('input', { type: 'range', min: '0', max: '179', step: '0.5', value: String(angle), 'aria-label': 'Dirección del vector, en grados', oninput: (e) => { angle = Number(e.target.value); render(); } });
  const pic = h('div', {});
  const info = h('dl', { class: 'nc-table', 'aria-live': 'polite' });
  const status = h('p', { class: 'sc-why' });
  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Matriz'), opBtns),
    h('div', { class: 'cp-layout' }, pic, h('div', {},
      h('div', { class: 'widget-controls' }, h('label', { class: 'widget-label' }, 'Dirección de v', input), out),
      info, h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn', onclick: () => { show = !show; render(); } }, 'Mostrar u ocultar los autovectores')))),
    status);

  function render() {
    opBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === op)));
    out.textContent = `${String(angle).replace('.', ',')}°`;
    const [a, b, d] = OPERATORS[op];
    const v = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
    const Av = [a * v[0] + b * v[1], b * v[0] + d * v[1]];
    const cross = v[0] * Av[1] - v[1] * Av[0];
    const eig = Math.abs(cross) < 0.02;
    const lambda = v[0] * Av[0] + v[1] * Av[1];
    const eigs = eigenSym2(a, b, d);
    if (eig) eigs.forEach((e, k) => { if (Math.abs(e.vector[0] * v[1] - e.vector[1] * v[0]) < 0.02) found.add(k); });
    const scaleView = Math.max(1, Math.hypot(...Av));
    const k = U / scaleView;
    const P = (p) => [M + p[0] * k, M - p[1] * k];
    clear(pic);
    const s = svg('svg', { viewBox: `0 0 ${S} ${S}`, class: 'cp-svg', role: 'img', 'aria-label': `v a ${angle}°; ${eig ? 'es un autovector' : 'no es un autovector'}` });
    s.append(svg('line', { x1: 10, x2: S - 10, y1: M, y2: M, class: 'cp-axis' }), svg('line', { x1: M, x2: M, y1: 10, y2: S - 10, class: 'cp-axis' }), svg('circle', { cx: M, cy: M, r: k, class: 'cp-unit' }));
    if (show || eig) eigs.forEach((e) => { const [x1, y1] = P(e.vector.map((x) => -2 * x)), [x2, y2] = P(e.vector.map((x) => 2 * x)); s.append(svg('line', { x1, y1, x2, y2, class: 'ee-line' })); });
    const arrow = (p, cls, text) => { const [x, y] = P(p); s.append(svg('line', { x1: M, y1: M, x2: x, y2: y, class: `cp-arrow ${cls}` }), svg('circle', { cx: x, cy: y, r: 4.5, class: `cp-dot ${cls}` }), svg('text', { x: x + 6, y: y - 6, class: 'cp-label' }, text)); };
    arrow(Av, 'w', 'A·v'); arrow(v, 'z', 'v');
    pic.append(s);
    clear(info);
    [['v', `(${n3(v[0])}, ${n3(v[1])})`], ['A·v', `(${n3(Av[0])}, ${n3(Av[1])})`], ['¿Misma recta?', eig ? `Sí: A·v = ${n3(lambda)} · v` : 'No']].forEach(([k2, val]) => info.append(h('dt', {}, k2), h('dd', { class: 'mono' }, val)));
    status.textContent = `Reto: encuentra los dos autovectores de ${op} (${found.size} de 2).${found.size === 2 ? ` ✓ Autovalores: ${n3(eigs[0].value)} y ${n3(eigs[1].value)}.` : ''}`;
  }
  render();
}
