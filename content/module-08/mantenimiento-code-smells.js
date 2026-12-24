// Lección 8.16 — Mantenimiento, refactorización, code smells y deuda técnica
// Salida de código obtenida con CPython 3.14 (2026-12-24). El detector del simulador está en
// src/utils/qse.js y usa los nombres de la herramienta QSmell. Se apoya en Parameter (4.3),
// la decoherencia (3.16) y el entorno de desarrollo (4.1).

export default {
  id: 'mantenimiento-code-smells',
  title: 'Mantenimiento, refactorización, code smells y deuda técnica',
  lede: 'El código cuántico también envejece. Los SDK eliminan funciones de una versión a otra, los circuitos crecen sin estructura y aparecen malos olores propios: mediciones en mitad del circuito, qubits que esperan sin hacer nada, bloques repetidos, circuitos que se reconstruyen en cada iteración. En un estudio de 15 programas de código abierto, 11 tenían al menos uno.',
  updated: '2026-12-24',
  essentials: [
    'Un code smell es un síntoma en el código que suele indicar un problema de diseño o de mantenimiento, aunque el programa funcione.',
    'Hay smells específicamente cuánticos: circuito largo, mediciones intermedias, qubits inactivos, bloques de operaciones repetidos, circuitos sin parámetros, compuertas personalizadas opacas y transpilar sin fijar la colocación de los qubits.',
    'En un estudio de 2023, el 73,3 % de 15 programas cuánticos de código abierto tenía al menos un smell, con una media de tres por programa; el más frecuente, el circuito largo (53,3 %).',
    'La deuda técnica cuántica viene sobre todo de los cambios del SDK, de los circuitos escritos para un equipo concreto y de las decisiones que dependían de un hardware que ya cambió.',
  ],

  context: {
    learn: 'Qué es el mantenimiento de software cuántico, qué code smells cuánticos existen y cómo detectarlos, cómo refactorizar circuitos sin cambiar su comportamiento y de dónde viene la deuda técnica.',
    why: 'La mayor parte del coste de un sistema está en su mantenimiento. En un campo donde el SDK y el hardware cambian cada pocos meses, el código cuántico se degrada más deprisa que el clásico si no se cuida.',
    previous: 'En [[>entorno-desarrollo|la lección 4.1]] vimos que las versiones de Qiskit eliminan funciones; en [[>compuertas-qiskit|la 4.3]], los parámetros; y en [[>operacion-observabilidad|la 8.15]], la operación.',
    next: 'La lección 8.17 trata la calidad y las métricas: cómo medir un circuito y un sistema cuántico.',
  },

  objectives: [
    'Definir code smell y reconocer los smells cuánticos más comunes.',
    'Detectar smells en código Qiskit y proponer refactorizaciones.',
    'Refactorizar un circuito comprobando que su comportamiento no cambia.',
    'Identificar las fuentes de deuda técnica en proyectos cuánticos.',
  ],

  prerequisites: { lessons: ['operacion-observabilidad', 'compuertas-qiskit'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'El mantenimiento es una de las fases más importantes del ciclo de vida, y hasta 2023 apenas se había estudiado desde un punto de vista cuántico. Chen y sus colegas definieron ocho <b>[[code-smell-cuantico|smells]]</b> específicamente cuánticos, los validaron con una encuesta a 35 desarrolladores y crearon la herramienta QSmell para detectarlos [@chen2023; @qsmell].' },
  ],

  levels: {
    comprender: {
      intro: 'Smells cuánticos, refactorización y deuda técnica.',
      sections: [
        {
          id: 'smells',
          title: 'Code smells cuánticos',
          blocks: [
            { type: 'table', head: ['Smell (sigla de QSmell)', 'Síntoma', 'Por qué es un problema'], rows: [
              ['Circuito largo (LC)', 'Muchas compuertas', 'Con ruido, cada compuerta resta probabilidad de acierto'],
              ['Medición intermedia (IM)', 'Se usa un qubit después de medirlo', 'Destruye la superposición; en muchos equipos es lenta'],
              ['Qubit inactivo (IdQ)', 'Un qubit espera muchas operaciones sin usarse', 'Acumula decoherencia mientras espera'],
              ['Operaciones repetidas (ROC)', 'El mismo bloque copiado varias veces', 'Cambiarlo obliga a cambiar todas las copias'],
              ['Circuito sin parámetros (NC)', 'Se reconstruye el circuito en cada vuelta de un bucle con otro ángulo', 'Repite la construcción y la transpilación; Parameter lo evita (lección 4.3)'],
              ['Compuertas personalizadas (CG)', 'Compuertas definidas por su matriz', 'Opacas: no se pueden leer ni optimizar bien'],
              ['Sin correspondencia lógico-físico (LPQ)', 'Transpilar sin fijar la colocación de los qubits', 'Los qubits físicos cambian entre ejecuciones: menos reproducible'],
            ], caption: 'Nombres de los smells de la herramienta QSmell [@qsmell]. La herramienta incluye además IQ (inicialización distinta de |0⟩) y AQ (falta de alineación de operaciones).' },
            { type: 'widget', id: 'smell-detector', caption: 'Detector para un subconjunto de Qiskit (QuantumCircuit, compuertas, measure, transpile y bucles for). Edita el código y mira qué smells aparecen.' },
          ],
        },
        {
          id: 'refactorizar',
          title: 'Refactorizar sin cambiar el comportamiento',
          blocks: [
            { type: 'p', text: 'Refactorizar es cambiar la estructura del código sin cambiar lo que hace. En software cuántico, «lo que hace» es la matriz del circuito (salvo fase global) o, si hay mediciones, la distribución de resultados. Por eso cada refactorización se acompaña de una comprobación de equivalencia (lección 8.12) o de las pruebas de la lección 8.10.' },
            { type: 'list', items: [
              '<b>Extraer un subcircuito</b> (contra ROC): convertir el bloque repetido en una función que devuelve un QuantumCircuit y componerlo.',
              '<b>Parametrizar</b> (contra NC): construir el circuito una vez con Parameter y asignar valores en cada ejecución.',
              '<b>Mover las mediciones al final</b> (contra IM), cuando no hacen falta a mitad del circuito; si hacen falta, usar circuitos dinámicos explícitos (lección 6.3).',
              '<b>Reordenar compuertas que conmutan</b> (contra IdQ): acercar las operaciones de un qubit para que no espere.',
              '<b>Sustituir matrices por compuertas conocidas</b> (contra CG), cuando existan.',
            ] },
          ],
        },
        {
          id: 'deuda',
          title: 'Deuda técnica cuántica',
          blocks: [
            { type: 'list', items: [
              '<b>Cambios del SDK:</b> funciones como <code>execute</code> desaparecieron en Qiskit 1.0 (lección 4.1). Fijar versiones evita sorpresas, pero acumula deuda si nunca se actualiza.',
              '<b>Código atado a un equipo:</b> circuitos escritos para la conectividad o las compuertas nativas de un equipo concreto, en lugar de dejarlo al transpilador.',
              '<b>Decisiones caducadas:</b> la división clásico-cuántica tomada con el hardware de hace un año (lección 8.8).',
              '<b>Pruebas que nadie entiende:</b> umbrales estadísticos sin documentar, que se relajan cada vez que fallan.',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'El coste de un qubit inactivo.',
      sections: [
        {
          id: 'inactivo',
          title: 'Esperar también cuesta',
          key: 'Un qubit que espera un tiempo t pierde coherencia: la probabilidad de que no haya sufrido relajación es aproximadamente e^(−t/T1). Por eso los qubits inactivos son un smell aunque no tengan ninguna compuerta.',
          blocks: [
            { type: 'math', tex: 'P(\\text{sin relajación}) \\approx e^{-t/T_1}' },
            { type: 'p', text: 'Ejemplo: con T1 = 100 µs, esperar 20 capas de compuertas de 300 ns (6 µs) da $e^{-0{,}06} \\approx 0{,}94$: un 6 % de probabilidad de haber perdido el estado sin hacer nada. Reordenar el circuito para que el qubit entre más tarde elimina esa pérdida.' },
            { deep: true, type: 'p', text: 'Además de la relajación (T1), el desfase (T2) degrada las superposiciones mientras el qubit espera (lección 3.16). Los transpiladores pueden insertar secuencias de pulsos durante las esperas para reducir el desfase (desacoplamiento dinámico), pero es mejor no crear esperas innecesarias desde el diseño del circuito.' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Un detector de dos smells en Python puro.',
      sections: [
        {
          id: 'python-smells',
          title: 'Mediciones intermedias y qubits inactivos',
          blocks: [
            { type: 'code', lang: 'python', file: 'smells.py', code: `programa = [("h", [0]), ("x", [2]), ("cx", [0, 1]), ("measure", [0]), ("h", [1]), ("cx", [1, 0]),
            ("h", [1]), ("x", [1]), ("h", [1]), ("z", [1]), ("h", [1]), ("cx", [1, 2])]

def medicion_intermedia(ops):                # IM: se usa un qubit después de medirlo
    medidos, hallazgos = set(), []
    for i, (g, qs) in enumerate(ops):
        if g == "measure":
            medidos.update(qs)
        elif medidos & set(qs):
            hallazgos.append(f"op {i}: {g}{qs} usa un qubit ya medido")
    return hallazgos

def qubits_inactivos(ops, umbral=6):         # IdQ: muchas operaciones sin usar un qubit
    hallazgos = []
    for q in {q for _, qs in ops for q in qs}:
        usos = [i for i, (_, qs) in enumerate(ops) if q in qs]
        for a, b in zip(usos, usos[1:]):
            if b - a - 1 >= umbral:
                hallazgos.append(f"q{q} inactivo durante {b - a - 1} operaciones (de la {a} a la {b})")
    return hallazgos

print("IM: ", medicion_intermedia(programa))
print("IdQ:", qubits_inactivos(programa))`,
            output: `IM:  ['op 5: cx[1, 0] usa un qubit ya medido']
IdQ: ['q2 inactivo durante 9 operaciones (de la 1 a la 11)']` },
            { type: 'list', items: [
              '<b>La X en q2 está al principio</b>, pero q2 no vuelve a usarse hasta el final: moverla justo antes de la última CNOT elimina el smell sin cambiar el resultado, porque conmuta con todo lo que hay en medio.',
              '<b>Las herramientas reales</b>, como QSmell, analizan el circuito ejecutado (para LC, IM o IdQ) o el código fuente (para NC o LPQ) [@qsmell].',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Si el programa funciona, no hay que tocarlo».', reality: 'Los smells no impiden que funcione hoy, pero encarecen cada cambio y, en hardware, pueden reducir la calidad de los resultados [@chen2023].' },
    { myth: '«Refactorizar un circuito no puede cambiar su resultado».', reality: 'Puede, si se reordenan compuertas que no conmutan; cada refactorización debe acompañarse de pruebas o de una comprobación de equivalencia.' },
    { myth: '«Fijar la versión del SDK evita la deuda técnica».', reality: 'Evita sorpresas, pero si nunca se actualiza, la deuda crece hasta que la actualización es una reescritura.' },
  ],

  summary: [
    'Smells cuánticos: circuito largo, mediciones intermedias, qubits inactivos, operaciones repetidas, circuitos sin parámetros, compuertas opacas y colocación sin fijar [@qsmell].',
    '11 de 15 programas estudiados tenían al menos un smell; el más frecuente, el circuito largo [@chen2023].',
    'Refactorizar exige comprobar equivalencia o pasar pruebas que vean fases.',
    'La deuda técnica viene de los cambios del SDK, del código atado a un equipo y de decisiones caducadas.',
  ],

  exercises: [
    { level: 'comprender', question: '¿Qué smell tiene un bucle que crea un QuantumCircuit nuevo con un ángulo distinto en cada vuelta y lo ejecuta?', answer: 'Circuito sin parámetros (NC). Se refactoriza con un Parameter: se construye y transpila una vez y se ejecuta con muchos valores.' },
    { level: 'comprender', question: '¿Por qué medir en mitad del circuito puede ser un smell aunque el programa lo necesite?', answer: 'Porque destruye la superposición y es lenta en muchos equipos; si es necesaria (por ejemplo, en la teleportación), conviene hacerla explícita con un circuito dinámico y documentarla.' },
    { level: 'matematico', question: 'Con T1 = 50 µs, ¿qué probabilidad de relajación tiene un qubit que espera 10 µs?', answer: '1 − e^(−10/50) = 1 − e^(−0,2) ≈ 0,18: un 18 %.' },
    { level: 'implementar', question: 'Mueve en <code>smells.py</code> la operación ("x", [2]) justo antes de la última CNOT. ¿Qué detecta ahora el detector?', answer: 'Solo la medición intermedia; el qubit inactivo desaparece porque q2 se usa en dos operaciones seguidas.' },
  ],

  references: [
    { key: 'chen2023', use: 'Ocho smells cuánticos y su prevalencia en 15 programas de código abierto.' },
    { key: 'qsmell', use: 'Herramienta QSmell: nombres y siglas de los smells.' },
  ],

  related: ['operacion-observabilidad', 'calidad-metricas', 'compuertas-qiskit', 'entorno-desarrollo', 'verificacion-validacion'],
  next: 'calidad-metricas',
};
