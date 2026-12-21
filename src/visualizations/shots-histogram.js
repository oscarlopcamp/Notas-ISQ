// Shots e histogramas: ejecuta un circuito muchas veces y compara las frecuencias
// con las probabilidades. Opcional: un «qubit misterioso» (lección 3.15) y un modelo
// de ruido simplificado para comparar simulador y hardware (lección 3.19).

import { h, clear, append } from '../utils/dom.js';
import { CTRL, TARG, simulate, probabilitiesOf } from '../utils/circuit.js';
import { basisLabel } from '../utils/qubit.js';
import { shotError } from '../utils/hardware.js';
import { sampleCounts, countsDict, noisyProbs, totalVariation } from '../utils/measurement.js';

const fromCircuit = (n, cols) => probabilitiesOf(simulate(n, cols).at(-1));
const PRESETS = {
  'Un qubit en |+⟩': [1, fromCircuit(1, [['H']])],
  '0,6|0⟩ + 0,8|1⟩': [1, [0.36, 0.64]],
  'Par de Bell': [2, fromCircuit(2, [['H', null], [CTRL, TARG]])],
  'GHZ de 3 qubits': [3, fromCircuit(3, [['H', null, null], [CTRL, TARG, null], [CTRL, null, TARG]])],
  'Tres qubits mezclados': [3, fromCircuit(3, [['H', 'H', 'H']])],
};
const SHOTS = [1, 10, 100, 1000, 10000];
const NOISE = { depol: 0.06, readout: 0.03 };
const pct = (p) => `${(p * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %`;

export function mount(root, { preset = 'Par de Bell', noise: allowNoise = false, mystery = false, random = Math.random } = {}) {
  let name = preset in PRESETS ? preset : 'Par de Bell', shots = 1000, counts = null, noisy = false;
  const presetBtns = Object.keys(PRESETS).map((k) => h('button', { type: 'button', class: 'chip', onclick: () => { name = k; counts = null; render(); } }, k));
  const shotBtns = SHOTS.map((k) => h('button', { type: 'button', class: 'chip mono', onclick: () => { shots = k; counts = null; render(); } }, k.toLocaleString('es')));
  const noiseBox = h('input', { type: 'checkbox', onchange: (e) => { noisy = e.target.checked; counts = null; render(); } });
  const hist = h('div', { class: 'sh-hist', role: 'img' });
  const dictOut = h('pre', { class: 'sh-dict mono' });
  const note = h('p', { class: 'small', 'aria-live': 'polite' });

  append(root, [
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Circuito'), presetBtns),
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Shots'), shotBtns),
    allowNoise ? h('label', { class: 'sh-noise' }, noiseBox, ` Ejecutar en «hardware» con ruido (modelo simplificado: ${NOISE.depol * 100} % de ejecuciones con un error de compuerta y ${NOISE.readout * 100} % de error de lectura por bit)`) : null,
    h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn primary', onclick: run }, 'Ejecutar')),
    hist, dictOut, note]);

  function distributions() {
    const [n, ideal] = PRESETS[name];
    return { n, ideal, actual: noisy ? noisyProbs(ideal, n, NOISE) : ideal };
  }
  function run() {
    const { actual } = distributions();
    counts = sampleCounts(actual, shots, random);
    render();
  }

  function render() {
    presetBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === name)));
    shotBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(SHOTS[i] === shots)));
    const { n, ideal, actual } = distributions();
    clear(hist);
    ideal.forEach((p, x) => {
      const f = counts ? counts[x] / shots : 0;
      hist.append(h('div', { class: 'sh-col' },
        h('div', { class: 'sh-bar-area' },
          h('i', { class: 'sh-bar', style: { height: `${f * 100}%` } }),
          h('span', { class: 'sh-mark', style: { bottom: `${p * 100}%` }, title: `Probabilidad ideal: ${pct(p)}` }),
          noisy ? h('span', { class: 'sh-mark noisy', style: { bottom: `${actual[x] * 100}%` }, title: `Con ruido: ${pct(actual[x])}` }) : null),
        h('span', { class: 'mono sh-label' }, basisLabel(x, n)),
        h('span', { class: 'mono sh-count' }, counts ? String(counts[x]) : '')));
    });
    hist.setAttribute('aria-label', counts
      ? `Histograma de ${shots} shots: ${ideal.map((_, x) => `${basisLabel(x, n)}: ${counts[x]}`).join(', ')}`
      : 'Histograma vacío: pulsa Ejecutar.');
    // Las cadenas se muestran ordenadas (en un objeto de JavaScript, '11' iría antes que '00').
    const dict = counts ? countsDict(counts, n) : null;
    dictOut.textContent = dict ? `counts = {${Object.keys(dict).sort().map((k) => `'${k}': ${dict[k]}`).join(', ')}}` : 'counts = (pulsa Ejecutar)';
    const pMax = Math.max(...actual.filter((p) => p < 1));
    const err = shotError(pMax > 0 ? pMax : 0.5, shots);
    note.textContent = counts
      ? `Barras: frecuencia obtenida. Marca negra: probabilidad ideal${noisy ? '; marca roja: probabilidad con ruido' : ''}. Con ${shots.toLocaleString('es')} shots, cada frecuencia suele desviarse unos ±${(err * 100).toLocaleString('es', { maximumFractionDigits: 1 })} puntos (lección 2.5).${noisy ? ` Distancia entre la distribución ideal y la ruidosa: ${(totalVariation(ideal, actual) * 100).toFixed(1)} %.` : ''}`
      : 'Elige un circuito y un número de shots, y pulsa Ejecutar. Repite varias veces: con pocos shots el histograma cambia mucho de una ejecución a otra.';
  }
  render();
  if (mystery) root.append(mysteryPanel(random));
}

/** Un qubit cuya probabilidad de 1 es 50 % o 60 %: ¿cuántos shots hacen falta para saberlo? */
function mysteryPanel(random) {
  let secret, ones, total, verdict;
  const reset = () => { secret = random() < 0.5 ? 0.5 : 0.6; ones = 0; total = 0; verdict = ''; };
  reset();
  const out = h('p', { class: 'mono', 'aria-live': 'polite' });
  const fb = h('p', { class: 'sc-why' });
  const shoot = (k) => { for (let i = 0; i < k; i += 1) if (random() < secret) ones += 1; total += k; verdict = ''; render(); };
  const guess = (p) => {
    const err = shotError(0.55, Math.max(total, 1));
    verdict = `${p === secret ? '✓ Correcto' : '✗ No'}: era ${secret * 100} %. Usaste ${total.toLocaleString('es')} shots; con ellos la frecuencia suele desviarse ±${(err * 100).toFixed(1)} puntos, frente a una diferencia de 10 puntos entre las dos opciones. ${err > 0.04 ? 'Con tan pocos shots, acertar es casi cuestión de suerte.' : 'Con esos shots la diferencia ya se distingue bien.'}`;
    render();
  };
  const panel = h('div', { class: 'sh-mystery' },
    h('p', { class: 'te-quiz-title' }, 'Reto: el qubit misterioso'),
    h('p', { class: 'small' }, 'Este qubit da 1 con una probabilidad del 50 % o del 60 %. Mide tantas veces como quieras y decide. Intenta acertar gastando pocos shots… pero no demasiado pocos.'),
    h('div', { class: 'btn-row' }, [10, 100, 1000].map((k) => h('button', { type: 'button', class: 'btn', onclick: () => shoot(k) }, `Medir ${k} veces`))),
    out,
    h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn', onclick: () => guess(0.5) }, 'Es 50 %'),
      h('button', { type: 'button', class: 'btn', onclick: () => guess(0.6) }, 'Es 60 %'),
      h('button', { type: 'button', class: 'btn', onclick: () => { reset(); render(); } }, 'Otro qubit misterioso')),
    fb);
  function render() {
    out.textContent = total ? `${total.toLocaleString('es')} shots: ${ones} unos (${pct(ones / total)})` : 'Aún no has medido.';
    fb.textContent = verdict;
  }
  render();
  return panel;
}
