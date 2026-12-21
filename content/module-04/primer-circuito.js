// Lección 4.2 — Primer circuito con QuantumCircuit
// Salida de código obtenida con CPython 3.14 (2026-12-20). El programa de Qiskit
// se ejecutó con Qiskit 2.6.3 (salida copiada literalmente, incluido el dibujo).
// Sin temas adelantados: el circuito usa H y CNOT (Módulo 3); el simulador
// StatevectorSampler se presenta aquí solo para ejecutar, y se estudia en la 4.5.

export default {
  id: 'primer-circuito',
  title: 'Primer circuito con QuantumCircuit',
  lede: 'Un programa de Qiskit tiene siempre la misma forma: crear un circuito, añadirle compuertas y mediciones, y ejecutarlo. Esta lección escribe el primero, el par de Bell, y construye en Python puro un «mini Qiskit» para ver qué ocurre por dentro.',
  updated: '2026-12-20',
  essentials: [
    'QuantumCircuit(n, m) crea un circuito con n qubits, que empiezan en |0⟩, y m bits clásicos para guardar resultados.',
    'Cada método añade una instrucción: qc.h(0), qc.cx(0, 1), qc.measure(0, 0). Crear el circuito no lo ejecuta; solo lo describe.',
    'Para obtener resultados, un simulador o una QPU ejecuta el circuito muchas veces y devuelve recuentos.',
  ],

  context: {
    learn: 'Cómo se crea un QuantumCircuit, qué son sus registros cuánticos y clásicos, cómo se añaden compuertas y mediciones, cómo se dibuja y cómo se ejecuta por primera vez.',
    why: 'Es el «hola, mundo» de la computación cuántica. Todo programa posterior, del más sencillo a Grover o Shor, sigue el mismo patrón: describir el circuito y después ejecutarlo.',
    previous: 'En [[>entorno-desarrollo|la lección 4.1]] preparamos el entorno. En [[>circuitos-cuanticos|la 3.10]] aprendimos a leer circuitos y a simularlos con una lista de instrucciones.',
    next: 'La lección 4.3 recorre las compuertas de un qubit en Qiskit, incluidas las que tienen un ángulo como parámetro.',
  },

  objectives: [
    'Crear un QuantumCircuit con registros cuánticos y clásicos, y añadirle compuertas y mediciones.',
    'Distinguir entre describir un circuito y ejecutarlo.',
    'Ejecutar un circuito en un simulador y leer sus recuentos.',
  ],

  prerequisites: { lessons: ['entorno-desarrollo', 'circuitos-cuanticos'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En Qiskit, un circuito es un objeto de la clase <b>QuantumCircuit</b>. Funciona como un constructor de consultas en una base de datos: cada llamada añade una instrucción, pero nada se ejecuta hasta que se envía el circuito a un simulador o a una QPU [@qiskit-docs].' },
  ],

  levels: {
    comprender: {
      intro: 'Las partes de un programa, del dibujo al código y la ejecución.',
      sections: [
        {
          id: 'partes',
          title: 'Las tres partes de un programa',
          blocks: [
            { type: 'list', ordered: true, items: [
              '<b>Crear el circuito.</b> <code>QuantumCircuit(2, 2)</code> reserva 2 qubits, todos en $|0\\rangle$ (lección 3.10), y 2 bits clásicos, el registro donde se guardarán los resultados.',
              '<b>Añadir instrucciones.</b> <code>qc.h(0)</code> aplica H al qubit 0; <code>qc.cx(0, 1)</code>, una CNOT de 0 a 1; <code>qc.measure([0, 1], [0, 1])</code> mide el qubit 0 en el bit 0 y el 1 en el bit 1.',
              '<b>Ejecutar.</b> Un simulador, o una QPU, ejecuta el circuito tantas veces como shots se pidan y devuelve los recuentos (lección 3.15).',
            ] },
            { type: 'p', text: 'Los dos primeros pasos solo construyen una descripción, un objeto de Python que puedes dibujar, copiar o modificar. El tercero es el que gasta tiempo de simulador o de QPU.' },
          ],
        },
        {
          id: 'del-dibujo-al-codigo',
          title: 'Del dibujo al código',
          blocks: [
            { type: 'p', text: 'Cada compuerta del diagrama es una línea de código. Construye un circuito en el editor y mira cómo cambia su código de Qiskit:' },
            { type: 'widget', id: 'circuit-builder', options: { preset: 'Par de Bell', code: true }, caption: 'El código se genera a partir del dibujo, una línea por compuerta y en el orden de las columnas. measure_all() mide todos los qubits al final, como hace este editor.' },
            { type: 'callout', kind: 'note', title: 'Dos formas de medir', text: '<code>qc.measure_all()</code> añade por sí misma un registro clásico llamado <code>meas</code> y mide todos los qubits. Si creas el circuito con bits clásicos, <code>QuantumCircuit(2, 2)</code>, usas <code>qc.measure(qubits, bits)</code> y el registro se llama <code>c</code>. La diferencia importa al leer los resultados (lección 4.5).' },
          ],
        },
        {
          id: 'dibujar',
          title: 'Dibujar el circuito',
          blocks: [
            { type: 'p', text: '<code>print(qc.draw())</code> dibuja el circuito con caracteres, y <code>qc.draw("mpl")</code>, como imagen (necesita matplotlib). El dibujo usa los símbolos de la lección 3.10: la línea de arriba es q0, ● y ⊕ forman la CNOT y los medidores escriben en la doble línea del registro clásico.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Una medida del tamaño de un circuito.',
      sections: [
        {
          id: 'profundidad',
          title: 'Profundidad de un circuito',
          key: 'La profundidad es el número de pasos si se aplican a la vez todas las compuertas que actúan sobre qubits distintos. Se acerca más al tiempo de ejecución que el número de compuertas.',
          blocks: [
            { type: 'p', text: 'El par de Bell con mediciones tiene profundidad 3: la H, después la CNOT y después la medición del qubit 1. La medición del qubit 0 cabe en el mismo paso que la CNOT, porque no tiene que esperar a nada más. En Qiskit se obtiene con <code>qc.depth()</code> [@qiskit-docs].' },
            { type: 'p', text: 'Importa porque todo el circuito debe terminar antes de que los qubits pierdan su estado (lección 3.16): a menor profundidad, menos tiempo y menos errores.' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Un mini Qiskit en Python puro, y el mismo programa con Qiskit.',
      sections: [
        {
          id: 'python-mini-qiskit',
          title: 'Tu propio QuantumCircuit',
          blocks: [
            { type: 'code', lang: 'python', file: 'mini_qiskit.py', code: `import math
import random
from collections import Counter

r = 1 / math.sqrt(2)

def bit(cadena, q):
    return cadena[-1 - q]                  # como en Qiskit: q0 es el último carácter

def voltear(cadena, q):
    i = len(cadena) - 1 - q
    return cadena[:i] + ("1" if cadena[i] == "0" else "0") + cadena[i + 1:]

class CircuitoCuantico:
    """Un mini Qiskit: guarda instrucciones y después las simula (lección 3.10)."""

    def __init__(self, n):
        self.n = n
        self.instrucciones = []

    def h(self, q):
        self.instrucciones.append(("h", q))

    def x(self, q):
        self.instrucciones.append(("x", q))

    def cx(self, control, objetivo):
        self.instrucciones.append(("cx", control, objetivo))

    def amplitudes(self):
        estado = {"0" * self.n: 1.0}       # todos los qubits empiezan en 0
        for nombre, q, *resto in self.instrucciones:
            nuevo = {}
            for cadena, a in estado.items():
                if nombre == "x":
                    salidas = [(voltear(cadena, q), a)]
                elif nombre == "cx":
                    salidas = [(voltear(cadena, resto[0]) if bit(cadena, q) == "1" else cadena, a)]
                else:                      # h: la mezcla
                    signo = -1 if bit(cadena, q) == "1" else 1
                    cero = cadena if bit(cadena, q) == "0" else voltear(cadena, q)
                    salidas = [(cero, r * a), (voltear(cero, q), signo * r * a)]
                for c, amp in salidas:
                    nuevo[c] = nuevo.get(c, 0) + amp
            estado = {c: amp for c, amp in nuevo.items() if abs(amp) > 1e-12}
        return estado

    def ejecutar(self, shots):
        estado = self.amplitudes()
        cadenas = list(estado)
        pesos = [amp ** 2 for amp in estado.values()]
        return dict(Counter(random.choices(cadenas, weights=pesos, k=shots)))

random.seed(1)
qc = CircuitoCuantico(2)               # en Qiskit: qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
print("instrucciones:", qc.instrucciones)
print("amplitudes:", {c: round(a, 3) for c, a in qc.amplitudes().items()})
print("recuentos:", qc.ejecutar(1000))`,
            output: `instrucciones: [('h', 0), ('cx', 0, 1)]
amplitudes: {'00': 0.707, '11': 0.707}
recuentos: {'00': 473, '11': 527}` },
            { type: 'list', items: [
              '<b>Los métodos <code>h</code>, <code>x</code> y <code>cx</code> solo guardan la instrucción</b>, como en Qiskit: describir no es ejecutar.',
              '<b><code>amplitudes()</code></b> es el simulador de la lección 3.10 dentro de la clase: sigue el estado instrucción a instrucción.',
              '<b><code>ejecutar()</code></b> sortea los shots con las probabilidades, como el simulador de la lección 3.15.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

qc = QuantumCircuit(2, 2)        # 2 qubits y 2 bits clásicos; los qubits empiezan en |0⟩
qc.h(0)                          # mezcla el qubit 0
qc.cx(0, 1)                      # CNOT: control 0, objetivo 1
qc.measure([0, 1], [0, 1])       # qubit 0 → bit 0, qubit 1 → bit 1

print(qc.draw())
print("qubits:", qc.num_qubits, "| bits:", qc.num_clbits, "| profundidad:", qc.depth())

sampler = StatevectorSampler(seed=1)
resultado = sampler.run([qc], shots=1000).result()[0]
print("recuentos:", resultado.data.c.get_counts())</code></pre>Salida con Qiskit 2.6.3:<pre><samp>     ┌───┐     ┌─┐
q_0: ┤ H ├──■──┤M├───
     └───┘┌─┴─┐└╥┘┌─┐
q_1: ─────┤ X ├─╫─┤M├
          └───┘ ║ └╥┘
c: 2/═══════════╩══╩═
                0  1
qubits: 2 | bits: 2 | profundidad: 3
recuentos: {'11': 493, '00': 507}</samp></pre>Los recuentos no coinciden con los del mini Qiskit porque cada programa usa su propio generador de números aleatorios; los dos reparten los shots entre <code>00</code> y <code>11</code>, mitad y mitad [@qiskit-primitives].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«qc.h(0) aplica la compuerta en ese momento».', reality: 'Solo la añade a la descripción del circuito. Nada se ejecuta hasta que se envía el circuito a un simulador o a una QPU.' },
    { myth: '«Un circuito se ejecuta una vez y da el estado».', reality: 'Se ejecuta muchas veces (shots) y devuelve recuentos de cadenas de bits, nunca las amplitudes (lección 3.15).' },
    { myth: '«Hay que declarar siempre los bits clásicos».', reality: 'measure_all() los crea automáticamente, en un registro llamado meas.' },
  ],

  summary: [
    'Un programa de Qiskit crea un QuantumCircuit, le añade instrucciones y lo ejecuta [@qiskit-docs].',
    'QuantumCircuit(n, m): n qubits que empiezan en |0⟩ y m bits clásicos; measure_all() mide todo en un registro llamado meas.',
    'La profundidad cuenta los pasos si las compuertas sobre qubits distintos van a la vez: se obtiene con qc.depth().',
    'Un sampler ejecuta el circuito con los shots pedidos y devuelve recuentos [@qiskit-primitives].',
  ],

  exercises: [
    { level: 'comprender', question: '¿Qué cadenas pueden salir del circuito <code>qc = QuantumCircuit(2); qc.x(1); qc.measure_all()</code>?', answer: 'Solo <code>10</code>: el qubit 1 vale 1 y es el bit de la izquierda (lección 3.9).' },
    { level: 'comprender', question: '¿Qué diferencia hay entre <code>qc.measure_all()</code> y <code>qc.measure([0, 1], [0, 1])</code> en un circuito creado con <code>QuantumCircuit(2, 2)</code>?', answer: 'measure([0, 1], [0, 1]) usa los dos bits clásicos que ya tiene el circuito (registro c). measure_all() añade un registro nuevo, meas, con otros dos bits: el circuito acabaría con cuatro bits clásicos, dos de ellos sin usar.' },
    { level: 'matematico', question: '¿Qué profundidad tiene un circuito de 3 qubits con H en los tres y después una CNOT de q0 a q1, sin mediciones?', answer: '2: las tres H van en el mismo paso, y la CNOT en el siguiente.' },
    { level: 'implementar', question: 'Usa <code>CircuitoCuantico</code> para preparar el estado GHZ de 3 qubits y ejecútalo 1000 veces.', answer: '<pre><code class="language-python">qc = CircuitoCuantico(3)\nqc.h(0)\nqc.cx(0, 1)\nqc.cx(0, 2)\nprint(qc.ejecutar(1000))</code></pre>Salen solo <code>000</code> y <code>111</code>, aproximadamente mitad y mitad.' },
  ],

  references: [
    { key: 'qiskit-docs', use: 'QuantumCircuit, dibujo y profundidad.' },
    { key: 'qiskit-primitives', use: 'Ejecución con StatevectorSampler y lectura de recuentos.' },
  ],

  related: ['entorno-desarrollo', 'circuitos-cuanticos', 'compuertas-qiskit', 'medicion-simulacion-qiskit'],
  next: 'compuertas-qiskit',
};
