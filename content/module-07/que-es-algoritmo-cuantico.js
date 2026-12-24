// Lección 7.1 — ¿Qué es un algoritmo cuántico? Oráculos e interferencia
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 (2026-12-24). El simulador usa
// src/utils/algorithms.js y una semilla fija. Se apoya en la interferencia (3.8), las compuertas
// de varios qubits (3.13, 4.4), el problema de Deutsch (2.2) y la diferencia con un protocolo (6.1).

export default {
  id: 'que-es-algoritmo-cuantico',
  title: '¿Qué es un algoritmo cuántico? Oráculos e interferencia',
  lede: 'Un algoritmo cuántico no prueba todas las respuestas a la vez y elige la buena. Prepara una superposición, consulta una función que no puede leer por dentro y hace interferir las amplitudes para que, al medir, salga con mucha probabilidad lo que interesa. El algoritmo de Deutsch–Jozsa lo muestra con una sola consulta.',
  updated: '2026-12-24',
  essentials: [
    'Un algoritmo cuántico sigue casi siempre el mismo patrón: superposición, consulta, interferencia, medición y procesamiento clásico.',
    'Un oráculo es una función que el algoritmo puede consultar pero no leer por dentro. Se mide el coste contando consultas.',
    'El oráculo de fase marca cada entrada x con un signo, (−1)^f(x). Después, la interferencia convierte esos signos en un resultado que se puede medir.',
    'Deutsch–Jozsa decide con una consulta si una función es constante o balanceada; un algoritmo clásico determinista necesita, en el peor caso, más de la mitad de las entradas.',
  ],

  context: {
    learn: 'Qué tienen en común los algoritmos cuánticos, qué es un oráculo y un oráculo de fase, cómo la interferencia extrae una propiedad global de una función y cómo funciona el algoritmo de Deutsch–Jozsa.',
    why: 'Todos los algoritmos del módulo (Grover, Shor, estimación de fase) usan estas mismas piezas. Entender aquí por qué no basta con «calcular en paralelo» evita el error más común sobre la computación cuántica.',
    previous: 'En [[>historia-computacion-cuantica|la lección 2.2]] jugamos al problema de Deutsch con consultas clásicas; en [[>interferencia|la 3.8]] vimos que las amplitudes se refuerzan o se cancelan; y en [[>que-es-protocolo|la 6.1]], que un protocolo sirve para comunicar.',
    next: 'La lección 7.2 usa un oráculo de fase y otra reflexión para amplificar poco a poco la amplitud de la respuesta buscada.',
  },

  objectives: [
    'Describir el patrón común de los algoritmos cuánticos y diferenciarlo de un protocolo.',
    'Explicar qué es un oráculo y por qué el coste se mide en consultas.',
    'Seguir el algoritmo de Deutsch–Jozsa con tres qubits de entrada y explicar qué papel tiene la interferencia.',
    'Implementarlo en Python puro y en Qiskit.',
  ],

  prerequisites: { lessons: ['interferencia', 'multiqubit-qiskit', 'que-es-protocolo'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Un <b>[[algoritmo-cuantico|algoritmo cuántico]]</b> es una receta para resolver un problema de cálculo con qubits. A diferencia de un protocolo (lección 6.1), no se trata de comunicar a Alice con Bob: hay un solo programa, que prepara qubits, les aplica compuertas, los mide y procesa los resultados en una computadora clásica.' },
  ],

  levels: {
    comprender: {
      intro: 'El patrón común, los oráculos y el primer algoritmo con ventaja demostrada en consultas.',
      sections: [
        {
          id: 'patron',
          title: 'El patrón de casi todos los algoritmos',
          blocks: [
            { type: 'list', ordered: true, items: [
              '<b>Superposición.</b> Con H en cada qubit, el registro representa todas las entradas a la vez, cada una con su amplitud.',
              '<b>Consulta.</b> Se aplica la función del problema, convertida en compuerta. Actúa sobre todas las entradas de la superposición.',
              '<b>Interferencia.</b> Más compuertas mezclan las amplitudes para que las de las respuestas que no interesan se cancelen y las de la buena se refuercen.',
              '<b>Medición.</b> Sale un solo resultado, al azar según las probabilidades.',
              '<b>Procesamiento clásico.</b> Se interpreta el resultado; a veces se repite el circuito o se combina con más cálculos.',
            ] },
            { type: 'callout', kind: 'misconception', title: '«Prueba todas las respuestas a la vez»', text: 'Es verdad que la consulta actúa sobre todas las entradas de la superposición. Pero al medir solo se obtiene un resultado, al azar: si se midiera justo después de la consulta, sería como elegir una entrada al azar. Todo el mérito está en el paso 3, la interferencia, y solo funciona para problemas con una estructura que la interferencia pueda aprovechar [@nielsen2010].' },
            { type: 'table', head: ['', 'Protocolo (Módulo 6)', 'Algoritmo (Módulo 7)'], rows: [
              ['Objetivo', 'Comunicar o coordinar a varias partes', 'Calcular la respuesta a un problema'],
              ['Participantes', 'Alice, Bob…, cada uno con sus qubits', 'Un solo programa'],
              ['Se mide el coste en', 'Qubits, bits y pares de Bell enviados', 'Consultas, compuertas y qubits'],
            ] },
          ],
        },
        {
          id: 'oraculos',
          title: 'Oráculos: funciones que se consultan',
          blocks: [
            { type: 'p', text: 'Muchos algoritmos cuánticos resuelven problemas sobre una función f que viene dada como una caja negra: se le puede dar una entrada y devuelve una salida, pero no se puede mirar cómo está hecha. Esa caja negra se llama <b>[[oraculo|oráculo]]</b>, y el coste de un algoritmo se mide contando cuántas veces la consulta: es el [[modelo-de-consultas|modelo de consultas]] de la lección 2.2.' },
            { type: 'callout', kind: 'analogy', title: 'Como una API de la que no tienes el código', text: 'Imagina una función de una biblioteca compilada, o una API remota que cobra por llamada. Puedes llamarla tantas veces como quieras, pero cada llamada cuesta. La pregunta es: ¿cuántas llamadas necesito, como mínimo, para averiguar lo que quiero sobre la función?' },
            { type: 'p', text: 'Para usar f en un circuito hay que convertirla en compuerta, y las compuertas cuánticas son reversibles (lección 1.6). La forma habitual es el <b>oráculo de fase</b>: deja cada entrada x en su sitio y le pone un signo menos si f(x) = 1. Las amplitudes no cambian de tamaño, solo de signo, así que justo después de consultar no se nota nada al medir. Pero esos signos son fases relativas (lección 3.6), y la interferencia sí los convierte en algo medible.' },
          ],
        },
        {
          id: 'deutsch-jozsa',
          title: 'Deutsch–Jozsa: constante o balanceada con una consulta',
          blocks: [
            { type: 'p', text: 'En la lección 2.2 jugamos con una función de un bit. Ahora f recibe 3 bits (8 entradas) y devuelve un bit, y nos aseguran que es <b>constante</b> (la misma salida para todas las entradas) o <b>balanceada</b> (0 en la mitad de las entradas y 1 en la otra mitad). Clásicamente, si las 4 primeras consultas dan el mismo valor, aún podría ser balanceada: hace falta consultar 5 de las 8 entradas para estar seguros. Con $n$ bits, $2^{n-1} + 1$.' },
            { type: 'p', text: 'El algoritmo de Deutsch–Jozsa lo decide con <b>una sola consulta</b> [@deutsch1992; @cleve1998]: H en los tres qubits, el oráculo de fase y otra vez H. Si se mide 000, f es constante; si sale cualquier otra cadena, es balanceada.' },
            { type: 'widget', id: 'deutsch-jozsa', caption: 'Construye f y mira las amplitudes en cada paso. En el modo «Función oculta», decide con una sola ejecución del circuito. Semilla fija.' },
            { type: 'p', text: '¿Por qué funciona? Las H finales suman las 8 amplitudes, con sus signos, para formar la amplitud de 000. Si f es constante, todos los signos son iguales y las 8 contribuciones se refuerzan: 000 sale siempre. Si es balanceada, hay cuatro + y cuatro −, que se cancelan exactamente: 000 no sale nunca. Es la interferencia constructiva y destructiva de la lección 3.8, con 8 contribuciones en vez de 2.' },
            { type: 'callout', kind: 'warning', title: 'Una ventaja con letra pequeña', text: 'La ventaja es frente a algoritmos clásicos que no se pueden equivocar nunca. Un algoritmo clásico que consulte unas pocas entradas al azar acierta casi siempre, como vimos en la lección 2.2. Deutsch–Jozsa no tiene aplicaciones prácticas: su valor es mostrar, en el caso más sencillo, cómo un oráculo y la interferencia superan a la consulta clásica.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'El retroceso de fase y la amplitud de 000.',
      sections: [
        {
          id: 'retroceso-fase',
          title: 'Del oráculo de bit al oráculo de fase',
          key: 'El oráculo «de bit» suma f(x) a un qubit auxiliar. Si ese qubit está en |−⟩, el resultado es que la entrada |x⟩ recibe el signo (−1)^f(x) y el auxiliar queda igual. Ese truco se llama retroceso de fase.',
          blocks: [
            { type: 'math', tex: 'U_f\\,|x\\rangle|{-}\\rangle = (-1)^{f(x)}\\,|x\\rangle|{-}\\rangle' },
            { type: 'p', text: 'El oráculo que se construye con compuertas clásicas reversibles actúa así: $U_f|x\\rangle|y\\rangle = |x\\rangle|y \\oplus f(x)\\rangle$, donde $\\oplus$ es la suma módulo 2 (XOR, lección 1.6). Ejemplo con f(x) = 1: el auxiliar $|{-}\\rangle = (|0\\rangle - |1\\rangle)/\\sqrt2$ se convierte en $(|1\\rangle - |0\\rangle)/\\sqrt2 = -|{-}\\rangle$. El signo menos no pertenece a ningún qubit en particular, así que se puede escribir delante de $|x\\rangle$: es el <b>[[retroceso-de-fase|retroceso de fase]]</b> [@cleve1998]. Con f(x) = 0 no cambia nada.' },
            { deep: true, type: 'p', text: 'Tras las H, el registro es $\\tfrac{1}{\\sqrt N}\\sum_x |x\\rangle$ con $N = 2^n$; tras el oráculo, $\\tfrac{1}{\\sqrt N}\\sum_x (-1)^{f(x)}|x\\rangle$. Aplicar H a todos los qubits lleva $|x\\rangle$ a $\\tfrac{1}{\\sqrt N}\\sum_y (-1)^{x\\cdot y}|y\\rangle$, con $x \\cdot y$ el número de posiciones en que x e y tienen un 1, módulo 2. La amplitud final de $|0\\cdots0\\rangle$ es, por tanto, $\\tfrac{1}{N}\\sum_x (-1)^{f(x)}$: vale ±1 si f es constante y 0 si es balanceada. En el simulador, una f que vale 1 solo en x = 0 da $(7 - 1)/8 = 0{,}75$, y la probabilidad es $0{,}75^2 = 0{,}5625$ [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Deutsch–Jozsa con 3 qubits, en Python puro y en Qiskit.',
      sections: [
        {
          id: 'python-dj',
          title: 'Cinco funciones, una consulta cada una',
          blocks: [
            { type: 'code', lang: 'python', file: 'deutsch_jozsa.py', code: `r = 2 ** -0.5

def h(e, k):                       # H en el qubit k
    paso = 2 ** k
    nuevo = e[:]
    for i in range(len(e)):
        if i // paso % 2 == 0:
            a, b = e[i], e[i + paso]
            nuevo[i], nuevo[i + paso] = r * (a + b), r * (a - b)
    return nuevo

def deutsch_jozsa(f, n=3):
    e = [1.0] + [0.0] * (2 ** n - 1)     # |000⟩
    for k in range(n):
        e = h(e, k)                      # superposición de las 8 entradas
    e = [-a if f(x) else a for x, a in enumerate(e)]   # oráculo de fase
    for k in range(n):
        e = h(e, k)                      # interferencia
    return round(abs(e[0]) ** 2, 4)      # probabilidad de medir 000

funciones = {
    "constante 0": lambda x: 0,
    "constante 1": lambda x: 1,
    "balanceada: x impar": lambda x: x % 2,
    "balanceada: x ≥ 4": lambda x: 1 if x >= 4 else 0,
    "ni una ni otra: solo x = 0": lambda x: 1 if x == 0 else 0,
}
for nombre, f in funciones.items():
    print(f"{nombre:27} P(000) = {deutsch_jozsa(f)}")`,
            output: `constante 0                 P(000) = 1.0
constante 1                 P(000) = 1.0
balanceada: x impar         P(000) = 0.0
balanceada: x ≥ 4           P(000) = 0.0
ni una ni otra: solo x = 0  P(000) = 0.5625` },
            { type: 'list', items: [
              '<b><code>h(e, k)</code></b> recorre las parejas de amplitudes que solo se diferencian en el qubit k y las mezcla, como en la lección 4.4 pero con 8 amplitudes.',
              '<b>El simulador evalúa f en las 8 entradas</b> para calcular los signos. Un oráculo cuántico hace lo mismo en una sola aplicación sobre la superposición: eso es lo que cuenta como una consulta.',
              '<b>La última función</b> no cumple la promesa del problema, y el resultado ya no es seguro.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

def deutsch_jozsa(oraculo):
    qc = QuantumCircuit(4, 3)
    qc.x(3)
    qc.h(range(4))                # entradas en superposición; q3 en |−⟩
    oraculo(qc)                   # una sola consulta
    qc.h(range(3))
    qc.measure(range(3), range(3))
    return qc

def constante_1(qc):
    qc.x(3)                       # f(x) = 1 para toda x

def balanceada(qc):
    qc.cx(0, 3)                   # f(x) = x0 XOR x2
    qc.cx(2, 3)

sampler = StatevectorSampler(seed=7)
for nombre, oraculo in [("constante", constante_1), ("balanceada", balanceada)]:
    counts = sampler.run([deutsch_jozsa(oraculo)], shots=1000).result()[0].data.c.get_counts()
    print(nombre, counts)</code></pre>Salida con Qiskit 2.6.3:<pre><samp>constante {'000': 1000}
balanceada {'101': 1000}</samp></pre>Aquí el oráculo es de bit, con un qubit auxiliar (q3) en $|-\\rangle$: el retroceso de fase lo convierte en un oráculo de fase. La función balanceada da siempre la misma cadena, 101, que señala los qubits de entrada de los que depende f. Nunca da 000 [@qiskit-primitives].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Un algoritmo cuántico evalúa todas las entradas y se queda con la buena».', reality: 'La consulta actúa sobre todas, pero al medir sale un solo resultado. La ventaja viene de la interferencia, y solo en problemas con estructura [@nielsen2010].' },
    { myth: '«El oráculo es una compuerta mágica que ya sabe la respuesta».', reality: 'El oráculo solo calcula f, como lo haría una función clásica pero de forma reversible. Lo que el algoritmo averigua (si es constante o balanceada) no está escrito en ningún sitio.' },
    { myth: '«Deutsch–Jozsa demuestra una ventaja práctica».', reality: 'Solo frente a algoritmos clásicos que nunca se equivocan. Uno aleatorio acierta casi siempre con pocas consultas.' },
  ],

  summary: [
    'Un algoritmo cuántico prepara una superposición, consulta, hace interferir, mide y procesa el resultado.',
    'Un oráculo es una función de caja negra; el coste se mide en consultas. El oráculo de fase marca cada entrada con (−1)^f(x).',
    'Con un qubit auxiliar en |−⟩, el oráculo de bit se convierte en uno de fase: el retroceso de fase [@cleve1998].',
    'Deutsch–Jozsa decide con una consulta si f es constante o balanceada; un algoritmo clásico determinista necesita 2^(n−1) + 1 [@deutsch1992].',
  ],

  exercises: [
    { level: 'comprender', question: 'Con una función de 10 bits que se promete constante o balanceada, ¿cuántas consultas necesita en el peor caso un algoritmo clásico que no puede equivocarse? ¿Y Deutsch–Jozsa?', answer: '$2^9 + 1 = 513$ consultas clásicas; Deutsch–Jozsa, una.' },
    { level: 'comprender', question: 'Justo después del oráculo de fase, ¿qué probabilidades de medida tiene cada una de las 8 entradas? ¿Por qué no basta con medir ahí?', answer: 'Todas 1/8: el oráculo solo cambia signos. Medir ahí daría una entrada al azar sin información sobre f; hacen falta las H finales para que los signos interfieran.' },
    { level: 'matematico', question: 'Comprueba el retroceso de fase con f(x) = 0: ¿qué le pasa al auxiliar $|{-}\\rangle$?', answer: '$|y \\oplus 0\\rangle = |y\\rangle$: el auxiliar no cambia y la entrada tampoco recibe signo, $(-1)^0 = 1$.' },
    { level: 'implementar', question: 'Añade a <code>deutsch_jozsa.py</code> la función balanceada «x tiene un número par de unos» (<code>lambda x: bin(x).count("1") % 2</code>) y busca qué cadena se mide con probabilidad 1.', answer: 'P(000) = 0. Al imprimir las 8 probabilidades se ve que sale siempre 111: la amplitud de y es $\\tfrac18\\sum_x(-1)^{f(x) + x\\cdot y}$, y solo con y = 111 todos los términos tienen el mismo signo.' },
  ],

  references: [
    { key: 'deutsch1992', use: 'Algoritmo de Deutsch–Jozsa.' },
    { key: 'cleve1998', use: 'Formulación moderna con oráculo de fase y retroceso de fase.' },
    { key: 'nielsen2010', use: 'Transformada de Hadamard y amplitudes de Deutsch–Jozsa.' },
    { key: 'qiskit-primitives', use: 'Ejecución con StatevectorSampler.' },
  ],

  related: ['interferencia', 'historia-computacion-cuantica', 'amplificacion-amplitudes', 'que-es-protocolo', 'compuertas-multiqubit'],
  next: 'amplificacion-amplitudes',
};
