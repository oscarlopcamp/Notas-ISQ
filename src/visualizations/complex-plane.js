// Plano complejo (lecciones 5.1 y 5.11).
//  · mode 'numero': un número complejo por módulo y fase; multiplicar por i, por −1,
//    conjugar y multiplicar por otro número (los módulos se multiplican, las fases se suman).
//  · mode 'fases': las dos amplitudes de un qubit como flechas; fase global frente a relativa.

import { h, svg, clear, append } from '../utils/dom.js';
import { C, mul, conj, abs, arg, polar, fmt, add, scale } from '../utils/linalg.js';

const S = 240, M = S / 2, U = 80; // tamaño, centro y escala (1 unidad = 80 px)
const deg = (r) => ((Math.round((r * 180) / Math.PI) % 360) + 360) % 360;
const rad = (d) => (d * Math.PI) / 180;
const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;

function plane(label, arrows, { unit = true, scaleTo = 1 } = {}) {
  const k = U / scaleTo;
  const pic = svg('svg', { viewBox: `0 0 ${S} ${S}`, class: 'cp-svg', role: 'img', 'aria-label': label });
  pic.append(svg('line', { x1: 0, x2: S, y1: M, y2: M, class: 'cp-axis' }), svg('line', { x1: M, x2: M, y1: 0, y2: S, class: 'cp-axis' }),
    svg('text', { x: S - 4, y: M + 14, class: 'cp-tick', 'text-anchor': 'end' }, 'real'), svg('text', { x: M + 4, y: 12, class: 'cp-tick' }, 'imaginaria'));
  if (unit) pic.append(svg('circle', { cx: M, cy: M, r: k, class: 'cp-unit' }));
  for (const { z, cls, text } of arrows) {
    const x = M + z[0] * k, y = M - z[1] * k;
    pic.append(svg('line', { x1: M, y1: M, x2: x, y2: y, class: `cp-arrow ${cls}` }), svg('circle', { cx: x, cy: y, r: 5, class: `cp-dot ${cls}` }));
    if (text) pic.append(svg('text', { x: x + 7, y: y - 7, class: 'cp-label' }, text));
  }
  return pic;
}

function slider(label, min, max, step, value, onInput, unit = '') {
  const out = h('output', { class: 'mono' });
  const input = h('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(value), 'aria-label': label, oninput: (e) => onInput(Number(e.target.value)) });
  const set = (v) => { input.value = String(v); out.textContent = `${String(v).replace('.', ',')}${unit}`; };
  set(value);
  return { row: h('div', { class: 'widget-controls' }, h('label', { class: 'widget-label' }, label, input), out), set };
}

export function mount(root, { mode = 'numero' } = {}) {
  return mode === 'fases' ? mountPhases(root) : mountNumber(root);
}

function mountNumber(root) {
  let r = 1, phi = 0;
  const w = { r: 1, phi: 90 };
  const history = [];
  const solved = new Set();
  const goals = [
    { text: 'Partiendo de 1, llega a −1 usando solo «× i»', check: () => { const since = history.slice(history.lastIndexOf('reset') + 1); return since.length >= 2 && since.every((x) => x === 'i') && phi === 180 && Math.abs(r - 1) < 1e-9; } },
    { text: 'Consigue un número de módulo 1 cuya parte real sea 0,5', check: () => Math.abs(r - 1) < 1e-9 && Math.abs(polar(r, rad(phi))[0] - 0.5) < 0.01 },
    { text: 'Multiplica por w y comprueba que los módulos se multiplican y las fases se suman (con w ≠ i)', check: () => history.at(-1) === 'w' && !(w.r === 1 && w.phi === 90) },
  ];
  const sr = slider('Módulo r', 0, 2, 0.05, r, (v) => { r = v; history.push('mano'); render(); });
  const sp = slider('Fase φ', 0, 359, 1, phi, (v) => { phi = v; history.push('mano'); render(); }, '°');
  const wr = slider('Módulo de w', 0, 2, 0.05, w.r, (v) => { w.r = v; render(); });
  const wp = slider('Fase de w', 0, 359, 1, w.phi, (v) => { w.phi = v; render(); }, '°');
  const pic = h('div', {});
  const info = h('dl', { class: 'nc-table', 'aria-live': 'polite' });
  const op = (name, f) => h('button', { type: 'button', class: 'btn', onclick: () => { f(); history.push(name); render(); } }, name === 'i' ? '× i' : name === '-1' ? '× (−1)' : name === 'conj' ? 'Conjugar' : name === 'w' ? '× w' : 'Volver a 1');
  const setFrom = (z) => { r = Math.round(abs(z) * 1000) / 1000; phi = r < 1e-9 ? 0 : deg(arg(z)); };
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('div', { class: 'cp-layout' }, pic, h('div', {}, sr.row, sp.row, info)),
    h('div', { class: 'btn-row' },
      op('i', () => setFrom(mul(polar(r, rad(phi)), C(0, 1)))),
      op('-1', () => setFrom(scale(polar(r, rad(phi)), -1))),
      op('conj', () => setFrom(conj(polar(r, rad(phi))))),
      op('w', () => setFrom(mul(polar(r, rad(phi)), polar(w.r, rad(w.phi))))),
      op('reset', () => { r = 1; phi = 0; })),
    h('p', { class: 'widget-label' }, 'El número w (para «× w»)'), wr.row, wp.row,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    sr.set(r); sp.set(phi);
    const z = polar(r, rad(phi)), wz = polar(w.r, rad(w.phi));
    clear(pic);
    pic.append(plane(`z = ${fmt(z)}, w = ${fmt(wz)}`, [{ z: wz, cls: 'w', text: 'w' }, { z, cls: 'z', text: 'z' }], { scaleTo: Math.max(1, r, w.r) }));
    clear(info);
    [['Forma binómica', `z = ${fmt(z)}`], ['Parte real, imaginaria', `${fmt(C(z[0]))} y ${fmt(C(z[1]))}`], ['Forma polar', `${String(r).replace('.', ',')} · e^(i·${phi}°)`], ['Módulo al cuadrado', `|z|² = ${fmt(C(r * r))}`], ['El número w', `${fmt(wz)} (módulo ${String(w.r).replace('.', ',')}, fase ${w.phi}°)`]]
      .forEach(([k, v]) => info.append(h('dt', {}, k), h('dd', { class: 'mono' }, v)));
    clear(chal);
    goals.forEach((g, k) => { if (g.check()) solved.add(k); chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`)); });
  }
  history.push('reset');
  render();
}

function mountPhases(root) {
  let theta = 90, pa = 0, pb = 0;
  const solved = new Set();
  const goals = [
    { text: 'Cambia la fase de las dos amplitudes sin cambiar P(0) tras la H', check: (s) => s.global && pa !== 0 },
    { text: 'Consigue P(0) tras la H = 0 % con θ = 90°', check: (s) => theta === 90 && s.pH < 1e-6 },
    { text: 'Consigue una fase relativa de 90° con la fase de a distinta de 0°', check: (s) => s.rel === 90 && pa !== 0 },
  ];
  let lastGlobal = false;
  const st = slider('Altura θ (probabilidades)', 0, 180, 1, theta, (v) => { theta = v; lastGlobal = false; render(); }, '°');
  const sa = slider('Fase de a (amplitud del 0)', 0, 359, 1, pa, (v) => { pa = v; lastGlobal = false; render(); }, '°');
  const sb = slider('Fase de b (amplitud del 1)', 0, 359, 1, pb, (v) => { pb = v; lastGlobal = false; render(); }, '°');
  const pics = h('div', { class: 'cp-pair' });
  const info = h('dl', { class: 'nc-table', 'aria-live': 'polite' });
  const chal = h('ul', { class: 'ab-challenges' });
  append(root, [st.row, sa.row, sb.row,
    h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn', onclick: () => { pa = (pa + 45) % 360; pb = (pb + 45) % 360; lastGlobal = true; render(); } }, 'Girar las dos 45° (fase global)')),
    pics, info, h('p', { class: 'te-quiz-title' }, 'Retos:'), chal]);

  function render() {
    st.set(theta); sa.set(pa); sb.set(pb);
    const a = polar(Math.cos(rad(theta) / 2), rad(pa)), b = polar(Math.sin(rad(theta) / 2), rad(pb));
    const R = Math.SQRT1_2, h0 = scale(add(a, b), R);
    const pH = abs(h0) ** 2;
    const rel = ((pb - pa) % 360 + 360) % 360;
    clear(pics);
    pics.append(plane('Amplitud a', [{ z: a, cls: 'z', text: 'a' }]), plane('Amplitud b', [{ z: b, cls: 'w', text: 'b' }]));
    clear(info);
    [['Estado', `${fmt(a)} |0⟩ + (${fmt(b)}) |1⟩`], ['P(0) y P(1)', `${pct(abs(a) ** 2)} y ${pct(abs(b) ** 2)} (no dependen de las fases)`], ['Fase relativa', `${rel}°`], ['P(0) tras la H', `${pct(pH)} (solo depende de la fase relativa)`]]
      .forEach(([k, v]) => info.append(h('dt', {}, k), h('dd', { class: 'mono' }, v)));
    const s = { pH, rel, global: lastGlobal };
    clear(chal);
    goals.forEach((g, k) => { if (g.check(s)) solved.add(k); chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
