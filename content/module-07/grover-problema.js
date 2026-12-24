// Lección 7.5 — Búsqueda no estructurada y ventaja cuadrática
// Salida de código obtenida con CPython 3.14 (2026-12-24). El simulador usa src/utils/algorithms.js
// y una semilla fija. Se apoya en la complejidad (1.11), el modelo de consultas (2.2), las
// ventajas cuadráticas (2.4) y la amplificación de amplitudes (7.2).

export default {
  id: 'grover-problema',
  title: 'Búsqueda no estructurada y ventaja cuadrática',
  lede: 'Buscar un elemento en una lista sin ningún orden obliga, clásicamente, a mirarlos uno a uno: de media, la mitad. El algoritmo de Grover lo hace con unas √N consultas. Es una ventaja demostrada y muy general, pero solo cuadrática, y esa diferencia importa mucho en la práctica.',
  updated: '2026-12-24',
  essentials: [
    'Búsqueda no estructurada: hay N candidatos y una función que dice si un candidato es la solución; no hay ninguna otra pista.',
    'Un algoritmo clásico necesita de media unas N/2 consultas. Grover necesita unas (π/4)·√N y se ha demostrado que ningún algoritmo cuántico puede hacerlo con menos.',
    'La ventaja es cuadrática: con N = un billón, un millón de consultas en lugar de medio billón. No convierte problemas exponenciales en fáciles.',
  ],

  context: {
    learn: 'Qué es exactamente una búsqueda no estructurada, cuánto cuesta clásicamente, cuánto cuesta con Grover, qué significa que la ventaja sea cuadrática y qué problemas reales tienen esta forma.',
    why: 'Grover es probablemente el algoritmo cuántico más citado fuera de la especialidad, y también el más malinterpretado. Saber qué promete y qué no es necesario para evaluar cualquier propuesta que lo use.',
    previous: 'En [[>ventajas-y-limitaciones|la lección 2.4]] vimos que Grover da una ventaja cuadrática demostrada, y en [[>amplificacion-amplitudes|la 7.2]], la técnica en la que se basa.',
    next: 'La lección 7.6 construye el circuito: el oráculo que marca la solución, la difusión y el número de iteraciones.',
  },

  objectives: [
    'Definir el problema de búsqueda no estructurada y distinguirlo de una búsqueda en datos ordenados.',
    'Comparar el número de consultas clásico y cuántico para distintos tamaños.',
    'Explicar qué significa una ventaja cuadrática y por qué es óptima.',
    'Reconocer problemas que se pueden plantear como búsquedas no estructuradas.',
  ],

  prerequisites: { lessons: ['amplificacion-amplitudes', 'ventajas-y-limitaciones'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En 1996, Lov Grover propuso un algoritmo para «buscar una aguja en un pajar» [@grover1996]. La <b>[[busqueda-no-estructurada|búsqueda no estructurada]]</b> es el problema más general posible de búsqueda: no se sabe nada de dónde puede estar la solución, solo se puede preguntar, candidato a candidato, si lo es.' },
  ],

  levels: {
    comprender: {
      intro: 'El problema, su coste clásico y lo que aporta Grover.',
      sections: [
        {
          id: 'problema',
          title: 'Buscar sin pistas',
          blocks: [
            { type: 'p', text: 'Se tiene una función f que recibe un candidato x, uno de N, y devuelve 1 si x es la solución y 0 si no. Esa función es el oráculo (lección 7.1): se puede consultar, pero no mirar por dentro. El objetivo es encontrar la x con f(x) = 1 haciendo el menor número de consultas.' },
            { type: 'widget', id: 'search-race', caption: 'Juega unas partidas: cada caja abierta es una consulta. Debajo, mueve el deslizador para comparar con Grover en listas mucho más grandes.' },
            { type: 'p', text: 'Clásicamente no hay nada mejor que probar candidatos hasta acertar. Si se prueban en un orden al azar, de media hacen falta $(N+1)/2$ consultas, y en el peor caso, N. Grover necesita unas $\\tfrac{\\pi}{4}\\sqrt N$: con N = 16, 3 consultas en lugar de 8,5; con N = 2^40 (un billón), algo más de 800 000 en lugar de medio billón.' },
            { type: 'callout', kind: 'note', title: 'Una búsqueda en una tabla ordenada no es esto', text: 'Si la lista está ordenada, la búsqueda binaria encuentra el elemento con unas log₂ N consultas, mucho menos que √N. Grover no ayuda ahí: con datos ordenados, un algoritmo cuántico solo mejora la búsqueda en un factor constante [@hoyer2001]. Grover es para cuando no hay ninguna estructura que aprovechar.' },
          ],
        },
        {
          id: 'cuadratica',
          title: 'Qué significa «ventaja cuadrática»',
          blocks: [
            { type: 'p', text: 'Si el clásico necesita del orden de N consultas y el cuántico del orden de √N, el clásico es el cuadrado del cuántico: de ahí el nombre. Y no se puede hacer mejor: se ha demostrado que cualquier algoritmo cuántico necesita del orden de √N consultas para este problema, y que Grover es óptimo [@bennett1997; @zalka1999].' },
            { type: 'table', head: ['Bits n', 'Candidatos N = 2ⁿ', 'Clásico (media)', 'Grover'], rows: [
              ['4', '16', '8,5', '3'],
              ['20', 'unos 10⁶', 'unos 5·10⁵', '804'],
              ['40', 'unos 10¹²', 'unos 5·10¹¹', 'unos 8·10⁵'],
              ['128', 'unos 3·10³⁸', 'unos 1,7·10³⁸', 'unos 1,4·10¹⁹'],
            ], caption: 'Grover: ⌊(π/4)·√N⌋ consultas. Con 128 bits, el número sigue siendo inalcanzable: la ventaja cuadrática no hace fácil un problema exponencial.' },
            { type: 'callout', kind: 'misconception', title: '«Grover resuelve los problemas NP-completos»', text: 'Un problema NP-completo con n variables se puede plantear como buscar entre $2^n$ asignaciones (lección 1.11). Grover reduce las consultas a unas $2^{n/2}$: sigue siendo exponencial. Una ventaja cuadrática duplica, como mucho, el tamaño del problema que se puede abordar en el mismo tiempo [@bennett1997].' },
          ],
        },
        {
          id: 'donde',
          title: 'Dónde aparece una búsqueda así',
          blocks: [
            { type: 'list', items: [
              '<b>Problemas fáciles de comprobar y difíciles de resolver</b>: encontrar una asignación que satisfaga una fórmula lógica, un camino que cumpla unas condiciones, la entrada que produce cierta salida de una función. Comprobar un candidato es rápido; el oráculo es ese comprobador, convertido en circuito.',
              '<b>Como subrutina</b>: la amplificación de amplitudes (lección 7.2) acelera cualquier algoritmo que acierte con probabilidad pequeña.',
              '<b>No en bases de datos clásicas</b>: si los N datos están en una memoria clásica, cargarlos en un registro cuántico ya cuesta del orden de N operaciones (lección 7.7) [@aaronson2015].',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'De dónde sale π/4·√N.',
      sections: [
        {
          id: 'iteraciones',
          title: 'Número de consultas',
          key: 'Cada iteración de Grover gira el estado un ángulo 2θ, con sen θ = 1/√N ≈ θ. Para llegar a 90° hacen falta unas (π/2)/(2θ) = (π/4)·√N iteraciones, una consulta por iteración.',
          blocks: [
            { type: 'math', tex: 'k \\approx \\frac{\\pi}{4}\\sqrt{N} \\quad\\text{(un elemento marcado)}, \\qquad k \\approx \\frac{\\pi}{4}\\sqrt{N/M} \\quad\\text{(M marcados)}' },
            { type: 'p', text: 'Ejemplo: con N = 16, θ = arcsen(1/4) ≈ 14,5°; tres iteraciones llevan el ángulo a 7θ ≈ 101,4°, y la probabilidad de éxito es sen²(101,4°) ≈ 96 %. La fórmula de la lección 7.2 da la probabilidad exacta para cualquier k.' },
            { deep: true, type: 'p', text: 'La cota inferior se demuestra con el método híbrido de Bennett, Bernstein, Brassard y Vazirani: si un algoritmo hace T consultas, el estado final cambia poco al mover la solución de sitio, salvo en unas $T^2$ posiciones, así que para distinguir las N posibilidades hace falta $T = \\Omega(\\sqrt N)$ [@bennett1997]. Zalka demostró que Grover alcanza la constante óptima, y que repartir la búsqueda entre p procesadores cuánticos solo reduce el tiempo en un factor $\\sqrt p$ [@zalka1999].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'La búsqueda clásica, medida.',
      sections: [
        {
          id: 'python-busqueda',
          title: 'Cuántas consultas hace la búsqueda clásica',
          blocks: [
            { type: 'code', lang: 'python', file: 'busqueda.py', code: `import math
import random
random.seed(1)

def buscar(N, marcado):
    orden = list(range(N))
    random.shuffle(orden)                 # abrir las cajas en un orden al azar
    for consultas, x in enumerate(orden, start=1):
        if x == marcado:                  # el oráculo responde «¿es esta?»
            return consultas

for N in [16, 256, 1024]:
    media = sum(buscar(N, random.randrange(N)) for _ in range(1000)) / 1000
    grover = math.floor(math.pi / 4 * math.sqrt(N))
    print(f"N = {N:4}: clásico {media:6.1f} consultas de media (teoría {(N + 1) / 2})  Grover {grover}")`,
            output: `N =   16: clásico    8.5 consultas de media (teoría 8.5)  Grover 3
N =  256: clásico  127.2 consultas de media (teoría 128.5)  Grover 12
N = 1024: clásico  520.9 consultas de media (teoría 512.5)  Grover 25` },
            { type: 'list', items: [
              '<b>La media medida se acerca a (N + 1)/2</b>; la diferencia es el azar de 1000 partidas.',
              '<b>Grover no está simulado aquí</b>: la columna es la fórmula. El circuito llega en la lección 7.6 y su versión en Qiskit, en la 7.7.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Grover busca en una base de datos de forma exponencialmente más rápida».', reality: 'La ventaja es cuadrática, y si los datos están en una memoria clásica, cargarlos ya cuesta del orden de N [@aaronson2015].' },
    { myth: '«Con Grover, los problemas NP-completos son fáciles».', reality: 'Pasa de 2^n a unas 2^(n/2) consultas: sigue siendo exponencial [@bennett1997].' },
    { myth: '«Algún día habrá un algoritmo cuántico de búsqueda mejor que Grover».', reality: 'Para la búsqueda no estructurada está demostrado que no: hacen falta del orden de √N consultas [@bennett1997; @zalka1999].' },
  ],

  summary: [
    'La búsqueda no estructurada tiene N candidatos y un oráculo que reconoce la solución; no hay otras pistas.',
    'Clásicamente hacen falta de media (N + 1)/2 consultas; Grover usa unas (π/4)·√N [@grover1996].',
    'La ventaja es cuadrática y óptima: ningún algoritmo cuántico lo hace con menos del orden de √N [@bennett1997; @zalka1999].',
    'No ayuda con datos ordenados ni convierte en fáciles los problemas exponenciales [@hoyer2001].',
  ],

  exercises: [
    { level: 'comprender', question: 'Con N = 1 000 000, ¿cuántas consultas necesita de media una búsqueda clásica y cuántas Grover?', answer: 'Unas 500 000 frente a unas (π/4)·1000 ≈ 785.' },
    { level: 'comprender', question: '¿Por qué Grover no sirve para buscar un nombre en una guía telefónica ordenada?', answer: 'Porque la búsqueda binaria lo hace con unas log₂ N consultas, mucho menos que √N; y con datos ordenados un algoritmo cuántico solo gana un factor constante.' },
    { level: 'matematico', question: 'Si en una lista de N = 2^20 hay M = 16 soluciones, ¿cuántas iteraciones de Grover hacen falta aproximadamente?', answer: '(π/4)·√(2^20/16) = (π/4)·256 ≈ 201.' },
    { level: 'implementar', question: 'Modifica <code>busqueda.py</code> para contar también el peor caso (el máximo de consultas) en las 1000 partidas. ¿A qué se acerca?', answer: 'Guardando las consultas en una lista y tomando <code>max</code>, el peor caso se acerca a N: con 1000 partidas, casi siempre hay alguna en que la solución es de las últimas cajas.' },
  ],

  references: [
    { key: 'grover1996', use: 'Algoritmo de búsqueda con unas √N consultas.' },
    { key: 'bennett1997', use: 'Cota inferior: del orden de √N consultas.' },
    { key: 'zalka1999', use: 'Optimalidad exacta de Grover y paralelización.' },
    { key: 'hoyer2001', use: 'Búsqueda en datos ordenados.' },
    { key: 'aaronson2015', use: 'Coste de cargar datos clásicos.' },
  ],

  related: ['amplificacion-amplitudes', 'grover-oraculo-difusion', 'grover-qiskit', 'ventajas-y-limitaciones', 'limites-complejidad'],
  next: 'grover-oraculo-difusion',
};
