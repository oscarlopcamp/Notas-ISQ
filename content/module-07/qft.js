// Lección 7.3 — Transformada cuántica de Fourier
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 (2026-12-24). El simulador usa
// src/utils/algorithms.js (mismo convenio que QFTGate). Se apoya en los números complejos y la
// fase (5.1), la fase relativa (3.6), la interferencia (3.8) y la amplificación (7.2).

export default {
  id: 'qft',
  title: 'Transformada cuántica de Fourier',
  lede: 'La transformada de Fourier descompone una señal en frecuencias: es la base de la compresión de audio y de imágenes. La versión cuántica hace lo mismo con las amplitudes de un registro, con muy pocas compuertas. No sirve para calcular transformadas más deprisa, pero es la pieza que permite detectar períodos, y con ella funcionan la estimación de fase y el algoritmo de Shor.',
  updated: '2026-12-24',
  essentials: [
    'La QFT convierte cada estado |x⟩ en una superposición de todos los estados, con amplitudes iguales y fases que avanzan x/N de vuelta de uno al siguiente.',
    'Si la entrada es periódica, con período r, la salida concentra la probabilidad en los múltiplos de N/r: medir revela el período.',
    'Con n qubits necesita del orden de n² compuertas; la FFT clásica, del orden de n·2^n operaciones. Pero el resultado no se puede leer entero: solo se mide una muestra.',
  ],

  context: {
    learn: 'Qué hace la QFT con un estado de la base y con un estado periódico, por qué revela períodos, cuántas compuertas necesita y por qué no acelera la transformada de Fourier clásica.',
    why: 'Los algoritmos con ventaja exponencial conocidos, como el de Shor, se basan en encontrar un período oculto, y la QFT es la herramienta que lo hace visible.',
    previous: 'En [[>numeros-complejos|la lección 5.1]] vimos las fases como giros en el plano complejo, y en [[>amplificacion-amplitudes|la 7.2]], otra forma de usar la interferencia.',
    next: 'La lección 7.4 combina la QFT con el retroceso de fase de la lección 7.1 para medir la fase de una compuerta: la estimación de fase.',
  },

  objectives: [
    'Describir qué hace la QFT con un estado |x⟩ en términos de fases.',
    'Explicar por qué una entrada periódica produce picos en los múltiplos de N/r.',
    'Comparar el coste de la QFT con el de la FFT y explicar por qué no la sustituye.',
    'Calcular la QFT en Python puro y aplicarla en Qiskit.',
  ],

  prerequisites: { lessons: ['numeros-complejos', 'amplificacion-amplitudes'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Una nota de piano y un acorde suenan distinto porque contienen frecuencias distintas. La transformada de Fourier pasa de la señal en el tiempo a la lista de frecuencias que la forman, y la <b>transformada rápida de Fourier</b> (FFT) lo calcula para N muestras con unas N·log N operaciones. La <b>[[qft|transformada cuántica de Fourier]]</b> (QFT) aplica esa misma transformación a las N = 2^n amplitudes de un registro de n qubits [@coppersmith1994; @shor1997].' },
  ],

  levels: {
    comprender: {
      intro: 'Fases que giran, períodos que se convierten en picos y lo que la QFT no hace.',
      sections: [
        {
          id: 'base',
          title: 'De un estado |x⟩ a fases que giran',
          blocks: [
            { type: 'p', text: 'Con 3 qubits hay 8 estados. La QFT lleva $|x\\rangle$ a una superposición de los 8, todos con la misma probabilidad (1/8) y con fases que avanzan <b>x/8 de vuelta</b> de un estado al siguiente. Con $|0\\rangle$, todas las fases son 0; con $|1\\rangle$, avanzan 1/8 de vuelta (45°); con $|2\\rangle$, un cuarto de vuelta. Es una «frecuencia» x: el número de vueltas completas que dan las fases a lo largo de los 8 estados.' },
            { type: 'p', text: 'Medir justo después daría cualquiera de los 8 resultados con un 12,5 %: toda la información está en las fases relativas (lección 3.6), invisibles para una medición directa. Por eso la QFT no se usa sola, sino como parte de un algoritmo que la aprovecha con interferencia.' },
          ],
        },
        {
          id: 'periodo',
          title: 'Una entrada periódica da picos',
          blocks: [
            { type: 'p', text: 'Ahora al revés: supongamos que el registro está en una superposición de estados que se repiten cada r, por ejemplo 1, 5 (período 4, empezando en 1). Tras la QFT, las contribuciones de los estados de la entrada se refuerzan en algunos resultados y se cancelan en otros. Si r divide a N, solo sobreviven los múltiplos de N/r: con período 4 y N = 8, los resultados 0, 2, 4 y 6, cada uno con un 25 %.' },
            { type: 'widget', id: 'qft-explorer', caption: 'Modo «Entrada |x⟩»: fases de la salida en vueltas. Modo «Entrada periódica»: probabilidades antes y después de la QFT.' },
            { type: 'list', items: [
              '<b>El punto de partida no importa</b> para las probabilidades: cambiar dónde empieza el patrón solo cambia las fases de la salida.',
              '<b>Medir revela el período</b>: el resultado es un múltiplo de N/r, y unos pocos resultados bastan para deducir r. Es exactamente lo que necesita el algoritmo de Shor (lección 7.10).',
              '<b>Si r no divide a N</b>, los picos no son exactos, pero la probabilidad se concentra cerca de los múltiplos de N/r. Con más qubits, la concentración mejora.',
            ] },
          ],
        },
        {
          id: 'coste',
          title: 'Pocas compuertas, pero no es una FFT más rápida',
          blocks: [
            { type: 'p', text: 'La QFT de n qubits se construye con n compuertas H, unas n²/2 rotaciones de fase controladas y algunos SWAP al final para invertir el orden de los qubits. Con 3 qubits: 3 H, 3 fases controladas y 1 SWAP. Si se omiten las rotaciones más pequeñas, que apenas cambian el resultado, el coste baja aún más [@coppersmith1994].' },
            { type: 'callout', kind: 'warning', title: 'No sustituye a la FFT', text: 'Una FFT clásica devuelve las N frecuencias. La QFT las deja en las amplitudes, que no se pueden leer: cada ejecución da un solo resultado al azar, y estimar las N amplitudes exigiría muchísimas ejecuciones. Además, cargar N datos clásicos en un registro cuántico también cuesta. La QFT es útil cuando basta con una muestra, como al buscar un período [@nielsen2010].' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'La fórmula de la QFT y un ejemplo.',
      sections: [
        {
          id: 'formula',
          title: 'Definición',
          key: 'La QFT es la transformada de Fourier discreta aplicada a las amplitudes: |x⟩ pasa a la suma de todos los |k⟩, cada uno con el factor e^(2πi·xk/N), dividido por √N.',
          blocks: [
            { type: 'math', tex: '\\text{QFT}\\,|x\\rangle = \\frac{1}{\\sqrt N}\\sum_{k=0}^{N-1} e^{2\\pi i\\, x k / N}\\,|k\\rangle' },
            { type: 'p', text: 'Ejemplo con N = 8 y x = 2: el factor de $|k\\rangle$ es $e^{2\\pi i \\cdot 2k/8} = e^{i\\pi k/2}$, es decir, 1, i, −1, −i, 1, i, −1, −i (lección 5.1). Las fases avanzan un cuarto de vuelta. Es el mismo convenio que usa <code>QFTGate</code> de Qiskit [@qiskit-qftgate].' },
            { deep: true, type: 'p', text: 'Con la entrada $\\tfrac{1}{\\sqrt m}\\sum_{j=0}^{m-1}|x_0 + jr\\rangle$ (con $N = mr$), la amplitud de $|k\\rangle$ es $\\tfrac{1}{\\sqrt{mN}}\\,e^{2\\pi i x_0 k/N}\\sum_j e^{2\\pi i\\, jrk/N}$. La suma es una suma geométrica: vale m si $rk/N$ es entero (k múltiplo de N/r) y 0 en otro caso. Por eso solo quedan los múltiplos de N/r, cada uno con probabilidad $m^2/(mN) = 1/r$, y el desfase $x_0$ solo aporta una fase. La QFT es unitaria; su inversa usa el exponente con signo negativo. La forma de producto, $\\text{QFT}|x\\rangle = \\bigotimes_{l}\\tfrac{1}{\\sqrt2}(|0\\rangle + e^{2\\pi i x/2^l}|1\\rangle)$, muestra que el resultado no está entrelazado si la entrada es un estado de la base, y lleva directamente al circuito de H y fases controladas [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'La QFT en Python puro y QFTGate en Qiskit.',
      sections: [
        {
          id: 'python-qft',
          title: 'Entradas periódicas de 8 amplitudes',
          blocks: [
            { type: 'code', lang: 'python', file: 'qft.py', code: `import cmath

def qft(x):
    N = len(x)
    return [sum(x[j] * cmath.exp(2j * cmath.pi * j * k / N) for j in range(N)) / N ** 0.5
            for k in range(N)]

N = 8
for r in [2, 4]:                          # período de la entrada
    for desfase in [0, 1]:                # dónde empieza el patrón
        x = [1.0 if j % r == desfase else 0.0 for j in range(N)]
        norma = sum(x) ** 0.5
        x = [a / norma for a in x]
        p = [round(abs(a) ** 2, 3) for a in qft(x)]
        print(f"período {r}, desde {desfase}: {p}")`,
            output: `período 2, desde 0: [0.5, 0.0, 0.0, 0.0, 0.5, 0.0, 0.0, 0.0]
período 2, desde 1: [0.5, 0.0, 0.0, 0.0, 0.5, 0.0, 0.0, 0.0]
período 4, desde 0: [0.25, 0.0, 0.25, 0.0, 0.25, 0.0, 0.25, 0.0]
período 4, desde 1: [0.25, 0.0, 0.25, 0.0, 0.25, 0.0, 0.25, 0.0]` },
            { type: 'list', items: [
              '<b><code>qft</code> es la fórmula del nivel 2</b> escrita tal cual: N² multiplicaciones, como una transformada de Fourier discreta sin optimizar.',
              '<b>Con período r salen r picos</b>, separados N/r: 2 picos separados 4, o 4 picos separados 2. El desfase no cambia las probabilidades.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.circuit.library import QFTGate
from qiskit.quantum_info import Statevector

qc = QuantumCircuit(3)
qc.x(0)
qc.h(2)                           # (|1⟩ + |5⟩)/√2: período 4, desde 1
qc.append(QFTGate(3), [0, 1, 2])
probs = Statevector(qc).probabilities_dict()
print({str(k): round(float(p), 3) for k, p in probs.items() if p > 1e-9})

solo_qft = QuantumCircuit(3)
solo_qft.append(QFTGate(3), [0, 1, 2])
print(dict(solo_qft.decompose().count_ops()))</code></pre>Salida con Qiskit 2.6.3:<pre><samp>{'000': 0.25, '010': 0.25, '100': 0.25, '110': 0.25}
{'h': 3, 'cp': 3, 'swap': 1}</samp></pre>La X en q0 y la H en q2 preparan $(|1\\rangle + |5\\rangle)/\\sqrt2$, porque 5 es 101. La segunda línea cuenta las compuertas de la QFT de 3 qubits: 3 H, 3 fases controladas (<code>cp</code>) y 1 SWAP [@qiskit-qftgate].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«La QFT calcula la transformada de Fourier exponencialmente más rápido que la FFT».', reality: 'Usa muchas menos compuertas, pero el resultado queda en amplitudes que no se pueden leer. Solo es útil cuando basta con muestrear [@nielsen2010].' },
    { myth: '«Tras la QFT de un estado |x⟩, medir revela x».', reality: 'Todos los resultados tienen la misma probabilidad. x está en las fases; para leerlo hay que deshacer la transformación con la QFT inversa.' },
    { myth: '«El punto de partida de un patrón periódico cambia los picos».', reality: 'Solo cambia sus fases. Las probabilidades dependen únicamente del período.' },
  ],

  summary: [
    'La QFT es la transformada de Fourier discreta de las amplitudes: |x⟩ pasa a una superposición con fases que avanzan x/N de vuelta [@coppersmith1994].',
    'Una entrada con período r da picos en los múltiplos de N/r: medir revela el período.',
    'Necesita del orden de n² compuertas con n qubits, pero no sustituye a la FFT, porque las amplitudes no se pueden leer.',
    'En Qiskit es QFTGate, con el mismo convenio de signos [@qiskit-qftgate].',
  ],

  exercises: [
    { level: 'comprender', question: 'Con N = 8, ¿cuánto avanzan las fases de la salida para la entrada |4⟩? ¿Y para |7⟩?', answer: 'Con |4⟩, media vuelta: las fases alternan 1, −1, 1, −1… Con |7⟩, 7/8 de vuelta, que equivale a retroceder 1/8 en cada paso.' },
    { level: 'comprender', question: 'Una entrada de 16 amplitudes tiene período 4. ¿Qué resultados pueden salir tras la QFT y con qué probabilidad?', answer: 'Los múltiplos de 16/4 = 4: 0, 4, 8 y 12, con un 25 % cada uno.' },
    { level: 'matematico', question: 'Escribe la salida de la QFT de |1⟩ con N = 4.', answer: '$\\tfrac12(|0\\rangle + i|1\\rangle - |2\\rangle - i|3\\rangle)$: la fase avanza un cuarto de vuelta en cada paso.' },
    { level: 'implementar', question: 'Añade a <code>qft.py</code> el período 3 con N = 8. ¿Qué probabilidades salen?', answer: 'Con desfase 0 (entradas 0, 3, 6) ya no hay ceros exactos: la probabilidad se concentra cerca de 0, 8/3 ≈ 2,7 y 16/3 ≈ 5,3, es decir, en 0 (37,5 %), 3 y 5 (24,3 % cada uno); el resto se reparte entre los demás resultados (entre 0,7 % y 4,2 %).' },
  ],

  references: [
    { key: 'coppersmith1994', use: 'Transformada de Fourier cuántica aproximada y su circuito.' },
    { key: 'shor1997', use: 'Uso de la QFT para encontrar períodos.' },
    { key: 'nielsen2010', use: 'Definición, forma de producto, circuito y limitaciones.' },
    { key: 'qiskit-qftgate', use: 'QFTGate: convenio de signos.' },
  ],

  related: ['estimacion-fase', 'shor-circuito', 'numeros-complejos', 'fase-relativa', 'amplificacion-amplitudes'],
  next: 'estimacion-fase',
};
