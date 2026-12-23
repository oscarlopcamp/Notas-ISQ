// Lección 5.1 — Números complejos
// Salida de código obtenida con CPython 3.14 (2026-12-23). Las operaciones del
// simulador están en src/utils/linalg.js (tests/module5.test.js).
// Los números complejos se anunciaron desde la lección 3.3: aquí se formalizan,
// apoyados en la idea de fase como ángulo (lecciones 3.4 y 3.6).

export default {
  id: 'numeros-complejos',
  title: 'Números complejos',
  lede: 'Desde la lección 3.3 hemos aplazado una advertencia: en general, las amplitudes son números complejos. Esta lección los presenta como lo que son para un qubit: flechas en un plano, con una longitud (el módulo) y un ángulo (la fase).',
  updated: '2026-12-23',
  essentials: [
    'Un número complejo es un punto (o una flecha) en un plano: tiene una parte real y una parte imaginaria, como las coordenadas x e y.',
    'También se describe por su longitud (módulo) y su ángulo (fase). La probabilidad usa el módulo al cuadrado; la fase es la fase relativa del Módulo 3.',
    'Multiplicar complejos multiplica las longitudes y suma los ángulos: multiplicar por i gira 90°, y por eso i · i = −1.',
  ],

  context: {
    learn: 'Qué es un número complejo, sus partes real e imaginaria, su módulo y su fase, la forma polar, el conjugado y cómo se multiplican.',
    why: 'Todas las fases de la computación cuántica, como las de S y T o la de la compuerta Y, se escriben con números complejos. Sin ellos no se pueden leer la documentación, los artículos ni las matrices de Qiskit.',
    previous: 'En [[>estado-general-amplitudes|la lección 3.3]] anunciamos que las amplitudes son complejas; en [[>fase-relativa|la 3.6]], que la fase relativa es un ángulo; y en [[>compuertas-y-s-t|la 3.12]], que S y T giran la fase 90° y 45°.',
    next: 'La lección 5.2 junta varios números complejos en una lista, el vector de estado, y define cómo medir su longitud y comparar dos vectores.',
  },

  objectives: [
    'Escribir un número complejo en forma binómica (a + bi) y polar (módulo y fase).',
    'Calcular el módulo, la fase y el conjugado de un número complejo.',
    'Explicar por qué multiplicar complejos suma sus fases, y relacionarlo con las compuertas de fase.',
  ],

  prerequisites: { lessons: ['ruido-qiskit', 'fase-relativa'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Un <b>[[numero-complejo|número complejo]]</b> es un número con dos partes: $z = a + bi$, donde $a$ es la parte real, $b$ la parte imaginaria e $i$ es un número nuevo con una única regla: $i \\cdot i = -1$ [@nielsen2010]. La mejor forma de pensarlo no es como «un número raro», sino como un punto del plano: $a$ es su coordenada horizontal y $b$, la vertical.' },
  ],

  levels: {
    comprender: {
      intro: 'Los complejos como flechas: longitud, ángulo y qué pasa al multiplicarlos.',
      sections: [
        {
          id: 'flechas',
          title: 'Un número, una flecha',
          blocks: [
            { type: 'p', text: 'Igual que un punto del plano, un número complejo se puede describir de dos maneras:' },
            { type: 'list', items: [
              '<b>Por sus coordenadas</b> (forma binómica): $3 + 4i$ está 3 unidades a la derecha y 4 hacia arriba.',
              '<b>Por su longitud y su ángulo</b> (forma polar): la flecha de $3 + 4i$ mide 5 (su <b>módulo</b>) y forma unos 53° con el eje horizontal (su <b>fase</b>).',
            ] },
            { type: 'p', text: 'Para un qubit, las dos cosas tienen significado. El módulo de una amplitud, al cuadrado, es una probabilidad (lección 3.3). La fase es el ángulo que hasta ahora solo veíamos girar en la esfera de Bloch (lección 3.4).' },
            { type: 'widget', id: 'complex-plane', options: { mode: 'numero' }, caption: 'Cambia el módulo y la fase, y prueba las operaciones. El círculo discontinuo son los números de módulo 1, los que solo cambian la fase.' },
          ],
        },
        {
          id: 'multiplicar',
          title: 'Multiplicar es girar y estirar',
          blocks: [
            { type: 'p', text: 'Sumar complejos es sumar coordenadas, como sumar vectores. Multiplicar es más interesante: <b>los módulos se multiplican y las fases se suman</b>. Por eso:' },
            { type: 'list', items: [
              '<b>Multiplicar por $i$</b> (módulo 1, fase 90°) gira la flecha un cuarto de vuelta sin cambiar su longitud. Dos veces, media vuelta: $i \\cdot i = -1$.',
              '<b>Multiplicar por $-1$</b> gira media vuelta: es el cambio de signo de Z (lección 3.11).',
              '<b>Multiplicar por un número de módulo 1</b> cambia la fase y nunca la probabilidad. Eso es exactamente lo que hacen S, T y Z sobre la amplitud del 1 (lección 3.12).',
            ] },
          ],
        },
        {
          id: 'conjugado',
          title: 'El conjugado',
          blocks: [
            { type: 'p', text: 'El <b>conjugado</b> de $a + bi$ es $a - bi$: la misma flecha reflejada en el eje horizontal, con la fase cambiada de signo. Su propiedad más útil: un número por su conjugado da su módulo al cuadrado, un número real. Por eso la probabilidad de una amplitud compleja $z$ se calcula como $z$ por su conjugado.' },
            { type: 'callout', kind: 'note', title: 'En Python y en Qiskit', text: 'Python tiene números complejos de serie: la unidad imaginaria se escribe <code>j</code>, como en ingeniería eléctrica (<code>3 + 4j</code>). <code>abs(z)</code> da el módulo, <code>cmath.phase(z)</code> la fase y <code>z.conjugate()</code> el conjugado [@python-cmath]. Cuando Qiskit imprime <code>0.70710678+0.j</code>, es un complejo cuya parte imaginaria vale 0 (lección 4.6).' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Las reglas, con un ejemplo de cada una.',
      sections: [
        {
          id: 'reglas',
          title: 'Módulo, fase y producto',
          key: 'El módulo es la longitud de la flecha (Pitágoras); la fase, su ángulo. Al multiplicar, los módulos se multiplican y las fases se suman.',
          blocks: [
            { type: 'math', tex: '|a + bi| = \\sqrt{a^2 + b^2}, \\qquad z \\cdot \\bar z = |z|^2' },
            { type: 'p', text: 'Ejemplo: $|3 + 4i| = \\sqrt{9 + 16} = 5$, y $(3 + 4i)(3 - 4i) = 9 - 12i + 12i - 16i^2 = 9 + 16 = 25 = 5^2$.' },
            { type: 'callout', kind: 'math', title: 'Seno y coseno, en una frase', text: 'Para una flecha de longitud 1 y ángulo φ, el coseno de φ es su coordenada horizontal y el seno, la vertical. Con 0°: (1, 0); con 90°: (0, 1); con 180°: (−1, 0). Es todo lo que hace falta de trigonometría en este módulo.' },
            { deep: true, type: 'math', tex: 'z = r\\,(\\cos\\varphi + i\\,\\sin\\varphi) = r\\,e^{i\\varphi}, \\qquad r_1 e^{i\\varphi_1} \\cdot r_2 e^{i\\varphi_2} = r_1 r_2\\, e^{i(\\varphi_1 + \\varphi_2)}' },
            { deep: true, type: 'p', text: 'La igualdad $e^{i\\varphi} = \\cos\\varphi + i\\sin\\varphi$ es la fórmula de Euler. Explica la notación de las lecciones anteriores: la fase de 90° de S es $e^{i\\pi/2} = i$ y la de 45° de T, $e^{i\\pi/4}$ [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Los números complejos de Python.',
      sections: [
        {
          id: 'python-complejos',
          title: 'Complejos en Python',
          blocks: [
            { type: 'code', lang: 'python', file: 'complejos.py', code: `import cmath
import math

z = 3 + 4j                                   # en Python, la unidad imaginaria se escribe j
print("z =", z, "| parte real:", z.real, "| parte imaginaria:", z.imag)
print("módulo:", abs(z), "| fase:", round(math.degrees(cmath.phase(z)), 1), "grados")
print("conjugado:", z.conjugate(), "| z · conjugado =", z * z.conjugate())
print("i · i =", 1j * 1j)

# Al multiplicar, los módulos se multiplican y las fases se suman.
a = cmath.rect(2, math.radians(30))          # módulo 2, fase 30°
b = cmath.rect(1.5, math.radians(60))        # módulo 1,5, fase 60°
p = a * b
print("a · b: módulo", round(abs(p), 3), "| fase", round(math.degrees(cmath.phase(p)), 1), "grados")`,
            output: `z = (3+4j) | parte real: 3.0 | parte imaginaria: 4.0
módulo: 5.0 | fase: 53.1 grados
conjugado: (3-4j) | z · conjugado = (25+0j)
i · i = (-1+0j)
a · b: módulo 3.0 | fase 90.0 grados` },
            { type: 'list', items: [
              '<b><code>cmath.rect(r, φ)</code></b> construye un complejo a partir de su módulo y su fase (en radianes); <code>cmath.phase</code> hace lo contrario.',
              '<b>La última línea</b> comprueba la regla del producto: $2 \\cdot 1{,}5 = 3$ y $30° + 60° = 90°$.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Los números imaginarios no existen o no tienen sentido físico».', reality: 'Son puntos del plano con una regla de multiplicación. En cuántica, su ángulo es la fase, que decide la interferencia y se mide de forma indirecta todos los días.' },
    { myth: '«La probabilidad de una amplitud compleja es su cuadrado».', reality: 'Es el cuadrado de su módulo, |z|². El cuadrado de i es −1, que no es una probabilidad; el de su módulo, 1.' },
    { myth: '«Multiplicar por un número complejo siempre cambia la probabilidad».', reality: 'Si su módulo es 1, solo gira la fase. Así actúan las compuertas de fase.' },
  ],

  summary: [
    'Un número complejo a + bi es un punto del plano; también se describe por su módulo y su fase [@nielsen2010].',
    'Al multiplicar, los módulos se multiplican y las fases se suman: multiplicar por i gira 90°, e i · i = −1.',
    'z por su conjugado da |z|², la base de la regla de Born con amplitudes complejas. En Python: 3 + 4j, abs, cmath.phase [@python-cmath].',
  ],

  exercises: [
    { level: 'comprender', question: '¿Qué módulo y qué fase tiene $i$? ¿Y $-i$?', answer: '$i$: módulo 1 y fase 90°. $-i$: módulo 1 y fase 270° (o −90°).' },
    { level: 'comprender', question: 'Una amplitud vale $0{,}6i$. ¿Con qué probabilidad sale su resultado?', answer: 'Con $|0{,}6i|^2 = 0{,}36$. La $i$ solo aporta una fase de 90°.' },
    { level: 'matematico', question: 'Calcula $(1 + i)(1 - i)$ y $(1 + i)^2$. ¿Qué módulo y qué fase tiene $1 + i$?', answer: '$(1 + i)(1 - i) = 1 - i^2 = 2$, que es $|1 + i|^2$. $(1 + i)^2 = 1 + 2i + i^2 = 2i$. $1 + i$ tiene módulo $\\sqrt2$ y fase 45°; al elevarlo al cuadrado, el módulo pasa a 2 y la fase, a 90°: $2i$.' },
    { level: 'implementar', question: 'Comprueba con Python que multiplicar ocho veces por la fase de T, $e^{i\\pi/4}$, da 1.', answer: '<pre><code class="language-python">import cmath, math\n\nt = cmath.exp(1j * math.pi / 4)\nprint(t ** 8)</code></pre>Imprime un número muy cercano a <code>(1+0j)</code>: ocho giros de 45° son una vuelta completa.' },
  ],

  references: [
    { key: 'nielsen2010', use: 'Números complejos, forma polar y fórmula de Euler.' },
    { key: 'python-cmath', use: 'Números complejos en Python.' },
  ],

  related: ['estado-general-amplitudes', 'fase-relativa', 'compuertas-y-s-t', 'vectores', 'fase-global-relativa'],
  next: 'vectores',
};
