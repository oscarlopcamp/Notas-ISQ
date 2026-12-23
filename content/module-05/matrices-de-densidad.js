// Lección 5.12 — Matrices de densidad, estados mixtos y ruido
// Salida de código obtenida con CPython 3.14 (2026-12-23); el programa de Qiskit se
// ejecutó con Qiskit 2.6.3. El simulador usa src/utils/linalg.js (tests/module5.test.js).
// Formaliza la diferencia entre superposición y moneda (3.5), la decoherencia (3.16)
// y los modelos de ruido (4.8). La traza parcial solo se presenta a gran escala.

export default {
  id: 'matrices-de-densidad',
  title: 'Matrices de densidad, estados mixtos y ruido',
  lede: 'Un vector de estado describe un qubit del que lo sabemos todo. Pero un qubit ruidoso, o un qubit de un par entrelazado mirado por separado, no tiene un vector propio. Esta lección presenta la herramienta que lo describe todo, la matriz de densidad, y con ella la diferencia exacta entre superposición y azar.',
  updated: '2026-12-23',
  essentials: [
    'Una matriz de densidad ρ describe tanto estados puros (ρ = |ψ⟩⟨ψ|) como mezclas: «con probabilidad p, este estado; si no, aquel».',
    'Su diagonal son las probabilidades de 0 y 1; lo de fuera de la diagonal (las coherencias) guarda la información de fase que hace posible la interferencia.',
    'El ruido convierte estados puros en mixtos: el desfase borra las coherencias. La pureza, tr(ρ²), mide cuánto queda: 1 en un estado puro y 0,5 en la mezcla total.',
  ],

  context: {
    learn: 'Qué es una matriz de densidad, en qué se diferencian un estado puro y uno mixto, qué significan la diagonal y las coherencias, qué es la pureza, cómo describe el ruido y por qué un qubit de un par entrelazado, por separado, es una mezcla.',
    why: 'Los simuladores con ruido (lección 4.8), la caracterización de hardware (T1 y T2, lección 3.16) y la tomografía de estados trabajan con matrices de densidad. Es el lenguaje con el que se describe un qubit real.',
    previous: 'En [[>superposicion|la lección 3.5]] distinguimos superposición y moneda; en [[>ruido-decoherencia|la 3.16]], la decoherencia; en [[>ruido-qiskit|la 4.8]], los modelos de ruido; y en [[>bra-ket|la 5.4]], el producto externo.',
    next: 'Con esta lección termina el Módulo 5. El Módulo 6 usa todo lo anterior en los primeros protocolos cuánticos: la teleportación y la codificación superdensa.',
  },

  objectives: [
    'Construir la matriz de densidad de un estado puro y de una mezcla.',
    'Interpretar la diagonal y las coherencias, y calcular la pureza.',
    'Describir el desfase y el ruido como cambios en la matriz de densidad.',
  ],

  prerequisites: { lessons: ['fase-global-relativa'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En la lección 3.5 comparamos $|+\\rangle$ con una moneda: los dos dan 0 o 1 mitad y mitad, pero tras una H, $|+\\rangle$ da siempre 0 y la moneda sigue al azar. Ningún vector de estado describe la moneda, porque no es una superposición: es incertidumbre clásica sobre $|0\\rangle$ o $|1\\rangle$. La <b>[[matriz-de-densidad|matriz de densidad]]</b> describe las dos situaciones con el mismo lenguaje [@nielsen2010].' },
  ],

  levels: {
    comprender: {
      intro: 'Estados puros y mixtos, lo que dice cada parte de la matriz y el ruido.',
      sections: [
        {
          id: 'puro-mixto',
          title: 'Puros y mixtos',
          blocks: [
            { type: 'list', items: [
              '<b>Estado puro:</b> lo sabemos todo; $\\rho = |\\psi\\rangle\\langle\\psi|$, el proyector de la lección 5.4. Para $|+\\rangle$, una matriz con 0,5 en las cuatro posiciones.',
              '<b>[[estado-mixto|Estado mixto]]:</b> no sabemos en qué estado puro está, solo sus probabilidades. Se promedian las matrices: para la moneda, $\\tfrac12|0\\rangle\\langle 0| + \\tfrac12|1\\rangle\\langle 1|$, con 0,5 en la diagonal y 0 fuera de ella.',
            ] },
            { type: 'p', text: 'Las dos matrices tienen la misma diagonal, las mismas probabilidades al medir directamente. Se diferencian en lo de fuera de la diagonal, las <b>coherencias</b>: $|+\\rangle$ las tiene y la moneda no. Las coherencias guardan la fase relativa, y sin ellas no hay interferencia (lección 3.8).' },
          ],
        },
        {
          id: 'dentro-de-la-esfera',
          title: 'Dentro de la esfera de Bloch',
          blocks: [
            { type: 'p', text: 'Los estados puros son puntos de la superficie de la esfera de Bloch (lección 3.4). Los mixtos son puntos de su interior: cuanto más cerca del centro, más mezclados. El centro es la mezcla total, el azar puro, que no tiene ninguna dirección privilegiada.' },
            { type: 'widget', id: 'density-disk', caption: 'Corte de la esfera por los estados con amplitudes reales. Mezcla dos estados del borde o aplica desfase, y mira cómo el punto entra en el disco y baja la pureza.' },
          ],
        },
        {
          id: 'ruido',
          title: 'El ruido, en matrices de densidad',
          blocks: [
            { type: 'list', items: [
              '<b>Desfase (T2):</b> las coherencias se encogen hacia 0, y la diagonal no cambia. Es la pérdida de fase de la lección 3.16, que no se ve midiendo directamente, solo tras mezclar.',
              '<b>Relajación (T1):</b> la diagonal se desplaza hacia $|0\\rangle$ y las coherencias también se encogen.',
              '<b>Error despolarizante</b> (lección 4.8): con probabilidad $p$, el estado se sustituye por la mezcla total; el punto se acerca al centro en todas las direcciones.',
            ] },
            { type: 'p', text: 'La <b>pureza</b>, $\\mathrm{tr}(\\rho^2)$, resume cuánto queda: vale 1 en los estados puros y 0,5 en la mezcla total de un qubit.' },
          ],
        },
        {
          id: 'entrelazamiento',
          title: 'Un qubit entrelazado, por separado, es una mezcla',
          blocks: [
            { type: 'p', text: 'En un par de Bell, el par completo está en un estado puro. Pero si se mira solo uno de los qubits, olvidando el otro, su matriz de densidad es la de la moneda: la mezcla total. Esa operación de «olvidar» un qubit se llama <b>traza parcial</b>. Por eso un qubit entrelazado no tiene vector de estado propio (lección 3.7), y por eso la decoherencia, que entrelaza el qubit con su entorno, lo convierte en una mezcla (lección 3.8).' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Las dos matrices de la lección 3.5, y la pureza.',
      sections: [
        {
          id: 'calculo',
          title: '|+⟩ frente a la moneda',
          key: 'ρ = Σ p_k |ψ_k⟩⟨ψ_k|. La diagonal son probabilidades; las coherencias, fase. Pureza: tr(ρ²), entre 0,5 y 1 para un qubit.',
          blocks: [
            { type: 'math', tex: '\\rho_{|+\\rangle} = \\begin{pmatrix} 0{,}5 & 0{,}5 \\\\ 0{,}5 & 0{,}5 \\end{pmatrix}, \\qquad \\rho_{\\text{moneda}} = \\begin{pmatrix} 0{,}5 & 0 \\\\ 0 & 0{,}5 \\end{pmatrix}' },
            { type: 'p', text: 'Pureza de la moneda: $\\rho^2$ tiene 0,25 en la diagonal, y su traza (la suma de la diagonal) es 0,5. Para $|+\\rangle$, $\\rho^2 = \\rho$ (es un proyector) y la traza es 1.' },
            { deep: true, type: 'p', text: 'La regla de Born con matrices de densidad es $P(k) = \\mathrm{tr}(P_k\\,\\rho)$, y una compuerta actúa como $\\rho \\to U\\rho\\,U^\\dagger$. El ruido general se describe con canales $\\rho \\to \\sum_j K_j \\rho K_j^\\dagger$ (operadores de Kraus); por ejemplo, el despolarizante es $\\rho \\to (1-p)\\rho + p\\,I/2$. El vector de Bloch se obtiene de $\\rho = \\tfrac12(I + xX + yY + zZ)$, y la pureza vale $\\tfrac12(1 + x^2 + y^2 + z^2)$ [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Matrices de densidad en Python, y la traza parcial con Qiskit.',
      sections: [
        {
          id: 'python-densidad',
          title: 'Puro, mezcla y desfase',
          blocks: [
            { type: 'code', lang: 'python', file: 'densidad.py', code: `import math

r = 1 / math.sqrt(2)

def densidad(psi):
    """ρ = |ψ⟩⟨ψ|."""
    return [[a * b.conjugate() for b in psi] for a in psi]

def mezcla(p, rho1, rho2):
    return [[p * rho1[i][j] + (1 - p) * rho2[i][j] for j in range(2)] for i in range(2)]

def pureza(rho):
    return sum(rho[i][k] * rho[k][i] for i in range(2) for k in range(2)).real

def ver(rho):
    return [[round(x.real, 3) for x in fila] for fila in rho]

mas = densidad([r, r])
moneda = mezcla(0.5, densidad([1, 0]), densidad([0, 1]))
print("|+⟩:      ρ =", ver(mas), " pureza", round(pureza(mas), 3))
print("moneda:   ρ =", ver(moneda), " pureza", round(pureza(moneda), 3))
desfasado = [[mas[0][0], 0.4 * mas[0][1]], [0.4 * mas[1][0], mas[1][1]]]
print("desfase:  ρ =", ver(desfasado), " pureza", round(pureza(desfasado), 3))`,
            output: `|+⟩:      ρ = [[0.5, 0.5], [0.5, 0.5]]  pureza 1.0
moneda:   ρ = [[0.5, 0.0], [0.0, 0.5]]  pureza 0.5
desfase:  ρ = [[0.5, 0.2], [0.2, 0.5]]  pureza 0.58` },
            { type: 'list', items: [
              '<b><code>pureza</code></b> calcula la traza de $\\rho^2$ sumando $\\rho_{ik}\\,\\rho_{ki}$: la diagonal del producto.',
              '<b>El desfase</b> multiplica las coherencias por 0,4, como haría una espera comparable a T2 (lección 3.16); la diagonal no cambia.',
            ] },
            { type: 'callout', kind: 'note', title: 'Un qubit del par de Bell, con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.quantum_info import DensityMatrix, partial_trace

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
rho = DensityMatrix(bell)
print("pureza del par:", round(rho.purity().real, 3))
solo_q0 = partial_trace(rho, [1])            # olvidar q1 y quedarse con q0
print("ρ de q0 solo:", solo_q0.data.real.round(3).tolist())
print("pureza de q0 solo:", round(solo_q0.purity().real, 3))</code></pre>Salida con Qiskit 2.6.3:<pre><samp>pureza del par: 1.0
ρ de q0 solo: [[0.5, 0.0], [0.0, 0.5]]
pureza de q0 solo: 0.5</samp></pre>El par es puro, pero cada qubit por separado es la mezcla total: la misma matriz que la moneda [@qiskit-docs].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Un estado mixto es una superposición».', reality: 'No: una superposición es un estado puro con coherencias. Una mezcla describe ignorancia clásica y no produce interferencia.' },
    { myth: '«Si las probabilidades de 0 y 1 coinciden, los estados son iguales».', reality: '|+⟩ y la moneda tienen la misma diagonal, pero distintas coherencias: se distinguen tras una H.' },
    { myth: '«Cada qubit de un par entrelazado está en algún estado puro que no conocemos».', reality: 'Por separado, cada uno es una mezcla; solo el par completo tiene un estado puro.' },
  ],

  summary: [
    'La matriz de densidad describe estados puros (|ψ⟩⟨ψ|) y mezclas (promedios de ellos) [@nielsen2010].',
    'Diagonal: probabilidades. Coherencias: fase e interferencia. Pureza tr(ρ²): 1 en un estado puro, 0,5 en la mezcla total de un qubit.',
    'El ruido lleva los estados hacia el interior de la esfera de Bloch; un qubit entrelazado, por separado, es una mezcla [@qiskit-docs].',
  ],

  exercises: [
    { level: 'comprender', question: '¿Qué matriz de densidad tiene $|1\\rangle$? ¿Y la mezcla «70 % $|0\\rangle$, 30 % $|1\\rangle$»?', answer: '$|1\\rangle$: un 1 en la esquina inferior derecha y 0 en el resto. La mezcla: 0,7 y 0,3 en la diagonal, y 0 fuera de ella.' },
    { level: 'comprender', question: 'Un experimento de desfase (lección 3.16) prepara $|+\\rangle$ y espera mucho más que T2. ¿Qué matriz de densidad queda?', answer: 'La de la moneda: 0,5 en la diagonal y coherencias nulas. Tras la H, mitad y mitad.' },
    { level: 'matematico', question: 'Calcula la pureza de la mezcla 70 % / 30 % del primer ejercicio.', answer: '$0{,}7^2 + 0{,}3^2 = 0{,}58$.' },
    { level: 'implementar', question: 'Usa <code>mezcla</code> para obtener el estado con pureza 0,58 del ejercicio anterior y compruébalo.', answer: '<pre><code class="language-python">rho = mezcla(0.7, densidad([1, 0]), densidad([0, 1]))\nprint(ver(rho), round(pureza(rho), 3))</code></pre>Imprime <code>[[0.7, 0.0], [0.0, 0.3]] 0.58</code>.' },
  ],

  references: [
    { key: 'nielsen2010', use: 'Matrices de densidad, pureza, canales de ruido y traza parcial.' },
    { key: 'qiskit-docs', use: 'DensityMatrix y partial_trace.' },
  ],

  related: ['superposicion', 'ruido-decoherencia', 'ruido-qiskit', 'bra-ket', 'entrelazamiento'],
  next: 'que-es-protocolo',
};
