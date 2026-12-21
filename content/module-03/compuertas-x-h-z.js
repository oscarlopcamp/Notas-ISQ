// Lección 3.11 — Compuertas X, H y Z
// Salida de código obtenida con CPython 3.14 (2026-12-20). Las compuertas se
// simulan en src/utils/circuit.js y src/utils/gates.js (tests/module3.test.js).
// Sin temas adelantados: las tres operaciones ya se conocen (lecciones 3.5, 3.8 y
// 3.10); aquí reciben su nombre y su imagen en la esfera de Bloch (lección 3.4).
// Las matrices se nombran solo en «Para profundizar» (Módulo 5).

export default {
  id: 'compuertas-x-h-z',
  title: 'Compuertas X, H y Z',
  lede: 'Ya conoces tres operaciones: intercambiar 0 y 1, mezclar y cambiar el signo. Son las compuertas X, H y Z, las más usadas de la computación cuántica. Esta lección les pone nombre, las dibuja como giros de la esfera de Bloch y muestra cómo se combinan.',
  updated: '2026-12-20',
  essentials: [
    'X invierte 0 y 1 (el NOT cuántico), H mezcla y Z cambia el signo del 1.',
    'En la esfera de Bloch, cada una es media vuelta alrededor de un eje; aplicar dos veces la misma deshace el cambio.',
    'El orden importa, y H traduce entre X y Z: H, Z, H hace lo mismo que X.',
  ],

  context: {
    learn: 'Qué hacen las compuertas X, H y Z sobre los cuatro estados conocidos, por qué cada una es media vuelta de la esfera de Bloch, por qué aplicar dos veces la misma deshace el cambio y cómo H convierte X en Z.',
    why: 'X, H y Z aparecen en casi todos los circuitos: H prepara superposiciones, X invierte bits y Z marca fases. Reconocer qué hace cada una, y cómo se combinan, es la base para leer y escribir programas cuánticos.',
    previous: 'En [[>superposicion|la lección 3.5]] vimos la mezcla; en [[>interferencia|la 3.8]], el cambio de signo y el intercambio; en [[>circuitos-cuanticos|la 3.10]], sus símbolos en los circuitos; y en [[>esfera-de-bloch|la 3.4]], la esfera de Bloch.',
    next: 'La lección 3.12 presenta Y, S y T, que giran la fase en pasos más pequeños. La 3.13, las compuertas de varios qubits.',
  },

  objectives: [
    'Describir qué hacen X, H y Z sobre |0⟩, |1⟩, |+⟩ y |−⟩.',
    'Interpretar cada una como media vuelta de la esfera de Bloch alrededor de un eje.',
    'Explicar por qué aplicar dos veces la misma compuerta no cambia nada, y usar H para convertir X en Z.',
  ],

  prerequisites: { lessons: ['circuitos-cuanticos'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Una <b>[[compuerta-cuantica|compuerta cuántica]]</b> es una operación sobre uno o varios qubits que cambia sus amplitudes sin medirlos. Como las compuertas lógicas de la lección 1.6, hay unas pocas que se usan constantemente. Las tres primeras ya las has usado sin su nombre oficial:' },
    { type: 'table', head: ['Compuerta', 'Nombre que usábamos', 'Qué hace'], rows: [
      ['<b>X</b>', 'Intercambiar 0 y 1', 'Intercambia las dos amplitudes: $|0\\rangle \\to |1\\rangle$ y $|1\\rangle \\to |0\\rangle$. Es el NOT cuántico.'],
      ['<b>H</b>', 'Mezclar', 'Combina las dos amplitudes: $|0\\rangle \\to |+\\rangle$ y $|1\\rangle \\to |-\\rangle$. Se llama compuerta de <b>[[hadamard|Hadamard]]</b>.'],
      ['<b>Z</b>', 'Cambiar el signo del 1', 'Cambia el signo de la amplitud del 1: $|+\\rangle \\to |-\\rangle$, y deja $|0\\rangle$ igual.'],
    ] },
    { type: 'p', text: 'En Qiskit se escriben <code>qc.x(0)</code>, <code>qc.h(0)</code> y <code>qc.z(0)</code>: aplican la compuerta al qubit 0 [@qiskit-circuit-library].' },
  ],

  levels: {
    comprender: {
      intro: 'Las tres compuertas, como tabla y como giros; sus combinaciones; y un simulador para comprobarlo.',
      sections: [
        {
          id: 'tabla',
          title: 'Qué hace cada una con los cuatro estados',
          blocks: [
            { type: 'table', head: ['Entrada', 'X', 'H', 'Z'], mono: [0, 1, 2, 3], rows: [
              ['|0⟩', '|1⟩', '|+⟩', '|0⟩'],
              ['|1⟩', '|0⟩', '|−⟩', '−|1⟩'],
              ['|+⟩', '|+⟩', '|0⟩', '|−⟩'],
              ['|−⟩', '−|−⟩', '|1⟩', '|+⟩'],
            ], caption: 'El signo menos delante de todo el estado ($-|1\\rangle$, $-|-\\rangle$) es una fase global: no cambia nada (lección 3.6).' },
            { type: 'p', text: 'Fíjate en la simetría: X intercambia $|0\\rangle$ y $|1\\rangle$, pero deja quietos $|+\\rangle$ y $|-\\rangle$. Z hace justo lo contrario: intercambia $|+\\rangle$ y $|-\\rangle$ y deja quietos $|0\\rangle$ y $|1\\rangle$. H traduce entre las dos parejas.' },
            { type: 'callout', kind: 'note', status: 'establecido', title: 'Nombres que verás en la documentación', text: 'X y Z, junto con Y (lección 3.12), se llaman compuertas de Pauli, por el físico Wolfgang Pauli. X también se llama NOT o «bit flip» (inversión de bit), y Z, «phase flip» (inversión de fase) [@nielsen2010].' },
          ],
        },
        {
          id: 'giros',
          title: 'Cada compuerta, media vuelta de la esfera',
          blocks: [
            { type: 'p', text: 'En la esfera de Bloch (lección 3.4), cada una de estas compuertas es un giro de media vuelta (180°) alrededor de un eje:' },
            { type: 'list', items: [
              '<b>X</b> gira alrededor del eje que pasa por $|+\\rangle$ y $|-\\rangle$. Por eso los polos se intercambian y esos dos puntos no se mueven.',
              '<b>Z</b> gira alrededor del eje vertical, que pasa por $|0\\rangle$ y $|1\\rangle$. La altura no cambia (ni las probabilidades), pero la fase avanza 180°.',
              '<b>H</b> gira alrededor del eje diagonal, a medio camino entre $|0\\rangle$ y $|+\\rangle$. Por eso lleva el polo norte al ecuador y viceversa.',
            ] },
            { type: 'widget', id: 'gate-sphere', options: { gates: ['X', 'H', 'Z'], challenges: 'xhz' }, caption: 'Elige un estado de partida y aplica compuertas. La línea discontinua de color es el eje del último giro y los puntos tenues, el camino recorrido. La simulación es exacta.' },
            { type: 'callout', kind: 'model', status: 'simplificacion', text: 'La esfera muestra el estado salvo la fase global: $|-\\rangle$ y $-|-\\rangle$ son el mismo punto, porque son el mismo estado. Y, como vimos en la lección 3.4, solo sirve para un qubit: un estado entrelazado no se puede dibujar como un punto en cada esfera.' },
          ],
        },
        {
          id: 'combinar',
          title: 'Combinar compuertas',
          blocks: [
            { type: 'p', text: 'Como los giros, las compuertas se encadenan, y de ahí salen tres reglas prácticas:' },
            { type: 'list', items: [
              '<b>Dos veces la misma, como si nada.</b> Dos medias vueltas alrededor del mismo eje son una vuelta completa: X X, H H y Z Z dejan el qubit como estaba. Cada una de estas compuertas se deshace a sí misma, igual que la NOT de la lección 1.6.',
              '<b>El orden importa.</b> H y después Z lleva $|0\\rangle$ a $|-\\rangle$; Z y después H lo lleva a $|+\\rangle$. Con giros alrededor de ejes distintos, cambiar el orden cambia el resultado.',
              '<b>H traduce entre X y Z.</b> H, Z, H hace lo mismo que X: es el «mezclar, cambiar signo, mezclar» de la lección 3.8, que daba 1 con certeza. Y H, X, H hace lo mismo que Z.',
            ] },
            { type: 'callout', kind: 'note', title: 'Por qué importa en ingeniería', text: 'Muchas optimizaciones automáticas de circuitos se basan en reglas como estas: eliminar dos H seguidas, o sustituir H Z H por X. El compilador las aplica antes de ejecutar (lección 2.5), y por eso el circuito ejecutado puede no parecerse al que escribiste [@qiskit-docs].' },
          ],
        },
        {
          id: 'para-que',
          title: 'Para qué se usa cada una',
          blocks: [
            { type: 'table', head: ['Compuerta', 'Uso típico'], rows: [
              ['X', 'Preparar un 1 (todos los qubits empiezan en $|0\\rangle$), o invertir un qubit cuando lo pide la lógica del programa.'],
              ['H', 'Crear superposiciones al principio de un algoritmo, y combinar las amplitudes al final para que interfieran (lección 3.8).'],
              ['Z', 'Marcar una fase. Es invisible si se mide directamente, pero decide el resultado tras una H (lección 3.6).'],
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Cada compuerta es una regla sencilla sobre la lista de dos amplitudes.',
      sections: [
        {
          id: 'reglas',
          title: 'Las tres reglas',
          key: 'X intercambia las dos amplitudes, Z cambia el signo de la segunda y H las suma y las resta (dividiendo entre √2).',
          blocks: [
            { type: 'steps', items: [
              { text: 'X:', tex: '(a,\\ b) \\to (b,\\ a)' },
              { text: 'Z:', tex: '(a,\\ b) \\to (a,\\ -b)' },
              { text: 'H:', tex: '(a,\\ b) \\to \\left(\\tfrac{a + b}{\\sqrt2},\\ \\tfrac{a - b}{\\sqrt2}\\right)' },
            ] },
            { type: 'p', text: 'Ejemplo: H, Z, H sobre $|0\\rangle = (1, 0)$. H da $(0{,}707,\\ 0{,}707)$; Z, $(0{,}707,\\ -0{,}707)$; H, $(0,\\ 1)$. El resultado es $|1\\rangle$, lo mismo que X.' },
            { deep: true, type: 'math', tex: 'X = \\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}, \\quad Z = \\begin{pmatrix} 1 & 0 \\\\ 0 & -1 \\end{pmatrix}, \\quad H = \\tfrac{1}{\\sqrt2}\\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix}' },
            { deep: true, type: 'p', text: 'Cada regla es una matriz que multiplica el vector de amplitudes, y encadenar compuertas es multiplicar matrices: $HZH = X$ y $HXH = Z$. Las tres cumplen $X^2 = Z^2 = H^2 = I$ (la identidad). Las matrices de las compuertas preservan la normalización; se llaman unitarias y se estudian en el Módulo 5 [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Las tres compuertas como funciones de Python.',
      sections: [
        {
          id: 'python-xhz',
          title: 'X, H y Z sobre los cuatro estados',
          blocks: [
            { type: 'code', lang: 'python', file: 'compuertas.py', code: `import math

r = 1 / math.sqrt(2)

def X(a, b):
    return b, a

def H(a, b):
    return (a + b) * r, (a - b) * r

def Z(a, b):
    return a, -b

estados = {"|0⟩": (1, 0), "|1⟩": (0, 1), "|+⟩": (r, r), "|−⟩": (r, -r)}

for nombre, (a, b) in estados.items():
    for compuerta in (X, H, Z):
        nuevo_a, nuevo_b = compuerta(a, b)
        print(f"{compuerta.__name__}{nombre} = ({nuevo_a:+.3f}, {nuevo_b:+.3f})", end="   ")
    print()

# Aplicar H, después X y después H hace lo mismo que Z:
for nombre, (a, b) in estados.items():
    a1, b1 = H(*X(*H(a, b)))
    a2, b2 = Z(a, b)
    print(nombre, "H·X·H igual que Z:", math.isclose(a1, a2, abs_tol=1e-12) and math.isclose(b1, b2, abs_tol=1e-12))`,
            output: `X|0⟩ = (+0.000, +1.000)   H|0⟩ = (+0.707, +0.707)   Z|0⟩ = (+1.000, +0.000)
X|1⟩ = (+1.000, +0.000)   H|1⟩ = (+0.707, -0.707)   Z|1⟩ = (+0.000, -1.000)
X|+⟩ = (+0.707, +0.707)   H|+⟩ = (+1.000, +0.000)   Z|+⟩ = (+0.707, -0.707)
X|−⟩ = (-0.707, +0.707)   H|−⟩ = (+0.000, +1.000)   Z|−⟩ = (+0.707, +0.707)
|0⟩ H·X·H igual que Z: True
|1⟩ H·X·H igual que Z: True
|+⟩ H·X·H igual que Z: True
|−⟩ H·X·H igual que Z: True` },
            { type: 'list', items: [
              '<b><code>H(*X(*H(a, b)))</code></b> se lee de dentro hacia fuera: primero H, después X y por último H. El asterisco reparte la pareja de amplitudes en los dos argumentos.',
              '<b><code>math.isclose</code></b> compara con tolerancia, porque $(1/\\sqrt2)^2$ no da exactamente 0,5 en punto flotante (lección 1.2).',
              '<b>X|−⟩ = (−0,707, +0,707)</b> es $-|-\\rangle$: el mismo estado que $|-\\rangle$, salvo una fase global.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«H pone el qubit en 0 y 1 a la vez».', reality: 'H lleva $|0\\rangle$ a $|+\\rangle$, un estado concreto con amplitudes iguales. Aplicada otra vez, lo devuelve a $|0\\rangle$ con certeza: no es una moneda lanzada (lección 3.5).' },
    { myth: '«Z no hace nada porque no cambia las probabilidades».', reality: 'Cambia la fase relativa, que decide el resultado en cuanto se aplica una H. H Z H es X.' },
    { myth: '«El orden de las compuertas no importa».', reality: 'Importa: H y después Z no es lo mismo que Z y después H, como dos giros alrededor de ejes distintos.' },
  ],

  summary: [
    'X intercambia 0 y 1; H mezcla; Z cambia el signo del 1. En Qiskit: <code>qc.x</code>, <code>qc.h</code> y <code>qc.z</code> [@qiskit-circuit-library].',
    'En la esfera de Bloch, cada una es media vuelta alrededor de un eje: el que pasa por |+⟩ (X), el vertical (Z) y el diagonal (H).',
    'Aplicar dos veces la misma deshace el cambio; el orden importa; H Z H = X y H X H = Z [@nielsen2010].',
  ],

  exercises: [
    { level: 'comprender', question: 'Sin calcular, ¿qué estado da Z, H sobre $|0\\rangle$ (primero Z)? ¿Y H, Z?', answer: 'Z no cambia $|0\\rangle$ y H lo lleva a $|+\\rangle$. En el otro orden, H da $|+\\rangle$ y Z lo convierte en $|-\\rangle$. El orden importa.' },
    { level: 'comprender', question: 'Un compañero escribió un circuito con H, H, X, Z, Z sobre el mismo qubit. ¿Por qué compuerta única se puede sustituir?', answer: 'Por X: las dos H se anulan entre sí, y también las dos Z.' },
    { level: 'matematico', question: 'Aplica X, H, Z (en ese orden) a $0{,}6|0\\rangle + 0{,}8|1\\rangle$.', answer: 'X: $(0{,}8,\\ 0{,}6)$. H: $\\left(\\tfrac{1{,}4}{\\sqrt2},\\ \\tfrac{0{,}2}{\\sqrt2}\\right) \\approx (0{,}990,\\ 0{,}141)$. Z: $(0{,}990,\\ -0{,}141)$. Probabilidades: 98 % y 2 %.' },
    { level: 'implementar', question: 'Modifica <code>compuertas.py</code> para comprobar también que H·Z·H hace lo mismo que X en los cuatro estados.', answer: '<pre><code class="language-python">for nombre, (a, b) in estados.items():\n    a1, b1 = H(*Z(*H(a, b)))\n    a2, b2 = X(a, b)\n    print(nombre, math.isclose(a1, a2, abs_tol=1e-12) and math.isclose(b1, b2, abs_tol=1e-12))</code></pre>Imprime <code>True</code> cuatro veces.' },
  ],

  references: [
    { key: 'nielsen2010', use: 'Compuertas de Pauli y de Hadamard, e identidades HXH = Z y HZH = X.' },
    { key: 'qiskit-circuit-library', use: 'Nombres de las compuertas en Qiskit.' },
    { key: 'qiskit-docs', use: 'Optimización de circuitos en la compilación.' },
  ],

  related: ['superposicion', 'interferencia', 'circuitos-cuanticos', 'esfera-de-bloch', 'compuertas-y-s-t'],
  next: 'compuertas-y-s-t',
};
