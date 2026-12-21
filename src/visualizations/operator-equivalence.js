// ¿Hacen lo mismo dos secuencias de compuertas? Compara sus operadores como
// Operator(a) == Operator(b) (idénticos) y Operator(a).equiv(Operator(b)) (iguales
// salvo fase global). Simulación exacta con amplitudes complejas (src/utils/gates.js).

import { h, clear } from '../utils/dom.js';
import { compareSequences, gateLabel } from '../utils/gates.js';

const GATES = ['X', 'Y', 'Z', 'H', 'S', 'T', 'Sdg', 'Tdg'];
const MAX = 8;
const CHALLENGES = [
  { text: 'Con H y Z en A, consigue lo mismo que una X en B', check: (a, b, r) => b.join() === 'X' && a.every((g) => g === 'H' || g === 'Z') && r.equiv },
  { text: 'Encuentra dos secuencias equivalentes pero no idénticas', check: (a, b, r) => r.equiv && !r.equal },
  { text: 'Iguala una Z (en B) usando solo T en A', check: (a, b, r) => b.join() === 'Z' && a.length > 0 && a.every((g) => g === 'T') && r.equal },
];
const qiskitLine = (seq) => (seq.length ? seq.map((g) => `qc.${{ Sdg: 'sdg', Tdg: 'tdg' }[g] ?? g.toLowerCase()}(0)`).join('; ') : '# vacía');

export function mount(root) {
  const seqs = { A: ['H', 'Z', 'H'], B: ['X'] };
  const solved = new Set();
  const panels = {};
  const verdict = h('p', { class: 'gs-state', 'aria-live': 'polite' });
  const code = h('pre', { class: 'cb-code' }, h('code', { class: 'language-python' }));
  const chal = h('ul', { class: 'ab-challenges' });
  for (const k of ['A', 'B']) {
    const seqOut = h('p', { class: 'mono gs-seq' });
    panels[k] = { seqOut, box: h('div', { class: 'oe-panel' },
      h('p', { class: 'widget-label' }, `Secuencia ${k}`),
      h('div', { class: 'btn-row' }, GATES.map((g) => h('button', { type: 'button', class: 'btn mono', onclick: () => { if (seqs[k].length < MAX) { seqs[k].push(g); render(); } } }, gateLabel(g)))),
      seqOut,
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn', onclick: () => { seqs[k].pop(); render(); } }, 'Deshacer'),
        h('button', { type: 'button', class: 'btn', onclick: () => { seqs[k] = []; render(); } }, 'Vaciar'))) };
  }
  root.append(h('div', { class: 'ml-grid' }, panels.A.box, panels.B.box), verdict,
    h('p', { class: 'widget-label' }, 'La misma comprobación en Qiskit'), code,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    for (const k of ['A', 'B']) panels[k].seqOut.textContent = seqs[k].length ? seqs[k].map(gateLabel).join(' → ') : '(vacía: no hace nada)';
    const r = compareSequences(seqs.A, seqs.B);
    verdict.textContent = r.equal ? '✓ Idénticas: hacen exactamente lo mismo con cualquier estado.'
      : r.equiv ? '≈ Equivalentes: solo se diferencian en una fase global, que no se puede observar (lección 3.6).'
        : '✗ Distintas: hay estados con los que dan resultados diferentes.';
    clear(code);
    code.append(h('code', { class: 'language-python' }, `a = QuantumCircuit(1); ${qiskitLine(seqs.A).replaceAll('qc.', 'a.')}\nb = QuantumCircuit(1); ${qiskitLine(seqs.B).replaceAll('qc.', 'b.')}\nprint(Operator(a) == Operator(b))      # ${r.equal ? 'True' : 'False'}\nprint(Operator(a).equiv(Operator(b)))  # ${r.equiv ? 'True' : 'False'}`));
    clear(chal);
    CHALLENGES.forEach((c, k) => {
      if (c.check(seqs.A, seqs.B, r)) solved.add(k);
      chal.append(h('li', { class: solved.has(k) ? 'ok' : '' }, `${solved.has(k) ? '✓' : '○'} ${c.text}`));
    });
  }
  render();
}
