// Lección 4.8 — Modelos de ruido
// Salida de código obtenida con CPython 3.14 (2026-12-20); el programa de Qiskit
// se ejecutó con Qiskit 2.6.3 y Qiskit Aer 0.18.4. Las respuestas del cuestionario
// se comprobaron con esas mismas versiones.
// Sin temas adelantados: tipos de error, T1 y T2 (3.16), errores X, Y y Z (3.12),
// simuladores frente a hardware (3.19). Los canales de ruido como matrices de
// densidad quedan para el Módulo 5.

export default {
  id: 'ruido-qiskit',
  title: 'Modelos de ruido',
  lede: 'Antes de gastar tiempo de QPU conviene saber cuánto estropeará el ruido un resultado. Qiskit Aer permite añadir a la simulación errores de compuertas, de lectura y de decoherencia, o copiar los de un equipo concreto. Esta lección construye un modelo de ruido y lo compara con la simulación ideal.',
  updated: '2026-12-20',
  essentials: [
    'Un NoiseModel de Qiskit Aer describe qué errores se añaden y a qué compuertas: por ejemplo, un 2 % en cada CNOT y un 3 % al leer cada bit.',
    'Con ruido aparecen resultados imposibles en teoría, como 001 en un estado GHZ: su frecuencia mide cuánto se aleja el equipo del ideal.',
    'AerSimulator.from_backend(equipo) copia el ruido de un equipo a partir de su calibración. Es una aproximación: el hardware real siempre es algo distinto.',
  ],

  context: {
    learn: 'Cómo se construye un modelo de ruido con Qiskit Aer (errores de compuertas, de lectura y de relajación), cómo se compara una simulación con ruido con la ideal y cómo copiar el ruido de un equipo real.',
    why: 'Los modelos de ruido permiten decidir, antes de ejecutar en hardware, si un circuito es demasiado largo, qué optimización compensa o qué técnica de mitigación probar. Son la herramienta central del paso «simulador con ruido» del flujo de trabajo de la lección 3.19.',
    previous: 'En [[>ruido-decoherencia|la lección 3.16]] vimos los tipos de error y los tiempos T1 y T2; en [[>sistemas-de-control|la 3.19]], la diferencia entre simulador y hardware; y en [[>transpilacion-hardware|la 4.7]], que el circuito ejecutado es el transpilado.',
    next: 'Con esta lección termina el Módulo 4. El Módulo 5 formaliza con matemáticas lo que hemos visto y programado: números complejos, vectores, matrices y producto tensorial.',
  },

  objectives: [
    'Construir un modelo de ruido con errores de compuertas y de lectura.',
    'Comparar una simulación ideal con una ruidosa e interpretar las diferencias.',
    'Explicar qué hace AerSimulator.from_backend y cuáles son sus límites.',
  ],

  prerequisites: { lessons: ['transpilacion-hardware', 'ruido-decoherencia'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Un <b>[[modelo-de-ruido|modelo de ruido]]</b> es una lista de errores que el simulador inserta mientras ejecuta el circuito: tras tal compuerta, con tal probabilidad, ocurre tal error. Qiskit Aer lo construye con la clase <code>NoiseModel</code> [@qiskit-noise-models].' },
  ],

  levels: {
    comprender: {
      intro: 'Los ingredientes de un modelo de ruido, cómo se leen sus efectos y cómo copiar un equipo real.',
      sections: [
        {
          id: 'ingredientes',
          title: 'Los ingredientes de un modelo',
          blocks: [
            { type: 'table', head: ['Error', 'En Qiskit Aer', 'Qué representa'], mono: [1], rows: [
              ['Despolarizante', 'depolarizing_error(p, n)', 'Con probabilidad p, la compuerta de n qubits «se estropea» y deja un estado al azar: errores X, Y y Z mezclados (lección 3.12)'],
              ['De lectura', 'ReadoutError([[0.97, 0.03], [0.03, 0.97]])', 'Leer 1 cuando era 0, o al revés (lección 3.16); cada fila es un valor real y cada columna, lo que se lee'],
              ['Relajación térmica', 'thermal_relaxation_error(T1, T2, tiempo)', 'La decoherencia de la lección 3.16 durante el tiempo que dura una compuerta'],
            ], caption: 'Se añaden con add_all_qubit_quantum_error(error, ["cx"]) o add_all_qubit_readout_error(error) [@qiskit-noise-models].' },
            { type: 'p', text: 'Lee los fragmentos y predice su efecto:' },
            { type: 'widget', id: 'code-quiz', options: { set: 'ruido' }, caption: 'Respuestas comprobadas con Qiskit Aer 0.18.4.' },
          ],
        },
        {
          id: 'comparar',
          title: 'Comparar con la simulación ideal',
          blocks: [
            { type: 'p', text: 'La forma más directa de ver el ruido es ejecutar el mismo circuito con y sin el modelo, y comparar los histogramas. En un estado GHZ o de Bell es muy visible: idealmente solo salen todo ceros y todo unos, así que cualquier otra cadena es ruido.' },
            { type: 'widget', id: 'shots-histogram', options: { noise: true, preset: 'GHZ de 3 qubits' }, caption: 'Modelo simplificado del navegador, parecido al de Aer: un error de compuerta deja una cadena al azar y cada bit se lee mal con una pequeña probabilidad. Activa y desactiva el ruido y compara.' },
            { type: 'list', items: [
              '<b>Las cadenas «imposibles» informan del ruido.</b> En el ejemplo de Aer de más abajo, 109 de 1000 shots dieron algo distinto de 000 y 111.',
              '<b>Más compuertas, más ruido.</b> Un GHZ de 10 qubits tiene 9 CNOT: el error se acumula (lección 2.6).',
              '<b>No todo el ruido afecta igual.</b> Un error de fase justo antes de medir no cambia el histograma; uno de lectura, sí.',
            ] },
          ],
        },
        {
          id: 'equipo-real',
          title: 'Copiar el ruido de un equipo',
          blocks: [
            { type: 'p', text: 'En lugar de inventar los números, se pueden tomar de la calibración de un equipo: <code>AerSimulator.from_backend(backend)</code> crea un simulador con sus compuertas nativas, su conectividad y un modelo de ruido basado en sus tasas de error, T1 y T2 [@qiskit-aer-docs]. Combinado con transpile() (lección 4.7), da una buena primera estimación de lo que se obtendrá en ese hardware.' },
            { type: 'callout', kind: 'model', status: 'simplificacion', text: 'Todo modelo de ruido es una aproximación. Supone errores independientes y estables, pero los equipos reales tienen errores correlacionados, interferencias entre qubits vecinos y calibraciones que cambian de un día a otro (lección 3.16). Un modelo sirve para comparar alternativas y detectar circuitos inviables, no para predecir un resultado exacto.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Cuántos shots «imposibles» cabe esperar solo por la lectura.',
      sections: [
        {
          id: 'lectura',
          title: 'Errores de lectura en un registro',
          key: 'Si cada bit se lee mal con probabilidad m, una cadena de n bits se lee bien con probabilidad (1 − m)ⁿ. Con 3 bits y un 3 %, falla algún bit en más del 8 % de los shots.',
          blocks: [
            { type: 'p', text: 'Ejemplo: $1 - 0{,}97^3 \\approx 0{,}087$. En un GHZ de 3 qubits medido 1000 veces, solo por la lectura cabe esperar unas 87 cadenas distintas de 000 y 111. Los errores de las CNOT añaden más.' },
            { deep: true, type: 'p', text: 'Un error despolarizante de probabilidad $p$ sobre $n$ qubits sustituye el estado por la mezcla uniforme con probabilidad $p$. Se describe con matrices de densidad y canales cuánticos, que se estudian en el Módulo 5 [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Un estado GHZ con errores de inversión de bit, en Python puro, y el mismo experimento con Qiskit Aer.',
      sections: [
        {
          id: 'python-ruido',
          title: 'GHZ ideal frente a ruidoso',
          blocks: [
            { type: 'code', lang: 'python', file: 'ruido.py', code: `import random
from collections import Counter

random.seed(1)

def invertir(valor):
    return 1 - valor

def ghz_con_ruido(p_cx, p_lectura):
    """GHZ de 3 qubits con errores de inversión de bit (modelo simplificado)."""
    q = [random.randint(0, 1), 0, 0]     # tras H, q0 vale 0 o 1 (las dos ramas del estado)
    for objetivo in (1, 2):              # CNOT de q0 a q1 y de q0 a q2
        if q[0] == 1:
            q[objetivo] = invertir(q[objetivo])
        if random.random() < p_cx:       # la CNOT falla: invierte uno de sus dos qubits
            k = random.choice([0, objetivo])
            q[k] = invertir(q[k])
    leidos = [invertir(b) if random.random() < p_lectura else b for b in q]
    return "".join(str(b) for b in reversed(leidos))   # q0 a la derecha

for nombre, p_cx, p_lectura in [("ideal", 0, 0), ("con ruido", 0.02, 0.03)]:
    counts = Counter(ghz_con_ruido(p_cx, p_lectura) for _ in range(1000))
    print(f"{nombre:9}", dict(sorted(counts.items())))`,
            output: `ideal     {'000': 489, '111': 511}
con ruido {'000': 453, '001': 15, '010': 23, '011': 16, '100': 27, '101': 24, '110': 17, '111': 425}` },
            { type: 'list', items: [
              '<b>El modelo solo tiene errores de inversión de bit (X)</b>, y por eso basta con seguir el valor de cada qubit en cada una de las dos ramas del estado. Un error en q0 se propaga a q2 a través de la segunda CNOT.',
              '<b>Es más sencillo que el de Aer</b>, que usa errores despolarizantes (X, Y y Z), pero los dos histogramas se parecen mucho: compáralos con el de abajo.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit Aer (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, ReadoutError, depolarizing_error

ruido = NoiseModel()
ruido.add_all_qubit_quantum_error(depolarizing_error(0.02, 2), ["cx"])       # 2 % en cada CNOT
ruido.add_all_qubit_readout_error(ReadoutError([[0.97, 0.03], [0.03, 0.97]]))  # 3 % de lectura

qc = QuantumCircuit(3)
qc.h(0)
qc.cx(0, 1)
qc.cx(0, 2)
qc.measure_all()

for nombre, sim in [("ideal", AerSimulator(seed_simulator=1)),
                    ("con ruido", AerSimulator(noise_model=ruido, seed_simulator=1))]:
    counts = sim.run(qc, shots=1000).result().get_counts()
    print(f"{nombre:9}", dict(sorted(counts.items())))</code></pre>Salida con Qiskit 2.6.3 y Qiskit Aer 0.18.4:<pre><samp>ideal     {'000': 488, '111': 512}
con ruido {'000': 429, '001': 14, '010': 20, '011': 17, '100': 20, '101': 21, '110': 17, '111': 462}</samp></pre>Para copiar el ruido de un equipo: <code>sim = AerSimulator.from_backend(backend)</code> y ejecutar <code>transpile(qc, sim)</code> [@qiskit-noise-models; @qiskit-aer-docs].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Si funciona en el simulador con ruido, funcionará igual en el hardware».', reality: 'El modelo es una aproximación con errores independientes y estables. El hardware tiene errores correlacionados y deriva de calibración.' },
    { myth: '«Los errores de lectura son menos importantes que los de compuertas».', reality: 'En circuitos cortos suelen ser la mayor fuente de error, y afectan a cada bit de cada shot.' },
    { myth: '«Con un modelo de ruido se puede calcular el resultado exacto del hardware».', reality: 'Sirve para comparar alternativas y descartar circuitos inviables, no para predecir recuentos concretos.' },
  ],

  summary: [
    'NoiseModel de Qiskit Aer añade errores despolarizantes, de lectura o de relajación térmica a compuertas concretas [@qiskit-noise-models].',
    'Comparar la simulación ideal con la ruidosa muestra el efecto del ruido; las cadenas imposibles en teoría lo hacen visible.',
    'AerSimulator.from_backend copia el ruido de un equipo a partir de su calibración: una aproximación útil, no una predicción exacta [@qiskit-aer-docs].',
  ],

  exercises: [
    { level: 'comprender', question: 'Un GHZ de 3 qubits en hardware da un 20 % de cadenas distintas de 000 y 111, y tu modelo de ruido predice un 9 %. ¿Qué podría explicar la diferencia?', answer: 'Errores que el modelo no incluye o subestima: decoherencia durante el circuito, interferencias entre vecinos, una calibración distinta de la del modelo o SWAP añadidos por el enrutado (lección 4.7) que el modelo no tuvo en cuenta.' },
    { level: 'comprender', question: '¿Qué ventaja tiene usar AerSimulator.from_backend frente a inventar un modelo con números propios?', answer: 'Usa las compuertas nativas, la conectividad y las tasas de error medidas de ese equipo, así que el circuito transpilado y su ruido se parecen mucho más a lo que ocurrirá en él.' },
    { level: 'matematico', question: 'Con un 2 % de error de lectura por bit, ¿qué fracción de shots tiene algún bit mal leído en un registro de 5 bits?', answer: '$1 - 0{,}98^5 \\approx 0{,}096$: casi un 10 %.' },
    { level: 'implementar', question: 'Cambia <code>ruido.py</code> para que solo haya errores de lectura (p_cx = 0) con un 5 %. ¿Cuántas cadenas distintas de 000 y 111 esperas, aproximadamente?', answer: 'Basta con <code>("solo lectura", 0, 0.05)</code>. Se esperan unas $1000 \\cdot (1 - 0{,}95^3) \\approx 143$ cadenas con algún bit mal leído.' },
  ],

  references: [
    { key: 'qiskit-noise-models', use: 'NoiseModel, errores despolarizantes, de lectura y de relajación térmica.' },
    { key: 'qiskit-aer-docs', use: 'AerSimulator y AerSimulator.from_backend.' },
    { key: 'nielsen2010', use: 'Canales de ruido y error despolarizante.' },
  ],

  related: ['ruido-decoherencia', 'sistemas-de-control', 'transpilacion-hardware', 'qubits-logicos', 'pruebas-cuanticas'],
  next: 'numeros-complejos',
};
