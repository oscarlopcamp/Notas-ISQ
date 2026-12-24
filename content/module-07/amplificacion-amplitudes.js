// Lección 7.2 — Amplificación de amplitudes
// Salida de código obtenida con CPython 3.14 (2026-12-24). El simulador usa src/utils/algorithms.js.
// Se apoya en el oráculo de fase (7.1), la interferencia (3.8), la regla de Born (3.3, 5.10)
// y la fase global (5.11).

export default {
  id: 'amplificacion-amplitudes',
  title: 'Amplificación de amplitudes',
  lede: 'Si una de N respuestas es la buena, medir una superposición uniforme la encuentra con probabilidad 1/N. La amplificación de amplitudes repite dos reflexiones, el oráculo y la inversión sobre la media, que hacen crecer poco a poco la amplitud de la buena. Es el motor del algoritmo de Grover.',
  updated: '2026-12-24',
  essentials: [
    'El oráculo de fase cambia el signo de las amplitudes marcadas; la difusión refleja cada amplitud respecto a la media: a pasa a 2·media − a.',
    'Juntas, cada iteración hace crecer la amplitud de los marcados. Con N = 8 y un marcado, la probabilidad pasa de 12,5 % a 78 % y a 95 %.',
    'Geométricamente, cada iteración gira el estado un mismo ángulo hacia los marcados. Si se sigue iterando, se pasa de largo y la probabilidad vuelve a bajar.',
  ],

  context: {
    learn: 'Qué hacen el oráculo y la difusión sobre las amplitudes, por qué juntos amplifican la respuesta buscada, la imagen geométrica de las dos reflexiones y por qué hay un número óptimo de iteraciones.',
    why: 'La amplificación de amplitudes es una técnica general: el algoritmo de Grover es su caso más conocido, pero se usa para acelerar cualquier algoritmo que acierte con poca probabilidad.',
    previous: 'En [[>que-es-algoritmo-cuantico|la lección 7.1]] vimos el oráculo de fase y cómo la interferencia convierte signos en resultados medibles.',
    next: 'La lección 7.3 presenta otra herramienta de interferencia, la transformada cuántica de Fourier. Grover, que usa esta lección, se estudia en las lecciones 7.5 a 7.7.',
  },

  objectives: [
    'Aplicar a mano el oráculo y la inversión sobre la media a una lista de amplitudes.',
    'Explicar por qué la amplitud marcada crece y por qué no conviene iterar de más.',
    'Interpretar cada iteración como un giro de ángulo 2θ en un plano.',
    'Simular la amplificación en Python puro.',
  ],

  prerequisites: { lessons: ['que-es-algoritmo-cuantico'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Supongamos un registro en la superposición uniforme de N estados, y un oráculo que marca uno de ellos. Medir directamente da el marcado con probabilidad 1/N: no mejor que adivinar. La <b>[[amplificacion-de-amplitudes|amplificación de amplitudes]]</b> transforma ese estado, sin saber cuál es el marcado, para que su probabilidad se acerque a 1 [@grover1996; @brassard2002].' },
  ],

  levels: {
    comprender: {
      intro: 'Dos operaciones, el simulador y la imagen del giro.',
      sections: [
        {
          id: 'dos-operaciones',
          title: 'Oráculo e inversión sobre la media',
          blocks: [
            { type: 'list', items: [
              '<b>Oráculo.</b> Cambia el signo de la amplitud marcada (lección 7.1). La probabilidad no cambia todavía, porque solo importa el tamaño de la amplitud.',
              '<b>Difusión o inversión sobre la media.</b> Calcula la media de todas las amplitudes y refleja cada una respecto a ella: una amplitud que estaba un poco por encima de la media acaba un poco por debajo, y una que estaba muy por debajo acaba muy por encima.',
            ] },
            { type: 'p', text: 'Juntas producen el efecto buscado. Tras el oráculo, la amplitud marcada es negativa y está muy por debajo de la media; la difusión la lleva muy por encima. Las demás, que estaban un poco por encima de la media, bajan un poco. Ejemplo con N = 8: todas empiezan en $1/\\sqrt8 \\approx 0{,}354$. Tras el oráculo, la marcada vale −0,354 y la media baja a 0,265. La difusión lleva la marcada a $2 \\cdot 0{,}265 + 0{,}354 = 0{,}884$ y las demás a $2 \\cdot 0{,}265 - 0{,}354 = 0{,}177$. La probabilidad del marcado pasa del 12,5 % al 78 %.' },
            { type: 'widget', id: 'amplitude-amplification', caption: 'Pulsa «Oráculo» y «Difusión» por separado para ver qué hace cada una, o «Iteración completa». Pulsa las barras para marcar otros elementos.' },
          ],
        },
        {
          id: 'giro',
          title: 'Dos reflexiones forman un giro',
          blocks: [
            { type: 'p', text: 'Como todas las amplitudes marcadas valen lo mismo, y todas las no marcadas también, el estado se describe con dos números: cuánto hay en los «marcados» y cuánto en los «no marcados». Es una flecha en un plano, como en la lección 5.2. El estado inicial está casi tumbado sobre «no marcados», a un ángulo pequeño θ.' },
            { type: 'list', items: [
              'El oráculo refleja la flecha respecto al eje «no marcados» (cambia el signo de la parte marcada).',
              'La difusión la refleja respecto a la dirección del estado inicial.',
              'Dos reflexiones seguidas son un giro: cada iteración gira la flecha un ángulo 2θ hacia «marcados».',
            ] },
            { type: 'p', text: 'De aquí salen las dos propiedades más importantes. Primera: para llegar hasta «marcados» hace falta un número de iteraciones proporcional a $1/\\theta$, y θ es aproximadamente $1/\\sqrt N$: unas $\\sqrt N$ iteraciones. Segunda: si se sigue girando, se pasa de largo. Con N = 8 y un marcado, la probabilidad es del 78 % tras una iteración, del 95 % tras dos y del 33 % tras tres.' },
            { type: 'callout', kind: 'misconception', title: '«Cuantas más iteraciones, mejor»', text: 'No: el estado gira, no se acerca indefinidamente a la respuesta. Hay un número óptimo de iteraciones, y saber cuántas soluciones hay (o estimarlo) es necesario para elegirlo bien [@boyer1998].' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'El ángulo θ y la probabilidad tras k iteraciones.',
      sections: [
        {
          id: 'formula',
          title: 'La probabilidad tras k iteraciones',
          key: 'Si M de los N elementos están marcados, el estado inicial forma un ángulo θ con «no marcados», con sen θ = √(M/N). Tras k iteraciones el ángulo es (2k + 1)θ, y la probabilidad de medir un marcado es sen²((2k + 1)θ).',
          blocks: [
            { type: 'math', tex: 'P_k = \\operatorname{sen}^2\\big((2k+1)\\,\\theta\\big), \\qquad \\operatorname{sen}\\theta = \\sqrt{M/N}' },
            { type: 'p', text: 'Ejemplo: N = 8, M = 1. $\\operatorname{sen}\\theta = 1/\\sqrt8$, θ ≈ 20,7°. Con k = 1, 3θ ≈ 62,1° y $P_1 \\approx 0{,}78$; con k = 2, 5θ ≈ 103,5° y $P_2 \\approx 0{,}95$; con k = 3, 7θ ≈ 144,9° y $P_3 \\approx 0{,}33$. El máximo se alcanza cuando (2k + 1)θ está lo más cerca posible de 90°.' },
            { deep: true, type: 'p', text: 'Llamemos $|s\\rangle$ al estado inicial uniforme. La difusión es $D = 2|s\\rangle\\langle s| - I$: para cada amplitud, $\\langle s|\\psi\\rangle$ es $\\sqrt N$ veces la media, y $2|s\\rangle\\langle s|\\psi\\rangle$ pone en cada componente el doble de la media. El oráculo es $O = I - 2\\sum_{m}|m\\rangle\\langle m|$. Ambos son reflexiones (unitarias, con autovalores ±1, lección 5.7), y su producto restringido al plano generado por los marcados y los no marcados es una rotación de ángulo 2θ. La misma construcción funciona con cualquier algoritmo A que prepare un estado con probabilidad de éxito p: basta usar $A|0\\rangle$ en lugar de $|s\\rangle$, y hacen falta unas $1/\\sqrt p$ iteraciones en lugar de las $1/p$ repeticiones clásicas [@brassard2002].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'La amplificación sobre una lista de 8 amplitudes.',
      sections: [
        {
          id: 'python-amplificacion',
          title: 'Cuatro iteraciones con N = 8',
          blocks: [
            { type: 'code', lang: 'python', file: 'amplificacion.py', code: `N = 8
marcado = 5
e = [N ** -0.5] * N                     # superposición uniforme

def oraculo(e):
    return [-a if x == marcado else a for x, a in enumerate(e)]

def difusion(e):
    media = sum(e) / len(e)
    return [2 * media - a for a in e]    # inversión sobre la media

print(f"inicio:      amplitud del 5 = {e[marcado]:+.3f}  P = {e[marcado] ** 2:.3f}")
for k in range(1, 5):
    e = difusion(oraculo(e))
    print(f"iteración {k}: amplitud del 5 = {e[marcado]:+.3f}  P = {e[marcado] ** 2:.3f}  (los demás: {e[0]:+.3f})")`,
            output: `inicio:      amplitud del 5 = +0.354  P = 0.125
iteración 1: amplitud del 5 = +0.884  P = 0.781  (los demás: +0.177)
iteración 2: amplitud del 5 = +0.972  P = 0.945  (los demás: -0.088)
iteración 3: amplitud del 5 = +0.575  P = 0.330  (los demás: -0.309)
iteración 4: amplitud del 5 = -0.110  P = 0.012  (los demás: -0.376)` },
            { type: 'list', items: [
              '<b>El máximo llega en la iteración 2</b>, con un 94,5 %; después la probabilidad baja: el estado ha pasado de largo.',
              '<b>Los demás llegan a ser negativos</b>: la reflexión respecto a la media puede cruzar el cero. La suma de las ocho probabilidades sigue siendo 1 en cada paso.',
              '<b>No hay Qiskit en esta lección</b>: el circuito del oráculo y de la difusión se construye en la lección 7.6.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«El oráculo ya aumenta la probabilidad del marcado».', reality: 'Solo le cambia el signo; la probabilidad es la misma. Hace falta la difusión para convertir ese signo en una amplitud mayor.' },
    { myth: '«Iterar más siempre ayuda».', reality: 'Cada iteración es un giro del mismo ángulo: tras el óptimo, la probabilidad baja [@boyer1998].' },
    { myth: '«La difusión necesita saber cuál es el marcado».', reality: 'No: refleja respecto a la media de todas las amplitudes. Solo el oráculo distingue al marcado.' },
  ],

  summary: [
    'El oráculo cambia el signo de los marcados; la difusión refleja cada amplitud respecto a la media.',
    'Cada iteración gira el estado un ángulo 2θ hacia los marcados, con sen θ = √(M/N).',
    'La probabilidad tras k iteraciones es sen²((2k + 1)θ): hay un número óptimo, unas (π/4)·√(N/M) [@grover1996; @boyer1998].',
    'La técnica sirve para cualquier algoritmo que acierte con probabilidad p: hacen falta unas 1/√p iteraciones [@brassard2002].',
  ],

  exercises: [
    { level: 'comprender', question: 'Con N = 4 y un elemento marcado, aplica a mano una iteración a las amplitudes (0,5; 0,5; 0,5; 0,5). ¿Qué probabilidad queda en el marcado?', answer: 'Tras el oráculo: (0,5; 0,5; 0,5; −0,5), media 0,25. Difusión: 2·0,25 − 0,5 = 0 para los no marcados y 2·0,25 + 0,5 = 1 para el marcado. Probabilidad 100 %.' },
    { level: 'comprender', question: '¿Qué pasa si aplicas la difusión al estado inicial, sin oráculo?', answer: 'Nada: todas las amplitudes son iguales a la media, y 2·media − a = a.' },
    { level: 'matematico', question: 'Con N = 16 y un marcado, calcula θ y la probabilidad tras 3 iteraciones.', answer: 'sen θ = 1/4, θ ≈ 14,48°. 7θ ≈ 101,4° y sen²(101,4°) ≈ 0,961.' },
    { level: 'implementar', question: 'Cambia <code>amplificacion.py</code> para marcar dos elementos (5 y 6). ¿Cuántas iteraciones dan el máximo y qué probabilidad total se alcanza?', answer: 'Con <code>x in (5, 6)</code> en el oráculo y sumando las dos probabilidades: una iteración da el 100 % (θ = 30°, 3θ = 90°).' },
  ],

  references: [
    { key: 'grover1996', use: 'Iteración de oráculo y difusión.' },
    { key: 'brassard2002', use: 'Amplificación de amplitudes general.' },
    { key: 'boyer1998', use: 'Probabilidad tras k iteraciones y caso de varias soluciones.' },
    { key: 'nielsen2010', use: 'Interpretación geométrica como rotación.' },
  ],

  related: ['que-es-algoritmo-cuantico', 'grover-oraculo-difusion', 'grover-problema', 'interferencia', 'vectores'],
  next: 'qft',
};
