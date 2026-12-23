// Lección 5.4 — Notación bra-ket y producto externo
// Salida de código obtenida con CPython 3.14 (2026-12-23).
// Completa la notación de Dirac de la lección 3.2 (allí solo kets) con los bras.
// La multiplicación de matrices general se formaliza en la 5.5; aquí solo se usa
// la de una matriz de 2×2 por un vector.

export default {
  id: 'bra-ket',
  title: 'Notación bra-ket y producto externo',
  lede: 'En la lección 3.2 aprendimos la mitad de la notación de Dirac: los kets. Esta lección presenta la otra mitad, los bras, y muestra cómo juntando un bra y un ket se obtienen dos cosas distintas: un número (el producto interno) o una matriz (el producto externo), con la que se construyen los proyectores.',
  updated: '2026-12-23',
  essentials: [
    'Un ket |v⟩ es un vector columna; su bra ⟨v| es la fila con las mismas amplitudes conjugadas.',
    'Bra por ket, ⟨u|v⟩, da un número: el producto interno. Ket por bra, |u⟩⟨v|, da una matriz: el producto externo.',
    'El proyector |v⟩⟨v| se queda con la parte de un estado que apunta en la dirección de v. Es la herramienta de la regla de Born general.',
  ],

  context: {
    learn: 'Qué es un bra, cómo se lee ⟨u|v⟩ como «bra por ket», qué es el producto externo |u⟩⟨v| y qué hace un proyector.',
    why: 'Libros, artículos y documentaciones escriben compuertas, mediciones y ruido con bras y kets: por ejemplo, X = |0⟩⟨1| + |1⟩⟨0|. Leer esa notación con soltura es imprescindible para los módulos 6 y 7.',
    previous: 'En [[>notacion-dirac|la lección 3.2]] vimos los kets; en [[>vectores|la 5.2]], el producto interno; y en [[>espacios-vectoriales|la 5.3]], las coordenadas en una base.',
    next: 'La lección 5.5 estudia las matrices: cómo se multiplican, la conjugación y la matriz adjunta.',
  },

  objectives: [
    'Escribir el bra de un ket y leer ⟨u|v⟩ como un producto fila por columna.',
    'Construir el producto externo |u⟩⟨v| y reconocerlo como una matriz.',
    'Explicar qué hace un proyector y por qué aplicarlo dos veces equivale a aplicarlo una.',
  ],

  prerequisites: { lessons: ['espacios-vectoriales'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Dirac partió en dos el símbolo del producto interno, $\\langle u|v\\rangle$: la mitad izquierda, $\\langle u|$, es un <b>bra</b>, y la derecha, $|v\\rangle$, un <b>ket</b>. Juntos forman un «bra-ket», un juego de palabras con <i>bracket</i>, «paréntesis» en inglés [@dirac1939].' },
  ],

  levels: {
    comprender: {
      intro: 'Bras, kets y las dos formas de combinarlos.',
      sections: [
        {
          id: 'bras',
          title: 'Kets en columna, bras en fila',
          blocks: [
            { type: 'p', text: 'Si un ket es un vector columna, su bra es la fila con las mismas amplitudes, pero conjugadas. Para $|v\\rangle = 0{,}6|0\\rangle + 0{,}8i|1\\rangle$, el bra es $\\langle v| = (0{,}6,\\ -0{,}8i)$. Así, «bra por ket» es multiplicar una fila por una columna, que da un solo número: el producto interno de la lección 5.2, con la conjugación ya incluida.' },
          ],
        },
        {
          id: 'producto-externo',
          title: 'Ket por bra: una matriz',
          blocks: [
            { type: 'p', text: 'En el orden contrario, columna por fila, el resultado no es un número sino una tabla: una matriz de 2×2 en la que cada elemento es una amplitud del ket por una del bra conjugada. Se llama <b>producto externo</b>, $|u\\rangle\\langle v|$. Con él se escriben las compuertas de forma compacta; por ejemplo, $X = |0\\rangle\\langle 1| + |1\\rangle\\langle 0|$: «lo que estaba en 1 pasa a 0, y viceversa».' },
            { type: 'p', text: 'El caso más importante es $|v\\rangle\\langle v|$, el <b>[[proyector|proyector]]</b> sobre $v$. Aplicado a cualquier estado, se queda solo con la parte que apunta en la dirección de $v$: su sombra sobre esa recta. Pruébalo:' },
            { type: 'widget', id: 'vector-plane', options: { mode: 'proyector' }, caption: 'P·u (en verde) es la proyección de u sobre v. Su longitud al cuadrado es la probabilidad de obtener v al medir u en una base que contenga a v.' },
          ],
        },
        {
          id: 'propiedades',
          title: 'Lo que hace un proyector',
          blocks: [
            { type: 'list', items: [
              '<b>Proyectar dos veces es lo mismo que proyectar una:</b> la sombra de una sombra es la misma sombra. En fórmula, $P \\cdot P = P$.',
              '<b>Lo que es ortogonal a $v$ desaparece:</b> el proyector sobre $|+\\rangle$ convierte $|-\\rangle$ en el vector nulo.',
              '<b>La medición proyecta:</b> medir y obtener $v$ deja el estado en la dirección de $v$. La lección 5.10 escribe así la regla de Born general.',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'El producto externo como matriz, con un ejemplo.',
      sections: [
        {
          id: 'externo',
          title: 'El proyector sobre |+⟩',
          key: 'El producto externo |u⟩⟨v| es una matriz cuyo elemento (i, j) es la amplitud i de u por la amplitud j de v conjugada. El proyector |v⟩⟨v| aplicado a w da ⟨v|w⟩ · v.',
          blocks: [
            { type: 'math', tex: '|+\\rangle\\langle +| = \\begin{pmatrix} 0{,}707 \\\\ 0{,}707 \\end{pmatrix} \\begin{pmatrix} 0{,}707 & 0{,}707 \\end{pmatrix} = \\begin{pmatrix} 0{,}5 & 0{,}5 \\\\ 0{,}5 & 0{,}5 \\end{pmatrix}' },
            { type: 'p', text: 'Aplicado a $|0\\rangle$: cada fila de la matriz por la columna $(1, 0)$ da $(0{,}5,\\ 0{,}5) = 0{,}707\\,|+\\rangle$. Es $\\langle +|0\\rangle \\cdot |+\\rangle$, como dice la regla: la proyección de $|0\\rangle$ sobre $|+\\rangle$ mide 0,707, y su cuadrado, 0,5, es la probabilidad.' },
            { deep: true, type: 'p', text: 'La identidad se escribe como suma de proyectores sobre cualquier base ortonormal: $I = \\sum_k |b_k\\rangle\\langle b_k|$ (relación de completitud). Aplicarla a un estado da su desarrollo en esa base, la fórmula de la lección 5.3. Y $(|u\\rangle\\langle v|)\\,|w\\rangle = |u\\rangle\\,\\langle v|w\\rangle$: la notación de Dirac hace la asociatividad evidente [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Un proyector en Python.',
      sections: [
        {
          id: 'python-braket',
          title: 'Producto externo y proyección',
          blocks: [
            { type: 'code', lang: 'python', file: 'braket.py', code: `import math

r = 1 / math.sqrt(2)

def externo(u, v):
    """|u⟩⟨v|: una matriz cuyos elementos son u_i · conj(v_j)."""
    return [[a * b.conjugate() for b in v] for a in u]

def aplicar(M, v):
    return [sum(m * x for m, x in zip(fila, v)) for fila in M]

def ver(M):
    return [[round(x.real, 3) for x in fila] for fila in M]

mas = [r, r]
P = externo(mas, mas)                        # proyector sobre |+⟩
print("P = |+⟩⟨+| =", ver(P))
print("P|0⟩ =", [round(x.real, 3) for x in aplicar(P, [1, 0])], "← la parte de |0⟩ en la dirección de |+⟩")
print("P|−⟩ =", [round(x.real, 3) for x in aplicar(P, [r, -r])], "← |−⟩ es ortogonal a |+⟩")
PP = [[sum(P[i][k] * P[k][j] for k in range(2)) for j in range(2)] for i in range(2)]
print("P·P = P:", ver(PP) == ver(P))`,
            output: `P = |+⟩⟨+| = [[0.5, 0.5], [0.5, 0.5]]
P|0⟩ = [0.5, 0.5] ← la parte de |0⟩ en la dirección de |+⟩
P|−⟩ = [0.0, 0.0] ← |−⟩ es ortogonal a |+⟩
P·P = P: True` },
            { type: 'list', items: [
              '<b><code>aplicar</code></b> multiplica cada fila de la matriz por el vector y suma: así actúa una matriz sobre un estado (lección 5.5).',
              '<b><code>PP</code></b> es el producto de la matriz consigo misma; la lección 5.5 explica la regla general.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«⟨u|v⟩ y |u⟩⟨v| son lo mismo escrito al revés».', reality: 'El primero es un número (fila por columna); el segundo, una matriz (columna por fila).' },
    { myth: '«El bra es el mismo vector puesto en horizontal».', reality: 'Además de tumbarlo, se conjugan sus amplitudes. Con amplitudes reales no se nota; con complejas, sí.' },
    { myth: '«Un proyector es una compuerta».', reality: 'No es reversible: borra la parte perpendicular. Describe una medición, no una operación que se pueda aplicar y deshacer.' },
  ],

  summary: [
    'Un bra ⟨v| es la fila conjugada del ket |v⟩; la notación es de Dirac [@dirac1939].',
    '⟨u|v⟩ es un número (producto interno) y |u⟩⟨v|, una matriz (producto externo); X = |0⟩⟨1| + |1⟩⟨0|.',
    'El proyector |v⟩⟨v| deja la parte de un estado en la dirección de v, cumple P·P = P y describe la medición [@nielsen2010].',
  ],

  exercises: [
    { level: 'comprender', question: '¿Qué hace la matriz $|0\\rangle\\langle 0|$ con $|0\\rangle$, con $|1\\rangle$ y con $|+\\rangle$?', answer: 'Deja $|0\\rangle$ igual, convierte $|1\\rangle$ en el vector nulo y convierte $|+\\rangle$ en $0{,}707|0\\rangle$: se queda con la parte de $|0\\rangle$.' },
    { level: 'comprender', question: 'Lee $Z = |0\\rangle\\langle 0| - |1\\rangle\\langle 1|$ en palabras.', answer: '«Lo que está en 0 se queda igual, y lo que está en 1 cambia de signo»: el cambio de signo de la lección 3.11.' },
    { level: 'matematico', question: 'Calcula la matriz $|0\\rangle\\langle 1|$ y aplícala a $|1\\rangle$ y a $|0\\rangle$.', answer: '$|0\\rangle\\langle 1| = \\begin{pmatrix} 0 & 1 \\\\ 0 & 0 \\end{pmatrix}$. Lleva $|1\\rangle$ a $|0\\rangle$ y $|0\\rangle$ al vector nulo.' },
    { level: 'implementar', question: 'Con <code>externo</code>, construye $X = |0\\rangle\\langle 1| + |1\\rangle\\langle 0|$ y compruébalo sobre $|0\\rangle$.', answer: '<pre><code class="language-python">a = externo([1, 0], [0, 1])\nb = externo([0, 1], [1, 0])\nX = [[a[i][j] + b[i][j] for j in range(2)] for i in range(2)]\nprint(X, aplicar(X, [1, 0]))</code></pre>Imprime <code>[[0, 1], [1, 0]] [0, 1]</code>.' },
  ],

  references: [
    { key: 'dirac1939', use: 'Notación de bras y kets.' },
    { key: 'nielsen2010', use: 'Producto externo, proyectores y relación de completitud.' },
  ],

  related: ['notacion-dirac', 'vectores', 'espacios-vectoriales', 'matrices', 'regla-de-born'],
  next: 'matrices',
};
