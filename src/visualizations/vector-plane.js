// Estados de un qubit con amplitudes reales como flechas de longitud 1 en el plano
// (eje horizontal: amplitud de |0⟩; vertical: amplitud de |1⟩). Lecciones 5.2–5.4 y 5.10.
//  · 'producto': producto interno de dos estados.   · 'bases': un estado en otra base.
//  · 'proyector': proyección sobre un estado.       · 'born': medir en una base cualquiera.
// Ojo: en este plano |+⟩ está a 45° y |−⟩ a −45°; en la esfera de Bloch, en lados opuestos.

import { h, svg, clear, append } from '../utils/dom.js';
import { seededRandom } from '../utils/hardware.js';

const S = 260, M = S / 2, U = 100;
const rad = (d) => (d * Math.PI) / 180;
const vec = (d) => [Math.cos(rad(d)), Math.sin(rad(d))];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
const n3 = (x) => { const v = Number(x.toFixed(3)); return String(Object.is(v, -0) ? 0 : v).replace('.', ',').replace('-', '−'); };
const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;

function draw(label, arrows, lines = []) {
  const pic = svg('svg', { viewBox: `0 0 ${S} ${S}`, class: 'cp-svg', role: 'img', 'aria-label': label });
  pic.append(svg('line', { x1: 10, x2: S - 10, y1: M, y2: M, class: 'cp-axis' }), svg('line', { x1: M, x2: M, y1: 10, y2: S - 10, class: 'cp-axis' }),
    svg('circle', { cx: M, cy: M, r: U, class: 'cp-unit' }),
    svg('text', { x: M + U + 4, y: M + 14, class: 'cp-tick' }, '|0⟩'), svg('text', { x: M + 4, y: M - U - 4, class: 'cp-tick' }, '|1⟩'));
  for (const [a, b, cls] of lines) pic.append(svg('line', { x1: M + a[0] * U, y1: M - a[1] * U, x2: M + b[0] * U, y2: M - b[1] * U, class: cls }));
  for (const { v, cls, text } of arrows) {
    const x = M + v[0] * U, y = M - v[1] * U;
    pic.append(svg('line', { x1: M, y1: M, x2: x, y2: y, class: `cp-arrow ${cls}` }), svg('circle', { cx: x, cy: y, r: 4.5, class: `cp-dot ${cls}` }));
    if (text) pic.append(svg('text', { x: x + (v[0] >= 0 ? 6 : -6), y: y + (v[1] >= 0 ? -6 : 14), class: 'cp-label', 'text-anchor': v[0] >= 0 ? 'start' : 'end' }, text));
  }
  return pic;
}

function slider(label, value, onInput) {
  const out = h('output', { class: 'mono' });
  const input = h('input', { type: 'range', min: '0', max: '359', step: '1', value: String(value), 'aria-label': `${label}, en grados`, oninput: (e) => onInput(Number(e.target.value)) });
  return { row: h('div', { class: 'widget-controls' }, h('label', { class: 'widget-label' }, label, input), out), set: (v) => { input.value = String(v); out.textContent = `${v}°`; } };
}

const GOALS = {
  producto: [
    { text: 'Haz que los dos estados sean ortogonales (producto interno 0)', check: (s) => Math.abs(s.ip) < 1e-9 },
    { text: 'Consigue un producto interno de exactamente 0,5', check: (s) => Math.abs(s.ip - 0.5) < 1e-9 },
    { text: 'Consigue un producto interno negativo con |⟨u|v⟩|² = 1', check: (s) => s.ip < -0.999999 },
  ],
  bases: [
    { text: 'Encuentra una base en la que el estado tenga una sola coordenada', check: (s) => Math.abs(s.c0 * s.c1) < 1e-9 },
    { text: 'Encuentra una base en la que las dos coordenadas sean iguales', check: (s) => Math.abs(Math.abs(s.c0) - Math.abs(s.c1)) < 1e-9 },
  ],
  proyector: [
    { text: 'Haz que la proyección sea nula', check: (s) => Math.abs(s.ip) < 1e-9 },
    { text: 'Haz que la proyección sea el propio estado u', check: (s) => Math.abs(Math.abs(s.ip) - 1) < 1e-9 },
  ],
  born: [
    { text: 'Elige una base en la que el resultado sea seguro', check: (s) => s.p0 > 1 - 1e-9 || s.p0 < 1e-9 },
    { text: 'Elige una base en la que salga mitad y mitad', check: (s) => Math.abs(s.p0 - 0.5) < 1e-9 },
    { text: 'Mide una vez y comprueba que el estado queda en un vector de la base', check: (s) => s.measuredOnce },
  ],
};

export function mount(root, { mode = 'producto' } = {}) {
  let a = 30, b = 75, counts = null, measuredOnce = false, last = null;
  const random = seededRandom(7);
  const solved = new Set();
  const labels = { producto: ['Estado u', 'Estado v'], bases: ['Estado ψ', 'Giro de la base'], proyector: ['Estado u', 'Estado v (sobre el que se proyecta)'], born: ['Estado ψ', 'Giro de la base de medición'] }[mode];
  if (mode === 'bases' || mode === 'born') b = 0;
  const s1 = slider(labels[0], a, (v) => { a = v; counts = null; last = null; render(); });
  const s2 = slider(labels[1], b, (v) => { b = v; counts = null; last = null; render(); });
  const pic = h('div', {});
  const info = h('dl', { class: 'nc-table', 'aria-live': 'polite' });
  const chal = h('ul', { class: 'ab-challenges' });
  const presets = (mode === 'bases' || mode === 'born')
    ? h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Base'),
      h('button', { type: 'button', class: 'chip', onclick: () => { b = 0; counts = null; render(); } }, '0 / 1'),
      h('button', { type: 'button', class: 'chip', onclick: () => { b = 45; counts = null; render(); } }, '+ / −'))
    : null;
  const measureRow = mode === 'born' ? h('div', { class: 'btn-row' },
    h('button', { type: 'button', class: 'btn primary', onclick: () => {
      const p0 = dot(vec(b), vec(a)) ** 2;
      counts = [0, 0];
      for (let i = 0; i < 100; i += 1) counts[random() < p0 ? 0 : 1] += 1;
      render();
    } }, 'Medir 100 estados iguales'),
    h('button', { type: 'button', class: 'btn', onclick: () => {
      const p0 = dot(vec(b), vec(a)) ** 2;
      last = random() < p0 ? 0 : 1;
      a = (b + (last === 0 ? 0 : 90)) % 360; measuredOnce = true; counts = null;
      render();
    } }, 'Medir una vez (el estado cambia)')) : null;
  append(root, [h('div', { class: 'cp-layout' }, pic, h('div', {}, s1.row, s2.row, presets, info)), measureRow,
    h('p', { class: 'small muted' }, 'En este plano, el eje horizontal es la amplitud de |0⟩ y el vertical, la de |1⟩: |+⟩ queda a 45° y |−⟩ a −45°. No es la esfera de Bloch, donde |+⟩ y |−⟩ están en lados opuestos.'),
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal]);

  function render() {
    s1.set(a); s2.set(b);
    const u = vec(a), v = vec(b), w = vec(b + 90);
    const ip = dot(u, v);
    const st = { ip, c0: dot(v, u), c1: dot(w, u), p0: dot(v, u) ** 2, measuredOnce };
    clear(pic); clear(info);
    const rows = [];
    if (mode === 'producto') {
      pic.append(draw('Dos estados', [{ v: u, cls: 'z', text: 'u' }, { v, cls: 'w', text: 'v' }]));
      rows.push(['u', `(${n3(u[0])}, ${n3(u[1])})`], ['v', `(${n3(v[0])}, ${n3(v[1])})`],
        ['⟨u|v⟩', `${n3(u[0])}·${n3(v[0])} + ${n3(u[1])}·${n3(v[1])} = ${n3(ip)}`], ['|⟨u|v⟩|²', `${pct(ip * ip)}${Math.abs(ip) < 1e-9 ? ' (ortogonales)' : ''}`]);
    } else if (mode === 'bases' || mode === 'born') {
      pic.append(draw('Estado y base', [{ v: u, cls: 'z', text: 'ψ' }, { v, cls: 'w', text: 'b0' }, { v: w, cls: 'w', text: 'b1' }], [[u, v.map((x) => x * st.c0), 'cp-proj'], [u, w.map((x) => x * st.c1), 'cp-proj']]));
      rows.push(['Coordenadas en la base', `ψ = ${n3(st.c0)}·b0 + ${n3(st.c1)}·b1`], ['Comprobación', `${n3(st.c0)}² + ${n3(st.c1)}² = ${n3(st.c0 ** 2 + st.c1 ** 2)}`]);
      if (mode === 'born') {
        rows.push(['P(b0) y P(b1)', `${pct(st.p0)} y ${pct(1 - st.p0)}`]);
        if (counts) rows.push(['100 mediciones', `b0: ${counts[0]}, b1: ${counts[1]}`]);
        if (last != null) rows.push(['Tras medir', `salió b${last}: el estado ahora es b${last}`]);
      }
    } else {
      const proj = v.map((x) => x * ip);
      pic.append(draw('Proyección', [{ v: u, cls: 'z', text: 'u' }, { v, cls: 'w', text: 'v' }, { v: proj, cls: 'p', text: 'P·u' }], [[u, proj, 'cp-proj']]));
      rows.push(['P = |v⟩⟨v|', `[[${n3(v[0] * v[0])}, ${n3(v[0] * v[1])}], [${n3(v[1] * v[0])}, ${n3(v[1] * v[1])}]]`], ['P·u = ⟨v|u⟩·v', `${n3(ip)}·v = (${n3(proj[0])}, ${n3(proj[1])})`], ['Longitud al cuadrado', `${pct(ip * ip)}: la probabilidad de obtener v`]);
    }
    rows.forEach(([k, val]) => info.append(h('dt', {}, k), h('dd', { class: 'mono' }, val)));
    clear(chal);
    GOALS[mode].forEach((g, k) => { if (g.check(st)) solved.add(k); chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
