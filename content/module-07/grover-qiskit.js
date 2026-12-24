// Lección 7.7 — Grover en Qiskit, resultados y limitaciones
// Salidas de código obtenidas con CPython 3.14, Qiskit 2.6.3 y Qiskit Aer 0.18.4 (2026-12-24).
// El simulador usa un modelo de ruido simplificado (src/utils/algorithms.js). Se apoya en la
// transpilación (4.7), los modelos de ruido (4.8), los qubits lógicos (3.17) y Grover (7.5, 7.6).

export default {
  id: 'grover-qiskit',
  title: 'Grover en Qiskit, resultados y limitaciones',
  lede: 'Qiskit construye la iteración de Grover a partir del oráculo con una sola función. Al ejecutarla con ruido aparece la gran limitación práctica: cada iteración añade compuertas y errores, y el número óptimo de iteraciones deja de ser el de la teoría. Sumado al coste de los oráculos y de la corrección de errores, Grover es una ventaja real, pero muy lejana en la práctica.',
  updated: '2026-12-24',
  essentials: [
    'grover_operator(oráculo) construye en Qiskit la iteración completa: oráculo y difusión.',
    'Con ruido, cada iteración acumula errores. A partir de cierto punto, iterar más empeora el resultado, aunque la teoría diga que aún falta.',
    'Limitaciones: la ventaja es solo cuadrática, el oráculo puede ser muy caro, cargar datos clásicos cuesta del orden de N y la corrección de errores se come buena parte de la ganancia.',
    'Su mayor valor práctico está como subrutina (amplificación y estimación de amplitudes) más que como buscador en listas.',
  ],

  context: {
    learn: 'Cómo implementar Grover con las herramientas de Qiskit, qué pasa con los resultados cuando hay ruido, cuáles son las limitaciones del algoritmo y dónde puede ser útil.',
    why: 'Un ingeniero que evalúe una propuesta que «usa Grover» necesita saber cuántas compuertas cuesta cada iteración, cómo se degrada con el ruido y qué hay que comparar con la alternativa clásica.',
    previous: 'En [[>grover-oraculo-difusion|la lección 7.6]] construimos el circuito a mano, y en [[>ruido-qiskit|la 4.8]], modelos de ruido con Qiskit Aer.',
    next: 'Con esta lección termina la unidad de Grover. La lección 7.8 empieza la de Shor: por qué factorizar es difícil y por qué importa.',
  },

  objectives: [
    'Construir Grover en Qiskit con grover_operator y ejecutarlo con y sin ruido.',
    'Explicar por qué el ruido reduce el número de iteraciones útiles.',
    'Enumerar las limitaciones prácticas del algoritmo de Grover.',
    'Reconocer los usos de la amplificación de amplitudes como subrutina.',
  ],

  prerequisites: { lessons: ['grover-oraculo-difusion', 'ruido-qiskit'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En la lección 7.6 escribimos el oráculo y la difusión compuerta a compuerta. Qiskit ofrece <code>grover_operator</code>, que recibe el circuito del oráculo y devuelve la iteración completa, con la difusión ya construida [@qiskit-grover-operator]. Lo interesante no es ahorrar líneas, sino lo que pasa al ejecutarla en condiciones realistas.' },
  ],

  levels: {
    comprender: {
      intro: 'Resultados con ruido, limitaciones y aplicaciones.',
      sections: [
        {
          id: 'ruido',
          title: 'Más iteraciones, más ruido',
          blocks: [
            { type: 'p', text: 'Cada iteración de Grover con 3 qubits, una vez transpilada a las compuertas nativas (lección 4.7), tiene 12 CNOT. Dos iteraciones son 24 CNOT; tres, 36. Con un modelo de ruido en el que cada CNOT falla un 2 % de las veces, los resultados de Qiskit Aer (al final de la lección) son: 635 aciertos de 1000 con una iteración y 610 con dos. La teoría sin ruido dice que dos es lo óptimo (95 % frente a 78 %), pero el ruido de las 12 CNOT de más cuesta más de lo que aporta la iteración.' },
            { type: 'widget', id: 'grover-noise', caption: 'Modelo simplificado: en cada iteración, con la probabilidad elegida, el estado se pierde y el resultado pasa a ser un acierto al azar. Mira cómo se desplaza el óptimo.' },
            { type: 'p', text: 'El patrón es general: con ruido, la probabilidad de éxito sube, llega a un máximo antes que en la teoría y cae hacia el 1/N de adivinar. En hardware de hoy, Grover solo funciona con muy pocos qubits. Con muchos qubits y muchas iteraciones hacen falta qubits lógicos con corrección de errores (lección 3.17).' },
          ],
        },
        {
          id: 'limitaciones',
          title: 'Limitaciones',
          blocks: [
            { type: 'list', items: [
              '<b>La ventaja es cuadrática.</b> √N consultas frente a N/2. Con corrección de errores, cada operación lógica es miles de veces más lenta que una operación clásica, y un estudio de 2021 concluye que las ventajas cuadráticas no darán ventaja práctica en las primeras generaciones de computadoras tolerantes a fallos [@babbush2021].',
              '<b>El oráculo cuesta.</b> Cada consulta es un circuito que comprueba un candidato. Si comprobar cuesta C compuertas, Grover cuesta unas C·√N, y C puede ser grande.',
              '<b>Las iteraciones son secuenciales.</b> No se pueden repartir bien entre varias computadoras: con p de ellas, el tiempo solo baja en un factor √p [@zalka1999].',
              '<b>Los datos clásicos hay que cargarlos.</b> Buscar en una lista guardada en una memoria clásica exige leer sus N elementos, y eso ya cuesta lo mismo que la búsqueda clásica [@aaronson2015].',
              '<b>Hay que saber cuántas soluciones hay</b>, o al menos estimarlo, para elegir el número de iteraciones [@boyer1998].',
            ] },
          ],
        },
        {
          id: 'aplicaciones',
          title: 'Aplicaciones',
          blocks: [
            { type: 'list', items: [
              '<b>Problemas de comprobación fácil</b>, como satisfacer fórmulas lógicas o invertir funciones: el oráculo es el comprobador. Con una ventaja cuadrática, sirve sobre todo cuando no hay ningún algoritmo clásico mejor que probar.',
              '<b>Amplificación de amplitudes como subrutina</b>: acelera algoritmos cuánticos que aciertan con probabilidad baja (lección 7.2) [@brassard2002].',
              '<b>Estimación de amplitudes y conteo</b>: combinando la iteración de Grover con la estimación de fase (lección 7.4) se estima cuántas soluciones hay, o el valor de una probabilidad, con menos repeticiones que muestreando [@brassard2002].',
            ] },
            { type: 'callout', kind: 'note', title: 'Para un ingeniero', text: 'Ante una propuesta que usa Grover, las preguntas son: ¿cuántas compuertas tiene el oráculo?, ¿cuántas iteraciones hacen falta?, ¿con qué tasa de error?, ¿cuánto tarda cada operación lógica?, y ¿qué hace el mejor algoritmo clásico, que puede no ser la fuerza bruta? Solo con esas respuestas se puede comparar.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'El modelo de ruido del simulador.',
      sections: [
        {
          id: 'modelo',
          title: 'Éxito con ruido',
          key: 'Si en cada iteración el estado se conserva con probabilidad 1 − p, tras k iteraciones se conserva con probabilidad (1 − p)^k. Si se pierde, el resultado es como adivinar: acierta con probabilidad 1/N.',
          blocks: [
            { type: 'math', tex: 'P_k = (1-p)^k\\,\\operatorname{sen}^2\\big((2k+1)\\theta\\big) + \\big(1 - (1-p)^k\\big)\\frac{1}{N}' },
            { type: 'p', text: 'Ejemplo: 5 qubits (N = 32) y p = 20 %. Sin ruido, lo óptimo son 4 iteraciones (99,9 %). Con ruido: k = 3 da $0{,}8^3 \\cdot 0{,}897 + (1 - 0{,}8^3)/32 \\approx 0{,}474$, y k = 4 da $0{,}8^4 \\cdot 0{,}999 + (1 - 0{,}8^4)/32 \\approx 0{,}428$. Es mejor parar en 3.' },
            { deep: true, type: 'p', text: 'Es un modelo de despolarización global: cada iteración, con probabilidad p, sustituye el estado por la mezcla total $I/N$ (lección 5.12), que es invariante bajo el oráculo y la difusión. El ruido real de Qiskit Aer actúa compuerta a compuerta y no es tan simple: por eso los números de la simulación con <code>NoiseModel</code> son distintos, aunque muestran el mismo efecto. Con tasas de error por compuerta ε y G compuertas por iteración, $1 - p \\approx (1-\\varepsilon)^G$ da una primera estimación del orden de magnitud.' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'El modelo con shots en Python y Grover con ruido en Qiskit Aer.',
      sections: [
        {
          id: 'python-ruido',
          title: 'El óptimo con y sin ruido',
          blocks: [
            { type: 'code', lang: 'python', file: 'grover_ruido.py', code: `import math
import random
random.seed(7)

def exito(N, k, p=0.0):
    theta = math.asin(1 / math.sqrt(N))
    ideal = math.sin((2 * k + 1) * theta) ** 2
    intacto = (1 - p) ** k         # probabilidad de que el ruido no haya actuado
    return intacto * ideal + (1 - intacto) / N

def shots(prob, n=1000):
    return sum(random.random() < prob for _ in range(n))

N = 32
for k in range(7):
    print(f"k = {k}: sin ruido {shots(exito(N, k)):4}/1000   con un 20 % por iteración {shots(exito(N, k, 0.20)):4}/1000")`,
            output: `k = 0: sin ruido   37/1000   con un 20 % por iteración   38/1000
k = 1: sin ruido  266/1000   con un 20 % por iteración  206/1000
k = 2: sin ruido  600/1000   con un 20 % por iteración  413/1000
k = 3: sin ruido  892/1000   con un 20 % por iteración  476/1000
k = 4: sin ruido  999/1000   con un 20 % por iteración  404/1000
k = 5: sin ruido  861/1000   con un 20 % por iteración  325/1000
k = 6: sin ruido  537/1000   con un 20 % por iteración  166/1000` },
            { type: 'list', items: [
              '<b>Sin ruido</b>, el máximo está en k = 4; <b>con ruido</b>, en k = 3, y no llega a la mitad.',
              '<b>Los shots</b> añaden el error estadístico de la lección 3.15: los recuentos se acercan a las probabilidades, sin coincidir exactamente.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit, transpile
from qiskit.circuit.library import grover_operator
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, depolarizing_error

n, marcado = 3, "101"
oraculo = QuantumCircuit(n)       # cambia el signo de |101⟩: X en q1, Z multicontrolada, X en q1
oraculo.x(1)
oraculo.h(2)
oraculo.ccx(0, 1, 2)
oraculo.h(2)
oraculo.x(1)
grover = grover_operator(oraculo) # oráculo + difusión, ya construidos

ruido = NoiseModel()
ruido.add_all_qubit_quantum_error(depolarizing_error(0.002, 1), ["sx", "x", "rz"])
ruido.add_all_qubit_quantum_error(depolarizing_error(0.02, 2), ["cx"])
ideal, ruidoso = AerSimulator(seed_simulator=5), AerSimulator(noise_model=ruido, seed_simulator=5)

for k in range(5):
    qc = QuantumCircuit(n)
    qc.h(range(n))
    for _ in range(k):
        qc.compose(grover, inplace=True)
    qc.measure_all()
    tqc = transpile(qc, basis_gates=["rz", "sx", "x", "cx"], optimization_level=1, seed_transpiler=1)
    a = ideal.run(tqc, shots=1000).result().get_counts().get(marcado, 0)
    b = ruidoso.run(tqc, shots=1000).result().get_counts().get(marcado, 0)
    print(f"k = {k}: CNOT = {tqc.count_ops().get('cx', 0):2}   sin ruido {a:4}/1000   con ruido {b:4}/1000")</code></pre>Salida con Qiskit 2.6.3 y Qiskit Aer 0.18.4:<pre><samp>k = 0: CNOT =  0   sin ruido  126/1000   con ruido  125/1000
k = 1: CNOT = 12   sin ruido  780/1000   con ruido  635/1000
k = 2: CNOT = 24   sin ruido  948/1000   con ruido  610/1000
k = 3: CNOT = 36   sin ruido  327/1000   con ruido  234/1000
k = 4: CNOT = 48   sin ruido   12/1000   con ruido   96/1000</samp></pre>El modelo de ruido es el de la lección 4.8: despolarización del 0,2 % en las compuertas de un qubit y del 2 % en las CNOT. Con ruido, una iteración (635) da mejor resultado que dos (610). En k = 4, el ruido hace que el acierto suba respecto al caso ideal: el estado se acerca a la mezcla total, que acierta 1 de cada 8 [@qiskit-grover-operator; @aer-simulator-api; @qiskit-noise-models].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«En hardware real, Grover siempre mejora con el número teórico de iteraciones».', reality: 'Con ruido, cada iteración añade errores y el óptimo se adelanta; en hardware de hoy solo funciona con muy pocos qubits.' },
    { myth: '«Una ventaja cuadrática siempre compensa».', reality: 'Con el coste de la corrección de errores, las ventajas cuadráticas tardarán mucho en ser prácticas [@babbush2021].' },
    { myth: '«Grover sirve para buscar más rápido en las bases de datos de una empresa».', reality: 'Cargar N datos clásicos cuesta del orden de N, y las bases de datos tienen índices: estructura que los algoritmos clásicos aprovechan [@aaronson2015].' },
  ],

  summary: [
    'grover_operator construye la iteración de Grover a partir del oráculo [@qiskit-grover-operator].',
    'Con ruido, el óptimo de iteraciones se adelanta y el éxito cae hacia 1/N.',
    'Limitaciones: ventaja cuadrática, oráculo caro, iteraciones secuenciales, coste de cargar datos y sobrecoste de la corrección de errores [@babbush2021; @zalka1999; @aaronson2015].',
    'Su uso más prometedor es como subrutina: amplificación y estimación de amplitudes [@brassard2002].',
  ],

  exercises: [
    { level: 'comprender', question: 'Si cada iteración tiene 12 CNOT con un 2 % de error, ¿qué probabilidad hay de que una iteración no tenga ningún error en las CNOT? ¿Y dos?', answer: '0,98¹² ≈ 0,78 y 0,98²⁴ ≈ 0,62. Con dos iteraciones, más de un tercio de las ejecuciones tiene algún error.' },
    { level: 'comprender', question: 'Un oráculo necesita 1000 compuertas y la lista tiene N = 2^30 elementos. ¿Cuántas compuertas usan las consultas de Grover, aproximadamente?', answer: '(π/4)·2^15 ≈ 25 700 consultas, por 1000 compuertas: unos 26 millones de compuertas.' },
    { level: 'matematico', question: 'Con el modelo del simulador, N = 8 y p = 0,3, ¿qué es mejor, 1 o 2 iteraciones?', answer: 'k = 1: 0,7·0,781 + 0,3/8 ≈ 0,584. k = 2: 0,49·0,945 + 0,51/8 ≈ 0,527. Es mejor una.' },
    { level: 'implementar', question: 'En el código de Qiskit, baja el error de las CNOT al 0,5 %. ¿Vuelve a ser mejor hacer dos iteraciones?', answer: 'Sí: con <code>depolarizing_error(0.005, 2)</code>, dos iteraciones dan más aciertos que una, porque 24 CNOT con un 0,5 % de error ya no pesan tanto. Con las mismas semillas salen 724 aciertos con una iteración y 795 con dos.' },
  ],

  references: [
    { key: 'qiskit-grover-operator', use: 'Construcción de la iteración de Grover en Qiskit.' },
    { key: 'aer-simulator-api', use: 'Simulación con AerSimulator.' },
    { key: 'qiskit-noise-models', use: 'Modelo de ruido despolarizante.' },
    { key: 'babbush2021', use: 'Ventajas cuadráticas y corrección de errores.' },
    { key: 'zalka1999', use: 'Paralelización limitada de Grover.' },
    { key: 'aaronson2015', use: 'Coste de cargar datos clásicos.' },
    { key: 'boyer1998', use: 'Número de soluciones desconocido.' },
    { key: 'brassard2002', use: 'Amplificación y estimación de amplitudes.' },
  ],

  related: ['grover-oraculo-difusion', 'grover-problema', 'ruido-qiskit', 'transpilacion-hardware', 'qubits-logicos'],
  next: 'shor-motivacion',
};
