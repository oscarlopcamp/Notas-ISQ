// Lección 3.17 — Qubits físicos, qubits lógicos y corrección de errores
// Salida de código obtenida con CPython 3.14 (2026-12-20). El código de repetición
// está en src/utils/noise.js y se prueba en tests/module3.test.js.
// Sin temas adelantados: CNOT (3.13), H Z H = X (3.11), medición parcial (3.14),
// errores X y Z (3.16). Los códigos de superficie se presentan solo a gran escala.

export default {
  id: 'qubits-logicos',
  title: 'Qubits físicos, qubits lógicos y corrección de errores',
  lede: 'Los bits clásicos se protegen copiándolos. Los qubits no se pueden copiar, y mirarlos los cambia. Aun así, la información cuántica se puede proteger: esta lección explica cómo, con un código de repetición que puedes romper tú mismo, y qué hacer mientras no haya suficientes qubits para ello.',
  updated: '2026-12-20',
  essentials: [
    'Los qubits no se pueden copiar, así que no se protegen con copias de seguridad.',
    'Los códigos de corrección reparten la información entre varios qubits y detectan errores sin mirar los datos.',
    'Un qubit lógico protegido necesita muchos qubits físicos; mientras tanto, se usa la mitigación de errores.',
  ],

  context: {
    learn: 'Por qué la redundancia clásica no funciona tal cual con qubits (no clonación y medición), cómo detecta errores un código de repetición sin mirar los datos, qué es un qubit lógico, qué es el umbral y en qué se diferencian la corrección y la mitigación de errores.',
    why: 'La corrección de errores es la diferencia entre los equipos actuales y una computadora cuántica capaz de ejecutar algoritmos como el de Shor. Sus costes (cuántos qubits físicos por cada lógico) determinan cuándo llegarán las aplicaciones, y la mitigación es lo que se usa hoy en la práctica.',
    previous: 'En [[>el-qubit|la lección 3.1]] adelantamos que un qubit no se puede copiar; en [[>compuertas-multiqubit|la 3.13]], la CNOT; en [[>medicion-cuantica|la 3.14]], la medición de parte de un registro; y en [[>ruido-decoherencia|la 3.16]], los errores X y Z.',
    next: 'Las dos últimas lecciones del módulo describen el hardware que hay detrás: las tecnologías de qubits (lección 3.18) y los sistemas de control y conectividad (3.19).',
  },

  objectives: [
    'Explicar por qué copiar y medir no sirven para proteger qubits, y enunciar el teorema de no clonación.',
    'Describir cómo un código de repetición detecta y corrige un error con comprobaciones de paridad.',
    'Distinguir qubit físico y qubit lógico, y explicar el umbral.',
    'Comparar la corrección y la mitigación de errores.',
  ],

  prerequisites: { lessons: ['ruido-decoherencia', 'compuertas-multiqubit'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Para proteger un bit en un canal ruidoso basta con enviarlo tres veces y votar: si llega 010, lo más probable es que fuera 000. Con qubits, esta idea choca con tres obstáculos:' },
    { type: 'list', ordered: true, items: [
      '<b>No se pueden copiar.</b> El <b>[[no-clonacion|teorema de no clonación]]</b> dice que no existe ningún procedimiento que copie un estado cuántico desconocido [@wootters1982; @dieks1982].',
      '<b>Mirar los cambia.</b> Para votar habría que medir, y medir destruye la superposición (lección 3.14).',
      '<b>Hay más tipos de error.</b> Además de invertir el bit (X), el ruido puede invertir la fase (Z), que un voto sobre bits no ve.',
    ] },
    { type: 'p', text: 'En 1995, Peter Shor demostró que los tres obstáculos se pueden superar [@shor1995]. Veamos la idea con el caso más sencillo.' },
  ],

  levels: {
    comprender: {
      intro: 'El código de repetición, los errores de fase, los qubits lógicos y el umbral, y la mitigación de errores.',
      sections: [
        {
          id: 'repeticion',
          title: 'Repartir sin copiar',
          blocks: [
            { type: 'p', text: 'El truco es no copiar el estado, sino repartirlo. Con dos CNOT, de q0 a q1 y de q0 a q2, el estado $a|0\\rangle + b|1\\rangle$ se convierte en $a|000\\rangle + b|111\\rangle$. No son tres copias: tres copias serían $(a|0\\rangle + b|1\\rangle)$ tres veces, con ocho términos. Es un solo estado entrelazado que guarda la misma información repartida entre tres qubits.' },
            { type: 'p', text: 'Ahora, en lugar de mirar cada qubit, el código hace dos preguntas: «¿coinciden q0 y q1?» y «¿coinciden q1 y q2?». Esas respuestas se llaman <b>[[sindrome|síndrome]]</b>. Se obtienen con qubits auxiliares y CNOT, midiendo solo los auxiliares. La clave es que la respuesta es la misma en las dos ramas ($|000\\rangle$ y $|111\\rangle$ coinciden en todo), así que medirla no revela nada de $a$ ni de $b$ y no destruye la superposición (lección 3.14) [@nielsen2010].' },
            { type: 'widget', id: 'repetition-code', caption: 'Parte 1: el bloque se dibuja con valores 0 y 1 para ver los errores, pero el código solo usa las comprobaciones. En un qubit real el bloque estaría en a|000⟩ + b|111⟩ y cada error afectaría a las dos ramas a la vez. Parte 2: curvas de 1, 3, 5 y 7 copias con errores independientes.' },
            { type: 'p', text: 'Con un solo error, el síndrome señala al qubit culpable y una X lo arregla. Con dos, señala al qubit equivocado, y la «corrección» completa el error: es un <b>error lógico</b>. Por eso el código solo ayuda si los errores son raros.' },
          ],
        },
        {
          id: 'fase',
          title: 'Errores de fase y códigos reales',
          blocks: [
            { type: 'p', text: 'El código de repetición no ve los errores Z: un $-$ en la rama $|111\\rangle$ no cambia ninguna comprobación. Pero como H Z H = X (lección 3.11), basta con aplicar H a cada qubit para que los errores de fase se comporten como errores de bit y se puedan detectar igual. El código de Shor combina las dos protecciones con 9 qubits físicos por cada qubit protegido [@shor1995].' },
            { type: 'p', text: 'Los códigos más estudiados hoy, los <b>códigos de superficie</b>, colocan los qubits en una rejilla y solo necesitan compuertas entre vecinos, algo que el hardware superconductor puede hacer [@fowler2012]. En 2024, un experimento mostró que al pasar de una rejilla de 5 × 5 a una de 7 × 7 el error lógico se reducía a menos de la mitad: más qubits, menos errores [@google2025].' },
          ],
        },
        {
          id: 'logico',
          title: 'Qubits lógicos y umbral',
          blocks: [
            { type: 'p', text: 'Un <b>[[qubit-logico|qubit lógico]]</b> es un qubit protegido, construido con muchos <b>qubits físicos</b> que se comprueban sin parar. Las comprobaciones producen un flujo de síndromes que una computadora clásica debe interpretar en tiempo real para decidir las correcciones (lección 2.5).' },
            { type: 'list', items: [
              '<b>[[umbral|Umbral]].</b> Repetir solo compensa si el error de cada qubit está por debajo de un valor crítico. Por debajo, más qubits dan menos errores lógicos; por encima, más qubits empeoran las cosas. En el simulador, el umbral del código de repetición es del 50 %; en los códigos de superficie, que también deben resistir errores de fase y comprobaciones imperfectas, ronda el 1 % [@fowler2012].',
              '<b>Coste.</b> Un qubit lógico útil puede necesitar cientos o miles de qubits físicos, según el error de los físicos y el algoritmo [@fowler2012]. Por eso «1000 qubits» en un anuncio no significa 1000 qubits lógicos (lección 2.6).',
            ] },
            { type: 'callout', kind: 'note', status: 'emergente', title: 'Dónde estamos', text: 'Ya se han demostrado qubits lógicos que mejoran al crecer el código y que duran más que los mejores qubits físicos del chip [@google2025]. Pasar de unos pocos qubits lógicos a los miles que necesitan los algoritmos más ambiciosos sigue siendo un reto de ingeniería abierto.' },
          ],
        },
        {
          id: 'mitigacion',
          title: 'Mientras tanto: mitigación de errores',
          blocks: [
            { type: 'p', text: 'Sin qubits suficientes para corregir, los equipos actuales (NISQ, lección 2.1) usan la <b>[[mitigacion-de-errores|mitigación de errores]]</b>: no se arreglan los errores durante la ejecución, sino que se estima, a partir de muchas ejecuciones, qué resultado se habría obtenido sin ellos [@temme2017]. Dos ejemplos:' },
            { type: 'list', items: [
              '<b>Corregir la lectura.</b> Se mide cuántas veces se lee mal cada estado conocido y se corrigen los histogramas con esas proporciones.',
              '<b>Extrapolar a ruido cero.</b> Se ejecuta el circuito con el ruido amplificado a propósito (por ejemplo, alargando los pulsos) y se extrapola cómo sería el resultado con ruido nulo.',
            ] },
            { type: 'table', head: ['', 'Corrección', 'Mitigación'], rows: [
              ['Qué hace', 'Detecta y arregla errores durante la ejecución', 'Estima el resultado ideal a partir de resultados ruidosos'],
              ['Qué cuesta', 'Muchos qubits físicos por cada lógico', 'Muchas más ejecuciones (shots)'],
              ['Hasta dónde llega', 'En principio, circuitos tan largos como se quiera', 'Circuitos cortos; el coste crece muy deprisa con el tamaño'],
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Cuánto reduce el error un código de repetición.',
      sections: [
        {
          id: 'error-logico',
          title: 'Error lógico con tres copias',
          key: 'Con tres copias, el bloque falla si se equivocan dos o tres. Si cada qubit falla con probabilidad p, eso ocurre con probabilidad 3p² − 2p³, mucho menor que p cuando p es pequeño.',
          blocks: [
            { type: 'math', tex: 'P_{\\text{lógico}} = 3p^2(1-p) + p^3 = 3p^2 - 2p^3' },
            { type: 'p', text: 'Ejemplo: con $p = 1\\ \\%$, $P_{\\text{lógico}} = 3 \\cdot 0{,}0001 - 2 \\cdot 0{,}000001 \\approx 0{,}03\\ \\%$: unas 33 veces menos errores. Con $p = 50\\ \\%$, $P_{\\text{lógico}} = 50\\ \\%$: repetir no ayuda. Ese es el umbral de este código.' },
            { deep: true, type: 'p', text: 'Con $d$ copias ($d$ impar), el bloque falla si se equivocan más de $d/2$: $P_{\\text{lógico}} = \\sum_{k > d/2} \\binom{d}{k} p^k (1-p)^{d-k}$. En los códigos de superficie de distancia $d$, el error lógico decrece aproximadamente como $(p / p_{\\text{umbral}})^{(d+1)/2}$: por debajo del umbral, cada aumento de $d$ multiplica la protección [@fowler2012].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'El síndrome y la corrección del código de repetición, y su error lógico.',
      sections: [
        {
          id: 'python-repeticion',
          title: 'Comprobar, corregir y contar',
          blocks: [
            { type: 'code', lang: 'python', file: 'repeticion.py', code: `from math import comb

def comprobaciones(q):
    return int(q[0] != q[1]), int(q[1] != q[2])

QUE_CORREGIR = {(0, 0): None, (1, 0): 0, (1, 1): 1, (0, 1): 2}

def corregir(q):
    k = QUE_CORREGIR[comprobaciones(q)]
    if k is not None:
        q[k] = 1 - q[k]
    return q

print(corregir([0, 1, 0]))   # un error en q1: se corrige
print(corregir([1, 1, 0]))   # dos errores sobre 000: se «corrige» hacia 111

def error_logico(p, copias):
    """El bloque falla si se equivocan más de la mitad de las copias."""
    total = 0
    for k in range(copias // 2 + 1, copias + 1):
        total += comb(copias, k) * p**k * (1 - p) ** (copias - k)
    return total

for p in [0.01, 0.05, 0.2, 0.5]:
    fila = [f"{error_logico(p, d):.1e}" for d in (1, 3, 5, 7)]
    print(f"p = {p:<4}  con 1, 3, 5 y 7 copias:", "  ".join(fila))`,
            output: `[0, 0, 0]
[1, 1, 1]
p = 0.01  con 1, 3, 5 y 7 copias: 1.0e-02  3.0e-04  9.9e-06  3.4e-07
p = 0.05  con 1, 3, 5 y 7 copias: 5.0e-02  7.3e-03  1.2e-03  1.9e-04
p = 0.2   con 1, 3, 5 y 7 copias: 2.0e-01  1.0e-01  5.8e-02  3.3e-02
p = 0.5   con 1, 3, 5 y 7 copias: 5.0e-01  5.0e-01  5.0e-01  5.0e-01` },
            { type: 'list', items: [
              '<b><code>corregir</code></b> nunca mira el valor guardado: solo usa las comprobaciones, como haría el código cuántico.',
              '<b><code>comb(n, k)</code></b> cuenta de cuántas formas pueden fallar k de las n copias.',
              '<b>La última fila es el umbral:</b> con p = 0,5, añadir copias no mejora nada. Por debajo, cada par de copias extra divide el error.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Para proteger un qubit basta con hacer copias de seguridad».', reality: 'Un estado desconocido no se puede copiar [@wootters1982]. Los códigos reparten la información en un estado entrelazado.' },
    { myth: '«Corregir errores obliga a medir los datos».', reality: 'Se miden solo comprobaciones (síndromes) que no revelan el estado protegido, así que la superposición se conserva.' },
    { myth: '«Con corrección de errores, cada qubit del chip es un qubit perfecto».', reality: 'Hacen falta muchos qubits físicos por cada lógico, y solo funciona si el error físico está por debajo del umbral [@fowler2012].' },
    { myth: '«La mitigación de errores es una corrección de errores más barata».', reality: 'No corrige nada durante la ejecución: estima el resultado ideal, a costa de muchos más shots, y solo sirve para circuitos cortos [@temme2017].' },
  ],

  summary: [
    'No se puede copiar un estado desconocido [@wootters1982; @dieks1982] ni medirlo sin cambiarlo; aun así, la información cuántica se puede proteger [@shor1995].',
    'El código de repetición reparte el estado en a|000⟩ + b|111⟩ y detecta errores con comprobaciones de paridad que no revelan a ni b.',
    'Un qubit lógico se construye con muchos qubits físicos; solo compensa por debajo del umbral, cercano al 1 % en los códigos de superficie [@fowler2012; @google2025].',
    'La mitigación estima el resultado sin ruido a partir de muchas ejecuciones; es la técnica que se usa hoy en los equipos NISQ [@temme2017].',
  ],

  exercises: [
    { level: 'comprender', question: 'Un bloque que guardaba 000 sufre errores en q0 y q2. ¿Qué dicen las comprobaciones y qué hace la corrección?', answer: 'El bloque es 101. «¿q0 = q1?»: no. «¿q1 = q2?»: no. El síndrome señala a q1, que se invierte: 111. Es un error lógico.' },
    { level: 'comprender', question: '¿Por qué el estado $a|000\\rangle + b|111\\rangle$ no contradice el teorema de no clonación?', answer: 'Porque no son tres copias de $a|0\\rangle + b|1\\rangle$, que darían ocho términos. Es un único estado entrelazado: medir cualquiera de los tres qubits daría el mismo resultado que los otros dos, algo que no ocurriría con tres copias independientes.' },
    { level: 'matematico', question: 'Si cada qubit falla con un 2 %, ¿cuál es el error lógico con tres copias?', answer: '$3 \\cdot 0{,}02^2 - 2 \\cdot 0{,}02^3 = 0{,}0012 - 0{,}000016 \\approx 0{,}12\\ \\%$, unas 17 veces menos que sin proteger.' },
    { level: 'implementar', question: 'Simula 100 000 bloques de 3 qubits con p = 0,1 (sorteando cada error con <code>random.random() &lt; p</code>) y compara la fracción de bloques que fallan con <code>error_logico(0.1, 3)</code>.', answer: '<pre><code class="language-python">import random\n\nfallos = 0\nfor _ in range(100_000):\n    errores = sum(random.random() &lt; 0.1 for _ in range(3))\n    if errores &gt;= 2:\n        fallos += 1\nprint(fallos / 100_000, error_logico(0.1, 3))</code></pre>La simulación da un valor cercano a 0,028, el de la fórmula.' },
  ],

  references: [
    { key: 'wootters1982', use: 'Teorema de no clonación.' },
    { key: 'dieks1982', use: 'Teorema de no clonación (resultado independiente).' },
    { key: 'shor1995', use: 'Primer código de corrección de errores cuántico (9 qubits).' },
    { key: 'nielsen2010', use: 'Código de repetición y medición del síndrome.' },
    { key: 'fowler2012', use: 'Códigos de superficie: umbral cercano al 1 %, escalado del error lógico y coste en qubits físicos.' },
    { key: 'google2025', use: 'Corrección de errores por debajo del umbral en 2024.' },
    { key: 'temme2017', use: 'Mitigación de errores: extrapolación a ruido cero.' },
  ],

  related: ['el-qubit', 'ruido-decoherencia', 'compuertas-multiqubit', 'medicion-cuantica', 'ventajas-y-limitaciones'],
  next: 'hardware-cuantico',
};
