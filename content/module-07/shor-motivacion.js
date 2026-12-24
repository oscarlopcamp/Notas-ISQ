// Lección 7.8 — Factorización e importancia criptográfica
// Salida de código obtenida con CPython 3.14 (2026-12-24). El simulador usa src/utils/algorithms.js.
// Se apoya en la complejidad (1.11) y en la historia de Shor (2.2). La criptografía se trata
// solo a gran escala: el libro no cubre seguridad.

export default {
  id: 'shor-motivacion',
  title: 'Factorización e importancia criptográfica',
  lede: 'Multiplicar dos números primos grandes es instantáneo; recuperarlos a partir del producto es tan difícil que en eso se basa buena parte de la criptografía de Internet. En 1994, Peter Shor demostró que una computadora cuántica lo haría en tiempo polinómico. Antes de ver cómo, esta lección mide por qué factorizar es difícil.',
  updated: '2026-12-24',
  essentials: [
    'Factorizar es encontrar los primos cuyo producto es N. Multiplicar es fácil; deshacer la multiplicación, no.',
    'La división de prueba hace hasta √N divisiones: el doble de cifras significa elevar el trabajo al cuadrado. El mejor algoritmo clásico conocido es mucho mejor, pero sigue creciendo más deprisa que cualquier polinomio.',
    'El criptosistema RSA se basa en que factorizar productos de dos primos grandes sea inviable. El algoritmo de Shor lo haría en tiempo polinómico en una computadora cuántica grande y tolerante a fallos.',
  ],

  context: {
    learn: 'Qué es factorizar, cuánto cuesta con la división de prueba y con el mejor algoritmo clásico conocido, por qué la factorización sostiene RSA y qué cambia el algoritmo de Shor.',
    why: 'El algoritmo de Shor es la razón por la que gobiernos y empresas invierten en computación cuántica y en sustituir su criptografía. Entender la asimetría entre multiplicar y factorizar explica las dos cosas.',
    previous: 'En [[>limites-complejidad|la lección 1.11]] vimos la diferencia entre crecimiento polinómico y exponencial, y en [[>historia-computacion-cuantica|la 2.2]], la historia del algoritmo de Shor.',
    next: 'La lección 7.9 muestra el truco central de Shor: convertir la factorización en encontrar el período de una sucesión.',
  },

  objectives: [
    'Definir la factorización en primos y la asimetría entre multiplicar y factorizar.',
    'Calcular el coste de la división de prueba y cómo crece con el número de bits.',
    'Explicar, a gran escala, por qué la seguridad de RSA depende de la factorización.',
    'Situar el algoritmo de Shor frente al mejor algoritmo clásico conocido.',
  ],

  prerequisites: { lessons: ['limites-complejidad', 'historia-computacion-cuantica'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Todo número entero mayor que 1 se escribe de una sola forma como producto de primos: 15 = 3 × 5, 91 = 7 × 13. Encontrar esos primos es la <b>[[factorizacion|factorización]]</b>. Para números pequeños es un ejercicio escolar; para números de cientos de cifras, ningún algoritmo clásico conocido lo hace en un tiempo razonable.' },
  ],

  levels: {
    comprender: {
      intro: 'La asimetría, su coste y su importancia.',
      sections: [
        {
          id: 'asimetria',
          title: 'Multiplicar es fácil, factorizar no',
          blocks: [
            { type: 'p', text: 'El método más directo es la <b>división de prueba</b>: dividir N entre 2, 3, 4… hasta encontrar un divisor o pasar de √N (si N tuviera dos factores mayores que √N, su producto sería mayor que N). Para el producto de dos primos de 7 cifras hace falta un millón de divisiones. Multiplicarlos, en cambio, es una sola operación.' },
            { type: 'widget', id: 'factoring-cost', caption: 'Multiplica dos primos, factoriza el producto y mira cuánto tardaría la división de prueba con números de cientos de bits (suponiendo mil millones de divisiones por segundo).' },
            { type: 'p', text: 'Con n bits, √N tiene n/2 bits: el número de divisiones es del orden de $2^{n/2}$, exponencial en el tamaño del número. Añadir 2 bits duplica el trabajo; con 178 bits, la división de prueba tardaría más que la edad del universo.' },
          ],
        },
        {
          id: 'mejores',
          title: 'Los mejores algoritmos clásicos',
          blocks: [
            { type: 'p', text: 'Hay algoritmos mucho mejores que la división de prueba. El más rápido conocido para números grandes, la <b>criba general del cuerpo de números</b>, tiene un coste <em>subexponencial</em>: crece más despacio que $2^{n/2}$, pero más deprisa que cualquier polinomio en n (lección 2.2). Con él se factorizó en 2020 un número de 240 cifras (795 bits), el RSA-240, con un gran esfuerzo de cálculo distribuido [@boudot2020].' },
            { type: 'callout', kind: 'note', title: 'Lo que no se sabe', text: 'No está demostrado que factorizar sea difícil clásicamente: nadie ha encontrado un algoritmo polinómico, pero tampoco se ha demostrado que no exista. La factorización tampoco se cree NP-completa (lección 1.11). La seguridad de RSA descansa en una conjetura apoyada por décadas de intentos fallidos.' },
          ],
        },
        {
          id: 'rsa',
          title: 'Por qué importa: RSA',
          blocks: [
            { type: 'p', text: 'En 1978, Rivest, Shamir y Adleman propusieron un sistema de cifrado y firma de <b>clave pública</b>: cualquiera puede cifrar con una clave publicada, y solo quien tiene la clave privada puede descifrar [@rivest1978]. La clave pública contiene un número N = p × q, producto de dos primos grandes; la privada se calcula a partir de p y q. Quien factorice N puede calcular la clave privada. Con claves de 2048 bits (617 cifras), ningún algoritmo clásico conocido lo consigue.' },
            { type: 'p', text: 'En 1994, Shor publicó un algoritmo cuántico que factoriza en tiempo polinómico, del orden de $n^3$ operaciones para n bits, y otro para el logaritmo discreto, el problema en que se basan otros sistemas de clave pública [@shor1994; @shor1997]. Una computadora cuántica suficientemente grande y fiable rompería esos sistemas. Por eso ya existen estándares de criptografía resistentes a computadoras cuánticas, publicados en 2024 [@fips203]; su estudio queda fuera del alcance de este libro.' },
            { type: 'callout', kind: 'warning', title: 'Teórico hoy, no inmediato', text: 'Las demostraciones de Shor con hardware real han factorizado números diminutos, como 15 y 21, y con simplificaciones que solo funcionan si se conoce la respuesta (lección 7.11). Factorizar un número de 2048 bits necesitaría del orden de un millón de qubits físicos de buena calidad [@gidney2025]. La lección 7.11 detalla los recursos.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Tres tipos de crecimiento.',
      sections: [
        {
          id: 'crecimiento',
          title: 'Polinómico, subexponencial y exponencial',
          key: 'Con un número de n bits: la división de prueba hace del orden de 2^(n/2) divisiones (exponencial), la criba general crece como exp(c·n^(1/3)·(log n)^(2/3)) (subexponencial) y Shor, del orden de n³ operaciones (polinómico).',
          blocks: [
            { type: 'math', tex: '\\underbrace{n^3}_{\\text{Shor}} \\;\\ll\\; \\underbrace{e^{\\,1{,}92\\,(n\\ln2)^{1/3}(\\ln(n\\ln 2))^{2/3}}}_{\\text{criba general}} \\;\\ll\\; \\underbrace{2^{n/2}}_{\\text{división de prueba}}' },
            { type: 'p', text: 'Ejemplo: al pasar de 1024 a 2048 bits, el trabajo de Shor se multiplica por $2^3 = 8$. El de la criba general se multiplica por unos mil millones, y el de la división de prueba, por $2^{512}$. Son tendencias sin constantes: sirven para comparar cómo crecen, no para calcular tiempos.' },
            { deep: true, type: 'p', text: 'El coste heurístico de la criba general es $L_N[1/3, c] = \\exp\\big((c + o(1))(\\ln N)^{1/3}(\\ln\\ln N)^{2/3}\\big)$ con $c = (64/9)^{1/3} \\approx 1{,}923$. El algoritmo de Shor usa del orden de $n^3$ compuertas con la aritmética escolar, o algo menos con multiplicación rápida, y un número de qubits lineal en n: por ejemplo, $2n + 3$ en el circuito de Beauregard [@beauregard2003; @shor1997].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'La división de prueba con productos cada vez mayores.',
      sections: [
        {
          id: 'python-factorizar',
          title: 'Contar divisiones',
          blocks: [
            { type: 'code', lang: 'python', file: 'factorizar.py', code: `def division_de_prueba(N):
    d, divisiones = 2, 0
    while d * d <= N:
        divisiones += 1
        if N % d == 0:
            return d, N // d, divisiones
        d += 1
    return None, None, divisiones

parejas = [(101, 103), (1009, 1013), (10007, 10009), (100003, 100019), (1000003, 1000033)]
for p, q in parejas:
    N = p * q                      # multiplicar: una sola operación
    a, b, divisiones = division_de_prueba(N)
    print(f"{N:>14} ({len(str(N)):2} cifras) = {a} × {b}   divisiones: {divisiones:>7}")`,
            output: `         10403 ( 5 cifras) = 101 × 103   divisiones:     100
       1022117 ( 7 cifras) = 1009 × 1013   divisiones:    1008
     100160063 ( 9 cifras) = 10007 × 10009   divisiones:   10006
   10002200057 (11 cifras) = 100003 × 100019   divisiones:  100002
 1000036000099 (13 cifras) = 1000003 × 1000033   divisiones: 1000002` },
            { type: 'list', items: [
              '<b>Cada dos cifras más, diez veces más divisiones</b>: el trabajo crece como la raíz cuadrada de N, es decir, exponencialmente en el número de cifras.',
              '<b>Una clave RSA de 2048 bits tiene 617 cifras.</b> Siguiendo la tabla, harían falta unas $10^{308}$ divisiones.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Está demostrado que factorizar es difícil».', reality: 'Solo se sabe que nadie ha encontrado un algoritmo clásico polinómico. Es una conjetura, no un teorema.' },
    { myth: '«Las computadoras cuánticas ya rompen RSA».', reality: 'Las demostraciones han factorizado números como 15 y 21. Romper una clave de 2048 bits exigiría del orden de un millón de qubits físicos de buena calidad [@gidney2025].' },
    { myth: '«Shor sirve para resolver cualquier problema difícil».', reality: 'Aprovecha una estructura muy concreta, la periodicidad de la aritmética modular (lección 7.9). No se aplica a los problemas NP-completos.' },
  ],

  summary: [
    'Multiplicar primos es fácil; factorizar el producto, difícil: la división de prueba hace del orden de 2^(n/2) divisiones.',
    'El mejor algoritmo clásico conocido es subexponencial; con él se factorizó RSA-240 (795 bits) en 2020 [@boudot2020].',
    'RSA se basa en la dificultad de factorizar [@rivest1978]; Shor factoriza en tiempo polinómico en una computadora cuántica [@shor1997].',
    'Hacen falta computadoras cuánticas mucho mayores que las actuales; ya hay estándares de criptografía resistentes [@fips203].',
  ],

  exercises: [
    { level: 'comprender', question: '¿Cuántas divisiones, como mucho, hace la división de prueba con N = 10 001 (73 × 137)? ¿Y si N fuera primo con un tamaño parecido?', answer: 'Encuentra 73 tras 72 divisiones. Si fuera primo, probaría hasta √N ≈ 100: unas 99 divisiones.' },
    { level: 'comprender', question: 'Si la división de prueba factoriza un número de 60 bits en un segundo, ¿cuánto tardaría con uno de 80 bits?', answer: 'El trabajo es del orden de 2^(n/2): 20 bits más multiplican por 2^10 = 1024. Unos 17 minutos.' },
    { level: 'matematico', question: 'Al pasar de 2048 a 3072 bits, ¿por cuánto se multiplica el trabajo de Shor, según la tendencia n³?', answer: '(3072/2048)³ = 1,5³ ≈ 3,4.' },
    { level: 'implementar', question: 'Cambia <code>division_de_prueba</code> para probar solo el 2 y los impares. ¿Cuántas divisiones hace ahora con el último producto?', answer: 'Probando 2 y después 3, 5, 7… (con <code>d += 2</code> a partir de 3), unas 500 000: la mitad. Sigue creciendo igual de deprisa con el número de cifras.' },
  ],

  references: [
    { key: 'rivest1978', use: 'Criptosistema RSA y su dependencia de la factorización.' },
    { key: 'boudot2020', use: 'Factorización de RSA-240 con la criba general del cuerpo de números.' },
    { key: 'shor1994', use: 'Algoritmo de factorización cuántico (versión de congreso).' },
    { key: 'shor1997', use: 'Algoritmos polinómicos de factorización y logaritmo discreto.' },
    { key: 'beauregard2003', use: 'Circuito con 2n + 3 qubits.' },
    { key: 'gidney2025', use: 'Estimación de recursos para 2048 bits.' },
    { key: 'fips203', use: 'Estándar de criptografía resistente a computadoras cuánticas (2024).' },
  ],

  related: ['shor-periodo', 'shor-recursos-rsa', 'limites-complejidad', 'historia-computacion-cuantica', 'ventajas-y-limitaciones'],
  next: 'shor-periodo',
};
