// Lección 3.19 — Refrigeración, control, conectividad y simuladores
// Salida de código obtenida con CPython 3.14 (2026-12-20). El enrutado con SWAP
// está en src/utils/routing.js y el modelo de ruido del histograma en
// src/utils/measurement.js (tests/module3.test.js).
// Sin temas adelantados: SWAP (3.13), errores y T1/T2 (3.16), corrección en tiempo
// real (3.17) y tecnologías (3.18). La transpilación detallada queda para el Módulo 4.

export default {
  id: 'sistemas-de-control',
  title: 'Refrigeración, control, conectividad y simuladores',
  lede: 'Un chip cuántico es una pieza pequeña dentro de una máquina grande: refrigeradores, kilómetros de cable y armarios de electrónica clásica. Esta lección recorre lo que rodea a los qubits, muestra con un simulador cuánto cuesta la conectividad limitada y compara la simulación con el hardware real.',
  updated: '2026-12-20',
  essentials: [
    'Alrededor del chip hay refrigeradores, cables y electrónica clásica que convierte cada compuerta en un pulso.',
    'Si dos qubits no están conectados en el chip, el compilador añade SWAP, y cada uno cuesta tres CNOT.',
    'Flujo de trabajo: simulador ideal para depurar, simulador con ruido para prever, hardware para ejecutar.',
  ],

  context: {
    learn: 'Por qué algunos qubits necesitan refrigeración extrema, cómo convierte la electrónica de control un circuito en pulsos, qué es el mapa de acoplamiento y cuánto cuesta enrutar, cuáles son los límites físicos para crecer y en qué se diferencian simuladores y hardware real.',
    why: 'Cuando envíes un circuito a una QPU, el compilador lo adaptará a su conectividad, la electrónica lo convertirá en pulsos y el ruido lo deformará. Saber qué ocurre en cada paso explica por qué el resultado del hardware no coincide con el del simulador, y cómo reducir la diferencia.',
    previous: 'En [[>qpu-computacion-hibrida|la lección 2.5]] vimos la arquitectura de un sistema cuántico; en [[>compuertas-multiqubit|la 3.13]], el SWAP; en [[>ruido-decoherencia|la 3.16]], los tipos de error; y en [[>hardware-cuantico|la 3.18]], las tecnologías por dentro.',
    next: 'Con esta lección termina el Módulo 3. El Módulo 4 lleva a código lo aprendido, con Python y Qiskit; el Módulo 5 lo formaliza con matemáticas.',
  },

  objectives: [
    'Explicar por qué los qubits superconductores y de espín necesitan refrigeradores de dilución, y qué hace la electrónica de control.',
    'Usar un mapa de acoplamiento para calcular cuántos SWAP necesita una compuerta y cuánto reduce la probabilidad de éxito.',
    'Enumerar las limitaciones físicas que dificultan crecer en número de qubits.',
    'Comparar simuladores ideales, simuladores con ruido y hardware real, y saber cuándo usar cada uno.',
  ],

  prerequisites: { lessons: ['hardware-cuantico', 'qpu-computacion-hibrida'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En la lección 2.5 dibujamos una QPU rodeada de computadoras clásicas. Ahora sabemos lo suficiente para mirar esa caja con detalle. Tomaremos como ejemplo los qubits superconductores, los más extendidos en la nube, e indicaremos qué cambia en otras tecnologías.' },
  ],

  levels: {
    comprender: {
      intro: 'Frío, electrónica, conectividad, límites para crecer y simulación frente a hardware.',
      sections: [
        {
          id: 'refrigeracion',
          title: 'Refrigeración',
          blocks: [
            { type: 'p', text: 'La diferencia de energía entre $|0\\rangle$ y $|1\\rangle$ en un qubit superconductor es la de un fotón de microondas: diminuta. A temperatura ambiente, el calor del entorno excitaría el qubit sin parar y $|0\\rangle$ ni siquiera sería un punto de partida fiable. Por eso el chip se enfría a unos 10 a 20 milikelvin, menos de una centésima de grado sobre el cero absoluto, en un <b>[[refrigerador-de-dilucion|refrigerador de dilución]]</b> [@krantz2019].' },
            { type: 'p', text: 'El refrigerador es una serie de etapas, cada una más fría que la anterior, colgadas como una lámpara de araña. Los cables que bajan hasta el chip llevan filtros y atenuadores en cada etapa para que no entre calor ni ruido. Los qubits de espín también necesitan frío extremo; los iones y los átomos neutros, en cambio, se aíslan en vacío y se enfrían con láseres (lección 2.6).' },
          ],
        },
        {
          id: 'control',
          title: 'Electrónica de control',
          blocks: [
            { type: 'p', text: 'Entre tu circuito y los qubits hay una cadena de traducciones [@krantz2019]:' },
            { type: 'list', ordered: true, items: [
              '<b>Compilación.</b> El circuito se traduce a las compuertas nativas y a la conectividad del chip (lección 3.18 y sección siguiente).',
              '<b>Pulsos.</b> Cada compuerta se convierte en un pulso de microondas con una forma, una duración y una fase calibradas para ese qubit concreto. Es el giro de la esfera de Bloch hecho señal.',
              '<b>Generación.</b> Electrónica a temperatura ambiente genera los pulsos y los envía por los cables hacia el chip.',
              '<b>Lectura.</b> La señal de medición, muy débil, se amplifica primero dentro del refrigerador y después fuera, y se digitaliza para decidir si fue 0 o 1.',
              '<b>Proceso en tiempo real.</b> En los circuitos dinámicos (lección 3.10) y en la corrección de errores (lección 3.17), una computadora clásica debe decidir la siguiente operación en una fracción del tiempo de coherencia.',
            ] },
            { type: 'p', text: 'Además, los equipos se recalibran a menudo: las frecuencias y los pulsos óptimos de cada qubit cambian con el tiempo, y por eso los datos de calibración que se publican cambian de un día a otro (lección 3.16).' },
          ],
        },
        {
          id: 'conectividad',
          title: 'Conectividad y enrutado',
          blocks: [
            { type: 'p', text: 'El <b>[[mapa-de-acoplamiento|mapa de acoplamiento]]</b> indica qué pares de qubits pueden hacer una compuerta de dos qubits directamente. Si el programa pide una CNOT entre dos qubits que no están conectados, el compilador inserta SWAP (lección 3.13) para acercarlos. Cada SWAP son tres CNOT, con sus errores. Este proceso se llama enrutado, y forma parte de la transpilación (lección 2.5) [@qiskit-docs]. Hazlo tú:' },
            { type: 'widget', id: 'coupling-router', caption: 'Modelo simplificado: cada CNOT falla con un 1 % de probabilidad y los fallos son independientes (lección 2.6). Los compiladores reales eligen también dónde colocar al principio cada qubit del programa para necesitar menos SWAP.' },
            { type: 'p', text: 'La forma del mapa importa: en una línea, los extremos están muy lejos; en una rejilla o un anillo, más cerca; con conectividad total, nunca hace falta un SWAP. Por eso los iones atrapados y los átomos neutros que se pueden mover tienen ventaja en este punto (lección 3.18).' },
          ],
        },
        {
          id: 'limitaciones',
          title: 'Limitaciones físicas para crecer',
          blocks: [
            { type: 'list', items: [
              '<b>Cables y calor.</b> Cada qubit superconductor necesita varias líneas de control y lectura, y cada cable mete calor en el refrigerador. Llevar miles de cables a un chip a milikelvin es uno de los grandes retos [@krantz2019].',
              '<b>Interferencias entre vecinos.</b> Un pulso dirigido a un qubit afecta un poco a los cercanos. Con más qubits juntos, es más difícil aislarlos.',
              '<b>Variabilidad de fabricación.</b> No hay dos qubits fabricados iguales: cada uno necesita su propia calibración.',
              '<b>El tamaño del chip y del refrigerador.</b> Por eso se investigan arquitecturas modulares, con varios chips o equipos conectados, por ejemplo mediante fotones.',
            ] },
            { type: 'callout', kind: 'note', status: 'emergente', title: 'Hacia dónde se investiga', text: 'Electrónica de control que funcione dentro del propio refrigerador, multiplexado de señales para usar menos cables y conexiones entre módulos son líneas activas de investigación. Ninguna está resuelta a la escala de millones de qubits.' },
          ],
        },
        {
          id: 'simuladores',
          title: 'Simuladores frente a hardware real',
          blocks: [
            { type: 'table', head: ['', 'Simulador ideal', 'Simulador con ruido', 'Hardware real'], rows: [
              ['Resultado', 'Exacto (o muestreado sin ruido)', 'Aproximación del ruido de un equipo', 'Ruido real, que cambia con el tiempo'],
              ['Tamaño', 'Limitado por la memoria: unas decenas de qubits como mucho (lección 3.9)', 'Más pequeño aún, porque el ruido cuesta más de simular', 'Tantos qubits como tenga el equipo'],
              ['Acceso a las amplitudes', 'Sí', 'Sí', 'No: solo resultados de medición'],
              ['Para qué sirve', 'Desarrollar y depurar la lógica', 'Prever cuánto degradará el ruido el resultado', 'Ejecutar de verdad; lo que no se puede simular'],
            ] },
            { type: 'p', text: 'Compara el par de Bell en un simulador ideal y en un «hardware» con ruido. Activa el ruido y fíjate en las cadenas <code>01</code> y <code>10</code>, imposibles en teoría:' },
            { type: 'widget', id: 'shots-histogram', options: { noise: true, preset: 'Par de Bell' }, caption: 'Modelo de ruido simplificado: en una fracción de las ejecuciones un error de compuerta deja una cadena al azar, y cada bit se lee mal con una pequeña probabilidad. Los modelos de ruido de Qiskit Aer son mucho más detallados [@qiskit-aer-docs].' },
            { type: 'callout', kind: 'note', title: 'Flujo de trabajo habitual', text: 'Escribe y depura el circuito en un simulador ideal, comprueba con un simulador con ruido si el resultado sigue siendo útil y solo entonces gasta tiempo de QPU. Al comparar el hardware con el simulador, ten en cuenta también la variación estadística de los shots (lección 3.15).' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Cuánto cuesta una CNOT entre qubits alejados.',
      sections: [
        {
          id: 'coste-enrutado',
          title: 'El coste de la distancia',
          key: 'Si dos qubits están a distancia d en el mapa, hacen falta d − 1 SWAP, es decir, 3(d − 1) CNOT extra. Cada CNOT extra multiplica la probabilidad de éxito por (1 − error).',
          blocks: [
            { type: 'math', tex: '\\text{CNOT totales} = 3\\,(d - 1) + 1, \\qquad P(\\text{éxito}) \\approx (1 - \\varepsilon)^{3(d-1)+1}' },
            { type: 'p', text: 'Ejemplo: en una línea de 5 qubits, una CNOT entre los extremos ($d = 4$) necesita 3 SWAP: 10 CNOT en total. Con $\\varepsilon = 1\\ \\%$, el éxito baja de $0{,}99$ a $0{,}99^{10} \\approx 0{,}90$.' },
            { deep: true, type: 'p', text: 'Encontrar la mejor colocación inicial de los qubits y la mejor secuencia de SWAP para un circuito completo es un problema de optimización difícil en general, y los compiladores usan heurísticas. La memoria de un simulador de vector de estado crece como $2^n$: con amplitudes complejas de doble precisión (16 bytes), 30 qubits ocupan 16 GiB y 40 qubits, 16 TiB (lección 3.9).' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'El coste del enrutado en una línea de qubits.',
      sections: [
        {
          id: 'python-enrutado',
          title: 'SWAP necesarios y probabilidad de éxito',
          blocks: [
            { type: 'code', lang: 'python', file: 'enrutado.py', code: `# Chip en línea: 0 - 1 - 2 - 3 - 4. Solo los vecinos pueden hacer una CNOT.
def swaps_necesarios(a, b):
    return max(0, abs(a - b) - 1)

error = 0.01                                  # error de cada CNOT
for a, b in [(0, 1), (0, 2), (0, 4)]:
    swaps = swaps_necesarios(a, b)
    cnots = 3 * swaps + 1                     # cada SWAP son 3 CNOT
    exito = (1 - error) ** cnots
    print(f"CNOT entre {a} y {b}: {swaps} SWAP → {cnots} CNOT reales, éxito ≈ {exito:.2f}")`,
            output: `CNOT entre 0 y 1: 0 SWAP → 1 CNOT reales, éxito ≈ 0.99
CNOT entre 0 y 2: 1 SWAP → 4 CNOT reales, éxito ≈ 0.96
CNOT entre 0 y 4: 3 SWAP → 10 CNOT reales, éxito ≈ 0.90` },
            { type: 'list', items: [
              '<b>En una línea</b>, la distancia entre a y b es <code>abs(a - b)</code>. En otros mapas se calcula con una búsqueda en anchura, como hace el simulador.',
              '<b>Una sola CNOT entre extremos</b> se convierte en diez y pierde un 9 % de probabilidad de éxito. En un circuito con muchas CNOT alejadas, el efecto se multiplica.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Una computadora cuántica es, sobre todo, el chip».', reality: 'El chip es una parte pequeña: alrededor hay refrigeración, cableado, electrónica de control y computadoras clásicas que la hacen funcionar [@krantz2019].' },
    { myth: '«Si el circuito funciona en el simulador, funcionará igual en el hardware».', reality: 'El hardware añade ruido, conectividad limitada y compuertas nativas distintas. Un simulador con ruido ayuda a prever la diferencia [@qiskit-aer-docs].' },
    { myth: '«Todas las CNOT de mi programa cuestan lo mismo».', reality: 'Entre qubits no conectados, el compilador añade SWAP, y cada SWAP son tres CNOT más.' },
  ],

  summary: [
    'Los qubits superconductores y de espín se enfrían a milikelvin en refrigeradores de dilución; la electrónica de control convierte cada compuerta en un pulso calibrado [@krantz2019].',
    'El mapa de acoplamiento dice qué qubits pueden interactuar; si no están conectados, se añaden SWAP de tres CNOT cada uno [@qiskit-docs].',
    'Cables, calor, interferencias y variabilidad de fabricación limitan el crecimiento.',
    'Simulador ideal para depurar, simulador con ruido para prever, hardware para ejecutar [@qiskit-aer-docs].',
  ],

  exercises: [
    { level: 'comprender', question: '¿Por qué un qubit superconductor necesita milikelvin, y un ion atrapado no necesita un refrigerador de dilución?', answer: 'En el superconductor, la diferencia de energía entre |0⟩ y |1⟩ es tan pequeña que el calor del entorno lo excitaría; hay que eliminar casi todo el calor. En el ion, el qubit está aislado en vacío y se controla con láseres; basta con enfriar su movimiento con láseres.' },
    { level: 'comprender', question: 'En la rejilla de 2 × 3 del simulador, ¿cuántos SWAP hacen falta como mínimo para una CNOT entre las posiciones 0 y 5?', answer: 'La distancia es 3 (por ejemplo, 0 → 1 → 4 → 5), así que bastan 2 SWAP.' },
    { level: 'matematico', question: 'En una línea de 10 qubits, ¿cuántas CNOT reales cuesta una CNOT entre los extremos? ¿Qué éxito tiene con un 1 % de error por CNOT?', answer: 'Distancia 9: 8 SWAP, $3 \\cdot 8 + 1 = 25$ CNOT. Éxito: $0{,}99^{25} \\approx 0{,}78$.' },
    { level: 'implementar', question: 'Adapta <code>swaps_necesarios</code> a un anillo de 6 qubits, en el que el 5 está conectado con el 0.', answer: '<pre><code class="language-python">def swaps_necesarios(a, b, n=6):\n    distancia = min(abs(a - b), n - abs(a - b))\n    return max(0, distancia - 1)</code></pre>En el anillo se puede ir por el camino más corto de los dos.' },
  ],

  references: [
    { key: 'krantz2019', use: 'Refrigeración, cableado, electrónica de control y lectura de qubits superconductores.' },
    { key: 'qiskit-docs', use: 'Mapa de acoplamiento y enrutado en la transpilación.' },
    { key: 'qiskit-aer-docs', use: 'Simuladores ideales y con modelos de ruido.' },
  ],

  related: ['qpu-computacion-hibrida', 'compuertas-multiqubit', 'ruido-decoherencia', 'hardware-cuantico', 'shots-histogramas'],
  next: 'entorno-desarrollo',
};
