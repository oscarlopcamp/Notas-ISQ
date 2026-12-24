// Lección 8.1 — ¿Qué es la ingeniería de software cuántico?
// Salida de código obtenida con CPython 3.14 (2026-12-24). El simulador usa src/utils/qse.js.
// Se apoya en la medición (3.14), los shots (3.15), la no clonación (3.17) y los Módulos 4 a 7.

export default {
  id: 'que-es-isq',
  title: '¿Qué es la ingeniería de software cuántico?',
  lede: 'Saber escribir un circuito no es lo mismo que construir un sistema que funcione, se pueda probar, se mantenga y cueste lo previsto. La ingeniería de software cuántico aplica la disciplina de la ingeniería de software a sistemas con componentes cuánticos, y adapta lo que deja de funcionar: depurar mirando el estado, probar con igualdades exactas o copiar datos para inspeccionarlos.',
  updated: '2026-12-24',
  essentials: [
    'La ingeniería de software cuántico (ISQ) es la aplicación de principios y prácticas de ingeniería al desarrollo, la operación y el mantenimiento de software cuántico y de los sistemas híbridos que lo contienen.',
    'Programar es escribir el circuito; la ingeniería incluye requisitos, arquitectura, pruebas, despliegue, operación y mantenimiento.',
    'Cambian cosas básicas: los resultados son probabilísticos, observar el estado lo altera, no se pueden copiar estados, el hardware tiene ruido y cambia, y los recursos son escasos y caros.',
    'Casi todo sistema real es híbrido: el componente cuántico es una pieza pequeña dentro de software clásico.',
  ],

  context: {
    learn: 'Qué es la ingeniería de software cuántico, en qué se diferencia de programar circuitos y qué hábitos de la ingeniería de software clásica hay que adaptar.',
    why: 'Los Módulos 4 a 7 enseñaron a escribir y entender programas cuánticos. Este módulo enseña a convertirlos en sistemas: lo que un ingeniero de software hace todos los días, en un entorno donde varias de sus herramientas habituales no funcionan igual.',
    previous: 'En [[>programas-hibridos|la lección 7.13]] construimos un programa híbrido completo; en [[>qubits-logicos|la 3.17]] vimos que los estados no se pueden copiar; y en [[>shots-histogramas|la 3.15]], que los resultados varían de una ejecución a otra.',
    next: 'La lección 8.2 ordena todo el trabajo en un ciclo de vida: de los requisitos a la operación.',
  },

  objectives: [
    'Definir la ingeniería de software cuántico y su alcance.',
    'Distinguir entre programar un circuito y hacer ingeniería de un sistema con componentes cuánticos.',
    'Identificar qué prácticas clásicas cambian y por qué.',
  ],

  prerequisites: { lessons: ['programas-hibridos', 'qubits-logicos'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'La <b>[[ingenieria-software-cuantico|ingeniería de software cuántico]]</b> se popularizó como término hacia 2020, cuando varios grupos propusieron estudiar el software cuántico con los métodos de la ingeniería de software: ciclo de vida, requisitos, diseño, pruebas y mantenimiento [@zhao2020; @ali2022]. Hoy es un campo activo, con hojas de ruta que señalan qué funciona ya y qué falta [@murillo2025].' },
  ],

  levels: {
    comprender: {
      intro: 'Programación frente a ingeniería, y qué cambia respecto al software clásico.',
      sections: [
        {
          id: 'programacion-ingenieria',
          title: 'Programar no es lo mismo que hacer ingeniería',
          blocks: [
            { type: 'table', head: ['Programar un circuito', 'Ingeniería de un sistema con componentes cuánticos'], rows: [
              ['Escribir el circuito de Grover', 'Decidir si Grover compensa frente a la alternativa clásica (lección 8.3)'],
              ['Ejecutarlo en un simulador', 'Probarlo con criterios estadísticos y reproducibles (lecciones 8.9 y 8.10)'],
              ['Ver el histograma', 'Monitorizar la calidad de los resultados mientras el hardware deriva (lección 8.15)'],
              ['Un script en un cuaderno', 'Un componente con interfaz, versiones, integración continua y costes controlados (lecciones 8.4 y 8.14)'],
            ] },
            { type: 'p', text: 'Los errores también son distintos. Un estudio de 223 errores reales en 18 plataformas de código abierto encontró que el 39,9 % eran específicamente cuánticos, y que muchos se manifestaban como resultados inesperados, no como fallos evidentes [@paltenghi2022]. Un programa cuántico puede «funcionar» y dar una respuesta equivocada sin que nada lo avise.' },
          ],
        },
        {
          id: 'que-cambia',
          title: 'Qué cambia respecto al software clásico',
          blocks: [
            { type: 'list', items: [
              '<b>Resultados probabilísticos.</b> El mismo programa da salidas distintas en cada ejecución (lección 3.15). Una prueba no puede esperar un valor exacto.',
              '<b>Observar altera.</b> Medir destruye la superposición (lección 3.14): no hay «print» ni depurador paso a paso en hardware.',
              '<b>No se puede copiar.</b> El teorema de no clonación impide duplicar un estado desconocido para inspeccionarlo (lección 3.17).',
              '<b>Hardware ruidoso y cambiante.</b> Los errores dependen del equipo y de su calibración del día (lección 3.16).',
              '<b>Recursos escasos y caros.</b> Pocos qubits, colas de espera y precio por ejecución (lecciones 8.6 y 8.7).',
              '<b>Herramientas jóvenes.</b> Los SDK cambian deprisa, con funciones que se retiran de una versión a otra.',
            ] },
            { type: 'widget', id: 'classical-habits', caption: 'Cuatro hábitos de un programador clásico, aplicados a un programa cuántico. Semilla fija.' },
            { type: 'callout', kind: 'note', title: 'Lo que no cambia', text: 'Casi todo lo demás. Requisitos claros, diseño modular, control de versiones, revisión de código, pruebas automatizadas y documentación de decisiones siguen siendo igual de necesarios, y el componente cuántico vive dentro de un sistema clásico al que se aplican sin cambios [@weder2022].' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Por qué no se puede depurar mirando: el tamaño del estado.',
      sections: [
        {
          id: 'tamano',
          title: 'El estado completo no cabe',
          key: 'El estado de n qubits tiene 2ⁿ amplitudes. Para inspeccionarlo hay que simularlo, y la memoria se duplica con cada qubit: 30 qubits ocupan 16 GiB; 50, 16 PiB.',
          blocks: [
            { type: 'math', tex: '\\text{memoria} = 16\\ \\text{bytes} \\times 2^n' },
            { type: 'p', text: 'Ejemplo: con 30 qubits, $16 \\cdot 2^{30}$ bytes = 16 GiB, lo que cabe en un portátil. Con 40, 16 TiB. En hardware real no hay forma de leer las amplitudes: cada ejecución da una cadena de bits, y reconstruir el estado (tomografía) exige un número de ejecuciones que también crece exponencialmente [@nielsen2010].' },
            { deep: true, type: 'p', text: 'Por eso la ISQ desarrolla técnicas que no necesitan ver el estado: aserciones estadísticas que comprueban propiedades con mediciones (lección 8.11), pruebas en bases distintas (lección 8.10) y verificación formal sobre el programa en lugar de sobre el estado (lección 8.12) [@huang2019; @ying2011].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Una prueba que nunca pasa, y cómo arreglarla.',
      sections: [
        {
          id: 'python-exacta',
          title: 'Igualdad exacta frente a tolerancia',
          blocks: [
            { type: 'code', lang: 'python', file: 'pruebas_exactas.py', code: `import random

def ejecutar(shots, semilla=None):       # simula medir H|0⟩: 0 o 1 al 50 %
    rng = random.Random(semilla)
    ceros = sum(rng.random() < 0.5 for _ in range(shots))
    return {"0": ceros, "1": shots - ceros}

margen = 3 * (1000 * 0.5 * 0.5) ** 0.5    # tres desviaciones típicas: ±47
for intento in range(1, 5):
    c = ejecutar(1000, semilla=intento)
    print(f"ejecución {intento}: {c}  ¿exactamente 500? {c['0'] == 500}  ¿a menos de 47 de 500? {abs(c['0'] - 500) <= margen}")
print("con la misma semilla, el mismo resultado:", ejecutar(1000, semilla=7) == ejecutar(1000, semilla=7))`,
            output: `ejecución 1: {'0': 473, '1': 527}  ¿exactamente 500? False  ¿a menos de 47 de 500? True
ejecución 2: {'0': 496, '1': 504}  ¿exactamente 500? False  ¿a menos de 47 de 500? True
ejecución 3: {'0': 509, '1': 491}  ¿exactamente 500? False  ¿a menos de 47 de 500? True
ejecución 4: {'0': 492, '1': 508}  ¿exactamente 500? False  ¿a menos de 47 de 500? True
con la misma semilla, el mismo resultado: True` },
            { type: 'list', items: [
              '<b>La desviación típica</b> del número de ceros con 1000 shots y p = 0,5 es $\\sqrt{1000 \\cdot 0{,}5 \\cdot 0{,}5} \\approx 15{,}8$ (lección 3.15). Tres desviaciones dan un margen de unos 47.',
              '<b>Fijar la semilla</b> hace la prueba reproducible en un simulador, pero no en hardware. Las lecciones 8.9 y 8.14 tratan las dos cosas con más cuidado.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«La ingeniería de software cuántico es aprender Qiskit».', reality: 'Qiskit es una herramienta de programación. La ingeniería abarca requisitos, arquitectura, pruebas, operación y mantenimiento del sistema completo [@zhao2020].' },
    { myth: '«Las prácticas clásicas no sirven para el software cuántico».', reality: 'La mayoría sirven sin cambios; solo hay que adaptar las que dependen de observar, copiar o repetir resultados exactos [@weder2022].' },
    { myth: '«Un programa cuántico se puede depurar con un depurador normal».', reality: 'Solo en simulación, y solo para pocos qubits. En hardware, observar el estado lo destruye.' },
  ],

  summary: [
    'La ISQ aplica la ingeniería de software a sistemas con componentes cuánticos [@zhao2020; @ali2022].',
    'Cambian las prácticas que dependen de observar el estado, copiarlo o esperar resultados exactos.',
    'Casi todo sistema es híbrido: el componente cuántico vive dentro de software clásico [@weder2022].',
    'Es un campo joven, con errores propios y muchos problemas abiertos [@murillo2025; @paltenghi2022].',
  ],

  exercises: [
    { level: 'comprender', question: 'Un compañero añade una medición en mitad del circuito para «ver qué pasa». ¿Qué le dirías?', answer: 'Que la medición cambia el programa: colapsa el estado y destruye la interferencia posterior. Para inspeccionar, mejor un simulador (con pocos qubits) o una aserción estadística.' },
    { level: 'comprender', question: 'Cita dos prácticas clásicas que no cambian y dos que sí.', answer: 'No cambian: control de versiones, revisión de código, diseño modular, documentación. Cambian: pruebas con igualdad exacta, depuración paso a paso, copiar datos para inspeccionarlos, esperar el mismo resultado al repetir.' },
    { level: 'matematico', question: '¿Cuánta memoria necesita el vector de estado de 35 qubits?', answer: '$16 \\cdot 2^{35}$ bytes = 512 GiB.' },
    { level: 'implementar', question: 'En <code>pruebas_exactas.py</code>, ¿cuántas ejecuciones de cada 1000 quedarían fuera del margen de ±47?', answer: 'Unas 3 de cada 1000 (tres desviaciones típicas dejan fuera alrededor del 0,3 %). Se puede comprobar con un bucle de 1000 semillas.' },
  ],

  references: [
    { key: 'zhao2020', use: 'Panorama y definición de la ingeniería de software cuántico.' },
    { key: 'ali2022', use: 'Por qué la ingeniería de software importa en computación cuántica.' },
    { key: 'murillo2025', use: 'Hoja de ruta y retos de la ingeniería de software cuántico.' },
    { key: 'paltenghi2022', use: 'Errores reales en plataformas de computación cuántica.' },
    { key: 'weder2022', use: 'Ciclo de vida integrado de aplicaciones cuánticas híbridas.' },
    { key: 'huang2019', use: 'Aserciones estadísticas.' },
    { key: 'ying2011', use: 'Verificación formal de programas cuánticos.' },
    { key: 'nielsen2010', use: 'Tomografía y tamaño del estado.' },
  ],

  related: ['ciclo-de-vida', 'programas-hibridos', 'shots-histogramas', 'qubits-logicos', 'pruebas-cuanticas'],
  next: 'ciclo-de-vida',
};
