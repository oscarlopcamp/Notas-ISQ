// Lección 3.18 — Tecnologías de qubits
// Salida de código obtenida con CPython 3.14 (2026-12-20).
// Política (como en la lección 2.6): descripciones cualitativas y citadas; las
// cifras son órdenes de magnitud ilustrativos tomados de artículos de revisión.
// Sin temas adelantados: se reinterpretan las tecnologías de la lección 2.6 con lo
// visto en el Módulo 3 (compuertas, medición, T1 y T2, conectividad).

export default {
  id: 'hardware-cuantico',
  title: 'Tecnologías de qubits',
  lede: 'En la lección 2.6 conocimos las familias de qubits desde fuera. Ahora que sabemos qué es una compuerta, una medición o un T1, podemos abrir cada tecnología y ver cómo resuelve cada ingrediente: qué son |0⟩ y |1⟩, cómo se gira la esfera, cómo se mide y de dónde vienen sus errores.',
  updated: '2026-12-20',
  essentials: [
    'Todas las tecnologías resuelven lo mismo: estados |0⟩ y |1⟩, preparar, aplicar compuertas y medir.',
    'Unas son rápidas pero duran poco (superconductores); otras duran mucho pero son lentas (iones).',
    'Lo que importa no es una cifra suelta, sino cuántas compuertas caben antes de perder el estado, y con qué error.',
  ],

  context: {
    learn: 'Cómo implementa cada tecnología (superconductores, iones atrapados, átomos neutros, fotones, espines en silicio) los ingredientes del Módulo 3, y qué compromisos implica: velocidad frente a coherencia, conectividad y fabricación.',
    why: 'Un mismo programa se compila y se comporta de forma distinta en cada tecnología: cambian las compuertas nativas, la conectividad, la duración de las operaciones y los errores típicos. Conocer el hardware ayuda a elegir equipo y a entender sus limitaciones.',
    previous: 'En [[>panorama-tecnologico|la lección 2.6]] vimos las familias de qubits y los requisitos de DiVincenzo. En el Módulo 3, cada ingrediente: [[>compuertas-x-h-z|compuertas]], [[>medicion-cuantica|medición]] y [[>ruido-decoherencia|ruido, T1 y T2]].',
    next: 'La lección 3.19 cierra el módulo con lo que rodea a los qubits: refrigeración, electrónica de control, conectividad y la diferencia entre simuladores y hardware real.',
  },

  objectives: [
    'Relacionar los requisitos de DiVincenzo con los conceptos del Módulo 3.',
    'Describir, para cada tecnología, qué son |0⟩ y |1⟩, cómo se aplican compuertas, cómo se mide y de dónde vienen los errores.',
    'Explicar el compromiso entre velocidad de las compuertas y tiempo de coherencia.',
  ],

  prerequisites: { lessons: ['qubits-logicos', 'panorama-tecnologico'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Los requisitos de DiVincenzo de la lección 2.6 se pueden reescribir ahora con lo que sabemos [@divincenzo2000]:' },
    { type: 'table', head: ['Requisito', 'Qué significa ahora', 'Lección'], rows: [
      ['Qubits bien definidos', 'Un sistema con dos estados que hagan de |0⟩ y |1⟩', '3.1'],
      ['Inicialización', 'Poder empezar siempre en $|0\\rangle$', '3.10'],
      ['Coherencia suficiente', 'T1 y T2 mucho mayores que la duración del circuito', '3.16'],
      ['Conjunto universal', 'Giros de un qubit y al menos una compuerta de dos qubits', '3.11 a 3.13'],
      ['Medición', 'Leer cada qubit en la base 0/1', '3.14'],
    ] },
  ],

  levels: {
    comprender: {
      intro: 'Cada tecnología por dentro, sus compromisos y otras propuestas.',
      sections: [
        {
          id: 'anatomia',
          title: 'Cada tecnología, ingrediente a ingrediente',
          blocks: [
            { type: 'p', text: 'El mismo qubit abstracto se construye de formas muy distintas. Explora la tabla por tecnología o compara un mismo ingrediente en todas, y después ponte a prueba:' },
            { type: 'widget', id: 'qubit-anatomy', caption: 'Descripción cualitativa basada en artículos de revisión. Cada tecnología tiene variantes, y los detalles cambian rápido.' },
            { type: 'p', text: 'Fíjate en lo que se repite. Las compuertas de un qubit son siempre pulsos (de microondas, de láser o de voltaje) cuya duración y fase deciden el giro de la esfera de Bloch: la esfera de la lección 3.4 es, literalmente, lo que el hardware controla. Y la medición siempre convierte la diferencia entre $|0\\rangle$ y $|1\\rangle$ en una señal clásica: una frecuencia, un destello de luz o una carga eléctrica.' },
          ],
        },
        {
          id: 'compromisos',
          title: 'Ninguna gana en todo',
          blocks: [
            { type: 'list', items: [
              '<b>Velocidad frente a coherencia.</b> Los qubits superconductores hacen compuertas en decenas o cientos de nanosegundos, pero su coherencia se mide en microsegundos [@krantz2019]. Los iones conservan el estado durante segundos, pero sus compuertas de dos qubits son mucho más lentas [@bruzewicz2019]. Lo que importa es cuántas compuertas caben en el tiempo de coherencia, y también cuánto tarda en total el programa con todos sus shots.',
              '<b>Conectividad.</b> En un chip superconductor, cada qubit interactúa con unos pocos vecinos fijos. En una cadena de iones, cualquier par puede interactuar. Los átomos neutros se pueden mover. Cuanta menos conectividad, más SWAP hay que añadir (lección 3.19).',
              '<b>Fabricación.</b> Los qubits superconductores y de espín se fabrican como chips, lo que promete escalar con técnicas industriales, pero salen todos un poco distintos y hay que calibrarlos uno a uno. Los iones y los átomos de un mismo elemento son idénticos por naturaleza [@ladd2010].',
              '<b>Errores típicos.</b> Superconductores y espines sufren sobre todo T1 y T2 por defectos de los materiales; iones y átomos, imperfecciones de los láseres; los fotones, pérdidas. Cada tecnología necesita estrategias de corrección algo distintas.',
            ] },
          ],
        },
        {
          id: 'otras',
          title: 'Otras tecnologías',
          blocks: [
            { type: 'p', text: 'Además de las cinco de la tabla, se investigan otras. La más conocida son los <b>qubits topológicos</b>, que guardarían la información en propiedades globales de un material, protegidas por su naturaleza frente al ruido local. Si funcionaran, necesitarían mucha menos corrección de errores.' },
            { type: 'callout', kind: 'note', status: 'abierto', title: 'Investigación abierta', text: 'Igual que en la lección 2.6: hasta que haya demostraciones aceptadas por la comunidad, los qubits topológicos deben tratarse como una línea de investigación, no como una tecnología disponible.' },
          ],
        },
        {
          id: 'software',
          title: 'Qué cambia para el software',
          blocks: [
            { type: 'p', text: 'Cada equipo acepta un conjunto propio de <b>[[compuertas-nativas|compuertas nativas]]</b> (por ejemplo, una CZ en lugar de una CNOT) y tiene su propia conectividad. El compilador traduce tu circuito a ese conjunto y a esa conectividad, y por eso el mismo programa puede acabar siendo más largo en un equipo que en otro [@qiskit-docs]. En Qiskit, cada equipo (<i>backend</i>) declara sus compuertas nativas y su mapa de conexiones; lo usarás en el Módulo 4.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Una cuenta para comparar tecnologías: cuántas compuertas caben en el tiempo de coherencia.',
      sections: [
        {
          id: 'presupuesto',
          title: 'El presupuesto de compuertas',
          key: 'Dividir el tiempo de coherencia entre la duración de una compuerta da cuántas compuertas caben antes de que el estado se degrade. Pero el tiempo total del programa depende de la duración de cada compuerta.',
          blocks: [
            { type: 'math', tex: '\\text{compuertas que caben} \\approx \\frac{\\text{tiempo de coherencia}}{\\text{duración de una compuerta}}' },
            { type: 'p', text: 'Con órdenes de magnitud ilustrativos: un qubit superconductor con 100 µs de coherencia y compuertas de dos qubits de 100 ns admite unas 1000; un ion con 1 s de coherencia y compuertas de 100 µs, unas 10 000. Pero 1000 compuertas tardan 0,1 ms en el primero y 0,1 s en el segundo: con 1000 shots, 0,1 s frente a 100 s.' },
            { deep: true, type: 'p', text: 'Esta cuenta solo tiene en cuenta la decoherencia mientras el circuito espera. El límite real suele ser la tasa de error de cada compuerta: con un error $\\varepsilon$, un circuito aguanta del orden de $1/\\varepsilon$ compuertas (lección 2.6). En la práctica hay que mirar las dos cifras, y el error de las compuertas ya incluye parte de la decoherencia que ocurre durante ellas [@krantz2019].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'La cuenta del nivel 2 en Python.',
      sections: [
        {
          id: 'python-hardware',
          title: 'Compuertas por tiempo de coherencia',
          blocks: [
            { type: 'code', lang: 'python', file: 'hardware.py', code: `# Órdenes de magnitud ilustrativos, en segundos (ver las referencias de la lección).
tecnologias = {
    "superconductores": {"coherencia": 100e-6, "compuerta": 100e-9},
    "iones atrapados": {"coherencia": 1.0, "compuerta": 100e-6},
}

for nombre, t in tecnologias.items():
    operaciones = t["coherencia"] / t["compuerta"]
    tiempo_1000 = 1000 * t["compuerta"]
    print(f"{nombre:17} unas {operaciones:.0f} compuertas por tiempo de coherencia;"
          f" 1000 compuertas tardan {tiempo_1000 * 1000:g} ms")`,
            output: `superconductores  unas 1000 compuertas por tiempo de coherencia; 1000 compuertas tardan 0.1 ms
iones atrapados   unas 10000 compuertas por tiempo de coherencia; 1000 compuertas tardan 100 ms` },
            { type: 'list', items: [
              '<b><code>100e-6</code></b> es la notación científica de Python: $100 \\times 10^{-6}$ s, es decir, 100 µs.',
              '<b><code>:g</code></b> muestra el número sin ceros innecesarios.',
              '<b>Los valores son ilustrativos</b>: cambian mucho de un equipo a otro y mejoran cada año. Lo que se mantiene es el contraste entre las dos tecnologías.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«La tecnología con la coherencia más larga es la mejor».', reality: 'Importa cuántas compuertas caben en ese tiempo, cuántos errores tienen y cuánto tarda el programa completo. Los iones duran más; los superconductores son más rápidos.' },
    { myth: '«Un circuito se ejecuta igual en cualquier equipo».', reality: 'El compilador lo traduce a las compuertas nativas y la conectividad de cada uno, y el resultado puede ser muy distinto en longitud y en errores.' },
    { myth: '«Los qubits topológicos ya resuelven el problema del ruido».', reality: 'Son una línea de investigación abierta; todavía no son una tecnología disponible.' },
  ],

  summary: [
    'Todas las tecnologías implementan los mismos ingredientes: estados |0⟩ y |1⟩, inicialización, giros de un qubit, compuertas de dos qubits y medición [@divincenzo2000].',
    'Superconductores: rápidos, coherencia de microsegundos, vecinos fijos [@krantz2019]. Iones: coherencia larga, todos con todos, más lentos [@bruzewicz2019]. Átomos neutros: matrices grandes y movibles [@henriet2020]. Fotones: ideales para viajar, difíciles de hacer interactuar [@slussarenko2019]. Espines: chips de silicio [@burkard2023].',
    'Lo que importa no es una cifra suelta, sino cuántas compuertas caben en la coherencia, sus errores, la conectividad y el tiempo total.',
  ],

  exercises: [
    { level: 'comprender', question: 'Tu algoritmo necesita CNOT entre muchos pares distintos de 20 qubits. ¿Qué tecnologías encajan mejor y por qué?', answer: 'Los iones atrapados, porque dentro de una cadena cualquier par puede interactuar, y los átomos neutros, porque se pueden mover. En un chip superconductor habría que añadir muchos SWAP.' },
    { level: 'comprender', question: '¿Por qué el interferómetro de la lección 2.1 es un circuito de un qubit fotónico?', answer: 'El qubit es el camino del fotón. Cada divisor de haz es una mezcla (una H) y el desfasador es una compuerta de fase, como Z, S o T. Los detectores miden.' },
    { level: 'matematico', question: 'Un qubit tiene 200 µs de coherencia y compuertas de 50 ns. ¿Cuántas compuertas caben? ¿Cuánto tardan 1000 shots de un circuito de 500 compuertas, sin contar la medición?', answer: '200 µs / 50 ns = 4000 compuertas. Cada shot tarda 500 × 50 ns = 25 µs; 1000 shots, 25 ms.' },
    { level: 'implementar', question: 'Añade a <code>hardware.py</code> el tiempo total de 1000 shots de un circuito de 1000 compuertas en cada tecnología.', answer: '<pre><code class="language-python">    total = 1000 * tiempo_1000\n    print(f"  1000 shots: {total:g} s")</code></pre>Da 0,1 s para los superconductores y 100 s para los iones.' },
  ],

  references: [
    { key: 'divincenzo2000', use: 'Requisitos de una implementación física.' },
    { key: 'krantz2019', use: 'Qubits superconductores: control por microondas, lectura con resonador, T1, T2 y duración de las compuertas.' },
    { key: 'kjaergaard2020', use: 'Estado de los qubits superconductores.' },
    { key: 'bruzewicz2019', use: 'Iones atrapados: coherencia larga, conectividad total en una cadena, lectura por fluorescencia.' },
    { key: 'henriet2020', use: 'Átomos neutros en pinzas ópticas.' },
    { key: 'slussarenko2019', use: 'Qubits fotónicos.' },
    { key: 'kok2007', use: 'Compuertas probabilísticas con óptica lineal.' },
    { key: 'burkard2023', use: 'Qubits de espín en semiconductores.' },
    { key: 'ladd2010', use: 'Comparación general de tecnologías.' },
    { key: 'qiskit-docs', use: 'Compuertas nativas y mapa de conexiones de cada equipo.' },
  ],

  related: ['panorama-tecnologico', 'ruido-decoherencia', 'qubits-logicos', 'sistemas-de-control'],
  next: 'sistemas-de-control',
};
