// Lección 8.9 — Pruebas de programas cuánticos
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 (2026-12-24). El simulador usa
// src/utils/qse.js (χ² con valor p). Se apoya en shots y distribuciones (3.15), Statevector (4.6)
// y la fase global y relativa (5.11).

export default {
  id: 'pruebas-cuanticas',
  title: 'Pruebas de programas cuánticos',
  lede: 'Probar un programa clásico es comparar su salida con la esperada. En un programa cuántico, la salida es aleatoria: hay que comparar distribuciones con una prueba estadística, elegir cuántos shots hacen falta y aceptar que habrá falsas alarmas. Y hay errores que ninguna medición en la base 0/1 puede ver.',
  updated: '2026-12-24',
  essentials: [
    'El problema del oráculo de prueba: hay que saber qué salida es correcta. En un programa cuántico es una distribución, y para circuitos grandes ni siquiera se puede calcular.',
    'Las pruebas estadísticas comparan los recuentos con la distribución esperada (por ejemplo, con χ²) y deciden con un nivel de significación α.',
    'Más shots detectan errores más pequeños: con 1000 shots, una rotación desviada 6° pasa a menudo; con 10 000, se detecta.',
    'En simulador se puede comparar el vector de estado exacto, que detecta errores de fase invisibles en los recuentos. En hardware hay que medir en otras bases.',
  ],

  context: {
    learn: 'Qué hace difícil probar programas cuánticos, cómo diseñar una prueba estadística, cuántos shots hacen falta, qué son las falsas alarmas y la potencia, y qué se puede probar en simulador y qué en hardware.',
    why: 'Sin pruebas fiables no hay integración continua, ni refactorización segura, ni confianza en los resultados. Las pruebas son la base de las lecciones siguientes.',
    previous: 'En [[>shots-histogramas|la lección 3.15]] vimos que los recuentos varían; en [[>statevector-operadores|la 4.6]], Statevector y Operator; y en [[>que-es-isq|la 8.1]], por qué una igualdad exacta no sirve.',
    next: 'La lección 8.10 presenta técnicas concretas: pruebas unitarias, pruebas basadas en propiedades y pruebas de mutación, que miden si las pruebas son buenas.',
  },

  objectives: [
    'Explicar el problema del oráculo de prueba en programas cuánticos.',
    'Diseñar y aplicar una prueba χ² a unos recuentos.',
    'Relacionar el número de shots con el tamaño de los errores detectables.',
    'Distinguir qué se puede probar en simulador y qué en hardware.',
  ],

  prerequisites: { lessons: ['shots-histogramas', 'statevector-operadores', 'que-es-isq'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Probar software cuántico es un área de investigación activa: generar casos de prueba, decidir si una salida es correcta y evaluar la calidad de las pruebas son problemas que no tienen todavía una solución general [@murillo2025; @miranskyy2020].' },
  ],

  levels: {
    comprender: {
      intro: 'El oráculo de prueba, las pruebas estadísticas y dónde probar.',
      sections: [
        {
          id: 'oraculo',
          title: 'El problema del oráculo de prueba',
          blocks: [
            { type: 'p', text: 'En pruebas de software, el <b>[[oraculo-de-prueba|oráculo]]</b> es el mecanismo que decide si una salida es correcta (no confundir con los oráculos de la lección 7.1). En un programa cuántico hay tres dificultades:' },
            { type: 'list', items: [
              '<b>La salida es una distribución</b>, y solo se observa una muestra: hay que decidir con estadística.',
              '<b>Para circuitos grandes no se puede calcular la distribución correcta</b>, porque simularla exige memoria exponencial (lección 8.1).',
              '<b>Hay propiedades invisibles</b>: una fase relativa equivocada no cambia los recuentos en la base 0/1 (lección 5.11).',
            ] },
            { type: 'callout', kind: 'note', title: 'Qué se puede usar como oráculo', text: 'Una distribución calculada a mano o en simulador (circuitos pequeños); una propiedad conocida, como «el resultado es siempre par» o «solo aparecen 00 y 11»; una relación entre ejecuciones, como «aplicar el circuito y su inverso devuelve el estado inicial» (lección 8.10); o un resultado clásico verificable, como los factores de Shor.' },
          ],
        },
        {
          id: 'estadistica',
          title: 'Pruebas estadísticas',
          blocks: [
            { type: 'p', text: 'La prueba χ² compara los recuentos observados con los esperados y da un <b>valor p</b>: la probabilidad de ver una diferencia así o mayor si el programa fuera correcto. Si p < α, se rechaza: el programa no se comporta como se esperaba. Si un resultado que debería ser imposible aparece aunque sea una vez, la prueba falla directamente.' },
            { type: 'widget', id: 'statistical-test', caption: 'Prueba χ² del par de Bell con errores introducidos. «Repetir 200 veces» mide las falsas alarmas (sin error) o la potencia (con error). Semilla fija.' },
            { type: 'list', items: [
              '<b>Falsa alarma (error de tipo I):</b> la prueba falla con un programa correcto. Ocurre con probabilidad α.',
              '<b>Error no detectado (tipo II):</b> la prueba pasa con un programa erróneo. Disminuye con más shots.',
              '<b>Errores invisibles:</b> la Z de más produce exactamente las mismas probabilidades; ninguna cantidad de shots en la base 0/1 la detecta.',
            ] },
          ],
        },
        {
          id: 'donde',
          title: 'Probar en simulador y en hardware',
          blocks: [
            { type: 'table', head: ['', 'Simulador exacto', 'Simulador con ruido', 'Hardware'], rows: [
              ['Qué se compara', 'El vector de estado o la matriz', 'Distribuciones con tolerancia', 'Distribuciones con tolerancia'],
              ['Detecta errores de fase', 'Sí', 'Solo midiendo en otras bases', 'Solo midiendo en otras bases'],
              ['Determinista', 'Sí', 'Con semilla', 'No'],
              ['Tamaño', 'Pocas decenas de qubits', 'Menos aún', 'El del equipo'],
              ['Coste', 'Gratis', 'Gratis', 'Colas y dinero'],
            ] },
            { type: 'p', text: 'Una estrategia razonable: pruebas exactas en simulador para la lógica del circuito; pruebas estadísticas con semilla para la ejecución con muestreo; y pruebas periódicas en hardware con tolerancias amplias, para detectar cambios del equipo o de la plataforma.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'La prueba χ² y el número de shots.',
      sections: [
        {
          id: 'chi2',
          title: 'El estadístico χ²',
          key: 'χ² suma, para cada resultado posible, (observado − esperado)² / esperado. Con k resultados posibles hay k − 1 grados de libertad. Con dos resultados (00 y 11), el valor p es erfc(√(χ²/2)).',
          blocks: [
            { type: 'math', tex: '\\chi^2 = \\sum_{i} \\frac{(O_i - E_i)^2}{E_i}' },
            { type: 'p', text: 'Ejemplo: 1000 shots de un par de Bell con 470 ceros-ceros y 530 unos-unos. Esperados: 500 y 500. χ² = (30² + 30²)/500 = 3,6, y p = erfc(√1,8) ≈ 0,058. Con α = 0,01, la prueba pasa; con α = 0,05, por poco.' },
            { deep: true, type: 'p', text: '<b>¿Cuántos shots?</b> Para detectar que la probabilidad de 00 es 0,45 en vez de 0,5, el χ² esperado es aproximadamente $4 S (0{,}05)^2 = 0{,}01\\,S$. Para superar el umbral de α = 0,01 con un grado de libertad (χ² ≈ 6,63) hace falta S ≈ 660 en promedio, y bastantes más para detectarlo casi siempre: con S = 1000 la prueba falla a menudo, pero no siempre; con 10 000, casi siempre. Detectar una desviación la mitad de grande exige cuatro veces más shots.' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Una prueba χ² en Python puro y una prueba exacta con Statevector.',
      sections: [
        {
          id: 'python-chi2',
          title: 'Probar un par de Bell',
          blocks: [
            { type: 'code', lang: 'python', file: 'prueba_estadistica.py', code: `import math
import random

def chi2_bell(conteos):
    """Prueba χ² frente a 00 y 11 al 50 %. Con dos casillas hay 1 grado de libertad: p = erfc(√(χ²/2))."""
    if conteos["01"] or conteos["10"]:
        return 0.0                           # resultado imposible para el programa correcto
    n = conteos["00"] + conteos["11"]
    chi2 = sum((conteos[k] - n / 2) ** 2 / (n / 2) for k in ("00", "11"))
    return math.erfc(math.sqrt(chi2 / 2))

def ejecutar(p00, shots, rng):               # programa que da 00 con prob. p00 y 11 en otro caso
    c = sum(rng.random() < p00 for _ in range(shots))
    return {"00": c, "11": shots - c, "01": 0, "10": 0}

rng = random.Random(4)
for nombre, p00 in [("correcto", 0.5), ("con rotación imprecisa", 0.45)]:
    for shots in [100, 1000, 10000]:
        p = chi2_bell(ejecutar(p00, shots, rng))
        print(f"{nombre:22} {shots:6} shots: p = {p:.4f} → {'FALLA' if p < 0.01 else 'pasa'}")`,
            output: `correcto                  100 shots: p = 0.4237 → pasa
correcto                 1000 shots: p = 0.4866 → pasa
correcto                10000 shots: p = 0.2077 → pasa
con rotación imprecisa    100 shots: p = 0.3173 → pasa
con rotación imprecisa   1000 shots: p = 0.0162 → pasa
con rotación imprecisa  10000 shots: p = 0.0000 → FALLA` },
            { type: 'list', items: [
              '<b>Con 1000 shots, el error pasa la prueba</b> (p = 0,016 > 0,01): no es que no exista, es que la prueba no tiene potencia suficiente.',
              '<b><code>math.erfc</code></b> da el valor p exacto con un grado de libertad; con más casillas hace falta la función gamma incompleta (o <code>scipy.stats.chisquare</code>).',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector

esperado = Statevector([2 ** -0.5, 0, 0, 2 ** -0.5])   # (|00⟩ + |11⟩)/√2

def bell(con_bug=False):
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)
    if con_bug:
        qc.z(0)                              # error de fase: no cambia las probabilidades
    return qc

for con_bug in (False, True):
    sv = Statevector(bell(con_bug))
    print(f"con bug: {con_bug!s:5}  probabilidades {sv.probabilities().round(3)}  ¿estado correcto? {sv.equiv(esperado)}")</code></pre>Salida con Qiskit 2.6.3:<pre><samp>con bug: False  probabilidades [0.5 0.  0.  0.5]  ¿estado correcto? True
con bug: True   probabilidades [0.5 0.  0.  0.5]  ¿estado correcto? False</samp></pre>Las probabilidades son idénticas, pero la comparación exacta del vector de estado detecta el error de fase. <code>equiv</code> compara salvo una fase global (lección 5.11). Solo funciona en simulación, y para circuitos pequeños.` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Si la prueba pasa, el programa es correcto».', reality: 'Solo significa que no se ha detectado una diferencia con esos shots y en esa base de medición. Los errores de fase pueden ser invisibles.' },
    { myth: '«Basta con muchos shots».', reality: 'Más shots detectan errores más pequeños, pero no los que no cambian las probabilidades medidas; para esos hay que medir en otras bases o comparar estados.' },
    { myth: '«Una prueba que falla de vez en cuando está mal hecha».', reality: 'Con un nivel α, una prueba correcta falla con probabilidad α. Hay que elegir α y gestionar esas falsas alarmas (lección 8.14).' },
  ],

  summary: [
    'El oráculo de prueba es una distribución; para circuitos grandes no se puede calcular [@miranskyy2020].',
    'χ² compara recuentos con lo esperado; con α se controla la tasa de falsas alarmas.',
    'Más shots detectan errores más pequeños; los errores de fase exigen otras bases o comparar estados.',
    'Estrategia: exactas en simulador, estadísticas con semilla y periódicas en hardware.',
  ],

  exercises: [
    { level: 'comprender', question: 'Una prueba con α = 0,05 se ejecuta 100 veces sobre un programa correcto. ¿Cuántas veces esperas que falle?', answer: 'Unas 5: la probabilidad de falsa alarma es α en cada ejecución.' },
    { level: 'comprender', question: '¿Qué oráculo de prueba usarías para el circuito de Shor de la lección 7.10?', answer: 'Un resultado clásico verificable: comprobar que los factores obtenidos multiplicados dan N, o que el período r cumple a^r mod N = 1.' },
    { level: 'matematico', question: 'Con 100 shots, se observan 60 veces 00 y 40 veces 11. Calcula χ² y decide con α = 0,05 (umbral 3,84).', answer: 'χ² = (10² + 10²)/50 = 4. Como 4 > 3,84, se rechaza con α = 0,05 (p ≈ 0,046).' },
    { level: 'implementar', question: 'Modifica <code>prueba_estadistica.py</code> para repetir 200 veces la prueba del programa correcto con 1000 shots y contar las falsas alarmas.', answer: 'Con un bucle que cuente cuántas veces p < 0,01, el resultado estará alrededor de 2 de 200 (el 1 %), con variación de una semilla a otra.' },
  ],

  references: [
    { key: 'miranskyy2020', use: 'Depuración y pruebas de programas cuánticos: tácticas clásicas que se pueden adoptar y problemas nuevos.' },
    { key: 'murillo2025', use: 'Retos de las pruebas en la hoja de ruta de la ingeniería de software cuántico.' },
  ],

  related: ['tecnicas-pruebas', 'depuracion', 'shots-histogramas', 'statevector-operadores', 'reproducibilidad-devops'],
  next: 'tecnicas-pruebas',
};
