// Lección 7.11 — Recursos necesarios e implicaciones para RSA
// Salida de código obtenida con CPython 3.14 (2026-12-24). El simulador usa src/utils/algorithms.js
// (tendencias, no predicciones). Se apoya en qubits lógicos (3.17), la complejidad (1.11, 7.8) y
// el circuito de Shor (7.10). La criptografía se trata a gran escala: el libro no cubre seguridad.

export default {
  id: 'shor-recursos-rsa',
  title: 'Recursos necesarios e implicaciones para RSA',
  lede: '¿Cuántos qubits harían falta para factorizar una clave RSA de 2048 bits? Unos 4000 qubits lógicos, perfectos, y miles de millones de operaciones. Con corrección de errores, eso se traduce en del orden de un millón de qubits físicos de buena calidad funcionando durante días. Las estimaciones bajan cada pocos años, pero siguen lejos de las máquinas actuales.',
  updated: '2026-12-24',
  essentials: [
    'Shor necesita un número de qubits lógicos proporcional al tamaño de la clave: unos 2n + 3 para n bits, más de 4000 para 2048.',
    'Cada qubit lógico se construye con muchos qubits físicos. Las mejores estimaciones publicadas para 2048 bits han bajado de unos 20 millones de qubits físicos (2019) a menos de un millón (2025), con días de cálculo.',
    'Las demostraciones reales se han quedado en números como 15 y 21, con circuitos simplificados.',
    'Como una máquina así rompería RSA y otros sistemas de clave pública, ya se han publicado estándares de criptografía resistentes a computadoras cuánticas.',
  ],

  context: {
    learn: 'De qué dependen los recursos de Shor, cómo se pasa de qubits lógicos a físicos, qué dicen las estimaciones publicadas para RSA-2048, dónde está el estado actual y qué implicaciones tiene, a gran escala, para la criptografía.',
    why: 'Las noticias sobre «romper RSA» mezclan qubits físicos con lógicos y demostraciones con capacidades reales. Saber leer una estimación de recursos es una competencia básica para un ingeniero que trabaje cerca de la computación cuántica.',
    previous: 'En [[>qubits-logicos|la lección 3.17]] vimos que un qubit lógico se construye con muchos físicos, y en [[>shor-circuito|la 7.10]], el circuito de Shor.',
    next: 'La última unidad del módulo, en las lecciones 7.12 y 7.13, cambia de enfoque: algoritmos variacionales híbridos pensados para el hardware ruidoso actual.',
  },

  objectives: [
    'Calcular los qubits lógicos y la tendencia del coste de Shor según el tamaño de la clave.',
    'Distinguir qubits lógicos y físicos al leer una estimación de recursos.',
    'Resumir las estimaciones publicadas para RSA-2048 y el estado de las demostraciones.',
    'Explicar, a gran escala, por qué la criptografía de clave pública se está sustituyendo.',
  ],

  prerequisites: { lessons: ['shor-circuito', 'qubits-logicos'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Una estimación de recursos responde a: ¿cuántos qubits, cuántas operaciones y cuánto tiempo hacen falta para ejecutar un algoritmo con éxito? Para Shor depende del tamaño del número, del circuito aritmético elegido, de la tasa de error del hardware y del código de corrección de errores [@gidney2021; @gidney2025].' },
  ],

  levels: {
    comprender: {
      intro: 'Qubits lógicos, qubits físicos, estimaciones y estado actual.',
      sections: [
        {
          id: 'logicos',
          title: 'Qubits lógicos y operaciones',
          blocks: [
            { type: 'p', text: 'El circuito de Beauregard factoriza un número de n bits con 2n + 3 qubits lógicos: para 2048 bits, 4099 [@beauregard2003]. El número de operaciones crece como $n^3$: duplicar el tamaño de la clave multiplica el trabajo por 8. Con el mejor algoritmo clásico conocido, duplicar la clave lo multiplica por una cantidad enorme (lección 7.8). Esa diferencia de crecimiento es la ventaja exponencial de Shor.' },
            { type: 'widget', id: 'shor-resources', caption: 'Elige el tamaño del número. Opcionalmente, supón cuántos qubits físicos necesita cada lógico. Son tendencias: no incluyen constantes.' },
          ],
        },
        {
          id: 'fisicos',
          title: 'De lógicos a físicos',
          blocks: [
            { type: 'p', text: 'Un qubit lógico protegido con un código de superficie usa cientos o miles de qubits físicos, según la tasa de error del hardware y la fiabilidad necesaria (lección 3.17) [@fowler2012]. Además, algunas operaciones, como la Toffoli, necesitan «estados mágicos» que se preparan aparte y ocupan más qubits. Por eso las estimaciones completas se dan en qubits físicos y en horas o días.' },
            { type: 'table', head: ['Estimación', 'Qubits físicos', 'Tiempo', 'Supuestos principales'], rows: [
              ['Gidney y Ekerå (2019, publicada en 2021)', 'unos 20 millones', 'unas 8 horas', 'Error por compuerta del 0,1 %; ciclo de corrección de 1 µs; conexiones solo entre vecinos'],
              ['Gidney (2025)', 'menos de un millón', 'menos de una semana', 'Los mismos supuestos de hardware; aritmética aproximada y mejores códigos'],
            ], caption: 'Estimaciones para factorizar un número RSA de 2048 bits [@gidney2021; @gidney2025].' },
            { type: 'p', text: 'En seis años, la estimación bajó un factor 20 en qubits sin cambiar los supuestos de hardware: los avances en algoritmos y en corrección de errores cuentan tanto como los del hardware. Por eso las cifras de este tipo hay que leerlas con fecha.' },
          ],
        },
        {
          id: 'estado',
          title: 'Dónde estamos',
          blocks: [
            { type: 'list', items: [
              '<b>Corrección de errores.</b> En 2024 se demostró una memoria lógica con código de superficie que mejora al hacer el código más grande: un paso necesario, con un solo qubit lógico [@google2025].',
              '<b>Demostraciones de Shor.</b> Se han factorizado 15 (2001) y 21 (2012) con circuitos simplificados que usan la respuesta [@vandersypen2001; @martinlopez2012; @smolin2013].',
              '<b>La distancia</b> entre un qubit lógico de memoria y miles de qubits lógicos ejecutando miles de millones de operaciones es todavía muy grande.',
            ] },
            { type: 'callout', kind: 'misconception', title: '«Una máquina de 1000 qubits puede romper RSA»', text: 'Los qubits de las máquinas actuales son físicos y ruidosos. Las estimaciones necesitan del orden de un millón de qubits físicos con un error del 0,1 % [@gidney2025]. Contar qubits sin mirar su calidad ni si son lógicos o físicos lleva a conclusiones erróneas.' },
          ],
        },
        {
          id: 'rsa',
          title: 'Implicaciones para RSA (a gran escala)',
          blocks: [
            { type: 'p', text: 'Shor rompería RSA y también los sistemas basados en el logaritmo discreto, incluidas las curvas elípticas [@shor1997]. Aunque esa máquina no exista todavía, la sustitución ya ha empezado por dos razones: cambiar la criptografía de una infraestructura lleva muchos años, y unos datos cifrados hoy y guardados podrían descifrarse cuando exista. En 2024 se publicaron los primeros estándares de criptografía diseñados para resistir a computadoras cuánticas [@fips203; @fips204; @fips205].' },
            { type: 'callout', kind: 'note', title: 'Fuera del alcance de este libro', text: 'Cómo funcionan esos estándares, cómo se migra un sistema y otros temas de seguridad no se tratan aquí. Lo que importa para este módulo es el porqué: una ventaja exponencial sobre un problema concreto, la factorización, con consecuencias muy amplias.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Cómo crecen los costes.',
      sections: [
        {
          id: 'tendencias',
          title: 'Tendencias al duplicar la clave',
          key: 'Qubits lógicos: 2n + 3, se duplican. Operaciones de Shor: ∝ n³, ×8. Criba general clásica: el exponente crece como n^(1/3), y el coste se multiplica por un factor que crece sin límite: unos mil millones de 1024 a 2048 bits.',
          blocks: [
            { type: 'math', tex: '\\frac{(2n)^3}{n^3} = 8 \\qquad\\text{frente a}\\qquad \\frac{L(2^{2n})}{L(2^n)} \\to \\infty' },
            { type: 'p', text: 'Ejemplo: al pasar de 2048 a 4096 bits, Shor necesita 8195 qubits lógicos en lugar de 4099 y unas 8 veces más operaciones; la criba general, del orden de $10^{12}$ veces más. Agrandar las claves no protege frente a Shor: solo lo encarece de forma polinómica.' },
            { deep: true, type: 'p', text: 'El número de qubits físicos de una estimación es, aproximadamente, (qubits lógicos) × (qubits por lógico) + (fábricas de estados mágicos). Con un código de superficie de distancia d, cada qubit lógico usa del orden de $d^2$ qubits físicos (unos $2d^2$ en una variante habitual), y el error lógico baja exponencialmente con d mientras el error físico esté por debajo del umbral [@fowler2012]. El tiempo es (número de operaciones lógicas secuenciales) × (tiempo por operación), y cada operación lógica dura del orden de d ciclos de corrección. Las estimaciones de 2021 y 2025 optimizan todos estos términos a la vez [@gidney2021; @gidney2025].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Las tendencias, calculadas.',
      sections: [
        {
          id: 'python-recursos',
          title: 'Qubits lógicos y crecimiento del coste',
          blocks: [
            { type: 'code', lang: 'python', file: 'recursos.py', code: `import math

def qubits_logicos(n):             # circuito de Beauregard (2003): 2n + 3
    return 2 * n + 3

def log_criba(n):                  # logaritmo del coste de la mejor factorización clásica conocida
    ln_N = n * math.log(2)
    return (64 / 9) ** (1 / 3) * ln_N ** (1 / 3) * math.log(ln_N) ** (2 / 3)

base = 2048
for n in [1024, 2048, 3072, 4096]:
    shor = (n / base) ** 3
    clasico = math.exp(log_criba(n) - log_criba(base))
    print(f"{n} bits: {qubits_logicos(n):5} qubits lógicos   Shor ×{shor:<6.3g} criba clásica ×{clasico:.2g}")`,
            output: `1024 bits:  2051 qubits lógicos   Shor ×0.125  criba clásica ×8.6e-10
2048 bits:  4099 qubits lógicos   Shor ×1      criba clásica ×1
3072 bits:  6147 qubits lógicos   Shor ×3.38   criba clásica ×3.8e+06
4096 bits:  8195 qubits lógicos   Shor ×8      criba clásica ×8.4e+11` },
            { type: 'list', items: [
              '<b>Todo es relativo a 2048 bits</b>: «×8» significa ocho veces el trabajo de 2048 bits, no un tiempo concreto.',
              '<b>Se trabaja con logaritmos</b> en la criba para no desbordar los números de punto flotante (lección 1.2).',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Basta con contar los qubits de una máquina para saber si rompe RSA».', reality: 'Hay que distinguir físicos de lógicos y mirar la tasa de error y el tiempo. Las estimaciones piden del orden de un millón de qubits físicos de buena calidad [@gidney2025].' },
    { myth: '«Usar claves más largas protege frente a Shor».', reality: 'Solo encarece el ataque de forma polinómica (×8 al duplicar la clave). La respuesta es cambiar a sistemas que Shor no rompe [@fips203].' },
    { myth: '«Las estimaciones de recursos son fijas».', reality: 'Bajaron un factor 20 en qubits entre 2019 y 2025 con los mismos supuestos de hardware [@gidney2021; @gidney2025].' },
  ],

  summary: [
    'Shor necesita unos 2n + 3 qubits lógicos y del orden de n³ operaciones [@beauregard2003].',
    'Para RSA-2048, las estimaciones pasaron de unos 20 millones de qubits físicos (2019) a menos de un millón (2025), con un error del 0,1 % por compuerta [@gidney2021; @gidney2025].',
    'Las demostraciones reales factorizan 15 y 21 con circuitos simplificados [@vandersypen2001; @martinlopez2012; @smolin2013].',
    'Shor rompería RSA y las curvas elípticas; ya hay estándares resistentes desde 2024 [@shor1997; @fips203].',
  ],

  exercises: [
    { level: 'comprender', question: '¿Cuántos qubits lógicos necesita el circuito de Beauregard para un número de 3072 bits?', answer: '2 · 3072 + 3 = 6147.' },
    { level: 'comprender', question: 'Si cada qubit lógico necesitara 1000 qubits físicos, ¿cuántos harían falta para los 4099 lógicos de RSA-2048, sin contar nada más?', answer: 'Unos 4,1 millones. Las estimaciones reales optimizan códigos y circuitos y bajan de un millón [@gidney2025].' },
    { level: 'matematico', question: 'Supón un código de superficie de distancia d = 25 con 2d² qubits físicos por lógico. ¿Cuántos físicos usa cada lógico?', answer: '2 · 625 = 1250.' },
    { level: 'implementar', question: 'Añade a <code>recursos.py</code> el caso de 8192 bits. ¿Cuánto crece el trabajo de Shor respecto a 2048?', answer: '(8192/2048)³ = 64. La criba clásica crece del orden de $10^{27}$ veces.' },
  ],

  references: [
    { key: 'beauregard2003', use: 'Circuito de Shor con 2n + 3 qubits.' },
    { key: 'gidney2021', use: 'RSA-2048 en unas 8 horas con unos 20 millones de qubits físicos.' },
    { key: 'gidney2025', use: 'RSA-2048 en menos de una semana con menos de un millón de qubits físicos.' },
    { key: 'fowler2012', use: 'Códigos de superficie y qubits físicos por lógico.' },
    { key: 'google2025', use: 'Memoria lógica por debajo del umbral.' },
    { key: 'vandersypen2001', use: 'Factorización de 15.' },
    { key: 'martinlopez2012', use: 'Factorización de 21.' },
    { key: 'smolin2013', use: 'Limitaciones de las demostraciones simplificadas.' },
    { key: 'shor1997', use: 'Factorización y logaritmo discreto.' },
    { key: 'fips203', use: 'Estándar resistente a computadoras cuánticas (ML-KEM).' },
    { key: 'fips204', use: 'Estándar resistente a computadoras cuánticas (ML-DSA).' },
    { key: 'fips205', use: 'Estándar resistente a computadoras cuánticas (SLH-DSA).' },
  ],

  related: ['shor-circuito', 'shor-motivacion', 'qubits-logicos', 'ventajas-y-limitaciones', 'circuitos-variacionales'],
  next: 'circuitos-variacionales',
};
