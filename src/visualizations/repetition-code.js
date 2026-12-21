// Código de repetición de 3 qubits contra errores de intercambio (X): provoca errores,
// mira solo las comprobaciones de paridad y corrige. Después, la estadística: cuándo
// compensa repetir y cuándo empeora las cosas (umbral). Lógica en src/utils/noise.js.

import { h, svg, clear } from '../utils/dom.js';
import { syndrome, correctionFor, logicalError, simulateBlocks } from '../utils/noise.js';

const pct = (p, d = 2) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: d })} %`;
const DS = [1, 3, 5, 7];

export function mount(root, { random = Math.random } = {}) {
  // ---------- Parte 1: un bloque ----------
  let logical = 0, bits = [0, 0, 0], corrected = false, flips = 0;
  const solved = new Set();
  const qubitBtns = [0, 1, 2].map((q) => h('button', { type: 'button', class: 'rc-qubit mono', onclick: () => { if (!corrected) { bits[q] ^= 1; flips += 1; render(); } } }));
  const checks = h('div', { class: 'rc-checks', 'aria-live': 'polite' });
  const result = h('p', { class: 'sc-why' });
  const logicalBtns = [0, 1].map((v) => h('button', { type: 'button', class: 'chip mono', onclick: () => { logical = v; reset(); } }, `${v} → ${String(v).repeat(3)}`));
  const reset = () => { bits = [logical, logical, logical]; corrected = false; flips = 0; render(); };

  // ---------- Parte 2: estadística ----------
  let p = 0.05, d = 3, sim = null;
  const pIn = h('input', { type: 'range', min: '0', max: '60', step: '0.5', 'aria-label': 'Probabilidad de error de cada qubit, en %', oninput: (e) => { p = Number(e.target.value) / 100; sim = null; render(); } });
  const pOut = h('output', { class: 'mono' });
  const dBtns = DS.map((k) => h('button', { type: 'button', class: 'chip mono', onclick: () => { d = k; sim = null; render(); } }, `${k} qubit${k > 1 ? 's' : ''}`));
  const statOut = h('p', { class: 'mono', 'aria-live': 'polite' });
  const plot = svg('svg', { viewBox: '0 0 360 200', class: 'dl-svg', role: 'img' });
  const chal = h('ul', { class: 'ab-challenges' });

  root.append(
    h('p', { class: 'widget-label' }, '1. Un bloque protegido'),
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Valor que guardamos'), logicalBtns),
    h('p', { class: 'small' }, 'Pulsa un qubit para provocar un error (un intercambio de 0 y 1). El código no puede mirar los qubits: solo ve las dos comprobaciones de abajo.'),
    h('div', { class: 'rc-row' }, qubitBtns),
    checks,
    h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn primary', onclick: () => {
        const k = correctionFor(syndrome(bits));
        if (k >= 0) bits[k] ^= 1;
        corrected = true; render();
      } }, 'Corregir según las comprobaciones'),
      h('button', { type: 'button', class: 'btn', onclick: reset }, 'Empezar de nuevo')),
    result,
    h('p', { class: 'widget-label' }, '2. Muchos bloques: ¿compensa repetir?'),
    h('div', { class: 'widget-controls' }, h('label', { class: 'widget-label' }, 'Error de cada qubit', pIn), pOut),
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Copias'), dBtns),
    h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn', onclick: () => { sim = simulateBlocks(p, d, 10000, random); render(); } }, 'Simular 10 000 bloques')),
    statOut, plot,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    logicalBtns.forEach((b, v) => b.setAttribute('aria-pressed', String(v === logical)));
    qubitBtns.forEach((b, q) => {
      b.textContent = `q${q}: ${bits[q]}`;
      b.classList.toggle('flipped', bits[q] !== logical);
      b.setAttribute('aria-label', `Qubit ${q}, vale ${bits[q]}${bits[q] !== logical ? ' (con error)' : ''}. Pulsa para provocar un error.`);
      b.disabled = corrected;
    });
    const [s01, s12] = syndrome(bits);
    clear(checks);
    checks.append(
      h('span', { class: s01 ? 'bad' : 'ok' }, `¿q0 = q1? ${s01 ? '✗ no' : '✓ sí'}`),
      h('span', { class: s12 ? 'bad' : 'ok' }, `¿q1 = q2? ${s12 ? '✗ no' : '✓ sí'}`),
      h('span', { class: 'muted' }, correctionFor([s01, s12]) >= 0 ? `→ el código corregirá q${correctionFor([s01, s12])}` : '→ el código no corregirá nada'));
    const ok = bits.every((b) => b === logical);
    if (corrected && bits.every((b) => b !== logical)) solved.add(0);
    result.textContent = !corrected ? `Errores provocados: ${flips}.`
      : ok ? `✓ El bloque vuelve a ser ${String(logical).repeat(3)}: el valor guardado se ha salvado${flips ? ' sin mirar los datos' : ''}.`
        : `✗ Error lógico: el bloque es ${bits.join('')} y la mayoría dice ${1 - logical}. Con dos errores, las comprobaciones señalan al qubit equivocado.`;

    pIn.value = String(p * 100); pOut.textContent = pct(p, 1);
    dBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(DS[i] === d)));
    const pl = logicalError(p, d);
    statOut.textContent = `Error lógico con ${d} copia${d > 1 ? 's' : ''}: ${pct(pl, 3)} (sin proteger: ${pct(p, 1)}).${sim != null ? ` Simulación: fallaron ${sim} de 10 000 bloques (${pct(sim / 10000, 2)}).` : ''}`;
    drawPlot(plot, p);
    if (Math.abs(p - 0.05) < 1e-9 && d === 7) solved.add(1);
    if (d >= 3 && pl > p + 1e-9) solved.add(2);
    clear(chal);
    ['Provoca un error lógico: que la corrección deje el valor contrario', 'Con un error del 5 % por qubit, elige el menor número de copias que deje el error lógico por debajo del 0,1 %', 'Encuentra un error por qubit con el que repetir empeora las cosas']
      .forEach((text, k) => chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${text}`)));
  }
  render();
}

function drawPlot(pic, p) {
  const W = 360, H = 200, L = 40, B = 28, T = 8, R = 10;
  const X = (x) => L + (x / 0.6) * (W - L - R), Y = (y) => T + (1 - y) * (H - T - B);
  clear(pic);
  for (const y of [0, 0.5, 1]) pic.append(svg('line', { x1: L, x2: W - R, y1: Y(y), y2: Y(y), class: 'dl-grid' }), svg('text', { x: L - 6, y: Y(y) + 4, class: 'dl-tick', 'text-anchor': 'end' }, `${y * 100} %`));
  for (const x of [0, 0.2, 0.4, 0.6]) pic.append(svg('text', { x: X(x), y: H - 8, class: 'dl-tick', 'text-anchor': 'middle' }, `${x * 100} %`));
  DS.forEach((d) => {
    let path = '';
    for (let k = 0; k <= 60; k += 1) { const x = (k / 60) * 0.6; path += `${k ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(logicalError(x, d)).toFixed(1)} `; }
    pic.append(svg('path', { d: path, class: `dl-curve rc-d${d}` }));
  });
  pic.append(svg('line', { x1: X(p), x2: X(p), y1: T, y2: H - B, class: 'dl-now' }), svg('line', { x1: X(0.5), x2: X(0.5), y1: T, y2: H - B, class: 'rc-threshold' }),
    svg('text', { x: X(0.5) + 4, y: T + 12, class: 'dl-tick' }, 'umbral'));
  pic.setAttribute('aria-label', `Error lógico frente al error de cada qubit, para 1, 3, 5 y 7 copias. Por debajo del 50 %, más copias reducen el error; por encima, lo aumentan.`);
}
