// Lección 5.2 — Vectores, producto interno y normalización
// Salida de código obtenida con CPython 3.14 (2026-12-23).
// Se apoya en la lista de amplitudes (3.2), la normalización (3.3) y los números
// complejos (5.1). El simulador usa amplitudes reales; el código, también complejas.

export default {
  id: 'vectores',
  title: 'Vectores, producto interno y normalización',
  lede: 'Un estado es una lista de amplitudes: un vector. Esta lección formaliza esa idea y presenta la operación más importante entre dos estados, el producto interno, que mide cuánto se parecen y da la probabilidad de confundir uno con otro.',
  updated: '2026-12-23',
  essentials: [
    'Un estado de n qubits es un vector: una columna de 2ⁿ números complejos, las amplitudes.',
    'El producto interno ⟨u|v⟩ multiplica las amplitudes una a una (conjugando las del primero) y suma: mide cuánto se parecen dos estados.',
    '|⟨u|v⟩|² es una probabilidad: la de obtener u al medir v en una base que contiene u. Si vale 0, los estados son ortogonales y se distinguen con certeza.',
  ],

  context: {
    learn: 'Qué es un vector columna, cómo se suman y escalan los vectores, qué son el producto interno, la norma y la normalización, y qué significa que dos estados sean ortogonales.',
    why: 'Toda la regla de Born, la medición en otras bases y la comparación de estados (por ejemplo, la fidelidad de la lección 3.16) se escriben con productos internos.',
    previous: 'En [[>notacion-dirac|la lección 3.2]] vimos que un ket es una lista de dos números; en [[>estado-general-amplitudes|la 3.3]], la normalización; y en [[>numeros-complejos|la 5.1]], los números complejos.',
    next: 'La lección 5.3 explica qué es una base y cómo se escribe el mismo estado en bases distintas.',
  },

  objectives: [
    'Escribir estados como vectores columna y operar con ellos.',
    'Calcular el producto interno de dos estados, incluido el conjugado.',
    'Calcular la norma de un vector, normalizarlo y reconocer estados ortogonales.',
  ],

  prerequisites: { lessons: ['numeros-complejos'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En la lección 3.2 escribimos $0{,}6|0\\rangle + 0{,}8|1\\rangle$ como la lista $[0{,}6,\\ 0{,}8]$. En matemáticas, esa lista se escribe en vertical y se llama <b>vector columna</b>:' },
    { type: 'math', tex: '|\\psi\\rangle = \\begin{pmatrix} 0{,}6 \\\\ 0{,}8 \\end{pmatrix}, \\qquad |0\\rangle = \\begin{pmatrix} 1 \\\\ 0 \\end{pmatrix}, \\qquad |1\\rangle = \\begin{pmatrix} 0 \\\\ 1 \\end{pmatrix}' },
  ],

  levels: {
    comprender: {
      intro: 'Los estados como flechas y cómo se comparan.',
      sections: [
        {
          id: 'operaciones',
          title: 'Sumar y escalar',
          blocks: [
            { type: 'p', text: 'Dos operaciones definen un vector: sumar dos vectores (elemento a elemento) y multiplicar uno por un número (cada elemento). Por eso $\\tfrac{1}{\\sqrt2}|0\\rangle + \\tfrac{1}{\\sqrt2}|1\\rangle$ tiene sentido: es la suma de dos vectores escalados, que da $[0{,}707,\\ 0{,}707]$. Con amplitudes reales, cada estado de un qubit es una flecha de longitud 1 en un plano: el eje horizontal es la amplitud de $|0\\rangle$ y el vertical, la de $|1\\rangle$.' },
          ],
        },
        {
          id: 'producto-interno',
          title: 'El producto interno: cuánto se parecen dos estados',
          blocks: [
            { type: 'p', text: 'El <b>[[producto-interno|producto interno]]</b> de dos estados, $\\langle u|v\\rangle$, multiplica sus amplitudes una a una y suma los resultados. Con flechas de longitud 1, mide cuánto apuntan en la misma dirección: 1 si son iguales, 0 si son perpendiculares y −1 si son opuestas.' },
            { type: 'widget', id: 'vector-plane', options: { mode: 'producto' }, caption: 'Amplitudes reales. Prueba u a 0° (|0⟩) y v a 45° (|+⟩): el producto interno es 0,707 y su cuadrado, 50 %, la probabilidad de obtener 0 al medir |+⟩.' },
            { type: 'list', items: [
              '<b>$|\\langle u|v\\rangle|^2$ es una probabilidad:</b> la de obtener el resultado $u$ al medir el estado $v$ en una base que contenga a $u$. Con $u = |0\\rangle$ es la regla de Born de la lección 3.3.',
              '<b>Si $\\langle u|v\\rangle = 0$, los estados son ortogonales:</b> una medición adecuada los distingue siempre. $|0\\rangle$ y $|1\\rangle$ lo son, y también $|+\\rangle$ y $|-\\rangle$.',
              '<b>El producto interno de un estado consigo mismo es 1</b>: es la normalización de la lección 3.3, escrita de otra forma.',
            ] },
          ],
        },
        {
          id: 'conjugar',
          title: 'Con complejos, se conjuga',
          blocks: [
            { type: 'p', text: 'Con amplitudes complejas hay un detalle: las amplitudes del primer vector se <b>conjugan</b> (lección 5.1) antes de multiplicar. Sin eso, el «producto de un estado consigo mismo» podría dar 0 o un número negativo: por ejemplo, para $[1,\\ i]$ daría $1 + i \\cdot i = 0$. Conjugando, da $1 + (-i)(i) = 2$, su longitud al cuadrado.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Las definiciones, con un ejemplo.',
      sections: [
        {
          id: 'definiciones',
          title: 'Producto interno, norma y normalización',
          key: 'Producto interno: suma de (conjugado de u) por v, componente a componente. Norma: raíz del producto interno de un vector consigo mismo. Normalizar: dividir por la norma.',
          blocks: [
            { type: 'math', tex: '\\langle u|v\\rangle = \\bar u_0 v_0 + \\bar u_1 v_1, \\qquad \\|v\\| = \\sqrt{\\langle v|v\\rangle}' },
            { type: 'p', text: 'Ejemplo: $\\langle 0|+\\rangle = 1 \\cdot 0{,}707 + 0 \\cdot 0{,}707 = 0{,}707$, y su cuadrado, $0{,}5$. Normalizar $[1,\\ 1]$: su norma es $\\sqrt2$, y al dividir queda $[0{,}707,\\ 0{,}707] = |+\\rangle$.' },
            { deep: true, type: 'p', text: 'Con amplitudes reales y vectores de norma 1, $\\langle u|v\\rangle = \\cos\\alpha$, donde $\\alpha$ es el ángulo entre las flechas del plano. Ese ángulo es la mitad del ángulo entre los puntos de la esfera de Bloch: $|0\\rangle$ y $|1\\rangle$ forman 90° en el plano y 180° en la esfera [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Producto interno, norma y normalización en Python, con complejos.',
      sections: [
        {
          id: 'python-vectores',
          title: 'Vectores como listas',
          blocks: [
            { type: 'code', lang: 'python', file: 'vectores.py', code: `import math

def interno(u, v):
    """⟨u|v⟩: se conjugan las amplitudes del primer vector."""
    return sum(a.conjugate() * b for a, b in zip(u, v))

def norma(v):
    return math.sqrt(interno(v, v).real)

def normalizar(v):
    n = norma(v)
    return [a / n for a in v]

cero = [1, 0]
mas = normalizar([1, 1])                     # |+⟩
i_estado = normalizar([1, 1j])               # «mitad y mitad» con fase 90°
print("|+⟩ =", [round(a, 3) for a in mas], "| norma:", round(norma(mas), 3))
print("⟨0|+⟩ =", round(interno(cero, mas), 3), "→ probabilidad", round(abs(interno(cero, mas)) ** 2, 3))
print("⟨+|+⟩ =", round(interno(mas, mas), 3))
print("norma de [1, 1j] antes de normalizar:", round(norma([1, 1j]), 3))
z = interno(mas, i_estado)
print("⟨+|i⟩ =", complex(round(z.real, 3), round(z.imag, 3)), "→ |⟨+|i⟩|² =", round(abs(z) ** 2, 3))`,
            output: `|+⟩ = [0.707, 0.707] | norma: 1.0
⟨0|+⟩ = 0.707 → probabilidad 0.5
⟨+|+⟩ = 1.0
norma de [1, 1j] antes de normalizar: 1.414
⟨+|i⟩ = (0.5+0.5j) → |⟨+|i⟩|² = 0.5` },
            { type: 'list', items: [
              '<b><code>.conjugate()</code></b> también funciona con enteros y reales de Python, que no cambian. Así la misma función sirve para todos los estados.',
              '<b>La última línea</b> compara $|+\\rangle$ con el estado de fase 90° de la lección 3.12: se parecen «a medias», con probabilidad 0,5.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«El producto interno de dos estados es una probabilidad».', reality: 'Es una amplitud, que puede ser negativa o compleja. La probabilidad es su módulo al cuadrado.' },
    { myth: '«Dos estados opuestos en la esfera de Bloch son vectores opuestos».', reality: 'Son vectores perpendiculares (ortogonales). |0⟩ y |1⟩ están en polos opuestos de la esfera, pero forman 90° como listas (lección 3.4).' },
    { myth: '«Para el producto interno basta con multiplicar y sumar».', reality: 'Con amplitudes complejas hay que conjugar las del primer vector; si no, la longitud de un vector podría salir 0 o negativa.' },
  ],

  summary: [
    'Un estado es un vector columna de amplitudes; los vectores se suman y se escalan componente a componente.',
    'El producto interno ⟨u|v⟩ conjuga u, multiplica y suma; |⟨u|v⟩|² es una probabilidad [@nielsen2010].',
    'La norma es la raíz de ⟨v|v⟩; normalizar es dividir por ella. Ortogonales significa ⟨u|v⟩ = 0: distinguibles con certeza.',
  ],

  exercises: [
    { level: 'comprender', question: '¿Son ortogonales $|0\\rangle$ y $|+\\rangle$? ¿Qué significa para una medición?', answer: 'No: $\\langle 0|+\\rangle = 0{,}707$. Si se prepara uno de los dos y se mide, no siempre se sabe cuál era: $|+\\rangle$ da 0 la mitad de las veces.' },
    { level: 'comprender', question: '¿Por qué el producto interno de un estado consigo mismo vale siempre 1?', answer: 'Porque es la suma de los módulos al cuadrado de sus amplitudes, es decir, la suma de todas las probabilidades: la normalización.' },
    { level: 'matematico', question: 'Calcula $\\langle +|-\\rangle$ y $\\langle -|1\\rangle$.', answer: '$\\langle +|-\\rangle = 0{,}707 \\cdot 0{,}707 + 0{,}707 \\cdot (-0{,}707) = 0$: ortogonales. $\\langle -|1\\rangle = 0{,}707 \\cdot 0 + (-0{,}707) \\cdot 1 = -0{,}707$; probabilidad 0,5.' },
    { level: 'implementar', question: 'Normaliza el vector $[3,\\ 4i]$ y calcula la probabilidad de obtener 1.', answer: '<pre><code class="language-python">v = normalizar([3, 4j])\nprint(v, abs(v[1]) ** 2)</code></pre>Da <code>[0.6, 0.8j]</code> y una probabilidad de 0,64 (con algún decimal de redondeo).' },
  ],

  references: [
    { key: 'nielsen2010', use: 'Vectores, producto interno, norma y ortogonalidad.' },
  ],

  related: ['notacion-dirac', 'estado-general-amplitudes', 'numeros-complejos', 'espacios-vectoriales', 'regla-de-born'],
  next: 'espacios-vectoriales',
};
