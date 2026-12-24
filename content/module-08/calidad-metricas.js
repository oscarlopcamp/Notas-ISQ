// Lección 8.17 — Calidad y métricas del software cuántico
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 (2026-12-24). Las métricas del
// simulador coinciden con QuantumCircuit.depth(), size() y num_nonlocal_gates() de Qiskit.
// Se apoya en los circuitos de los Módulos 6 y 7 y en la optimización (8.13).

export default {
  id: 'calidad-metricas',
  title: 'Calidad y métricas del software cuántico',
  lede: 'Lo que no se mide no se puede mejorar ni comparar. Un circuito tiene métricas propias (anchura, profundidad, compuertas de dos qubits, compuertas T) que predicen su coste y su probabilidad de éxito en hardware. Junto con las métricas clásicas del código y las del sistema en operación, permiten fijar objetivos de calidad y detectar regresiones.',
  updated: '2026-12-24',
  essentials: [
    'Métricas de un circuito: anchura (qubits), profundidad, número de compuertas, compuertas de dos qubits y compuertas T. Se miden sobre el circuito transpilado.',
    'Las compuertas de dos qubits y la profundidad son las que más pesan en hardware ruidoso; las compuertas T, en hardware con corrección de errores.',
    'Una estimación sencilla del éxito es el producto de (1 − error) de todas las compuertas.',
    'La calidad del sistema se evalúa con atributos (fiabilidad, mantenibilidad, portabilidad, rendimiento…) y métricas de las tres capas: código, circuito y operación.',
  ],

  context: {
    learn: 'Qué métricas tiene un circuito, qué indica cada una, cómo estimar la probabilidad de éxito, cómo se relacionan con los atributos de calidad y cómo usarlas como objetivos.',
    why: 'Las métricas convierten opiniones en decisiones: elegir entre dos diseños, aceptar o rechazar un cambio en la integración continua, elegir equipo o fijar un objetivo de calidad con el cliente.',
    previous: 'En [[>optimizacion-recursos|la lección 8.13]] vimos cómo reducir compuertas y profundidad, y en [[>mantenimiento-code-smells|la 8.16]], los smells, que son métricas cualitativas del código.',
    next: 'La lección 8.18, la última del libro, recorre los problemas abiertos de la ingeniería de software cuántico.',
  },

  objectives: [
    'Calcular las métricas de un circuito y explicar qué indica cada una.',
    'Estimar la probabilidad de éxito de un circuito con sus métricas.',
    'Relacionar las métricas con los atributos de calidad del sistema.',
    'Usar métricas como objetivos y como detectores de regresiones.',
  ],

  prerequisites: { lessons: ['mantenimiento-code-smells', 'optimizacion-recursos'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Jianjun Zhao propuso en 2021 un primer conjunto de <b>[[metricas-de-circuito|métricas]]</b> de tamaño y estructura para el software cuántico, definidas en distintos niveles de abstracción, del código al circuito [@zhao2021metricas]. Algunas ya las conoces: Qiskit las calcula directamente.' },
  ],

  levels: {
    comprender: {
      intro: 'Métricas del circuito, del código y de la operación.',
      sections: [
        {
          id: 'circuito',
          title: 'Métricas de un circuito',
          blocks: [
            { type: 'table', head: ['Métrica', 'Qué indica', 'En Qiskit'], rows: [
              ['Anchura', 'Qubits necesarios, incluidos los auxiliares', 'qc.num_qubits'],
              ['Profundidad', 'Pasos secuenciales: tiempo frente a la coherencia', 'qc.depth()'],
              ['Número de compuertas', 'Tamaño total', 'qc.size()'],
              ['Compuertas de dos o más qubits', 'Las que más fallan y más enrutado exigen', 'qc.num_nonlocal_gates()'],
              ['Compuertas por tipo', 'Por ejemplo, las T, caras con corrección de errores', 'qc.count_ops()'],
            ] },
            { type: 'widget', id: 'circuit-metrics', caption: 'Seis circuitos de los Módulos 6 y 7, en su versión de alto nivel. Cambia el error de las compuertas de dos qubits y mira el éxito estimado.' },
            { type: 'callout', kind: 'note', title: 'Mide el circuito transpilado', text: 'Las métricas de alto nivel engañan: una Z multicontrolada cuenta como una compuerta, pero son decenas de compuertas nativas (lección 8.4). Para decidir y para fijar límites, mide después de transpilar para el equipo concreto.' },
          ],
        },
        {
          id: 'sistema',
          title: 'Calidad del sistema',
          blocks: [
            { type: 'p', text: 'Los modelos de calidad del software, como el de la familia de normas ISO/IEC 25000, organizan la calidad en atributos como la adecuación funcional, la eficiencia, la fiabilidad, la mantenibilidad y la portabilidad, entre otros. Para un sistema con componentes cuánticos, cada atributo se apoya en métricas de tres capas:' },
            { type: 'table', head: ['Capa', 'Métricas', 'Atributos'], rows: [
              ['Código', 'Smells (8.16), complejidad, cobertura, puntuación de mutación (8.10)', 'Mantenibilidad, facilidad de prueba'],
              ['Circuito', 'Anchura, profundidad, compuertas de dos qubits, éxito estimado', 'Eficiencia, fiabilidad, portabilidad'],
              ['Operación', 'Fidelidad de referencia, tiempo en cola, coste, fallos (8.15)', 'Fiabilidad, disponibilidad, coste'],
            ] },
            { type: 'p', text: 'Para comparar equipos se usan métricas del hardware, como el volumen cuántico: el mayor circuito cuadrado aleatorio que un equipo ejecuta con éxito [@cross2019]. Son útiles para elegir equipo, pero no sustituyen a medir el propio circuito de la aplicación en ese equipo.' },
          ],
        },
        {
          id: 'objetivos',
          title: 'Métricas como objetivos',
          blocks: [
            { type: 'list', items: [
              '<b>Presupuestos en la integración continua:</b> que el circuito transpilado no supere N compuertas de dos qubits o una profundidad D; si una versión nueva las aumenta, la tubería avisa (lección 8.14).',
              '<b>Objetivos de servicio:</b> «el 95 % de las peticiones responde en menos de 30 minutos con una fidelidad de referencia por encima de 0,93».',
              '<b>Comparaciones de diseño:</b> dos implementaciones del mismo componente se comparan con las mismas métricas sobre el mismo equipo.',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'La profundidad y el éxito estimado.',
      sections: [
        {
          id: 'profundidad',
          title: 'Calcular la profundidad',
          key: 'La profundidad es el número de capas: cada compuerta va en la capa siguiente a la última que ocupó cualquiera de sus qubits. Compuertas en qubits distintos pueden compartir capa.',
          blocks: [
            { type: 'math', tex: '\\text{capa}(g) = 1 + \\max_{q \\in g}\\ \\text{capa\\_actual}(q), \\qquad P_{\\text{éxito}} \\approx (1-\\varepsilon_1)^{n_1}(1-\\varepsilon_2)^{n_2}' },
            { type: 'p', text: 'Ejemplo: el GHZ de 4 qubits (H y tres CNOT en cadena) tiene profundidad 4, porque cada CNOT espera a la anterior. Con ε₁ = 0,001 y ε₂ = 0,01, el éxito estimado es $0{,}999 \\cdot 0{,}99^3 \\approx 0{,}969$.' },
            { deep: true, type: 'p', text: 'El GHZ también se puede preparar con profundidad logarítmica: CNOT de q0 a q1, y después de q0 a q2 y de q1 a q3 a la vez. Mismo número de compuertas, menos profundidad. La estimación del éxito ignora los errores durante las esperas (lección 8.16), las correlaciones entre errores y los errores de lectura; es una cota orientativa, no una predicción.' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Métricas en Python puro y con Qiskit.',
      sections: [
        {
          id: 'python-metricas',
          title: 'Anchura, profundidad y compuertas',
          blocks: [
            { type: 'code', lang: 'python', file: 'metricas.py', code: `import math

def metricas(n, ops):
    nivel = [0] * n
    for _, qs in ops:                         # profundidad: capas de compuertas que no comparten qubits
        d = max(nivel[q] for q in qs) + 1
        for q in qs:
            nivel[q] = d
    return {
        "anchura": n,
        "profundidad": max(nivel),
        "compuertas": len(ops),
        "de dos qubits": sum(1 for _, qs in ops if len(qs) == 2),
    }

ghz = [("h", [0]), ("cx", [0, 1]), ("cx", [1, 2]), ("cx", [2, 3])]
qft3 = [("h", [2]), ("cp", [1, 2]), ("cp", [0, 2]), ("h", [1]), ("cp", [0, 1]), ("h", [0]), ("swap", [0, 2])]
for nombre, n, ops in [("GHZ de 4", 4, ghz), ("QFT de 3", 3, qft3)]:
    m = metricas(n, ops)
    exito = 0.999 ** (m["compuertas"] - m["de dos qubits"]) * 0.99 ** m["de dos qubits"]
    print(f"{nombre}: {m}  éxito estimado {exito:.3f}")`,
            output: `GHZ de 4: {'anchura': 4, 'profundidad': 4, 'compuertas': 4, 'de dos qubits': 3}  éxito estimado 0.969
QFT de 3: {'anchura': 3, 'profundidad': 6, 'compuertas': 7, 'de dos qubits': 4}  éxito estimado 0.958` },
            { type: 'list', items: [
              '<b>El algoritmo de profundidad</b> es el mismo que usa Qiskit: cada compuerta se coloca en la primera capa libre para todos sus qubits.',
              '<b>El SWAP cuenta como una compuerta de dos qubits</b> en alto nivel, pero son tres CNOT al transpilar: otra razón para medir el circuito transpilado.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">import math
from qiskit import QuantumCircuit

qc = QuantumCircuit(3)                        # QFT de 3 qubits escrita a mano
qc.h(2)
qc.cp(math.pi / 2, 1, 2)
qc.cp(math.pi / 4, 0, 2)
qc.h(1)
qc.cp(math.pi / 2, 0, 1)
qc.h(0)
qc.swap(0, 2)
print("anchura:", qc.num_qubits, " profundidad:", qc.depth(), " compuertas:", qc.size())
print("de dos qubits:", qc.num_nonlocal_gates(), " por tipo:", dict(qc.count_ops()))</code></pre>Salida con Qiskit 2.6.3:<pre><samp>anchura: 3  profundidad: 6  compuertas: 7
de dos qubits: 4  por tipo: {'h': 3, 'cp': 3, 'swap': 1}</samp></pre>Las cifras coinciden con las de <code>metricas.py</code> y con las del simulador. Este circuito es equivalente a <code>QFTGate(3)</code> de la lección 7.3, comprobado con <code>Operator</code>.` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Menos compuertas siempre es mejor».', reality: 'Importan sobre todo las de dos qubits y la profundidad; y las métricas deben medirse en el circuito transpilado para el equipo concreto.' },
    { myth: '«El volumen cuántico de un equipo dice cómo funcionará mi circuito».', reality: 'Resume la capacidad del equipo con circuitos aleatorios [@cross2019]; el circuito propio puede comportarse mejor o peor. Hay que medirlo.' },
    { myth: '«El éxito estimado predice el resultado».', reality: 'Es una cota orientativa que ignora esperas, correlaciones y lectura; sirve para comparar, no para prometer.' },
  ],

  summary: [
    'Métricas de circuito: anchura, profundidad, compuertas, compuertas de dos qubits y compuertas T [@zhao2021metricas].',
    'Se miden sobre el circuito transpilado; el éxito estimado es el producto de (1 − error).',
    'La calidad del sistema combina métricas de código, circuito y operación.',
    'Las métricas sirven como presupuestos en la integración continua y como objetivos de servicio.',
  ],

  exercises: [
    { level: 'comprender', question: '¿Qué métrica vigilarías en la integración continua para detectar que un cambio ha empeorado el circuito en hardware?', answer: 'El número de compuertas de dos qubits y la profundidad del circuito transpilado para el equipo de referencia, con un límite o comparadas con la versión anterior.' },
    { level: 'comprender', question: 'En el simulador, ¿qué circuito tiene más compuertas de tres qubits? ¿Qué pasa con ellas al transpilar?', answer: 'Grover de 3 qubits, con dos Z multicontroladas. Al transpilar, cada una se convierte en varias CNOT y compuertas de un qubit.' },
    { level: 'matematico', question: 'Calcula la profundidad del GHZ de 4 qubits preparado como: H(0), CX(0,1), CX(0,2) y CX(1,3) a la vez.', answer: 'H en la capa 1, CX(0,1) en la 2, y CX(0,2) y CX(1,3) en la 3: profundidad 3, frente a 4 de la versión en cadena.' },
    { level: 'implementar', question: 'Añade a <code>metricas.py</code> el GHZ de profundidad logarítmica del ejercicio anterior y compara.', answer: 'Con ops = [("h", [0]), ("cx", [0, 1]), ("cx", [0, 2]), ("cx", [1, 3])], sale profundidad 3 y el mismo número de compuertas y el mismo éxito estimado (0,969).' },
  ],

  references: [
    { key: 'zhao2021metricas', use: 'Métricas de tamaño y estructura para software cuántico.' },
    { key: 'cross2019', use: 'Volumen cuántico.' },
  ],

  related: ['mantenimiento-code-smells', 'optimizacion-recursos', 'problemas-abiertos-isq', 'reproducibilidad-devops', 'arquitecturas-referencia'],
  next: 'problemas-abiertos-isq',
};
