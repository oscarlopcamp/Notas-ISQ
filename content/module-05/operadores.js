// Lección 5.6 — Operadores lineales, unitarios y hermitianos
// Salida de código obtenida con CPython 3.14 (2026-12-23). El simulador usa
// src/utils/linalg.js (tests/module5.test.js).
// Se apoya en la reversibilidad (1.6 y 3.12), la normalización (3.3) y la adjunta (5.5).
// Los observables solo se presentan a gran escala; su uso en algoritmos, en el Módulo 7.

export default {
  id: 'operadores',
  title: 'Operadores lineales, unitarios y hermitianos',
  lede: 'No todas las matrices pueden ser compuertas. Esta lección presenta las dos familias que importan en computación cuántica: las unitarias, que conservan las probabilidades y son las compuertas, y las hermíticas, que describen magnitudes que se pueden medir.',
  updated: '2026-12-23',
  essentials: [
    'Todas las operaciones cuánticas son lineales: lo que hacen con una superposición es la superposición de lo que hacen con cada parte.',
    'Una matriz es unitaria si U†U = I: conserva las probabilidades y se puede deshacer. Toda compuerta es unitaria.',
    'Una matriz es hermítica si es igual a su adjunta: describe una magnitud medible. Algunas compuertas, como X, Z y H, son las dos cosas.',
  ],

  context: {
    learn: 'Qué significa que un operador sea lineal, qué son los operadores unitarios y hermíticos, cómo se comprueba cada propiedad y por qué importan.',
    why: 'Saber si una matriz es unitaria dice si puede ser una compuerta; saber si es hermítica dice si describe algo medible. Son las dos comprobaciones básicas al leer o construir un circuito a partir de matrices.',
    previous: 'En [[>compuertas-logicas|la lección 1.6]] y en [[>compuertas-y-s-t|la 3.12]] vimos que toda compuerta se puede deshacer; en [[>estado-general-amplitudes|la 3.3]], que las probabilidades deben sumar 1; y en [[>matrices|la 5.5]], la matriz adjunta.',
    next: 'La lección 5.7 estudia los autovalores y autovectores: los estados que una matriz no cambia de dirección.',
  },

  objectives: [
    'Explicar qué es un operador lineal y por qué la linealidad permite aplicar compuertas a superposiciones.',
    'Comprobar si una matriz es unitaria y relacionarlo con la conservación de las probabilidades.',
    'Comprobar si una matriz es hermítica y reconocer compuertas que son ambas cosas.',
  ],

  prerequisites: { lessons: ['matrices'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Un <b>operador</b> es cualquier transformación de estados; con qubits, una matriz (lección 4.6). La pregunta de esta lección es: ¿qué condiciones debe cumplir una matriz para representar algo físico? [@nielsen2010]' },
  ],

  levels: {
    comprender: {
      intro: 'Linealidad, unitarias y hermíticas, con un comprobador.',
      sections: [
        {
          id: 'lineal',
          title: 'Lineal: la superposición se respeta',
          blocks: [
            { type: 'p', text: 'Un operador es <b>lineal</b> si actúa por separado sobre cada término de una suma: lo que hace con $a|0\\rangle + b|1\\rangle$ es $a$ veces lo que hace con $|0\\rangle$ más $b$ veces lo que hace con $|1\\rangle$. Toda matriz es lineal, y toda operación cuántica también. Por eso basta con saber qué hace una compuerta con los estados base (lección 3.13), y por eso una CNOT «actúa en cada rama» de una superposición (lección 3.13).' },
          ],
        },
        {
          id: 'unitarias-hermiticas',
          title: 'Unitarias y hermíticas',
          blocks: [
            { type: 'list', items: [
              '<b>[[operador-unitario|Unitaria]]:</b> $U^\\dagger U = I$. Su adjunta la deshace, y conserva la longitud de los vectores, es decir, que las probabilidades sigan sumando 1. Toda compuerta cuántica es unitaria, y toda matriz unitaria es, en principio, una compuerta.',
              '<b>[[operador-hermitiano|Hermítica]]:</b> $H = H^\\dagger$, igual a su adjunta. Describe una magnitud medible, un «observable»: sus autovalores (lección 5.7) son los resultados posibles de la medición.',
            ] },
            { type: 'widget', id: 'unitary-checker', caption: 'Comprueba varias matrices. Fíjate en la última fila: las unitarias dejan |+⟩ con longitud 1; las demás, no.' },
            { type: 'callout', kind: 'note', title: 'Compuertas que son las dos cosas', text: 'X, Y, Z y H son unitarias y hermíticas a la vez: cada una es igual a su adjunta, y su adjunta la deshace. Por eso se deshacen a sí mismas (lección 3.11). S y T son unitarias pero no hermíticas: su inversa es otra matriz, S† o T†.' },
          ],
        },
        {
          id: 'para-que',
          title: 'Por qué le importa a un ingeniero',
          blocks: [
            { type: 'list', items: [
              '<b>Validar matrices de entrada.</b> Si un programa construye una compuerta a partir de una matriz (Qiskit lo permite con <code>UnitaryGate</code>), debe comprobar que es unitaria; si no, no describe ninguna operación física [@qiskit-circuit-library].',
              '<b>Errores de redondeo.</b> Una matriz calculada con punto flotante puede ser «casi» unitaria. Las comprobaciones se hacen con tolerancia, como en la lección 1.2.',
              '<b>Observables en los algoritmos.</b> El Estimator de Qiskit (lección 4.5) calcula promedios de matrices hermíticas; los algoritmos variacionales del Módulo 7 los minimizan.',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Por qué unitaria significa «conserva las probabilidades».',
      sections: [
        {
          id: 'conserva',
          title: 'Unitaria = conserva la longitud',
          key: 'La longitud al cuadrado de U|ψ⟩ es ⟨ψ|U†U|ψ⟩. Si U†U = I, es ⟨ψ|ψ⟩ = 1: las probabilidades siguen sumando 1.',
          blocks: [
            { type: 'math', tex: '\\|U|\\psi\\rangle\\|^2 = \\langle\\psi|U^\\dagger U|\\psi\\rangle = \\langle\\psi|\\psi\\rangle = 1' },
            { type: 'p', text: 'Ejemplo de lo contrario: la cizalla $\\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}$ lleva $|+\\rangle$ a $(1{,}414,\\ 0{,}707)$, de longitud al cuadrado 2,5. Sus «probabilidades» sumarían 2,5: no es una compuerta.' },
            { deep: true, type: 'p', text: 'Las matrices unitarias tienen todos sus autovalores de módulo 1, $e^{i\\theta}$; las hermíticas, todos reales. Toda unitaria se puede escribir como $U = e^{iH}$ con $H$ hermítica: así se relacionan las compuertas con las magnitudes físicas que las generan, como la energía [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Comprobar las dos propiedades en Python.',
      sections: [
        {
          id: 'python-operadores',
          title: '¿Unitaria? ¿Hermítica?',
          blocks: [
            { type: 'code', lang: 'python', file: 'operadores.py', code: `import math

r = 1 / math.sqrt(2)
MATRICES = {
    "H": [[r, r], [r, -r]],
    "S": [[1, 0], [0, 1j]],
    "Z + X": [[1, 1], [1, -1]],
    "cizalla": [[1, 1], [0, 1]],
}

def producto(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(2)) for j in range(2)] for i in range(2)]

def adjunta(A):
    return [[A[j][i].conjugate() for j in range(2)] for i in range(2)]

def iguales(A, B):
    return all(abs(A[i][j] - B[i][j]) < 1e-9 for i in range(2) for j in range(2))

identidad = [[1, 0], [0, 1]]
for nombre, U in MATRICES.items():
    unitaria = iguales(producto(adjunta(U), U), identidad)
    hermitica = iguales(U, adjunta(U))
    print(f"{nombre:8} unitaria: {unitaria!s:5}  hermítica: {hermitica}")`,
            output: `H        unitaria: True   hermítica: True
S        unitaria: True   hermítica: False
Z + X    unitaria: False  hermítica: True
cizalla  unitaria: False  hermítica: False` },
            { type: 'list', items: [
              '<b><code>iguales</code></b> compara con tolerancia (1e-9), porque $1/\\sqrt2$ no es exacto en punto flotante.',
              '<b>Z + X</b> es hermítica pero no unitaria: si se divide entre $\\sqrt2$, se convierte en H, que es las dos cosas.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Cualquier matriz de 2×2 puede ser una compuerta».', reality: 'Solo las unitarias. Las demás no conservan las probabilidades o no se pueden deshacer.' },
    { myth: '«Unitaria y hermítica son lo mismo».', reality: 'Son propiedades distintas. S es unitaria y no hermítica; Z + X es hermítica y no unitaria; X, Z y H son ambas.' },
    { myth: '«La medición es una operación unitaria».', reality: 'No: no se puede deshacer y no conserva la superposición. Se describe con proyectores (lecciones 5.4 y 5.10).' },
  ],

  summary: [
    'Las operaciones cuánticas son lineales: actúan por separado sobre cada término de una superposición [@nielsen2010].',
    'Unitaria (U†U = I): conserva las probabilidades y se deshace con su adjunta. Toda compuerta lo es.',
    'Hermítica (H = H†): describe una magnitud medible. X, Y, Z y H son unitarias y hermíticas a la vez.',
  ],

  exercises: [
    { level: 'comprender', question: '¿Por qué la matriz $2I$ (el doble de la identidad) no puede ser una compuerta?', answer: 'Porque duplica las amplitudes: las probabilidades sumarían 4. No es unitaria.' },
    { level: 'comprender', question: '¿Es hermítica la compuerta T? ¿Y unitaria?', answer: 'Unitaria sí, como toda compuerta. Hermítica no: su adjunta es T†, que gira la fase en sentido contrario.' },
    { level: 'matematico', question: 'Comprueba que $Y = \\begin{pmatrix} 0 & -i \\\\ i & 0 \\end{pmatrix}$ es hermítica.', answer: 'Su traspuesta es $\\begin{pmatrix} 0 & i \\\\ -i & 0 \\end{pmatrix}$ y, al conjugar, vuelve a ser $\\begin{pmatrix} 0 & -i \\\\ i & 0 \\end{pmatrix}$: $Y^\\dagger = Y$.' },
    { level: 'implementar', question: 'Añade Y y la matriz de T a <code>MATRICES</code> y comprueba sus propiedades.', answer: '<pre><code class="language-python">import cmath\nMATRICES["Y"] = [[0, -1j], [1j, 0]]\nMATRICES["T"] = [[1, 0], [0, cmath.exp(1j * math.pi / 4)]]</code></pre>Y: unitaria y hermítica. T: unitaria, no hermítica.' },
  ],

  references: [
    { key: 'nielsen2010', use: 'Operadores lineales, unitarios y hermíticos; observables.' },
    { key: 'qiskit-circuit-library', use: 'Compuertas a partir de matrices unitarias.' },
  ],

  related: ['matrices', 'compuertas-y-s-t', 'autovalores', 'matrices-de-compuertas'],
  next: 'autovalores',
};
