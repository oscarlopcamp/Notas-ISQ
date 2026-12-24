// Lección 8.11 — Depuración y errores típicos
// Salida de código obtenida con CPython 3.14 (2026-12-24). Los casos del simulador están en
// src/utils/qse.js. Se apoya en las pruebas estadísticas (8.9) y la interferencia (3.8).

export default {
  id: 'depuracion',
  title: 'Depuración y errores típicos',
  lede: 'Cuando un programa cuántico falla, no se puede pausar y mirar el estado. Se depura de otra forma: conociendo los errores típicos (orden de los bits, grados frente a radianes, control y objetivo intercambiados, mediciones de más), comprobando propiedades con aserciones estadísticas y aislando el problema en un simulador.',
  updated: '2026-12-24',
  essentials: [
    'Muchos errores son de uso de la plataforma: leer las cadenas al revés, pasar grados en lugar de radianes, intercambiar control y objetivo, olvidar una compuerta o exigir resultados exactos.',
    'Las aserciones estadísticas comprueban si un estado es clásico, una superposición o un par entrelazado, a partir de mediciones.',
    'La depuración sigue el método de siempre: reproducir con semilla, reducir el circuito, comparar con un simulador exacto y cambiar una cosa cada vez.',
    'También las plataformas tienen errores: un estudio encontró que el 39,9 % de los errores de plataformas cuánticas eran específicamente cuánticos y a menudo daban resultados inesperados en lugar de fallos visibles.',
  ],

  context: {
    learn: 'Los errores más comunes en programas cuánticos, cómo usar aserciones estadísticas y un método práctico para localizar fallos.',
    why: 'Los errores cuánticos suelen ser silenciosos: el programa termina y devuelve un histograma plausible pero equivocado. Reconocer los patrones típicos ahorra horas.',
    previous: 'En [[>pruebas-cuanticas|la lección 8.9]] vimos cómo detectar que algo falla, y en [[>tecnicas-pruebas|la 8.10]], cómo hacer que las pruebas detecten más errores.',
    next: 'La lección 8.12 va más allá de las pruebas: la verificación, que intenta demostrar que un programa es correcto, y la equivalencia de circuitos.',
  },

  objectives: [
    'Reconocer los errores típicos en programas Qiskit por su síntoma.',
    'Aplicar aserciones estadísticas de estado clásico, superposición y entrelazamiento.',
    'Seguir un método de depuración adaptado a programas cuánticos.',
  ],

  prerequisites: { lessons: ['tecnicas-pruebas'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Depurar programas cuánticos es difícil porque los programadores apenas pueden observar los estados internos, esos estados son difíciles de interpretar incluso cuando hay observaciones, y faltan guías sobre qué comprobar [@huang2019]. Muchas tácticas clásicas de depuración se pueden adoptar; otras necesitan técnicas nuevas [@miranskyy2020].' },
  ],

  levels: {
    comprender: {
      intro: 'Errores típicos, aserciones y método.',
      sections: [
        {
          id: 'errores',
          title: 'Errores típicos',
          blocks: [
            { type: 'widget', id: 'bug-hunt', caption: 'Seis programas con un síntoma. Elige el diagnóstico y mira el resultado corregido.' },
            { type: 'table', head: ['Error', 'Síntoma', 'Cómo evitarlo'], rows: [
              ['Orden de los bits', 'Resultados «al revés»', 'Recordar que q0 es el bit de la derecha; probar con un estado conocido'],
              ['Grados en vez de radianes', 'Probabilidades extrañas', 'Usar math.pi; nombrar las variables con la unidad'],
              ['Control y objetivo intercambiados', 'Falta el entrelazamiento esperado', 'Leer cx(control, objetivo) en voz alta; dibujar el circuito'],
              ['Medición intermedia', 'Se pierde la interferencia', 'Medir solo al final, salvo en circuitos dinámicos deliberados'],
              ['Compuerta olvidada', 'Distribución uniforme donde se esperaba un pico', 'Pruebas por propiedades: el resultado debe ser determinista'],
              ['Prueba con igualdad exacta', 'Falla de forma intermitente', 'Tolerancias, pruebas estadísticas, semillas'],
            ] },
            { type: 'callout', kind: 'note', title: 'Los errores también están en las plataformas', text: 'En 223 errores reales de 18 plataformas de código abierto, el 39,9 % eran específicamente cuánticos, y aparecían sobre todo en los componentes que representan, compilan y optimizan programas; muchos se manifestaban como resultados inesperados, no como fallos [@paltenghi2022]. Hay colecciones de errores reales reproducibles, como Bugs4Q, con 36 errores de Qiskit [@bugs4q2021].' },
          ],
        },
        {
          id: 'aserciones',
          title: 'Aserciones estadísticas',
          blocks: [
            { type: 'p', text: 'Una <b>[[asercion-estadistica|aserción estadística]]</b> ejecuta el programa hasta el punto de interés muchas veces, mide y comprueba con una prueba estadística si el estado es del tipo esperado [@huang2019]:' },
            { type: 'list', items: [
              '<b>Clásico:</b> siempre sale el mismo valor.',
              '<b>Superposición:</b> los valores salen con las probabilidades esperadas (por ejemplo, al 50 %).',
              '<b>Entrelazamiento:</b> los resultados de dos qubits no son independientes (prueba de independencia en una tabla 2×2).',
            ] },
            { type: 'p', text: 'Tienen un coste: cada aserción exige ejecutar el circuito hasta ese punto muchas veces, y medir destruye el estado. Las aserciones por proyecciones comprueban la propiedad con pocas mediciones bien elegidas, a cambio de transformar el circuito [@li2020].' },
          ],
        },
        {
          id: 'metodo',
          title: 'Un método de depuración',
          blocks: [
            { type: 'list', ordered: true, items: [
              '<b>Reproduce</b> el fallo en un simulador con semilla fija.',
              '<b>Reduce</b>: quita qubits y compuertas hasta el circuito más pequeño que falla.',
              '<b>Compara</b> con el simulador exacto: vector de estado tras cada bloque.',
              '<b>Comprueba hipótesis</b> con aserciones o midiendo en otra base.',
              '<b>Cambia una cosa cada vez</b> y vuelve a ejecutar las pruebas.',
              '<b>Añade una prueba</b> que habría detectado el error, para que no vuelva.',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'La prueba de independencia para el entrelazamiento.',
      sections: [
        {
          id: 'independencia',
          title: 'Tabla de contingencia 2×2',
          key: 'Para saber si dos bits medidos son independientes, se cuentan las cuatro combinaciones y se comparan con lo que se esperaría si lo fueran: (total de la fila × total de la columna) / n. Un χ² grande indica dependencia.',
          blocks: [
            { type: 'math', tex: 'E_{ij} = \\frac{f_i\\, c_j}{n}, \\qquad \\chi^2 = \\sum_{i,j}\\frac{(O_{ij} - E_{ij})^2}{E_{ij}}' },
            { type: 'p', text: 'Ejemplo: 500 mediciones de un par de Bell dan unas 250 veces 00 y 250 veces 11, y ninguna 01 ni 10. Si fueran independientes, cada combinación tendría unas 125. χ² ≈ 4 · 125 = 500, con un grado de libertad: la independencia se rechaza sin duda.' },
            { deep: true, type: 'p', text: 'Esta prueba detecta correlación, no entrelazamiento: una mezcla clásica de 00 y 11 al 50 % también la pasaría. Para distinguirlos hay que medir en más de una base (las correlaciones del par de Bell aparecen también en la base X; las de una mezcla clásica, no) o usar una desigualdad de Bell (lección 6.2). La aserción de entrelazamiento de Huang y Martonosi comprueba la correlación esperada en la base de medida del programa [@huang2019].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Tres aserciones estadísticas en Python puro.',
      sections: [
        {
          id: 'python-aserciones',
          title: 'Clásico, superposición y entrelazamiento',
          blocks: [
            { type: 'code', lang: 'python', file: 'aserciones.py', code: `import math
import random

def p_chi2_1gl(chi2):                           # valor p con 1 grado de libertad
    return math.erfc(math.sqrt(chi2 / 2))

def aserta_clasico(muestras):                   # el qubit tiene un valor fijo
    return len(set(muestras)) == 1

def aserta_superposicion(muestras, alfa=0.01):  # 0 y 1 al 50 %
    n, unos = len(muestras), sum(muestras)
    chi2 = ((unos - n / 2) ** 2 + (n - unos - n / 2) ** 2) / (n / 2)
    return p_chi2_1gl(chi2) >= alfa

def aserta_entrelazados(pares, alfa=0.01):      # ¿dependen los dos bits uno del otro? (tabla 2×2)
    n = len(pares)
    tabla = [[sum(1 for a, b in pares if (a, b) == (i, j)) for j in (0, 1)] for i in (0, 1)]
    fila = [sum(tabla[i]) for i in (0, 1)]
    col = [tabla[0][j] + tabla[1][j] for j in (0, 1)]
    chi2 = sum((tabla[i][j] - fila[i] * col[j] / n) ** 2 / (fila[i] * col[j] / n) for i in (0, 1) for j in (0, 1))
    return p_chi2_1gl(chi2) < alfa              # independencia rechazada → correlacionados

rng = random.Random(5)
bell = [(b, b) for b in (rng.randint(0, 1) for _ in range(500))]               # 00 o 11
producto = [(rng.randint(0, 1), rng.randint(0, 1)) for _ in range(500)]        # |+⟩|+⟩
print("clásico (siempre 1):", aserta_clasico([1] * 200))
print("superposición (H|0⟩):", aserta_superposicion([rng.randint(0, 1) for _ in range(500)]))
print("entrelazados, par de Bell:", aserta_entrelazados(bell))
print("entrelazados, |+⟩|+⟩:", aserta_entrelazados(producto))`,
            output: `clásico (siempre 1): True
superposición (H|0⟩): True
entrelazados, par de Bell: True
entrelazados, |+⟩|+⟩: False` },
            { type: 'list', items: [
              '<b>Las muestras se generan con <code>random</code></b> para que el programa sea independiente del hardware; en la práctica salen de ejecutar el circuito hasta el punto de la aserción.',
              '<b>Las aserciones también tienen falsas alarmas</b>: con α = 0,01, una de cada cien veces fallará sin motivo (lección 8.14).',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Para depurar basta con añadir mediciones intermedias».', reality: 'Medir cambia el programa: destruye la superposición que necesitan las compuertas siguientes.' },
    { myth: '«Si no hay excepción, el programa es correcto».', reality: 'Muchos errores cuánticos dan resultados plausibles pero equivocados, sin ningún fallo visible [@paltenghi2022].' },
    { myth: '«Una aserción de entrelazamiento demuestra entrelazamiento».', reality: 'Detecta correlación en una base; una mezcla clásica también la pasaría. Hace falta medir en más bases.' },
  ],

  summary: [
    'Errores típicos: orden de bits, grados frente a radianes, control y objetivo, mediciones intermedias, compuertas olvidadas y pruebas exactas.',
    'Aserciones estadísticas de estado clásico, superposición y entrelazamiento [@huang2019]; aserciones por proyecciones [@li2020].',
    'Método: reproducir con semilla, reducir, comparar con simulador exacto, cambiar una cosa y añadir una prueba.',
    'Las plataformas también tienen errores, a menudo silenciosos [@paltenghi2022; @bugs4q2021].',
  ],

  exercises: [
    { level: 'comprender', question: 'Un histograma de un circuito de 3 qubits sale «al revés»: esperabas 001 y sale 100. ¿Qué compruebas primero?', answer: 'El orden de los bits: en Qiskit, q0 es el bit de la derecha. Probablemente el circuito está bien y la lectura está invertida.' },
    { level: 'comprender', question: '¿Por qué conviene reproducir el fallo con semilla fija antes de cambiar nada?', answer: 'Para que cada ejecución dé el mismo resultado y se pueda saber si un cambio arregla el problema o si solo ha cambiado el azar.' },
    { level: 'matematico', question: 'En 400 mediciones salen 00: 100, 01: 100, 10: 100, 11: 100. ¿Qué dice la prueba de independencia?', answer: 'Todos los esperados son 100 y χ² = 0: no hay ninguna evidencia de dependencia; los dos bits parecen independientes.' },
    { level: 'implementar', question: 'En <code>aserciones.py</code>, pasa a <code>aserta_entrelazados</code> una mezcla clásica: 250 pares (0, 0) y 250 pares (1, 1). ¿Qué devuelve?', answer: '<code>True</code>: detecta la correlación, aunque no haya entrelazamiento. Para distinguirlos hay que medir también en otra base.' },
  ],

  references: [
    { key: 'huang2019', use: 'Aserciones estadísticas y tipos de errores en programas cuánticos.' },
    { key: 'li2020', use: 'Aserciones por proyecciones en tiempo de ejecución.' },
    { key: 'miranskyy2020', use: 'Tácticas de depuración clásicas y cuánticas.' },
    { key: 'paltenghi2022', use: 'Errores en plataformas de computación cuántica.' },
    { key: 'bugs4q2021', use: 'Bugs4Q: colección de errores reales de Qiskit.' },
  ],

  related: ['tecnicas-pruebas', 'verificacion-validacion', 'pruebas-cuanticas', 'interferencia', 'estados-bell-recurso'],
  next: 'verificacion-validacion',
};
