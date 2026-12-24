// El ciclo de vida del software cuántico (lección 8.2), según Weder, Barzen, Leymann y Vietz (2022):
// el ciclo general de la aplicación y el ciclo de un circuito. Modo escenario con vueltas atrás.

import { h, clear, append } from '../utils/dom.js';
import { LIFECYCLE, CIRCUIT_LIFECYCLE } from '../utils/qse.js';

const SCENARIO = [
  { view: 'app', id: 'req', msg: 'Una empresa de logística quiere mejorar la planificación de rutas. Requisito medible: una solución al menos un 2 % mejor que la heurística actual, en menos de una hora.' },
  { view: 'app', id: 'split', msg: 'El problema completo es demasiado grande. Se decide resolver en la QPU solo subproblemas pequeños con un algoritmo variacional (QAOA) y el resto, clásicamente.' },
  { view: 'app', id: 'design', msg: 'Componentes: descomposición del problema (clásico), resolución de subproblemas (cuántico), combinación (clásico). Interfaz del componente cuántico: grafo de entrada, asignación de salida.' },
  { view: 'circ', id: 'c-impl', msg: 'Se implementa el circuito QAOA sin atarlo a un equipo ni a un grafo concreto.' },
  { view: 'circ', id: 'c-test', msg: 'Pruebas en simulador con grafos de 4 a 8 nodos, comparando con la solución exacta calculada por fuerza bruta.' },
  { view: 'circ', id: 'c-enrich', msg: 'Para cada subproblema se genera el circuito concreto: la estructura depende del grafo.' },
  { view: 'circ', id: 'c-select', msg: '¡Problema! Con 3 capas, el circuito transpilado tiene una profundidad de más de 400 y ningún equipo disponible da resultados útiles con esa profundidad.', back: 'split', backView: 'app' },
  { view: 'app', id: 'split', msg: 'Vuelta atrás: subproblemas más pequeños y una sola capa. Se acepta que la calidad de cada subproblema será menor.' },
  { view: 'circ', id: 'c-compile', msg: 'Se transpila para el equipo elegido, con la colocación de qubits según la calibración del día.' },
  { view: 'circ', id: 'c-exec', msg: 'Ejecución en una sesión: cientos de iteraciones del optimizador sin volver a la cola (lección 8.6).' },
  { view: 'circ', id: 'c-mitig', msg: 'Mitigación de errores de lectura con circuitos de calibración.' },
  { view: 'app', id: 'test', msg: 'Pruebas de integración: el sistema completo planifica 50 escenarios de prueba.' },
  { view: 'app', id: 'deploy', msg: 'Despliegue: el componente clásico en contenedores; el cuántico, como llamadas al servicio del proveedor.' },
  { view: 'app', id: 'observe', msg: 'Se registran por ejecución: equipo, fecha de calibración, versión del SDK, semilla, coste y calidad de la solución.' },
  { view: 'app', id: 'analysis', msg: 'Tras un mes, la solución híbrida no supera a la heurística clásica. Decisión: mantener el componente en un entorno de pruebas y repetir el análisis cuando haya equipos mejores.', back: 'req', backView: 'app' },
];

export function mount(root) {
  let view = 'app', selected = 'req', step = -1;
  const visited = new Set(), solved = new Set();
  let backs = 0;
  const GOALS = [
    { text: 'Consulta las ocho fases del ciclo general', check: () => LIFECYCLE.every((p) => visited.has(p.id)) },
    { text: 'Consulta las ocho fases del ciclo de un circuito', check: () => CIRCUIT_LIFECYCLE.every((p) => visited.has(p.id)) },
    { text: 'Recorre el escenario completo y observa las dos vueltas atrás', check: () => step === SCENARIO.length - 1 && backs >= 2 },
  ];
  const viewBtns = [['app', 'Ciclo de la aplicación'], ['circ', 'Ciclo de un circuito']].map(([k, t]) => h('button', { type: 'button', class: 'chip', dataset: { k }, onclick: () => { view = k; selected = (k === 'app' ? LIFECYCLE : CIRCUIT_LIFECYCLE)[0].id; render(); } }, t));
  const phases = h('div', { class: 'al-seq', role: 'list' });
  const detail = h('dl', { class: 'nc-table' });
  const story = h('p', { class: 'widget-stats', 'aria-live': 'polite' });
  const chal = h('ul', { class: 'ab-challenges' });
  root.append(
    h('div', { class: 'widget-controls' }, viewBtns),
    phases, detail,
    h('p', { class: 'al-step-title' }, 'Escenario: planificación de rutas con un componente cuántico'),
    h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn primary', onclick: () => {
        if (step >= SCENARIO.length - 1) return;
        step += 1; const s = SCENARIO[step]; view = s.view; selected = s.id; if (s.back) backs += 1; render();
      } }, 'Siguiente paso del escenario'),
      h('button', { type: 'button', class: 'btn', onclick: () => { step = -1; backs = 0; render(); } }, 'Reiniciar escenario')),
    story,
    h('p', { class: 'te-quiz-title' }, 'Retos:'), chal);

  function render() {
    visited.add(selected);
    viewBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === view)));
    const list = view === 'app' ? LIFECYCLE : CIRCUIT_LIFECYCLE;
    clear(phases);
    list.forEach((p, i) => phases.append(h('button', { type: 'button', class: 'chip', 'aria-pressed': String(p.id === selected), role: 'listitem', onclick: () => { selected = p.id; render(); } }, `${i + 1}. ${p.name}`)));
    const p = list.find((x) => x.id === selected) ?? list[0];
    clear(detail);
    const rows = [['Fase', p.name], ['Qué se hace', p.what]];
    if (p.artifact) rows.push(['Resultado', p.artifact]);
    if (view === 'app' && p.id === 'impl') rows.push(['Ciclos que se abren', 'Aquí se entra en el ciclo de cada circuito (botón «Ciclo de un circuito»), en el de los programas clásicos y en el de los flujos de trabajo.']);
    rows.forEach(([k, v]) => append(detail, [h('dt', {}, k), h('dd', {}, v)]));
    const s = step >= 0 ? SCENARIO[step] : null;
    story.textContent = s ? `Paso ${step + 1} de ${SCENARIO.length}: ${s.msg}${s.back ? ` ↩ Vuelta a «${LIFECYCLE.find((x) => x.id === s.back).name}».` : ''}` : 'Pulsa «Siguiente paso del escenario» para seguir un proyecto por el ciclo.';
    clear(chal);
    GOALS.forEach((g, i) => { if (g.check()) solved.add(i); chal.append(h('li', { class: solved.has(i) ? 'ok' : '' }, `${solved.has(i) ? '✓' : '○'} ${g.text}`)); });
  }
  render();
}
