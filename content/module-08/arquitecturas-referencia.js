// Lección 8.8 — Arquitecturas de referencia y atributos de calidad
// Salida de código obtenida con CPython 3.14 (2026-12-24). Las decisiones del simulador están
// en src/utils/qse.js. Se apoya en las lecciones 8.4 a 8.7.

export default {
  id: 'arquitecturas-referencia',
  title: 'Arquitecturas de referencia y atributos de calidad',
  lede: 'Una arquitectura de referencia es un esqueleto probado que se adapta a cada proyecto: capas, componentes y responsabilidades. En los sistemas cuánticos aún están madurando, pero las capas se repiten y las decisiones difíciles también: dónde ejecutar, cómo mitigar errores, dónde poner el bucle y cómo probar. Documentarlas con registros de decisiones permite revisarlas cuando cambie el hardware.',
  updated: '2026-12-24',
  essentials: [
    'Capas habituales: aplicación, orquestación, servicios cuánticos (codificación, circuitos, decodificación), compilación y ejecución en el proveedor, y hardware.',
    'Los atributos de calidad se ven afectados de forma distinta: el rendimiento puede ganar, pero la facilidad de prueba, la fiabilidad y la mantenibilidad se resienten.',
    'Cada decisión importante se documenta en un registro de decisión de arquitectura (ADR): contexto, decisión, consecuencias y alternativas.',
    'En sistemas cuánticos, muchas decisiones tienen fecha de caducidad: dependen del hardware disponible y conviene revisarlas.',
  ],

  context: {
    learn: 'Qué capas tiene una arquitectura de referencia para sistemas con componentes cuánticos, cómo afectan estos sistemas a los atributos de calidad y cómo documentar las decisiones de arquitectura.',
    why: 'Las decisiones de arquitectura son las más caras de cambiar. En un campo que evoluciona tan deprisa, saber por qué se tomó cada una, y con qué supuestos, es lo que permite cambiarlas a tiempo.',
    previous: 'En las lecciones [[>diseno-modelado|8.4]] a [[>servicios-cuanticos|8.7]] vimos componentes, patrones, flujos de datos y servicios.',
    next: 'La lección 8.9 empieza la unidad de pruebas: cómo saber si un programa cuántico es correcto cuando su salida es aleatoria.',
  },

  objectives: [
    'Describir las capas de una arquitectura de referencia para sistemas híbridos.',
    'Analizar el efecto de las características cuánticas en los atributos de calidad.',
    'Documentar una decisión de arquitectura con un ADR.',
  ],

  prerequisites: { lessons: ['servicios-cuanticos'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Una revisión sistemática de 2023 sobre arquitectura de software cuántico concluye que el software cuántico es un nuevo tipo de sistema, pero que los procesos y notaciones de arquitectura existentes se pueden adaptar, y que sus resultados sirven para derivar arquitecturas de referencia [@khan2023].' },
  ],

  levels: {
    comprender: {
      intro: 'Capas, atributos de calidad y decisiones documentadas.',
      sections: [
        {
          id: 'capas',
          title: 'Las capas de una arquitectura de referencia',
          blocks: [
            { type: 'table', head: ['Capa', 'Contiene', 'Cambia cuando…'], rows: [
              ['Aplicación', 'Lógica de negocio, interfaz de usuario', 'Cambian los requisitos'],
              ['Orquestación', 'Flujos de trabajo, reintentos, colas propias, registro de ejecuciones', 'Cambia el proceso'],
              ['Servicios cuánticos', 'Codificación, circuitos, decodificación, mitigación (lección 8.4)', 'Cambia el algoritmo'],
              ['Acceso al proveedor', 'Selección de equipo, transpilación, envío y recogida de trabajos', 'Cambia el proveedor o el equipo'],
              ['Hardware', 'QPU y simuladores', 'Cambia la calibración (a diario) o el equipo'],
            ] },
            { type: 'p', text: 'La regla de oro: que las capas que cambian a menudo (hardware, proveedor) no obliguen a tocar las que cambian poco (aplicación). Es la misma idea de la arquitectura hexagonal o de puertos y adaptadores del software clásico.' },
          ],
        },
        {
          id: 'atributos',
          title: 'Atributos de calidad',
          blocks: [
            { type: 'p', text: 'Un análisis de las plataformas cuánticas desde la ingeniería de software encontró que, salvo el rendimiento y la escalabilidad, la mayoría de los atributos de calidad, como la mantenibilidad, la facilidad de prueba y la fiabilidad, se ven perjudicados por sus características: restricciones para copiar o borrar estados, dependencia de algoritmos concretos y hardware limitado [@sodhi2021].' },
            { type: 'table', head: ['Atributo', 'Qué lo perjudica', 'Qué ayuda'], rows: [
              ['Facilidad de prueba', 'Salidas aleatorias, no se puede observar el estado', 'Pruebas estadísticas, simuladores, aserciones (8.9–8.11)'],
              ['Fiabilidad', 'Ruido, deriva de calibración, colas', 'Mitigación, monitorización, alternativa clásica (8.15)'],
              ['Mantenibilidad', 'SDK que cambian deprisa, circuitos opacos', 'Capas, patrones, refactorización (8.16)'],
              ['Portabilidad', 'Compuertas nativas y API de cada proveedor', 'Capa de acceso propia, OpenQASM (8.7)'],
              ['Rendimiento', 'Colas, idas y vueltas', 'Sesiones, lotes, bucle junto a la QPU (8.6)'],
              ['Coste', 'Pago por shot o por tiempo', 'Presupuestos, simulación previa (8.7)'],
            ] },
          ],
        },
        {
          id: 'adr',
          title: 'Registros de decisiones de arquitectura',
          blocks: [
            { type: 'p', text: 'Un <b>[[adr|ADR]]</b> es un documento breve, guardado junto al código, con cuatro partes: el contexto, la decisión, sus consecuencias (buenas y malas) y las alternativas consideradas. En proyectos cuánticos conviene añadir los <b>supuestos con fecha</b>: tasas de error, precios y tiempos de cola con los que se decidió.' },
            { type: 'widget', id: 'adr-builder', caption: 'Cuatro decisiones típicas, con sus opciones y consecuencias. El ADR se genera en Markdown, listo para el repositorio.' },
            { type: 'callout', kind: 'note', title: 'Decisiones con fecha de caducidad', text: '«No usamos la QPU para este subproblema porque con un error del 1 % por CNOT el circuito no da resultados útiles» es una decisión que hay que revisar cuando ese error baje. Anota en el ADR qué cambio la invalidaría.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Comparar opciones con una tabla de utilidad.',
      sections: [
        {
          id: 'utilidad',
          title: 'Ponderar atributos',
          key: 'Una forma sencilla de comparar opciones: puntuar cada una en cada atributo, multiplicar por la importancia del atributo y sumar. No sustituye al juicio, pero obliga a hacer explícitas las prioridades.',
          blocks: [
            { type: 'math', tex: 'U(\\text{opción}) = \\sum_{a} w_a \\cdot s_a(\\text{opción}), \\qquad \\sum_a w_a = 1' },
            { type: 'p', text: 'Ejemplo: rendimiento (peso 0,5), coste (0,3) y portabilidad (0,2). Una sesión puntúa 9, 5 y 6: U = 4,5 + 1,5 + 1,2 = 7,2. Un trabajo por iteración puntúa 2, 7 y 8: U = 1 + 2,1 + 1,6 = 4,7. Con estos pesos gana la sesión; si el coste pesara 0,7, podría cambiar.' },
            { deep: true, type: 'p', text: 'Métodos de evaluación de arquitecturas como ATAM organizan este razonamiento con escenarios de calidad concretos («con 50 iteraciones, el resultado llega en menos de 30 minutos»). Para sistemas cuánticos, los escenarios deben incluir el ruido y la variabilidad: «con la calibración de cualquier día del último mes».' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Un ADR generado desde código.',
      sections: [
        {
          id: 'python-adr',
          title: 'De un diccionario a Markdown',
          blocks: [
            { type: 'code', lang: 'python', file: 'adr.py', code: `decision = {
    "titulo": "Dónde se ejecuta el bucle híbrido",
    "contexto": "El algoritmo variacional necesita unas 200 iteraciones con la QPU.",
    "decision": "Ejecutar el bucle en el cliente dentro de una sesión.",
    "positivas": ["Una sola espera en cola", "La misma calibración durante todo el bucle"],
    "negativas": ["Se paga el tiempo reservado aunque el optimizador esté calculando"],
    "alternativas": ["Un trabajo por iteración", "Bucle desplegado junto a la QPU"],
}

def a_markdown(d):
    lineas = [f"# ADR: {d['titulo']}", "", "## Contexto", d["contexto"], "", "## Decisión", d["decision"], "", "## Consecuencias"]
    lineas += [f"- (+) {p}" for p in d["positivas"]] + [f"- (−) {n}" for n in d["negativas"]]
    lineas += ["", "## Alternativas"] + [f"- {a}" for a in d["alternativas"]]
    return "\\n".join(lineas)

print(a_markdown(decision))`,
            output: `# ADR: Dónde se ejecuta el bucle híbrido

## Contexto
El algoritmo variacional necesita unas 200 iteraciones con la QPU.

## Decisión
Ejecutar el bucle en el cliente dentro de una sesión.

## Consecuencias
- (+) Una sola espera en cola
- (+) La misma calibración durante todo el bucle
- (−) Se paga el tiempo reservado aunque el optimizador esté calculando

## Alternativas
- Un trabajo por iteración
- Bucle desplegado junto a la QPU` },
            { type: 'list', items: [
              '<b>Guardar las decisiones como datos</b> permite generar documentación, listarlas y buscar las que dependen de un supuesto concreto.',
              '<b>Una mejora útil:</b> añadir un campo <code>supuestos</code> con fecha y un campo <code>revisar_si</code> con la condición que la invalidaría.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Los sistemas cuánticos necesitan una arquitectura completamente nueva».', reality: 'Los procesos y notaciones existentes se adaptan; lo nuevo son algunas capas y decisiones [@khan2023].' },
    { myth: '«Un componente cuántico mejora todos los atributos de calidad».', reality: 'Puede mejorar el rendimiento en algunos problemas, pero suele perjudicar la facilidad de prueba, la fiabilidad y la mantenibilidad [@sodhi2021].' },
    { myth: '«Las decisiones de arquitectura se toman una vez».', reality: 'En sistemas cuánticos dependen de supuestos que cambian; hay que documentarlos y revisarlos.' },
  ],

  summary: [
    'Capas: aplicación, orquestación, servicios cuánticos, acceso al proveedor y hardware.',
    'Los atributos de calidad se resienten salvo el rendimiento y la escalabilidad [@sodhi2021].',
    'Los ADR documentan contexto, decisión, consecuencias, alternativas y supuestos con fecha.',
    'Las arquitecturas de referencia cuánticas se derivan adaptando prácticas existentes [@khan2023].',
  ],

  exercises: [
    { level: 'comprender', question: 'Un cambio de proveedor obliga a modificar la lógica de negocio. ¿Qué principio de la arquitectura de referencia se ha roto?', answer: 'La separación de capas: una capa que cambia a menudo (el proveedor) no debería afectar a una que cambia poco (la aplicación). Falta una capa de acceso al proveedor.' },
    { level: 'comprender', question: '¿Qué supuestos con fecha anotarías en el ADR de la estrategia de pruebas?', answer: 'El número de shots, el nivel de significación, el coste de una ejecución en hardware y la tasa de error del equipo de las pruebas de humo.' },
    { level: 'matematico', question: 'Con pesos 0,2 (rendimiento), 0,7 (coste) y 0,1 (portabilidad), y las puntuaciones del ejemplo, ¿qué opción gana?', answer: 'Sesión: 1,8 + 3,5 + 0,6 = 5,9. Trabajo por iteración: 0,4 + 4,9 + 0,8 = 6,1. Gana por poco el trabajo por iteración.' },
    { level: 'implementar', question: 'Añade a <code>adr.py</code> los campos «supuestos» y «revisar_si». ¿Cómo quedarían en el Markdown?', answer: 'Dos secciones más, por ejemplo <code>## Supuestos (2026-12)</code> con «cola media de 10 minutos» y <code>## Revisar si</code> con «el proveedor elimina las sesiones o la cola baja de 1 minuto».' },
  ],

  references: [
    { key: 'khan2023', use: 'Revisión sistemática de arquitectura de software cuántico.' },
    { key: 'sodhi2021', use: 'Impacto de las plataformas cuánticas en los atributos de calidad.' },
  ],

  related: ['servicios-cuanticos', 'arquitecturas-hibridas', 'diseno-modelado', 'pruebas-cuanticas', 'calidad-metricas'],
  next: 'pruebas-cuanticas',
};
