// Lección 4.5 — Mediciones, shots, simulación e histogramas
// Salida de código obtenida con CPython 3.14 (2026-12-20); el programa de Qiskit
// se ejecutó con Qiskit 2.6.3. Las respuestas del cuestionario se comprobaron
// ejecutando cada fragmento con Qiskit 2.6.3.
// Sin temas adelantados: medición (3.14), shots e histogramas (3.15) y orden de los
// bits (3.9). El Estimator y los valores esperados solo se nombran (Módulo 7).

export default {
  id: 'medicion-simulacion-qiskit',
  title: 'Mediciones, shots, simulación e histogramas',
  lede: 'Un circuito solo produce resultados cuando se mide y se ejecuta. Esta lección explica cómo se conectan qubits y bits clásicos en Qiskit, qué simuladores hay, qué devuelve una ejecución y cómo leer los recuentos sin caer en la trampa del orden.',
  updated: '2026-12-20',
  essentials: [
    'qc.measure(q, b) guarda el resultado del qubit q en el bit clásico b; en la cadena de resultados, el bit 0 va a la derecha.',
    'Un Sampler ejecuta el circuito con los shots pedidos y devuelve recuentos: resultado.data.<registro>.get_counts().',
    'Para depurar se usa un simulador exacto; para simular más rápido o con ruido, Qiskit Aer. Con una semilla, los resultados se pueden reproducir.',
  ],

  context: {
    learn: 'Cómo se relacionan qubits, bits clásicos y cadenas de resultados en Qiskit; qué es una primitiva Sampler; la diferencia entre StatevectorSampler y Qiskit Aer; cómo se dibuja un histograma y para qué sirven las semillas.',
    why: 'Leer mal los resultados es el error más frecuente al empezar: confundir el orden de los bits, buscar los recuentos en el registro equivocado o tomar una fluctuación por un efecto. Además, saber qué simulador usar ahorra tiempo y dinero de QPU.',
    previous: 'En [[>medicion-cuantica|la lección 3.14]] vimos qué hace una medición; en [[>shots-histogramas|la 3.15]], shots e histogramas; en [[>varios-qubits|la 3.9]], el orden de los qubits; y en [[>primer-circuito|la 4.2]], una primera ejecución.',
    next: 'La lección 4.6 explora el estado completo (Statevector) y cómo comparar circuitos (Operator), algo que solo un simulador permite.',
  },

  objectives: [
    'Conectar qubits con bits clásicos y predecir las cadenas de resultados.',
    'Ejecutar circuitos con un Sampler y leer sus recuentos.',
    'Elegir entre un simulador exacto y Qiskit Aer, y usar semillas para reproducir resultados.',
  ],

  prerequisites: { lessons: ['multiqubit-qiskit', 'shots-histogramas'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En Qiskit, una ejecución se hace con una <b>[[primitiva|primitiva]]</b>: un objeto con una interfaz común, sea un simulador o una QPU. La que devuelve recuentos se llama <b>Sampler</b> («muestreador») [@qiskit-primitives]. Recibe una lista de circuitos y devuelve un resultado por circuito.' },
  ],

  levels: {
    comprender: {
      intro: 'De qubits a cadenas, qué devuelve una ejecución y qué simulador usar.',
      sections: [
        {
          id: 'qubits-y-bits',
          title: 'De qubits a bits, y de bits a cadenas',
          blocks: [
            { type: 'p', text: '<code>qc.measure(q, b)</code> mide el qubit <code>q</code> y guarda el resultado en el bit clásico <code>b</code>. La cadena de resultados se escribe con el bit 0 a la derecha, como en la lección 3.9 [@qiskit-bit-ordering]. Normalmente se mide cada qubit en el bit de su mismo número, pero no es obligatorio: si se cruzan, la cadena cambia aunque el estado sea el mismo.' },
            { type: 'p', text: 'Pon a prueba tu lectura del código. Cada fragmento es real y su respuesta se comprobó con Qiskit 2.6.3:' },
            { type: 'widget', id: 'code-quiz', options: { set: 'medicion' }, caption: 'Fíjate en qué bit clásico recibe cada qubit y en el nombre del registro.' },
          ],
        },
        {
          id: 'resultado',
          title: 'Qué devuelve una ejecución',
          blocks: [
            { type: 'p', text: 'La llamada típica es <code>sampler.run([qc], shots=1000).result()[0]</code>. Por partes:' },
            { type: 'list', items: [
              '<b><code>run([qc], shots=1000)</code></b> envía una lista de circuitos. Devuelve un trabajo (<i>job</i>), porque en una QPU real la ejecución puede tardar minutos en la cola (lección 2.5).',
              '<b><code>.result()</code></b> espera a que termine y devuelve un resultado por circuito; <code>[0]</code> toma el del primero.',
              '<b><code>.data.c</code> o <code>.data.meas</code></b> es el registro clásico, con el nombre que tenga: <code>c</code> si declaraste los bits, <code>meas</code> si usaste <code>measure_all()</code>.',
              '<b><code>.get_counts()</code></b> devuelve el diccionario de recuentos de la lección 3.15.',
            ] },
            { type: 'p', text: 'Para dibujarlo, <code>plot_histogram(counts)</code> (de <code>qiskit.visualization</code>) crea un histograma con matplotlib. Repite la ejecución con distintos shots para ver cuánto fluctúa:' },
            { type: 'widget', id: 'shots-histogram', options: { preset: 'Par de Bell' }, caption: 'El mismo histograma que dibujaría plot_histogram. Con pocos shots, el resultado cambia mucho de una ejecución a otra (lección 3.15).' },
          ],
        },
        {
          id: 'simuladores',
          title: 'Qué simulador usar',
          blocks: [
            { type: 'table', head: ['', 'StatevectorSampler', 'Qiskit Aer'], rows: [
              ['Dónde está', 'En el paquete qiskit', 'En el paquete qiskit-aer'],
              ['Qué calcula', 'El estado exacto y después sortea los shots', 'Lo mismo, mucho más rápido, y también con ruido'],
              ['Ruido', 'No', 'Sí, con modelos de ruido (lección 4.8)'],
              ['Para qué', 'Pruebas pequeñas y ejemplos de referencia', 'Circuitos más grandes y prever el efecto del ruido'],
            ], caption: 'Ambos se usan igual que una QPU, a través de una primitiva Sampler [@qiskit-primitives; @qiskit-aer-docs].' },
            { type: 'callout', kind: 'note', title: 'Semillas: resultados reproducibles', text: 'Los shots se sortean con números aleatorios. Con una semilla fija, como <code>StatevectorSampler(seed=1)</code> o <code>AerSimulator(seed_simulator=1)</code>, la misma ejecución da siempre los mismos recuentos. Es imprescindible para escribir pruebas automáticas y comparar versiones de un programa (Módulo 8). En una QPU real no hay semilla que valga: el azar es físico.' },
            { type: 'callout', kind: 'preview', title: 'La otra primitiva', text: 'Además del Sampler existe el <b>Estimator</b>, que no devuelve recuentos sino promedios de ciertas magnitudes calculadas a partir de muchas mediciones. Lo usan los algoritmos variacionales del Módulo 7.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'De la cadena de bits al número del estado base.',
      sections: [
        {
          id: 'cadena-numero',
          title: 'Cadenas, enteros y conexiones cruzadas',
          key: 'La cadena de resultados, leída en binario, es un número: el bit 0 vale 1, el bit 1 vale 2, el bit 2 vale 4… Si los qubits se miden en bits cruzados, el número cambia.',
          blocks: [
            { type: 'p', text: 'Ejemplo: tras una X en q0, medir q0 en el bit 0 da la cadena <code>01</code> (el número 1). Medirlo en el bit 1 da <code>10</code> (el número 2). El estado es el mismo; solo cambia dónde se guarda cada resultado. Qiskit ofrece <code>get_int_counts()</code> para obtener directamente los números.' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Medir con conexiones directas y cruzadas, y ver el efecto de los shots.',
      sections: [
        {
          id: 'python-medicion',
          title: 'Conexiones y shots',
          blocks: [
            { type: 'code', lang: 'python', file: 'medicion.py', code: `import random
from collections import Counter

random.seed(3)

def medir(valores, conexiones, shots):
    """valores[q] = valor del qubit q; conexiones[q] = bit clásico donde se guarda."""
    cadenas = []
    for _ in range(shots):
        bits = ["0"] * len(conexiones)
        for q, b in conexiones.items():
            bits[b] = str(valores[q])
        cadenas.append("".join(reversed(bits)))   # como Qiskit: el bit 0 va a la derecha
    return dict(Counter(cadenas))

valores = {0: 1, 1: 0}                           # tras una X en q0
print("directo", medir(valores, {0: 0, 1: 1}, 100))
print("cruzado", medir(valores, {0: 1, 1: 0}, 100))

# Un qubit en |+⟩: cada shot da 0 o 1 al azar.
for shots in [10, 100, 1000]:
    unos = sum(random.random() < 0.5 for _ in range(shots))
    print(f"{shots:5} shots: {{'0': {shots - unos}, '1': {unos}}}")`,
            output: `directo {'01': 100}
cruzado {'10': 100}
   10 shots: {'0': 4, '1': 6}
  100 shots: {'0': 60, '1': 40}
 1000 shots: {'0': 482, '1': 518}` },
            { type: 'list', items: [
              '<b><code>reversed(bits)</code></b> pone el bit 0 a la derecha, como en las cadenas de Qiskit.',
              '<b>Con 10 shots</b>, un 60 % de unos no dice nada; con 1000, la frecuencia ya se acerca al 50 % (lección 3.15).',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

directo = QuantumCircuit(2, 2)
directo.x(0)                     # q0 = 1, q1 = 0
directo.measure(0, 0)            # q0 → bit 0 (el de la derecha)
directo.measure(1, 1)

cruzado = QuantumCircuit(2, 2)
cruzado.x(0)
cruzado.measure(0, 1)            # q0 → bit 1 (el de la izquierda)
cruzado.measure(1, 0)

sampler = StatevectorSampler(seed=3)
for nombre, qc in [("directo", directo), ("cruzado", cruzado)]:
    resultado = sampler.run([qc], shots=100).result()[0]
    print(nombre, resultado.data.c.get_counts())</code></pre>Salida con Qiskit 2.6.3:<pre><samp>directo {'01': 100}
cruzado {'10': 100}</samp></pre>Para el histograma: <code>from qiskit.visualization import plot_histogram</code> y <code>plot_histogram(counts)</code>. Con Qiskit Aer, el simulador se crea con <code>AerSimulator(seed_simulator=1)</code> y se ejecuta con <code>sim.run(qc, shots=1000).result().get_counts()</code> [@qiskit-aer-docs].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«En la cadena 01, el primer carácter es el qubit 0».', reality: 'Es el bit clásico de mayor número. Con mediciones directas, el qubit 0 es el carácter de la derecha.' },
    { myth: '«Los recuentos están en resultado.data.counts».', reality: 'Están en el registro clásico, por su nombre: resultado.data.c o resultado.data.meas, y se obtienen con get_counts().' },
    { myth: '«Fijar la semilla hace el resultado más correcto».', reality: 'Solo lo hace reproducible. Con otra semilla saldrían otros recuentos igual de válidos.' },
  ],

  summary: [
    'qc.measure(q, b) guarda el qubit q en el bit b; las cadenas se escriben con el bit 0 a la derecha [@qiskit-bit-ordering].',
    'Un Sampler ejecuta circuitos con los shots pedidos: sampler.run([qc], shots).result()[0].data.<registro>.get_counts() [@qiskit-primitives].',
    'StatevectorSampler es exacto y sencillo; Qiskit Aer es más rápido y admite ruido [@qiskit-aer-docs]. Con semillas, los resultados son reproducibles.',
  ],

  exercises: [
    { level: 'comprender', question: 'Un circuito de 3 qubits tiene una X en q1 y se mide con <code>measure_all()</code>. ¿Qué cadena sale y en qué registro está?', answer: '<code>010</code>, en <code>resultado.data.meas</code>.' },
    { level: 'comprender', question: '¿Por qué una prueba automática de un programa cuántico debería fijar la semilla del simulador?', answer: 'Para que el resultado no cambie de una ejecución a otra: si la prueba falla, falla siempre, y se puede depurar. Sin semilla, una prueba con umbrales ajustados podría fallar de vez en cuando por puro azar.' },
    { level: 'matematico', question: 'Con conexiones cruzadas (q0 → bit 1, q1 → bit 0), el estado $|01\\rangle$ (q0 = 1) da la cadena <code>10</code>. ¿Qué número da get_int_counts()?', answer: 'La cadena 10 es el número 2.' },
    { level: 'implementar', question: 'Usa <code>medir</code> con tres qubits, valores q0 = 1, q1 = 1 y q2 = 0, y conexiones q0 → 2, q1 → 0, q2 → 1. ¿Qué cadena sale?', answer: '<pre><code class="language-python">print(medir({0: 1, 1: 1, 2: 0}, {0: 2, 1: 0, 2: 1}, 10))</code></pre>Bit 2 = 1 (de q0), bit 1 = 0 (de q2), bit 0 = 1 (de q1): <code>{\'101\': 10}</code>.' },
  ],

  references: [
    { key: 'qiskit-primitives', use: 'Primitivas Sampler y Estimator; estructura del resultado.' },
    { key: 'qiskit-bit-ordering', use: 'Orden de los bits en las cadenas de resultados.' },
    { key: 'qiskit-aer-docs', use: 'Simulador AerSimulator y semillas.' },
  ],

  related: ['medicion-cuantica', 'shots-histogramas', 'varios-qubits', 'primer-circuito', 'statevector-operadores'],
  next: 'statevector-operadores',
};
