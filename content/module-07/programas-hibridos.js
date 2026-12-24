// Lección 7.13 — Programas híbridos clásico-cuánticos
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 (2026-12-24). El simulador usa
// src/utils/algorithms.js y una semilla fija para los shots. Se apoya en la computación híbrida
// (2.5), los shots (3.15), los valores esperados (5.7) y los circuitos variacionales (7.12).

export default {
  id: 'programas-hibridos',
  title: 'Programas híbridos clásico-cuánticos',
  lede: 'Un algoritmo variacional es un bucle: la computadora clásica propone unos ángulos, la QPU estima el coste, y un optimizador decide los siguientes ángulos. Esta lección construye ese bucle con descenso por gradiente y la regla del desplazamiento de parámetros, cuenta cuántos circuitos ejecuta y muestra sus problemas: la tasa de aprendizaje, el ruido de los shots y, a gran escala, las mesetas estériles.',
  updated: '2026-12-24',
  essentials: [
    'Un programa híbrido reparte el trabajo: la QPU evalúa el coste con circuitos y shots; la computadora clásica optimiza los parámetros.',
    'La regla del desplazamiento de parámetros calcula la derivada exacta del coste ejecutando el circuito con el ángulo desplazado ±90°: dos evaluaciones por parámetro.',
    'Cada paso cuesta 2 × parámetros × términos del observable circuitos, cada uno con muchos shots. El coste total crece deprisa.',
    'La tasa de aprendizaje controla el tamaño del paso: si es demasiado grande, el coste sube. Con muchos qubits, los gradientes pueden ser tan pequeños que no se distinguen del ruido.',
  ],

  context: {
    learn: 'Cómo se organiza el bucle híbrido, cómo se calcula el gradiente con la regla del desplazamiento de parámetros, cuánto cuesta en circuitos y shots, cómo afectan la tasa de aprendizaje y el ruido, y qué problemas aparecen a gran escala.',
    why: 'Casi todo lo que se ejecuta hoy en hardware cuántico real tiene esta forma. Diseñarlo bien (cuántos parámetros, cuántos shots, qué optimizador) es ingeniería de software, y prepara el Módulo 8.',
    previous: 'En [[>qpu-computacion-hibrida|la lección 2.5]] vimos la idea del bucle híbrido sin qubits, y en [[>circuitos-variacionales|la 7.12]], el circuito y su coste.',
    next: 'Con esta lección termina el Módulo 7. El Módulo 8 trata la ingeniería de software cuántico: ciclo de vida, arquitectura, pruebas y operación de sistemas que incluyen componentes cuánticos como estos.',
  },

  objectives: [
    'Describir el reparto de trabajo entre la computadora clásica y la QPU en un algoritmo variacional.',
    'Calcular un gradiente con la regla del desplazamiento de parámetros.',
    'Contar los circuitos y shots que consume una optimización.',
    'Explicar el efecto de la tasa de aprendizaje, del ruido de los shots y de las mesetas estériles.',
  ],

  prerequisites: { lessons: ['circuitos-variacionales', 'qpu-computacion-hibrida'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En la lección 2.5 una perilla se ajustaba a mano hasta que la QPU devolvía la frecuencia buscada. Ahora la perilla son los parámetros de un circuito variacional, y quien la gira es un <b>optimizador</b> clásico. El conjunto es un <b>[[computacion-hibrida|programa híbrido]]</b>: ni la QPU ni la computadora clásica podrían hacerlo solas [@cerezo2021].' },
  ],

  levels: {
    comprender: {
      intro: 'El bucle, el gradiente, el simulador y sus problemas.',
      sections: [
        {
          id: 'bucle',
          title: 'El bucle',
          blocks: [
            { type: 'list', ordered: true, items: [
              '<b>Clásico:</b> elige unos parámetros iniciales.',
              '<b>Cuántico:</b> ejecuta los circuitos necesarios con esos parámetros y devuelve las estimaciones (recuentos o valores esperados).',
              '<b>Clásico:</b> calcula el coste y decide los siguientes parámetros.',
              'Se repite hasta que el coste deja de bajar o se agota el presupuesto de ejecuciones.',
            ] },
            { type: 'p', text: 'El optimizador más sencillo es el <b>descenso por gradiente</b>: calcular hacia dónde baja más deprisa el coste (el gradiente, con un signo menos) y dar un paso en esa dirección, multiplicado por la <b>tasa de aprendizaje</b> η. Es el mismo método que entrena las redes neuronales.' },
          ],
        },
        {
          id: 'gradiente',
          title: 'El gradiente, con el propio circuito',
          blocks: [
            { type: 'p', text: 'Para calcular cuánto cambia el coste al mover un ángulo no hace falta saber la fórmula del coste. La <b>[[desplazamiento-de-parametros|regla del desplazamiento de parámetros]]</b> dice que, para rotaciones como RY o RZ, la derivada es exactamente la mitad de la diferencia entre el coste con el ángulo aumentado 90° y con el ángulo reducido 90° [@mitarai2018; @schuld2019]. Son dos ejecuciones del mismo circuito con otros ángulos, algo que la QPU sabe hacer.' },
            { type: 'widget', id: 'optimizer-loop', caption: 'Coste X + Y + Z con RY(θ) y RZ(φ). Da pasos y mira el camino sobre el mapa y el coste en cada paso. Cambia la tasa de aprendizaje y los shots, o pulsa el mapa para empezar en otro punto. Semilla fija.' },
            { type: 'list', items: [
              '<b>Tasa de aprendizaje pequeña</b>: avanza seguro, pero necesita muchos pasos (y muchos circuitos).',
              '<b>Tasa grande</b>: los pasos se pasan del mínimo y el coste puede subir u oscilar.',
              '<b>Pocos shots</b>: el gradiente estimado tiene ruido, el camino se tuerce y el coste final queda algo por encima del mínimo.',
            ] },
          ],
        },
        {
          id: 'coste-total',
          title: 'Cuánto cuesta',
          blocks: [
            { type: 'p', text: 'Con P parámetros y un observable de T términos, cada paso de descenso por gradiente ejecuta $2 \\cdot P \\cdot T$ circuitos. En el simulador, $2 \\cdot 2 \\cdot 3 = 12$ por paso; con 1000 shots cada uno, 12 000 shots por paso. Un caso de química con cientos de parámetros y miles de términos lleva a millones de circuitos, y la comunicación entre la computadora clásica y la QPU (colas, latencia) puede dominar el tiempo total.' },
            { type: 'callout', kind: 'note', title: 'Otros optimizadores', text: 'Hay optimizadores que no usan gradientes (como COBYLA) y otros que estiman el gradiente de todos los parámetros a la vez con dos evaluaciones, a cambio de más ruido (como SPSA). Elegir el optimizador y el presupuesto de shots es una decisión de diseño con un gran impacto en el coste [@cerezo2021].' },
            { type: 'callout', kind: 'preview', title: 'Mesetas estériles', text: 'Con muchos qubits y ansatz muy genéricos, el gradiente se vuelve exponencialmente pequeño en casi todo el espacio de parámetros: el paisaje de coste es una llanura. Distinguir un gradiente tan pequeño del ruido de los shots exigiría un número exponencial de shots. Este fenómeno, las <b>[[meseta-esteril|mesetas estériles]]</b>, es uno de los principales obstáculos de los algoritmos variacionales y obliga a diseñar ansatz adaptados al problema [@mcclean2018; @cerezo2021].' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'La regla del desplazamiento de parámetros.',
      sections: [
        {
          id: 'regla',
          title: 'Una derivada con dos evaluaciones',
          key: 'Si un parámetro θ solo aparece en una rotación RX, RY o RZ, la derivada del coste es [C(θ + π/2) − C(θ − π/2)] / 2. No es una aproximación: es exacta.',
          blocks: [
            { type: 'math', tex: '\\frac{\\partial C}{\\partial \\theta} = \\frac{C(\\theta + \\pi/2) - C(\\theta - \\pi/2)}{2}' },
            { type: 'p', text: 'Ejemplo con C(θ) = cos θ + sen θ (lección 7.12): $C(\\theta + \\pi/2) = -\\operatorname{sen}\\theta + \\cos\\theta$ y $C(\\theta - \\pi/2) = \\operatorname{sen}\\theta - \\cos\\theta$. La mitad de la diferencia es $\\cos\\theta - \\operatorname{sen}\\theta$, que es justo la derivada de C.' },
            { deep: true, type: 'p', text: 'Para una rotación $R(\\theta) = e^{-i\\theta P/2}$ con P una matriz de Pauli, el coste, como función de ese parámetro, tiene siempre la forma $C(\\theta) = A + B\\cos\\theta + D\\operatorname{sen}\\theta$, porque el estado depende de θ a través de $\\cos(\\theta/2)$ y $\\operatorname{sen}(\\theta/2)$ y el coste es cuadrático en el estado. Para cualquier función de esa forma, $[C(\\theta + \\pi/2) - C(\\theta - \\pi/2)]/2 = -B\\operatorname{sen}\\theta + D\\cos\\theta = C^{\\prime}(\\theta)$. A diferencia de las diferencias finitas, que dividen por un desplazamiento pequeño y amplifican el ruido de los shots, aquí el desplazamiento es grande y el error estadístico no se amplifica [@schuld2019; @mitarai2018].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'El bucle completo en Python puro, con shots, y con el Estimator de Qiskit.',
      sections: [
        {
          id: 'python-hibrido',
          title: 'Descenso por gradiente con shots',
          blocks: [
            { type: 'code', lang: 'python', file: 'hibrido.py', code: `import math
import random
random.seed(2)

def coste(theta, shots):           # estima ⟨X⟩ + ⟨Z⟩ de RY(θ)|0⟩ con shots (2 circuitos)
    a, b = math.cos(theta / 2), math.sin(theta / 2)
    p0_z = a * a                         # circuito 1: medir directamente
    p0_x = ((a + b) / math.sqrt(2)) ** 2 # circuito 2: H y medir
    z = 2 * sum(random.random() < p0_z for _ in range(shots)) / shots - 1
    x = 2 * sum(random.random() < p0_x for _ in range(shots)) / shots - 1
    return x + z

theta, tasa, shots = 0.3, 0.4, 1000
circuitos = 0
for paso in range(1, 21):
    # Regla del desplazamiento de parámetros: dos evaluaciones con θ ± π/2
    grad = (coste(theta + math.pi / 2, shots) - coste(theta - math.pi / 2, shots)) / 2
    circuitos += 4
    theta -= tasa * grad              # el optimizador clásico actualiza el parámetro
    if paso % 4 == 0:
        exacto = math.sin(theta) + math.cos(theta)
        print(f"paso {paso:2}: θ = {math.degrees(theta) % 360:6.1f}°  coste exacto {exacto:+.4f}  circuitos ejecutados {circuitos}")`,
            output: `paso  4: θ =  278.4°  coste exacto -0.8430  circuitos ejecutados 16
paso  8: θ =  227.8°  coste exacto -1.4125  circuitos ejecutados 32
paso 12: θ =  224.8°  coste exacto -1.4142  circuitos ejecutados 48
paso 16: θ =  225.2°  coste exacto -1.4142  circuitos ejecutados 64
paso 20: θ =  225.0°  coste exacto -1.4142  circuitos ejecutados 80` },
            { type: 'list', items: [
              '<b>La función <code>coste</code> hace de QPU</b>: devuelve estimaciones con shots, no valores exactos. El resto del programa es clásico.',
              '<b>El ángulo baja desde 17° y da la vuelta</b> hasta 225°, el mínimo de la lección 7.12. Tras 20 pasos, 80 circuitos y 80 000 shots, oscila muy cerca de él por el ruido de los shots.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">import math
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.quantum_info import SparsePauliOp
from qiskit.primitives import StatevectorEstimator

a, b = Parameter("a"), Parameter("b")
qc = QuantumCircuit(1)
qc.ry(a, 0)
qc.rz(b, 0)
coste = SparsePauliOp(["X", "Y", "Z"])        # mínimo exacto: −√3 ≈ −1.7321
estimator = StatevectorEstimator()                 # exacto; en hardware habría error de shots

params, tasa = [0.3, 0.3], 0.3
for paso in range(1, 31):
    s = math.pi / 2                           # regla del desplazamiento de parámetros
    puntos = [params, [params[0] + s, params[1]], [params[0] - s, params[1]],
              [params[0], params[1] + s], [params[0], params[1] - s]]
    evs = estimator.run([(qc, coste, puntos)]).result()[0].data.evs
    grad = [(evs[1] - evs[2]) / 2, (evs[3] - evs[4]) / 2]
    params = [p - tasa * g for p, g in zip(params, grad)]
    if paso % 6 == 0:
        print(f"paso {paso:2}: coste {evs[0]:+.4f}")</code></pre>Salida con Qiskit 2.6.3:<pre><samp>paso  6: coste -1.4620
paso 12: coste -1.7319
paso 18: coste -1.7321
paso 24: coste -1.7321
paso 30: coste -1.7321</samp></pre>En cada paso, una sola llamada al Estimator evalúa los cinco puntos: los parámetros actuales y los cuatro desplazados. Es el mismo camino que sigue el simulador con tasa 0,3 y coste exacto. El coste impreso es el de los parámetros al empezar cada paso [@qiskit-estimator].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«El gradiente de un circuito se calcula con diferencias finitas, como en cualquier función».', reality: 'Se puede, pero amplifica el ruido de los shots. La regla del desplazamiento de parámetros da la derivada exacta con dos evaluaciones [@schuld2019].' },
    { myth: '«Más parámetros siempre dan mejores resultados».', reality: 'Cada parámetro añade circuitos por paso, y con ansatz grandes y genéricos aparecen las mesetas estériles [@mcclean2018].' },
    { myth: '«En un programa híbrido, la parte cuántica es la que más tarda».', reality: 'A menudo dominan las colas, la latencia de la comunicación y el número enorme de circuitos que pide el optimizador.' },
  ],

  summary: [
    'Un programa híbrido alterna evaluaciones en la QPU y optimización clásica [@cerezo2021].',
    'La regla del desplazamiento de parámetros da la derivada exacta con dos evaluaciones por parámetro [@mitarai2018; @schuld2019].',
    'Cada paso ejecuta 2 × parámetros × términos circuitos; la tasa de aprendizaje y los shots deciden la estabilidad y el coste.',
    'A gran escala, las mesetas estériles hacen que el gradiente sea indistinguible del ruido [@mcclean2018].',
  ],

  exercises: [
    { level: 'comprender', question: 'Un circuito tiene 20 parámetros y el observable 50 términos. ¿Cuántos circuitos ejecuta cada paso de descenso por gradiente con la regla del desplazamiento?', answer: '2 · 20 · 50 = 2000 circuitos por paso.' },
    { level: 'comprender', question: 'En el simulador, con tasa 1,5 el coste sube en algunos pasos. ¿Por qué?', answer: 'El paso es tan grande que salta por encima del mínimo y cae en una zona de coste más alto; después vuelve a saltar, y oscila.' },
    { level: 'matematico', question: 'Aplica la regla a C(θ) = cos θ en θ = 0 y comprueba que da la derivada.', answer: '[cos(π/2) − cos(−π/2)]/2 = (0 − 0)/2 = 0, y la derivada −sen 0 = 0. En θ = π/2: [cos π − cos 0]/2 = −1 = −sen(π/2).' },
    { level: 'implementar', question: 'En <code>hibrido.py</code>, cambia los shots a 50. ¿Qué pasa con el coste final?', answer: 'Con 50 shots el gradiente tiene mucho ruido: el ángulo sigue acercándose a 225°, pero oscila más y el coste exacto final queda algo por encima de −1,4142. Con la misma semilla, tras 20 pasos θ ≈ 228° y el coste es −1,4120.' },
  ],

  references: [
    { key: 'cerezo2021', use: 'Algoritmos variacionales: bucle híbrido, optimizadores y obstáculos.' },
    { key: 'mitarai2018', use: 'Regla del desplazamiento de parámetros.' },
    { key: 'schuld2019', use: 'Gradientes analíticos en hardware cuántico.' },
    { key: 'mcclean2018', use: 'Mesetas estériles.' },
    { key: 'qiskit-estimator', use: 'StatevectorEstimator con varios puntos por llamada.' },
  ],

  related: ['circuitos-variacionales', 'qpu-computacion-hibrida', 'shots-histogramas', 'que-es-isq', 'autovalores'],
  next: 'que-es-isq',
};
