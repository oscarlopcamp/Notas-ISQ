// Lección 8.2 — El ciclo de vida del software cuántico
// Salida de código obtenida con CPython 3.14 (2026-12-24). Las fases siguen a Weder, Barzen,
// Leymann y Vietz (2022), capítulo «Quantum Software Development Lifecycle». Los modelos de proceso,
// a Royce (1970), Boehm (1988) y Boehm et al. (2014).

export default {
  id: 'ciclo-de-vida',
  title: 'El ciclo de vida del software cuántico',
  lede: 'Un sistema con componentes cuánticos pasa por las fases de siempre: requisitos, diseño, implementación, pruebas, despliegue y operación. Pero añade decisiones que no existen en el software clásico, como qué parte será cuántica, en qué equipo se ejecuta o cómo se mitiga el ruido, y dentro de él se abre otro ciclo: el de cada circuito.',
  updated: '2026-12-27',
  essentials: [
    'El ciclo de una aplicación cuántica tiene ocho fases: requisitos, división clásico-cuántica, arquitectura y diseño, implementación, pruebas, despliegue, observabilidad y análisis.',
    'La fase nueva más importante es la división clásico-cuántica: decidir qué se ejecuta en la QPU y qué en la computadora clásica.',
    'Cada circuito tiene su propio ciclo: implementación independiente del hardware, pruebas, enriquecimiento con los datos, selección del equipo, compilación, ejecución y mitigación de errores.',
    'Es un ciclo iterativo: el hardware y los algoritmos cambian, y lo que hoy no compensa puede compensar mañana. Los modelos guiados por el riesgo, como la espiral, y las metodologías ágiles encajan bien con esa incertidumbre.',
  ],

  context: {
    learn: 'Las fases del ciclo de vida de una aplicación cuántica híbrida y del ciclo de un circuito, cómo encajan con los modelos de proceso conocidos y por qué conviene trabajar de forma iterativa.',
    why: 'Sin un ciclo de vida, los proyectos cuánticos se quedan en prototipos en un cuaderno. El ciclo dice qué decisiones hay que tomar, en qué orden y qué hacer cuando algo falla.',
    previous: 'En [[>que-es-isq|la lección 8.1]] vimos qué cambia en la ingeniería de software cuántico, y en [[>transpilacion-hardware|la 4.7]], la transpilación para un equipo concreto.',
    next: 'La lección 8.3 trata la primera fase en detalle: los requisitos y la viabilidad. ¿Cuándo compensa un componente cuántico?',
  },

  objectives: [
    'Enumerar y describir las fases del ciclo de vida de una aplicación cuántica y de un circuito.',
    'Explicar qué decisiones son específicas del software cuántico.',
    'Comparar los modelos en cascada, en espiral, ICSM y ágil, y explicar cuáles encajan con un proyecto cuántico.',
  ],

  prerequisites: { lessons: ['que-es-isq', 'transpilacion-hardware'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Una aplicación cuántica no es un programa, sino varios: programas clásicos, circuitos y un flujo de trabajo que los orquesta. Weder, Barzen, Leymann y Vietz proponen un <b>[[ciclo-de-vida-cuantico|ciclo de vida]]</b> que integra los ciclos de cada uno de esos artefactos en uno general [@weder2022; @weder2020].' },
  ],

  levels: {
    comprender: {
      intro: 'Los dos ciclos, el escenario y los modelos de proceso.',
      sections: [
        {
          id: 'ciclo-general',
          title: 'El ciclo de la aplicación',
          blocks: [
            { type: 'list', ordered: true, items: [
              '<b>Análisis de requisitos:</b> funcionales y no funcionales, medibles y priorizados.',
              '<b>División clásico-cuántica:</b> qué partes van a la QPU, según los algoritmos disponibles y lo que el hardware puede hacer de verdad.',
              '<b>Arquitectura y diseño:</b> componentes, interfaces y diseño interno.',
              '<b>Implementación:</b> se reutiliza lo que exista y, si no, se entra en los ciclos de circuitos, programas clásicos y flujos.',
              '<b>Pruebas:</b> de cada artefacto y de integración.',
              '<b>Despliegue:</b> entornos, programas y servicios listos para ejecutar.',
              '<b>Observabilidad:</b> monitorización y datos guardados para analizar y reproducir.',
              '<b>Análisis:</b> errores y mejoras, que alimentan la siguiente iteración.',
            ] },
            { type: 'widget', id: 'lifecycle-explorer', caption: 'Consulta cada fase en los dos ciclos y sigue un proyecto de ejemplo, que vuelve atrás dos veces.' },
          ],
        },
        {
          id: 'ciclo-circuito',
          title: 'El ciclo de un circuito',
          blocks: [
            { type: 'p', text: 'Dentro de la implementación, cada circuito que no se pueda reutilizar sigue su propio ciclo [@weder2022]:' },
            { type: 'table', head: ['Fase', 'Qué se decide', 'Lecciones'], rows: [
              ['División', '¿Algoritmo puramente cuántico o híbrido?', '7.4, 7.12'],
              ['Implementación independiente del hardware', 'El circuito, sin atarlo a un equipo ni a unos datos', '8.4'],
              ['Pruebas y verificación', 'Que el circuito hace lo que debe', '8.9 a 8.12'],
              ['Enriquecimiento', 'Preparación del estado con los datos y expansión de oráculos', '8.5'],
              ['Selección del hardware', 'El equipo, según el circuito y la calibración actual', '8.6, 8.15'],
              ['Optimización y compilación', 'Colocación de qubits y compuertas nativas', '4.7, 8.13'],
              ['Ejecución', 'Cola o franja reservada, shots e iteraciones', '8.6, 8.7'],
              ['Mitigación de errores', 'Reducir el efecto del ruido', '4.8'],
            ] },
            { type: 'callout', kind: 'note', title: 'Separar el circuito de los datos y del equipo', text: 'Escribir el circuito sin atarlo a unos datos concretos ni a un equipo permite reutilizarlo con otros problemas y elegir el hardware en el último momento, cuando se conoce su calibración. Es la misma idea que separar la lógica de negocio de la configuración en el software clásico [@weder2022].' },
          ],
        },
        {
          id: 'procesos',
          title: 'Modelos de proceso: cascada, espiral, ICSM y ágil',
          blocks: [
            { type: 'p', text: 'El ciclo describe <em>qué</em> fases hay, no <em>cómo</em> se organizan en el tiempo. De eso se ocupan los <b>modelos de proceso</b>. Estos son cuatro de los más conocidos, y lo que pasa al usarlos en un proyecto con un componente cuántico:' },
            { type: 'table', head: ['Modelo', 'Idea', 'En un proyecto cuántico'], rows: [
              ['Cascada', 'Las fases se recorren en orden, una después de otra', 'Encaja mal: la viabilidad se comprueba tarde, cuando cambiar la división clásico-cuántica ya es caro'],
              ['Espiral [@boehm1988]', 'Se avanza en ciclos, y en cada uno se atiende primero el mayor riesgo', 'Encaja bien: el primer riesgo suele ser si el circuito cabe en el hardware y compensa'],
              ['ICSM, espiral de compromiso incremental [@boehm2014]', 'Los recursos se comprometen poco a poco, según la evidencia y el riesgo', 'Encaja bien: permite parar pronto si no hay evidencia de que el componente cuántico compense'],
              ['Ágil', 'Iteraciones cortas que entregan algo utilizable y recogen opiniones', 'Útil para la parte clásica y los prototipos; por sí solo no dice cuándo abandonar la vía cuántica'],
            ], caption: 'La última columna es una valoración didáctica de este libro, no un resultado de las obras citadas.' },
            { type: 'p', text: 'El ICSM no obliga a seguir un único proceso. Se apoya en cuatro principios: guiarse por el valor para las partes interesadas, comprometer recursos de forma incremental y con responsables claros, trabajar en varias disciplinas a la vez y decidir según la evidencia y el riesgo. Antes de desarrollar, define el sistema en tres fases: exploración, valoración y fundamentos [@boehm2014].' },
            { type: 'callout', kind: 'note', title: 'Ejemplo: las tres primeras fases en la planificación de rutas', blocks: [
              { type: 'list', ordered: true, items: [
                '<b>Exploración:</b> ¿hay un problema que valga la pena? Se mide cuánto tarda y qué calidad da el método clásico actual.',
                '<b>Valoración:</b> ¿hay alguna opción viable? Se prueba un caso pequeño en simulador y se estiman qubits, profundidad y coste.',
                '<b>Fundamentos:</b> ¿la arquitectura aguanta? Se ejecuta un prototipo en hardware y se fija la interfaz con la parte clásica.',
              ] },
              { type: 'p', text: 'Al final de cada fase se decide con lo medido: seguir, ajustar o continuar solo con la solución clásica. Dejar la vía cuántica en la primera fase es un buen resultado: se ha evitado un gasto mayor.' },
            ] },
            { type: 'p', text: 'Los modelos se pueden combinar. Sea cual sea el elegido, en un proyecto cuántico conviene mantener cuatro prácticas:' },
            { type: 'list', items: [
              '<b>Iteraciones cortas con prototipos</b> en simulador antes de comprometerse con hardware.',
              '<b>Criterios de salida medibles</b> en cada iteración: ¿mejora a la alternativa clásica? ¿con qué coste?',
              '<b>Decisiones documentadas</b> (lección 8.8), porque se revisarán cuando cambie el hardware.',
              '<b>La alternativa clásica siempre viva:</b> el componente cuántico debe poder sustituirse.',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Un criterio sencillo para decidir cuándo volver atrás.',
      sections: [
        {
          id: 'presupuesto',
          title: 'El presupuesto de error decide la división',
          key: 'Si cada CNOT falla con probabilidad ε, un circuito con G CNOT acierta aproximadamente con probabilidad (1 − ε)^G. Si esa probabilidad es demasiado baja, hay que volver a la división clásico-cuántica.',
          blocks: [
            { type: 'math', tex: 'P_{\\text{éxito}} \\approx (1 - \\varepsilon)^{G}' },
            { type: 'p', text: 'Ejemplo: con ε = 0,01 y G = 400, $0{,}99^{400} \\approx 0{,}018$: menos de un 2 % de ejecuciones sin ningún error. Con G = 50, $0{,}99^{50} \\approx 0{,}61$. Esa diferencia es la que, en el escenario del simulador, obliga a reducir el tamaño de los subproblemas.' },
            { deep: true, type: 'p', text: 'Es una estimación pesimista y simplificada: supone errores independientes y que cualquier error estropea el resultado. Aun así, se usa como primera criba en la selección de hardware, junto con la anchura y la profundidad del circuito transpilado [@weder2022]. La mitigación de errores puede recuperar algo de calidad a cambio de más ejecuciones [@temme2017].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Las fases del ciclo de un circuito como funciones separadas.',
      sections: [
        {
          id: 'python-ciclo',
          title: 'Implementar, enriquecer, seleccionar',
          blocks: [
            { type: 'code', lang: 'python', file: 'ciclo_circuito.py', code: `# Fases del ciclo de vida de un circuito como funciones separadas.
circuito = [("h", 0), ("cx", 0, 1), ("cx", 1, 2)]     # implementación independiente del hardware

def enriquecer(circ, datos):                        # preparación del estado con los datos
    return [("ry", q, x) for q, x in enumerate(datos) if x] + circ

equipos = {                                          # datos de calibración (inventados)
    "A": {"qubits": 5, "error_cx": 0.012},
    "B": {"qubits": 3, "error_cx": 0.007},
    "C": {"qubits": 2, "error_cx": 0.004},
}

def seleccionar(circ):                               # el equipo válido con menos error
    ancho = 1 + max(q for op in circ for q in op[1:] if isinstance(q, int))
    validos = {k: v for k, v in equipos.items() if v["qubits"] >= ancho}
    return min(validos, key=lambda k: validos[k]["error_cx"])

def exito_estimado(circ, equipo):                    # (1 − error)^(número de CNOT)
    n_cx = sum(1 for op in circ if op[0] == "cx")
    return (1 - equipos[equipo]["error_cx"]) ** n_cx

circ = enriquecer(circuito, [0.3, 0, 0])
eq = seleccionar(circ)
print("circuito enriquecido:", circ)
print("equipo elegido:", eq, "  éxito estimado:", round(exito_estimado(circ, eq), 4))`,
            output: `circuito enriquecido: [('ry', 0, 0.3), ('h', 0), ('cx', 0, 1), ('cx', 1, 2)]
equipo elegido: B   éxito estimado: 0.986` },
            { type: 'list', items: [
              '<b>El circuito no conoce los datos ni el equipo</b>: se le añaden después, como en el ciclo.',
              '<b>El equipo C tiene menos error, pero solo 2 qubits</b>: no sirve para un circuito de 3. La selección combina la anchura con la calibración.',
              '<b>En un sistema real</b>, la calibración se lee del proveedor (lección 8.15) y la compilación la hace el transpilador (lección 8.13).',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Royce propuso la cascada como un proceso de una sola pasada».', reality: 'Su artículo de 1970 describe esa secuencia, pero advierte que aplicarla tal cual es arriesgado y añade pasos para reducir el riesgo [@royce1970].' },
    { myth: '«El ciclo de vida cuántico es el clásico con una fase de “programar en Qiskit”».', reality: 'Añade la división clásico-cuántica, la selección de hardware, el enriquecimiento con datos y la mitigación de errores, y un ciclo propio para cada circuito [@weder2022].' },
    { myth: '«Una vez decidida la división clásico-cuántica, no se toca».', reality: 'Es de las decisiones que más a menudo se revisan: cuando un circuito es demasiado profundo o cuando el hardware mejora.' },
    { myth: '«Conviene escribir el circuito para el equipo que se usará».', reality: 'Mejor independiente del hardware y de los datos, y adaptarlo al final, cuando se conoce la calibración.' },
  ],

  summary: [
    'El ciclo de una aplicación cuántica: requisitos, división clásico-cuántica, diseño, implementación, pruebas, despliegue, observabilidad y análisis [@weder2022].',
    'Cada circuito tiene su ciclo: implementación independiente, pruebas, enriquecimiento, selección de hardware, compilación, ejecución y mitigación.',
    'El presupuesto de error (1 − ε)^G es una primera criba para decidir si hay que volver atrás.',
    'La incertidumbre del hardware favorece procesos iterativos y guiados por el riesgo, como la espiral y el ICSM, con la alternativa clásica siempre disponible [@boehm1988; @boehm2014].',
  ],

  exercises: [
    { level: 'comprender', question: '¿En qué fase se decide si un problema de autovalores se resuelve con estimación de fase o con un algoritmo variacional?', answer: 'En la división del ciclo del circuito: algoritmo puramente cuántico (estimación de fase) o híbrido (variacional).' },
    { level: 'comprender', question: '¿Por qué el enriquecimiento va después de las pruebas del circuito?', answer: 'Porque el circuito se prueba de forma independiente de los datos; el enriquecimiento añade la preparación del estado y los oráculos de cada problema concreto, que se generan cada vez.' },
    { level: 'comprender', question: 'Tras tres semanas, un prototipo en simulador muestra que el circuito necesitaría diez veces más CNOT de las que admite el hardware. ¿Qué harías en un modelo en cascada y qué en uno guiado por el riesgo?', answer: 'En cascada, el problema suele aparecer en las pruebas, con el diseño ya cerrado, y obliga a rehacer fases completas. En la espiral o el ICSM, la viabilidad se comprueba al principio: con esa evidencia se decide reducir el problema, cambiar de algoritmo o seguir solo con la solución clásica, antes de gastar más.' },
    { level: 'matematico', question: 'Con ε = 0,005, ¿cuántas CNOT puede tener un circuito para que la probabilidad sin errores sea al menos del 50 %?', answer: '$0{,}995^G \\ge 0{,}5$ ⇒ $G \\le \\ln 0{,}5 / \\ln 0{,}995 \\approx 138$.' },
    { level: 'implementar', question: 'Añade a <code>ciclo_circuito.py</code> un equipo D con 4 qubits y error 0,005. ¿Cuál se elige ahora?', answer: 'D: es válido (4 qubits ≥ 3) y tiene menos error que A y B. El éxito estimado sube a 0,995² ≈ 0,990.' },
  ],

  references: [
    { key: 'weder2022', use: 'Ciclo de vida de aplicaciones cuánticas híbridas y ciclo de los circuitos.' },
    { key: 'weder2020', use: 'Primera propuesta del ciclo de vida del software cuántico.' },
    { key: 'royce1970', use: 'Origen de la secuencia en cascada y sus advertencias.' },
    { key: 'boehm1988', use: 'Modelo en espiral.' },
    { key: 'boehm2014', use: 'ICSM: principios y fases de definición.' },
    { key: 'temme2017', use: 'Mitigación de errores.' },
  ],

  related: ['que-es-isq', 'requisitos-viabilidad', 'transpilacion-hardware', 'arquitecturas-hibridas', 'arquitecturas-referencia'],
  next: 'requisitos-viabilidad',
};
