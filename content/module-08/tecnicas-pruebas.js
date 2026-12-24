// Lección 8.10 — Técnicas de prueba: unitarias, por propiedades y de mutación
// Salida de código obtenida con CPython 3.14 (2026-12-24). El simulador usa src/utils/qse.js.
// Se apoya en las pruebas estadísticas (8.9) y en el producto tensorial y las bases (5.9, 5.10).

export default {
  id: 'tecnicas-pruebas',
  title: 'Técnicas de prueba: unitarias, por propiedades y de mutación',
  lede: 'Las técnicas clásicas de prueba también sirven para programas cuánticos, con ajustes. Las pruebas unitarias comprueban piezas pequeñas en simulador; las basadas en propiedades comprueban invariantes con entradas al azar; y las de mutación responden a la pregunta incómoda: ¿mis pruebas detectarían un error si lo hubiera? A menudo, no.',
  updated: '2026-12-24',
  essentials: [
    'Pruebas unitarias: cada función o subcircuito, en simulador, comparando estados o distribuciones.',
    'Pruebas basadas en propiedades: se comprueban invariantes con muchas entradas generadas al azar, como «aplicar el circuito y su inverso devuelve el estado inicial».',
    'Pruebas de mutación: se introducen errores pequeños (mutantes) y se comprueba si las pruebas los detectan. La proporción de mutantes detectados mide la calidad de las pruebas.',
    'En programas cuánticos, los mutantes que cambian fases sobreviven a las pruebas que solo miden en la base 0/1: hace falta medir también en otras bases.',
  ],

  context: {
    learn: 'Cómo aplicar pruebas unitarias, pruebas basadas en propiedades y pruebas de mutación a programas cuánticos, y qué nociones de cobertura tienen sentido.',
    why: 'Escribir pruebas es fácil; escribir pruebas que detecten errores, no. Las pruebas de mutación muestran, con números, qué está comprobando de verdad una batería de pruebas.',
    previous: 'En [[>pruebas-cuanticas|la lección 8.9]] vimos cómo decidir con estadística si un programa se comporta como se espera, y por qué los errores de fase son invisibles en la base 0/1.',
    next: 'La lección 8.11 trata lo que viene después de que una prueba falle: la depuración y los errores más comunes.',
  },

  objectives: [
    'Escribir pruebas unitarias para subcircuitos en simulador.',
    'Definir propiedades verificables de un programa cuántico.',
    'Aplicar pruebas de mutación e interpretar la puntuación de mutación.',
    'Explicar por qué hace falta medir en varias bases.',
  ],

  prerequisites: { lessons: ['pruebas-cuanticas', 'regla-de-born'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'La investigación en pruebas de software cuántico ha adaptado las técnicas clásicas: hay marcos de pruebas basadas en propiedades para lenguajes cuánticos [@honarvar2020] y herramientas de mutación para programas Qiskit [@mendiluze2021; @fortunato2022].' },
  ],

  levels: {
    comprender: {
      intro: 'Las tres técnicas y el laboratorio de mutación.',
      sections: [
        {
          id: 'unitarias',
          title: 'Pruebas unitarias',
          blocks: [
            { type: 'list', items: [
              '<b>Qué se prueba:</b> funciones que construyen subcircuitos (el oráculo, la difusión, la codificación) y funciones clásicas de codificación y decodificación.',
              '<b>Cómo:</b> en simulador exacto, comparando el vector de estado o la matriz con la esperada (lección 8.9); o la distribución, con una tolerancia.',
              '<b>Con qué herramientas:</b> las de siempre, como pytest, con funciones auxiliares que comparan estados salvo fase global.',
            ] },
          ],
        },
        {
          id: 'propiedades',
          title: 'Pruebas basadas en propiedades',
          blocks: [
            { type: 'p', text: 'En lugar de casos concretos, se escriben propiedades que deben cumplirse siempre, y la herramienta genera muchas entradas al azar para intentar refutarlas [@honarvar2020]. Propiedades útiles en programas cuánticos:' },
            { type: 'list', items: [
              '<b>Reversibilidad:</b> el circuito seguido de su inverso devuelve cualquier estado de entrada.',
              '<b>Normalización:</b> las probabilidades suman 1.',
              '<b>Invariantes del algoritmo:</b> un oráculo de fase no cambia las probabilidades; Deutsch–Jozsa da 000 con probabilidad 1 para cualquier función constante.',
              '<b>Relaciones entre entradas:</b> la paridad de x y la de x con un bit cambiado son distintas.',
            ] },
          ],
        },
        {
          id: 'mutacion',
          title: 'Pruebas de mutación',
          blocks: [
            { type: 'p', text: 'Un <b>[[prueba-de-mutacion|mutante]]</b> es una copia del programa con un cambio pequeño: una compuerta quitada, cambiada por otra o añadida. Si alguna prueba falla con el mutante, el mutante <b>muere</b>; si todas pasan, <b>sobrevive</b>, y eso señala algo que las pruebas no comprueban. La <b>puntuación de mutación</b> es la proporción de mutantes muertos [@mendiluze2021].' },
            { type: 'widget', id: 'mutation-lab', caption: 'Ocho mutantes del par de Bell. Activa pruebas y mira qué mutantes sobreviven. Las pruebas comparan probabilidades exactas, como una prueba estadística con muchos shots.' },
            { type: 'callout', kind: 'note', title: 'Mutantes equivalentes', text: 'Una Z sobre |0⟩ no cambia nada: el mutante M8 produce el mismo estado que el original y ninguna prueba puede matarlo. Detectar mutantes equivalentes es un problema conocido de las pruebas de mutación, también en software clásico; aquí se reconoce porque el estado final es igual al original salvo fase global.' },
          ],
        },
        {
          id: 'cobertura',
          title: 'Cobertura',
          blocks: [
            { type: 'p', text: 'La cobertura de líneas o ramas del código Python dice poco del circuito. Algunas nociones más útiles: <b>cobertura de entradas</b> (¿se han probado estados de la base distintos y superposiciones?), <b>cobertura de bases de medición</b> (¿se mide solo en la base 0/1?) y <b>puntuación de mutación</b> como medida de la eficacia real de las pruebas.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Por qué la base X ve los errores de fase.',
      sections: [
        {
          id: 'bases',
          title: 'Medir en otra base',
          key: 'Una Z cambia el signo de |1⟩: no cambia las probabilidades en la base 0/1, pero sí en la base X, porque H convierte las fases en amplitudes. Medir en las dos bases detecta errores que cada una por separado no ve.',
          blocks: [
            { type: 'math', tex: 'H^{\\otimes 2}\\,\\tfrac{1}{\\sqrt2}(|00\\rangle - |11\\rangle) = \\tfrac{1}{\\sqrt2}(|01\\rangle + |10\\rangle)' },
            { type: 'p', text: 'Ejemplo: el par de Bell correcto, medido en la base X, da 00 y 11. Con la Z de más da 01 y 10. Por eso la prueba T3 del simulador mata al mutante M6 y la T2 no. Al revés, el mutante con una X en q1 (Ψ+) cambia los resultados en la base 0/1, pero no en la base X.' },
            { deep: true, type: 'p', text: 'Medir en las bases X, Y y Z de cada qubit permite reconstruir el estado (tomografía), pero el número de configuraciones crece como $3^n$. Para pruebas, basta con elegir bases que distingan los errores probables. Las aserciones por proyecciones van en esa dirección: comprueban si el estado está en un subespacio con pocas mediciones bien elegidas [@li2020].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Pruebas de mutación en Python puro.',
      sections: [
        {
          id: 'python-mutacion',
          title: 'Mutantes del par de Bell',
          blocks: [
            { type: 'code', lang: 'python', file: 'mutacion.py', code: `r = 2 ** -0.5

def aplicar(e, op):                          # simulador de 2 qubits; e = [a00, a01, a10, a11]
    a00, a01, a10, a11 = e
    g = op[0]
    if g == "h0": return [r * (a00 + a01), r * (a00 - a01), r * (a10 + a11), r * (a10 - a11)]
    if g == "h1": return [r * (a00 + a10), r * (a01 + a11), r * (a00 - a10), r * (a01 - a11)]
    if g == "x0": return [a01, a00, a11, a10]
    if g == "x1": return [a10, a11, a00, a01]
    if g == "z0": return [a00, -a01, a10, -a11]
    if g == "cx01": return [a00, a11, a10, a01]
    if g == "cx10": return [a00, a01, a11, a10]
    if g == "cz": return [a00, a01, a10, -a11]

def ejecutar(prog):
    e = [1, 0, 0, 0]
    for op in prog:
        e = aplicar(e, op)
    return e

probs = lambda e: [round(abs(a) ** 2, 6) for a in e]
original = [("h0",), ("cx01",)]
mutantes = {
    "quitar H": [("cx01",)], "H→X": [("x0",), ("cx01",)], "invertir CNOT": [("h0",), ("cx10",)],
    "CNOT→CZ": [("h0",), ("cz",)], "X en q1 al final": original + [("x1",)], "Z en q0 al final": original + [("z0",)],
}
pruebas = {
    "base 0/1": lambda p: probs(ejecutar(p)) == probs(ejecutar(original)),
    "base X": lambda p: probs(ejecutar(p + [("h0",), ("h1",)])) == probs(ejecutar(original + [("h0",), ("h1",)])),
}
for nombre_prueba, pasa in pruebas.items():
    muertos = [m for m, prog in mutantes.items() if not pasa(prog)]
    print(f"prueba en {nombre_prueba:8}: mata {len(muertos)} de {len(mutantes)}  (sobreviven: {[m for m in mutantes if m not in muertos]})")`,
            output: `prueba en base 0/1: mata 5 de 6  (sobreviven: ['Z en q0 al final'])
prueba en base X  : mata 5 de 6  (sobreviven: ['X en q1 al final'])` },
            { type: 'list', items: [
              '<b>Cada prueba deja vivo un mutante distinto</b>: juntas matan los seis. Es la conclusión práctica: mide en más de una base.',
              '<b>Las funciones de la lección 4.4</b> bastan para un simulador de dos qubits; con más qubits, las herramientas de mutación generan y ejecutan los mutantes automáticamente [@mendiluze2021; @fortunato2022].',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Una cobertura de código del 100 % significa que el circuito está bien probado».', reality: 'La cobertura del código Python dice poco del circuito; la puntuación de mutación mide mejor la eficacia de las pruebas.' },
    { myth: '«Medir en la base 0/1 basta para probar un circuito».', reality: 'Los errores de fase solo se ven midiendo en otras bases o comparando estados en simulador.' },
    { myth: '«Un mutante que sobrevive indica un error en el programa».', reality: 'Indica un hueco en las pruebas, o un mutante equivalente que no cambia el comportamiento.' },
  ],

  summary: [
    'Unitarias en simulador, comparando estados o distribuciones.',
    'Basadas en propiedades: invariantes con entradas al azar, como la reversibilidad [@honarvar2020].',
    'Mutación: la puntuación de mutación mide si las pruebas detectarían errores [@mendiluze2021; @fortunato2022].',
    'Medir en varias bases mata mutantes que cada base por separado deja vivos.',
  ],

  exercises: [
    { level: 'comprender', question: 'Escribe una propiedad para el circuito de Grover de la lección 7.6.', answer: 'Por ejemplo: «tras el número óptimo de iteraciones, la cadena marcada tiene probabilidad mayor que 0,9 para cualquier cadena marcada de 3 bits», comprobada con las 8 posibilidades.' },
    { level: 'comprender', question: 'En el simulador de mutación, ¿qué combinación mínima de pruebas ejecutables en hardware llega al 100 %?', answer: 'T2 y T3 (base 0/1 y base X): juntas matan los siete mutantes no equivalentes sin usar el vector de estado.' },
    { level: 'matematico', question: 'Aplica H a cada qubit de Ψ+ = (|01⟩ + |10⟩)/√2. ¿Qué se mide?', answer: '$\\tfrac{1}{\\sqrt2}(|00\\rangle - |11\\rangle)$: 00 y 11 al 50 %, como el par de Bell. Por eso la base X no distingue al mutante con la X en q1.' },
    { level: 'implementar', question: 'Añade a <code>mutacion.py</code> el mutante «Z en q0 al principio». ¿Lo mata alguna prueba?', answer: 'No: Z sobre |0⟩ no hace nada; es un mutante equivalente y ninguna prueba puede matarlo.' },
  ],

  references: [
    { key: 'honarvar2020', use: 'Pruebas basadas en propiedades para programas cuánticos.' },
    { key: 'mendiluze2021', use: 'Muskit: análisis de mutación para programas Qiskit.' },
    { key: 'fortunato2022', use: 'QMutPy: pruebas de mutación de programas Qiskit.' },
    { key: 'li2020', use: 'Aserciones por proyecciones.' },
  ],

  related: ['pruebas-cuanticas', 'depuracion', 'verificacion-validacion', 'regla-de-born', 'reproducibilidad-devops'],
  next: 'depuracion',
};
