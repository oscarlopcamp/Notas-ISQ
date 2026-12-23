// Codificación superdensa (lección 6.4). Alice y Bob comparten un par de Bell. Alice aplica
// X y/o Z a su qubit y se lo envía a Bob, que deshace el par (CNOT y H) y lee dos bits.
// Si un tercero intercepta el qubit de Alice y lo mide, solo ve 0 o 1 al 50 %, y además lo altera.

import { h, clear, append } from '../utils/dom.js';
import { superdense, eavesdropperOne, superdenseWithSpy } from '../utils/protocols.js';
import { seededRandom } from '../utils/hardware.js';

const MESSAGES = ['00', '01', '10', '11'];
const BELL_TEXT = { 'Φ+': '(|00⟩ + |11⟩)/√2', 'Φ−': '(|00⟩ − |11⟩)/√2', 'Ψ+': '(|01⟩ + |10⟩)/√2', 'Ψ−': '(|01⟩ − |10⟩)/√2' };

export function mount(root) {
  const random = seededRandom(9);
  let target = '10', gates = { x: false, z: false }, spy = false, spyLog = null, sent = null;
  const delivered = new Set();
  const spyTried = new Set();
  const solved = new Set();
  const GOALS = [
    { text: 'Envía los cuatro mensajes: 00, 01, 10 y 11 (elige el objetivo y las compuertas)', check: () => delivered.size === 4 },
    { text: 'Activa la interceptación y comprueba con dos mensajes distintos que quien intercepta no aprende nada', check: () => spyTried.size >= 2 },
  ];

  const targetBtns = MESSAGES.map((k) => h('button', { type: 'button', class: 'chip mono', dataset: { val: k }, onclick: () => { target = k; sent = null; render(); } }, k));
  const gateBtns = ['x', 'z'].map((g) => h('button', { type: 'button', class: 'chip mono', dataset: { g }, onclick: () => { gates = { ...gates, [g]: !gates[g] }; sent = null; render(); } }, g.toUpperCase()));
  const spyBox = h('input', { type: 'checkbox', onchange: (e) => { spy = e.target.checked; spyLog = null; render(); } });
  const info = h('dl', { class: 'nc-table', 'aria-live': 'polite' });
  const verdict = h('p', { class: 'widget-stats' });
  const chal = h('ul', { class: 'ab-challenges' });

  function send() {
    const r = superdense(gates);
    const msg = Object.entries(r.read).find(([, p]) => p > 0.5)[0];
    sent = msg;
    if (!spy) { if (msg === target) delivered.add(msg); spyLog = null; render(); return; }
    // Con interceptación: 100 envíos del mismo mensaje. El tercero mide; Bob lee lo que queda.
    const p1 = eavesdropperOne(gates), bobDist = superdenseWithSpy(gates);
    let ones = 0, bobOk = 0;
    for (let i = 0; i < 100; i += 1) {
      if (random() < p1) ones += 1;
      let u = random(), got = '00';
      for (const [k, p] of Object.entries(bobDist)) { if (u < p) { got = k; break; } u -= p; }
      if (got === msg) bobOk += 1;
    }
    spyLog = { ones, bobOk };
    spyTried.add(msg);
    render();
  }

  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Mensaje que Alice quiere enviar'), targetBtns),
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Compuertas que Alice aplica a su qubit'), gateBtns),
    h('label', { class: 'sh-noise' }, spyBox, h('span', {}, 'Un tercero intercepta el qubit de Alice por el camino, lo mide y lo deja seguir (se repite 100 veces con el mismo mensaje)')),
    h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn primary', onclick: send }, 'Enviar el qubit a Bob')),
    info, verdict,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    targetBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.val === target)));
    gateBtns.forEach((b) => b.setAttribute('aria-pressed', String(gates[b.dataset.g])));
    const r = superdense(gates);
    clear(info);
    const used = [gates.x ? 'X' : null, gates.z ? 'Z' : null].filter(Boolean).join(' y ') || 'ninguna';
    const rows = [
      ['Compuertas de Alice', used],
      ['Estado compartido', `${r.name} = ${BELL_TEXT[r.name]}`],
      ['Qubits enviados', '1 (el de Alice)'],
    ];
    if (sent && !spyLog) rows.push(['Bob deshace el par y lee', `${sent} (con probabilidad 1)`]);
    if (sent && spyLog) {
      rows.push(['Quien lo interceptó midió', `0: ${100 - spyLog.ones} veces, 1: ${spyLog.ones} veces. Al azar: no aprende nada del mensaje`]);
      rows.push(['Bob, tras la interceptación', `leyó ${sent} en ${spyLog.bobOk} de 100 envíos: al medir, el tercero estropeó el bit de la derecha la mitad de las veces`]);
    }
    rows.forEach(([k, v]) => append(info, [h('dt', {}, k), h('dd', { class: 'mono' }, v)]));
    verdict.textContent = !sent ? `Elige compuertas para que Bob lea ${target} y pulsa «Enviar».`
      : spyLog ? 'Desactiva la interceptación para que el mensaje llegue intacto.'
      : sent === target ? `✓ Bob leyó ${sent}: dos bits con un solo qubit.` : `Bob leyó ${sent}, no ${target}. Prueba otras compuertas.`;
    clear(chal);
    GOALS.forEach((g, k) => { if (g.check()) solved.add(k); chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
