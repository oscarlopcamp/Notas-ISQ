// Matrices de densidad (lección 5.12): un corte de la esfera de Bloch (estados con
// amplitudes reales). Los estados puros están en el borde; las mezclas, dentro.
// Mezcla dos estados puros con un peso p y añade desfase; mira ρ y su pureza.

import { h, svg, clear } from '../utils/dom.js';
import { C, densityOf, mix, purity, blochVector, fmt } from '../utils/linalg.js';

const S = 260, M = S / 2, U = 110;
const n3 = (x) => String(Number(x.toFixed(3))).replace('.', ',').replace('-', '−');
/** Estado puro en el corte xz de la esfera: ángulo de Bloch θ (0° = |0⟩, 90° = |+⟩, 180° = |1⟩, 270° = |−⟩). */
const pure = (deg) => { const t = (deg * Math.PI) / 180; return [C(Math.cos(t / 2)), C(Math.sin(t / 2))]; };
const GOALS = [
  { text: 'Llega al centro del disco mezclando |0⟩ y |1⟩ (la mezcla total)', check: (s) => s.r < 1e-6 && s.a % 360 === 0 && s.b % 360 === 180 },
  { text: 'Llega al centro de otra forma: mezclando |+⟩ y |−⟩, o con desfase', check: (s) => s.r < 1e-6 && !(s.a % 360 === 0 && s.b % 360 === 180) },
  { text: 'Consigue una pureza de 0,75', check: (s) => Math.abs(s.pur - 0.75) < 0.005 },
];

export function mount(root) {
  let a = 0, b = 180, p = 0.8, deph = 0;
  const solved = new Set();
  const slider = (label, min, max, step, val, set, fmtv) => {
    const out = h('output', { class: 'mono' });
    const input = h('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(val), 'aria-label': label, oninput: (e) => { set(Number(e.target.value)); render(); } });
    return { row: h('div', { class: 'widget-controls' }, h('label', { class: 'widget-label' }, label, input), out), update: (v) => { input.value = String(v); out.textContent = fmtv(v); } };
  };
  const sa = slider('Estado A (ángulo en la esfera)', 0, 359, 1, a, (v) => { a = v; }, (v) => `${v}°`);
  const sb = slider('Estado B (ángulo en la esfera)', 0, 359, 1, b, (v) => { b = v; }, (v) => `${v}°`);
  const sp = slider('Peso de A', 0, 1, 0.05, p, (v) => { p = v; }, (v) => `${Math.round(v * 100)} %`);
  const sd = slider('Desfase (pérdida de fase, lección 3.16)', 0, 1, 0.05, deph, (v) => { deph = v; }, (v) => `${Math.round(v * 100)} %`);
  const pic = h('div', {});
  const info = h('dl', { class: 'nc-table', 'aria-live': 'polite' });
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(h('div', { class: 'cp-layout' }, pic, h('div', {}, sa.row, sb.row, sp.row, sd.row, info)),
    h('p', { class: 'small muted' }, 'Corte de la esfera de Bloch por el plano de |0⟩, |1⟩, |+⟩ y |−⟩. El desfase acorta la componente horizontal: la fase se desordena y el estado se acerca al eje vertical.'),
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    sa.update(a); sb.update(b); sp.update(p); sd.update(deph);
    let rho = mix([p, 1 - p], [densityOf(pure(a)), densityOf(pure(b))]);
    rho = rho.map((row, i) => row.map((x, j) => (i === j ? x : [x[0] * (1 - deph), x[1] * (1 - deph)]))); // el desfase reduce los elementos de fuera de la diagonal
    const bv = blochVector(rho), pur = purity(rho), r = Math.hypot(bv.x, bv.z);
    const P = (x, z) => [M + x * U, M - z * U];
    clear(pic);
    const s = svg('svg', { viewBox: `0 0 ${S} ${S}`, class: 'cp-svg', role: 'img', 'aria-label': `Vector de Bloch (${n3(bv.x)}, ${n3(bv.z)}); pureza ${n3(pur)}` });
    s.append(svg('circle', { cx: M, cy: M, r: U, class: 'dd-disk' }), svg('line', { x1: M - U, x2: M + U, y1: M, y2: M, class: 'cp-axis' }), svg('line', { x1: M, x2: M, y1: M - U, y2: M + U, class: 'cp-axis' }));
    [['|0⟩', 0, 1, 0, -6], ['|1⟩', 0, -1, 0, 16], ['|+⟩', 1, 0, 14, 4], ['|−⟩', -1, 0, -14, 4]].forEach(([t, x, z, dx, dy]) => { const [X, Y] = P(x, z); s.append(svg('text', { x: X + dx, y: Y + dy, class: 'cp-tick', 'text-anchor': 'middle' }, t)); });
    for (const [deg, cls] of [[a, 'z'], [b, 'w']]) { const t = (deg * Math.PI) / 180; const [X, Y] = P(Math.sin(t), Math.cos(t)); s.append(svg('circle', { cx: X, cy: Y, r: 5, class: `cp-dot ${cls}` })); }
    const [X, Y] = P(bv.x, bv.z);
    s.append(svg('line', { x1: M, y1: M, x2: X, y2: Y, class: 'cp-arrow p' }), svg('circle', { cx: X, cy: Y, r: 6, class: 'cp-dot p' }));
    pic.append(s);
    clear(info);
    [['ρ', `[[${fmt(rho[0][0])}, ${fmt(rho[0][1])}], [${fmt(rho[1][0])}, ${fmt(rho[1][1])}]]`], ['P(0) y P(1)', `${n3(rho[0][0][0])} y ${n3(rho[1][1][0])} (la diagonal)`], ['Pureza tr(ρ²)', `${n3(pur)} ${pur > 0.999 ? '(estado puro)' : pur < 0.501 ? '(mezcla total)' : '(estado mixto)'}`], ['Distancia al centro', n3(r)]]
      .forEach(([k, v]) => info.append(h('dt', {}, k), h('dd', { class: 'mono' }, v)));
    const st = { r, pur, a, b };
    clear(chal);
    GOALS.forEach((g, k) => { if (g.check(st)) solved.add(k); chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
