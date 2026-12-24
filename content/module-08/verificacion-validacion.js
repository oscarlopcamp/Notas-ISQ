// Lección 8.12 — Verificación y validación
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 (2026-12-24). El simulador usa
// src/utils/qse.js. Se apoya en Operator (4.6), la fase global (5.11) y las matrices (5.5, 5.8).

export default {
  id: 'verificacion-validacion',
  title: 'Verificación y validación',
  lede: 'Las pruebas muestran la presencia de errores, no su ausencia. La verificación intenta demostrar que un programa cumple su especificación, y la comprobación de equivalencia, que dos circuitos hacen exactamente lo mismo, por ejemplo antes y después de optimizarlos. La validación pregunta otra cosa: ¿resuelve el sistema el problema que necesitaba el usuario?',
  updated: '2026-12-24',
  essentials: [
    'Verificar: ¿el programa cumple la especificación? Validar: ¿la especificación, y el sistema, resuelven el problema real?',
    'Dos circuitos son equivalentes si sus matrices son iguales salvo una fase global. Compararlas es exacto, pero el tamaño crece como 2ⁿ × 2ⁿ.',
    'Simular entradas al azar encuentra muchas diferencias rápidamente; las entradas con superposición detectan diferencias de fase que las de la base no ven.',
    'Los métodos formales demuestran propiedades: hay lógicas de programas cuánticos y optimizadores de circuitos verificados con asistentes de demostración.',
  ],

  context: {
    learn: 'La diferencia entre verificación y validación, cómo comprobar la equivalencia de circuitos con distintas estrategias y qué aportan los métodos formales.',
    why: 'Cada transpilación y cada optimización transforma el circuito. Comprobar que la transformación no ha cambiado su significado es imprescindible, y un histograma igual no lo garantiza.',
    previous: 'En [[>statevector-operadores|la lección 4.6]] comparamos circuitos con Operator; en [[>depuracion|la 8.11]], cómo localizar errores.',
    next: 'La lección 8.13 empieza la unidad de construcción y operación: optimización de circuitos, transpilación y gestión de recursos.',
  },

  objectives: [
    'Distinguir verificación y validación en un sistema con componentes cuánticos.',
    'Comprobar la equivalencia de dos circuitos salvo fase global.',
    'Comparar las estrategias de equivalencia por su coste y lo que detectan.',
    'Conocer el papel de los métodos formales.',
  ],

  prerequisites: { lessons: ['depuracion', 'statevector-operadores'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Un algoritmo cuántico pasa por compilación, descomposición y colocación antes de ejecutarse, y cada paso produce una descripción distinta del mismo programa. Hay que verificar que la funcionalidad se conserva en todos los niveles, lo que motiva los métodos de comprobación de equivalencia de circuitos [@burgholzer2021].' },
  ],

  levels: {
    comprender: {
      intro: 'Verificación, validación, equivalencia y métodos formales.',
      sections: [
        {
          id: 'vyv',
          title: 'Verificación frente a validación',
          blocks: [
            { type: 'table', head: ['', 'Verificación', 'Validación'], rows: [
              ['Pregunta', '¿Construimos bien el producto?', '¿Construimos el producto adecuado?'],
              ['Se compara con', 'La especificación', 'Las necesidades del usuario y el problema real'],
              ['En un sistema cuántico', 'El circuito transpilado equivale al original; el oráculo marca las cadenas correctas', 'La solución híbrida mejora a la línea base clásica en los casos reales (lección 8.3)'],
              ['Técnicas', 'Equivalencia, métodos formales, pruebas', 'Pruebas de aceptación, comparación con la línea base, datos reales'],
            ] },
          ],
        },
        {
          id: 'equivalencia',
          title: 'Comprobar la equivalencia de circuitos',
          blocks: [
            { type: 'list', items: [
              '<b>Comparar matrices:</b> comprueba la [[equivalencia-de-circuitos|equivalencia]] de forma exacta, salvo una fase global. Pero la matriz de n qubits tiene 4ⁿ entradas: inviable para circuitos grandes sin técnicas más ingeniosas.',
              '<b>Simular entradas:</b> se ejecutan los dos circuitos con algunas entradas y se comparan los estados. Encuentra deprisa la mayoría de las diferencias; si no encuentra ninguna, no demuestra nada.',
              '<b>Comparar histogramas:</b> lo único posible en hardware, pero no ve diferencias de fase.',
            ] },
            { type: 'widget', id: 'equivalence-strategies', caption: 'Cinco parejas de circuitos y tres estrategias. Prueba las entradas de la base y las entradas con superposición. Semilla fija.' },
            { type: 'callout', kind: 'note', title: 'La simulación es muy eficaz en circuitos cuánticos', text: 'A diferencia de los circuitos clásicos, en los cuánticos la simulación con unas pocas entradas suele bastar para encontrar una diferencia: en muchos casos, una sola ejecución. Los métodos avanzados combinan eso con representaciones compactas de las matrices y con la reversibilidad de los circuitos [@burgholzer2021].' },
          ],
        },
        {
          id: 'formales',
          title: 'Métodos formales',
          blocks: [
            { type: 'list', items: [
              '<b>Lógicas de programas:</b> la lógica de Floyd–Hoare, que demuestra propiedades de programas clásicos con precondiciones y postcondiciones, tiene una versión para programas cuánticos [@ying2011].',
              '<b>Optimizadores verificados:</b> VOQC es un optimizador de circuitos escrito y demostrado correcto en el asistente de demostración Coq: cada transformación está probada respecto a la semántica de los circuitos [@hietala2021].',
              '<b>Limitaciones:</b> exigen especialistas y esfuerzo, y hoy se aplican a piezas críticas (compiladores, optimizadores) más que a aplicaciones completas.',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Equivalencia salvo fase global.',
      sections: [
        {
          id: 'fase-global',
          title: 'U ≡ V salvo una fase',
          key: 'Dos circuitos son equivalentes si U = e^(iφ)·V para un único φ. No basta con que cada columna coincida salvo una fase distinta: la fase debe ser la misma para todas, o una entrada en superposición notará la diferencia.',
          blocks: [
            { type: 'math', tex: 'U \\equiv V \\iff \\exists\\,\\varphi:\\ U = e^{i\\varphi}\\,V' },
            { type: 'p', text: 'Ejemplo: T y S. Sobre |0⟩ las dos dejan |0⟩; sobre |1⟩, T da $e^{i\\pi/4}|1\\rangle$ y S da $i|1\\rangle$. Cada entrada de la base coincide salvo una fase, pero las fases son distintas (1 y $e^{i\\pi/4}$ frente a 1 e $i$), así que no son equivalentes: con la entrada $|+\\rangle$, la fase relativa sale distinta. Por eso los estímulos de la base no las distinguen y los de superposición sí.' },
            { deep: true, type: 'p', text: 'Si los circuitos son equivalentes, $U V^{\\dagger} = e^{i\\varphi} I$. Una estrategia es construir $U V^{\\dagger}$ compuerta a compuerta, alternando entre los dos circuitos para que el producto se mantenga cerca de la identidad y su representación sea pequeña. Burgholzer y Wille aprovechan así la reversibilidad de los circuitos para que el coste sea abordable en muchos casos. Si el producto no es la identidad, hay al menos una entrada que distingue los circuitos [@burgholzer2021].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Equivalencia con matrices de 2×2 en Python puro y con Operator en Qiskit.',
      sections: [
        {
          id: 'python-equivalencia',
          title: 'Comparar salvo fase global',
          blocks: [
            { type: 'code', lang: 'python', file: 'equivalencia.py', code: `r = 2 ** -0.5
H = [[r, r], [r, -r]]
X = [[0, 1], [1, 0]]
Z = [[1, 0], [0, -1]]
S = [[1, 0], [0, 1j]]
T = [[1, 0], [0, (1 + 1j) * r]]

def mul(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(2)) for j in range(2)] for i in range(2)]

def equivalentes(U, V):                     # iguales salvo una fase global
    i, j = max(((i, j) for i in range(2) for j in range(2)), key=lambda ij: abs(V[ij[0]][ij[1]]))
    fase = U[i][j] / V[i][j]
    return abs(abs(fase) - 1) < 1e-9 and all(abs(U[a][b] - fase * V[a][b]) < 1e-9 for a in range(2) for b in range(2))

print("H·Z·H ≡ X:", equivalentes(mul(H, mul(Z, H)), X))
print("S·S ≡ Z:  ", equivalentes(mul(S, S), Z))
print("T ≡ S:    ", equivalentes(T, S))
print("T·T ≡ S:  ", equivalentes(mul(T, T), S))`,
            output: `H·Z·H ≡ X: True
S·S ≡ Z:   True
T ≡ S:     False
T·T ≡ S:   True` },
            { type: 'list', items: [
              '<b>La fase se calcula una sola vez</b>, con la entrada más grande de V, y se exige la misma en toda la matriz: así se detecta el caso de T frente a S.',
              '<b>El orden importa</b>: el circuito H, Z, H es la matriz H·Z·H, que se lee al revés que el circuito (lección 5.8); aquí da igual porque es simétrica.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.quantum_info import Operator

def circuito(*ops, n=1):
    qc = QuantumCircuit(n)
    for nombre, *qubits in ops:
        getattr(qc, nombre)(*qubits)
    return qc

pares = {
    "H Z H  frente a  X": (circuito(("h", 0), ("z", 0), ("h", 0)), circuito(("x", 0))),
    "S S    frente a  Z": (circuito(("s", 0), ("s", 0)), circuito(("z", 0))),
    "T      frente a  S": (circuito(("t", 0)), circuito(("s", 0))),
    "CX(1,0) frente a H H CX(0,1) H H": (circuito(("cx", 1, 0), n=2),
        circuito(("h", 0), ("h", 1), ("cx", 0, 1), ("h", 0), ("h", 1), n=2)),
}
for nombre, (a, b) in pares.items():
    print(f"{nombre:34} equivalentes: {Operator(a).equiv(Operator(b))}")</code></pre>Salida con Qiskit 2.6.3:<pre><samp>H Z H  frente a  X                 equivalentes: True
S S    frente a  Z                 equivalentes: True
T      frente a  S                 equivalentes: False
CX(1,0) frente a H H CX(0,1) H H   equivalentes: True</samp></pre><code>Operator(qc)</code> construye la matriz del circuito y <code>equiv</code> la compara salvo fase global. La última pareja muestra que rodear una CNOT de compuertas H intercambia el control y el objetivo, una identidad que usan los transpiladores.` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Si dos circuitos dan el mismo histograma, son equivalentes».', reality: 'Pueden diferir en fases relativas, que cambian el resultado cuando el circuito forma parte de otro mayor.' },
    { myth: '«Si la simulación con unas entradas no encuentra diferencias, son equivalentes».', reality: 'Solo aumenta la confianza; la equivalencia exige comparar las matrices o un método formal [@burgholzer2021].' },
    { myth: '«Verificar y validar son lo mismo».', reality: 'Verificar compara con la especificación; validar, con el problema real. Un circuito perfectamente verificado puede no aportar nada frente a la alternativa clásica.' },
  ],

  summary: [
    'Verificación: cumple la especificación. Validación: resuelve el problema real.',
    'Equivalencia: U = e^(iφ)·V con una única fase; las matrices crecen como 4ⁿ.',
    'La simulación con pocas entradas encuentra deprisa la mayoría de las diferencias [@burgholzer2021].',
    'Métodos formales: lógica de Floyd–Hoare cuántica y optimizadores verificados [@ying2011; @hietala2021].',
  ],

  exercises: [
    { level: 'comprender', question: 'Un optimizador convierte tu circuito y el histograma no cambia. ¿Es suficiente para aceptar la optimización?', answer: 'No: el histograma no ve diferencias de fase. Hay que comparar las matrices (o simular con entradas en superposición) en circuitos pequeños, o usar un optimizador verificado.' },
    { level: 'comprender', question: 'En el simulador, ¿qué estrategia distingue Bell de «Bell con una Z al final»?', answer: 'La comparación de matrices y la simulación con entradas; el histograma no, porque las probabilidades son idénticas.' },
    { level: 'matematico', question: '¿Son equivalentes X·Z y Z·X?', answer: 'Sí, salvo fase global: Z·X = −X·Z, y −1 es una fase global. Como circuitos aislados son equivalentes.' },
    { level: 'implementar', question: 'Añade a <code>equivalencia.py</code> la comparación de X·Z con Z·X. ¿Qué imprime?', answer: '<code>True</code>: la fase calculada es −1 y se cumple en las cuatro entradas.' },
  ],

  references: [
    { key: 'burgholzer2021', use: 'Comprobación de equivalencia de circuitos y eficacia de la simulación.' },
    { key: 'ying2011', use: 'Lógica de Floyd–Hoare para programas cuánticos.' },
    { key: 'hietala2021', use: 'VOQC, un optimizador de circuitos verificado.' },
  ],

  related: ['depuracion', 'optimizacion-recursos', 'statevector-operadores', 'fase-global-relativa', 'matrices-de-compuertas'],
  next: 'optimizacion-recursos',
};
