// Lección 5.8 — Matrices de compuertas
// Salida de código obtenida con CPython 3.14 (2026-12-23); el programa de Qiskit se
// ejecutó con Qiskit 2.6.3. Reúne las compuertas de las lecciones 3.11, 3.12 y 4.3.
// Las matrices de dos qubits necesitan el producto tensorial (5.9) y se ven allí.

export default {
  id: 'matrices-de-compuertas',
  title: 'Matrices de compuertas',
  lede: 'Esta lección reúne en un solo lugar las matrices de todas las compuertas de un qubit que hemos usado, desde X hasta las de ángulo arbitrario, y muestra cómo las identidades del Módulo 3, como H Z H = X o T T = S, se convierten en simples productos de matrices.',
  updated: '2026-12-23',
  essentials: [
    'Cada compuerta de un qubit es una matriz unitaria de 2×2; su primera columna es lo que hace con |0⟩ y la segunda, lo que hace con |1⟩.',
    'Las identidades del Módulo 3 (H Z H = X, T T = S, S S = Z) se comprueban multiplicando matrices.',
    'Las compuertas con ángulo, como RY(θ) o P(φ), son matrices cuyas entradas dependen del ángulo; S, T y Z son casos de P.',
  ],

  context: {
    learn: 'Las matrices de X, Y, Z, H, S, T y sus inversas; las de las compuertas con ángulo; y cómo comprobar con matrices las identidades entre compuertas y la fase global.',
    why: 'La documentación de Qiskit, los artículos y los compiladores describen las compuertas por sus matrices. Tener esta tabla a mano permite verificar cualquier circuito pequeño sin ejecutarlo.',
    previous: 'En [[>compuertas-x-h-z|las lecciones 3.11]], [[>compuertas-y-s-t|3.12]] y [[>compuertas-qiskit|4.3]] vimos las compuertas como giros; en [[>matrices|la 5.5]], el producto de matrices; y en [[>operadores|la 5.6]], que toda compuerta es unitaria.',
    next: 'La lección 5.9 pasa a varios qubits con el producto tensorial, que permite escribir las matrices de CNOT, CZ y SWAP.',
  },

  objectives: [
    'Escribir de memoria las matrices de X, Z y H, y reconocer las de Y, S y T.',
    'Comprobar identidades entre compuertas multiplicando sus matrices.',
    'Escribir las matrices de RY(θ) y P(φ) y reconocer las compuertas fijas como casos particulares.',
  ],

  prerequisites: { lessons: ['autovalores'], knowledge: [] },

  introduction: [
    { type: 'table', head: ['Compuerta', 'Matriz', 'Qué hace'], rows: [
      ['X', '$\\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}$', 'Intercambia las amplitudes'],
      ['Z', '$\\begin{pmatrix} 1 & 0 \\\\ 0 & -1 \\end{pmatrix}$', 'Cambia el signo de la amplitud del 1'],
      ['H', '$\\tfrac{1}{\\sqrt2}\\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix}$', 'Suma y resta las amplitudes'],
      ['Y', '$\\begin{pmatrix} 0 & -i \\\\ i & 0 \\end{pmatrix}$', 'Intercambia y añade fases: $iXZ$'],
      ['S', '$\\begin{pmatrix} 1 & 0 \\\\ 0 & i \\end{pmatrix}$', 'Fase de 90° en la amplitud del 1'],
      ['T', '$\\begin{pmatrix} 1 & 0 \\\\ 0 & e^{i\\pi/4} \\end{pmatrix}$', 'Fase de 45° en la amplitud del 1'],
    ], caption: 'S† y T† son las adjuntas: −i y $e^{-i\\pi/4}$ en la esquina inferior [@nielsen2010].' },
  ],

  levels: {
    comprender: {
      intro: 'Leer las matrices y comprobar identidades con ellas.',
      sections: [
        {
          id: 'leer',
          title: 'Cómo leer una matriz de compuerta',
          blocks: [
            { type: 'p', text: 'Truco para recordarlas: <b>la primera columna es lo que la compuerta hace con $|0\\rangle$ y la segunda, lo que hace con $|1\\rangle$</b>. La primera columna de H es $(0{,}707,\\ 0{,}707)$: lleva $|0\\rangle$ a $|+\\rangle$. La de X es $(0,\\ 1)$: lleva $|0\\rangle$ a $|1\\rangle$. Las compuertas de fase (Z, S, T) son diagonales: no mezclan, solo multiplican la amplitud del 1 por un número de módulo 1 (lección 5.1).' },
          ],
        },
        {
          id: 'identidades',
          title: 'Las identidades del Módulo 3, con matrices',
          blocks: [
            { type: 'p', text: 'Ahora las reglas que descubrimos girando la esfera son productos de matrices. Compruébalas: H, Z, H da la matriz de X; S, S, la de Z; y H, S no es lo mismo que S, H.' },
            { type: 'widget', id: 'matrix-vector', caption: 'Las matrices de S y T son complejas: i se muestra como «i» y $e^{i\\pi/4}$ como 0,707 + 0,707i. Recuerda que el producto se escribe en orden inverso al circuito.' },
            { type: 'callout', kind: 'note', title: 'Iguales salvo fase global', text: 'Y no es igual a «Z y después X»: $XZ = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$ e $Y = i \\cdot XZ$. Difieren en el factor $i$, que multiplica todo el estado: una fase global, inobservable (lección 3.6). Es lo que Qiskit distingue con == frente a .equiv() (lección 4.6).' },
          ],
        },
        {
          id: 'con-angulo',
          title: 'Compuertas con ángulo',
          blocks: [
            { type: 'table', head: ['Compuerta', 'Matriz', 'Casos particulares'], rows: [
              ['RY(θ)', '$\\begin{pmatrix} \\cos\\frac{\\theta}{2} & -\\sin\\frac{\\theta}{2} \\\\ \\sin\\frac{\\theta}{2} & \\cos\\frac{\\theta}{2} \\end{pmatrix}$', 'RY(180°) lleva $|0\\rangle$ a $|1\\rangle$, como X'],
              ['P(φ)', '$\\begin{pmatrix} 1 & 0 \\\\ 0 & e^{i\\varphi} \\end{pmatrix}$', 'P(180°) = Z, P(90°) = S, P(45°) = T'],
              ['RZ(φ)', '$\\begin{pmatrix} e^{-i\\varphi/2} & 0 \\\\ 0 & e^{i\\varphi/2} \\end{pmatrix}$', 'P(φ) salvo la fase global $e^{-i\\varphi/2}$'],
            ], caption: 'Las de la lección 4.3, con sus matrices [@qiskit-circuit-library].' },
            { type: 'p', text: 'RY(θ) es real: es un giro del plano de amplitudes de la lección 5.2, de ángulo θ/2. P(φ) solo multiplica la amplitud del 1 por un número de módulo 1 y fase φ. La mitad del ángulo en RY explica por qué el ángulo de la esfera de Bloch es el doble del ángulo entre las flechas del plano (lección 5.2).' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Una identidad comprobada a mano.',
      sections: [
        {
          id: 'tt-s',
          title: 'T · T = S',
          key: 'Multiplicar dos matrices diagonales multiplica sus diagonales: dos fases de 45° dan una de 90°.',
          blocks: [
            { type: 'math', tex: 'T \\cdot T = \\begin{pmatrix} 1 & 0 \\\\ 0 & e^{i\\pi/4} \\end{pmatrix}\\begin{pmatrix} 1 & 0 \\\\ 0 & e^{i\\pi/4} \\end{pmatrix} = \\begin{pmatrix} 1 & 0 \\\\ 0 & e^{i\\pi/2} \\end{pmatrix} = \\begin{pmatrix} 1 & 0 \\\\ 0 & i \\end{pmatrix} = S' },
            { type: 'p', text: 'Las fases se suman al multiplicar (lección 5.1): 45° + 45° = 90°.' },
            { deep: true, type: 'p', text: 'Las compuertas de rotación son exponenciales de matrices de Pauli: $R_Y(\\theta) = e^{-i\\theta Y/2}$, $R_Z(\\varphi) = e^{-i\\varphi Z/2}$ y $R_X(\\theta) = e^{-i\\theta X/2}$. Toda compuerta de un qubit se puede escribir, salvo una fase global, como $R_Z(\\alpha)\\,R_Y(\\beta)\\,R_Z(\\gamma)$ (descomposición de Euler), la base de que <code>rz</code> y <code>sx</code> basten en el hardware de IBM (lección 4.7) [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Las matrices de las compuertas en Python, y lo mismo con Qiskit.',
      sections: [
        {
          id: 'python-compuertas',
          title: 'Comprobar identidades',
          blocks: [
            { type: 'code', lang: 'python', file: 'compuertas_matrices.py', code: `import cmath
import math

r = 1 / math.sqrt(2)
X = [[0, 1], [1, 0]]
Z = [[1, 0], [0, -1]]
H = [[r, r], [r, -r]]
S = [[1, 0], [0, 1j]]
T = [[1, 0], [0, cmath.exp(1j * math.pi / 4)]]

def producto(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(2)) for j in range(2)] for i in range(2)]

def circuito(*compuertas):
    """Matriz de un circuito: la primera compuerta queda a la derecha del producto."""
    M = [[1, 0], [0, 1]]
    for G in compuertas:
        M = producto(G, M)
    return M

def iguales(A, B):
    return all(abs(A[i][j] - B[i][j]) < 1e-9 for i in range(2) for j in range(2))

print("H, Z, H = X:", iguales(circuito(H, Z, H), X))
print("T, T = S:", iguales(circuito(T, T), S))
print("S, S = Z:", iguales(circuito(S, S), Z))

def ry(theta):
    c, s = math.cos(theta / 2), math.sin(theta / 2)
    return [[c, -s], [s, c]]

M = ry(math.radians(60))
print("RY(60°) =", [[round(x, 3) for x in fila] for fila in M], "→ P(0) desde |0⟩ =", round(M[0][0] ** 2, 2))`,
            output: `H, Z, H = X: True
T, T = S: True
S, S = Z: True
RY(60°) = [[0.866, -0.5], [0.5, 0.866]] → P(0) desde |0⟩ = 0.75` },
            { type: 'list', items: [
              '<b><code>circuito</code></b> recibe las compuertas en el orden del dibujo y las multiplica en el orden correcto, cada nueva a la izquierda.',
              '<b>La última línea</b> recupera el 75 % de la lección 4.3: la primera columna de RY(60°) es el estado resultante.',
            ] },
            { type: 'callout', kind: 'note', title: 'La matriz de un circuito con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.quantum_info import Operator

qc = QuantumCircuit(1)
qc.h(0)                          # primero H
qc.s(0)                          # después S
print(Operator(qc).data.round(3))    # la matriz S·H</code></pre>Salida con Qiskit 2.6.3:<pre><samp>[[0.707+0.j    0.707+0.j   ]
 [0.   +0.707j 0.   -0.707j]]</samp></pre>Es la misma matriz S·H que calculamos en la lección 5.5. <code>Operator(qc).data</code> es un array de NumPy, y <code>.round(3)</code> redondea sus elementos [@qiskit-docs].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Y es exactamente Z seguida de X».', reality: 'Es i veces esa matriz: igual salvo una fase global, que no se puede observar.' },
    { myth: '«RZ y P son la misma compuerta».', reality: 'Difieren en la fase global e^{−iφ/2}: son equivalentes, no idénticas, y Qiskit las distingue con ==.' },
    { myth: '«Las matrices de compuertas son arbitrarias».', reality: 'Cada columna es lo que la compuerta hace con un estado base, y todas son unitarias.' },
  ],

  summary: [
    'X, Z, H, Y, S y T son matrices unitarias de 2×2; las columnas dicen qué hacen con |0⟩ y |1⟩ [@nielsen2010].',
    'H Z H = X, T T = S y S S = Z son productos de matrices; Y = iXZ difiere de Z, X en una fase global.',
    'RY(θ) gira el plano de amplitudes θ/2; P(φ) multiplica la amplitud del 1 por e^{iφ}; S, T y Z son casos de P [@qiskit-circuit-library].',
  ],

  exercises: [
    { level: 'comprender', question: 'Sin calcular, ¿qué hace la matriz $\\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}\\begin{pmatrix} 1 & 0 \\\\ 0 & -1 \\end{pmatrix}$ con $|0\\rangle$?', answer: 'Primero se aplica la de la derecha (Z), que deja $|0\\rangle$ igual, y después X, que lo lleva a $|1\\rangle$.' },
    { level: 'comprender', question: '¿Qué ángulo φ de P da la compuerta T†?', answer: '$\\varphi = -45°$ (o 315°): $T^\\dagger = P(-\\pi/4)$.' },
    { level: 'matematico', question: 'Calcula $H \\cdot X \\cdot H$ y comprueba que da Z.', answer: '$XH = \\tfrac{1}{\\sqrt2}\\begin{pmatrix} 1 & -1 \\\\ 1 & 1 \\end{pmatrix}$, y $H \\cdot XH = \\tfrac12\\begin{pmatrix} 2 & 0 \\\\ 0 & -2 \\end{pmatrix} = Z$.' },
    { level: 'implementar', question: 'Añade a <code>compuertas_matrices.py</code> la comprobación de que ocho T seguidas dan la identidad.', answer: '<pre><code class="language-python">print("T × 8 = I:", iguales(circuito(*[T] * 8), [[1, 0], [0, 1]]))</code></pre>Imprime <code>True</code>.' },
  ],

  references: [
    { key: 'nielsen2010', use: 'Matrices de las compuertas de un qubit, rotaciones y descomposición de Euler.' },
    { key: 'qiskit-circuit-library', use: 'Compuertas con ángulo de Qiskit y sus matrices.' },
    { key: 'qiskit-docs', use: 'Operator(qc).data.' },
  ],

  related: ['compuertas-x-h-z', 'compuertas-y-s-t', 'compuertas-qiskit', 'matrices', 'producto-tensorial'],
  next: 'producto-tensorial',
};
