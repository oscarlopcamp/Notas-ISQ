// Lección 4.4 — Circuitos de varios qubits, CNOT y estados de Bell
// Salida de código obtenida con CPython 3.14 (2026-12-20); el programa de Qiskit
// se ejecutó con Qiskit 2.6.3.
// Sin temas adelantados: CNOT, CZ, SWAP y Toffoli (lección 3.13), entrelazamiento
// (3.7) y orden de los qubits (3.9). El producto tensorial queda para el Módulo 5.

export default {
  id: 'multiqubit-qiskit',
  title: 'Circuitos de varios qubits, CNOT y estados de Bell',
  lede: 'Con varios qubits aparecen las compuertas que los conectan y, con ellas, el entrelazamiento. Esta lección escribe en Qiskit los cuatro estados de Bell y el estado GHZ, y repasa los métodos de las compuertas de varios qubits.',
  updated: '2026-12-20',
  essentials: [
    'Las compuertas de varios qubits son métodos que reciben varios índices: qc.cx(0, 1), qc.cz(0, 1), qc.swap(0, 1), qc.ccx(0, 1, 2).',
    'Los cuatro estados de Bell se preparan con H y CNOT, añadiendo X o Z al principio: son los pares entrelazados más sencillos.',
    'Una función de Python que construye circuitos (por ejemplo, ghz(n)) hace que el mismo código sirva para cualquier número de qubits.',
  ],

  context: {
    learn: 'Cómo se escriben en Qiskit CNOT, CZ, SWAP y Toffoli, cómo se preparan los cuatro estados de Bell y el estado GHZ de n qubits, y cómo generar circuitos con funciones.',
    why: 'Los estados de Bell son el recurso de los protocolos del Módulo 6 (teleportación y codificación superdensa), y construir circuitos con funciones es la forma habitual de escribir programas cuánticos que escalan.',
    previous: 'En [[>compuertas-multiqubit|la lección 3.13]] vimos CNOT, CZ, SWAP y Toffoli; en [[>entrelazamiento|la 3.7]], el par de Bell; y en [[>compuertas-qiskit|la 4.3]], las compuertas de un qubit en Qiskit.',
    next: 'La lección 4.5 se ocupa de las mediciones: shots, simuladores y cómo leer los resultados.',
  },

  objectives: [
    'Escribir en Qiskit CNOT, CZ, SWAP y Toffoli.',
    'Preparar los cuatro estados de Bell y el estado GHZ de n qubits.',
    'Construir circuitos con funciones de Python que reciben el número de qubits.',
  ],

  prerequisites: { lessons: ['compuertas-qiskit', 'compuertas-multiqubit'], knowledge: [] },

  introduction: [
    { type: 'table', head: ['Compuerta', 'En Qiskit', 'Argumentos'], mono: [1], rows: [
      ['CNOT', 'qc.cx(0, 1)', 'control, objetivo'],
      ['CZ', 'qc.cz(0, 1)', 'los dos qubits (es simétrica)'],
      ['SWAP', 'qc.swap(0, 1)', 'los dos qubits que se intercambian'],
      ['Toffoli', 'qc.ccx(0, 1, 2)', 'control, control, objetivo'],
    ], caption: 'Métodos de QuantumCircuit para las compuertas de la lección 3.13 [@qiskit-circuit-library].' },
  ],

  levels: {
    comprender: {
      intro: 'Los estados de Bell, el estado GHZ y circuitos que se construyen con funciones.',
      sections: [
        {
          id: 'bell',
          title: 'Los cuatro estados de Bell',
          blocks: [
            { type: 'p', text: 'El par de Bell de la lección 3.7 es uno de cuatro <b>[[estados-de-bell|estados de Bell]]</b>. Los cuatro se preparan con H en q0 y una CNOT de q0 a q1, cambiando solo el punto de partida [@nielsen2010]:' },
            { type: 'table', head: ['Nombre', 'Antes de H y CNOT', 'Estado', 'Al medir'], rows: [
              ['Φ+ (fi más)', 'nada', '$\\tfrac{1}{\\sqrt2}(|00\\rangle + |11\\rangle)$', '00 u 11'],
              ['Φ− (fi menos)', 'X en q0', '$\\tfrac{1}{\\sqrt2}(|00\\rangle - |11\\rangle)$', '00 u 11'],
              ['Ψ+ (psi más)', 'X en q1', '$\\tfrac{1}{\\sqrt2}(|01\\rangle + |10\\rangle)$', '01 o 10'],
              ['Ψ− (psi menos)', 'X en q0 y en q1', '$\\tfrac{1}{\\sqrt2}(|01\\rangle - |10\\rangle)$', '01 o 10'],
            ], caption: 'Φ+ y Φ− dan el mismo histograma, igual que Ψ+ y Ψ−: solo difieren en una fase (lección 3.15). Con una X en q0, la H produce |−⟩, y la fase se convierte en el signo de |11⟩.' },
            { type: 'p', text: 'Construye los cuatro en el editor. Pulsa «Vaciar» y coloca una X en la columna 1 (en q0, en q1 o en ambos), la H en q0 en la columna 2 y la CNOT en la columna 3. Mira las amplitudes y el código que se genera:' },
            { type: 'widget', id: 'circuit-builder', options: { preset: 'Par de Bell', tools: 'multi', code: true }, caption: 'Con la X en q0 se obtiene Φ−; en q1, Ψ+; en los dos, Ψ−. El signo negativo aparece en la columna de amplitudes.' },
          ],
        },
        {
          id: 'ghz-funcion',
          title: 'Circuitos que crecen: funciones',
          blocks: [
            { type: 'p', text: 'El estado GHZ (lección 3.9) generaliza Φ+ a n qubits: una H y una CNOT desde q0 a cada uno de los demás. Escribir esas compuertas a mano para 50 qubits sería absurdo; en su lugar, se escribe una función que recibe <code>n</code> y devuelve el circuito. Es la misma idea que una función que construye una consulta SQL o una página HTML: el circuito es un dato más que el programa genera [@qiskit-docs].' },
            { type: 'callout', kind: 'note', title: 'El circuito es un objeto de Python', text: 'Como cualquier objeto, se puede copiar (<code>qc.copy()</code>), combinar con otro (<code>qc.compose(otro)</code>), invertir (<code>qc.inverse()</code>, que aplica las compuertas inversas en orden contrario) o guardar en una lista. Eso permite construir programas grandes a partir de piezas pequeñas y probadas (Módulo 8).' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Por qué los cuatro estados de Bell son distintos aunque dos a dos den el mismo histograma.',
      sections: [
        {
          id: 'bell-amplitudes',
          title: 'Cuatro estados, dos histogramas',
          key: 'Φ+ y Φ− tienen las mismas probabilidades, pero el signo de |11⟩ es distinto. Una H en cada qubit antes de medir los distingue.',
          blocks: [
            { type: 'p', text: 'Los cuatro estados de Bell son ortogonales: una medición adecuada los distingue con certeza. Basta deshacer la preparación: una CNOT y una H en q0 devuelven cada estado de Bell a una cadena distinta (00, 01, 10 u 11). Es exactamente lo que hará la codificación superdensa del Módulo 6.' },
            { deep: true, type: 'p', text: 'Ortogonal significa que el producto interno de dos estados distintos vale 0, por ejemplo $\\langle\\Phi^+|\\Phi^-\\rangle = \\tfrac12(1 - 1) = 0$. El producto interno y la medición en la base de Bell se estudian en el Módulo 5 [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Los cuatro estados de Bell en Python puro, y GHZ con Qiskit.',
      sections: [
        {
          id: 'python-bell',
          title: 'Los cuatro estados de Bell',
          blocks: [
            { type: 'code', lang: 'python', file: 'bell.py', code: `import math

r = 1 / math.sqrt(2)

def h0(e):                       # H en q0: mezcla las parejas que solo difieren en q0
    a00, a01, a10, a11 = e
    return [r * (a00 + a01), r * (a00 - a01), r * (a10 + a11), r * (a10 - a11)]

def x1(e):                       # X en q1: intercambia las cadenas que difieren en q1
    a00, a01, a10, a11 = e
    return [a10, a11, a00, a01]

def z0(e):                       # Z en q0: cambia el signo cuando q0 vale 1
    a00, a01, a10, a11 = e
    return [a00, -a01, a10, -a11]

def cx01(e):                     # CNOT de q0 a q1: si q0 vale 1, invierte q1
    a00, a01, a10, a11 = e
    return [a00, a11, a10, a01]

def ver(nombre, e):
    texto = " ".join(f"{a:+.3f}|{c}⟩" for a, c in zip(e, ["00", "01", "10", "11"]) if abs(a) > 1e-9)
    print(f"{nombre:6} {texto}")

inicio = [1, 0, 0, 0]
ver("Φ+", cx01(h0(inicio)))
ver("Φ−", cx01(z0(h0(inicio))))
ver("Ψ+", cx01(h0(x1(inicio))))
ver("Ψ−", cx01(z0(h0(x1(inicio)))))`,
            output: `Φ+     +0.707|00⟩ +0.707|11⟩
Φ−     +0.707|00⟩ -0.707|11⟩
Ψ+     +0.707|01⟩ +0.707|10⟩
Ψ−     -0.707|01⟩ +0.707|10⟩` },
            { type: 'list', items: [
              '<b>Cada función es una compuerta</b> sobre la lista de cuatro amplitudes, en el orden |00⟩, |01⟩, |10⟩, |11⟩ (lección 3.9).',
              '<b>Aquí el signo se pone con Z tras la H</b>, que tiene el mismo efecto que una X en q0 antes de ella (H Z = X H, lección 3.11).',
              '<b>Ψ− sale como $-\\tfrac{1}{\\sqrt2}(|01\\rangle - |10\\rangle)$</b>: el mismo estado salvo una fase global (lección 3.6).',
            ] },
            { type: 'callout', kind: 'note', title: 'GHZ de n qubits con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

def ghz(n):
    qc = QuantumCircuit(n)
    qc.h(0)
    for q in range(1, n):
        qc.cx(0, q)
    qc.measure_all()             # añade un registro clásico llamado «meas»
    return qc

sampler = StatevectorSampler(seed=7)
for n in [2, 3, 4]:
    resultado = sampler.run([ghz(n)], shots=1000).result()[0]
    print(n, "qubits:", resultado.data.meas.get_counts())</code></pre>Salida con Qiskit 2.6.3:<pre><samp>2 qubits: {'11': 498, '00': 502}
3 qubits: {'111': 498, '000': 502}
4 qubits: {'1111': 498, '0000': 502}</samp></pre>Los recuentos se repiten de una fila a otra porque se usa la misma semilla y las probabilidades son las mismas: solo cambia la longitud de las cadenas [@qiskit-primitives].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«En qc.cx(0, 1), el 0 y el 1 son los valores de los qubits».', reality: 'Son los índices de los qubits: control q0 y objetivo q1. Los valores dependen del estado.' },
    { myth: '«Φ+ y Φ− son el mismo estado porque dan el mismo histograma».', reality: 'Difieren en un signo. Con una H en cada qubit antes de medir, Φ+ da 00 u 11 y Φ− da 01 o 10.' },
    { myth: '«Para circuitos grandes hay que escribir cada compuerta a mano».', reality: 'Los circuitos se generan con funciones y bucles de Python, como cualquier otra estructura de datos.' },
  ],

  summary: [
    'CNOT, CZ, SWAP y Toffoli son qc.cx, qc.cz, qc.swap y qc.ccx, con los índices de los qubits como argumentos [@qiskit-circuit-library].',
    'Los cuatro estados de Bell se preparan con H y CNOT, añadiendo X al principio; son distinguibles aunque dos a dos den el mismo histograma [@nielsen2010].',
    'Los circuitos se construyen con funciones: ghz(n) sirve para cualquier número de qubits [@qiskit-docs].',
  ],

  exercises: [
    { level: 'comprender', question: '¿Qué estado de Bell prepara <code>qc.x(1); qc.h(0); qc.cx(0, 1)</code>?', answer: 'Ψ+: la X en q1 hace que la CNOT lleve |00⟩ y |01⟩ a |10⟩ y |01⟩. Al medir sale 01 o 10.' },
    { level: 'comprender', question: 'Comprueba que Φ+ y Φ− se distinguen con una H en cada qubit: ¿qué sale en cada caso?', answer: 'Φ+ da 00 u 11, y Φ− da 01 o 10. Puedes comprobarlo en el editor añadiendo una columna con H en los dos qubits.' },
    { level: 'matematico', question: '¿Cuántas CNOT tiene el circuito ghz(n)? ¿Y cuál es su profundidad si las CNOT van una detrás de otra?', answer: '$n - 1$ CNOT. Profundidad $1 + (n-1) = n$: la H y después las CNOT, que comparten el control q0 y por eso no pueden ir a la vez.' },
    { level: 'implementar', question: 'Añade a <code>bell.py</code> una función <code>h1</code> (H en q1) y comprueba que H en los dos qubits convierte Φ− en Ψ+.', answer: '<pre><code class="language-python">def h1(e):\n    a00, a01, a10, a11 = e\n    return [r * (a00 + a10), r * (a01 + a11), r * (a00 - a10), r * (a01 - a11)]\n\nver("H H Φ−", h1(h0(cx01(z0(h0(inicio))))))</code></pre>Imprime <code>H H Φ− +0.707|01⟩ +0.707|10⟩</code>: Ψ+.' },
  ],

  references: [
    { key: 'qiskit-circuit-library', use: 'Métodos cx, cz, swap y ccx.' },
    { key: 'qiskit-docs', use: 'Composición, copia e inversión de circuitos.' },
    { key: 'qiskit-primitives', use: 'Ejecución con StatevectorSampler.' },
    { key: 'nielsen2010', use: 'Estados de Bell y su preparación.' },
  ],

  related: ['compuertas-multiqubit', 'entrelazamiento', 'varios-qubits', 'primer-circuito', 'estados-bell-recurso'],
  next: 'medicion-simulacion-qiskit',
};
