// Anatomía de un qubit: los mismos ingredientes abstractos del Módulo 3 (estados base,
// preparar, compuertas, medir, ruido, conectividad) en cada tecnología. Descripción
// cualitativa basada en artículos de revisión, y un cuestionario de escenarios.

import { h, clear, append } from '../utils/dom.js';
import { inline } from '../utils/text.js';

const ROWS = [
  ['qubit', 'Qué son |0⟩ y |1⟩'],
  ['prep', 'Preparar |0⟩'],
  ['one', 'Compuertas de un qubit (X, H, S…)'],
  ['two', 'Compuertas de dos qubits (CNOT, CZ…)'],
  ['measure', 'Medir'],
  ['noise', 'De dónde vienen los errores'],
  ['conn', 'Conectividad'],
];

export const TECHS = [
  { id: 'sc', name: 'Superconductores', cite: '[@krantz2019; @kjaergaard2020]',
    qubit: 'Los dos niveles de energía más bajos de un pequeño circuito eléctrico superconductor fabricado en un chip. |0⟩ es el de menor energía.',
    prep: 'Enfriado a milikelvin, el circuito cae solo a su nivel más bajo; también se puede forzar con un pulso de reinicio.',
    one: 'Pulsos de microondas de decenas de nanosegundos a la frecuencia propia del qubit. La duración y la fase del pulso deciden el giro en la esfera de Bloch.',
    two: 'Entre qubits vecinos del chip, unidos por acopladores; duran de decenas a cientos de nanosegundos.',
    measure: 'El qubit desplaza un poco la frecuencia de un resonador vecino. Se envía una señal de microondas, se amplifica y su respuesta indica si es 0 o 1.',
    noise: 'Pierde energía hacia defectos de los materiales (T1) y nota el ruido eléctrico y magnético (T2). Coherencia del orden de decenas a cientos de microsegundos.',
    conn: 'Fija por el diseño del chip: cada qubit tiene unos pocos vecinos.' },
  { id: 'ion', name: 'Iones atrapados', cite: '[@bruzewicz2019]',
    qubit: 'Dos niveles de energía internos de un ion (un átomo con carga eléctrica) suspendido en vacío por campos eléctricos.',
    prep: 'Un láser «empuja» al ion hasta dejarlo en el nivel elegido como |0⟩ (bombeo óptico).',
    one: 'Láseres o microondas dirigidos a los iones.',
    two: 'Los iones de una cadena se repelen y vibran juntos; los láseres usan ese movimiento compartido para conectar dos iones cualesquiera. Más lentas que en superconductores.',
    measure: 'Fluorescencia: un láser hace brillar solo a uno de los dos niveles. Si el ion brilla, es un resultado; si queda oscuro, el otro.',
    noise: 'Coherencia muy larga, de segundos o más. Los errores vienen sobre todo de imperfecciones de los láseres y del movimiento de los iones.',
    conn: 'Todos con todos dentro de una cadena.' },
  { id: 'atom', name: 'Átomos neutros', cite: '[@henriet2020]',
    qubit: 'Dos niveles de energía de un átomo sin carga, sostenido por una «pinza óptica» (un láser muy enfocado). Se forman matrices de cientos de átomos.',
    prep: 'Bombeo óptico, como en los iones. Antes se reordenan los átomos para rellenar los huecos de la matriz.',
    one: 'Láseres o microondas.',
    two: 'Un láser lleva por un instante a los átomos a un estado muy excitado, en el que se «hinchan» y notan a sus vecinos cercanos.',
    measure: 'Fluorescencia, fotografiando la matriz con una cámara.',
    noise: 'Imperfecciones de los láseres, la corta vida del estado excitado y la pérdida ocasional de átomos.',
    conn: 'Vecinos cercanos, pero los átomos se pueden mover para cambiar quién está al lado de quién.' },
  { id: 'photon', name: 'Fotónica', cite: '[@slussarenko2019; @kok2007]',
    qubit: 'Una propiedad de un fotón: por ejemplo, su polarización (horizontal o vertical) o cuál de dos caminos sigue.',
    prep: 'Fuentes de fotones individuales; el estado inicial se fija con componentes ópticos.',
    one: 'Divisores de haz, desfasadores y láminas ópticas. El interferómetro de la lección 2.1 es una sucesión de compuertas de un qubit fotónico.',
    two: 'Difíciles, porque los fotones casi no interactúan. Con los métodos más sencillos solo funcionan algunas veces, ayudándose de mediciones.',
    measure: 'Detectores de fotones individuales; algunos necesitan frío.',
    noise: 'Perder fotones por el camino es el error principal; mientras viajan, casi no se alteran.',
    conn: 'La que diseñe el circuito óptico; además, los fotones pueden viajar por fibra entre equipos.' },
  { id: 'spin', name: 'Espines en silicio', cite: '[@burkard2023]',
    qubit: 'El espín de un electrón (una propiedad magnética con dos valores, «arriba» y «abajo») atrapado en un punto diminuto de un chip de silicio o germanio.',
    prep: 'Se carga en el punto un electrón con el espín elegido, aprovechando que, en un campo magnético, los dos valores tienen energías distintas.',
    one: 'Pulsos de microondas o eléctricos.',
    two: 'Con voltajes se regula cuánto interactúan dos electrones vecinos.',
    measure: 'El espín se convierte en una diferencia de carga eléctrica, que detecta un sensor cercano.',
    noise: 'Ruido eléctrico y magnético del material; el silicio purificado alarga mucho la coherencia.',
    conn: 'Vecinos cercanos en el chip.' },
];

export const SCENARIOS = [
  { text: 'Su principal enemigo no es T1, sino perder la partícula por el camino.', right: 'photon' },
  { text: 'Cualquier qubit puede hacer una CNOT con cualquier otro, porque todos comparten un mismo movimiento.', right: 'ion' },
  { text: 'Se mide enviando una señal de microondas a un resonador vecino y amplificando la respuesta.', right: 'sc' },
  { text: 'Si dos qubits que deben interactuar están lejos, se mueven físicamente para ponerlos juntos.', right: 'atom' },
  { text: 'Se fabrica en silicio, como un transistor, y el qubit es una propiedad magnética de un electrón.', right: 'spin' },
];

export function mount(root) {
  let mode = 'tech', tech = 'sc', row = 'measure';
  const answers = {};
  const modeBtns = [['tech', 'Por tecnología'], ['row', 'Por ingrediente']].map(([m, label]) => h('button', { type: 'button', class: 'chip', onclick: () => { mode = m; render(); } }, label));
  const pick = h('div', { class: 'widget-controls', role: 'group' });
  const table = h('dl', { class: 'qa-table' });
  const quiz = h('div', { class: 'sc-list' });
  root.append(h('div', { class: 'widget-controls' }, h('span', { class: 'widget-label' }, 'Ver'), modeBtns), pick, table,
    h('p', { class: 'te-quiz-title' }, '¿Qué tecnología es?'), quiz);

  function render() {
    modeBtns.forEach((b, i) => b.setAttribute('aria-pressed', String((i === 0) === (mode === 'tech'))));
    clear(pick);
    if (mode === 'tech') append(pick, [h('span', { class: 'widget-label' }, 'Tecnología'), TECHS.map((t) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(t.id === tech), onclick: () => { tech = t.id; render(); } }, t.name))]);
    else append(pick, [h('span', { class: 'widget-label' }, 'Ingrediente'), ROWS.map(([k, label]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(k === row), onclick: () => { row = k; render(); } }, label))]);
    clear(table);
    if (mode === 'tech') {
      const t = TECHS.find((x) => x.id === tech);
      ROWS.forEach(([k, label]) => table.append(h('dt', {}, label), h('dd', {}, t[k])));
      table.append(h('dt', {}, 'Fuentes'), h('dd', { html: inline(t.cite) }));
    } else {
      TECHS.forEach((t) => table.append(h('dt', {}, t.name), h('dd', {}, t[row], ' ', h('span', { html: inline(t.cite) }))));
    }
    clear(quiz);
    SCENARIOS.forEach((s, i) => {
      const a = answers[i];
      quiz.append(h('div', { class: `sc-item ${a == null ? '' : a === s.right ? 'ok' : 'bad'}` },
        h('p', { class: 'sc-task' }, `${i + 1}. ${s.text}`),
        h('div', { class: 'sc-options', role: 'group', 'aria-label': `Respuesta ${i + 1}` },
          TECHS.map((t) => h('button', { type: 'button', class: `chip ${a != null && t.id === s.right ? 'sc-correct' : ''}`, 'aria-pressed': String(a === t.id), onclick: () => { answers[i] = t.id; render(); } }, t.name))),
        a == null ? null : h('p', { class: 'sc-why' }, a === s.right ? '✓ Correcto.' : `✗ Es ${TECHS.find((t) => t.id === s.right).name}.`)));
    });
  }
  render();
}
