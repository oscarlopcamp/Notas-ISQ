// Lección 5.7 — Autovalores y autovectores
// Salida de código obtenida con CPython 3.14 (2026-12-23). El simulador usa
// eigenSym2 de src/utils/linalg.js (tests/module5.test.js).
// Se apoya en la medición en otra base (3.14) y en los operadores hermíticos (5.6).
// La estimación de fase solo se anuncia (Módulo 7).

export default {
  id: 'autovalores',
  title: 'Autovalores y autovectores',
  lede: 'Casi todos los estados cambian de dirección al aplicarles una matriz. Unos pocos no: la matriz solo los multiplica por un número. Esos estados especiales, los autovectores, son las bases de medición, y esos números, los autovalores, son los resultados que se miden.',
  updated: '2026-12-23',
  essentials: [
    'Un autovector de una matriz es un estado que la matriz no cambia de dirección: solo lo multiplica por un número, su autovalor.',
    'Los autovectores de Z son |0⟩ y |1⟩; los de X, |+⟩ y |−⟩. Medir «el observable X» es medir en la base +/−.',
    'Para una matriz hermítica, los autovalores son los resultados posibles de la medición; para una unitaria, son fases.',
  ],

  context: {
    learn: 'Qué son los autovalores y autovectores, cómo encontrarlos en matrices de 2×2, y qué significan para los observables y las compuertas.',
    why: 'La medición en una base cualquiera, el Estimator de Qiskit y algoritmos clave como la estimación de fase y los variacionales (Módulo 7) se formulan en términos de autovalores.',
    previous: 'En [[>medicion-cuantica|la lección 3.14]] medimos en la base +/−; en [[>operadores|la 5.6]], que los operadores hermíticos describen magnitudes medibles; y en [[>matrices|la 5.5]], cómo actúa una matriz sobre un vector.',
    next: 'La lección 5.8 reúne las matrices de todas las compuertas del Módulo 3, incluidas las que tienen un ángulo.',
  },

  objectives: [
    'Reconocer un autovector y calcular su autovalor.',
    'Encontrar los autovectores de X, Z y H.',
    'Relacionar los autovalores de una matriz hermítica con los resultados de una medición.',
  ],

  prerequisites: { lessons: ['operadores'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Si $A|v\\rangle = \\lambda |v\\rangle$ para algún número $\\lambda$, se dice que $|v\\rangle$ es un <b>autovector</b> de $A$ y $\\lambda$, su <b>[[autovalor|autovalor]]</b> («auto» porque el vector se transforma en sí mismo, solo escalado) [@nielsen2010].' },
  ],

  levels: {
    comprender: {
      intro: 'Buscar autovectores a ojo y qué significan.',
      sections: [
        {
          id: 'buscar',
          title: 'Estados que no cambian de dirección',
          blocks: [
            { type: 'p', text: 'Gira el vector y observa adónde lo lleva la matriz. Casi siempre, A·v apunta a otro sitio. En ciertas direcciones, A·v queda sobre la misma recta que v: esos son los autovectores.' },
            { type: 'widget', id: 'eigen-explorer', caption: 'Amplitudes reales. Encuentra las dos direcciones de cada matriz. En X, el vector a 45° es |+⟩ y el de 135°, |−⟩ salvo el signo. La matriz [[2, 1], [1, 2]] estira además de girar: sus autovalores son 3 y 1.' },
            { type: 'table', head: ['Matriz', 'Autovectores', 'Autovalores'], rows: [
              ['Z', '$|0\\rangle$ y $|1\\rangle$', '+1 y −1'],
              ['X', '$|+\\rangle$ y $|-\\rangle$', '+1 y −1'],
              ['H', 'dos estados intermedios, a 22,5° y 112,5° en el plano', '+1 y −1'],
            ] },
          ],
        },
        {
          id: 'significado',
          title: 'Qué significan para la medición',
          blocks: [
            { type: 'p', text: 'Una matriz hermítica (lección 5.6) describe una magnitud medible, un <b>observable</b>. Sus autovectores forman una base ortonormal (lección 5.3), y medir el observable es medir en esa base: el resultado es el autovalor del autovector que sale.' },
            { type: 'list', items: [
              '<b>Medir Z</b> es medir en la base 0/1, con resultados +1 (para 0) y −1 (para 1).',
              '<b>Medir X</b> es medir en la base +/−: lo que en la lección 3.14 llamamos «medir en otra base».',
              '<b>El promedio</b> de muchas mediciones de un observable es su <b>valor esperado</b>. Por ejemplo, $|0\\rangle$ da siempre +1 al medir Z: valor esperado 1. $|+\\rangle$ da +1 y −1 mitad y mitad: valor esperado 0. Es lo que calcula el Estimator de Qiskit (lección 4.5) [@qiskit-primitives].',
            ] },
            { type: 'callout', kind: 'preview', title: 'Autovalores de las compuertas', text: 'Las compuertas también tienen autovectores, y como son unitarias, sus autovalores son fases de módulo 1: por ejemplo, T deja $|1\\rangle$ en su sitio y solo le añade una fase de 45°. El algoritmo de estimación de fase (Módulo 7) sirve precisamente para medir esas fases, y es una pieza clave del algoritmo de Shor.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Comprobar un autovector y calcular el valor esperado.',
      sections: [
        {
          id: 'comprobar',
          title: 'Comprobar y calcular',
          key: 'Para comprobar si v es autovector, se calcula A·v y se mira si es un múltiplo de v. El valor esperado de un observable en un estado es ⟨ψ|A|ψ⟩.',
          blocks: [
            { type: 'p', text: 'Ejemplo: $X|-\\rangle = X\\,(0{,}707,\\ -0{,}707) = (-0{,}707,\\ 0{,}707) = -|-\\rangle$. Así que $|-\\rangle$ es autovector de X con autovalor $-1$.' },
            { type: 'math', tex: '\\langle Z \\rangle_\\psi = \\langle\\psi|Z|\\psi\\rangle = P(0) \\cdot (+1) + P(1) \\cdot (-1)' },
            { type: 'p', text: 'Ejemplo: para $0{,}6|0\\rangle + 0{,}8|1\\rangle$, $\\langle Z\\rangle = 0{,}36 - 0{,}64 = -0{,}28$.' },
            { deep: true, type: 'p', text: 'Los autovalores son las raíces del polinomio característico $\\det(A - \\lambda I) = 0$. Para $\\begin{pmatrix} a & b \\\\ b & d \\end{pmatrix}$, $\\lambda^2 - (a + d)\\lambda + (ad - b^2) = 0$. El teorema espectral garantiza que toda matriz hermítica tiene una base ortonormal de autovectores con autovalores reales: $A = \\sum_k \\lambda_k |v_k\\rangle\\langle v_k|$, una suma de proyectores (lección 5.4) [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Autovalores y autovectores de X, Z y H en Python.',
      sections: [
        {
          id: 'python-autovalores',
          title: 'Calcular y comprobar A·v = λ·v',
          blocks: [
            { type: 'code', lang: 'python', file: 'autovalores.py', code: `import math

def autovalores(a, b, d):
    """Autovalores de la matriz simétrica [[a, b], [b, d]]: raíces de λ² − (a + d)λ + (ad − b²)."""
    media, radio = (a + d) / 2, math.hypot((a - d) / 2, b)
    return media + radio, media - radio

def autovector(a, b, d, lam):
    v = (b, lam - a) if abs(b) > 1e-12 else ((1, 0) if abs(lam - a) < 1e-12 else (0, 1))
    n = math.hypot(*v)
    return (round(v[0] / n, 3), round(v[1] / n, 3))

r = 1 / math.sqrt(2)
for nombre, (a, b, d) in {"Z": (1, 0, -1), "X": (0, 1, 0), "H": (r, r, -r)}.items():
    for lam in autovalores(a, b, d):
        v = autovector(a, b, d, lam)
        Av = (round(a * v[0] + b * v[1], 3), round(b * v[0] + d * v[1], 3))
        print(f"{nombre}: λ = {lam:+.0f}  v = {v}  A·v = {Av}")`,
            output: `Z: λ = +1  v = (1.0, 0.0)  A·v = (1.0, 0.0)
Z: λ = -1  v = (0.0, 1.0)  A·v = (0.0, -1.0)
X: λ = +1  v = (0.707, 0.707)  A·v = (0.707, 0.707)
X: λ = -1  v = (0.707, -0.707)  A·v = (-0.707, 0.707)
H: λ = +1  v = (0.924, 0.383)  A·v = (0.924, 0.383)
H: λ = -1  v = (0.383, -0.924)  A·v = (-0.383, 0.924)` },
            { type: 'list', items: [
              '<b>Con λ = −1</b>, A·v es v con el signo cambiado: la misma recta, sentido opuesto.',
              '<b>Los autovectores de H</b> forman 22,5° y 112,5° con el eje de $|0\\rangle$: a medio camino entre los de Z y los de X, porque H es la suma de X y Z dividida entre $\\sqrt2$.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Todo estado es autovector de alguna compuerta concreta, por ejemplo de H».', reality: 'Cada matriz tiene solo unas pocas direcciones de autovectores; la mayoría de los estados cambian de dirección.' },
    { myth: '«Un autovalor negativo significa una probabilidad negativa».', reality: 'Los autovalores de un observable son resultados de medición (como +1 y −1), no probabilidades.' },
    { myth: '«Medir X es aplicar la compuerta X».', reality: 'Medir X es medir en su base de autovectores, |+⟩ y |−⟩. Aplicar la compuerta X es una operación unitaria, no una medición.' },
  ],

  summary: [
    'Si A·v = λ·v, v es un autovector de A con autovalor λ [@nielsen2010].',
    'Z tiene autovectores |0⟩ y |1⟩; X, |+⟩ y |−⟩; los autovalores de los tres son +1 y −1.',
    'Medir un observable hermítico es medir en la base de sus autovectores; el promedio es el valor esperado ⟨ψ|A|ψ⟩, el que calcula el Estimator [@qiskit-primitives].',
  ],

  exercises: [
    { level: 'comprender', question: '¿Es $|+\\rangle$ autovector de Z?', answer: 'No: $Z|+\\rangle = |-\\rangle$, que apunta en otra dirección.' },
    { level: 'comprender', question: '¿Qué valor esperado de X tienen $|+\\rangle$, $|-\\rangle$ y $|0\\rangle$?', answer: '$+1$, $-1$ y $0$: $|0\\rangle$ da + y − mitad y mitad al medir en la base +/−.' },
    { level: 'matematico', question: 'Calcula $\\langle Z\\rangle$ para el estado con P(0) = 0,9.', answer: '$0{,}9 \\cdot 1 + 0{,}1 \\cdot (-1) = 0{,}8$.' },
    { level: 'implementar', question: 'Usa <code>autovalores</code> con la matriz [[2, 1], [1, 2]] del simulador.', answer: '<code>autovalores(2, 1, 2)</code> devuelve <code>(3.0, 1.0)</code>, con autovectores a 45° y 135°: estira tres veces en una dirección y deja la otra igual.' },
  ],

  references: [
    { key: 'nielsen2010', use: 'Autovalores, teorema espectral, observables y valor esperado.' },
    { key: 'qiskit-primitives', use: 'El Estimator calcula valores esperados.' },
  ],

  related: ['operadores', 'medicion-cuantica', 'matrices-de-compuertas', 'regla-de-born', 'estimacion-fase'],
  next: 'matrices-de-compuertas',
};
