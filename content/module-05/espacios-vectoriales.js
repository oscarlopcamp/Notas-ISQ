// Lección 5.3 — Espacios vectoriales, bases y espacios de Hilbert
// Salida de código obtenida con CPython 3.14 (2026-12-23).
// Se apoya en la medición en otra base (3.14) y en el producto interno (5.2).

export default {
  id: 'espacios-vectoriales',
  title: 'Espacios vectoriales, bases y espacios de Hilbert',
  lede: 'Una base es un sistema de coordenadas: un conjunto de estados con los que se puede escribir cualquier otro. Esta lección muestra que el mismo estado tiene coordenadas distintas en bases distintas, y que eso es exactamente lo que significa medir «en otra base».',
  updated: '2026-12-23',
  essentials: [
    'El conjunto de todos los estados de n qubits es un espacio vectorial: se pueden sumar y escalar, y el resultado sigue en el espacio.',
    'Una base ortonormal es un conjunto de estados de longitud 1 y perpendiculares entre sí; |0⟩ y |1⟩ forman una, y |+⟩ y |−⟩, otra.',
    'Las coordenadas de un estado en una base son sus productos internos con cada estado de la base, y sus cuadrados son las probabilidades al medir en esa base.',
  ],

  context: {
    learn: 'Qué es un espacio vectorial, qué es una base y una base ortonormal, cómo se calculan las coordenadas de un estado en una base, qué es la dimensión y qué añade la palabra «Hilbert».',
    why: 'Medir en otra base (lección 3.14), los protocolos de comunicación (Módulo 6) y muchos algoritmos (Módulo 7) consisten en cambiar de base. La documentación lo da por sabido.',
    previous: 'En [[>medicion-cuantica|la lección 3.14]] medimos en la base +/− aplicando H; en [[>varios-qubits|la 3.9]], que n qubits tienen 2ⁿ estados base; y en [[>vectores|la 5.2]], el producto interno.',
    next: 'La lección 5.4 presenta la notación bra-ket completa y el producto externo, con el que se construyen los proyectores.',
  },

  objectives: [
    'Explicar qué es un espacio vectorial y una base ortonormal.',
    'Calcular las coordenadas de un estado en una base con productos internos.',
    'Relacionar la dimensión del espacio con el número de qubits.',
  ],

  prerequisites: { lessons: ['vectores'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Un <b>espacio vectorial</b> es un conjunto de vectores en el que se puede sumar y multiplicar por números sin salir de él. Los estados de un qubit viven en uno de dimensión 2: hacen falta dos números para describir cada uno. Los de $n$ qubits, en uno de dimensión $2^n$ (lección 3.9) [@nielsen2010].' },
  ],

  levels: {
    comprender: {
      intro: 'Bases como sistemas de coordenadas y su relación con la medición.',
      sections: [
        {
          id: 'bases',
          title: 'Una base es un sistema de coordenadas',
          blocks: [
            { type: 'p', text: 'Una <b>[[base-ortonormal|base ortonormal]]</b> es un conjunto de estados de longitud 1, perpendiculares entre sí (lección 5.2), con los que se puede escribir cualquier estado del espacio. Para un qubit bastan dos. Las más usadas:' },
            { type: 'list', items: [
              '<b>La base computacional</b>, $\\{|0\\rangle, |1\\rangle\\}$: la de siempre.',
              '<b>La base +/−</b>, $\\{|+\\rangle, |-\\rangle\\}$: la de la medición «en otra base» de la lección 3.14.',
            ] },
            { type: 'p', text: 'Como en un mapa con los ejes girados, el mismo estado tiene coordenadas distintas en cada base. Gira la base y observa:' },
            { type: 'widget', id: 'vector-plane', options: { mode: 'bases' }, caption: 'b0 y b1 forman la base. Las líneas de puntos son las proyecciones del estado sobre cada eje: sus coordenadas. Con la base +/− (45°), |+⟩ tiene una sola coordenada.' },
          ],
        },
        {
          id: 'coordenadas-y-medicion',
          title: 'Coordenadas y probabilidades',
          blocks: [
            { type: 'p', text: 'La coordenada de un estado sobre cada vector de la base es su producto interno con él, y su cuadrado es la probabilidad de obtener ese resultado al medir en esa base. Por eso $|0\\rangle$ da mitad y mitad en la base +/−: sus dos coordenadas son 0,707. Y por eso ningún estado da un resultado seguro en las dos bases: no puede tener una sola coordenada en ambas a la vez (lección 3.14).' },
            { type: 'callout', kind: 'note', title: 'Por qué importa que la base sea ortonormal', text: 'Con una base ortonormal, las coordenadas se calculan con un simple producto interno y sus cuadrados suman 1, como deben sumar las probabilidades. Con una base inclinada o de vectores largos, nada de eso funciona. Toda medición cuántica ideal usa una base ortonormal.' },
          ],
        },
        {
          id: 'hilbert',
          title: '¿Y qué es un espacio de Hilbert?',
          blocks: [
            { type: 'p', text: 'Un <b>[[espacio-de-hilbert|espacio de Hilbert]]</b> es un espacio vectorial con un producto interno, el de la lección 5.2, que permite hablar de longitudes y ángulos. Para los sistemas de qubits, de dimensión finita, no hace falta nada más: cuando un libro dice «el espacio de Hilbert de dos qubits», se refiere al espacio de dimensión 4 con ese producto interno [@nielsen2010].' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Coordenadas en una base, con un ejemplo.',
      sections: [
        {
          id: 'cambio-de-base',
          title: 'Escribir un estado en otra base',
          key: 'Para escribir un estado en una base ortonormal, se calcula su producto interno con cada vector de la base: esos números son las coordenadas, y sus cuadrados suman 1.',
          blocks: [
            { type: 'math', tex: '|\\psi\\rangle = \\langle +|\\psi\\rangle\\,|+\\rangle + \\langle -|\\psi\\rangle\\,|-\\rangle' },
            { type: 'p', text: 'Ejemplo con $|\\psi\\rangle = 0{,}6|0\\rangle + 0{,}8|1\\rangle$: $\\langle +|\\psi\\rangle = 0{,}707(0{,}6 + 0{,}8) \\approx 0{,}990$ y $\\langle -|\\psi\\rangle = 0{,}707(0{,}6 - 0{,}8) \\approx -0{,}141$. Al medir en la base +/−: «+» el 98 % de las veces y «−» el 2 %.' },
            { deep: true, type: 'p', text: 'Una base ortonormal $\\{|b_k\\rangle\\}$ cumple $\\langle b_j|b_k\\rangle = \\delta_{jk}$ (1 si $j = k$ y 0 si no). Cualquier vector se escribe $|\\psi\\rangle = \\sum_k \\langle b_k|\\psi\\rangle\\,|b_k\\rangle$, y la suma de los cuadrados de las coordenadas es la norma al cuadrado: el teorema de Pitágoras en $2^n$ dimensiones [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'El mismo estado en dos bases.',
      sections: [
        {
          id: 'python-bases',
          title: 'Coordenadas en la base 0/1 y en la base +/−',
          blocks: [
            { type: 'code', lang: 'python', file: 'bases.py', code: `import math

r = 1 / math.sqrt(2)
base_01 = {"0": [1, 0], "1": [0, 1]}
base_pm = {"+": [r, r], "−": [r, -r]}

def interno(u, v):
    return sum(a.conjugate() * b for a, b in zip(u, v))

def coordenadas(estado, base):
    return {nombre: round(interno(b, estado), 3) for nombre, b in base.items()}

psi = [0.6, 0.8]
print("ψ en la base 0/1:", coordenadas(psi, base_01))
print("ψ en la base +/−:", coordenadas(psi, base_pm))
c = coordenadas(psi, base_pm)
print("comprobación:", round(c["+"] ** 2 + c["−"] ** 2, 3))
print("¿ortonormal la base +/−?", round(interno(base_pm["+"], base_pm["−"]), 3) == 0, round(interno(base_pm["+"], base_pm["+"]), 3) == 1)`,
            output: `ψ en la base 0/1: {'0': 0.6, '1': 0.8}
ψ en la base +/−: {'+': 0.99, '−': -0.141}
comprobación: 1.0
¿ortonormal la base +/−? True True` },
            { type: 'list', items: [
              '<b>Una base es un diccionario de vectores</b>: el nombre de cada resultado y su estado.',
              '<b>La comprobación</b> confirma que los cuadrados de las coordenadas suman 1 en cualquier base ortonormal.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Un estado tiene unas coordenadas fijas».', reality: 'Tiene unas coordenadas en cada base. |+⟩ es (0,707, 0,707) en la base 0/1 y (1, 0) en la base +/−.' },
    { myth: '«Cualquier par de estados sirve como base para medir».', reality: 'Una medición ideal usa una base ortonormal: estados de longitud 1 y perpendiculares. |0⟩ y |+⟩ no lo son.' },
    { myth: '«Espacio de Hilbert es un concepto avanzado que no se necesita para programar».', reality: 'Para qubits es simplemente el espacio de dimensión 2ⁿ con el producto interno de la lección 5.2.' },
  ],

  summary: [
    'Los estados de n qubits forman un espacio vectorial de dimensión 2ⁿ; con el producto interno, un espacio de Hilbert [@nielsen2010].',
    'Una base ortonormal está formada por estados de longitud 1 y perpendiculares; la computacional y la +/− son las más usadas.',
    'Las coordenadas de un estado en una base son productos internos, y sus cuadrados, las probabilidades al medir en esa base.',
  ],

  exercises: [
    { level: 'comprender', question: '¿Qué coordenadas tiene $|1\\rangle$ en la base +/−?', answer: '$\\langle +|1\\rangle = 0{,}707$ y $\\langle -|1\\rangle = -0{,}707$: $|1\\rangle = 0{,}707|+\\rangle - 0{,}707|-\\rangle$. Al medir en la base +/−, mitad y mitad.' },
    { level: 'comprender', question: '¿Qué dimensión tiene el espacio de 3 qubits? ¿Cuántos estados tiene la base computacional?', answer: 'Dimensión $2^3 = 8$; la base computacional tiene 8 estados, de $|000\\rangle$ a $|111\\rangle$.' },
    { level: 'matematico', question: 'Comprueba que $\\{|+\\rangle, |-\\rangle\\}$ es una base ortonormal.', answer: '$\\langle +|+\\rangle = 0{,}5 + 0{,}5 = 1$, $\\langle -|-\\rangle = 1$ y $\\langle +|-\\rangle = 0{,}5 - 0{,}5 = 0$.' },
    { level: 'implementar', question: 'Añade a <code>bases.py</code> la base girada 30°: $b_0 = (\\cos 30°, \\sin 30°)$ y $b_1 = (-\\sin 30°, \\cos 30°)$, y calcula las coordenadas de ψ en ella.', answer: '<pre><code class="language-python">c30, s30 = math.cos(math.radians(30)), math.sin(math.radians(30))\nbase_30 = {"b0": [c30, s30], "b1": [-s30, c30]}\nprint(coordenadas(psi, base_30))</code></pre>Da <code>{\'b0\': 0.92, \'b1\': 0.393}</code>; sus cuadrados suman 1.' },
  ],

  references: [
    { key: 'nielsen2010', use: 'Espacios vectoriales, bases ortonormales y espacios de Hilbert.' },
  ],

  related: ['vectores', 'medicion-cuantica', 'varios-qubits', 'bra-ket', 'regla-de-born'],
  next: 'bra-ket',
};
