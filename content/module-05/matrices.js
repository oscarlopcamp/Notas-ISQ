// Lección 5.5 — Matrices, conjugación y matriz adjunta
// Salida de código obtenida con CPython 3.14 (2026-12-23). El simulador usa
// src/utils/linalg.js (tests/module5.test.js).
// Se apoya en las compuertas (3.11–3.13), Operator (4.6) y el producto externo (5.4).

export default {
  id: 'matrices',
  title: 'Matrices, conjugación y matriz adjunta',
  lede: 'Una compuerta es una matriz, y aplicarla es multiplicar esa matriz por el vector de estado. Esta lección explica cómo se multiplican las matrices, por qué el orden del producto es el contrario al del circuito, y qué es la matriz adjunta, la que deshace una compuerta.',
  updated: '2026-12-23',
  essentials: [
    'Una matriz es una tabla de números; multiplicarla por un vector combina cada fila con la columna del vector. Así actúa una compuerta sobre un estado.',
    'Encadenar compuertas es multiplicar sus matrices, pero en orden inverso: la primera compuerta del circuito queda a la derecha, junto al vector.',
    'La adjunta M† se obtiene trasponiendo y conjugando. Para una compuerta, la adjunta es la compuerta que la deshace: S† deshace S.',
  ],

  context: {
    learn: 'Cómo se multiplica una matriz por un vector y por otra matriz, por qué el orden importa, y qué son la traspuesta, la conjugada y la adjunta.',
    why: 'Qiskit describe cada compuerta y cada circuito con una matriz (Operator, lección 4.6). Leer y multiplicar matrices pequeñas permite comprobar a mano lo que hace un circuito y entender la documentación.',
    previous: 'En [[>compuertas-x-h-z|la lección 3.11]] vimos que las compuertas tienen una «tabla»; en [[>statevector-operadores|la 4.6]], que Operator la calcula; y en [[>bra-ket|la 5.4]], cómo aplicar una matriz de 2×2 a un vector.',
    next: 'La lección 5.6 clasifica las matrices que importan en cuántica: las unitarias (compuertas) y las hermíticas (magnitudes medibles).',
  },

  objectives: [
    'Multiplicar una matriz por un vector y dos matrices entre sí.',
    'Explicar por qué el producto de matrices va en orden inverso al circuito y por qué el orden importa.',
    'Calcular la traspuesta, la conjugada y la adjunta de una matriz.',
  ],

  prerequisites: { lessons: ['bra-ket'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Una <b>matriz</b> de 2×2 es una tabla de cuatro números. Cada compuerta de un qubit es una: por ejemplo, $X = \\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}$. Su primera columna dice qué hace con $|0\\rangle$ y la segunda, qué hace con $|1\\rangle$: es la «tabla» del Operator de la lección 4.6 [@nielsen2010].' },
  ],

  levels: {
    comprender: {
      intro: 'Matriz por vector, matriz por matriz y el orden.',
      sections: [
        {
          id: 'matriz-vector',
          title: 'Matriz por vector: aplicar una compuerta',
          blocks: [
            { type: 'p', text: 'Para multiplicar una matriz por un vector, cada fila de la matriz se combina con el vector: se multiplican elemento a elemento y se suman. La primera fila da la nueva amplitud de $|0\\rangle$ y la segunda, la de $|1\\rangle$. Es exactamente la «mezcla» de la lección 3.5: la fila $(0{,}707,\\ 0{,}707)$ de H suma las dos amplitudes, y la fila $(0{,}707,\\ -0{,}707)$ las resta.' },
            { type: 'widget', id: 'matrix-vector', caption: 'Elige compuertas: arriba, la matriz de cada una; abajo, su producto aplicado al estado de entrada. Con dos o más, fíjate en el orden del producto.' },
          ],
        },
        {
          id: 'orden',
          title: 'Matriz por matriz: el orden al revés',
          blocks: [
            { type: 'p', text: 'Aplicar primero A y después B al estado $|\\psi\\rangle$ es calcular $B(A|\\psi\\rangle)$, es decir, $(BA)|\\psi\\rangle$. Por eso, en el producto de matrices, <b>la primera compuerta del circuito va a la derecha</b>, junto al vector. Es la misma convención que la composición de funciones en programación: <code>g(f(x))</code> aplica primero <code>f</code>.' },
            { type: 'p', text: 'Y el orden importa: en general, $BA \\neq AB$. Lo vimos en la lección 3.11 (H y después Z no es lo mismo que Z y después H), y ahora se ve en las matrices.' },
            { type: 'callout', kind: 'warning', title: 'Una fuente clásica de errores', text: 'Al traducir un circuito a matrices a mano, es muy fácil multiplicar en el orden del dibujo. El diagrama se lee de izquierda a derecha; el producto de matrices se escribe de derecha a izquierda.' },
          ],
        },
        {
          id: 'adjunta',
          title: 'Traspuesta, conjugada y adjunta',
          blocks: [
            { type: 'list', items: [
              '<b>Traspuesta:</b> intercambiar filas y columnas (lo que estaba en la fila 1, columna 2, pasa a la fila 2, columna 1).',
              '<b>Conjugada:</b> conjugar cada elemento (lección 5.1).',
              '<b>[[matriz-adjunta|Adjunta]], M†:</b> las dos cosas a la vez. Es la versión para matrices del «bra» de la lección 5.4.',
            ] },
            { type: 'p', text: 'Para una compuerta, la adjunta es su inversa: la compuerta que la deshace. Así se obtienen S† y T† de la lección 3.12, y así funciona <code>qc.inverse()</code> de Qiskit (lección 4.4): invierte el orden de las compuertas y sustituye cada una por su adjunta.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'La regla de la multiplicación y la adjunta de S.',
      sections: [
        {
          id: 'producto',
          title: 'Fila por columna',
          key: 'El elemento (i, j) del producto AB es la fila i de A por la columna j de B: se multiplican elemento a elemento y se suman.',
          blocks: [
            { type: 'math', tex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} ax + by \\\\ cx + dy \\end{pmatrix}' },
            { type: 'p', text: 'Ejemplo: la adjunta de $S = \\begin{pmatrix} 1 & 0 \\\\ 0 & i \\end{pmatrix}$ es $S^\\dagger = \\begin{pmatrix} 1 & 0 \\\\ 0 & -i \\end{pmatrix}$, y $S^\\dagger S$ tiene en la esquina inferior $(-i)(i) = 1$: es la identidad, así que $S^\\dagger$ deshace $S$.' },
            { deep: true, type: 'p', text: 'En general, $(AB)_{ij} = \\sum_k A_{ik} B_{kj}$, $(M^\\dagger)_{ij} = \\overline{M_{ji}}$ y $(AB)^\\dagger = B^\\dagger A^\\dagger$: la adjunta de un producto invierte el orden, igual que deshacer una secuencia de pasos empieza por el último [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Producto y adjunta en Python.',
      sections: [
        {
          id: 'python-matrices',
          title: 'El orden de S y H',
          blocks: [
            { type: 'code', lang: 'python', file: 'matrices.py', code: `import math

r = 1 / math.sqrt(2)
H = [[r, r], [r, -r]]
S = [[1, 0], [0, 1j]]

def producto(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(2)) for j in range(2)] for i in range(2)]

def adjunta(A):
    """Conjugar cada elemento y trasponer (filas por columnas)."""
    return [[A[j][i].conjugate() for j in range(2)] for i in range(2)]

def ver(A):
    return [[complex(round(x.real, 3) + 0, round(x.imag, 3) + 0) for x in fila] for fila in A]   # + 0 evita el «-0»

print("S† =", ver(adjunta(S)))
print("S·H (primero H, después S) =", ver(producto(S, H)))
print("H·S (primero S, después H) =", ver(producto(H, S)))
print("¿iguales?", ver(producto(S, H)) == ver(producto(H, S)))`,
            output: `S† = [[(1+0j), 0j], [0j, -1j]]
S·H (primero H, después S) = [[(0.707+0j), (0.707+0j)], [0.707j, -0.707j]]
H·S (primero S, después H) = [[(0.707+0j), 0.707j], [(0.707+0j), -0.707j]]
¿iguales? False` },
            { type: 'list', items: [
              '<b>Python escribe los complejos con j</b>: <code>0.707j</code> es $0{,}707i$, y <code>0j</code>, el cero. Sumar 0 al redondear evita que aparezca «-0», un cero con signo del punto flotante (lección 1.2).',
              '<b><code>producto(S, H)</code></b> es el circuito «primero H, después S»: la primera compuerta va a la derecha.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«El producto de matrices se escribe en el orden del circuito».', reality: 'Al revés: la primera compuerta queda a la derecha, junto al vector.' },
    { myth: '«Como con los números, AB = BA».', reality: 'Con matrices, en general no. H y S, o H y Z, son ejemplos.' },
    { myth: '«La adjunta es solo la traspuesta».', reality: 'También se conjuga cada elemento. Con matrices reales coincide con la traspuesta; con S o T, no.' },
  ],

  summary: [
    'Aplicar una compuerta es multiplicar su matriz por el vector: cada fila por la columna del vector [@nielsen2010].',
    'Un circuito es el producto de sus matrices en orden inverso; el orden importa.',
    'La adjunta M† traspone y conjuga; para una compuerta, es su inversa. qc.inverse() la usa.',
  ],

  exercises: [
    { level: 'comprender', question: 'Un circuito aplica X, después H y después Z. ¿En qué orden se multiplican sus matrices?', answer: '$Z \\cdot H \\cdot X$: la primera compuerta (X) queda a la derecha.' },
    { level: 'comprender', question: '¿Cuál es la adjunta de X? ¿Por qué tiene sentido?', answer: 'X es real y simétrica, así que $X^\\dagger = X$. Tiene sentido: X se deshace a sí misma (lección 3.11).' },
    { level: 'matematico', question: 'Multiplica $Z \\cdot X$ y $X \\cdot Z$. ¿Qué relación hay entre ellas?', answer: '$ZX = \\begin{pmatrix} 0 & 1 \\\\ -1 & 0 \\end{pmatrix}$ y $XZ = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$: una es la otra cambiada de signo, $XZ = -ZX$. Por eso son equivalentes pero no idénticas (lección 4.6).' },
    { level: 'implementar', question: 'Comprueba con <code>producto</code> y <code>adjunta</code> que $S^\\dagger S$ es la identidad.', answer: '<pre><code class="language-python">print(ver(producto(adjunta(S), S)))</code></pre>Imprime <code>[[(1+0j), 0j], [0j, (1+0j)]]</code>.' },
  ],

  references: [
    { key: 'nielsen2010', use: 'Matrices, producto, traspuesta, conjugada y adjunta.' },
  ],

  related: ['bra-ket', 'compuertas-x-h-z', 'statevector-operadores', 'operadores', 'matrices-de-compuertas'],
  next: 'operadores',
};
