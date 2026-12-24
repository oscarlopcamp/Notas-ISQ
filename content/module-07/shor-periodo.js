// Lección 7.9 — Búsqueda de período y aritmética modular
// Salida de código obtenida con CPython 3.14 (2026-12-24). El simulador usa src/utils/algorithms.js.
// Se apoya en la aritmética modular (1.2), la factorización (7.8) y la QFT (7.3). Todo lo de
// esta lección es clásico: la parte cuántica llega en la 7.10.

export default {
  id: 'shor-periodo',
  title: 'Búsqueda de período y aritmética modular',
  lede: 'El algoritmo de Shor no ataca la factorización de frente. Elige un número a al azar y calcula las potencias de a en la aritmética del reloj de N: 1, a, a², a³… La sucesión se repite, y si se conoce su período, unas cuentas sencillas dan los factores de N. Encontrar ese período es lo único que necesita una computadora cuántica.',
  updated: '2026-12-24',
  essentials: [
    'En aritmética modular, a^x mod N es el resto de dividir a^x entre N. La sucesión a^0, a^1, a^2… mod N se repite con un período r, el orden de a.',
    'Si r es par y a^(r/2) no es N − 1, los números mcd(a^(r/2) − 1, N) y mcd(a^(r/2) + 1, N) son factores de N.',
    'El mcd se calcula deprisa con el algoritmo de Euclides. Lo difícil es encontrar r: clásicamente no se conoce un método eficiente. El período es justo lo que la QFT sabe detectar.',
  ],

  context: {
    learn: 'Qué es la aritmética modular, qué es el orden de un número módulo N, cómo el orden da los factores y por qué esta reducción convierte la factorización en un problema de período.',
    why: 'Es el corazón de Shor y la parte que se puede entender entera con lápiz y papel. Explica por qué el algoritmo es probabilístico (a veces el a elegido no sirve) y qué tiene que hacer exactamente el circuito cuántico.',
    previous: 'En [[>sistema-binario|la lección 1.2]] vimos la aritmética modular en los desbordamientos; en [[>shor-motivacion|la 7.8]], por qué factorizar es difícil; y en [[>qft|la 7.3]], que la QFT revela períodos.',
    next: 'La lección 7.10 construye la parte cuántica: una estimación de fase que encuentra r, y el procesamiento clásico que convierte el resultado medido en r.',
  },

  objectives: [
    'Calcular potencias módulo N y el orden de un número.',
    'Aplicar la reducción de Shor: del orden r a los factores de N.',
    'Identificar los dos casos en que un a no sirve.',
    'Explicar por qué encontrar el orden es la parte difícil.',
  ],

  prerequisites: { lessons: ['shor-motivacion', 'qft'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En un reloj de 12 horas, 9 + 5 son las 2: se cuenta y, al llegar a 12, se vuelve a 0. Eso es la <b>aritmética modular</b>: «$14 \\bmod 12 = 2$» es el resto de dividir 14 entre 12. La lección 1.2 la encontró en los registros de ancho fijo, que «dan la vuelta» al desbordarse. Shor la usa con multiplicaciones [@shor1997].' },
  ],

  levels: {
    comprender: {
      intro: 'Potencias que se repiten, la reducción y cuándo falla.',
      sections: [
        {
          id: 'orden',
          title: 'Potencias que se repiten',
          blocks: [
            { type: 'p', text: 'Tomemos N = 15 y a = 7, y calculemos las potencias de 7 módulo 15: $7^0 = 1$; $7^1 = 7$; $7^2 = 49$, que módulo 15 es 4; $7^3 = 7 \\cdot 4 = 28$, que es 13; $7^4 = 7 \\cdot 13 = 91$, que es 1. Y vuelta a empezar: 1, 7, 4, 13, 1, 7, 4, 13… La sucesión es periódica con período 4. Ese período se llama <b>[[orden-modular|orden]]</b> de 7 módulo 15.' },
            { type: 'p', text: 'Siempre que a y N no tengan factores comunes, la sucesión vuelve a 1 y se repite. Si los tienen, el máximo común divisor (mcd) de a y N ya es un factor de N, y se ha tenido suerte sin hacer nada más.' },
          ],
        },
        {
          id: 'reduccion',
          title: 'Del período a los factores',
          blocks: [
            { type: 'p', text: 'Si r es par, $a^r - 1 = (a^{r/2} - 1)(a^{r/2} + 1)$, y como $a^r \\bmod N = 1$, ese producto es un múltiplo de N. Si ninguno de los dos factores es múltiplo de N por sí solo, cada uno comparte con N una parte de sus factores. El mcd la extrae. Con N = 15, a = 7 y r = 4: $7^2 \\bmod 15 = 4$, y mcd(3, 15) = 3, mcd(5, 15) = 5.' },
            { type: 'list', ordered: true, items: [
              'Elegir a al azar entre 2 y N − 1. Si mcd(a, N) > 1, ya hay un factor.',
              'Encontrar el orden r de a módulo N. <b>Es el único paso difícil</b>, y el que hace la computadora cuántica.',
              'Si r es impar, o si $a^{r/2} \\bmod N = N - 1$ (es decir, −1), este a no sirve: volver al paso 1.',
              'Si no, mcd($a^{r/2}$ − 1, N) y mcd($a^{r/2}$ + 1, N) son factores de N.',
            ] },
            { type: 'widget', id: 'order-finding', caption: 'Elige N y a. Las casillas resaltadas son las potencias que valen 1: la distancia entre ellas es el período. Debajo, la reducción paso a paso.' },
            { type: 'p', text: 'Para un N impar que no sea potencia de un primo, al menos la mitad de los a sin factores comunes con N funcionan, así que basta con unos pocos intentos [@nielsen2010]. Los dos pasos que no son el 2 son rápidos incluso con números enormes: las potencias módulo N se calculan elevando al cuadrado repetidamente, y el mcd, con el algoritmo de Euclides, que tiene más de 2000 años.' },
          ],
        },
        {
          id: 'dificil',
          title: 'Por qué encontrar el período es difícil',
          blocks: [
            { type: 'p', text: 'Para N = 15, el período se ve a simple vista. Pero el orden puede ser casi tan grande como N: para una clave de 2048 bits, del orden de $2^{2048}$. Calcular las potencias una a una hasta volver a 1 es tan lento como la fuerza bruta, y no se conoce ningún método clásico eficiente para encontrar el orden. De hecho, encontrar el orden es al menos tan difícil como factorizar: si se supiera hacerlo deprisa, la reducción de esta lección factorizaría deprisa.' },
            { type: 'callout', kind: 'note', title: 'Lo que aporta lo cuántico', text: 'Un registro en superposición puede contener todas las x a la vez, y un circuito puede calcular $a^x \\bmod N$ para todas ellas en una sola pasada. El resultado es un estado periódico, con período r, y la QFT de la lección 7.3 convierte la periodicidad en picos que se pueden medir. La lección 7.10 lo hace formalmente con estimación de fase.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Por qué el mcd da los factores.',
      sections: [
        {
          id: 'prueba',
          title: 'El argumento de la diferencia de cuadrados',
          key: 'Si x = a^(r/2) cumple x² ≡ 1 pero x ≢ ±1 (mod N), entonces N divide a (x − 1)(x + 1) sin dividir a ninguno de los dos: cada factor de N se reparte entre x − 1 y x + 1, y el mcd los separa.',
          blocks: [
            { type: 'math', tex: 'a^r \\equiv 1 \\pmod N \\;\\Rightarrow\\; N \\mid (a^{r/2} - 1)(a^{r/2} + 1)' },
            { type: 'p', text: 'Ejemplo con N = 21 y a = 2: las potencias son 1, 2, 4, 8, 16, 11, 1, así que r = 6. $2^3 = 8$, y mcd(7, 21) = 7, mcd(9, 21) = 3. Con a = 4, en cambio, la sucesión es 1, 4, 16, 1: r = 3 es impar y ese a no sirve. Con a = 5, r = 6 pero $5^3 \\bmod 21 = 20 = 21 - 1$: tampoco sirve.' },
            { deep: true, type: 'p', text: '$x - 1$ no es múltiplo de N porque r es el menor exponente con $a^r \\equiv 1$, así que $a^{r/2} \\not\\equiv 1$; y $x + 1$ no lo es por la condición $a^{r/2} \\not\\equiv -1$. Como N divide al producto sin dividir a ninguno de los factores, mcd(x − 1, N) es un divisor de N distinto de 1 y de N. Que al menos la mitad de los a funcionen se deduce del teorema chino del resto: si $N = p_1^{e_1}\\cdots p_m^{e_m}$ con m ≥ 2 primos impares distintos, la probabilidad de fallo es como mucho $1/2^{m-1}$ [@nielsen2010; @shor1997].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'La reducción completa para N = 15, sin nada cuántico.',
      sections: [
        {
          id: 'python-periodo',
          title: 'Todos los a para N = 15',
          blocks: [
            { type: 'code', lang: 'python', file: 'periodo.py', code: `from math import gcd

def orden(a, N):                   # menor r > 0 con a^r mod N = 1
    r, v = 1, a % N
    while v != 1:
        v = v * a % N
        r += 1
    return r

N = 15
for a in range(2, N):
    if gcd(a, N) != 1:
        print(f"a = {a:2}: mcd(a, N) = {gcd(a, N)}, ¡un factor por suerte!")
        continue
    r = orden(a, N)
    potencias = [pow(a, x, N) for x in range(r + 1)]
    if r % 2 == 1 or pow(a, r // 2, N) == N - 1:
        print(f"a = {a:2}: r = {r} {potencias} → no sirve, probar otro a")
    else:
        m = pow(a, r // 2, N)
        print(f"a = {a:2}: r = {r} {potencias} → mcd({m} - 1, {N}) = {gcd(m - 1, N)}, mcd({m} + 1, {N}) = {gcd(m + 1, N)}")`,
            output: `a =  2: r = 4 [1, 2, 4, 8, 1] → mcd(4 - 1, 15) = 3, mcd(4 + 1, 15) = 5
a =  3: mcd(a, N) = 3, ¡un factor por suerte!
a =  4: r = 2 [1, 4, 1] → mcd(4 - 1, 15) = 3, mcd(4 + 1, 15) = 5
a =  5: mcd(a, N) = 5, ¡un factor por suerte!
a =  6: mcd(a, N) = 3, ¡un factor por suerte!
a =  7: r = 4 [1, 7, 4, 13, 1] → mcd(4 - 1, 15) = 3, mcd(4 + 1, 15) = 5
a =  8: r = 4 [1, 8, 4, 2, 1] → mcd(4 - 1, 15) = 3, mcd(4 + 1, 15) = 5
a =  9: mcd(a, N) = 3, ¡un factor por suerte!
a = 10: mcd(a, N) = 5, ¡un factor por suerte!
a = 11: r = 2 [1, 11, 1] → mcd(11 - 1, 15) = 5, mcd(11 + 1, 15) = 3
a = 12: mcd(a, N) = 3, ¡un factor por suerte!
a = 13: r = 4 [1, 13, 4, 7, 1] → mcd(4 - 1, 15) = 3, mcd(4 + 1, 15) = 5
a = 14: r = 2 [1, 14, 1] → no sirve, probar otro a` },
            { type: 'list', items: [
              '<b><code>pow(a, x, N)</code></b> calcula $a^x \\bmod N$ sin construir el número $a^x$ entero, y <b><code>gcd</code></b> aplica el algoritmo de Euclides.',
              '<b><code>orden</code> es el paso lento</b>: con N de 2048 bits, el bucle podría dar del orden de $2^{2048}$ vueltas. Es justo lo que sustituye el circuito de la lección 7.10.',
              '<b>Solo a = 14 falla</b>: $14 \\equiv -1$, y su cuadrado da 1 de forma trivial.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Shor prueba todos los divisores en paralelo».', reality: 'No busca divisores: busca el período de a^x mod N con interferencia, y los factores salen después con cálculos clásicos.' },
    { myth: '«Cualquier a sirve».', reality: 'Falla si el período es impar o si a^(r/2) ≡ −1; entonces se elige otro a. Al menos la mitad funcionan [@nielsen2010].' },
    { myth: '«Encontrar el período es fácil: basta con calcular potencias».', reality: 'El período puede ser casi tan grande como N; calcular potencias una a una es fuerza bruta.' },
  ],

  summary: [
    'a^x mod N es periódico con período r, el orden de a módulo N.',
    'Si r es par y a^(r/2) ≢ −1, mcd(a^(r/2) ± 1, N) da factores de N [@shor1997].',
    'Si el a elegido no sirve, se elige otro: al menos la mitad funcionan [@nielsen2010].',
    'El único paso difícil es encontrar r; es lo que hace la computadora cuántica.',
  ],

  exercises: [
    { level: 'comprender', question: 'Calcula las potencias de 2 módulo 15. ¿Cuál es el orden?', answer: '1, 2, 4, 8, 16 mod 15 = 1: el orden es 4.' },
    { level: 'comprender', question: 'Con N = 15 y a = 11, r = 2. ¿Qué factores da la reducción?', answer: '11¹ = 11; mcd(10, 15) = 5 y mcd(12, 15) = 3.' },
    { level: 'matematico', question: 'Con N = 35 y a = 2, el orden es 12. Aplica la reducción.', answer: '$2^6 = 64 \\bmod 35 = 29$, que no es 34. mcd(28, 35) = 7 y mcd(30, 35) = 5: 35 = 5 × 7.' },
    { level: 'implementar', question: 'Cambia <code>periodo.py</code> a N = 21. ¿Qué a fallan y por qué?', answer: 'Fallan 4 y 16 (período 3, impar) y 5, 17 y 20 (período par, pero $a^{r/2} \\equiv 20 = -1$). Los a con factores comunes con 21 (3, 6, 7, 9…) dan un factor por suerte.' },
  ],

  references: [
    { key: 'shor1997', use: 'Reducción de la factorización a la búsqueda del orden.' },
    { key: 'nielsen2010', use: 'Probabilidad de éxito de la reducción y teorema chino del resto.' },
  ],

  related: ['shor-motivacion', 'shor-circuito', 'qft', 'sistema-binario', 'estimacion-fase'],
  next: 'shor-circuito',
};
