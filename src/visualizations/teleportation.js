// Teleportación cuántica paso a paso (lección 6.3). q0: el estado de Alice; q1: su mitad
// del par de Bell; q2: la mitad de Bob. Se muestran las 8 amplitudes tras cada paso (orden
// de Qiskit, q2 q1 q0), los dos bits que Alice envía y las correcciones de Bob.
// El resultado de la medición se sortea con semilla fija o se elige a mano.

import { h, clear, append } from '../utils/dom.js';
import { fmt } from '../utils/linalg.js';
import { qubitFromBloch, teleportSteps, bobBeforeCorrection, correct, correctionFor, fidelity } from '../utils/protocols.js';
import { seededRandom } from '../utils/hardware.js';

const PRESETS = { '|0⟩': [0, 0], '|1⟩': [180, 0], '|+⟩': [90, 0], '|−⟩': [90, 180], '|i⟩': [90, 90], 'Uno cualquiera': [60, 135] };
const STEPS = [
  { title: 'Paso 0. Alice tiene un qubit en un estado que no conoce', text: 'q0 guarda el estado que se quiere enviar. q1 (de Alice) y q2 (de Bob) empiezan en |0⟩.' },
  { title: 'Paso 1. Se reparte un par de Bell', text: 'H en q1 y CNOT de q1 a q2. Bob se lleva q2, por ejemplo a otro laboratorio. Esto puede hacerse mucho antes.' },
  { title: 'Paso 2. Alice aplica una CNOT de q0 a q1', text: 'Alice mezcla su estado con su mitad del par. Ahora los tres qubits están entrelazados.' },
  { title: 'Paso 3. Alice aplica H a q0', text: 'Fíjate en las amplitudes: en cada uno de los cuatro valores de q1 q0, las dos amplitudes de q2 son a y b, a veces intercambiadas o con un signo cambiado.' },
  { title: 'Paso 4. Alice mide q0 y q1 y envía los dos bits', text: 'Cada resultado sale con probabilidad 1/4, sea cual sea el estado. Alice envía los dos bits por un canal clásico. Su qubit original ya no tiene el estado: la medición lo destruyó. Y si Bob mirase ahora su qubit, sin los bits, vería la mezcla total (lección 5.12), sea cual sea el estado.' },
  { title: 'Paso 5. Bob corrige', text: 'Según los bits, Bob aplica X, Z, las dos o ninguna. Elige las correcciones y comprueba la fidelidad.' },
];

export function mount(root) {
  const random = seededRandom(3);
  let theta = 60, phi = 135, step = 0, m = null, fix = { x: false, z: false };
  const outcomesDone = new Set();
  const solved = new Set();
  const GOALS = [
    { text: 'Teleporta un estado: llega al paso 5 y deja a Bob con fidelidad 1', check: (s) => s.ok },
    { text: 'Consigue y corrige los cuatro resultados de Alice (00, 01, 10 y 11)', check: () => outcomesDone.size === 4 },
    { text: 'Teleporta un estado con fase, como |i⟩, que no está en el plano de |0⟩ y |+⟩', check: (s) => s.ok && Math.sin((phi * Math.PI) / 180) ** 2 > 0.01 && theta % 180 !== 0 },
  ];
  const psi = () => qubitFromBloch(theta, phi);

  const presetBtns = Object.entries(PRESETS).map(([k, [t, f]]) => h('button', { type: 'button', class: 'chip mono', onclick: () => { theta = t; phi = f; restart(); } }, k));
  const slider = (label, max, get, set) => {
    const out = h('output', { class: 'mono' });
    const input = h('input', { type: 'range', min: '0', max: String(max), step: '5', 'aria-label': label, oninput: (e) => { set(Number(e.target.value)); restart(); } });
    return { row: h('div', { class: 'widget-controls' }, h('label', { class: 'widget-label' }, label, input), out), update: () => { input.value = String(get()); out.textContent = `${get()}°`; } };
  };
  const sT = slider('Altura θ en la esfera de Bloch', 180, () => theta, (v) => { theta = v; });
  const sF = slider('Fase φ', 355, () => phi, (v) => { phi = v; });
  const psiOut = h('p', { class: 'mono widget-stats' });

  const stepTitle = h('p', { class: 'te-quiz-title' });
  const stepText = h('p', { class: 'small' });
  const amps = h('div', { class: 'tb-wrap' });
  const measureRow = h('div', { class: 'widget-controls' });
  const fixRow = h('div', { class: 'widget-controls' });
  const bob = h('dl', { class: 'nc-table', 'aria-live': 'polite' });
  const nextBtn = h('button', { type: 'button', class: 'btn primary', onclick: () => next() }, 'Siguiente paso');
  const chal = h('ul', { class: 'ab-challenges' });

  function restart() { step = 0; m = null; fix = { x: false, z: false }; render(); }
  function measure(forced) {
    let r = forced;
    if (!r) { const k = Math.floor(random() * 4); r = { m0: k % 2, m1: k >> 1 }; }
    m = r; step = 5; fix = { x: false, z: false }; render();
  }
  function next() { if (step < 3) { step += 1; render(); } else if (step === 3) { step = 4; render(); } else restart(); }

  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Estado que Alice quiere enviar'), presetBtns),
    sT.row, sF.row, psiOut, stepTitle, stepText, amps, measureRow, fixRow, bob,
    h('div', { class: 'btn-row' }, nextBtn, h('button', { type: 'button', class: 'btn', onclick: restart }, 'Reiniciar')),
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  // Filas agrupadas por lo que medirá Alice (q1 q0); dentro de cada grupo, q2 = 0 y q2 = 1.
  function ampTable(s, grouped) {
    const rows = [];
    for (const x of [0, 4, 1, 5, 2, 6, 3, 7]) {
      const label = x.toString(2).padStart(3, '0');
      const z = [s.re[x], s.im[x]];
      if (Math.hypot(z[0], z[1]) < 1e-9) continue;
      rows.push(h('tr', {}, h('td', { class: 'mono' }, `|${label}⟩`), h('td', { class: 'mono' }, fmt(z, 3)),
        grouped ? h('td', { class: 'mono' }, x < 4 ? `q1 q0 = ${label.slice(1)}` : '') : null));
    }
    return h('table', { class: 'mv-table' }, h('thead', {}, h('tr', {}, h('th', {}, 'q2 q1 q0'), h('th', {}, 'Amplitud'), grouped ? h('th', {}, 'Grupo') : null)), h('tbody', {}, rows));
  }

  function render() {
    sT.update(); sF.update();
    const p = psi();
    psiOut.textContent = `|ψ⟩ = ${fmt(p[0])}·|0⟩ + (${fmt(p[1])})·|1⟩`;
    const s = STEPS[step];
    stepTitle.textContent = s.title; stepText.textContent = s.text;
    clear(amps); clear(measureRow); clear(fixRow); clear(bob);
    const states = teleportSteps(p);
    if (step <= 4) amps.append(ampTable(states[Math.min(step, 3)], step === 3));
    nextBtn.textContent = step < 3 ? 'Siguiente paso' : step === 3 ? 'Ir a la medición' : 'Empezar de nuevo';
    nextBtn.hidden = step === 4;
    let ok = false;
    if (step === 4) {
      append(measureRow, [h('span', { class: 'widget-label' }, 'Alice mide'),
        h('button', { type: 'button', class: 'btn primary', onclick: () => measure(null) }, 'Medir (resultado al azar)'),
        h('span', { class: 'small muted' }, 'o elige el resultado:'),
        ['00', '01', '10', '11'].map((k) => h('button', { type: 'button', class: 'chip mono', onclick: () => measure({ m1: Number(k[0]), m0: Number(k[1]) }) }, `q1 q0 = ${k}`))]);
    }
    if (step === 5) {
      const { state } = bobBeforeCorrection(p, m.m0, m.m1);
      const after = correct(state, fix);
      const f = fidelity(p, after);
      const need = correctionFor(m.m0, m.m1);
      ok = f > 1 - 1e-9;
      if (ok && fix.x === need.x && fix.z === need.z) outcomesDone.add(`${m.m1}${m.m0}`);
      append(fixRow, [h('span', { class: 'widget-label' }, 'Bob aplica a q2'),
        ['x', 'z'].map((g) => h('button', { type: 'button', class: 'chip mono', 'aria-pressed': String(fix[g]), onclick: () => { fix = { ...fix, [g]: !fix[g] }; render(); } }, g.toUpperCase()))]);
      [['Bits recibidos (q1 q0)', `${m.m1} ${m.m0}`],
        ['Qubit de Bob al recibirlos', `${fmt(state[0])}·|0⟩ + (${fmt(state[1])})·|1⟩`],
        ['Tras sus correcciones', `${fmt(after[0])}·|0⟩ + (${fmt(after[1])})·|1⟩`],
        ['Fidelidad con |ψ⟩', `${fmt([f, 0], 3)} ${ok ? '✓ Bob tiene el estado de Alice' : '(todavía no es el mismo estado)'}`],
        ['Qubit q0 de Alice', `|${m.m0}⟩: el original se perdió al medir`]].forEach(([k, v]) => bob.append(h('dt', {}, k), h('dd', { class: 'mono' }, v)));
    }
    clear(chal);
    GOALS.forEach((g, k) => { if (g.check({ ok })) solved.add(k); chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
