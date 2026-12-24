// Lección 7.4 — Estimación de fase
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 (2026-12-24). El simulador usa
// src/utils/algorithms.js. Se apoya en autovalores y autovectores (5.7), la compuerta de fase
// y T (3.12, 4.3), el retroceso de fase (7.1) y la QFT (7.3).

export default {
  id: 'estimacion-fase',
  title: 'Estimación de fase',
  lede: 'Una compuerta deja algunos estados igual salvo una fase: son sus autovectores, y esa fase es su autovalor. La estimación de fase la mide con tantos bits de precisión como qubits de conteo se usen. Es una de las piezas más importantes del módulo: con ella se construye el algoritmo de Shor y muchos algoritmos de simulación química.',
  updated: '2026-12-24',
  essentials: [
    'Si U|u⟩ = e^(2πiφ)|u⟩, la estimación de fase devuelve un número k de t bits tal que k/2^t ≈ φ.',
    'Cada qubit de conteo controla una potencia U, U², U⁴…; el retroceso de fase escribe en él la fase multiplicada por 1, 2, 4… La QFT inversa convierte esas fases en el número k.',
    'Si φ es exactamente k/2^t, el resultado es seguro. Si no, sale lo más probable el valor más cercano, y cada qubit de conteo más duplica la precisión.',
  ],

  context: {
    learn: 'Qué problema resuelve la estimación de fase, cómo el retroceso de fase y la QFT inversa la hacen posible, qué precisión se obtiene con t qubits y cómo se construye en Qiskit.',
    why: 'Encontrar autovalores es encontrar energías en química y períodos en aritmética. La estimación de fase es la herramienta que convierte esas preguntas en mediciones, y el algoritmo de Shor es, en el fondo, una estimación de fase.',
    previous: 'En [[>autovalores|la lección 5.7]] vimos autovalores y autovectores; en [[>que-es-algoritmo-cuantico|la 7.1]], el retroceso de fase; y en [[>qft|la 7.3]], la QFT.',
    next: 'La unidad de Grover (lecciones 7.5 a 7.7) aplica la amplificación de amplitudes a la búsqueda. La estimación de fase vuelve en la lección 7.10, dentro de Shor.',
  },

  objectives: [
    'Enunciar el problema de la estimación de fase.',
    'Explicar el papel de las potencias controladas de U y de la QFT inversa.',
    'Relacionar el número de qubits de conteo con la precisión.',
    'Simular la estimación de fase en Python puro y construir el circuito en Qiskit.',
  ],

  prerequisites: { lessons: ['autovalores', 'qft'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'La compuerta T deja $|0\\rangle$ igual y multiplica $|1\\rangle$ por $e^{i\\pi/4}$, un octavo de vuelta (lección 3.12). Decimos que $|1\\rangle$ es un autovector de T con fase φ = 1/8, medida en vueltas. La <b>[[estimacion-de-fase|estimación de fase]]</b> responde a la pregunta inversa: dada una compuerta U y un autovector suyo, ¿cuánto vale φ? [@kitaev1995; @cleve1998]' },
  ],

  levels: {
    comprender: {
      intro: 'El circuito, el simulador y la precisión.',
      sections: [
        {
          id: 'circuito',
          title: 'Tres piezas que ya conoces',
          blocks: [
            { type: 'list', ordered: true, items: [
              '<b>Preparación.</b> Un registro de <b>t qubits de conteo</b> en superposición (H en cada uno) y un registro de trabajo en el autovector |u⟩.',
              '<b>Potencias controladas.</b> El qubit de conteo j controla la compuerta U aplicada $2^j$ veces. Por el retroceso de fase de la lección 7.1, el registro de trabajo no cambia y el qubit de conteo recibe la fase φ multiplicada por $2^j$.',
              '<b>QFT inversa.</b> Las fases que quedan en el registro de conteo avanzan φ de vuelta de un estado al siguiente: son la salida de una QFT (lección 7.3). La QFT inversa la deshace y deja el número k, con k/2^t ≈ φ.',
              '<b>Medición</b> del registro de conteo.',
            ] },
            { type: 'callout', kind: 'note', title: 'Por qué potencias de 2', text: 'El primer qubit de conteo «ve» la fase φ; el segundo, 2φ; el tercero, 4φ. Es como leer un número en binario: cada qubit aporta un bit más de φ. Con t qubits hacen falta $2^t - 1$ aplicaciones de U en total, y en algoritmos como Shor las potencias altas se construyen de forma más eficiente que repitiendo U.' },
          ],
        },
        {
          id: 'precision',
          title: 'Precisión: cuando φ no cabe en t bits',
          blocks: [
            { type: 'p', text: 'Con φ = 1/8 y t = 3, la estimación es exacta: siempre sale k = 1 (001), y 1/8 = φ. Pero φ = 1/3 no se puede escribir con un número finito de bits binarios (0,0101…). Entonces el resultado se reparte: con t = 3 sale k = 3 (3/8 = 0,375) con un 69 %, y valores cercanos el resto de las veces.' },
            { type: 'widget', id: 'phase-estimation', caption: 'Elige una compuerta o una fase y el número de qubits de conteo t. «Ejecutar 100 shots» muestra lo que se mediría en la práctica. Semilla fija.' },
            { type: 'p', text: 'Cada qubit de conteo más duplica la resolución: el error del resultado más probable es como mucho $1/2^{t+1}$. La probabilidad de obtener ese resultado más probable no baja del 40 % (es $4/\\pi^2 \\approx 0{,}405$ en el peor caso), y se puede aumentar añadiendo unos pocos qubits de conteo más de los necesarios [@nielsen2010].' },
            { type: 'callout', kind: 'preview', title: 'Para qué se usa', text: 'En química, la energía de una molécula es un autovalor de una matriz, y la estimación de fase la mide aplicando la evolución en el tiempo de la molécula como U. Es una de las aplicaciones más esperadas de las computadoras tolerantes a fallos, porque necesita circuitos profundos (lección 2.3). En el algoritmo de Shor, U es «multiplicar por a módulo N», y la fase revela el período (lección 7.10).' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'La fase que recibe cada qubit de conteo y la distribución de resultados.',
      sections: [
        {
          id: 'kickback',
          title: 'El estado antes de la QFT inversa',
          key: 'Tras las potencias controladas, el registro de conteo queda en la superposición de todos los |j⟩ con la fase e^(2πi·φj): exactamente la salida de una QFT, con «frecuencia» 2^t·φ. La QFT inversa la convierte en |k⟩ con k = 2^t·φ, si es entero.',
          blocks: [
            { type: 'math', tex: '\\frac{1}{\\sqrt{2^t}}\\sum_{j=0}^{2^t-1} e^{2\\pi i\\,\\varphi j}\\,|j\\rangle \\;\\xrightarrow{\\;\\text{QFT}^{-1}\\;}\\; |2^t\\varphi\\rangle' },
            { type: 'p', text: 'Ejemplo: T, con φ = 1/8, y t = 3. El estado es $\\tfrac{1}{\\sqrt8}\\sum_j e^{2\\pi i j/8}|j\\rangle$, que es la QFT de $|1\\rangle$ (lección 7.3). La QFT inversa da $|1\\rangle$ = 001, y 1/8 = φ.' },
            { deep: true, type: 'p', text: 'Si $2^t\\varphi$ no es entero, la amplitud de $|k\\rangle$ es $\\tfrac{1}{2^t}\\sum_j e^{2\\pi i j(\\varphi - k/2^t)}$, una suma geométrica: $P(k) = \\left|\\tfrac{1}{2^t}\\tfrac{1 - e^{2\\pi i (2^t\\varphi - k)}}{1 - e^{2\\pi i(\\varphi - k/2^t)}}\\right|^2$. Es la fórmula que usa el simulador. Para el entero b más cercano a $2^t\\varphi$, con $\\delta = \\varphi - b/2^t$ y $|\\delta| \\le 2^{-t-1}$, se cumple $P(b) \\ge 4/\\pi^2$. Para conseguir n bits correctos con probabilidad de al menos $1 - \\varepsilon$ bastan $t = n + \\lceil\\log_2(2 + 1/(2\\varepsilon))\\rceil$ qubits de conteo [@nielsen2010; @cleve1998].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'La estimación de fase calculada en Python y construida en Qiskit.',
      sections: [
        {
          id: 'python-qpe',
          title: 'Estimar 1/8 y 1/3',
          blocks: [
            { type: 'code', lang: 'python', file: 'estimacion_fase.py', code: `import cmath

def estimar(fase, t):
    M = 2 ** t
    # Tras las compuertas controladas, el conteo es Σ_j e^(2πi·fase·j)|j⟩ / √M
    conteo = [cmath.exp(2j * cmath.pi * fase * j) / M ** 0.5 for j in range(M)]
    # QFT inversa
    salida = [sum(conteo[j] * cmath.exp(-2j * cmath.pi * j * k / M) for j in range(M)) / M ** 0.5
              for k in range(M)]
    return [abs(a) ** 2 for a in salida]

for fase, t in [(1 / 8, 3), (1 / 3, 3), (1 / 3, 6)]:
    p = estimar(fase, t)
    k = p.index(max(p))
    print(f"fase {fase:.4f}, t = {t}: lo más probable es k = {k} → {k}/{2 ** t} = {k / 2 ** t:.4f}  (P = {max(p):.3f})")`,
            output: `fase 0.1250, t = 3: lo más probable es k = 1 → 1/8 = 0.1250  (P = 1.000)
fase 0.3333, t = 3: lo más probable es k = 3 → 3/8 = 0.3750  (P = 0.688)
fase 0.3333, t = 6: lo más probable es k = 21 → 21/64 = 0.3281  (P = 0.684)` },
            { type: 'list', items: [
              '<b>El estado <code>conteo</code></b> es el que deja el retroceso de fase; el programa lo escribe directamente en lugar de simular las compuertas controladas.',
              '<b>Con t = 6</b> el error baja de 0,042 a 0,005, aunque la probabilidad del mejor resultado sigue cerca del 68 %.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">import math
from qiskit import QuantumCircuit
from qiskit.circuit.library import QFTGate
from qiskit.primitives import StatevectorSampler

def estimar_fase(angulo, t=3):
    qc = QuantumCircuit(t + 1, t)
    qc.x(t)                                   # |1⟩, autovector de la compuerta de fase
    qc.h(range(t))
    for j in range(t):
        qc.cp(angulo * 2 ** j, j, t)          # U^(2^j) controlada por el qubit j
    qc.append(QFTGate(t).inverse(), range(t))
    qc.measure(range(t), range(t))
    return qc

sampler = StatevectorSampler(seed=11)
for nombre, angulo in [("T (fase 1/8)", math.pi / 4), ("fase 1/3", 2 * math.pi / 3)]:
    counts = sampler.run([estimar_fase(angulo)], shots=1000).result()[0].data.c.get_counts()
    print(nombre, dict(sorted(counts.items(), key=lambda kv: -kv[1])[:3]))</code></pre>Salida con Qiskit 2.6.3:<pre><samp>T (fase 1/8) {'001': 1000}
fase 1/3 {'011': 692, '010': 180, '001': 41}</samp></pre>U es la compuerta de fase $P(\\lambda)$ de la lección 4.3, que con λ = π/4 es T. Aplicarla $2^j$ veces equivale a una sola con ángulo $2^j\\lambda$, así que cada potencia controlada es un <code>cp</code>. La salida muestra los tres resultados más frecuentes: con la fase 1/3, el 011 (3/8) sale unas 69 veces de cada 100 [@qiskit-qftgate; @qiskit-primitives].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«La estimación de fase da la fase exacta».', reality: 'Da una aproximación con t bits. Solo es exacta si φ se puede escribir con t bits binarios.' },
    { myth: '«El registro de trabajo cambia y de ahí se lee la fase».', reality: 'El autovector no cambia; la fase pasa a los qubits de conteo por el retroceso de fase, y es ahí donde se mide.' },
    { myth: '«Más qubits de conteo garantizan acertar».', reality: 'Aumentan la precisión; la probabilidad de obtener el valor más cercano no baja del 40 %, y se mejora con unos pocos qubits extra o repitiendo [@nielsen2010].' },
  ],

  summary: [
    'La estimación de fase mide φ en U|u⟩ = e^(2πiφ)|u⟩ con t bits de precisión [@kitaev1995; @cleve1998].',
    'Las potencias controladas U^(2^j) escriben, por retroceso de fase, la fase 2^j·φ en el qubit de conteo j.',
    'La QFT inversa convierte esas fases en el número k ≈ 2^t·φ.',
    'Si φ no cabe en t bits, el resultado se reparte alrededor del valor más cercano; cada qubit más duplica la precisión.',
  ],

  exercises: [
    { level: 'comprender', question: '¿Qué resultado da la estimación de fase de la compuerta Z sobre |1⟩ con t = 1? ¿Y con S y t = 2?', answer: 'Z: φ = 1/2, k = 1 (1/2). S: φ = 1/4, k = 1 = 01 (1/4). Los dos son exactos.' },
    { level: 'comprender', question: 'Con t = 5 qubits de conteo, ¿cuántas aplicaciones de U hacen falta si cada potencia se construye repitiendo U?', answer: '1 + 2 + 4 + 8 + 16 = 31 = 2⁵ − 1.' },
    { level: 'matematico', question: 'Con φ = 0,3 y t = 4, ¿qué k es el más probable y qué error tiene?', answer: '2⁴·0,3 = 4,8, así que k = 5: 5/16 = 0,3125, con un error de 0,0125.' },
    { level: 'implementar', question: 'Usa <code>estimar</code> para encontrar el menor t con el que el resultado más probable estima 1/3 con un error menor que 0,01.', answer: 't = 6: 21/64 = 0,328, error 0,0052. Con t = 5 sale 11/32 = 0,344, error 0,0104.' },
  ],

  references: [
    { key: 'kitaev1995', use: 'Estimación de fase y problema del estabilizador abeliano.' },
    { key: 'cleve1998', use: 'Formulación con retroceso de fase y QFT inversa.' },
    { key: 'nielsen2010', use: 'Análisis de la precisión y probabilidad de éxito.' },
    { key: 'qiskit-qftgate', use: 'QFTGate y su inversa.' },
    { key: 'qiskit-primitives', use: 'Ejecución con StatevectorSampler.' },
  ],

  related: ['qft', 'autovalores', 'shor-circuito', 'que-es-algoritmo-cuantico', 'compuertas-y-s-t'],
  next: 'grover-problema',
};
