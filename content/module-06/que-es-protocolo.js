// Lección 6.1 — ¿Qué es un protocolo cuántico?
// Salida de código obtenida con CPython 3.14 (2026-12-23). El simulador usa una
// semilla fija (src/utils/hardware.js); los cálculos, src/utils/protocols.js.
// Se apoya en el entrelazamiento (3.7), la medición parcial (3.14), la no clonación
// (3.17), los estados de Bell (4.4) y la mezcla de un qubit de un par (5.12).
// La cota de Holevo solo se menciona a gran escala.

export default {
  id: 'que-es-protocolo',
  title: '¿Qué es un protocolo cuántico?',
  lede: 'Hasta ahora, todo ocurría dentro de una sola computadora. Este módulo trata de otra cosa: dos personas en lugares distintos que quieren cooperar usando qubits. Esta lección presenta los recursos con los que cuentan, en qué se diferencia un protocolo de un algoritmo y un límite que conviene tener claro desde el principio: el entrelazamiento, por sí solo, no sirve para enviar mensajes.',
  updated: '2026-12-23',
  essentials: [
    'Un protocolo es una receta para que varias partes separadas, por convenio Alice y Bob, consigan algo intercambiando mensajes. Un algoritmo resuelve un problema dentro de una computadora.',
    'Los protocolos cuánticos combinan tres recursos: un canal clásico (bits), un canal cuántico (qubits) y pares de Bell repartidos de antemano.',
    'El entrelazamiento por sí solo no permite enviar mensajes: haga lo que haga Alice con su qubit, Bob ve siempre resultados al azar. La información aparece al comparar, y para comparar hace falta un canal.',
  ],

  context: {
    learn: 'Qué es un protocolo cuántico y en qué se diferencia de un algoritmo, cuáles son los tres recursos de la comunicación cuántica, cómo se cuentan y por qué el entrelazamiento no permite comunicarse por sí solo.',
    why: 'Conectar procesadores cuánticos entre sí y construir redes cuánticas son líneas de trabajo activas. Para diseñar o evaluar uno de esos sistemas hay que saber qué recursos consume cada protocolo y qué no se puede hacer, igual que con TCP o HTTP en el mundo clásico.',
    previous: 'En [[>entrelazamiento|la lección 3.7]] vimos el par de Bell; en [[>medicion-cuantica|la 3.14]], que medir un qubit de un par fija el del otro; en [[>qubits-logicos|la 3.17]], que los qubits no se pueden copiar; y en [[>matrices-de-densidad|la 5.12]], que un qubit de un par, mirado por separado, es una mezcla total.',
    next: 'La lección 6.2 estudia el recurso principal, el par de Bell, y demuestra con un juego que sus correlaciones no se pueden imitar con ninguna estrategia clásica.',
  },

  objectives: [
    'Distinguir un protocolo de un algoritmo.',
    'Identificar los recursos de un protocolo cuántico: bits, qubits y pares de Bell.',
    'Explicar por qué el entrelazamiento no permite enviar información sin un canal.',
  ],

  prerequisites: { lessons: ['entrelazamiento', 'multiqubit-qiskit', 'matrices-de-densidad'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En los textos de comunicación es costumbre llamar <b>Alice</b> a quien envía y <b>Bob</b> a quien recibe. Están separados: en dos laboratorios, en dos ciudades o en dos chips de un mismo equipo. Un <b>[[protocolo-cuantico|protocolo cuántico]]</b> es la lista de pasos que siguen, qué operaciones hace cada uno, qué se envían y en qué orden, para conseguir algo que sin qubits sería imposible o más caro [@nielsen2010].' },
  ],

  levels: {
    comprender: {
      intro: 'Protocolos y algoritmos, los tres recursos y el límite de la no señalización.',
      sections: [
        {
          id: 'protocolo-algoritmo',
          title: 'Protocolo y algoritmo',
          blocks: [
            { type: 'p', text: 'Un ingeniero de software ya conoce la diferencia. Un algoritmo de ordenación se ejecuta en una máquina y se mide por las operaciones que hace. Un protocolo como TCP coordina a dos máquinas que solo se comunican por mensajes, y se mide por los mensajes y recursos que consume. Con qubits ocurre lo mismo:' },
            { type: 'table', head: ['', 'Algoritmo cuántico', 'Protocolo cuántico'], rows: [
              ['Quién participa', 'Una computadora', 'Varias partes separadas'],
              ['Objetivo', 'Resolver un problema: buscar, factorizar, simular', 'Una tarea de comunicación: transmitir un estado, enviar bits, coordinarse'],
              ['Qué se cuenta', 'Compuertas, profundidad y shots', 'Mensajes clásicos, qubits enviados y pares de Bell gastados'],
              ['Ejemplos', 'Grover y Shor (Módulo 7)', 'Teleportación y codificación superdensa (lecciones 6.3 y 6.4)'],
            ], caption: 'La frontera no es rígida: un protocolo puede usar algoritmos dentro, y un algoritmo puede repartirse entre varias QPU conectadas por un protocolo.' },
            { type: 'callout', kind: 'analogy', title: 'Como un protocolo de red', text: 'Un protocolo de red define quién envía qué y cuándo, y no depende de cómo esté programado cada extremo. Un protocolo cuántico también: dice «Alice aplica una CNOT y una H, mide y envía dos bits», pero no qué hardware usa. Por eso se puede simular entero en una sola computadora, como haremos en este módulo.' },
          ],
        },
        {
          id: 'recursos',
          title: 'Los tres recursos',
          blocks: [
            { type: 'table', head: ['Recurso', 'Qué transporta', 'Cómo es en la práctica'], rows: [
              ['Canal clásico', 'Bits', 'Internet, una red o un cable. Barato y fiable; los bits se pueden copiar y reenviar.'],
              ['Canal cuántico', 'Qubits', 'Normalmente fotones por fibra óptica o por el aire. Frágil: se pierden fotones y el ruido degrada el estado (lección 3.16). No se puede amplificar copiando la señal, porque los qubits no se pueden copiar (lección 3.17).'],
              ['Pares de Bell compartidos', 'Correlaciones, no mensajes', 'Se preparan y reparten antes de usarlos (un qubit para Alice y otro para Bob) y se guardan hasta que hacen falta. Cada par que se usa se gasta.'],
            ] },
            { type: 'p', text: 'Un par de Bell compartido se llama <b>[[ebit|ebit]]</b> y se usa como unidad, igual que el bit. Con estas tres monedas se hace la contabilidad de cada protocolo. Las dos de este módulo son simétricas:' },
            { type: 'table', head: ['Protocolo', 'Gasta', 'Consigue'], rows: [
              ['Teleportación (lección 6.3)', '1 ebit y 2 bits clásicos', 'Enviar 1 qubit'],
              ['Codificación superdensa (lección 6.4)', '1 ebit y 1 qubit enviado', 'Enviar 2 bits clásicos'],
            ] },
            { type: 'callout', kind: 'preview', title: 'Un qubit, un bit', text: 'Sin pares de Bell, un qubit enviado no puede llevar más de un bit clásico de información, aunque sus amplitudes sean números con infinitos decimales: al medirlo solo sale 0 o 1. Es un resultado general, la cota de Holevo [@nielsen2010]. La codificación superdensa no la contradice: usa además un ebit.' },
          ],
        },
        {
          id: 'no-senalizacion',
          title: 'El entrelazamiento no envía mensajes',
          blocks: [
            { type: 'p', text: 'Si medir un qubit de un par fija al instante el resultado del otro (lección 3.14), ¿no podría Alice enviar mensajes a Bob más rápido que la luz? Por ejemplo, aplicando X a su qubit para decir «sí» y nada para decir «no». Compruébalo:' },
            { type: 'widget', id: 'no-signaling', caption: 'Cada par se reparte, Alice aplica la compuerta elegida a su qubit y los dos miden. Semilla fija. La tabla acumula todas tus pruebas.' },
            { type: 'p', text: 'Haga lo que haga Alice, Bob ve 0 y 1 mitad y mitad: es la mezcla total de la lección 5.12, y ninguna compuerta de Alice la cambia. Lo que sí cambia es la <em>correlación</em>: con X los resultados son siempre distintos y con H coinciden la mitad de las veces. Pero para ver la correlación Bob necesita los resultados de Alice, que le llegan por un canal clásico, como mucho a la velocidad de la luz. Este principio se llama <b>[[no-senalizacion|no señalización]]</b> [@nielsen2010].' },
            { type: 'callout', kind: 'misconception', title: 'Lo que no hace el entrelazamiento', text: 'El entrelazamiento no es un canal de comunicación instantánea. Es un recurso que, combinado con un canal clásico o cuántico, permite hacer cosas imposibles con ese canal solo. Los dos protocolos de este módulo lo muestran.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Por qué las compuertas de Alice no cambian lo que mide Bob.',
      sections: [
        {
          id: 'no-senal-mate',
          title: 'Lo que ve Bob no depende de Alice',
          key: 'La probabilidad de que Bob obtenga 1 es la suma de las probabilidades de las cadenas con su qubit en 1. Una compuerta en el qubit de Alice solo mezcla amplitudes dentro de cada valor del qubit de Bob, así que esa suma no cambia.',
          blocks: [
            { type: 'math', tex: 'P_{\\text{Bob}}(1) = |a_{10}|^2 + |a_{11}|^2' },
            { type: 'p', text: 'Ejemplo: Alice aplica H a su qubit (q0) del par $\\tfrac{1}{\\sqrt2}(|00\\rangle + |11\\rangle)$. Las amplitudes pasan a ser $\\tfrac12(1, 1, 1, -1)$ en el orden $|00\\rangle, |01\\rangle, |10\\rangle, |11\\rangle$. Bob obtiene 1 con probabilidad $\\tfrac14 + \\tfrac14 = \\tfrac12$, igual que antes.' },
            { deep: true, type: 'p', text: 'En general, H en q0 transforma la pareja $(a_{10}, a_{11})$ con una matriz unitaria de 2×2, y una matriz unitaria conserva la longitud de cada pareja (lección 5.6): $|a_{10}|^2 + |a_{11}|^2$ no cambia. Lo mismo vale para cualquier compuerta y también si Alice mide: promediando sobre sus resultados, las probabilidades de Bob son las mismas. En el lenguaje de la lección 5.12, la matriz de densidad del qubit de Bob es $\\tfrac12 I$ haga lo que haga Alice [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'La no señalización, calculada en Python.',
      sections: [
        {
          id: 'python-no-senal',
          title: 'Lo que ve Bob y lo que ven los dos',
          blocks: [
            { type: 'code', lang: 'python', file: 'no_senalizacion.py', code: `r = 2 ** -0.5

def x0(e):                       # X en q0 (Alice): intercambia las cadenas que difieren en q0
    a00, a01, a10, a11 = e
    return [a01, a00, a11, a10]

def z0(e):                       # Z en q0: cambia el signo cuando q0 vale 1
    a00, a01, a10, a11 = e
    return [a00, -a01, a10, -a11]

def h0(e):                       # H en q0
    a00, a01, a10, a11 = e
    return [r * (a00 + a01), r * (a00 - a01), r * (a10 + a11), r * (a10 - a11)]

bell = [r, 0, 0, r]              # (|00⟩ + |11⟩)/√2: Alice tiene q0 y Bob q1

for nombre, accion in [("nada", lambda e: e), ("X", x0), ("Z", z0), ("H", h0)]:
    p = [abs(a) ** 2 for a in accion(bell)]     # probabilidades de 00, 01, 10 y 11
    bob_1 = p[2] + p[3]                          # cadenas con q1 = 1
    coinciden = p[0] + p[3]                      # cadenas con q1 = q0
    print(f"Alice aplica {nombre:4}  Bob ve 1: {bob_1:.2f}  coinciden: {coinciden:.2f}")`,
            output: `Alice aplica nada  Bob ve 1: 0.50  coinciden: 1.00
Alice aplica X     Bob ve 1: 0.50  coinciden: 0.00
Alice aplica Z     Bob ve 1: 0.50  coinciden: 1.00
Alice aplica H     Bob ve 1: 0.50  coinciden: 0.50` },
            { type: 'list', items: [
              '<b>Las funciones son las de la lección 4.4</b>, ahora sobre q0, el qubit de Alice.',
              '<b>La columna de Bob no cambia nunca</b>; la de coincidencias sí, pero para calcularla hacen falta los resultados de los dos.',
              '<b>Z no cambia nada visible</b> en la base 0/1: solo cambia una fase, que se notaría midiendo en otra base (lección 3.14).',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Con un par entrelazado, Alice puede enviar mensajes instantáneos a Bob».', reality: 'Bob ve resultados al azar haga lo que haga Alice. La correlación solo se ve al comparar, y comparar necesita un canal [@nielsen2010].' },
    { myth: '«Un protocolo cuántico es un algoritmo cuántico con otro nombre».', reality: 'Un protocolo coordina a varias partes y se mide por los recursos de comunicación que gasta; un algoritmo resuelve un problema en una computadora.' },
    { myth: '«Un qubit puede transportar infinita información, porque sus amplitudes son números reales».', reality: 'Al medirlo solo sale un bit. Sin entrelazamiento previo, un qubit lleva como mucho un bit clásico [@nielsen2010].' },
  ],

  summary: [
    'Un protocolo cuántico es una receta para que varias partes cooperen usando bits, qubits y pares de Bell; se mide por los recursos que consume [@nielsen2010].',
    'Un par de Bell compartido es un ebit. Teleportación: 1 ebit + 2 bits → 1 qubit. Codificación superdensa: 1 ebit + 1 qubit → 2 bits.',
    'No señalización: las operaciones de Alice no cambian lo que ve Bob; el entrelazamiento solo no permite comunicarse.',
  ],

  exercises: [
    { level: 'comprender', question: 'Clasifica como protocolo o algoritmo: (a) buscar un elemento en una lista con una QPU; (b) enviar el estado de un qubit de un laboratorio a otro.', answer: '(a) Algoritmo: una computadora resuelve un problema. (b) Protocolo: dos partes separadas se coordinan para una tarea de comunicación.' },
    { level: 'comprender', question: 'Alice y Bob comparten 100 pares de Bell. Alice aplica X a los suyos si quiere decir «sí». ¿Puede Bob saber la respuesta midiendo sus 100 qubits?', answer: 'No. Con X o sin ella, Bob obtiene unos 50 ceros y 50 unos. Solo comparando con los resultados de Alice, que necesitan un canal clásico, vería si coinciden o no.' },
    { level: 'matematico', question: 'Alice aplica X a su qubit del par. Escribe las nuevas amplitudes y calcula $P_{\\text{Bob}}(1)$.', answer: 'X en q0 da $\\tfrac{1}{\\sqrt2}(|01\\rangle + |10\\rangle)$. $P_{\\text{Bob}}(1) = |a_{10}|^2 + |a_{11}|^2 = \\tfrac12 + 0 = \\tfrac12$.' },
    { level: 'implementar', question: 'Añade a <code>no_senalizacion.py</code> el caso «X y después H». ¿Cambia lo que ve Bob?', answer: 'Añade <code>("X y H", lambda e: h0(x0(e)))</code> a la lista. Imprime <code>Bob ve 1: 0.50  coinciden: 0.50</code>: Bob sigue viendo un 50 %.' },
  ],

  references: [
    { key: 'nielsen2010', use: 'Protocolos, recursos de comunicación, no señalización y cota de Holevo.' },
  ],

  related: ['entrelazamiento', 'medicion-cuantica', 'qubits-logicos', 'multiqubit-qiskit', 'matrices-de-densidad'],
  next: 'estados-bell-recurso',
};
