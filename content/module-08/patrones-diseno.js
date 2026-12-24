// Lección 8.5 — Patrones de diseño cuánticos
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 (2026-12-24). Se apoya en los
// módulos 6 y 7 (cada patrón es una idea ya vista) y en el diseño de componentes (8.4).

export default {
  id: 'patrones-diseno',
  title: 'Patrones de diseño cuánticos',
  lede: 'Los algoritmos de los Módulos 6 y 7 repiten las mismas piezas: superposición uniforme, oráculo, retroceso de fase, amplificación, bucle variacional. Darles nombre y describir cuándo usarlas convierte la experiencia en patrones reutilizables. Los más importantes para un ingeniero son los de codificación de datos, porque deciden cuántos qubits y compuertas cuesta cargar la entrada.',
  updated: '2026-12-24',
  essentials: [
    'Un patrón describe un problema recurrente, su contexto y una solución probada. En computación cuántica hay un lenguaje de patrones para algoritmos y otro para codificar datos.',
    'Codificación en la base: un qubit por bit, sin superposición. En ángulos: un qubit por valor y una rotación cada uno, con un circuito poco profundo.',
    'Codificación en amplitudes: log₂ N qubits para N valores, pero del orden de N compuertas para preparar el estado. Cargar los datos puede anular la ventaja del algoritmo.',
    'Patrones híbridos: bucle variacional, división del problema y arranque en caliente con una solución clásica.',
  ],

  context: {
    learn: 'Qué es un patrón de diseño en computación cuántica, los patrones de algoritmo que ya conoces con su nombre, los patrones de codificación de datos con su coste y los patrones híbridos.',
    why: 'Los patrones son vocabulario común: permiten discutir un diseño en una frase («codificación en ángulos con bucle variacional») y evitar errores conocidos, como elegir una codificación cuya preparación cuesta más que el algoritmo.',
    previous: 'En [[>diseno-modelado|la lección 8.4]] separamos la codificación del resto del componente; en [[>amplificacion-amplitudes|la 7.2]] y [[>programas-hibridos|la 7.13]] usamos varios de estos patrones sin nombrarlos.',
    next: 'La lección 8.6 pasa de los componentes a la arquitectura: cómo se conectan las partes clásica y cuántica de un sistema y por dónde fluyen los datos.',
  },

  objectives: [
    'Reconocer los patrones de algoritmo vistos en los Módulos 6 y 7.',
    'Comparar las codificaciones en la base, en ángulos y en amplitudes por qubits y compuertas.',
    'Elegir una codificación según el tamaño de los datos y el hardware.',
    'Describir los patrones híbridos más habituales.',
  ],

  prerequisites: { lessons: ['diseno-modelado', 'programas-hibridos'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En 2019, Frank Leymann propuso un lenguaje de patrones para algoritmos cuánticos, al estilo de los patrones de diseño del software clásico: cada patrón con un nombre, el problema que resuelve, el contexto y la solución [@leymann2019]. Después se añadieron patrones específicos para <b>[[codificacion-de-datos|codificar datos]]</b> [@weigold2021].' },
  ],

  levels: {
    comprender: {
      intro: 'Patrones de algoritmo, de codificación e híbridos.',
      sections: [
        {
          id: 'algoritmos',
          title: 'Patrones que ya conoces',
          blocks: [
            { type: 'table', head: ['Patrón', 'Problema que resuelve', 'Dónde lo vimos'], rows: [
              ['Superposición uniforme', 'Representar todas las entradas a la vez', '7.1 (H en todos los qubits)'],
              ['Oráculo', 'Usar una función como caja negra dentro de un circuito', '7.1, 7.6'],
              ['Retroceso de fase', 'Llevar información de un registro a la fase de otro', '7.1, 7.4'],
              ['Amplificación de amplitudes', 'Aumentar la probabilidad de las respuestas buscadas', '7.2'],
              ['Estimación de fase', 'Medir el autovalor de una compuerta', '7.4, 7.10'],
              ['Desentrelazar o «descalcular»', 'Devolver los qubits auxiliares a su estado inicial', '7.1 (el auxiliar en |−⟩ queda igual)'],
            ] },
          ],
        },
        {
          id: 'codificacion',
          title: 'Patrones de codificación de datos',
          blocks: [
            { type: 'p', text: 'Muchos algoritmos con aceleración teórica suponen que los datos se cargan de forma eficiente. Pero el coste de cargarlos depende de la codificación y de los propios datos, y a veces es exponencial: destruye la ventaja [@weigold2021].' },
            { type: 'widget', id: 'encoding-patterns', caption: 'Los mismos datos con tres patrones de codificación. Las CNOT de la codificación en amplitudes se midieron con StatePreparation de Qiskit 2.6.3, transpilado.' },
            { type: 'table', head: ['Codificación', 'Qubits para N valores', 'Compuertas', 'Cuándo usarla'], rows: [
              ['En la base', 'N × bits por valor', 'Una X por bit a 1', 'Entradas discretas para algoritmos aritméticos u oráculos'],
              ['En ángulos', 'N', 'Una rotación por valor', 'Pocos valores, circuitos poco profundos (algoritmos variacionales, aprendizaje)'],
              ['En amplitudes', 'log₂ N', 'Del orden de N', 'Muchos valores y pocos qubits, si el algoritmo compensa el coste de preparar el estado'],
            ] },
          ],
        },
        {
          id: 'hibridos',
          title: 'Patrones híbridos',
          blocks: [
            { type: 'list', items: [
              '<b>Bucle variacional:</b> un circuito parametrizado evaluado por la QPU y optimizado por la computadora clásica (lección 7.13).',
              '<b>División del problema:</b> la computadora clásica parte un problema grande en subproblemas que caben en la QPU y combina los resultados (el escenario de la lección 8.2).',
              '<b>Arranque en caliente:</b> los parámetros iniciales salen de una solución clásica aproximada, en lugar de al azar.',
              '<b>Posprocesamiento clásico:</b> la QPU da candidatos y la computadora clásica los comprueba o los mejora, como en Shor con las fracciones continuas (lección 7.10).',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'El coste de la codificación en amplitudes.',
      sections: [
        {
          id: 'amplitudes',
          title: 'Por qué preparar un estado cuesta del orden de N',
          key: 'Un estado de n qubits con amplitudes arbitrarias tiene 2ⁿ = N números independientes. Cada compuerta fija unos pocos, así que en general hacen falta del orden de N compuertas.',
          blocks: [
            { type: 'math', tex: '|\\psi\\rangle = \\frac{1}{\\|x\\|}\\sum_{i=0}^{N-1} x_i\\,|i\\rangle, \\qquad n = \\lceil\\log_2 N\\rceil' },
            { type: 'p', text: 'Ejemplo: con 8 valores bastan 3 qubits, y Qiskit prepara el estado con 4 CNOT; con 32 valores, 5 qubits y 26 CNOT. El número de qubits crece como log₂ N, pero las compuertas, como N.' },
            { deep: true, type: 'p', text: 'Contar parámetros da la cota: un estado de n qubits tiene $2^{n+1} - 2$ parámetros reales (amplitudes complejas, menos la normalización y la fase global), y cada compuerta de uno o dos qubits aporta un número fijo de ellos. Existen datos con estructura (por ejemplo, distribuciones que se pueden integrar de forma eficiente) que se cargan con menos compuertas, y propuestas de memorias cuánticas de acceso aleatorio, pero no resuelven el caso general [@weigold2021; @aaronson2015].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'El coste de cada codificación en Python y en Qiskit.',
      sections: [
        {
          id: 'python-codificaciones',
          title: 'Qubits por codificación',
          blocks: [
            { type: 'code', lang: 'python', file: 'codificaciones.py', code: `import math

datos = [5, 1, 3, 7, 2, 9, 4, 6]               # 8 enteros de 4 bits

def base(datos, bits=4):                        # un qubit por bit
    return len(datos) * bits

def angulos(datos):                             # un qubit por valor
    return len(datos)

def amplitudes(datos):                          # log2(N) qubits
    return math.ceil(math.log2(len(datos)))

print(f"base:       {base(datos):2} qubits, una X por cada bit a 1")
print(f"ángulos:    {angulos(datos):2} qubits, una rotación por valor")
print(f"amplitudes: {amplitudes(datos):2} qubits, del orden de N compuertas")
norma = math.sqrt(sum(x * x for x in datos))
print("probabilidades en amplitudes:", [round((x / norma) ** 2, 3) for x in datos])`,
            output: `base:       32 qubits, una X por cada bit a 1
ángulos:     8 qubits, una rotación por valor
amplitudes:  3 qubits, del orden de N compuertas
probabilidades en amplitudes: [0.113, 0.005, 0.041, 0.222, 0.018, 0.367, 0.072, 0.163]` },
            { type: 'list', items: [
              '<b>En amplitudes, medir da una muestra</b>: el valor 9 sale un 36,7 % de las veces. Recuperar los 8 valores exigiría muchísimos shots.',
              '<b>La codificación es una decisión de diseño</b>: el algoritmo posterior debe aprovechar la forma en que están los datos.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">import math
from qiskit import QuantumCircuit, transpile
from qiskit.circuit.library import StatePreparation

datos = [0.5, 0.1, 0.3, 0.7, 0.2, 0.9, 0.4, 0.6]          # 8 valores
norma = math.sqrt(sum(x * x for x in datos))
amplitudes = [x / norma for x in datos]

qc = QuantumCircuit(3)                                      # codificación en amplitudes: 3 qubits
qc.append(StatePreparation(amplitudes), range(3))
nativo = transpile(qc, basis_gates=["rz", "sx", "x", "cx"], optimization_level=1, seed_transpiler=1)
print("amplitudes:", dict(nativo.count_ops()), "profundidad", nativo.depth())

qc2 = QuantumCircuit(8)                                     # codificación en ángulos: 8 qubits
for q, x in enumerate(datos):
    qc2.ry(math.pi * x, q)
nativo2 = transpile(qc2, basis_gates=["rz", "sx", "x", "cx"], optimization_level=1, seed_transpiler=1)
print("ángulos:   ", dict(nativo2.count_ops()), "profundidad", nativo2.depth())</code></pre>Salida con Qiskit 2.6.3:<pre><samp>amplitudes: {'rz': 11, 'sx': 6, 'cx': 4, 'x': 2} profundidad 17
ángulos:    {'rz': 16, 'sx': 15} profundidad 4</samp></pre>La codificación en amplitudes usa 3 qubits, pero necesita CNOT y una profundidad de 17; la de ángulos, 8 qubits sin ninguna compuerta de dos qubits y profundidad 4. Con ruido, la profundidad y las CNOT pesan mucho (lección 8.2).` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Con n qubits se cargan 2ⁿ datos gratis».', reality: 'Caben en las amplitudes, pero preparar ese estado cuesta del orden de 2ⁿ compuertas, y medirlo solo da una muestra [@weigold2021].' },
    { myth: '«La codificación en amplitudes siempre es mejor porque usa menos qubits».', reality: 'Usa menos qubits, pero más compuertas y más profundidad; en hardware ruidoso puede ser peor que la de ángulos.' },
    { myth: '«Los patrones cuánticos son un catálogo cerrado».', reality: 'Es un lenguaje en crecimiento, que se amplía con nuevos patrones de codificación, de ejecución y de arquitectura [@leymann2019; @weigold2021].' },
  ],

  summary: [
    'Los patrones dan nombre a soluciones recurrentes: superposición, oráculo, retroceso de fase, amplificación, estimación de fase [@leymann2019].',
    'Codificación en la base, en ángulos y en amplitudes: un intercambio entre qubits y compuertas [@weigold2021].',
    'Cargar datos en amplitudes cuesta del orden de N compuertas y puede anular la ventaja.',
    'Patrones híbridos: bucle variacional, división del problema, arranque en caliente y posprocesamiento clásico.',
  ],

  exercises: [
    { level: 'comprender', question: 'Tienes 1024 valores y una QPU de 20 qubits con mucho ruido. ¿Qué codificación descartas primero?', answer: 'La de ángulos necesita 1024 qubits y la de la base aún más: no caben. La de amplitudes cabe (10 qubits), pero necesita del orden de 1000 compuertas, demasiadas con mucho ruido. Probablemente hay que reducir los datos antes.' },
    { level: 'comprender', question: '¿Qué patrón de algoritmo usa la estimación de fase para llevar la fase de U al registro de conteo?', answer: 'El retroceso de fase (lección 7.4).' },
    { level: 'matematico', question: '¿Cuántos qubits necesita la codificación en amplitudes de 1 000 000 de valores?', answer: '⌈log₂ 10⁶⌉ = 20 qubits.' },
    { level: 'implementar', question: 'Cambia en <code>codificaciones.py</code> los datos a 1000 enteros de 10 bits. ¿Qué imprime para cada patrón?', answer: 'Base: 10 000 qubits; ángulos: 1000; amplitudes: ⌈log₂ 1000⌉ = 10.' },
  ],

  references: [
    { key: 'leymann2019', use: 'Lenguaje de patrones para algoritmos cuánticos.' },
    { key: 'weigold2021', use: 'Patrones de codificación de datos y su coste.' },
    { key: 'aaronson2015', use: 'El coste de cargar datos clásicos.' },
  ],

  related: ['diseno-modelado', 'arquitecturas-hibridas', 'amplificacion-amplitudes', 'programas-hibridos', 'estimacion-fase'],
  next: 'arquitecturas-hibridas',
};
