// Lección 7.12 — Circuitos parametrizados y variacionales
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 (2026-12-24). El simulador usa
// src/utils/algorithms.js y una semilla fija para los shots. Se apoya en la esfera de Bloch (3.4),
// los parámetros de Qiskit (4.3), el Estimator (4.5) y los valores esperados (5.7).

export default {
  id: 'circuitos-variacionales',
  title: 'Circuitos parametrizados y variacionales',
  lede: 'Los algoritmos de Grover y Shor necesitan computadoras tolerantes a fallos. Los algoritmos variacionales intentan sacar partido del hardware ruidoso actual con otra estrategia: un circuito corto con ángulos ajustables, cuyo resultado se resume en un número, el coste. Una computadora clásica busca los ángulos que hacen ese coste lo más pequeño posible.',
  updated: '2026-12-24',
  essentials: [
    'Un circuito variacional es un circuito parametrizado (un ansatz) cuyo resultado se mide como el valor esperado de un observable: el coste.',
    'Cambiar los parámetros mueve el estado y cambia el coste; el objetivo es encontrar los parámetros que lo minimizan.',
    'El principio variacional garantiza que el coste nunca baja del menor autovalor del observable, así que minimizarlo aproxima ese autovalor: es la idea de VQE.',
    'Con hardware real, el coste se estima con shots y tiene error estadístico. Cada término del observable necesita su propio circuito de medición.',
  ],

  context: {
    learn: 'Qué es un circuito variacional, qué es un ansatz, cómo se define y se estima el coste, qué garantiza el principio variacional y por qué estos algoritmos son candidatos para el hardware actual.',
    why: 'Los algoritmos variacionales son los que más se ejecutan hoy en hardware real, en química, optimización y aprendizaje automático. Entender su coste y sus límites es necesario para evaluar sus resultados.',
    previous: 'En [[>compuertas-qiskit|la lección 4.3]] vimos los parámetros de Qiskit; en [[>medicion-simulacion-qiskit|la 4.5]], el Estimator; y en [[>autovalores|la 5.7]], el valor esperado de un observable.',
    next: 'La lección 7.13 cierra el módulo con el bucle híbrido completo: cómo un optimizador clásico ajusta los parámetros y cuánto cuesta.',
  },

  objectives: [
    'Definir circuito variacional, ansatz y función de coste.',
    'Calcular el coste de un circuito de un qubit a partir de los valores esperados.',
    'Explicar el principio variacional y su uso en VQE.',
    'Explicar por qué el coste estimado con shots tiene error y cuántos circuitos exige.',
  ],

  prerequisites: { lessons: ['autovalores', 'compuertas-qiskit'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En la lección 4.3 usamos <code>Parameter</code> para dejar un ángulo pendiente, como en una consulta SQL preparada. Un <b>[[circuito-variacional|circuito variacional]]</b> lleva esa idea al centro del algoritmo: el circuito es fijo, los ángulos son las variables y el resultado es un número que se quiere minimizar [@peruzzo2014; @cerezo2021].' },
  ],

  levels: {
    comprender: {
      intro: 'Ansatz, coste, el paisaje de coste y el error de los shots.',
      sections: [
        {
          id: 'piezas',
          title: 'Ansatz y coste',
          blocks: [
            { type: 'list', items: [
              '<b>[[ansatz|Ansatz]]</b> (palabra alemana, «planteamiento»): la forma del circuito, con compuertas fijas y rotaciones con parámetros. Por ejemplo, RY(θ) seguida de RZ(φ) en un qubit.',
              '<b>Coste</b>: el valor esperado de un observable (lección 5.7). Por ejemplo, X + Z: la suma de lo que daría, de media, medir X y medir Z.',
              '<b>Optimización</b>: buscar los parámetros con el menor coste. La hace una computadora clásica (lección 7.13).',
            ] },
            { type: 'p', text: 'Con RY(θ) sobre |0⟩, el estado recorre un meridiano de la esfera de Bloch (lección 3.4). Medir Z da, de media, cos θ; medir X, sen θ. El coste X + Z es cos θ + sen θ: vale 1 en θ = 0, llega a √2 en 45° y baja a −√2 ≈ −1,414 en 225°, su mínimo.' },
            { type: 'widget', id: 'variational-landscape', caption: 'Mueve θ (y φ, con dos parámetros) y mira el coste. «Estimar con shots» simula lo que daría el hardware: cada estimación sale distinta. Semilla fija.' },
          ],
        },
        {
          id: 'shots',
          title: 'Estimar el coste cuesta circuitos y shots',
          blocks: [
            { type: 'p', text: 'En hardware real no se obtiene el valor esperado, sino una estimación con un número finito de shots, con un error que baja como $1/\\sqrt{\\text{shots}}$ (lección 3.15): con 100 shots, del orden de ±0,1; con 10 000, de ±0,01. Además, X, Y y Z no se pueden medir a la vez: cada término del observable necesita su propio circuito, con un cambio de base antes de medir (H para X, por ejemplo). El coste X + Y + Z exige tres circuitos por estimación.' },
            { type: 'callout', kind: 'note', title: 'En la práctica', text: 'Los observables de química tienen miles o millones de términos. Agruparlos en conjuntos que se puedan medir a la vez y repartir los shots con inteligencia es una parte importante de la ingeniería de estos algoritmos. El Estimator de Qiskit hace parte de ese trabajo por nosotros [@qiskit-estimator].' },
          ],
        },
        {
          id: 'para-que',
          title: 'Para qué sirven',
          blocks: [
            { type: 'list', items: [
              '<b>Química (VQE)</b>: la energía de una molécula es el menor autovalor de un observable, el hamiltoniano. Minimizar su valor esperado da una aproximación de esa energía [@peruzzo2014].',
              '<b>Optimización (QAOA)</b>: el coste codifica un problema combinatorio, y el ansatz tiene una forma especial inspirada en el problema [@farhi2014].',
              '<b>Aprendizaje automático</b>: el circuito hace de modelo con parámetros entrenables.',
            ] },
            { type: 'callout', kind: 'warning', title: 'Sin ventaja garantizada', text: 'A diferencia de Shor o Grover, los algoritmos variacionales son heurísticos: no hay ningún teorema que garantice que encuentren el mínimo, ni que lo hagan más deprisa que un método clásico. Son candidatos razonables para el hardware ruidoso porque usan circuitos cortos, pero su utilidad práctica sigue en estudio [@cerezo2021].' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'El coste de un qubit y el principio variacional.',
      sections: [
        {
          id: 'coste',
          title: 'El coste en la esfera de Bloch',
          key: 'Tras RY(θ) y RZ(φ), los valores esperados de X, Y y Z son las coordenadas del punto en la esfera de Bloch. El coste a·X + b·Y + c·Z es el producto escalar de ese punto con (a, b, c), y su mínimo es −√(a² + b² + c²).',
          blocks: [
            { type: 'math', tex: '\\langle X\\rangle = \\operatorname{sen}\\theta\\cos\\varphi, \\quad \\langle Y\\rangle = \\operatorname{sen}\\theta\\operatorname{sen}\\varphi, \\quad \\langle Z\\rangle = \\cos\\theta' },
            { type: 'p', text: 'Ejemplo: con X + Y + Z, el mínimo es $-\\sqrt3 \\approx -1{,}732$ y se alcanza cuando el punto de Bloch apunta en la dirección opuesta a (1, 1, 1): θ ≈ 125,3° y φ = 225°. En el simulador, es la zona más oscura del mapa.' },
            { deep: true, type: 'p', text: '<b>Principio variacional.</b> Si H es hermítico con autovalores $\\lambda_0 \\le \\lambda_1 \\le \\cdots$ y autovectores ortonormales $|e_j\\rangle$, cualquier estado se escribe $|\\psi\\rangle = \\sum_j c_j|e_j\\rangle$, y $\\langle\\psi|H|\\psi\\rangle = \\sum_j |c_j|^2\\lambda_j \\ge \\lambda_0\\sum_j|c_j|^2 = \\lambda_0$ (lecciones 5.6 y 5.7). Así que el coste nunca baja de $\\lambda_0$, y lo alcanza solo si el estado es el autovector correspondiente. Para $X + Y + Z$, la matriz tiene autovalores $\\pm\\sqrt3$, lo que confirma el mínimo. Que el ansatz pueda o no llegar a ese autovector depende de su forma: con un solo parámetro no siempre es posible [@cerezo2021].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'El coste de RY(θ) en Python puro y con el Estimator de Qiskit.',
      sections: [
        {
          id: 'python-variacional',
          title: 'Recorrer el paisaje de coste',
          blocks: [
            { type: 'code', lang: 'python', file: 'variacional.py', code: `import math

def estado(theta):                 # RY(θ)|0⟩: amplitudes reales
    return math.cos(theta / 2), math.sin(theta / 2)

def valor_z(a, b):                 # medir directamente: P(0) − P(1)
    return a * a - b * b

def valor_x(a, b):                 # aplicar H y medir: P(0) − P(1)
    r = 2 ** -0.5
    return (r * (a + b)) ** 2 - (r * (a - b)) ** 2

def coste(grados):                 # observable X + Z
    a, b = estado(math.radians(grados))
    return valor_x(a, b) + valor_z(a, b)

for g in range(0, 360, 45):
    print(f"θ = {g:3}°: coste = {round(coste(g), 4) + 0:+.4f}")
mejor = min(range(0, 360, 5), key=coste)
print(f"mínimo de la malla: θ = {mejor}°, coste {coste(mejor):+.4f}  (exacto: −√2 = {-math.sqrt(2):+.4f})")`,
            output: `θ =   0°: coste = +1.0000
θ =  45°: coste = +1.4142
θ =  90°: coste = +1.0000
θ = 135°: coste = +0.0000
θ = 180°: coste = -1.0000
θ = 225°: coste = -1.4142
θ = 270°: coste = -1.0000
θ = 315°: coste = +0.0000
mínimo de la malla: θ = 225°, coste -1.4142  (exacto: −√2 = -1.4142)` },
            { type: 'list', items: [
              '<b><code>valor_x</code></b> es el cambio de base: aplicar H y medir en la base 0/1 equivale a medir X (lección 5.10).',
              '<b>Buscar en una malla</b> funciona con un parámetro; con decenas, el número de puntos crece exponencialmente. Por eso hacen falta optimizadores (lección 7.13).',
              '<b><code>round(…) + 0</code></b> evita que se imprima «−0.0000» por errores de redondeo minúsculos.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">import math
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.quantum_info import SparsePauliOp
from qiskit.primitives import StatevectorEstimator

theta = Parameter("θ")
qc = QuantumCircuit(1)
qc.ry(theta, 0)                               # circuito parametrizado (ansatz)
coste = SparsePauliOp(["X", "Z"])             # observable X + Z

angulos = [[math.radians(g)] for g in range(0, 360, 45)]
resultado = StatevectorEstimator().run([(qc, coste, angulos)]).result()[0]
print([round(float(v), 4) + 0 for v in resultado.data.evs])</code></pre>Salida con Qiskit 2.6.3:<pre><samp>[1.0, 1.4142, 1.0, 0.0, -1.0, -1.4142, -1.0, 0.0]</samp></pre><code>SparsePauliOp(["X", "Z"])</code> es el observable X + Z. El Estimator recibe en una sola llamada el circuito, el observable y los ocho valores de θ, y devuelve los ocho valores esperados en <code>evs</code>. <code>StatevectorEstimator</code> los calcula de forma exacta; un Estimator de hardware los estimaría con shots [@qiskit-estimator].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Un algoritmo variacional encuentra siempre el mínimo».', reality: 'Es heurístico: puede quedarse en un mínimo local, o el ansatz puede no ser capaz de representar la solución [@cerezo2021].' },
    { myth: '«El circuito cuántico hace la optimización».', reality: 'El circuito solo evalúa el coste; la optimización la hace una computadora clásica.' },
    { myth: '«El coste medido en hardware es el valor esperado».', reality: 'Es una estimación con error estadístico, que baja como 1/√shots, y con el error del ruido del hardware.' },
  ],

  summary: [
    'Un circuito variacional es un ansatz con parámetros cuyo coste es el valor esperado de un observable [@peruzzo2014; @cerezo2021].',
    'Con un qubit, el coste a·X + b·Y + c·Z es un producto escalar en la esfera de Bloch y su mínimo es −√(a² + b² + c²).',
    'El principio variacional: el coste nunca baja del menor autovalor; minimizarlo lo aproxima (VQE).',
    'Estimar el coste exige un circuito por término y muchos shots; el Estimator de Qiskit lo gestiona [@qiskit-estimator].',
  ],

  exercises: [
    { level: 'comprender', question: 'Con RY(θ) y el coste Z, ¿qué θ da el mínimo y cuánto vale?', answer: 'θ = 180°: el estado es |1⟩ y el coste es −1.' },
    { level: 'comprender', question: 'Con 100 shots el error es de unas ±0,1. ¿Cuántos shots hacen falta para un error de ±0,01?', answer: 'El error baja como 1/√shots: para dividirlo por 10 hacen falta 100 veces más shots, unos 10 000.' },
    { level: 'matematico', question: '¿Cuál es el mínimo del coste 3X + 4Z con un qubit?', answer: '−√(9 + 16) = −5.' },
    { level: 'implementar', question: 'Cambia el coste de <code>variacional.py</code> a X − Z. ¿Dónde está el mínimo?', answer: 'sen θ − cos θ es mínimo en θ = 315° (es decir, −45°), con valor −√2.' },
  ],

  references: [
    { key: 'peruzzo2014', use: 'Algoritmo variacional VQE.' },
    { key: 'farhi2014', use: 'QAOA.' },
    { key: 'cerezo2021', use: 'Revisión de los algoritmos variacionales y sus límites.' },
    { key: 'qiskit-estimator', use: 'StatevectorEstimator: valores esperados exactos.' },
  ],

  related: ['programas-hibridos', 'autovalores', 'compuertas-qiskit', 'qpu-computacion-hibrida', 'esfera-de-bloch'],
  next: 'programas-hibridos',
};
