// Preparar el entorno: elige sistema operativo y qué instalar, y obtén los comandos
// para crear un entorno virtual con Qiskit. Versiones comprobadas el 2026-12-20.

import { h, clear } from '../utils/dom.js';

export const VERSIONS = { qiskit: '2.6.3', aer: '0.18.4' };
const OS = {
  unix: { label: 'macOS o Linux', python: 'python3', activate: 'source .venv/bin/activate' },
  win: { label: 'Windows', python: 'py', activate: '.venv\\Scripts\\activate' },
};
const EXTRAS = [
  ['aer', 'Qiskit Aer (simulador con ruido, lección 4.8)', `qiskit-aer==${VERSIONS.aer}`],
  ['plots', 'Matplotlib (dibujar circuitos e histogramas)', 'matplotlib'],
  ['jupyter', 'JupyterLab (cuadernos interactivos)', 'jupyterlab'],
  ['ibm', 'Cliente de IBM Quantum (hardware real, lección 4.7)', 'qiskit-ibm-runtime'],
];

/** Comandos para el sistema y los paquetes elegidos. */
export function commands(os, extras) {
  const o = OS[os];
  const pkgs = [`"qiskit==${VERSIONS.qiskit}"`, ...EXTRAS.filter(([id]) => extras.includes(id)).map(([, , p]) => (p.includes('==') ? `"${p}"` : p))];
  const lines = [
    '# 1. Crear un entorno virtual en la carpeta del proyecto',
    `${o.python} -m venv .venv`,
    '# 2. Activarlo (repítelo cada vez que abras una terminal nueva)',
    o.activate,
    '# 3. Instalar las bibliotecas, con versiones fijas',
    `pip install ${pkgs.join(' ')}`,
    '# 4. Guardar las versiones para que otros reproduzcan tu entorno',
    'pip freeze > requirements.txt',
    '# 5. Comprobar la instalación',
    'python -c "import qiskit; print(qiskit.__version__)"',
  ];
  if (extras.includes('jupyter')) lines.push('# 6. Abrir los cuadernos en el navegador', 'jupyter lab');
  return lines.join('\n');
}

export function mount(root) {
  let os = 'unix';
  const extras = new Set(['aer', 'plots']);
  const osBtns = Object.entries(OS).map(([id, o]) => h('button', { type: 'button', class: 'chip', onclick: () => { os = id; render(); } }, o.label));
  const boxes = EXTRAS.map(([id, label]) => h('label', { class: 'sh-noise' },
    h('input', { type: 'checkbox', checked: extras.has(id), onchange: (e) => { if (e.target.checked) extras.add(id); else extras.delete(id); render(); } }), ` ${label}`));
  const out = h('pre', { class: 'cb-code', 'aria-live': 'polite' }, h('code', { class: 'language-bash' }));
  const copyBtn = h('button', { type: 'button', class: 'btn', onclick: async () => {
    try { await navigator.clipboard.writeText(out.textContent); copyBtn.textContent = 'Copiado ✓'; } catch { copyBtn.textContent = 'No se pudo copiar'; }
    setTimeout(() => { copyBtn.textContent = 'Copiar los comandos'; }, 1500);
  } }, 'Copiar los comandos');
  root.append(
    h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Sistema'), osBtns),
    h('p', { class: 'widget-label' }, 'Qué instalar además de Qiskit'), ...boxes,
    out, h('div', { class: 'btn-row' }, copyBtn));
  function render() {
    osBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(OS)[i] === os)));
    clear(out);
    out.append(h('code', { class: 'language-bash' }, commands(os, [...extras])));
  }
  render();
}
