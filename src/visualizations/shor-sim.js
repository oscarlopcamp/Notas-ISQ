// Shor de principio a fin (lección 7.10). La parte cuántica (estimación de fase de
// U|y⟩ = |a·y mod N⟩) da un resultado k al azar; la parte clásica convierte k/2^t en una
// fracción s/r con fracciones continuas, comprueba r y calcula los factores.

import { h, clear, append } from '../utils/dom.js';
import { gcd, shorDistribution, orderFromMeasurement, shorReduction, sampleCounts, bits, modPow } from '../utils/algorithms.js';
import { seededRandom } from '../utils/hardware.js';
import { barChart } from './algo-charts.js';

const CASES = { 15: { a: [2, 4, 7, 8, 11, 13, 14], t: [4, 6, 8] }, 21: { a: [2, 4, 5, 8, 10, 11, 13], t: [6, 8, 9] } };

export function mount(root) {
  const random = seededRandom(5);
  let N = 15, a = 7, t = 8, shot = null, runs = 0;
  const factored = new Set();
  let sawFail = false;
  const solved = new Set();
  const GOALS = [
    { text: 'Factoriza 15', check: () => factored.has(15) },
    { text: 'Obtén un resultado que no da el período y obliga a repetir', check: () => sawFail },
    { text: 'Factoriza 21', check: () => factored.has(21) },
  ];
  const nBtns = [15, 21].map((v) => h('button', { type: 'button', class: 'chip mono', dataset: { n: String(v) }, onclick: () => { N = v; a = CASES[v].a[0]; t = CASES[v].t[CASES[v].t.length - 1]; shot = null; render(); } }, `N = ${v}`));
  const aRow = h('div', { class: 'widget-controls' });
  const tRow = h('div', { class: 'widget-controls' });
  const chart = h('div', {});
  const proc = h('dl', { class: 'nc-table' });
  const verdict = h('p', { class: 'widget-stats', 'aria-live': 'polite' });
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Número'), nBtns),
    aRow, tRow,
    h('p', { class: 'al-step-title' }, 'Parte cuántica: probabilidad de cada resultado k del registro de conteo'), chart,
    h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn primary', onclick: () => { shot = sampleCounts(shorDistribution(a, N, t), 1, random).indexOf(1); runs += 1; render(); } }, 'Ejecutar el circuito (1 shot)')),
    h('p', { class: 'al-step-title' }, 'Parte clásica'), proc, verdict,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    nBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === N)));
    clear(aRow); clear(tRow);
    append(aRow, [h('span', { class: 'widget-label' }, 'Base a'), CASES[N].a.map((v) => h('button', { type: 'button', class: 'chip mono', 'aria-pressed': String(v === a), onclick: () => { a = v; shot = null; render(); } }, String(v)))]);
    append(tRow, [h('span', { class: 'widget-label' }, 'Qubits de conteo t'), CASES[N].t.map((v) => h('button', { type: 'button', class: 'chip mono', 'aria-pressed': String(v === t), onclick: () => { t = v; shot = null; render(); } }, String(v)))]);
    const M = 2 ** t, dist = shorDistribution(a, N, t);
    clear(chart);
    chart.append(barChart(dist, { labels: [...Array(M).keys()].map((k) => String(k)), highlight: shot === null ? [] : [shot], height: 140, label: `Distribución del registro de conteo con N = ${N}, a = ${a}, t = ${t}` }));
    clear(proc);
    if (shot === null) { verdict.textContent = `Pulsa «Ejecutar». Ejecuciones hasta ahora: ${runs}.`; }
    else {
      const res = orderFromMeasurement(shot, t, a, N);
      const red = shorReduction(a, N);
      const rows = [
        ['Resultado medido', `k = ${shot} (${bits(shot, t)})`],
        ['k / 2^t', `${shot}/${M} = ${(shot / M).toLocaleString('es', { maximumFractionDigits: 5 })}`],
        ['Convergentes', res.convergents.map(([p, q]) => `${p}/${q}`).join(', ')],
        ['Candidato a r', res.r ? `${res.r} (a^${res.r} mod ${N} = 1 ✓)` : `${res.last}: a^${res.last} mod ${N} = ${modPow(a, res.last, N)}, no es 1`],
      ];
      rows.forEach(([k, v]) => proc.append(h('dt', {}, k), h('dd', { class: 'mono' }, v)));
      if (!res.r) { sawFail = true; verdict.textContent = `No se obtuvo el período (s y r comparten un factor, o salió s = 0). Se repite el circuito. Ejecuciones: ${runs}.`; }
      else if (!red.ok) verdict.textContent = `Se obtuvo r = ${res.r}, pero este a no sirve: ${red.reason}. Hay que elegir otro a.`;
      else {
        const half = modPow(a, res.r / 2, N);
        const f = [gcd(half - 1, N), gcd(half + 1, N)].sort((x, y) => x - y);
        factored.add(N);
        verdict.textContent = `✓ r = ${res.r}: mcd(${half} − 1, ${N}) y mcd(${half} + 1, ${N}) dan ${N} = ${f[0]} × ${f[1]}. Ejecuciones: ${runs}.`;
      }
    }
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
