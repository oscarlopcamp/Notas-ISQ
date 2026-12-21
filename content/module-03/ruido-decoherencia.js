// Lección 3.16 — Ruido, decoherencia, T1 y T2
// Salida de código obtenida con CPython 3.14 (2026-12-20). Los modelos de
// relajación y desfase están en src/utils/noise.js (tests/module3.test.js).
// Sin temas adelantados: la fase (3.6), la interferencia y su fragilidad (3.8), la
// mezcla (3.5), los errores X, Y y Z (3.12) y la tasa de error (2.6) ya se conocen.
// Las matrices de densidad y los canales de ruido quedan para el Módulo 5.

export default {
  id: 'ruido-decoherencia',
  title: 'Ruido, decoherencia, T1 y T2',
  lede: 'Todo lo visto hasta ahora describe qubits ideales. Los qubits reales interactúan con su entorno, pierden energía y desordenan su fase. Esta lección presenta los tipos de error, los dos tiempos que caracterizan a cada qubit, T1 y T2, y cómo se miden.',
  updated: '2026-12-20',
  essentials: [
    'Los qubits reales se degradan con el tiempo y fallan al operar y al medir.',
    'T1 mide cuánto tarda un |1⟩ en caer a |0⟩; T2, cuánto tarda en desordenarse la fase.',
    'La fidelidad dice cuánto se parece lo obtenido a lo ideal; las compuertas de dos qubits son las que más fallan.',
  ],

  context: {
    learn: 'En qué se diferencia un qubit físico del ideal; qué son la decoherencia, la relajación (T1) y el desfase (T2); qué son los errores de compuertas y de medición; y qué mide la fidelidad.',
    why: 'Los proveedores publican T1, T2 y las tasas de error de cada qubit, y esos números deciden qué circuitos se pueden ejecutar con éxito. Entenderlos permite elegir qubits, estimar si un circuito «cabe» y reconocer el ruido en un histograma.',
    previous: 'En [[>interferencia|la lección 3.8]] vimos que la interferencia se destruye si el entorno «se entera» del estado; en [[>panorama-tecnologico|la 2.6]], las tasas de error y la coherencia como métricas; en [[>compuertas-y-s-t|la 3.12]], las compuertas X, Y y Z; y en [[>shots-histogramas|la 3.15]], cómo se leen los histogramas.',
    next: 'La lección 3.17 explica cómo se protege la información frente a estos errores: qubits lógicos, corrección y mitigación de errores.',
  },

  objectives: [
    'Distinguir un qubit ideal de uno físico y enumerar las fuentes de error.',
    'Explicar la relajación y el desfase, y qué miden T1 y T2.',
    'Describir los errores de compuertas y de medición, y reconocer sus efectos en un histograma.',
    'Interpretar la fidelidad de una operación y relacionarla con la tasa de error.',
  ],

  prerequisites: { lessons: ['shots-histogramas', 'panorama-tecnologico'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Un qubit físico es un sistema real: un pequeño circuito, un ion o un átomo (lección 2.6). Para que funcione como qubit tiene que estar aislado de su entorno, pero también hay que poder controlarlo y medirlo, y para eso no puede estar aislado del todo. Ese compromiso es el origen de todos los errores. Llamamos <b>[[ruido|ruido]]</b> a cualquier efecto no deseado que aleja el qubit de lo que predice el modelo ideal.' },
  ],

  levels: {
    comprender: {
      intro: 'Qubit ideal frente a físico, la decoherencia con sus dos tiempos, los errores de compuertas y de medición, y la fidelidad.',
      sections: [
        {
          id: 'ideal-fisico',
          title: 'Qubit ideal y qubit físico',
          blocks: [
            { type: 'table', head: ['', 'Qubit ideal (lecciones 3.1 a 3.15)', 'Qubit físico'], rows: [
              ['Estado', 'Se conserva mientras no se aplique ninguna compuerta', 'Se degrada con el tiempo, aunque no se haga nada'],
              ['Compuertas', 'Giros exactos de la esfera', 'Giros con pequeños errores de ángulo o de eje'],
              ['Medición', 'Da el resultado correcto', 'A veces lee 1 cuando era 0, o al revés'],
              ['Qubits vecinos', 'Independientes, salvo que una compuerta los una', 'Pueden influirse sin querer'],
            ] },
            { type: 'p', text: 'El modelo ideal no es inútil: describe exactamente lo que el hardware intenta hacer, y los simuladores sin ruido lo usan. Pero para ejecutar en un equipo real hay que saber cuánto se aleja de él.' },
          ],
        },
        {
          id: 'decoherencia',
          title: 'Decoherencia: relajación y desfase',
          blocks: [
            { type: 'p', text: 'La <b>[[decoherencia|decoherencia]]</b> es la pérdida gradual del comportamiento cuántico por la interacción con el entorno. Hay dos procesos, cada uno con su tiempo característico [@krantz2019]:' },
            { type: 'list', items: [
              '<b>[[t1|Relajación (T1)]].</b> El qubit pierde energía y cae de $|1\\rangle$ a $|0\\rangle$, el estado de menor energía. Si se prepara $|1\\rangle$ y se espera un tiempo T1, solo sigue en 1 un 37 % de las veces. Es un error que se ve midiendo directamente.',
              '<b>[[t2|Desfase (T2)]].</b> La fase relativa se desordena por pequeñas fluctuaciones del entorno. Las probabilidades en la base 0/1 no cambian, así que no se ve midiendo directamente; pero, tras una H, $|+\\rangle$ ya no da 0 con certeza (lección 3.6). Con el tiempo, el qubit se comporta como la moneda de la lección 3.5: un 0 o un 1 al azar, sin fase que interfiera.',
            ] },
            { type: 'p', text: 'Los dos tiempos no son independientes: T2 nunca supera el doble de T1, porque perder energía también desordena la fase [@krantz2019]. Experimenta con los dos experimentos que se usan para medirlos:' },
            { type: 'callout', kind: 'math', title: 'Qué es un decaimiento exponencial', text: 'Algo decae de forma exponencial cuando, en cada intervalo de tiempo igual, se multiplica por el mismo factor. Con T1 el factor es 0,37: tras esperar T1 queda el 37 %; tras 2·T1, el 37 % del 37 %, unos 14 %; tras 3·T1, un 5 %. Nunca llega exactamente a cero, pero baja muy deprisa. Es la misma idea que la vida media de un material radiactivo.' },
            { type: 'widget', id: 'decoherence-lab', caption: 'Modelo simplificado: decaimientos exponenciales con T1 y T2 fijos. En un equipo real, T1 y T2 cambian de un qubit a otro y con el tiempo, y los decaimientos no siempre son exponenciales. Los valores son ilustrativos.' },
            { type: 'callout', kind: 'analogy', title: 'Una analogía y su límite', text: 'Imagina relojes que empiezan sincronizados. La relajación es que se les acabe la cuerda y se paren: se ve mirando cualquiera de ellos. El desfase es que cada uno adelante o atrase un poco: un solo reloj parece funcionar, pero la diferencia entre ellos, que es lo que importa (lección 3.6), se vuelve aleatoria. El límite: un qubit no es un conjunto de relojes; el desfase afecta a la fase de cada qubit, y solo se ve al repetir el experimento muchas veces.' },
          ],
        },
        {
          id: 'errores',
          title: 'Errores de compuertas y de medición',
          blocks: [
            { type: 'p', text: 'Además de degradarse con el tiempo, el qubit sufre errores cada vez que se opera con él:' },
            { type: 'list', items: [
              '<b>[[error-de-compuerta|Errores de compuertas]].</b> Un pulso de control un poco largo gira la esfera unos grados de más; un pulso sobre un qubit afecta un poco a su vecino. Los errores pequeños se acumulan a lo largo del circuito. Se suelen describir con las compuertas de la lección 3.12: un error X invierte el bit, un error Z invierte la fase y un error Y hace las dos cosas. Las compuertas de dos qubits fallan bastante más que las de uno (lección 2.6) [@kjaergaard2020].',
              '<b>[[error-de-medicion|Errores de medición]].</b> El aparato lee 0 cuando el qubit estaba en 1, o al revés. A menudo no son simétricos: un qubit en $|1\\rangle$ puede relajarse a $|0\\rangle$ mientras se mide, así que leer 0 por error es más frecuente que leer 1 por error [@krantz2019].',
            ] },
            { type: 'p', text: 'En un histograma, el ruido se nota en dos cosas: las barras no tienen la altura esperada y aparecen cadenas imposibles, como <code>01</code> y <code>10</code> en el par de Bell. Lo verás con el simulador de la lección 3.19.' },
          ],
        },
        {
          id: 'fidelidad',
          title: 'Fidelidad',
          blocks: [
            { type: 'p', text: 'La <b>[[fidelidad|fidelidad]]</b> mide cuánto se parece lo que se obtiene a lo que se quería: 1 (o 100 %) significa idéntico. Se aplica a estados («este estado de Bell se preparó con una fidelidad del 97 %») y a operaciones («esta CNOT tiene una fidelidad del 99,5 %»). Para una operación, $1 - \\text{fidelidad}$ es aproximadamente su tasa de error: una fidelidad del 99,5 % es un 0,5 % de error, y con la cuenta de la lección 2.6 permite circuitos de unas 200 de esas operaciones [@nielsen2010].' },
          ],
        },
        {
          id: 'ingenieria',
          title: 'Lo que un ingeniero hace con estos números',
          blocks: [
            { type: 'list', items: [
              '<b>Leer la calibración.</b> Los proveedores publican, para cada qubit, T1, T2, el error de sus compuertas y el de medición. Cambian de un qubit a otro y de un día a otro, porque los equipos se recalibran [@qiskit-docs].',
              '<b>Elegir dónde ejecutar.</b> Un circuito corto en los mejores qubits del chip puede dar resultados mucho mejores que el mismo circuito en los peores. El compilador puede hacerlo automáticamente.',
              '<b>Presupuestar el tiempo.</b> Todo el circuito, mediciones incluidas, debe ejecutarse en una fracción pequeña de T1 y T2.',
              '<b>Probar con ruido.</b> Los simuladores con modelos de ruido permiten ver, antes de gastar tiempo de QPU, cuánto se degrada un resultado [@qiskit-aer-docs].',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Las dos curvas del simulador.',
      sections: [
        {
          id: 'curvas',
          title: 'Relajación y desfase como decaimientos',
          key: 'Tras esperar t, un |1⟩ sigue en 1 con probabilidad e^(−t/T1). Un |+⟩ que se mezcla tras esperar t da 0 con probabilidad ½ + ½·e^(−t/T2). Cuando t = T1 (o T2), la exponencial vale 0,37.',
          blocks: [
            { type: 'math', tex: 'P(\\text{sigue en } 1) = e^{-t/T_1}, \\qquad P(0 \\text{ tras mezclar}) = \\tfrac12 + \\tfrac12\\,e^{-t/T_2}' },
            { type: 'p', text: 'Ejemplo con T1 = 100 µs: tras 50 µs, $e^{-0{,}5} \\approx 0{,}61$; tras 100 µs, $0{,}37$; tras 200 µs, $0{,}14$. Para estimar T1, se mide la probabilidad $p$ tras una espera $t$ y se despeja: $T_1 = -t / \\ln p$.' },
            { deep: true, type: 'p', text: 'El desfase tiene dos causas: la propia relajación y las fluctuaciones que solo afectan a la fase, con un tiempo $T_\\varphi$. Se combinan como $\\frac{1}{T_2} = \\frac{1}{2T_1} + \\frac{1}{T_\\varphi}$, de donde sale $T_2 \\le 2T_1$ [@krantz2019]. Un estado que ha sufrido decoherencia ya no se puede describir con una lista de amplitudes: hace falta una matriz de densidad, que describe estados «mixtos» y se estudia en el Módulo 5 [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Las curvas de T1 y T2 en una tabla, y la estimación de T1.',
      sections: [
        {
          id: 'python-decoherencia',
          title: 'Tabla de decaimientos',
          blocks: [
            { type: 'code', lang: 'python', file: 'decoherencia.py', code: `import math

T1 = 100    # microsegundos (valores ilustrativos)
T2 = 60

print("espera   P(sigue en 1)   P(0 tras mezclar)")
for t in [0, 25, 50, 100, 200, 300]:
    relajacion = math.exp(-t / T1)
    desfase = 0.5 + 0.5 * math.exp(-t / T2)
    print(f"{t:4} µs      {relajacion:.2f}             {desfase:.2f}")

# Estimar T1: si tras 80 µs el qubit sigue en 1 el 45 % de las veces...
print("T1 estimado:", round(-80 / math.log(0.45)), "µs")`,
            output: `espera   P(sigue en 1)   P(0 tras mezclar)
   0 µs      1.00             1.00
  25 µs      0.78             0.83
  50 µs      0.61             0.72
 100 µs      0.37             0.59
 200 µs      0.14             0.52
 300 µs      0.05             0.50
T1 estimado: 100 µs` },
            { type: 'list', items: [
              '<b>La primera columna baja hacia 0</b>: el qubit acaba en $|0\\rangle$. <b>La segunda baja hacia 0,5</b>: el qubit acaba dando 0 o 1 al azar tras la mezcla.',
              '<b><code>math.log</code></b> es el logaritmo natural, el que deshace la exponencial.',
              '<b>En la práctica</b>, cada probabilidad se estima con shots (lección 3.15), así que el T1 estimado tiene su propio error.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«La aleatoriedad de los resultados cuánticos es ruido».', reality: 'Un qubit ideal ya da resultados aleatorios (lección 2.1). El ruido es otra cosa: desviaciones respecto a las probabilidades que predice el modelo ideal.' },
    { myth: '«Si el qubit no se relaja, está bien».', reality: 'Puede estar perdiendo la fase (T2) sin que una medición directa lo muestre. Hace falta un experimento con mezcla para detectarlo.' },
    { myth: '«Con T1 = 100 µs, un circuito de 90 µs funciona».', reality: 'A los 90 µs, un |1⟩ solo sobrevive el 41 % de las veces. El circuito debe durar una fracción pequeña de T1 y T2.' },
  ],

  summary: [
    'Un qubit físico se degrada con el tiempo (decoherencia) y sufre errores en compuertas y mediciones.',
    'Relajación: |1⟩ cae a |0⟩, con tiempo característico T1. Desfase: la fase se desordena, con tiempo T2 ≤ 2·T1 [@krantz2019].',
    'Los errores de compuertas se describen con X, Y y Z; los de medición suelen ser asimétricos. Las compuertas de dos qubits son las que más fallan [@kjaergaard2020].',
    'La fidelidad mide el parecido con lo ideal; 1 − fidelidad es, aproximadamente, la tasa de error [@nielsen2010].',
  ],

  exercises: [
    { level: 'comprender', question: 'Un circuito tarda 80 µs en ejecutarse en un qubit con T1 = 100 µs. ¿Es razonable?', answer: 'No: $e^{-0{,}8} \\approx 0{,}45$. Un $|1\\rangle$ solo seguiría en 1 el 45 % de las veces. El circuito es demasiado largo para ese qubit.' },
    { level: 'comprender', question: 'Una prueba prepara $|+\\rangle$, espera 100 µs y mide directamente: sale 50 % y 50 %. ¿Demuestra que el qubit conserva su fase?', answer: 'No. $|+\\rangle$ da 50 % y 50 % con o sin desfase. Para detectarlo hay que aplicar H antes de medir: sin desfase saldría siempre 0.' },
    { level: 'matematico', question: 'Tras 50 µs, un $|+\\rangle$ mezclado da 0 el 80 % de las veces. Estima T2.', answer: '$\\tfrac12 + \\tfrac12 e^{-50/T_2} = 0{,}8 \\Rightarrow e^{-50/T_2} = 0{,}6 \\Rightarrow T_2 = -50 / \\ln 0{,}6 \\approx 98$ µs.' },
    { level: 'implementar', question: 'Añade a <code>decoherencia.py</code> un error de medición del 3 % (en los dos sentidos). ¿Con qué probabilidad se lee 1 tras 100 µs?', answer: '<pre><code class="language-python">error_lectura = 0.03\np1 = math.exp(-100 / T1)\nleer_1 = p1 * (1 - error_lectura) + (1 - p1) * error_lectura\nprint(round(leer_1, 3))</code></pre>Imprime 0.376: el 36,8 % de los qubits sigue en 1, pero se leen algunos mal en cada sentido.' },
  ],

  references: [
    { key: 'krantz2019', use: 'Definiciones de T1 y T2, relación T2 ≤ 2·T1, errores de medición.' },
    { key: 'kjaergaard2020', use: 'Errores de compuertas de uno y dos qubits en el hardware actual.' },
    { key: 'nielsen2010', use: 'Fidelidad y descripción del ruido.' },
    { key: 'qiskit-docs', use: 'Datos de calibración publicados por los equipos.' },
    { key: 'qiskit-aer-docs', use: 'Simulación con modelos de ruido.' },
  ],

  related: ['interferencia', 'fase-relativa', 'panorama-tecnologico', 'shots-histogramas', 'qubits-logicos'],
  next: 'qubits-logicos',
};
