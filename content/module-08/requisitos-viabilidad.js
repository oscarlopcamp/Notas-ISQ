// Lección 8.3 — Requisitos y viabilidad: ¿cuándo usar un componente cuántico?
// Salida de código obtenida con CPython 3.14 (2026-12-24). El modelo de viabilidad está en
// src/utils/qse.js. Se apoya en ventajas y limitaciones (2.4), Grover (7.5–7.7) y Shor (7.11).

export default {
  id: 'requisitos-viabilidad',
  title: 'Requisitos y viabilidad: ¿cuándo usar un componente cuántico?',
  lede: 'La pregunta más importante de un proyecto cuántico se hace al principio: ¿compensa? Para responderla hay que comparar con la mejor alternativa clásica, no con la fuerza bruta, y contar todo: la velocidad de cada operación lógica, el coste del oráculo, la carga de los datos y la lectura del resultado. Con esas cuentas, muchas ventajas teóricas desaparecen.',
  updated: '2026-12-24',
  essentials: [
    'Los requisitos de un componente cuántico incluyen los clásicos (qué problema, con qué precisión, en cuánto tiempo y con qué coste) y otros propios: tamaño del problema, precisión alcanzable con ruido y recursos cuánticos necesarios.',
    'Una ventaja cuadrática necesita problemas enormes para compensar la lentitud de las operaciones lógicas: con 10 µs por operación y 1000 operaciones por consulta, el punto de cruce frente a una búsqueda clásica de 1 ns por elemento está en N ≈ 2,5·10¹⁴.',
    'Si los datos viven en una memoria clásica y hay que cargarlos, cargar ya cuesta tanto como buscar clásicamente.',
    'Los mejores candidatos combinan pocos datos de entrada y salida con ventajas mayores que cuadráticas, como la simulación química y la factorización.',
  ],

  context: {
    learn: 'Qué requisitos hay que fijar para un componente cuántico, cómo estimar si compensa con un modelo sencillo, qué recursos hay que estimar y qué criterios usar para decidir.',
    why: 'Es la decisión que más dinero ahorra. Un componente cuántico que no compensa cuesta tiempo de desarrollo, ejecuciones caras y mantenimiento, sin aportar nada frente a una solución clásica.',
    previous: 'En [[>ventajas-y-limitaciones|la lección 2.4]] vimos los tipos de ventaja; en [[>grover-qiskit|la 7.7]], las limitaciones prácticas de Grover; y en [[>shor-recursos-rsa|la 7.11]], una estimación de recursos real.',
    next: 'La lección 8.4 pasa al diseño: cómo estructurar y modelar un sistema con componentes cuánticos.',
  },

  objectives: [
    'Formular requisitos funcionales y no funcionales para un componente cuántico.',
    'Estimar el punto de cruce de una ventaja cuadrática con un modelo sencillo.',
    'Identificar los costes que suelen olvidarse: carga de datos, lectura del resultado y corrección de errores.',
    'Aplicar una lista de criterios para decidir si usar un componente cuántico.',
  ],

  prerequisites: { lessons: ['ciclo-de-vida', 'grover-qiskit'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Un estudio de 2023 resume el problema: para que una computadora cuántica sea útil en la práctica hacen falta problemas con pocos datos y ventajas mayores que cuadráticas [@hoefler2023]. Otro, de 2021, concluye que las ventajas cuadráticas no darán ventaja práctica en las primeras generaciones de computadoras tolerantes a fallos [@babbush2021]. Esta lección convierte esas conclusiones en cuentas que puedes hacer tú.' },
  ],

  levels: {
    comprender: {
      intro: 'Requisitos, el modelo de viabilidad y los criterios de decisión.',
      sections: [
        {
          id: 'requisitos',
          title: 'Requisitos de un componente cuántico',
          blocks: [
            { type: 'table', head: ['Tipo', 'Ejemplos'], rows: [
              ['Funcionales', 'Qué problema resuelve, con qué entradas y salidas'],
              ['Calidad del resultado', 'Precisión o probabilidad de acierto mínima, y con qué confianza'],
              ['Rendimiento', 'Tiempo total, incluida la cola; tamaño del problema que debe admitir'],
              ['Coste', 'Presupuesto por ejecución y por mes'],
              ['Recursos cuánticos', 'Qubits, profundidad, número de compuertas de dos qubits, shots'],
              ['Alternativa', 'La mejor solución clásica conocida y su rendimiento: la línea base'],
            ] },
            { type: 'p', text: 'El último requisito es el que más se olvida. Sin una línea base clásica medida, no se puede saber si el componente cuántico aporta algo.' },
          ],
        },
        {
          id: 'modelo',
          title: '¿Compensa una ventaja cuadrática?',
          blocks: [
            { type: 'p', text: 'Tomemos una búsqueda no estructurada (lección 7.5). Clásicamente cuesta unas N/2 operaciones, cada una muy rápida: del orden de un nanosegundo. Con Grover, unas (π/4)·√N consultas, cada una de varias operaciones lógicas, y cada operación lógica, con corrección de errores, es miles de veces más lenta que una clásica [@babbush2021].' },
            { type: 'widget', id: 'feasibility-check', caption: 'Elige la velocidad de cada operación, el coste del oráculo y el tamaño del problema. El [[punto-de-cruce|punto de cruce]] es el N a partir del cual Grover gana.' },
            { type: 'callout', kind: 'warning', title: 'Los costes que se olvidan', text: '<b>Cargar los datos:</b> si están en una memoria clásica, leerlos ya cuesta del orden de N [@aaronson2015]. <b>Leer el resultado:</b> una medición da un resultado, no una tabla. <b>La alternativa real:</b> el mejor algoritmo clásico, no la fuerza bruta. <b>La corrección de errores:</b> multiplica el número de qubits físicos y alarga cada operación (lección 3.17).' },
          ],
        },
        {
          id: 'criterios',
          title: 'Criterios de decisión',
          blocks: [
            { type: 'list', ordered: true, items: [
              '¿Existe un algoritmo cuántico con ventaja demostrada o bien fundamentada para <em>este</em> problema?',
              '¿La ventaja es mayor que cuadrática? Si es cuadrática, ¿el punto de cruce es alcanzable?',
              '¿La entrada es pequeña o se puede generar dentro del circuito, sin cargar grandes volúmenes de datos?',
              '¿La salida es pequeña: un número, una decisión, unos pocos bits?',
              '¿Los recursos estimados (qubits, profundidad, compuertas de dos qubits) caben en el hardware disponible con un error aceptable?',
              '¿Cuál es la línea base clásica y cuánto cuesta superarla?',
              'Si no compensa hoy, ¿merece la pena un prototipo para estar preparados?',
            ] },
            { type: 'callout', kind: 'note', title: 'Un «no» también es un buen resultado', text: 'Concluir con datos que un componente cuántico no compensa todavía es un resultado de ingeniería valioso. Documentado, permite repetir la evaluación cuando cambien el hardware o los algoritmos.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'El punto de cruce de una ventaja cuadrática.',
      sections: [
        {
          id: 'cruce',
          title: 'Igualar los dos tiempos',
          key: 'Clásico: (N/2)·c. Cuántico: (π/4)·√N·k·q. Igualando, √N = (π/2)·k·q/c, y el punto de cruce es N* = ((π/2)·k·q/c)². Antes de N*, gana el clásico.',
          blocks: [
            { type: 'math', tex: 'N^{*} = \\left(\\frac{\\pi}{2}\\cdot\\frac{k\\,q}{c}\\right)^{2}' },
            { type: 'p', text: 'Ejemplo: c = 1 ns, q = 10 µs, k = 1000. Entonces $k q / c = 10^{7}$ y $N^{*} \\approx (1{,}57 \\cdot 10^{7})^2 \\approx 2{,}5 \\cdot 10^{14}$. En ese punto, cada método tarda $N^{*}/2 \\cdot c \\approx 1{,}2 \\cdot 10^{5}$ s, más de un día. Si el problema se resuelve clásicamente en minutos, el cuántico no compensa.' },
            { deep: true, type: 'p', text: 'Si hay que cargar los datos, el tiempo cuántico tiene un término $N c$ adicional, mayor que el clásico $N c / 2$: no hay punto de cruce. Para una ventaja exponencial el análisis cambia por completo, porque el coste clásico crece más deprisa que cualquier polinomio (lección 7.11). Los modelos de este tipo son deliberadamente sencillos; estudios más detallados que incluyen el coste de la corrección de errores llegan a conclusiones similares sobre las ventajas cuadráticas [@babbush2021; @hoefler2023].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'El punto de cruce para tres supuestos.',
      sections: [
        {
          id: 'python-viabilidad',
          title: 'Calcular el punto de cruce',
          blocks: [
            { type: 'code', lang: 'python', file: 'viabilidad.py', code: `import math

def punto_de_cruce(c, q, k):
    """N a partir del cual Grover gana: N/2·c = (π/4)·√N·k·q  →  N = ((π/2)·k·q/c)²."""
    return ((math.pi / 2) * k * q / c) ** 2

def legible(segundos):
    for unidad, s in [("días", 86400), ("h", 3600), ("min", 60)]:
        if segundos >= s:
            return f"{segundos / s:.1f} {unidad}"
    return f"{segundos:.1f} s"

c = 1e-9                                   # una operación clásica: 1 ns
for q, k in [(1e-6, 100), (1e-5, 1000), (1e-4, 1000)]:
    N = punto_de_cruce(c, q, k)
    print(f"op. lógica {q * 1e6:3.0f} µs, {k:4} ops por consulta → cruce en N ≈ {N:.1e}, tras {legible(N / 2 * c)} de cálculo")`,
            output: `op. lógica   1 µs,  100 ops por consulta → cruce en N ≈ 2.5e+10, tras 12.3 s de cálculo
op. lógica  10 µs, 1000 ops por consulta → cruce en N ≈ 2.5e+14, tras 1.4 días de cálculo
op. lógica 100 µs, 1000 ops por consulta → cruce en N ≈ 2.5e+16, tras 142.8 días de cálculo` },
            { type: 'list', items: [
              '<b>Con operaciones lógicas muy rápidas y un oráculo barato</b>, el cruce llega pronto (12 s de cálculo); pero esas cifras están lejos del hardware tolerante a fallos esperado.',
              '<b>Cada factor 10 en k·q multiplica N* por 100</b>: el cruce es muy sensible a los supuestos. Por eso hay que documentarlos (lección 8.8).',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Si hay un algoritmo cuántico más rápido en teoría, el componente compensa».', reality: 'Hay que contar la lentitud de cada operación lógica, el oráculo, la carga de datos y la mejor alternativa clásica [@babbush2021; @hoefler2023].' },
    { myth: '«Grover acelera cualquier búsqueda en una base de datos».', reality: 'Si los datos están en una memoria clásica, cargarlos ya cuesta del orden de N [@aaronson2015].' },
    { myth: '«La viabilidad se decide una vez».', reality: 'Depende del hardware y de los algoritmos, que cambian: hay que repetir la evaluación con los supuestos documentados.' },
  ],

  summary: [
    'Los requisitos incluyen calidad del resultado, recursos cuánticos y una línea base clásica medida.',
    'El punto de cruce de una ventaja cuadrática es N* = ((π/2)·k·q/c)²; con supuestos realistas, enorme [@babbush2021].',
    'Cargar datos clásicos y leer resultados grandes anula muchas ventajas [@aaronson2015].',
    'Los mejores candidatos tienen pocos datos y ventajas mayores que cuadráticas [@hoefler2023].',
  ],

  exercises: [
    { level: 'comprender', question: 'Un equipo propone usar Grover para buscar clientes en una base de datos de 10 millones de registros. ¿Qué preguntarías primero?', answer: 'Cómo llegan los datos al registro cuántico (cargarlos cuesta del orden de N), si la base tiene índices (entonces la búsqueda clásica es casi inmediata) y cuál es la línea base clásica medida.' },
    { level: 'comprender', question: '¿Por qué la simulación química es mejor candidata que la búsqueda?', answer: 'Tiene pocos datos de entrada (la molécula) y de salida (una energía), y se esperan ventajas mayores que cuadráticas.' },
    { level: 'matematico', question: 'Con c = 1 ns, q = 1 µs y k = 1000, ¿dónde está el punto de cruce?', answer: '$k q / c = 10^6$; $N^* = (1{,}57 \\cdot 10^6)^2 \\approx 2{,}5 \\cdot 10^{12}$.' },
    { level: 'implementar', question: 'Añade a <code>viabilidad.py</code> la carga de datos: el tiempo cuántico suma N·c. ¿Qué devuelve ahora la comparación?', answer: 'Que el clásico gana siempre: (π/4)·√N·k·q + N·c es mayor que N·c/2 para cualquier N, así que no hay punto de cruce.' },
  ],

  references: [
    { key: 'hoefler2023', use: 'Condiciones para una ventaja cuántica práctica: pocos datos y ventajas mayores que cuadráticas.' },
    { key: 'babbush2021', use: 'Las ventajas cuadráticas y el coste de la corrección de errores.' },
    { key: 'aaronson2015', use: 'Coste de cargar los datos y de leer el resultado.' },
  ],

  related: ['ciclo-de-vida', 'diseno-modelado', 'ventajas-y-limitaciones', 'grover-qiskit', 'shor-recursos-rsa'],
  next: 'diseno-modelado',
};
