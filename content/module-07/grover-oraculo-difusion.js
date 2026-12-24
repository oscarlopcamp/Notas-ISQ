// Lección 7.6 — Oráculo, difusión e iteraciones
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 (2026-12-24). El simulador usa
// src/utils/algorithms.js y dibuja con src/visualizations/circuit-svg.js. Se apoya en X, H y Z
// (3.11), CZ y Toffoli (3.13), la fase global (5.11) y la amplificación de amplitudes (7.2).

export default {
  id: 'grover-oraculo-difusion',
  title: 'Oráculo, difusión e iteraciones',
  lede: 'El algoritmo de Grover repite dos bloques de compuertas: un oráculo que cambia el signo de la solución y una difusión que invierte las amplitudes respecto a la media. Los dos se construyen con X, H y una Z con varios controles. Esta lección los arma pieza a pieza, calcula cuántas veces repetirlos y sigue un ejemplo a mano.',
  updated: '2026-12-24',
  essentials: [
    'Oráculo para la cadena w: X en los qubits donde w tiene un 0, una Z multicontrolada y otra vez X. Cambia el signo de |w⟩ y de nada más.',
    'Difusión: H y X en todos los qubits, Z multicontrolada, X y H. Es la inversión sobre la media de la lección 7.2 (salvo una fase global).',
    'Con N = 2^n estados y M soluciones, el número óptimo de iteraciones es cercano a (π/4)·√(N/M). Con 2 qubits y una solución, una iteración basta y acierta siempre.',
  ],

  context: {
    learn: 'Cómo se construyen el oráculo y la difusión con compuertas, por qué la difusión equivale a invertir sobre la media, cuántas iteraciones hacen falta con una o varias soluciones y cómo se sigue a mano el caso de 2 qubits.',
    why: 'Pasar de «cambiar el signo de la solución» a un circuito concreto es el paso que separa la idea del programa. El mismo patrón (X para elegir la cadena, una compuerta multicontrolada, X para deshacer) aparece en muchos otros algoritmos.',
    previous: 'En [[>amplificacion-amplitudes|la lección 7.2]] vimos qué hacen el oráculo y la difusión con las amplitudes, y en [[>grover-problema|la 7.5]], el problema que resuelve Grover.',
    next: 'La lección 7.7 implementa Grover con las herramientas de Qiskit, lo ejecuta con ruido y repasa sus limitaciones y aplicaciones.',
  },

  objectives: [
    'Construir el oráculo de fase para cualquier cadena marcada.',
    'Construir la difusión y relacionarla con la inversión sobre la media.',
    'Calcular el número de iteraciones con una y con varias soluciones.',
    'Seguir a mano Grover con 2 qubits e implementarlo con compuertas en Python y en Qiskit.',
  ],

  prerequisites: { lessons: ['grover-problema', 'compuertas-multiqubit'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'El circuito de Grover tiene tres partes: H en todos los qubits para empezar en la superposición uniforme; k repeticiones de la <b>iteración de Grover</b> (oráculo seguido de <b>[[operador-de-difusion|difusión]]</b>); y la medición [@grover1996; @nielsen2010].' },
  ],

  levels: {
    comprender: {
      intro: 'Cada bloque del circuito, el número de iteraciones y el simulador.',
      sections: [
        {
          id: 'oraculo',
          title: 'El oráculo: marcar una cadena',
          blocks: [
            { type: 'p', text: 'La pieza básica es la <b>Z multicontrolada</b>: con dos qubits es la CZ de la lección 3.13, que cambia el signo de |11⟩ y deja igual las demás cadenas. Con n qubits, cambia el signo solo de 11…1. Se dibuja con un punto en cada qubit, porque es simétrica: no importa cuál se llame objetivo. Se construye con una H, una Toffoli generalizada (una X con varios controles) y otra H, como CZ se construye con H, CNOT y H.' },
            { type: 'p', text: 'Para marcar otra cadena, por ejemplo 101, basta con convertirla antes en 111: X en los qubits donde la cadena tiene un 0 (aquí q1, el del medio), la Z multicontrolada y otra vez X para deshacer el cambio. Solo |101⟩ llega a ser 111 en el momento de la Z, así que solo ella recibe el signo menos. Con varias soluciones se repite el bloque, uno por cada cadena marcada.' },
            { type: 'callout', kind: 'note', title: 'En un problema real', text: 'Aquí el oráculo «sabe» la respuesta porque la elegimos nosotros. En un problema real, el oráculo es un circuito que <em>comprueba</em> si un candidato cumple las condiciones (por ejemplo, si una asignación satisface una fórmula) y cambia el signo si es así. Construirlo es la parte difícil y cara del algoritmo (lección 7.7).' },
          ],
        },
        {
          id: 'difusion',
          title: 'La difusión: invertir sobre la media',
          blocks: [
            { type: 'p', text: 'La difusión tiene la misma forma que un oráculo, pero para la cadena 00…0 y envuelta en H: H en todos, X en todos, Z multicontrolada, X y H. Las X y la Z cambian el signo de |00…0⟩; las H trasladan ese efecto a la superposición uniforme. El resultado es la inversión sobre la media de la lección 7.2, multiplicada por −1: una fase global, que no se puede observar (lección 5.11).' },
            { type: 'widget', id: 'grover-circuit', caption: 'Elige 2 o 3 qubits, las cadenas marcadas y el número de iteraciones k. Arriba, el circuito de una iteración; abajo, las probabilidades al medir y 1000 shots simulados.' },
          ],
        },
        {
          id: 'iteraciones',
          title: 'Cuántas iteraciones',
          blocks: [
            { type: 'table', head: ['Qubits', 'N', 'Soluciones M', 'Iteraciones óptimas', 'Probabilidad de éxito'], rows: [
              ['2', '4', '1', '1', '100 %'],
              ['3', '8', '1', '2', '94,5 %'],
              ['3', '8', '2', '1', '100 %'],
              ['4', '16', '1', '3', '96,1 %'],
              ['5', '32', '1', '4', '99,9 %'],
            ], caption: 'Valores de sen²((2k + 1)θ) con sen θ = √(M/N) (lección 7.2).' },
            { type: 'p', text: 'Con muchas soluciones, Grover necesita menos iteraciones, y si la mitad o más de las cadenas son soluciones, no ayuda: elegir al azar ya acierta con esa probabilidad. Si no se sabe cuántas soluciones hay, se puede probar con números de iteraciones crecientes y elegidos al azar, y la búsqueda sigue necesitando del orden de √(N/M) consultas [@boyer1998].' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'El ejemplo a mano con 2 qubits y la difusión como reflexión.',
      sections: [
        {
          id: 'manual',
          title: 'Grover con 2 qubits, a mano',
          key: 'Con N = 4, θ = 30°: una iteración lleva el ángulo a 3θ = 90°, justo la solución. Se comprueba siguiendo las cuatro amplitudes.',
          blocks: [
            { type: 'math', tex: '\\tfrac12(1, 1, 1, 1) \\xrightarrow{\\text{oráculo (11)}} \\tfrac12(1, 1, 1, -1) \\xrightarrow{\\text{media}=1/4} (0, 0, 0, 1)' },
            { type: 'p', text: 'Las amplitudes están en el orden 00, 01, 10, 11. Tras el oráculo, la media es $\\tfrac14(\\tfrac12 + \\tfrac12 + \\tfrac12 - \\tfrac12) = \\tfrac14$. La inversión sobre la media da $2\\cdot\\tfrac14 - \\tfrac12 = 0$ para las tres primeras y $2\\cdot\\tfrac14 + \\tfrac12 = 1$ para la última: |11⟩ con probabilidad 1.' },
            { deep: true, type: 'p', text: 'Con el circuito: $X^{\\otimes n}$, la Z multicontrolada y $X^{\\otimes n}$ forman $I - 2|0\\cdots0\\rangle\\langle0\\cdots0|$, y al envolverlo en $H^{\\otimes n}$ (que lleva $|0\\cdots0\\rangle$ a $|s\\rangle$ y es su propia inversa) queda $I - 2|s\\rangle\\langle s| = -(2|s\\rangle\\langle s| - I)$, la difusión de la lección 7.2 por −1. En Qiskit, <code>grover_operator</code> construye exactamente esa reflexión y advierte de que la fase global que introduce no afecta al algoritmo [@qiskit-grover-operator]. El número de iteraciones que maximiza el éxito es el entero más cercano a $\\tfrac{\\pi}{4\\theta} - \\tfrac12$, que para $M \\ll N$ es casi $\\tfrac{\\pi}{4}\\sqrt{N/M}$ [@boyer1998].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Grover con 3 qubits, compuerta a compuerta, en Python puro y en Qiskit.',
      sections: [
        {
          id: 'python-grover',
          title: 'Buscar 101 con compuertas',
          blocks: [
            { type: 'code', lang: 'python', file: 'grover.py', code: `r = 2 ** -0.5
n = 3

def h(e, k):                       # H en el qubit k
    paso = 2 ** k
    nuevo = e[:]
    for i in range(len(e)):
        if i // paso % 2 == 0:
            a, b = e[i], e[i + paso]
            nuevo[i], nuevo[i + paso] = r * (a + b), r * (a - b)
    return nuevo

def x(e, k):                       # X en el qubit k
    paso = 2 ** k
    return [e[i + paso] if i // paso % 2 == 0 else e[i - paso] for i in range(len(e))]

def mcz(e):                        # Z con controles en todos: cambia el signo de |111⟩
    return e[:-1] + [-e[-1]]

def oraculo(e, marcado):           # marcado es una cadena como "101" (q0 a la derecha)
    ceros = [k for k in range(n) if marcado[n - 1 - k] == "0"]
    for k in ceros:
        e = x(e, k)
    e = mcz(e)
    for k in ceros:
        e = x(e, k)
    return e

def difusion(e):                   # H, X, Z multicontrolada, X, H
    for k in range(n):
        e = x(h(e, k), k)
    e = mcz(e)
    for k in range(n):
        e = h(x(e, k), k)
    return e

e = [1.0] + [0.0] * (2 ** n - 1)
for k in range(n):
    e = h(e, k)
for iteracion in range(1, 4):
    e = difusion(oraculo(e, "101"))
    probs = {format(i, "03b"): round(a * a, 3) for i, a in enumerate(e) if a * a > 0.01}
    print(f"iteración {iteracion}: {probs}")`,
            output: `iteración 1: {'000': 0.031, '001': 0.031, '010': 0.031, '011': 0.031, '100': 0.031, '101': 0.781, '110': 0.031, '111': 0.031}
iteración 2: {'101': 0.945}
iteración 3: {'000': 0.096, '001': 0.096, '010': 0.096, '011': 0.096, '100': 0.096, '101': 0.33, '110': 0.096, '111': 0.096}` },
            { type: 'list', items: [
              '<b>Las funciones son compuertas</b>: cada una reordena o combina amplitudes, como en las lecciones 4.4 y 7.1. Ninguna mira cuál es la solución salvo el oráculo.',
              '<b>Las probabilidades coinciden con la lección 7.2</b> (78 %, 94,5 %, 33 %): el circuito hace la inversión sobre la media. En la iteración 2, las demás cadenas tienen menos de un 1 % y no se imprimen.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

def z_multicontrolada(qc, n):     # Z con controles: H, Toffoli generalizada, H
    qc.h(n - 1)
    qc.mcx(list(range(n - 1)), n - 1)
    qc.h(n - 1)

def oraculo(marcado):             # cambia el signo de |marcado⟩ (q0 a la derecha)
    n = len(marcado)
    qc = QuantumCircuit(n)
    ceros = [k for k in range(n) if marcado[n - 1 - k] == "0"]
    if ceros:
        qc.x(ceros)
    z_multicontrolada(qc, n)
    if ceros:
        qc.x(ceros)
    return qc

def difusion(n):
    qc = QuantumCircuit(n)
    qc.h(range(n))
    qc.x(range(n))
    z_multicontrolada(qc, n)
    qc.x(range(n))
    qc.h(range(n))
    return qc

n, iteraciones = 3, 2
qc = QuantumCircuit(n)
qc.h(range(n))
for _ in range(iteraciones):
    qc.compose(oraculo("101"), inplace=True)
    qc.compose(difusion(n), inplace=True)
qc.measure_all()
counts = StatevectorSampler(seed=3).run([qc], shots=1000).result()[0].data.meas.get_counts()
print(dict(sorted(counts.items(), key=lambda kv: -kv[1])))</code></pre>Salida con Qiskit 2.6.3:<pre><samp>{'101': 955, '000': 9, '011': 8, '001': 7, '010': 6, '111': 6, '100': 5, '110': 4}</samp></pre><code>qc.mcx(controles, objetivo)</code> es la Toffoli generalizada: una X con tantos controles como se quiera. <code>compose</code> añade un circuito al final de otro. 955 de 1000 shots dan 101, cerca del 94,5 % teórico [@qiskit-primitives].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«El oráculo de Grover contiene la respuesta, así que el algoritmo hace trampa».', reality: 'En los ejemplos, sí, porque la elegimos nosotros. En un problema real, el oráculo comprueba candidatos sin conocer la solución, como un verificador.' },
    { myth: '«La difusión depende de la solución».', reality: 'Es la misma para cualquier búsqueda con n qubits: solo depende del estado inicial.' },
    { myth: '«Con más soluciones hacen falta más iteraciones».', reality: 'Al revés: unas (π/4)·√(N/M). Con la mitad o más de soluciones, Grover no ayuda [@boyer1998].' },
  ],

  summary: [
    'El oráculo para w aplica X donde w tiene un 0, una Z multicontrolada y X de nuevo: cambia el signo de |w⟩.',
    'La difusión es H, X, Z multicontrolada, X y H: la inversión sobre la media, salvo una fase global [@qiskit-grover-operator].',
    'Las iteraciones óptimas son unas (π/4)·√(N/M); con N = 4 y una solución, una sola iteración acierta siempre [@boyer1998].',
    'En Qiskit se construye con h, x, mcx y compose, o con grover_operator (lección 7.7).',
  ],

  exercises: [
    { level: 'comprender', question: '¿Qué compuertas forman el oráculo que marca 010 con 3 qubits?', answer: 'X en q0 y q2 (donde 010 tiene ceros), la Z multicontrolada y otra vez X en q0 y q2.' },
    { level: 'comprender', question: 'Con 3 qubits y una solución, ¿por qué no conviene hacer 3 iteraciones?', answer: 'Porque el estado pasa de largo: tras 2 la probabilidad es del 94,5 % y tras 3 baja al 33 %.' },
    { level: 'matematico', question: 'Sigue a mano Grover con 2 qubits marcando 01. ¿Qué queda tras una iteración?', answer: 'Tras el oráculo: ½(1, −1, 1, 1), media 1/4. Inversión: (0, 1, 0, 0): |01⟩ con probabilidad 1.' },
    { level: 'implementar', question: 'En <code>grover.py</code>, marca dos cadenas aplicando dos oráculos seguidos en cada iteración (<code>oraculo(oraculo(e, "101"), "010")</code>). ¿Cuántas iteraciones dan el máximo?', answer: 'Una: con N = 8 y M = 2, θ = 30° y 3θ = 90°, así que 101 y 010 suman el 100 % (50 % cada una).' },
  ],

  references: [
    { key: 'grover1996', use: 'Algoritmo de Grover.' },
    { key: 'boyer1998', use: 'Número de iteraciones con M soluciones conocidas o desconocidas.' },
    { key: 'nielsen2010', use: 'Circuito del oráculo y de la difusión.' },
    { key: 'qiskit-grover-operator', use: 'Construcción de la reflexión y fase global.' },
    { key: 'qiskit-primitives', use: 'Ejecución con StatevectorSampler.' },
  ],

  related: ['amplificacion-amplitudes', 'grover-problema', 'grover-qiskit', 'compuertas-multiqubit', 'fase-global-relativa'],
  next: 'grover-qiskit',
};
