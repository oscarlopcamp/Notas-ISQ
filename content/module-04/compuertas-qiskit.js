// Lección 4.3 — Compuertas de un qubit en Qiskit
// Salida de código obtenida con CPython 3.14 (2026-12-20); el programa de Qiskit
// (Qiskit 2.6.3) da exactamente la misma tabla. Relaciones comprobadas con
// Operator: p(π/2) = S, p(π/4) = T, p(π) = Z; rz(π/2) y S son equivalentes salvo fase global.
// Sin temas adelantados: los giros se presentan como movimientos en la esfera de
// Bloch (lecciones 3.4 y 3.12); las matrices de rotación quedan para el Módulo 5.

export default {
  id: 'compuertas-qiskit',
  title: 'Compuertas de un qubit en Qiskit',
  lede: 'Las compuertas del Módulo 3 tienen un método en Qiskit con el mismo nombre. Además, Qiskit ofrece compuertas con un ángulo como parámetro, que giran la esfera de Bloch tanto como se quiera. Esta lección las recorre y muestra cómo preparar cualquier estado de un qubit con dos líneas de código.',
  updated: '2026-12-20',
  essentials: [
    'Cada compuerta del Módulo 3 es un método de QuantumCircuit: qc.x(0), qc.h(0), qc.s(0), qc.tdg(0)…',
    'qc.ry(θ, 0) gira la altura en la esfera de Bloch y qc.p(φ, 0) gira la fase: con las dos se prepara cualquier estado de un qubit.',
    'Un Parameter deja el ángulo pendiente: el mismo circuito sirve para muchos valores, la base de los algoritmos variacionales.',
  ],

  context: {
    learn: 'Los métodos de Qiskit para X, Y, Z, H, S, T y sus inversas; las compuertas con ángulo (ry, rz, rx y p) y cómo se ven en la esfera de Bloch; y los parámetros simbólicos.',
    why: 'Los ángulos permiten ajustar un circuito con la precisión que se quiera. Muchos algoritmos actuales consisten en circuitos con ángulos que una computadora clásica va afinando (Módulo 7).',
    previous: 'En [[>compuertas-x-h-z|las lecciones 3.11]] y [[>compuertas-y-s-t|3.12]] vimos las compuertas como giros de la esfera de Bloch; en [[>esfera-de-bloch|la 3.4]], los ángulos θ (altura) y φ (fase); y en [[>primer-circuito|la 4.2]], cómo se escribe un circuito en Qiskit.',
    next: 'La lección 4.4 pasa a circuitos de varios qubits: CNOT y los cuatro estados de Bell.',
  },

  objectives: [
    'Escribir en Qiskit las compuertas de un qubit del Módulo 3.',
    'Usar ry y p para preparar un estado con una altura y una fase dadas.',
    'Crear circuitos con parámetros y asignarles valores.',
  ],

  prerequisites: { lessons: ['primer-circuito', 'compuertas-y-s-t'], knowledge: [] },

  introduction: [
    { type: 'table', head: ['Compuerta', 'En Qiskit', 'Lo vimos en'], mono: [1], rows: [
      ['X, Y, Z', 'qc.x(0), qc.y(0), qc.z(0)', 'Lecciones 3.11 y 3.12'],
      ['H', 'qc.h(0)', 'Lección 3.11'],
      ['S, T', 'qc.s(0), qc.t(0)', 'Lección 3.12'],
      ['S†, T†', 'qc.sdg(0), qc.tdg(0)', 'Lección 3.12'],
    ], caption: 'El número es el qubit al que se aplica la compuerta [@qiskit-circuit-library].' },
  ],

  levels: {
    comprender: {
      intro: 'Compuertas con un ángulo, cómo preparar cualquier estado y los parámetros.',
      sections: [
        {
          id: 'angulos',
          title: 'Compuertas con un ángulo',
          blocks: [
            { type: 'p', text: 'X, H o S giran la esfera de Bloch una cantidad fija. Las compuertas con ángulo giran lo que tú digas [@qiskit-circuit-library]:' },
            { type: 'table', head: ['Compuerta', 'Qué hace en la esfera', 'Casos conocidos'], mono: [0], rows: [
              ['qc.ry(θ, 0)', 'Gira hacia arriba o hacia abajo: cambia la altura y, con ella, las probabilidades', 'Desde |0⟩, θ = 90° lleva a |+⟩ y θ = 180° a |1⟩'],
              ['qc.p(φ, 0)', 'Gira alrededor del eje vertical: cambia solo la fase', 'φ = 180° es Z; 90°, S; 45°, T'],
              ['qc.rz(φ, 0)', 'El mismo giro que p, salvo una fase global', 'Equivalente a p, pero no idéntica (lección 4.6)'],
              ['qc.rx(θ, 0)', 'Gira alrededor del eje que pasa por |+⟩ y |−⟩', 'θ = 180° equivale a X salvo fase global'],
            ] },
            { type: 'callout', kind: 'math', title: 'Grados y radianes', text: 'Qiskit, como casi todas las bibliotecas, mide los ángulos en radianes: una vuelta completa son $2\\pi \\approx 6{,}28$ radianes en lugar de 360°. 180° son $\\pi$ y 90° son $\\pi/2$. Para no confundirse, se puede escribir <code>radians(90)</code>, que convierte grados en radianes.' },
          ],
        },
        {
          id: 'cualquier-estado',
          title: 'Cualquier estado con dos líneas',
          blocks: [
            { type: 'p', text: 'Como cada estado de un qubit es un punto de la esfera con una altura θ y una fase φ (lección 3.4), basta con dos giros para llegar a cualquiera: <code>ry(θ)</code> baja desde el polo norte hasta la altura deseada, y <code>p(φ)</code> gira hasta la fase deseada. Mueve el punto y observa el código:' },
            { type: 'widget', id: 'bloch-sphere', options: { theta: 60, phi: 0, code: true }, caption: 'El código prepara exactamente el estado del punto. Con θ = 60°, P(0) = 75 %: es el primer reto.' },
          ],
        },
        {
          id: 'parametros',
          title: 'Ángulos pendientes: los parámetros',
          blocks: [
            { type: 'p', text: 'A menudo no se conoce el ángulo al escribir el circuito: se quiere probar con muchos. Para eso, Qiskit permite usar un <b>[[compuerta-parametrizada|parámetro]]</b>, un nombre en lugar de un número: <code>theta = Parameter("θ")</code> y después <code>qc.ry(theta, 0)</code>. Más tarde, <code>qc.assign_parameters({theta: 0.5})</code> crea una copia con el valor concreto [@qiskit-docs].' },
            { type: 'p', text: 'Para un programador es como una consulta SQL preparada: se escribe una vez con huecos y se ejecuta con distintos valores. Es la base de los algoritmos variacionales del Módulo 7, en los que una computadora clásica va ajustando los ángulos (lección 2.5).' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Cuánto cambia la probabilidad con el giro ry.',
      sections: [
        {
          id: 'ry-probabilidad',
          title: 'Probabilidades tras ry',
          key: 'Tras ry(θ) desde |0⟩, la probabilidad de obtener 0 baja de 100 % (θ = 0°) a 50 % (90°) y a 0 % (180°). Es la regla de la altura de la lección 3.4.',
          blocks: [
            { type: 'p', text: 'Ejemplo: con θ = 60°, la amplitud del 0 es $\\cos(30°) \\approx 0{,}866$ y la del 1, $\\sin(30°) = 0{,}5$. Las probabilidades son 75 % y 25 %.' },
            { deep: true, type: 'math', tex: 'R_Y(\\theta)\\,|0\\rangle = \\cos\\tfrac{\\theta}{2}\\,|0\\rangle + \\sin\\tfrac{\\theta}{2}\\,|1\\rangle, \\qquad P(\\varphi)\\,\\big(a|0\\rangle + b|1\\rangle\\big) = a|0\\rangle + e^{i\\varphi}\\,b|1\\rangle' },
            { deep: true, type: 'p', text: 'Las compuertas con ángulo son matrices cuyas entradas dependen de θ; las del Módulo 3 son casos particulares, por ejemplo $S = P(\\pi/2)$ y $T = P(\\pi/4)$. $R_Z(\\varphi)$ y $P(\\varphi)$ difieren en la fase global $e^{-i\\varphi/2}$. Las matrices y los números complejos se estudian en el Módulo 5 [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'La tabla de probabilidades de ry, en Python puro y con Qiskit.',
      sections: [
        {
          id: 'python-ry',
          title: 'Girar la altura con ry',
          blocks: [
            { type: 'code', lang: 'python', file: 'rotaciones.py', code: `import math

def ry(theta):
    """Giro de ángulo θ desde |0⟩ hacia |1⟩: amplitudes (cos θ/2, sen θ/2)."""
    return math.cos(theta / 2), math.sin(theta / 2)

for grados in [0, 60, 90, 120, 180]:
    a, b = ry(math.radians(grados))
    print(f"θ = {grados:3}°  →  P(0) = {a**2:.2f}   P(1) = {b**2:.2f}")`,
            output: `θ =   0°  →  P(0) = 1.00   P(1) = 0.00
θ =  60°  →  P(0) = 0.75   P(1) = 0.25
θ =  90°  →  P(0) = 0.50   P(1) = 0.50
θ = 120°  →  P(0) = 0.25   P(1) = 0.75
θ = 180°  →  P(0) = 0.00   P(1) = 1.00` },
            { type: 'list', items: [
              '<b><code>math.radians</code></b> convierte grados en radianes, la unidad de las funciones trigonométricas.',
              '<b>La fila de 60°</b> es el primer reto de la esfera: P(0) = 75 %.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from math import pi

from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.quantum_info import Statevector

theta = Parameter("θ")
qc = QuantumCircuit(1)
qc.ry(theta, 0)                  # giro de ángulo θ hacia el polo sur

for grados in [0, 60, 90, 120, 180]:
    concreto = qc.assign_parameters({theta: grados * pi / 180})
    p = Statevector(concreto).probabilities_dict()
    print(f"θ = {grados:3}°  →  P(0) = {p.get('0', 0):.2f}   P(1) = {p.get('1', 0):.2f}")</code></pre>Con Qiskit 2.6.3 imprime exactamente la misma tabla. <code>Statevector</code> calcula las amplitudes sin sortear shots, como el simulador del navegador; se estudia en la lección 4.6.` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Las compuertas con ángulo son compuertas nuevas, distintas de las del Módulo 3».', reality: 'Las generalizan: S es p con 90°, T es p con 45° y Z, p con 180°.' },
    { myth: '«qc.ry(90, 0) gira 90 grados».', reality: 'Qiskit usa radianes: 90 radianes son más de catorce vueltas. Para 90° hay que escribir pi/2 o radians(90).' },
    { myth: '«rz y p son exactamente la misma compuerta».', reality: 'Hacen el mismo giro, pero difieren en una fase global: son equivalentes, no idénticas. La diferencia no se puede medir, aunque Qiskit la distingue al comparar operadores.' },
  ],

  summary: [
    'Las compuertas del Módulo 3 son métodos de QuantumCircuit: x, y, z, h, s, t, sdg y tdg [@qiskit-circuit-library].',
    'ry(θ) gira la altura y p(φ), la fase: juntas preparan cualquier estado de un qubit. S, T y Z son casos de p.',
    'Los ángulos van en radianes; Parameter deja un ángulo pendiente que se asigna después con assign_parameters [@qiskit-docs].',
  ],

  exercises: [
    { level: 'comprender', question: '¿Qué dos líneas preparan $|-\\rangle$ desde $|0\\rangle$ con ry y p?', answer: '<code>qc.ry(pi/2, 0)</code> lleva al ecuador ($|+\\rangle$) y <code>qc.p(pi, 0)</code> gira la fase 180°: $|-\\rangle$. También vale <code>qc.x(0); qc.h(0)</code>.' },
    { level: 'comprender', question: 'Un compañero escribió <code>qc.p(45, 0)</code> queriendo una T. ¿Qué error ha cometido?', answer: 'p espera radianes: 45 radianes no son 45°. Debe escribir <code>qc.p(pi/4, 0)</code>, o directamente <code>qc.t(0)</code>.' },
    { level: 'matematico', question: '¿Qué ángulo θ de ry da P(1) = 50 %? ¿Y P(1) = 100 %?', answer: '90° ($\\pi/2$) lleva al ecuador: 50 %. 180° ($\\pi$) lleva al polo sur: 100 %.' },
    { level: 'implementar', question: 'Modifica <code>rotaciones.py</code> para encontrar, de grado en grado, el ángulo con el que P(1) llega al 90 %.', answer: '<pre><code class="language-python">for grados in range(181):\n    a, b = ry(math.radians(grados))\n    if b**2 &gt;= 0.9:\n        print(grados)\n        break</code></pre>Imprime 144.' },
  ],

  references: [
    { key: 'qiskit-circuit-library', use: 'Métodos de las compuertas y compuertas con ángulo (ry, rz, rx, p).' },
    { key: 'qiskit-docs', use: 'Parámetros y assign_parameters.' },
    { key: 'nielsen2010', use: 'Compuertas de rotación y su relación con las del Módulo 3.' },
  ],

  related: ['compuertas-x-h-z', 'compuertas-y-s-t', 'esfera-de-bloch', 'primer-circuito', 'circuitos-variacionales'],
  next: 'multiqubit-qiskit',
};
