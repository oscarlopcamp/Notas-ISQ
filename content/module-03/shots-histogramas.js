// Lección 3.15 — Shots, histogramas y distribuciones
// Salida de código obtenida con CPython 3.14 (2026-12-20). El muestreo de shots se
// simula en src/utils/measurement.js y se prueba en tests/module3.test.js.
// Sin temas adelantados: shots y error típico vienen de la lección 2.5; la medición,
// de la 3.14. La distribución binomial y los intervalos quedan en «Para profundizar».

export default {
  id: 'shots-histogramas',
  title: 'Shots, histogramas y distribuciones',
  lede: 'Una ejecución de un circuito da una sola cadena de bits. Para saber qué hace el circuito hay que repetirlo cientos o miles de veces y leer el recuento como un histograma. Esta lección enseña a leerlo bien: qué dice, qué no dice y cuántas repeticiones hacen falta.',
  updated: '2026-12-20',
  essentials: [
    'Cada ejecución (shot) da una sola cadena de bits; repitiendo muchas veces se obtiene un recuento, o histograma.',
    'Con más shots, las frecuencias se acercan a las probabilidades, pero despacio: diez veces más precisión cuesta cien veces más shots.',
    'Un histograma no muestra las fases: estados distintos pueden dar el mismo histograma.',
  ],

  context: {
    learn: 'Qué es un shot, cómo se presentan los resultados (recuentos e histogramas), qué es la distribución de resultados, cuánto se desvía un histograma de las probabilidades y qué información no puede dar nunca un histograma.',
    why: 'Los resultados de cualquier QPU o simulador llegan como recuentos. Interpretarlos mal (confundir una fluctuación con un efecto, o creer que el histograma muestra el estado) es uno de los errores más comunes al empezar a programar en Qiskit.',
    previous: 'En [[>qpu-computacion-hibrida|la lección 2.5]] vimos que un trabajo se repite muchas veces y que el error típico de una frecuencia es $\\sqrt{p(1-p)/n}$. En [[>medicion-cuantica|la 3.14]], qué ocurre en cada medición.',
    next: 'Las lecciones siguientes pasan del qubit ideal al real: el ruido y la decoherencia (lección 3.16) deforman estos histogramas.',
  },

  objectives: [
    'Distinguir distribución de resultados, recuento e histograma.',
    'Estimar cuánto puede desviarse una frecuencia con un número dado de shots, y cuántos shots hacen falta para distinguir dos probabilidades.',
    'Leer en un histograma qué resultados aparecen, cuáles no, y qué información no contiene (las fases).',
  ],

  prerequisites: { lessons: ['medicion-cuantica', 'qpu-computacion-hibrida'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Un <b>[[shot|shot]]</b> es una ejecución completa del circuito: preparar los qubits, aplicar las compuertas y medir. Da una cadena, por ejemplo <code>11</code>. Como cada medición es aleatoria, una sola cadena dice muy poco. Por eso se repite el circuito muchas veces y se cuentan los resultados: <code>{\'00\': 503, \'11\': 497}</code>. Ese recuento, dibujado con barras, es un <b>[[histograma|histograma]]</b>.' },
  ],

  levels: {
    comprender: {
      intro: 'Probabilidades frente a frecuencias, un simulador para experimentar y cómo leer un histograma.',
      sections: [
        {
          id: 'tres-cosas',
          title: 'Tres cosas que no hay que confundir',
          blocks: [
            { type: 'table', head: ['Concepto', 'Qué es', 'Ejemplo (par de Bell)'], rows: [
              ['[[distribucion-de-resultados|Distribución de resultados]]', 'La probabilidad de cada cadena. Depende solo del circuito.', '00: 50 %, 11: 50 %, 01: 0 %, 10: 0 %'],
              ['Recuento (<i>counts</i>)', 'Cuántas veces salió cada cadena en una tanda de shots. Cambia de una tanda a otra.', "<code>{'00': 503, '11': 497}</code>"],
              ['Histograma', 'El recuento dibujado con barras, a menudo como frecuencias (recuento ÷ shots).', 'Dos barras de casi la misma altura'],
            ] },
            { type: 'p', text: 'La distribución es lo que queremos conocer; el recuento es lo que obtenemos. Con más shots, las frecuencias se acercan a las probabilidades, pero nunca coinciden exactamente.' },
          ],
        },
        {
          id: 'experimentar',
          title: 'Experimenta con los shots',
          blocks: [
            { type: 'widget', id: 'shots-histogram', options: { mystery: true, preset: 'Par de Bell' }, caption: 'Las probabilidades se calculan con el simulador exacto de circuitos y cada shot se sortea con ellas. Repite la misma ejecución varias veces con 10 shots y con 10 000, y compara cuánto cambia el histograma.' },
            { type: 'p', text: 'Con 10 shots, el par de Bell puede dar 7 a 3, o incluso 9 a 1; con 10 000, las dos barras casi no se distinguen de la mitad. Lo que no cambia nunca es que <code>01</code> y <code>10</code> no aparecen: su probabilidad es exactamente 0.' },
          ],
        },
        {
          id: 'leer',
          title: 'Cómo leer un histograma',
          blocks: [
            { type: 'list', items: [
              '<b>Las ausencias también informan.</b> Una cadena con probabilidad 0 no sale nunca, con ningún número de shots. En el par de Bell, que nunca salgan <code>01</code> ni <code>10</code> dice tanto como las alturas de las barras. Con hardware real, esas cadenas «imposibles» sí aparecen de vez en cuando, y su frecuencia es una pista del ruido (lección 3.16).',
              '<b>Una diferencia pequeña puede ser azar.</b> Con 1000 shots, una probabilidad del 50 % suele dar entre 470 y 530 (lección 2.5). Si dos histogramas difieren menos que eso, no hay que sacar conclusiones.',
              '<b>Para distinguir probabilidades cercanas hacen falta muchos shots.</b> Separar un 50 % de un 60 % con seguridad exige que la desviación típica sea varias veces menor que 10 puntos: cientos de shots como mínimo. Es lo que mide el reto del qubit misterioso.',
              '<b>Con muchos qubits, casi todas las cadenas salen 0 o 1 veces.</b> Con 20 qubits hay más de un millón de cadenas posibles (lección 3.9), y mil shots no pueden estimar sus probabilidades. Por eso los algoritmos se diseñan para que al final unas pocas cadenas concentren casi toda la probabilidad.',
            ] },
            { type: 'callout', kind: 'warning', title: 'El histograma no es el estado', text: 'Un histograma solo muestra probabilidades en la base 0/1. $|+\\rangle$ y $|-\\rangle$ dan exactamente el mismo histograma, y también el par de Bell y $\\tfrac{1}{\\sqrt2}(|00\\rangle - |11\\rangle)$. Las fases no se ven. Para reconstruir un estado completo hay que medir en varias bases (lección 3.14) y combinar los resultados, un procedimiento que se llama tomografía y que crece muy deprisa con el número de qubits [@nielsen2010].' },
          ],
        },
        {
          id: 'qiskit',
          title: 'En Qiskit',
          blocks: [
            { type: 'p', text: 'Al ejecutar un circuito con medición, Qiskit devuelve un diccionario de recuentos como <code>{\'00\': 503, \'11\': 497}</code>, con las cadenas en el orden de la lección 3.9 (q0 a la derecha) y sin las cadenas que no han salido. También incluye una función para dibujarlo como histograma. El número de shots es un parámetro de la ejecución [@qiskit-docs; @qiskit-bit-ordering]. Lo usarás en el Módulo 4.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Cuánto se desvía una frecuencia de su probabilidad.',
      sections: [
        {
          id: 'desviacion',
          title: 'La desviación típica de una frecuencia',
          key: 'Con n shots, la frecuencia de un resultado de probabilidad p suele alejarse de p unos √(p(1 − p)/n). Para dividir esa desviación entre 10 hacen falta 100 veces más shots.',
          blocks: [
            { type: 'math', tex: '\\text{desviación típica} = \\sqrt{\\frac{p\\,(1 - p)}{n}}' },
            { type: 'p', text: 'Ejemplo: el qubit misterioso, con $p = 0{,}5$ o $0{,}6$. Con 100 shots, la desviación es de unos $\\sqrt{0{,}25/100} = 0{,}05$, la mitad de la diferencia entre las dos opciones: es fácil equivocarse. Con 1000 shots baja a $0{,}016$, y la diferencia de 10 puntos ya son unas seis desviaciones.' },
            { deep: true, type: 'p', text: 'El número de veces que sale un resultado en $n$ shots sigue una distribución binomial de media $np$ y varianza $np(1-p)$ (lección 2.5). Para $n$ grande es aproximadamente normal, y la frecuencia cae a menos de dos desviaciones típicas de $p$ en torno al 95 % de las tandas. Con varias cadenas a la vez, los recuentos siguen una distribución multinomial.' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Simular shots y dibujar un histograma con texto.',
      sections: [
        {
          id: 'python-shots',
          title: 'Recuentos con más y menos shots',
          blocks: [
            { type: 'code', lang: 'python', file: 'shots.py', code: `import random
from collections import Counter

random.seed(1)
probabilidades = {"00": 0.5, "11": 0.5}          # par de Bell

def ejecutar(shots):
    cadenas = list(probabilidades)
    pesos = list(probabilidades.values())
    return Counter(random.choices(cadenas, weights=pesos, k=shots))

for shots in [10, 100, 1000, 10000]:
    counts = ejecutar(shots)
    print(f"{shots:>6} shots: {dict(counts)}   frecuencia de 00 = {counts['00'] / shots:.3f}")

print()
counts = ejecutar(1000)                           # un histograma con texto
for cadena in ["00", "01", "10", "11"]:
    barra = "#" * (counts[cadena] // 20)
    print(f"{cadena} {counts[cadena]:4} {barra}")`,
            output: `    10 shots: {'00': 6, '11': 4}   frecuencia de 00 = 0.600
   100 shots: {'11': 54, '00': 46}   frecuencia de 00 = 0.460
  1000 shots: {'11': 520, '00': 480}   frecuencia de 00 = 0.480
 10000 shots: {'11': 4963, '00': 5037}   frecuencia de 00 = 0.504

00  493 ########################
01    0
10    0
11  507 #########################` },
            { type: 'list', items: [
              '<b><code>random.choices</code></b> sortea <code>k</code> cadenas con los pesos dados: cada una es un shot.',
              '<b><code>Counter</code></b> cuenta cuántas veces sale cada cadena, como el recuento de Qiskit. Las cadenas que no salen no aparecen en el diccionario; por eso <code>counts["01"]</code> devuelve 0.',
              '<b>La frecuencia se acerca a 0,5 despacio:</b> 0,600, 0,460, 0,480, 0,504. El error baja con la raíz del número de shots.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Si con 100 shots salió 0 el 54 % de las veces, la probabilidad es del 54 %».', reality: 'Es una estimación con una desviación típica de unos 5 puntos. La probabilidad puede ser perfectamente del 50 %.' },
    { myth: '«Un histograma muestra el estado de los qubits».', reality: 'Solo muestra las probabilidades en la base 0/1. Estados con fases distintas pueden dar el mismo histograma.' },
    { myth: '«Más qubits se aprovechan igual con los mismos shots».', reality: 'Con n qubits hay 2ⁿ cadenas. Si el resultado está repartido entre muchas, ningún número razonable de shots permite estimarlas todas.' },
  ],

  summary: [
    'Un shot es una ejecución completa; el recuento de muchos shots, dibujado, es el histograma. La distribución de resultados es lo que el histograma estima.',
    'Con n shots, la frecuencia se desvía de la probabilidad unos √(p(1 − p)/n): para dividir el error entre 10, cien veces más shots.',
    'Las cadenas ausentes también informan; con muchos qubits, la mayoría de las cadenas no sale nunca.',
    'Un histograma no muestra las fases: para conocer el estado completo hay que medir en varias bases [@nielsen2010]. Qiskit devuelve los recuentos como un diccionario [@qiskit-docs].',
  ],

  exercises: [
    { level: 'comprender', question: 'Un circuito de 2 qubits da, con 1000 shots, <code>{\'00\': 497, \'11\': 503}</code>. ¿Puedes concluir que el estado era $\\tfrac{1}{\\sqrt2}(|00\\rangle + |11\\rangle)$?', answer: 'No. $\\tfrac{1}{\\sqrt2}(|00\\rangle - |11\\rangle)$ da el mismo histograma, porque solo difiere en una fase. También lo daría una correlación clásica, como los sobres de la lección 3.7. Hay que medir en otra base para distinguirlos.' },
    { level: 'comprender', question: '¿Por qué, con 20 qubits y 1000 shots, casi todas las cadenas aparecen 0 o 1 veces si el resultado está repartido de forma uniforme?', answer: 'Hay $2^{20} \\approx 10^6$ cadenas y solo 1000 shots: como mucho salen 1000 cadenas distintas, y cada una casi siempre una sola vez.' },
    { level: 'matematico', question: '¿Cuántos shots hacen falta para que la desviación típica de una probabilidad del 50 % sea de 1 punto (0,01)?', answer: '$\\sqrt{0{,}25/n} = 0{,}01 \\Rightarrow n = 0{,}25 / 0{,}0001 = 2500$ shots.' },
    { level: 'implementar', question: 'Cambia <code>shots.py</code> para el estado $0{,}6|0\\rangle + 0{,}8|1\\rangle$ y mira cuánto se aleja la frecuencia de 1 de 0,64 con cada número de shots.', answer: 'Basta con <code>probabilidades = {"0": 0.36, "1": 0.64}</code> y con calcular <code>counts["1"] / shots</code>. Con 10 shots puede salir cualquier cosa entre 0,3 y 1; con 10 000, un valor muy cerca de 0,64 (desviación típica de unos 0,005).' },
  ],

  references: [
    { key: 'nielsen2010', use: 'Medición repetida y reconstrucción de estados (tomografía).' },
    { key: 'qiskit-docs', use: 'Recuentos y número de shots en Qiskit.' },
    { key: 'qiskit-bit-ordering', use: 'Orden de los bits en las cadenas de los recuentos.' },
  ],

  related: ['qpu-computacion-hibrida', 'medicion-cuantica', 'varios-qubits', 'ruido-decoherencia'],
  next: 'ruido-decoherencia',
};
