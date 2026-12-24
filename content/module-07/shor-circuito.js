// Lección 7.10 — Circuito, QFT, estimación de fase y procesamiento clásico
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 (2026-12-24). El simulador usa
// src/utils/algorithms.js (distribución exacta del registro de conteo). Se apoya en la QFT (7.3),
// la estimación de fase (7.4) y la reducción de la factorización al orden (7.9).

export default {
  id: 'shor-circuito',
  title: 'Circuito, QFT, estimación de fase y procesamiento clásico',
  lede: 'La parte cuántica del algoritmo de Shor es una estimación de fase de la compuerta «multiplicar por a módulo N». El resultado medido es, aproximadamente, una fracción s/r con el período r en el denominador. Un procedimiento clásico de hace siglos, las fracciones continuas, recupera r. Esta lección recorre el algoritmo completo con N = 15.',
  updated: '2026-12-24',
  essentials: [
    'La compuerta U multiplica el registro de trabajo por a módulo N. Sus fases son s/r para s = 0, 1, …, r − 1: el período está en las fases.',
    'Empezando en |1⟩, la estimación de fase devuelve k con k/2^t ≈ s/r para un s al azar.',
    'Las fracciones continuas convierten k/2^t en la fracción más sencilla cercana, y su denominador es r (o un divisor de r, y entonces se repite).',
    'Con N = 15, a = 7 y t = 8 salen 0, 64, 128 y 192 con un 25 % cada uno: dos de cada cuatro ejecuciones dan r = 4 y los factores 3 y 5.',
  ],

  context: {
    learn: 'Cómo es el circuito de Shor, por qué es una estimación de fase, cómo se procesa el resultado con fracciones continuas, un ejemplo completo con N = 15 y qué simplifica una implementación educativa.',
    why: 'Shor es el ejemplo más claro de algoritmo híbrido: una parte cuántica muy específica envuelta en cálculo clásico. Ver cada pieza funcionando quita la magia y deja ver dónde está el coste.',
    previous: 'En [[>estimacion-fase|la lección 7.4]] vimos la estimación de fase, y en [[>shor-periodo|la 7.9]], que conocer el período da los factores.',
    next: 'La lección 7.11 estima cuántos recursos necesita Shor para números de tamaño real y qué implica para RSA.',
  },

  objectives: [
    'Describir los registros y las compuertas del circuito de Shor.',
    'Explicar por qué el resultado medido se acerca a s/r.',
    'Recuperar r con fracciones continuas y decidir cuándo hay que repetir.',
    'Ejecutar el algoritmo completo para N = 15 en Python puro y en Qiskit, y explicar qué simplifica esa implementación.',
  ],

  prerequisites: { lessons: ['shor-periodo', 'estimacion-fase'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'El <b>[[algoritmo-de-shor|algoritmo de Shor]]</b> sigue el esquema de la lección 7.9: elegir a, encontrar el período r de $a^x \\bmod N$ y calcular dos mcd. Solo el segundo paso es cuántico, y consiste en una estimación de fase [@shor1997; @cleve1998].' },
  ],

  levels: {
    comprender: {
      intro: 'El circuito, el procesamiento clásico y el ejemplo completo.',
      sections: [
        {
          id: 'circuito',
          title: 'El circuito',
          blocks: [
            { type: 'list', ordered: true, items: [
              '<b>Dos registros.</b> Uno de conteo, con t qubits (unos 2n para un N de n bits), en superposición con H; y uno de trabajo, con n qubits, en el estado |1⟩.',
              '<b>Potencias controladas.</b> El qubit de conteo j controla «multiplicar el registro de trabajo por $a^{2^j}$ módulo N». Los números $a^{2^j} \\bmod N$ se calculan antes, clásicamente, elevando al cuadrado. Al terminar, el estado es la superposición de todos los $|x\\rangle|a^x \\bmod N\\rangle$: el registro de trabajo es periódico en x, con período r.',
              '<b>QFT inversa</b> sobre el registro de conteo, que convierte la periodicidad en picos (lección 7.3).',
              '<b>Medición</b> del registro de conteo: un número k de t bits.',
            ] },
            { type: 'callout', kind: 'note', title: 'Dos formas de verlo', text: 'Como período: el registro de conteo queda en una superposición periódica, y la QFT revela el período. Como estimación de fase: la compuerta «multiplicar por a» tiene autovectores con fases s/r, y el estado |1⟩ es una mezcla a partes iguales de todos ellos; la estimación de fase mide una de esas fases al azar. Las dos descripciones son la misma cuenta.' },
          ],
        },
        {
          id: 'clasico',
          title: 'Del resultado medido al período',
          blocks: [
            { type: 'p', text: 'El resultado k cumple $k/2^t \\approx s/r$, con s desconocido. Para recuperar r se usan las <b>[[fracciones-continuas|fracciones continuas]]</b>: un procedimiento, emparentado con el algoritmo de Euclides, que da las mejores aproximaciones de un número por fracciones de denominador pequeño. Se toma la fracción con denominador menor que N y se comprueba si $a^r \\bmod N = 1$.' },
            { type: 'list', items: [
              '<b>k = 64 con t = 8</b>: 64/256 = 1/4, r = 4. Se comprueba: $7^4 \\bmod 15 = 1$ ✓. Y la lección 7.9 da los factores 3 y 5.',
              '<b>k = 128</b>: 128/256 = 1/2. El denominador 2 no es el período: $7^2 \\bmod 15 = 4$. Aquí s = 2 y r = 4 comparten un factor, y la fracción se simplificó. Se repite el circuito.',
              '<b>k = 0</b>: s = 0, no da información. Se repite.',
            ] },
            { type: 'widget', id: 'shor-sim', caption: 'Elige N, a y el número de qubits de conteo. Cada ejecución mide un k al azar según la distribución exacta, y la parte clásica intenta convertirlo en el período y los factores. Semilla fija.' },
            { type: 'p', text: 'Con N = 21 y a = 2, el período es 6 y no divide a $2^t$: los picos ya no son exactos, sino que se concentran alrededor de los múltiplos de $2^t/6$. Las fracciones continuas siguen funcionando, porque la aproximación es suficientemente buena si t es del orden de 2n [@shor1997].' },
          ],
        },
        {
          id: 'educativo',
          title: 'Qué simplifica una implementación educativa',
          blocks: [
            { type: 'p', text: 'En la versión de Qiskit de esta lección, la compuerta «multiplicar por $a^{2^j}$ módulo 15» se construye escribiendo su matriz de 16 × 16 a partir de la tabla de multiplicar módulo 15. Funciona y produce los resultados correctos, pero no escala: para N de 2048 bits la matriz tendría $2^{2048}$ filas. Un circuito real de Shor implementa la multiplicación modular con compuertas de sumadores, como un circuito aritmético clásico reversible (lección 1.6), con unos 2n + 3 qubits en los diseños más ajustados [@beauregard2003].' },
            { type: 'callout', kind: 'warning', title: 'Cuidado con las demostraciones «compiladas»', text: 'Varias demostraciones experimentales simplificaron el circuito usando la respuesta (los factores) para elegir qué compuertas poner. Una crítica de 2013 mostró que, con esas simplificaciones, cualquier número se podría «factorizar» con un circuito trivial, así que no demuestran la capacidad de factorizar [@smolin2013]. Las factorizaciones de 15 (2001) y de 21 (2012) son pruebas de concepto con circuitos de este tipo [@vandersypen2001; @martinlopez2012].' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Los autovectores de la multiplicación modular.',
      sections: [
        {
          id: 'autovectores',
          title: 'Por qué las fases son s/r',
          key: 'La compuerta U recorre el ciclo 1 → a → a² → … → a^(r−1) → 1. Los estados que reparten ese ciclo con fases que giran s/r de vuelta en cada paso son sus autovectores, con fase s/r. Y |1⟩ es la suma de todos ellos.',
          blocks: [
            { type: 'math', tex: '|u_s\\rangle = \\frac{1}{\\sqrt r}\\sum_{x=0}^{r-1} e^{-2\\pi i\\, s x/r}\\,|a^x \\bmod N\\rangle, \\qquad U|u_s\\rangle = e^{2\\pi i\\, s/r}|u_s\\rangle, \\qquad |1\\rangle = \\frac{1}{\\sqrt r}\\sum_{s=0}^{r-1}|u_s\\rangle' },
            { type: 'p', text: 'Ejemplo con N = 15, a = 7: el ciclo es 1 → 7 → 4 → 13 → 1, así que r = 4 y las fases posibles son 0, 1/4, 1/2 y 3/4. Con t = 8, la estimación de fase da exactamente $k = 256\\cdot s/4$: 0, 64, 128 o 192, cada uno con probabilidad 1/4, que es lo que muestran el simulador, el programa en Python y Qiskit.' },
            { deep: true, type: 'p', text: 'Las fracciones continuas de $k/2^t$ se calculan con el algoritmo de Euclides: $k/2^t = c_0 + 1/(c_1 + 1/(c_2 + \\cdots))$, y cortando en cada paso se obtienen los convergentes. Si $|k/2^t - s/r| \\le 1/(2r^2)$, la fracción s/r es uno de los convergentes; con $2^t \\ge N^2$ esto se cumple para el resultado más probable. Si mcd(s, r) > 1, el convergente da un divisor de r; repitiendo el circuito y tomando el mínimo común múltiplo de los denominadores obtenidos se recupera r con pocas repeticiones. En Python, <code>Fraction(k, 2**t).limit_denominator(N - 1)</code> hace este cálculo [@nielsen2010; @shor1997].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Shor completo para N = 15, en Python puro y en Qiskit.',
      sections: [
        {
          id: 'python-shor',
          title: 'Simular el registro de conteo y procesar',
          blocks: [
            { type: 'code', lang: 'python', file: 'shor.py', code: `import cmath
import random
from fractions import Fraction
from math import gcd
random.seed(5)

N, a, t = 15, 7, 8
M = 2 ** t
# 1) Conteo en superposición y U^x: el estado es Σ_x |x⟩|a^x mod N⟩ / √M.
#    Agrupamos las x según el valor que dejan en el registro de trabajo.
grupos = {}
for x in range(M):
    grupos.setdefault(pow(a, x, N), []).append(x)
# 2) QFT inversa del registro de conteo y probabilidad de cada resultado k.
prob = [0.0] * M
for xs in grupos.values():
    for k in range(M):
        amp = sum(cmath.exp(-2j * cmath.pi * x * k / M) for x in xs) / M
        prob[k] += abs(amp) ** 2
print("resultados posibles:", {k: round(p, 3) for k, p in enumerate(prob) if p > 0.001})

# 3) Medir y procesar clásicamente con fracciones continuas.
for intento in range(1, 5):
    k = random.choices(range(M), weights=prob)[0]
    r = Fraction(k, M).limit_denominator(N - 1).denominator
    if pow(a, r, N) != 1:
        print(f"intento {intento}: k = {k:3}, k/{M} = {Fraction(k, M)}, r = {r} no cumple a^r ≡ 1: repetir")
    elif r % 2 == 0 and pow(a, r // 2, N) != N - 1:
        m = pow(a, r // 2, N)
        print(f"intento {intento}: k = {k:3}, k/{M} = {Fraction(k, M)}, r = {r} → factores {gcd(m - 1, N)} y {gcd(m + 1, N)}")
    else:
        print(f"intento {intento}: k = {k:3}, r = {r} no sirve: probar otro a")`,
            output: `resultados posibles: {0: 0.25, 64: 0.25, 128: 0.25, 192: 0.25}
intento 1: k = 128, k/256 = 1/2, r = 2 no cumple a^r ≡ 1: repetir
intento 2: k = 128, k/256 = 1/2, r = 2 no cumple a^r ≡ 1: repetir
intento 3: k = 192, k/256 = 3/4, r = 4 → factores 3 y 5
intento 4: k = 192, k/256 = 3/4, r = 4 → factores 3 y 5` },
            { type: 'list', items: [
              '<b>Los grupos</b> son las x que dejan el mismo valor en el registro de trabajo (1, 7, 4 o 13). Medir ese registro, o no medirlo, da la misma distribución para el de conteo: por eso se puede calcular grupo a grupo.',
              '<b>Este programa conoce los valores $a^x \\bmod N$</b> para todas las x: es una simulación clásica, que sirve para ver los números, no para factorizar más deprisa.',
              '<b>Dos de los cuatro resultados posibles</b> (64 y 192) dan r directamente; los otros dos obligan a repetir.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">import numpy as np
from fractions import Fraction
from math import gcd
from qiskit import QuantumCircuit
from qiskit.circuit.library import QFTGate, UnitaryGate
from qiskit.primitives import StatevectorSampler

N, a, t = 15, 7, 8

def multiplicar(a, N, potencia):  # U|y⟩ = |a^potencia · y mod N⟩ como matriz de 16×16
    m = pow(a, potencia, N)
    U = np.zeros((16, 16))
    for y in range(16):
        U[m * y % N if y &lt; N else y, y] = 1
    return UnitaryGate(U, label=f"×{m}")

qc = QuantumCircuit(t + 4, t)
qc.x(t)                                       # registro de trabajo en |1⟩
qc.h(range(t))
for j in range(t):
    qc.append(multiplicar(a, N, 2 ** j).control(1), [j] + list(range(t, t + 4)))
qc.append(QFTGate(t).inverse(), range(t))
qc.measure(range(t), range(t))

counts = StatevectorSampler(seed=5).run([qc], shots=1000).result()[0].data.c.get_counts()
for cadena, veces in sorted(counts.items()):
    k = int(cadena, 2)
    r = Fraction(k, 2 ** t).limit_denominator(N - 1).denominator
    nota = f"factores {gcd(a ** (r // 2) - 1, N)} y {gcd(a ** (r // 2) + 1, N)}" if pow(a, r, N) == 1 and r % 2 == 0 else "repetir"
    print(f"{cadena} (k = {k:3}) {veces:4} veces → r = {r}: {nota}")</code></pre>Salida con Qiskit 2.6.3:<pre><samp>00000000 (k =   0)  267 veces → r = 1: repetir
01000000 (k =  64)  254 veces → r = 4: factores 3 y 5
10000000 (k = 128)  231 veces → r = 2: repetir
11000000 (k = 192)  248 veces → r = 4: factores 3 y 5</samp></pre><code>UnitaryGate</code> crea una compuerta a partir de una matriz unitaria, y <code>.control(1)</code> le añade un qubit de control. La matriz es una permutación de los 16 estados del registro de trabajo: el valor 15, que cabe en 4 bits pero no es un resto módulo 15, se deja igual. Es la simplificación de la que habla la lección: escribir la matriz exige conocer toda la tabla de multiplicar módulo N [@qiskit-unitarygate; @qiskit-qftgate; @qiskit-primitives].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«El circuito de Shor da los factores directamente».', reality: 'Da un número k al azar relacionado con el período. Los factores salen después, con fracciones continuas y mcd, en una computadora clásica.' },
    { myth: '«Cada ejecución del circuito funciona».', reality: 'Algunos resultados (s = 0, o s con factores comunes con r) obligan a repetir; y algunos a no sirven. Con pocas repeticiones se tiene éxito con alta probabilidad [@nielsen2010].' },
    { myth: '«Las demostraciones con 15 y 21 prueban que el algoritmo escala».', reality: 'Usaron circuitos simplificados con la respuesta conocida; no demuestran la capacidad de factorizar [@smolin2013].' },
  ],

  summary: [
    'Shor estima la fase de U|y⟩ = |a·y mod N⟩, cuyas fases son s/r [@shor1997; @cleve1998].',
    'El circuito: conteo en superposición, potencias controladas, QFT inversa y medición.',
    'Las fracciones continuas convierten k/2^t en s/r; si el denominador no cumple a^r ≡ 1, se repite.',
    'Con N = 15 y a = 7, la mitad de las ejecuciones dan r = 4 y los factores 3 y 5. Las implementaciones educativas construyen U con su matriz, lo que no escala [@beauregard2003; @smolin2013].',
  ],

  exercises: [
    { level: 'comprender', question: 'Con N = 15, a = 7 y t = 8, ¿qué probabilidad hay de obtener r = 4 en una sola ejecución?', answer: '1/2: salen 64 o 192 (s = 1 o 3, sin factores comunes con 4).' },
    { level: 'comprender', question: '¿Qué números se calculan clásicamente antes de construir el circuito?', answer: 'Las potencias $a^{2^j} \\bmod N$ para j = 0, …, t − 1, elevando al cuadrado repetidamente; cada una define una compuerta de multiplicación modular.' },
    { level: 'matematico', question: 'Con N = 21, a = 2 y t = 9, sale k = 85. Usa fracciones continuas para estimar r.', answer: '85/512 ≈ 0,166. Los convergentes son 0/1 y 1/6, así que r = 6. Se comprueba: $2^6 \\bmod 21 = 64 - 63 = 1$ ✓. Después, $2^3 = 8$: mcd(7, 21) = 7 y mcd(9, 21) = 3.' },
    { level: 'implementar', question: 'Cambia <code>shor.py</code> a a = 2. ¿Cambian los resultados posibles?', answer: 'No: el orden de 2 módulo 15 también es 4, así que salen 0, 64, 128 y 192 con un 25 % cada uno, y los factores son otra vez 3 y 5.' },
  ],

  references: [
    { key: 'shor1997', use: 'Algoritmo de Shor: búsqueda del orden y procesamiento con fracciones continuas.' },
    { key: 'cleve1998', use: 'Shor como estimación de fase.' },
    { key: 'nielsen2010', use: 'Autovectores de la multiplicación modular y análisis de fracciones continuas.' },
    { key: 'beauregard2003', use: 'Circuito de multiplicación modular con 2n + 3 qubits.' },
    { key: 'smolin2013', use: 'Crítica de las demostraciones simplificadas.' },
    { key: 'vandersypen2001', use: 'Factorización de 15 con RMN.' },
    { key: 'martinlopez2012', use: 'Factorización de 21 con fotones y reciclaje de qubits.' },
    { key: 'qiskit-unitarygate', use: 'Compuerta a partir de una matriz unitaria.' },
    { key: 'qiskit-qftgate', use: 'QFT inversa.' },
    { key: 'qiskit-primitives', use: 'Ejecución con StatevectorSampler.' },
  ],

  related: ['shor-periodo', 'estimacion-fase', 'qft', 'shor-recursos-rsa', 'shor-motivacion'],
  next: 'shor-recursos-rsa',
};
