// Lección 5.9 — Producto tensorial y estados de múltiples qubits
// Salida de código obtenida con CPython 3.14 (2026-12-23); el programa de Qiskit se
// ejecutó con Qiskit 2.6.3 (mismos resultados). El simulador usa kron y kronVec de
// src/utils/linalg.js (tests/module5.test.js).
// Se apoya en los qubits independientes (3.9), el entrelazamiento (3.7) y el orden de Qiskit.

export default {
  id: 'producto-tensorial',
  title: 'Producto tensorial y estados de múltiples qubits',
  lede: 'En la lección 3.9 vimos que las amplitudes de qubits independientes se multiplican. Esa operación tiene nombre: producto tensorial. Esta lección la formaliza para estados y para compuertas, explica el orden de Qiskit con ella y la usa para definir con precisión qué es el entrelazamiento.',
  updated: '2026-12-23',
  essentials: [
    'El producto tensorial ⊗ combina dos qubits independientes en un estado de dos qubits: cada amplitud de uno por cada amplitud del otro.',
    'Una compuerta aplicada a un solo qubit de un registro es la matriz I ⊗ G (o G ⊗ I): un producto tensorial de matrices.',
    'Un estado de varios qubits está entrelazado si no se puede escribir como producto tensorial de estados de cada qubit.',
  ],

  context: {
    learn: 'Qué es el producto tensorial de vectores y de matrices, cómo se escribe el estado de varios qubits independientes, cuál es la matriz de una compuerta que actúa sobre un solo qubit de un registro, y la definición matemática de entrelazamiento.',
    why: 'Toda la teoría de varios qubits, las matrices de CNOT y CZ y la definición de entrelazamiento se escriben con productos tensoriales. Es la pieza que convierte las reglas de un qubit en reglas para cualquier número de ellos.',
    previous: 'En [[>varios-qubits|la lección 3.9]] multiplicamos amplitudes de qubits independientes y vimos el orden de Qiskit; en [[>entrelazamiento|la 3.7]], el entrelazamiento; y en [[>matrices-de-compuertas|la 5.8]], las matrices de un qubit.',
    next: 'La lección 5.10 escribe la regla de Born con proyectores, incluida la medición de un solo qubit de un registro.',
  },

  objectives: [
    'Calcular el producto tensorial de dos estados de un qubit, respetando el orden de Qiskit.',
    'Construir la matriz 4×4 de una compuerta que actúa sobre un solo qubit.',
    'Decidir si un estado de dos qubits es producto o está entrelazado.',
  ],

  prerequisites: { lessons: ['matrices-de-compuertas', 'varios-qubits'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'El <b>[[producto-tensorial|producto tensorial]]</b> de dos vectores, $|a\\rangle \\otimes |b\\rangle$, es la lista de todos los productos de una amplitud de $a$ por una de $b$. Con dos qubits salen cuatro números, uno por cadena: es la regla de la lección 3.9 con nombre propio. Se abrevia $|a\\rangle|b\\rangle$, o $|ab\\rangle$ cuando son estados base [@nielsen2010].' },
  ],

  levels: {
    comprender: {
      intro: 'Estados y compuertas de varios qubits, y el entrelazamiento.',
      sections: [
        {
          id: 'estados',
          title: 'Estados: una tabla de multiplicar',
          blocks: [
            { type: 'p', text: 'Si q1 está en $(a_0, a_1)$ y q0 en $(b_0, b_1)$, el estado conjunto tiene la amplitud $a_i b_j$ para la cadena $|i j\\rangle$. En el orden de Qiskit, q0 es el bit de la derecha (lección 3.9), así que se escribe $|q_1\\rangle \\otimes |q_0\\rangle$: <b>el qubit de mayor número va a la izquierda del producto</b>.' },
            { type: 'widget', id: 'tensor-builder', caption: 'La tabla de arriba es el producto tensorial: cada celda es una amplitud de q1 por una de q0. Abajo, la matriz 4×4 de una compuerta aplicada solo a q0.' },
          ],
        },
        {
          id: 'compuertas',
          title: 'Compuertas sobre un solo qubit',
          blocks: [
            { type: 'p', text: 'Una compuerta G aplicada solo a q0, con q1 sin tocar, es la matriz $I \\otimes G$: el producto tensorial de la identidad (para q1) y G (para q0). Es una matriz de 4×4 hecha de bloques: G repetida en la diagonal. Si se aplica a q1, es $G \\otimes I$. Las compuertas de dos qubits, como CNOT o CZ, son matrices de 4×4 que no se pueden partir así, y por eso pueden crear entrelazamiento (lección 3.13).' },
            { type: 'callout', kind: 'warning', title: 'El orden cambia según el libro', text: 'Muchos libros, como el de Nielsen y Chuang, escriben el qubit 0 a la izquierda, al revés que Qiskit. La misma CNOT tiene entonces otra matriz. Al copiar una matriz de un artículo, hay que comprobar qué convenio usa (lección 3.9) [@qiskit-bit-ordering].' },
          ],
        },
        {
          id: 'entrelazamiento',
          title: 'Entrelazamiento, con precisión',
          blocks: [
            { type: 'p', text: 'Ahora se puede definir sin ambigüedad: un estado de dos qubits es un <b>estado producto</b> si se puede escribir como $|a\\rangle \\otimes |b\\rangle$, y está <b>entrelazado</b> si no se puede. Para dos qubits hay una prueba sencilla: el estado $(a_{00}, a_{01}, a_{10}, a_{11})$ es producto si y solo si $a_{00} a_{11} = a_{01} a_{10}$. En el par de Bell, $0{,}707 \\cdot 0{,}707 \\neq 0 \\cdot 0$: entrelazado.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'El producto tensorial de vectores y de matrices, con ejemplos.',
      sections: [
        {
          id: 'kron',
          title: 'Productos tensoriales',
          key: 'Vectores: cada amplitud del primero por el vector entero del segundo, en orden. Matrices: cada elemento de la primera por la matriz entera de la segunda, como bloques.',
          blocks: [
            { type: 'math', tex: '\\begin{pmatrix} a_0 \\\\ a_1 \\end{pmatrix} \\otimes \\begin{pmatrix} b_0 \\\\ b_1 \\end{pmatrix} = \\begin{pmatrix} a_0 b_0 \\\\ a_0 b_1 \\\\ a_1 b_0 \\\\ a_1 b_1 \\end{pmatrix}, \\qquad I \\otimes H = \\begin{pmatrix} H & 0 \\\\ 0 & H \\end{pmatrix}' },
            { type: 'p', text: 'Ejemplo: $|0\\rangle \\otimes |+\\rangle = (1 \\cdot 0{,}707,\\ 1 \\cdot 0{,}707,\\ 0,\\ 0)$: las cadenas 00 y 01, mitad y mitad. q1 vale siempre 0 y q0 está en superposición.' },
            { deep: true, type: 'p', text: 'Propiedades: $(A \\otimes B)(|a\\rangle \\otimes |b\\rangle) = A|a\\rangle \\otimes B|b\\rangle$ y $(A \\otimes B)(C \\otimes D) = AC \\otimes BD$. La dimensión se multiplica: $n$ qubits viven en un espacio de dimensión $2^n$, el producto tensorial de $n$ espacios de dimensión 2. La CNOT con control q0 y objetivo q1 se escribe «si q0 vale 0, nada; si vale 1, X en q1». Con el control como primer factor (convenio de Nielsen y Chuang) es $|0\\rangle\\langle 0| \\otimes I + |1\\rangle\\langle 1| \\otimes X$; con el orden de Qiskit, en el que q1 va a la izquierda, es $I \\otimes |0\\rangle\\langle 0| + X \\otimes |1\\rangle\\langle 1|$ [@nielsen2010; @qiskit-bit-ordering].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Producto tensorial en Python y con Qiskit.',
      sections: [
        {
          id: 'python-tensorial',
          title: 'kron para vectores y matrices',
          blocks: [
            { type: 'code', lang: 'python', file: 'tensorial.py', code: `import math

r = 1 / math.sqrt(2)

def kron(u, v):
    """Producto tensorial de dos vectores: cada amplitud de u por cada una de v."""
    return [a * b for a in u for b in v]

def kron_matrices(A, B):
    return [[a * b for a in fila_a for b in fila_b] for fila_a in A for fila_b in B]

q1, q0 = [1, 0], [r, r]                      # q1 en |0⟩, q0 en |+⟩
estado = kron(q1, q0)                        # orden de Qiskit: q1 ⊗ q0 (q0 a la derecha)
print("|0⟩ ⊗ |+⟩ =", [round(a, 3) for a in estado], "→ cadenas 00, 01, 10, 11")

I, H = [[1, 0], [0, 1]], [[r, r], [r, -r]]
IH = kron_matrices(I, H)                     # H solo sobre q0
print("I ⊗ H, primera fila:", [round(x, 3) for x in IH[0]])

def es_producto(e):
    a00, a01, a10, a11 = e
    return abs(a00 * a11 - a01 * a10) < 1e-9

print("¿|0⟩ ⊗ |+⟩ es producto?", es_producto(estado))
print("¿Bell es producto?", es_producto([r, 0, 0, r]))`,
            output: `|0⟩ ⊗ |+⟩ = [0.707, 0.707, 0.0, 0.0] → cadenas 00, 01, 10, 11
I ⊗ H, primera fila: [0.707, 0.707, 0.0, 0.0]
¿|0⟩ ⊗ |+⟩ es producto? True
¿Bell es producto? False` },
            { type: 'list', items: [
              '<b><code>kron</code></b> se llama así por el producto de Kronecker, el nombre del producto tensorial con matrices concretas.',
              '<b><code>es_producto</code></b> aplica la prueba de la sección anterior; solo vale para dos qubits.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.quantum_info import Operator, Statevector

q1 = Statevector.from_label("0")
q0 = Statevector.from_label("+")
print(q1.tensor(q0).data.real.round(3))      # |0⟩ ⊗ |+⟩, orden 00, 01, 10, 11

qc = QuantumCircuit(2)
qc.h(0)                                      # H solo sobre q0
print(Operator(qc).data.real.round(3))       # la matriz I ⊗ H</code></pre>Salida con Qiskit 2.6.3:<pre><samp>[0.707 0.707 0.    0.   ]
[[ 0.707  0.707  0.     0.   ]
 [ 0.707 -0.707  0.     0.   ]
 [ 0.     0.     0.707  0.707]
 [ 0.     0.     0.707 -0.707]]</samp></pre><code>a.tensor(b)</code> calcula $a \\otimes b$; con el orden de Qiskit, el último factor es q0 [@qiskit-docs].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«El estado de dos qubits es la lista de los dos estados juntos (4 números en total)».', reality: 'Coinciden en número, pero no en contenido: son los cuatro productos cruzados. Con n qubits son 2ⁿ números, no 2n.' },
    { myth: '«Todo estado de dos qubits se puede partir en uno para cada qubit».', reality: 'Solo los estados producto. Los entrelazados, como el par de Bell, no.' },
    { myth: '«I ⊗ G y G ⊗ I son la misma matriz».', reality: 'Actúan sobre qubits distintos. Con el orden de Qiskit, I ⊗ G actúa sobre q0 y G ⊗ I, sobre q1.' },
  ],

  summary: [
    'El producto tensorial multiplica cada amplitud de un estado por cada una del otro; en Qiskit, |q1⟩ ⊗ |q0⟩ [@nielsen2010; @qiskit-bit-ordering].',
    'Una compuerta sobre un solo qubit es I ⊗ G o G ⊗ I; las de dos qubits que no se descomponen así pueden entrelazar.',
    'Entrelazado significa que no se puede escribir como producto tensorial; con dos qubits, cuando a₀₀a₁₁ ≠ a₀₁a₁₀.',
  ],

  exercises: [
    { level: 'comprender', question: '¿Qué estado es $|1\\rangle \\otimes |0\\rangle$ en el orden de Qiskit? ¿Qué cadena se mide?', answer: '$|10\\rangle$: q1 vale 1 y q0 vale 0. Se mide la cadena 10, el número 2.' },
    { level: 'comprender', question: '¿Es producto el estado $\\tfrac12(|00\\rangle + |01\\rangle + |10\\rangle + |11\\rangle)$?', answer: 'Sí: es $|+\\rangle \\otimes |+\\rangle$. La prueba: $\\tfrac12 \\cdot \\tfrac12 = \\tfrac12 \\cdot \\tfrac12$.' },
    { level: 'matematico', question: 'Calcula $|+\\rangle \\otimes |-\\rangle$.', answer: '$(0{,}707 \\cdot 0{,}707,\\ 0{,}707 \\cdot (-0{,}707),\\ 0{,}707 \\cdot 0{,}707,\\ 0{,}707 \\cdot (-0{,}707)) = (0{,}5,\\ -0{,}5,\\ 0{,}5,\\ -0{,}5)$.' },
    { level: 'implementar', question: 'Usa <code>kron_matrices</code> para construir $H \\otimes I$ (H sobre q1) y muestra su primera fila.', answer: '<pre><code class="language-python">HI = kron_matrices(H, I)\nprint([round(x, 3) for x in HI[0]])</code></pre>Imprime <code>[0.707, 0.0, 0.707, 0.0]</code>: mezcla las cadenas que difieren en q1 (00 y 10).' },
  ],

  references: [
    { key: 'nielsen2010', use: 'Producto tensorial, estados producto y entrelazados.' },
    { key: 'qiskit-bit-ordering', use: 'Orden de los factores en Qiskit.' },
    { key: 'qiskit-docs', use: 'Statevector.tensor y Operator.' },
  ],

  related: ['varios-qubits', 'entrelazamiento', 'compuertas-multiqubit', 'matrices-de-compuertas', 'regla-de-born'],
  next: 'regla-de-born',
};
