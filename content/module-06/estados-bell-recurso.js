// Lección 6.2 — Estados de Bell como recurso
// Salida de código obtenida con CPython 3.14 y Qiskit 2.6.3 (2026-12-23). El simulador
// usa una semilla fija (src/utils/hardware.js); los cálculos, src/utils/protocols.js.
// Las desigualdades de Bell se presentan con el juego CHSH, que solo necesita la medición
// en bases giradas (5.3, 5.10) y el producto tensorial (5.9).

export default {
  id: 'estados-bell-recurso',
  title: 'Estados de Bell como recurso',
  lede: 'Los cuatro estados de Bell aparecieron en la lección 4.4 como circuitos de dos compuertas. En este módulo son otra cosa: un recurso que se reparte, se guarda y se gasta. Esta lección explica por qué es valioso con un juego en el que dos jugadores que no pueden hablar ganan más a menudo si comparten un par de Bell que con cualquier estrategia clásica.',
  updated: '2026-12-23',
  essentials: [
    'Un par de Bell compartido es un recurso que se gasta: al medirlo deja de estar entrelazado, y cada uso necesita un par nuevo.',
    'Sus correlaciones no se pueden imitar con respuestas preparadas de antemano. El juego CHSH lo demuestra con números.',
    'En ese juego, ninguna estrategia clásica gana más del 75 % de las rondas; con un par de Bell se llega al 85,4 %. Los experimentos confirman la predicción cuántica.',
  ],

  context: {
    learn: 'Qué significa que un par de Bell sea un recurso, qué es el juego CHSH, por qué las estrategias clásicas no pasan del 75 % y cómo un par de Bell llega al 85,4 %; qué es una desigualdad de Bell y qué comprobaron los experimentos.',
    why: 'Las desigualdades de Bell son la prueba de que el entrelazamiento es algo genuinamente nuevo y no una correlación clásica con otro nombre. Además, sirven en la práctica para comprobar que un equipo realmente produce pares entrelazados de calidad.',
    previous: 'En [[>entrelazamiento|la lección 3.7]] vimos que el par de Bell se distingue de un par de sobres preparado de antemano; en [[>multiqubit-qiskit|la 4.4]], los cuatro estados de Bell; y en [[>regla-de-born|la 5.10]], la medición en una base girada.',
    next: 'La lección 6.3 gasta un par de Bell y dos bits clásicos en enviar el estado de un qubit: la teleportación.',
  },

  objectives: [
    'Explicar por qué un par de Bell compartido es un recurso que se consume.',
    'Describir el juego CHSH y calcular la probabilidad de ganar de una estrategia clásica.',
    'Explicar qué demuestra que un par de Bell gane el 85,4 % y qué comprobaron los experimentos.',
  ],

  prerequisites: { lessons: ['que-es-protocolo', 'regla-de-born'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En 1964, John Bell demostró que ninguna teoría en la que los resultados estén decididos de antemano y nada viaje más rápido que la luz puede reproducir todas las predicciones de la mecánica cuántica [@bell1964]. La forma más clara de verlo es un juego basado en la desigualdad que propusieron Clauser, Horne, Shimony y Holt en 1969, y que se conoce por sus iniciales: <b>CHSH</b> [@chsh1969].' },
  ],

  levels: {
    comprender: {
      intro: 'El par de Bell como recurso, el juego CHSH y los experimentos.',
      sections: [
        {
          id: 'recurso',
          title: 'Un recurso que se reparte y se gasta',
          blocks: [
            { type: 'p', text: 'Para usar un par de Bell en un protocolo, alguien lo prepara (con H y CNOT, lección 4.4) y envía un qubit a Alice y otro a Bob, normalmente como fotones. Después, cada uno guarda el suyo hasta que lo necesita. Cuando Alice o Bob lo miden, el par deja de estar entrelazado (lección 3.14): el recurso se ha gastado. Por eso se habla de ebits como de una moneda: un protocolo que necesita mil usos necesita mil pares.' },
            { type: 'p', text: 'En la práctica, los pares no son perfectos. Se pierden fotones por el camino y el ruido los aleja del estado ideal (lección 3.16). La calidad de un par se mide con su fidelidad: un par con fidelidad del 95 % se parece al ideal en un 95 %. Y para comprobar que un par está de verdad entrelazado, y no es una imitación clásica, se usa el juego de esta lección.' },
          ],
        },
        {
          id: 'chsh',
          title: 'El juego CHSH',
          blocks: [
            { type: 'p', text: 'Alice y Bob juegan en equipo contra un árbitro y no pueden comunicarse durante el juego. En cada ronda, el árbitro envía un bit al azar a Alice ($x$) y otro a Bob ($y$). Cada uno responde un bit ($a$ y $b$). Ganan si sus respuestas coinciden, salvo cuando los dos han recibido un 1: entonces deben responder distinto.' },
            { type: 'p', text: 'Una estrategia clásica es una tabla preparada de antemano: qué responde Alice a cada pregunta y qué responde Bob. Hay 16 tablas posibles. Prueba primero con ellas y después con un par de Bell, en el que cada uno mide su qubit en una base girada que depende de la pregunta:' },
            { type: 'widget', id: 'chsh-game', caption: 'Las probabilidades de la tabla son exactas; «Jugar» las comprueba sorteando rondas con semilla fija. La base girada es la de la lección 5.10.' },
            { type: 'p', text: 'Ninguna tabla gana más del 75 %: siempre falla al menos una de las cuatro parejas de preguntas. Con el par de Bell, la mejor elección (Alice 0° y 45°, Bob 22,5° y −22,5°) gana el 85,4 % en cada pareja de preguntas. Las respuestas de cada uno siguen siendo al azar, así que no se envía ningún mensaje (lección 6.1); lo que cambia es lo bien que encajan.' },
            { type: 'callout', kind: 'note', title: 'Por qué importa', text: 'Una tabla preparada de antemano es exactamente lo que serían unas «instrucciones ocultas» que los dos qubits llevaran desde que se separaron: los sobres de la lección 3.7. Ganar más del 75 % demuestra que el par de Bell no funciona así. Y 85,4 % es el máximo: ninguna estrategia cuántica lo supera [@tsirelson1980].' },
          ],
        },
        {
          id: 'experimentos',
          title: 'Lo que dicen los experimentos',
          blocks: [
            { type: 'p', text: 'La versión del juego que se mide en un laboratorio se llama <b>[[desigualdad-de-bell|desigualdad de Bell]]</b>: una cantidad que, con cualquier estrategia clásica, no puede pasar de cierto valor. Alain Aspect y su equipo la midieron con fotones en 1982 y obtuvieron el resultado cuántico [@aspect1982]. En 2015, un experimento con dos laboratorios separados 1,3 km cerró las principales objeciones técnicas que quedaban [@hensen2015]. En 2022, Aspect, Clauser y Zeilinger recibieron el Nobel de Física por estos experimentos [@nobel2022].' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'La desigualdad CHSH y el cálculo de la estrategia cuántica.',
      sections: [
        {
          id: 'desigualdad-chsh',
          title: 'La desigualdad CHSH',
          key: 'Si se cuentan los resultados como +1 y −1, la cantidad S de CHSH no pasa de 2 con ninguna estrategia clásica. Con un par de Bell llega a 2√2 ≈ 2,83. La probabilidad de ganar el juego es 1/2 + S/8: 75 % frente a 85,4 %.',
          blocks: [
            { type: 'math', tex: 'S = E_{00} + E_{01} + E_{10} - E_{11} \\;\\le\\; 2' },
            { type: 'p', text: 'Aquí $E_{xy}$ es el promedio del producto de las respuestas (contadas como +1 y −1) cuando las preguntas son $x$ e $y$: vale +1 si siempre coinciden y −1 si nunca coinciden. Ejemplo: con el par de Bell y las bases óptimas, las respuestas coinciden con probabilidad 0,854 en las tres primeras parejas y difieren con esa probabilidad en la cuarta, así que cada término vale $0{,}854 - 0{,}146 = 0{,}707$ y $S = 4 \\cdot 0{,}707 \\approx 2{,}83$.' },
            { deep: true, type: 'p', text: 'Por qué una tabla no pasa de 2: con respuestas fijas $a_0, a_1, b_0, b_1 \\in \\{+1, -1\\}$, $S = a_0(b_0 + b_1) + a_1(b_0 - b_1)$. Uno de los dos paréntesis vale 0 y el otro ±2, así que $|S| \\le 2$; mezclar tablas al azar solo promedia valores que no pasan de 2. La estrategia cuántica: si Alice mide su mitad de $\\tfrac{1}{\\sqrt2}(|00\\rangle + |11\\rangle)$ en la base girada $\\alpha$ y Bob en la girada $\\beta$, la amplitud de que coincidan en 0 es $\\langle u_0(\\alpha) \\otimes u_0(\\beta)|\\Phi^+\\rangle = \\tfrac{1}{\\sqrt2}\\cos(\\alpha - \\beta)$ (lecciones 5.9 y 5.10). Sumando los dos casos de coincidencia, $P(\\text{iguales}) = \\cos^2(\\alpha - \\beta)$. Con diferencias de 22,5° se obtiene $\\cos^2 22{,}5° \\approx 0{,}854$, y Tsirelson demostró que $2\\sqrt2$ es el máximo cuántico de $S$ [@chsh1969; @tsirelson1980].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'El juego CHSH en Python puro, y en Qiskit.',
      sections: [
        {
          id: 'python-chsh',
          title: 'Las 16 tablas contra el par de Bell',
          blocks: [
            { type: 'code', lang: 'python', file: 'chsh.py', code: `import itertools
import math

def base(grados):                # base girada (lección 5.3)
    t = math.radians(grados)
    return [(math.cos(t), math.sin(t)), (-math.sin(t), math.cos(t))]

def gana(x, y, a, b):            # iguales, salvo si x = y = 1
    return (a != b) == (x == 1 and y == 1)

# Estrategias clásicas: respuestas fijas a(x) y b(y). Hay 16.
mejor = 0
for a0, a1, b0, b1 in itertools.product([0, 1], repeat=4):
    victorias = sum(gana(x, y, (a0, a1)[x], (b0, b1)[y]) for x in [0, 1] for y in [0, 1])
    mejor = max(mejor, victorias / 4)
print("mejor estrategia clásica:", mejor)

# Estrategia cuántica: cada uno mide su mitad de (|00⟩ + |11⟩)/√2 en una base girada.
alice = {0: 0, 1: 45}
bob = {0: 22.5, 1: -22.5}
total = 0
for x in [0, 1]:
    for y in [0, 1]:
        A, B = base(alice[x]), base(bob[y])
        for a in [0, 1]:
            for b in [0, 1]:
                amplitud = (A[a][0] * B[b][0] + A[a][1] * B[b][1]) / math.sqrt(2)
                if gana(x, y, a, b):
                    total += amplitud ** 2 / 4    # cada pareja de preguntas sale 1 de cada 4 veces
print("estrategia cuántica:", round(total, 3))`,
            output: `mejor estrategia clásica: 0.75
estrategia cuántica: 0.854` },
            { type: 'list', items: [
              '<b><code>itertools.product</code></b> genera las 16 tablas: todas las combinaciones de cuatro bits.',
              '<b>La amplitud</b> es el producto interno del par de Bell con los dos vectores de las bases (lecciones 5.9 y 5.10); su cuadrado es la probabilidad.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">import math
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

def ronda(alfa, beta):
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)                          # par de Bell: q0 para Alice, q1 para Bob
    qc.ry(-2 * math.radians(alfa), 0)    # medir en la base girada alfa es girar
    qc.ry(-2 * math.radians(beta), 1)    # al revés y medir en la base 0/1
    qc.measure_all()
    return qc

alice, bob = {0: 0, 1: 45}, {0: 22.5, 1: -22.5}
sampler = StatevectorSampler(seed=7)
victorias = 0
for x in [0, 1]:
    for y in [0, 1]:
        counts = sampler.run([ronda(alice[x], bob[y])], shots=1000).result()[0].data.meas.get_counts()
        victorias += sum(n for k, n in counts.items() if (k[0] != k[1]) == (x == 1 and y == 1))
print("victorias:", victorias, "de 4000")</code></pre>Salida con Qiskit 2.6.3:<pre><samp>victorias: 3418 de 4000</samp></pre>Un 85,45 %, muy cerca del 85,4 % exacto. El ángulo va multiplicado por −2 porque <code>ry(θ)</code> gira el plano de amplitudes θ/2 (lección 5.8), y hay que girar en sentido contrario para llevar la base girada a la base 0/1 [@qiskit-circuit-library].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Las correlaciones del par de Bell se explican con instrucciones que los qubits llevan desde el principio».', reality: 'Unas instrucciones así serían una estrategia clásica, y ninguna gana el juego CHSH más del 75 %. Los experimentos dan el valor cuántico [@aspect1982; @hensen2015].' },
    { myth: '«Ganar el 85 % significa que Alice y Bob se comunican».', reality: 'Las respuestas de cada uno son al azar y no dependen de la pregunta del otro; solo encajan mejor. No se envía ningún mensaje.' },
    { myth: '«Un par de Bell se puede usar tantas veces como se quiera».', reality: 'Al medirlo deja de estar entrelazado. Cada uso gasta un par, y hay que repartir otro.' },
  ],

  summary: [
    'Un par de Bell compartido (un ebit) se reparte de antemano y se gasta al usarlo.',
    'En el juego CHSH, ninguna estrategia clásica gana más del 75 %; un par de Bell llega al 85,4 %, el máximo cuántico [@chsh1969; @tsirelson1980].',
    'Es una desigualdad de Bell: los experimentos dan el valor cuántico, lo que descarta las instrucciones ocultas [@bell1964; @aspect1982; @hensen2015].',
  ],

  exercises: [
    { level: 'comprender', question: 'La estrategia «Alice y Bob responden siempre 0», ¿cuántas parejas de preguntas gana?', answer: 'Tres de cuatro: gana siempre que no sea $x = y = 1$, donde debería responder distinto. Un 75 %.' },
    { level: 'comprender', question: 'Un equipo anuncia pares entrelazados, pero alguien sospecha que son pares clásicos preparados de antemano. ¿Cómo lo comprobarías?', answer: 'Jugando muchas rondas del juego CHSH (es decir, midiendo la desigualdad de Bell) con las bases óptimas. Si ganan claramente más del 75 %, no pueden ser pares clásicos.' },
    { level: 'matematico', question: 'Si Alice y Bob usan la misma base para todas las preguntas, ¿cuánto vale $P(\\text{iguales})$ y con qué probabilidad ganan?', answer: 'Con $\\alpha = \\beta$, $P(\\text{iguales}) = \\cos^2 0 = 1$: siempre coinciden. Ganan en tres parejas de cuatro: un 75 %, como la mejor estrategia clásica.' },
    { level: 'implementar', question: 'Cambia en <code>chsh.py</code> los ángulos de Bob a 30° y −30°. ¿Cuánto gana la estrategia?', answer: 'Imprime <code>estrategia cuántica: 0.842</code>: sigue superando el 75 %, pero no llega al máximo.' },
  ],

  references: [
    { key: 'bell1964', use: 'Teorema de Bell.' },
    { key: 'chsh1969', use: 'Desigualdad CHSH, base del juego.' },
    { key: 'tsirelson1980', use: 'Máximo cuántico 2√2 de la cantidad S.' },
    { key: 'aspect1982', use: 'Violación experimental de las desigualdades de Bell.' },
    { key: 'hensen2015', use: 'Experimento sin las lagunas principales.' },
    { key: 'nobel2022', use: 'Nobel de Física de 2022.' },
    { key: 'qiskit-circuit-library', use: 'Compuerta ry.' },
  ],

  related: ['entrelazamiento', 'multiqubit-qiskit', 'regla-de-born', 'espacios-vectoriales', 'que-es-protocolo'],
  next: 'teleportacion',
};
