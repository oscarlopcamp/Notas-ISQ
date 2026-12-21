// Lección 3.14 — ¿Qué significa medir un qubit?
// Salida de código obtenida con CPython 3.14 (2026-12-20). La medición en dos bases
// se simula en src/utils/measurement.js y se prueba en tests/module3.test.js.
// Sin temas adelantados: la regla de Born (3.3), el estado posterior (3.1), la
// mezcla (3.5) y las compuertas H (3.11) ya se conocen. Los proyectores y la regla
// de Born general quedan para el Módulo 5.

export default {
  id: 'medicion-cuantica',
  title: '¿Qué significa medir un qubit?',
  lede: 'Medir es la única forma de sacar información de una computadora cuántica, y también la única operación que no se puede deshacer. Esta lección reúne todo lo que hemos visto sobre la medición, añade la medición de varios qubits y presenta una idea nueva: medir «en otra base».',
  updated: '2026-12-20',
  essentials: [
    'Medir da un estado base al azar, con probabilidad igual al cuadrado de su amplitud, y deja el qubit en ese estado.',
    'Se puede medir «en otra base» aplicando una H antes de medir; ningún estado da un resultado seguro en las dos bases.',
    'Medir es irreversible: en el hardware no se puede depurar «imprimiendo» el estado a mitad del programa.',
  ],

  context: {
    learn: 'Las tres reglas de una medición ideal (resultado, probabilidad y estado posterior), qué ocurre al medir solo algunos qubits de un registro, qué significa medir en la base +/− y por qué ningún estado da un resultado seguro en las dos bases.',
    why: 'Todo programa cuántico termina en mediciones, y su resultado es lo único que recibe tu código clásico. Entender qué destruye una medición explica por qué no se puede «imprimir» el estado de un qubit para depurar, y prepara el terreno para los protocolos de comunicación (Módulo 6).',
    previous: 'En [[>el-qubit|la lección 3.1]] vimos que medir deja el qubit en un estado base; en [[>estado-general-amplitudes|la 3.3]], la regla de Born; en [[>entrelazamiento|la 3.7]], qué pasa al medir un par entrelazado; y en [[>compuertas-x-h-z|la 3.11]], la compuerta H.',
    next: 'La lección 3.15 explica cómo se leen los resultados de muchas repeticiones: shots, histogramas y distribuciones.',
  },

  objectives: [
    'Enunciar las tres reglas de una medición ideal en la base 0/1.',
    'Calcular la probabilidad de un resultado y el estado posterior al medir uno o varios qubits.',
    'Explicar qué significa medir en la base +/− y por qué equivale a aplicar H y medir.',
    'Justificar por qué no se puede depurar un programa cuántico mirando el estado a mitad de la ejecución.',
  ],

  prerequisites: { lessons: ['compuertas-multiqubit'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Hasta ahora hemos manipulado amplitudes, pero un programa no puede leerlas. Lo único que sale de una QPU son bits: los resultados de las <b>[[medicion|mediciones]]</b>. En los circuitos, el medidor escribe cada resultado en un bit del registro clásico (lección 3.10), y en Qiskit se escribe <code>qc.measure(0, 0)</code>: medir el qubit 0 y guardar el resultado en el bit clásico 0 [@qiskit-docs].' },
  ],

  levels: {
    comprender: {
      intro: 'Las reglas de la medición, un laboratorio para comprobarlas, las bases de medición y los registros de varios qubits.',
      sections: [
        {
          id: 'reglas',
          title: 'Las tres reglas de una medición ideal',
          blocks: [
            { type: 'table', head: ['Regla', 'Qué dice', 'Lo vimos en'], rows: [
              ['1. Resultado', 'El resultado es siempre un estado base: 0 o 1 (con n qubits, una cadena de n bits). Es información clásica.', 'Lección 3.1'],
              ['2. Probabilidad', 'Cada resultado sale con probabilidad igual al cuadrado de su amplitud (regla de Born).', 'Lección 3.3'],
              ['3. Estado posterior', 'Después, el qubit queda en el estado base que salió. Medir otra vez da lo mismo.', 'Lección 3.1'],
            ] },
            { type: 'p', text: 'La tercera regla es la que más sorprende a un programador: medir no es leer. La combinación de amplitudes desaparece y no se puede recuperar. Por eso la medición es la única operación de un circuito que no tiene inversa (lección 3.12) [@nielsen2010].' },
            { type: 'callout', kind: 'model', status: 'simplificacion', title: 'Medición ideal', text: 'Estas reglas describen una medición perfecta. En el hardware real, a veces se lee 1 cuando era 0, o al revés (error de medición), y en algunas tecnologías el qubit no queda exactamente en el estado que salió. Lo veremos en la lección 3.16.' },
          ],
        },
        {
          id: 'bases',
          title: 'Medir en otra base',
          blocks: [
            { type: 'p', text: 'Medir en la base 0/1 (la <b>base computacional</b>) pregunta: «¿0 o 1?». Pero se puede hacer otra pregunta: «¿$|+\\rangle$ o $|-\\rangle$?». Eso se llama medir en la <b>[[base-de-medicion|base]] +/−</b>, y se hace con lo que ya sabes: aplicar H, medir en la base 0/1 y, si se quiere conservar el estado, volver a aplicar H. H lleva $|+\\rangle$ a $|0\\rangle$ y $|-\\rangle$ a $|1\\rangle$, así que un 0 significa «+» y un 1, «−».' },
            { type: 'p', text: 'Las dos preguntas son incompatibles. $|0\\rangle$ da 0 con certeza en la base 0/1, pero mitad y mitad en la base +/−. Con $|+\\rangle$ ocurre lo contrario. Ningún estado de un qubit da un resultado seguro en las dos bases, y medir en una borra lo que se sabía de la otra. Compruébalo:' },
            { type: 'widget', id: 'measurement-lab', caption: 'Medición ideal. Cada medición deja el qubit en el estado que salió: compara las barras antes y después. El tercer reto muestra que, para |+⟩, la base +/− sí da un resultado seguro.' },
            { type: 'callout', kind: 'preview', title: 'Para qué sirve', text: 'Que medir en una base destruya la información de la otra es la base del protocolo BB84 de distribución cuántica de claves: un espía que mide en la base equivocada deja rastro.' },
          ],
        },
        {
          id: 'varios',
          title: 'Medir algunos qubits de un registro',
          blocks: [
            { type: 'p', text: 'Al medir todos los qubits de un registro se obtiene una cadena, con probabilidad igual al cuadrado de su amplitud (lección 3.9). Al medir solo uno, la regla es la misma, agrupando: la probabilidad de que ese qubit dé 1 es la suma de las probabilidades de todas las cadenas en las que vale 1. Después se eliminan las cadenas incompatibles con el resultado y las que quedan se reescalan para que sus probabilidades vuelvan a sumar 1.' },
            { type: 'p', text: 'Por eso, en el par de Bell $\\tfrac{1}{\\sqrt2}(|00\\rangle + |11\\rangle)$, medir q0 y obtener 1 deja solo la cadena $|11\\rangle$: el resultado de q1 queda fijado (lección 3.7). En cambio, si los qubits son independientes, medir uno no cambia nada del otro.' },
          ],
        },
        {
          id: 'ingenieria',
          title: 'Consecuencias para un ingeniero',
          blocks: [
            { type: 'list', items: [
              '<b>No hay <code>print</code> a mitad del circuito.</b> Mirar el estado intermedio sería medirlo, y medirlo lo cambia. En un simulador sí se pueden consultar las amplitudes (lección 2.3), pero en el hardware solo se ven resultados.',
              '<b>El resultado de una ejecución es una muestra.</b> Una sola medición dice muy poco de las probabilidades: hay que repetir el circuito muchas veces (lección 3.15).',
              '<b>Medir a mitad es posible, pero cambia el programa.</b> Los circuitos dinámicos miden en mitad del circuito y deciden qué hacer según el resultado (lección 3.10). Esa medición sigue las mismas tres reglas: el estado del qubit medido cambia.',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Probabilidad y estado posterior al medir uno de dos qubits.',
      sections: [
        {
          id: 'medicion-parcial',
          title: 'Medir un qubit de dos',
          key: 'Para medir un qubit: suma las probabilidades de las cadenas en las que vale 1; tras medir, tacha las cadenas que no encajan y reescala las demás.',
          blocks: [
            { type: 'p', text: 'Ejemplo: el estado $\\tfrac{1}{\\sqrt3}\\big(|00\\rangle + |01\\rangle + |11\\rangle\\big)$. Medimos q0, el bit de la derecha.' },
            { type: 'steps', items: [
              { text: 'Cadenas con q0 = 1: $|01\\rangle$ y $|11\\rangle$. Su probabilidad:', tex: 'P(q_0 = 1) = \\tfrac13 + \\tfrac13 = \\tfrac23' },
              { text: 'Si sale 1, se tacha $|00\\rangle$. Quedan dos amplitudes iguales, que se reescalan para que sus cuadrados sumen 1:', tex: '\\tfrac{1}{\\sqrt2}\\big(|01\\rangle + |11\\rangle\\big)' },
              { text: 'Ahora q1 está en $|+\\rangle$: medirlo daría 0 o 1 mitad y mitad. Si hubiera salido q0 = 0, el estado sería $|00\\rangle$ y q1 daría 0 con certeza.' },
            ] },
            { deep: true, type: 'p', text: 'En general, una medición se describe con proyectores $P_m$, uno por resultado. La probabilidad del resultado $m$ es $\\langle\\psi|P_m|\\psi\\rangle$ y el estado posterior, $P_m|\\psi\\rangle / \\sqrt{\\langle\\psi|P_m|\\psi\\rangle}$. Medir en la base +/− usa los proyectores sobre $|+\\rangle$ y $|-\\rangle$. Es la regla de Born general, que se estudia en el Módulo 5 [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Una medición ideal en Python: resultado y estado posterior.',
      sections: [
        {
          id: 'python-medir',
          title: 'Medir, volver a medir y cambiar de base',
          blocks: [
            { type: 'code', lang: 'python', file: 'medir.py', code: `import math
import random

random.seed(7)
r = 1 / math.sqrt(2)

def medir(a, b):
    """Medición en la base 0/1: devuelve el resultado y el estado que queda."""
    if random.random() < b ** 2:
        return 1, (0, 1)
    return 0, (1, 0)

def mezclar(a, b):
    return (a + b) * r, (a - b) * r

def repetir(a, b, veces):
    return [medir(a, b)[0] for _ in range(veces)]

estado = (r, r)                                   # |+⟩
resultado, estado = medir(*estado)
print("primera medición:", resultado, "→ queda", estado)
print("medir otra vez:", repetir(*estado, 8))     # siempre lo mismo

# Medir en la base +/−: mezclar y después medir (0 significa «+»).
print("|+⟩ en la base +/−:", repetir(*mezclar(r, r), 8))
print("estado tras medir, en la base +/−:", repetir(*mezclar(*estado), 8))`,
            output: `primera medición: 1 → queda (0, 1)
medir otra vez: [1, 1, 1, 1, 1, 1, 1, 1]
|+⟩ en la base +/−: [0, 0, 0, 0, 0, 0, 0, 0]
estado tras medir, en la base +/−: [0, 0, 1, 0, 1, 0, 1, 1]` },
            { type: 'list', items: [
              '<b><code>medir</code></b> aplica las tres reglas: un resultado 0 o 1, con probabilidad igual al cuadrado de la amplitud, y el estado base correspondiente como nuevo estado.',
              '<b><code>random.seed(7)</code></b> fija la secuencia de números aleatorios para que la salida sea reproducible. Cámbiala y la primera medición podrá dar 0.',
              '<b>Las dos últimas líneas</b> muestran el conflicto entre bases: $|+\\rangle$ da siempre «+», pero tras medirlo en la base 0/1 la base +/− vuelve a ser mitad y mitad.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Medir un qubit no afecta a los demás».', reality: 'Si está entrelazado con otros, el resultado fija o cambia lo que darán los demás, como en el par de Bell. Solo los qubits independientes no se ven afectados.' },
    { myth: '«Puedo mirar el estado a mitad del programa para depurarlo, como con un print».', reality: 'En el hardware, mirar es medir, y medir cambia el estado. Solo los simuladores permiten consultar las amplitudes.' },
    { myth: '«Existe un estado que da un resultado seguro en cualquier base».', reality: 'Si un estado da un resultado seguro en la base 0/1, en la base +/− da mitad y mitad, y viceversa.' },
  ],

  summary: [
    'Una medición ideal da un estado base, con probabilidad igual al cuadrado de su amplitud, y deja el qubit en ese estado [@nielsen2010].',
    'Medir en la base +/− equivale a aplicar H y medir en la base 0/1. Ningún estado da un resultado seguro en las dos bases.',
    'Al medir un qubit de un registro se suman las probabilidades de las cadenas compatibles; después se tachan las demás y se reescala.',
    'Medir es irreversible: no se puede depurar mirando el estado a mitad de la ejecución en el hardware. En Qiskit, <code>qc.measure</code> [@qiskit-docs].',
  ],

  exercises: [
    { level: 'comprender', question: 'Mides $|-\\rangle$ en la base 0/1 y sale 1. Si después lo mides en la base +/−, ¿qué puede salir?', answer: 'Tras la primera medición, el qubit está en $|1\\rangle$. En la base +/− da «+» o «−», mitad y mitad: la información sobre el signo se ha perdido.' },
    { level: 'comprender', question: 'En un par de Bell $\\tfrac{1}{\\sqrt2}(|00\\rangle + |11\\rangle)$ mides q1 y sale 0. ¿Qué dará q0?', answer: 'Siempre 0: la única cadena con q1 = 0 es $|00\\rangle$.' },
    { level: 'matematico', question: 'En el estado $\\tfrac{1}{\\sqrt3}\\big(|00\\rangle + |01\\rangle + |11\\rangle\\big)$, ¿con qué probabilidad da 1 el qubit q1? ¿En qué estado queda el registro si sale 1?', answer: 'q1 es el bit de la izquierda. Solo $|11\\rangle$ tiene q1 = 1, así que la probabilidad es $\\tfrac13$. Si sale 1, el registro queda en $|11\\rangle$.' },
    { level: 'implementar', question: 'Usa <code>medir</code> para estimar la probabilidad de obtener 1 con el estado $(0{,}6,\\ 0{,}8)$, midiendo 1000 veces (preparándolo de nuevo cada vez).', answer: '<pre><code class="language-python">unos = sum(medir(0.6, 0.8)[0] for _ in range(1000))\nprint(unos / 1000)</code></pre>Da un valor cercano a 0,64. El valor exacto depende de la semilla; la lección 3.15 explica cuánto puede desviarse.' },
  ],

  references: [
    { key: 'nielsen2010', use: 'Postulado de la medición, medición parcial y bases de medición.' },
    { key: 'qiskit-docs', use: 'Instrucción de medición y circuitos dinámicos en Qiskit.' },
  ],

  related: ['el-qubit', 'estado-general-amplitudes', 'entrelazamiento', 'varios-qubits', 'shots-histogramas'],
  next: 'shots-histogramas',
};
