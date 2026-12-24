// Lección 8.18 — Problemas abiertos en ingeniería de software cuántico
// Salida de código obtenida con CPython 3.14 (2026-12-24). Las áreas siguen la hoja de ruta de
// Murillo et al. (2025). Cierra el libro: retoma ideas de todos los módulos.

export default {
  id: 'problemas-abiertos-isq',
  title: 'Problemas abiertos en ingeniería de software cuántico',
  lede: 'La ingeniería de software cuántico es un campo joven. Muchas de las técnicas de este módulo son respuestas parciales a problemas que siguen abiertos: cómo probar circuitos que no se pueden simular, cómo depurar sin observar, cómo escribir programas a más alto nivel o cómo decidir pronto si un componente cuántico compensará. Conocerlos es saber dónde están los límites de lo que hoy se puede prometer.',
  updated: '2026-12-24',
  essentials: [
    'La hoja de ruta de la ingeniería de software cuántico identifica áreas activas: pruebas y depuración, computación orientada a servicios, ingeniería dirigida por modelos, paradigmas de programación, arquitecturas, procesos de desarrollo e inteligencia artificial.',
    'El problema más básico: probar y verificar circuitos que ya no se pueden simular, porque la memoria crece como 2ⁿ.',
    'Otros grandes retos: lenguajes de más alto nivel, servicios portables entre proveedores, arquitecturas de referencia validadas y métodos para estimar pronto la viabilidad.',
    'Para un ingeniero, la conclusión práctica es la del libro: las prácticas de siempre, adaptadas, y una evaluación honesta frente a la alternativa clásica.',
  ],

  context: {
    learn: 'Cuáles son los principales problemas abiertos de la ingeniería de software cuántico, por qué son difíciles y qué hay ya como respuesta parcial.',
    why: 'Saber qué no está resuelto evita prometer lo que no se puede cumplir y señala dónde merece la pena invertir, investigar o esperar.',
    previous: 'Todo el Módulo 8, desde [[>que-es-isq|la lección 8.1]] hasta [[>calidad-metricas|la 8.17]], ha presentado técnicas que responden en parte a estos problemas.',
    next: 'Es la última lección del libro. Desde aquí, la referencia es el índice: cada lección se puede volver a consultar cuando haga falta.',
  },

  objectives: [
    'Enumerar las áreas de investigación activas en ingeniería de software cuántico.',
    'Explicar por qué las pruebas y la verificación a gran escala siguen abiertas.',
    'Distinguir entre lo que se puede aplicar hoy y lo que es todavía investigación.',
  ],

  prerequisites: { lessons: ['calidad-metricas'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En 2025, dieciséis investigadores de referencia en el campo publicaron una hoja de ruta de la ingeniería de software cuántico: analizan el estado de la investigación, identifican sus áreas clave y exploran los retos abiertos más relevantes para los próximos años [@murillo2025].' },
  ],

  levels: {
    comprender: {
      intro: 'Las áreas, el mapa de problemas y lo que se puede aplicar ya.',
      sections: [
        {
          id: 'areas',
          title: 'Áreas activas',
          blocks: [
            { type: 'table', head: ['Área', 'Retos principales', 'En este libro'], rows: [
              ['Pruebas y depuración', 'Oráculos de prueba, escalabilidad más allá del simulador, depurar sin observar', '8.9 a 8.12'],
              ['Computación orientada a servicios', 'Servicios cuánticos portables, selección de equipo, despliegue', '8.6, 8.7'],
              ['Ingeniería dirigida por modelos', 'Modelos que generen código fiable para varias plataformas', '8.4'],
              ['Paradigmas de programación', 'Lenguajes de más alto nivel que el circuito', '8.4, 8.5'],
              ['Arquitecturas de software', 'Patrones y decisiones para sistemas híbridos', '8.5, 8.8'],
              ['Procesos de desarrollo', 'Ciclos de vida, estimación de viabilidad, operación', '8.2, 8.3, 8.15'],
              ['Inteligencia artificial', 'Optimización de circuitos y mitigación de errores con IA', '8.13'],
            ], caption: 'Áreas de la hoja de ruta de Murillo et al. (2025) [@murillo2025].' },
          ],
        },
        {
          id: 'mapa',
          title: 'Mapa de problemas abiertos',
          blocks: [
            { type: 'widget', id: 'challenge-map', caption: 'Filtra por área y por fase del ciclo de vida, y abre cada problema para leer por qué es difícil.' },
            { type: 'p', text: 'Ninguno está resuelto del todo. Algunos tienen respuestas parciales útiles hoy, como las pruebas estadísticas, las aserciones, los patrones o el modo local de los SDK; otros, como probar circuitos de cientos de qubits, no tienen todavía una respuesta general.' },
          ],
        },
        {
          id: 'hoy',
          title: 'Lo que ya se puede aplicar',
          blocks: [
            { type: 'list', items: [
              '<b>Evaluar la viabilidad con números</b> antes de empezar, frente a la mejor alternativa clásica (8.3).',
              '<b>Aislar el componente cuántico</b> tras una interfaz clásica, con el ejecutor intercambiable (8.4).',
              '<b>Elegir el modo de ejecución</b> según la carga: trabajo, lote o sesión (8.6).',
              '<b>Probar en varias capas</b>: exactas en simulador, estadísticas con semilla, mutación y hardware periódico (8.9, 8.10, 8.14).',
              '<b>Registrarlo todo</b> y vigilar la deriva (8.14, 8.15).',
              '<b>Documentar las decisiones con sus supuestos y su fecha</b>, para revisarlas cuando cambie el hardware (8.8).',
            ] },
            { type: 'callout', kind: 'note', title: 'El cierre del libro', text: 'Del bit al qubit: el Módulo 1 empezó con la representación de la información en una computadora clásica, y este último módulo termina en el mismo sitio, la ingeniería de software, con un componente nuevo. La computación cuántica no sustituye a la clásica: se integra en ella. Y la ingeniería de software es lo que hace que esa integración funcione.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'El muro de la simulación.',
      sections: [
        {
          id: 'muro',
          title: 'Por qué no se puede probar todo en simulador',
          key: 'Simular exactamente n qubits exige 16·2ⁿ bytes. Cada qubit más duplica la memoria: unos 30 qubits caben en un portátil, unos 46 en un petabyte. Más allá, el oráculo de prueba exacto desaparece.',
          blocks: [
            { type: 'math', tex: 'n_{\\max} = \\left\\lfloor \\log_2 \\frac{\\text{memoria}}{16\\ \\text{bytes}} \\right\\rfloor' },
            { type: 'p', text: 'Ejemplo: con 1 TiB = $2^{40}$ bytes, $n_{\\max} = 40 - 4 = 36$ qubits. Los equipos actuales ya tienen más qubits que eso, así que sus circuitos más grandes no se pueden comprobar simulándolos.' },
            { deep: true, type: 'p', text: 'Hay simuladores que van más allá para circuitos con estructura (poco entrelazamiento, pocas compuertas T), y técnicas de verificación que comprueban propiedades sin simular el estado completo: aserciones por proyecciones, comprobación de equivalencia con representaciones compactas y métodos formales [@li2020; @burgholzer2021; @ying2011]. Pero para circuitos generales grandes, cómo saber si el resultado es correcto sigue siendo una pregunta abierta, ligada a la propia razón de ser de la computación cuántica: si se pudiera simular fácilmente, no haría falta.' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'El muro de la simulación, en números.',
      sections: [
        {
          id: 'python-memoria',
          title: 'Hasta cuántos qubits se puede simular',
          blocks: [
            { type: 'code', lang: 'python', file: 'memoria.py', code: `def memoria(n):                               # vector de estado: 2**n números complejos de 16 bytes
    return 16 * 2 ** n

def legible(b):
    for unidad in ["B", "KiB", "MiB", "GiB", "TiB", "PiB", "EiB"]:
        if b < 1024:
            return f"{b:.0f} {unidad}"
        b /= 1024
    return f"{b:.0f} ZiB"

for n in [20, 30, 40, 50]:
    print(f"{n} qubits: {legible(memoria(n))}")
for nombre, capacidad in [("portátil, 16 GiB", 16 * 2 ** 30), ("servidor, 1 TiB", 2 ** 40), ("1 PiB", 2 ** 50)]:
    n = 0
    while memoria(n + 1) <= capacidad:
        n += 1
    print(f"{nombre}: hasta {n} qubits")`,
            output: `20 qubits: 16 MiB
30 qubits: 16 GiB
40 qubits: 16 TiB
50 qubits: 16 PiB
portátil, 16 GiB: hasta 30 qubits
servidor, 1 TiB: hasta 36 qubits
1 PiB: hasta 46 qubits` },
            { type: 'list', items: [
              '<b>Cada 10 qubits, la memoria se multiplica por 1024</b>: de un portátil a un centro de datos hay solo 16 qubits.',
              '<b>Es el mismo crecimiento</b> que en la lección 1.11 hacía inabordables algunos problemas clásicos, y el que hace interesante la computación cuántica.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«La ingeniería de software cuántico ya tiene respuestas para todo».', reality: 'Muchas técnicas son respuestas parciales; la hoja de ruta del campo enumera retos abiertos en todas sus áreas [@murillo2025].' },
    { myth: '«Si se puede simular, se puede probar; y siempre se podrá simular».', reality: 'La simulación exacta deja de ser posible hacia los 40–50 qubits; los equipos actuales ya los superan.' },
    { myth: '«Como hay problemas abiertos, no merece la pena aplicar ingeniería todavía».', reality: 'Las prácticas adaptadas de este módulo ya reducen errores, costes y riesgos en proyectos reales.' },
  ],

  summary: [
    'Áreas abiertas: pruebas y depuración, servicios, modelos, lenguajes, arquitecturas, procesos e inteligencia artificial [@murillo2025].',
    'El muro de la simulación (16·2ⁿ bytes) impide probar circuitos grandes con un oráculo exacto.',
    'Hay respuestas parciales: aserciones, equivalencia compacta y métodos formales [@li2020; @burgholzer2021; @ying2011].',
    'Lo aplicable hoy: viabilidad con números, componentes aislados, pruebas por capas, registro y decisiones documentadas.',
  ],

  exercises: [
    { level: 'comprender', question: 'Elige un problema abierto del mapa y explica qué técnica de este módulo es una respuesta parcial.', answer: 'Por ejemplo, «depuración sin observar el estado»: las aserciones estadísticas de la lección 8.11 comprueban propiedades con mediciones, a costa de repetir el circuito y de no ver el estado completo.' },
    { level: 'comprender', question: '¿Por qué el muro de la simulación es, a la vez, un problema y la razón de ser de la computación cuántica?', answer: 'Porque si los circuitos grandes se pudieran simular fácilmente, una computadora clásica haría el mismo trabajo y no haría falta la cuántica; pero entonces tampoco se puede comprobar su resultado simulándolo.' },
    { level: 'matematico', question: '¿Hasta cuántos qubits se pueden simular con 64 GiB?', answer: '$64 \\cdot 2^{30} = 2^{36}$ bytes; $n_{\\max} = 36 - 4 = 32$ qubits.' },
    { level: 'implementar', question: 'Añade a <code>memoria.py</code> una computadora de 1 EiB. ¿Hasta cuántos qubits llega?', answer: '1 EiB = 2⁶⁰ bytes: hasta 56 qubits.' },
  ],

  references: [
    { key: 'murillo2025', use: 'Hoja de ruta y retos abiertos de la ingeniería de software cuántico.' },
    { key: 'li2020', use: 'Aserciones por proyecciones.' },
    { key: 'burgholzer2021', use: 'Comprobación de equivalencia de circuitos.' },
    { key: 'ying2011', use: 'Verificación formal de programas cuánticos.' },
  ],

  related: ['calidad-metricas', 'que-es-isq', 'pruebas-cuanticas', 'verificacion-validacion', 'limites-complejidad'],
  next: null,
};
