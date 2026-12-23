// Lección 5.11 — Fase global y fase relativa
// Salida de código obtenida con CPython 3.14 (2026-12-23).
// Retoma la fase relativa (3.6) con números complejos (5.1) y la regla de Born (5.10).

export default {
  id: 'fase-global-relativa',
  title: 'Fase global y fase relativa',
  lede: 'En la lección 3.6 vimos la fase relativa con signos y ángulos, pero aplazamos los números complejos. Con ellos, todo encaja: cada amplitud es una flecha con su propia fase, la fase relativa es la diferencia entre esas flechas y la fase global, un giro de todas a la vez que ninguna medición puede detectar.',
  updated: '2026-12-23',
  essentials: [
    'Cada amplitud es un número complejo con su propia fase. La fase relativa es la diferencia entre las fases de las amplitudes.',
    'La fase global multiplica todas las amplitudes por el mismo número de módulo 1: no cambia ninguna probabilidad, ni antes ni después de cualquier compuerta.',
    'La fase relativa no cambia las probabilidades al medir directamente, pero sí después de una compuerta que mezcle, como H.',
  ],

  context: {
    learn: 'Cómo se escriben la fase global y la relativa con números complejos, por qué la global no se puede detectar con ninguna medición y por qué la relativa sí, tras mezclar.',
    why: 'Distinguir las dos fases evita dos errores frecuentes: perseguir diferencias de fase global entre simuladores (lección 4.6) e ignorar errores de fase relativa que una medición directa no detecta (lección 3.16).',
    previous: 'En [[>fase-relativa|la lección 3.6]] vimos la fase relativa como ángulo y la fase global como signo; en [[>numeros-complejos|la 5.1]], la forma polar; y en [[>regla-de-born|la 5.10]], la regla de Born general.',
    next: 'La lección 5.12 cierra el módulo con las matrices de densidad, que describen los estados mezclados y el ruido de la lección 3.16.',
  },

  objectives: [
    'Escribir un estado de un qubit con amplitudes en forma polar e identificar su fase relativa.',
    'Demostrar que la fase global no afecta a ninguna probabilidad.',
    'Calcular el efecto de la fase relativa tras una H.',
  ],

  prerequisites: { lessons: ['regla-de-born', 'fase-relativa'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Con amplitudes complejas, el estado general de un qubit se escribe $a|0\\rangle + b|1\\rangle$ con $a = |a|\\,e^{i\\alpha}$ y $b = |b|\\,e^{i\\beta}$: cada amplitud tiene su longitud y su ángulo (lección 5.1). Las longitudes dan las probabilidades; los ángulos, las fases [@nielsen2010].' },
  ],

  levels: {
    comprender: {
      intro: 'Las dos fases como flechas.',
      sections: [
        {
          id: 'flechas',
          title: 'Dos flechas, dos ángulos',
          blocks: [
            { type: 'p', text: 'Dibuja las dos amplitudes como flechas en el plano complejo. Su longitud decide las probabilidades. Su ángulo, por separado, no significa nada; lo que importa es la <b>diferencia</b> entre los dos ángulos, $\\beta - \\alpha$: la <b>[[fase-relativa|fase relativa]]</b> de la lección 3.6.' },
            { type: 'widget', id: 'complex-plane', options: { mode: 'fases' }, caption: 'Cambia las fases de a y de b por separado, o gíralas juntas con el botón. Las probabilidades no cambian nunca; P(0) tras la H solo cambia con la fase relativa.' },
          ],
        },
        {
          id: 'global',
          title: 'La fase global no se puede medir',
          blocks: [
            { type: 'p', text: 'Girar las dos flechas el mismo ángulo, es decir, multiplicar todo el estado por un número de módulo 1, $e^{i\\gamma}$, es aplicar una <b>[[fase-global|fase global]]</b>. Ninguna medición la detecta, por dos razones:' },
            { type: 'list', items: [
              '<b>Las probabilidades usan módulos:</b> $|e^{i\\gamma} a|^2 = |a|^2$.',
              '<b>Las compuertas son lineales</b> (lección 5.6): aplicadas a $e^{i\\gamma}|\\psi\\rangle$ dan $e^{i\\gamma}\\,U|\\psi\\rangle$. La fase global sigue ahí, como factor común, en cualquier momento del circuito, y vuelve a no notarse al medir.',
            ] },
            { type: 'p', text: 'Por eso $|\\psi\\rangle$ y $e^{i\\gamma}|\\psi\\rangle$ se consideran el mismo estado: el mismo punto de la esfera de Bloch (lección 3.4).' },
          ],
        },
        {
          id: 'relativa',
          title: 'La fase relativa sí se puede medir',
          blocks: [
            { type: 'p', text: 'La fase relativa no cambia las probabilidades al medir directamente, pero una H combina las dos amplitudes: la del 0 tras la H es $(a + b)/\\sqrt2$. Si las flechas apuntan en la misma dirección, se suman (interferencia constructiva); si apuntan en direcciones opuestas, se cancelan (destructiva). Es la interferencia de la lección 3.8, ahora con flechas de cualquier ángulo.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'La curva de la lección 3.6, deducida.',
      sections: [
        {
          id: 'deduccion',
          title: 'P(0) tras la H, con fase relativa φ',
          key: 'Para el estado (|0⟩ + e^{iφ}|1⟩)/√2, la H da a |0⟩ la amplitud (1 + e^{iφ})/2. Su módulo al cuadrado es cos²(φ/2): la curva del dial de la lección 3.6.',
          blocks: [
            { type: 'math', tex: 'P(0) = \\left|\\tfrac{1 + e^{i\\varphi}}{2}\\right|^2 = \\tfrac14\\,|1 + e^{i\\varphi}|^2 = \\tfrac{1 + \\cos\\varphi}{2} = \\cos^2\\tfrac{\\varphi}{2}' },
            { type: 'p', text: 'Ejemplos: con φ = 0°, $P(0) = 1$; con 90°, $|1 + i|^2/4 = 2/4 = 0{,}5$; con 180°, $|1 - 1|^2/4 = 0$.' },
            { deep: true, type: 'p', text: 'El paso intermedio usa $|1 + e^{i\\varphi}|^2 = (1 + \\cos\\varphi)^2 + \\sin^2\\varphi = 2 + 2\\cos\\varphi$ y la identidad $1 + \\cos\\varphi = 2\\cos^2(\\varphi/2)$. Con una fase global γ, el estado es $e^{i\\gamma}(|0\\rangle + e^{i\\varphi}|1\\rangle)/\\sqrt2$ y la amplitud tras la H se multiplica por $e^{i\\gamma}$, que desaparece al tomar el módulo [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Fase global frente a relativa, en Python.',
      sections: [
        {
          id: 'python-fases',
          title: 'Qué cambia y qué no',
          blocks: [
            { type: 'code', lang: 'python', file: 'fases.py', code: `import cmath
import math

r = 1 / math.sqrt(2)

def h(a, b):
    return (a + b) * r, (a - b) * r

def informe(nombre, a, b):
    p0 = abs(a) ** 2
    p0_h = abs(h(a, b)[0]) ** 2
    print(f"{nombre:16} P(0) = {p0:.2f}   P(0) tras H = {p0_h:.2f}")

a, b = r, r                                   # |+⟩
informe("|+⟩", a, b)
g = cmath.exp(1j * math.radians(70))          # fase global de 70°
informe("global 70°", g * a, g * b)
rel = cmath.exp(1j * math.radians(90))        # fase relativa de 90°
informe("relativa 90°", a, rel * b)
informe("relativa 180°", a, -b)`,
            output: `|+⟩              P(0) = 0.50   P(0) tras H = 1.00
global 70°       P(0) = 0.50   P(0) tras H = 1.00
relativa 90°     P(0) = 0.50   P(0) tras H = 0.50
relativa 180°    P(0) = 0.50   P(0) tras H = 0.00` },
            { type: 'list', items: [
              '<b><code>cmath.exp(1j * x)</code></b> es $e^{ix}$: un número de módulo 1 y fase $x$ (lección 5.1).',
              '<b>La fase global de 70°</b> no cambia nada; las relativas de 90° y 180° reproducen la curva de la lección 3.6.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Cada amplitud tiene una fase que se puede medir».', reality: 'Solo se puede medir la diferencia entre fases (la relativa). Cada fase por separado depende de la fase global, que no es observable.' },
    { myth: '«Una fase global puede aparecer en el resultado si el circuito es largo».', reality: 'Las compuertas son lineales: la fase global se arrastra como factor común y nunca afecta a ninguna probabilidad.' },
    { myth: '«Si dos simuladores dan amplitudes distintas, uno de ellos se equivoca».', reality: 'Pueden diferir en una fase global y ser igual de correctos. Hay que comparar salvo fase global (.equiv(), lección 4.6).' },
  ],

  summary: [
    'Con amplitudes complejas, cada una tiene su fase; la fase relativa es la diferencia entre ellas [@nielsen2010].',
    'La fase global multiplica todo el estado por e^{iγ}: no cambia ninguna probabilidad, en ningún momento.',
    'La fase relativa se hace visible tras mezclar: P(0) tras la H es cos²(φ/2).',
  ],

  exercises: [
    { level: 'comprender', question: '¿Son el mismo estado $i|0\\rangle$ y $|0\\rangle$? ¿Y $\\tfrac{1}{\\sqrt2}(|0\\rangle + i|1\\rangle)$ y $\\tfrac{1}{\\sqrt2}(i|0\\rangle - |1\\rangle)$?', answer: 'Sí en ambos casos: el primero difiere en la fase global $i$, y el segundo es $i \\cdot \\tfrac{1}{\\sqrt2}(|0\\rangle + i|1\\rangle)$.' },
    { level: 'comprender', question: '¿Qué fase relativa tiene $\\tfrac{1}{\\sqrt2}(e^{i\\,30°}|0\\rangle + e^{i\\,120°}|1\\rangle)$?', answer: '$120° - 30° = 90°$: el mismo estado que el de fase 90° de la lección 3.12.' },
    { level: 'matematico', question: '¿Qué P(0) da la H con fase relativa 60°?', answer: '$\\cos^2 30° = 0{,}75$.' },
    { level: 'implementar', question: 'Añade a <code>fases.py</code> la fase relativa de 60° y comprueba el 0,75.', answer: '<pre><code class="language-python">informe("relativa 60°", a, cmath.exp(1j * math.radians(60)) * b)</code></pre>Imprime <code>P(0) tras H = 0.75</code>.' },
  ],

  references: [
    { key: 'nielsen2010', use: 'Fase global y fase relativa.' },
  ],

  related: ['fase-relativa', 'numeros-complejos', 'interferencia', 'regla-de-born', 'statevector-operadores'],
  next: 'matrices-de-densidad',
};
