// Lección 6.3 — Teleportación cuántica
// Salida de código obtenida con CPython 3.14 y con Qiskit 2.6.3 + Qiskit Aer 0.18.4
// (2026-12-23). El simulador usa una semilla fija (src/utils/hardware.js); los
// cálculos, src/utils/protocols.js. Orden de Qiskit: q0 es el bit de la derecha.
// Se apoya en los estados de Bell (4.4), la medición parcial (3.14, 5.10), la no
// clonación (3.17), la mezcla de un qubit de un par (5.12) y la no señalización (6.1).

export default {
  id: 'teleportacion',
  title: 'Teleportación cuántica',
  lede: 'Alice tiene un qubit en un estado que nadie conoce y quiere que Bob, en otro laboratorio, tenga ese mismo estado. No puede medirlo (lo destruiría) ni copiarlo (está prohibido). La teleportación lo consigue con un par de Bell compartido y dos bits clásicos. Es el protocolo cuántico más famoso y, para un programador, el primer ejemplo de circuito que toma decisiones a mitad de ejecución.',
  updated: '2026-12-23',
  essentials: [
    'La teleportación envía el estado de un qubit gastando un par de Bell y dos bits clásicos. No se mueve ningún qubit: el estado pasa de un qubit a otro.',
    'Alice combina su qubit con su mitad del par, mide dos bits y se los envía a Bob. Según los bits, Bob aplica X, Z, las dos o ninguna, y su qubit queda en el estado original.',
    'No contradice nada de lo anterior: el original se destruye al medir (no hay copia) y, sin los dos bits, Bob solo tiene resultados al azar (nada viaja más rápido que la luz).',
  ],

  context: {
    learn: 'El problema que resuelve la teleportación, los pasos del protocolo, por qué funciona, qué no hace y cómo se escribe con mediciones a mitad de circuito y compuertas condicionadas en Qiskit.',
    why: 'Permite trasladar un estado entre dos procesadores o dos nodos de una red sin enviar ese qubit, con pares de Bell repartidos de antemano. Además, es el ejemplo clásico de circuito dinámico: medir a mitad de un circuito y decidir qué compuertas aplicar según el resultado, algo que el software cuántico usa cada vez más.',
    previous: 'En [[>multiqubit-qiskit|la lección 4.4]] preparamos los estados de Bell; en [[>medicion-cuantica|la 3.14]] y [[>regla-de-born|la 5.10]], la medición de parte de un registro; en [[>qubits-logicos|la 3.17]], la no clonación; y en [[>que-es-protocolo|la 6.1]], la no señalización.',
    next: 'La lección 6.4 da la vuelta al intercambio: con un par de Bell y un qubit enviado, Alice transmite dos bits clásicos.',
  },

  objectives: [
    'Describir los pasos del protocolo de teleportación y los recursos que gasta.',
    'Elegir la corrección que debe aplicar Bob para cada resultado de Alice.',
    'Explicar por qué la teleportación no copia estados ni comunica más rápido que la luz.',
    'Escribir la teleportación con mediciones a mitad de circuito y compuertas condicionadas.',
  ],

  prerequisites: { lessons: ['estados-bell-recurso', 'regla-de-born'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'La <b>[[teleportacion-cuantica|teleportación cuántica]]</b> fue propuesta en 1993 por Bennett, Brassard, Crépeau, Jozsa, Peres y Wootters [@bennett1993]. El nombre es llamativo, pero no se transporta materia ni nada viaja instantáneamente: lo que pasa de Alice a Bob es el <em>estado</em>, las dos amplitudes $a$ y $b$ de $a|0\\rangle + b|1\\rangle$.' },
  ],

  levels: {
    comprender: {
      intro: 'El problema, los pasos del protocolo y lo que la teleportación no hace.',
      sections: [
        {
          id: 'problema',
          title: 'El problema',
          blocks: [
            { type: 'p', text: 'Alice tiene un qubit en un estado $|\\psi\\rangle = a|0\\rangle + b|1\\rangle$ que no conoce; por ejemplo, el resultado de un cálculo a medias. Quiere que Bob tenga ese estado. Las opciones evidentes fallan:' },
            { type: 'list', items: [
              '<b>Medirlo y enviar el resultado:</b> la medición da un solo bit y destruye las amplitudes (lección 3.14).',
              '<b>Copiarlo y enviar la copia:</b> los estados desconocidos no se pueden copiar (lección 3.17).',
              '<b>Enviar el qubit:</b> a veces sí se puede, pero el canal cuántico puede no existir en ese momento, o ser demasiado ruidoso para la distancia.',
            ] },
            { type: 'p', text: 'La teleportación aprovecha un par de Bell repartido antes, cuando el canal estaba disponible, y después solo necesita un canal clásico.' },
          ],
        },
        {
          id: 'pasos',
          title: 'Los pasos del protocolo',
          blocks: [
            { type: 'p', text: 'Hay tres qubits: q0 con el estado de Alice, q1 con su mitad del par y q2 con la mitad de Bob.' },
            { type: 'list', ordered: true, items: [
              '<b>Antes:</b> se prepara un par de Bell entre q1 y q2 (H y CNOT). Alice se queda q1; Bob se lleva q2.',
              '<b>Alice</b> aplica una CNOT de q0 a q1 y una H a q0.',
              '<b>Alice</b> mide q0 y q1 y obtiene dos bits. Se los envía a Bob por un canal clásico.',
              '<b>Bob</b> aplica X a q2 si el bit de q1 es 1, y después Z si el bit de q0 es 1. Su qubit queda en $|\\psi\\rangle$.',
            ] },
            { type: 'widget', id: 'teleportation', caption: 'Avanza paso a paso y observa las amplitudes. En el paso 4 puedes sortear el resultado de Alice o elegirlo; en el paso 5, elige las correcciones de Bob. Semilla fija.' },
            { type: 'p', text: 'La clave está en el paso 3: tras las compuertas de Alice, el estado de los tres qubits se puede agrupar según lo que medirá Alice, y en cada grupo el qubit de Bob ya contiene $a$ y $b$, solo que a veces intercambiadas o con un signo cambiado. Cada caso tiene una corrección:' },
            { type: 'table', head: ['Alice mide (q1 q0)', 'Bob tiene', 'Bob aplica'], rows: [
              ['00', '$a|0\\rangle + b|1\\rangle$', 'nada'],
              ['01', '$a|0\\rangle - b|1\\rangle$', 'Z'],
              ['10', '$a|1\\rangle + b|0\\rangle$', 'X'],
              ['11', '$a|1\\rangle - b|0\\rangle$', 'X y después Z'],
            ], caption: 'Los cuatro resultados salen con probabilidad 1/4, sea cual sea el estado: los dos bits no revelan nada sobre a y b.' },
          ],
        },
        {
          id: 'que-no-es',
          title: 'Lo que la teleportación no hace',
          blocks: [
            { type: 'list', items: [
              '<b>No copia.</b> Al medir, el qubit q0 de Alice queda en $|0\\rangle$ o $|1\\rangle$: el original desaparece justo cuando Bob puede reconstruirlo. Nunca existen dos copias (lección 3.17).',
              '<b>No es más rápida que la luz.</b> Hasta que llegan los dos bits, el qubit de Bob es una mezcla total (lección 5.12): no contiene ninguna información utilizable. Es la no señalización de la lección 6.1.',
              '<b>No necesita conocer el estado.</b> Ni Alice ni Bob saben cuánto valen $a$ y $b$, y no les hace falta.',
            ] },
            { type: 'p', text: 'El protocolo se demostró con fotones en 1997 [@bouwmeester1997] y, en 2017, entre una estación en tierra y un satélite, a distancias de hasta 1400 km [@ren2017].' },
          ],
        },
        {
          id: 'circuitos-dinamicos',
          title: 'Un circuito que decide a mitad de camino',
          blocks: [
            { type: 'p', text: 'Hasta ahora, todos los circuitos medían al final. La teleportación mide a mitad y aplica compuertas <em>solo si</em> sale cierto resultado: es un <code>if</code> dentro del circuito. Un circuito así se llama <b>[[circuito-dinamico|circuito dinámico]]</b>, y la técnica, alimentación clásica hacia delante (en inglés, <em>classical feedforward</em>). En Qiskit se escribe con <code>if_test</code> [@qiskit-feedforward].' },
            { type: 'callout', kind: 'warning', title: 'El if tiene que ser rápido', text: 'En una QPU, la decisión se toma mientras los demás qubits esperan y se degradan (lección 3.16). Por eso la lógica de un circuito dinámico la ejecuta la electrónica de control (lección 3.19), no el programa de Python, y los equipos limitan lo que se puede hacer dentro de un <code>if</code> [@qiskit-feedforward].' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Por qué el qubit de Bob ya contiene el estado antes de corregir.',
      sections: [
        {
          id: 'reescritura',
          title: 'El estado agrupado por resultados',
          key: 'Tras la CNOT y la H de Alice, el estado de los tres qubits es una suma de cuatro términos, uno por cada resultado de Alice. En cada uno, el qubit de Bob es |ψ⟩ con una X, una Z, las dos o ninguna.',
          blocks: [
            { type: 'math', tex: '\\tfrac12\\big[(a|0\\rangle + b|1\\rangle)|00\\rangle + (a|0\\rangle - b|1\\rangle)|01\\rangle + (a|1\\rangle + b|0\\rangle)|10\\rangle + (a|1\\rangle - b|0\\rangle)|11\\rangle\\big]', note: 'Orden de Qiskit: el qubit de Bob (q2) a la izquierda; después, q1 q0 de Alice.' },
            { type: 'p', text: 'Ejemplo: con $|\\psi\\rangle = 0{,}6|0\\rangle + 0{,}8i|1\\rangle$, si Alice obtiene 10, Bob tiene $0{,}8i|0\\rangle + 0{,}6|1\\rangle$. Una X intercambia las amplitudes y devuelve $0{,}6|0\\rangle + 0{,}8i|1\\rangle$. Es lo que imprime el programa del nivel 3.' },
            { deep: true, type: 'p', text: 'Derivación: se parte de $|\\psi\\rangle_{q0} \\otimes \\tfrac{1}{\\sqrt2}(|00\\rangle + |11\\rangle)_{q1 q2}$. La CNOT de q0 a q1 da $\\tfrac{1}{\\sqrt2}[a|0\\rangle(|00\\rangle + |11\\rangle) + b|1\\rangle(|10\\rangle + |01\\rangle)]$, y la H en q0 convierte $|0\\rangle$ en $\\tfrac{1}{\\sqrt2}(|0\\rangle + |1\\rangle)$ y $|1\\rangle$ en $\\tfrac{1}{\\sqrt2}(|0\\rangle - |1\\rangle)$. Agrupando por los valores de q0 y q1 sale la fórmula de arriba. Cada término tiene longitud al cuadrado $\\tfrac14(|a|^2 + |b|^2) = \\tfrac14$: los resultados son equiprobables (lección 5.10). Las correcciones también pueden hacerse sin medir a mitad de circuito, con una CNOT de q1 a q2 y una CZ de q0 a q2 seguidas de la medición: es el principio de medición diferida [@nielsen2010; @bennett1993].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'La teleportación en Python puro y como circuito dinámico de Qiskit.',
      sections: [
        {
          id: 'python-teleportacion',
          title: 'Teleportar en un simulador de tres qubits',
          blocks: [
            { type: 'code', lang: 'python', file: 'teleportacion.py', code: `import math
import random

random.seed(44)
r = 1 / math.sqrt(2)
H = [[r, r], [r, -r]]

def compuerta(estado, g, q):
    """Aplica la matriz 2×2 g al qubit q (q0 es el bit de la derecha)."""
    nuevo = estado[:]
    paso = 2 ** q
    for i in range(len(estado)):
        if (i // paso) % 2 == 0:               # i tiene q = 0; i + paso es la misma cadena con q = 1
            a, b = estado[i], estado[i + paso]
            nuevo[i] = g[0][0] * a + g[0][1] * b
            nuevo[i + paso] = g[1][0] * a + g[1][1] * b
    return nuevo

def cnot(estado, c, t):
    nuevo = estado[:]
    for i in range(len(estado)):
        if (i // 2 ** c) % 2 == 1 and (i // 2 ** t) % 2 == 0:
            j = i + 2 ** t
            nuevo[i], nuevo[j] = estado[j], estado[i]
    return nuevo

def ver(v):
    return [complex(round(z.real, 3), round(z.imag, 3)) + 0 for z in v]

def teleportar(a, b):
    e = [a, b, 0, 0, 0, 0, 0, 0]               # q0 = a|0⟩ + b|1⟩; q1 y q2 en |0⟩
    e = cnot(compuerta(e, H, 1), 1, 2)         # par de Bell: q1 para Alice, q2 para Bob
    e = compuerta(cnot(e, 0, 1), H, 0)         # Alice: CNOT de q0 a q1 y H en q0
    pesos = [abs(e[k]) ** 2 + abs(e[k + 4]) ** 2 for k in range(4)]
    k = random.choices(range(4), weights=pesos)[0]
    m1, m0 = k // 2, k % 2                     # Alice mide q1 y q0: dos bits
    n = math.sqrt(pesos[k])
    antes = [e[k] / n, e[k + 4] / n]           # lo que queda en q2, reescalado
    bob = antes
    if m1 == 1:
        bob = [bob[1], bob[0]]                 # Bob aplica X
    if m0 == 1:
        bob = [bob[0], -bob[1]]                # Bob aplica Z
    return f"{m1}{m0}", antes, bob

for _ in range(4):
    bits, antes, bob = teleportar(0.6, 0.8j)   # |ψ⟩ = 0,6|0⟩ + 0,8i|1⟩
    print("Alice envía", bits, "| Bob antes:", ver(antes), "| después:", ver(bob))`,
            output: `Alice envía 01 | Bob antes: [(0.6+0j), -0.8j] | después: [(0.6+0j), 0.8j]
Alice envía 10 | Bob antes: [0.8j, (0.6+0j)] | después: [(0.6+0j), 0.8j]
Alice envía 11 | Bob antes: [-0.8j, (0.6+0j)] | después: [(0.6+0j), 0.8j]
Alice envía 00 | Bob antes: [(0.6+0j), 0.8j] | después: [(0.6+0j), 0.8j]` },
            { type: 'list', items: [
              '<b><code>compuerta</code> y <code>cnot</code></b> generalizan las funciones de la lección 4.4 a cualquier número de qubits: la amplitud de índice $i$ corresponde a la cadena de $i$ en binario, con q0 a la derecha (lección 3.9).',
              '<b>La medición</b> es la de la lección 5.10: se sortea el resultado de q1 q0 con <code>random.choices</code>, se queda la parte compatible (las amplitudes $k$ y $k + 4$, con q2 = 0 y q2 = 1) y se reescala.',
              '<b>El <code>+ 0</code> de <code>ver</code></b> evita que se imprima −0 (lección 5.5).',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">import math
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit_aer import AerSimulator

theta = math.radians(60)
q = QuantumRegister(3, "q")
alice = ClassicalRegister(2, "alice")
bob = ClassicalRegister(1, "bob")
qc = QuantumCircuit(q, alice, bob)

qc.ry(theta, 0)                   # el estado que Alice quiere enviar
qc.h(1)
qc.cx(1, 2)                       # par de Bell: q1 para Alice, q2 para Bob
qc.cx(0, 1)
qc.h(0)
qc.measure(0, alice[0])
qc.measure(1, alice[1])
with qc.if_test((alice[1], 1)):   # si el bit de q1 es 1, Bob aplica X
    qc.x(2)
with qc.if_test((alice[0], 1)):   # si el bit de q0 es 1, Bob aplica Z
    qc.z(2)

qc.ry(-theta, 2)                  # comprobación: si Bob tiene el estado, esto lo devuelve a |0⟩
qc.measure(2, bob[0])

counts = AerSimulator(seed_simulator=7).run(qc, shots=1000).result().get_counts()
print(counts)                     # claves: "bob alice"</code></pre>Salida con Qiskit 2.6.3 y Qiskit Aer 0.18.4:<pre><samp>{'0 01': 253, '0 00': 227, '0 10': 272, '0 11': 248}</samp></pre>Alice obtiene cada resultado aproximadamente una vez de cada cuatro, y Bob, tras deshacer la preparación, mide siempre 0: tenía el estado. Con varios registros clásicos, cada clave separa sus bits con un espacio, empezando por el último registro. Se usa <code>AerSimulator</code> porque <code>StatevectorSampler</code> no ejecuta circuitos dinámicos [@qiskit-feedforward; @qiskit-aer-docs].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«La teleportación transporta el qubit, o la materia, de un sitio a otro».', reality: 'Solo pasa el estado: el qubit de Bob ya estaba allí desde que se repartió el par. Lo que viaja después son dos bits clásicos.' },
    { myth: '«Bob recibe el estado al instante, en cuanto Alice mide».', reality: 'Sin los dos bits, Bob tiene una mezcla total. Necesita esperar a que lleguen por un canal clásico [@bennett1993].' },
    { myth: '«La teleportación crea una copia del estado».', reality: 'El original se destruye al medir. Al final solo Bob tiene el estado: la no clonación se respeta [@wootters1982].' },
  ],

  summary: [
    'La teleportación envía el estado de un qubit gastando un par de Bell y dos bits clásicos [@bennett1993].',
    'Alice aplica CNOT y H, mide dos bits y los envía; Bob corrige con X si el bit de q1 es 1 y con Z si el de q0 es 1.',
    'No copia ni es más rápida que la luz. Se ha demostrado con fotones y entre tierra y un satélite [@bouwmeester1997; @ren2017].',
    'Es un circuito dinámico: mide a mitad de camino y aplica compuertas condicionadas, en Qiskit con if_test [@qiskit-feedforward].',
  ],

  exercises: [
    { level: 'comprender', question: 'Alice mide 01 (q1 = 0, q0 = 1). ¿Qué corrección aplica Bob? ¿Y si se equivoca y aplica X?', answer: 'Debe aplicar Z. Si aplica X, su qubit queda en $a|1\\rangle - b|0\\rangle$, que en general no es $|\\psi\\rangle$.' },
    { level: 'comprender', question: '¿Cuántos pares de Bell y cuántos bits hacen falta para teleportar 10 qubits?', answer: '10 pares de Bell y 20 bits clásicos: cada teleportación gasta un par y dos bits.' },
    { level: 'matematico', question: 'Con $|\\psi\\rangle = |1\\rangle$ ($a = 0$, $b = 1$), ¿qué tiene Bob en cada uno de los cuatro casos antes de corregir?', answer: 'Con la tabla: 00 → $|1\\rangle$; 01 → $-|1\\rangle$; 10 → $|0\\rangle$; 11 → $-|0\\rangle$. Tras corregir, siempre $|1\\rangle$: por ejemplo, en el caso 01, Z convierte $-|1\\rangle$ en $|1\\rangle$.' },
    { level: 'implementar', question: 'Modifica <code>teleportacion.py</code> para que Bob no aplique ninguna corrección y repite 1000 veces con $|\\psi\\rangle = |0\\rangle$. ¿Cuántas veces tiene Bob el estado correcto?', answer: 'Quita los dos <code>if</code> y cuenta los casos con <code>abs(bob[0]) > 0.999</code>. Con $|0\\rangle$, Bob tiene $|0\\rangle$ en los casos 00 y 01 (Z no cambia $|0\\rangle$): aproximadamente la mitad de las veces.' },
  ],

  references: [
    { key: 'bennett1993', use: 'Protocolo de teleportación.' },
    { key: 'bouwmeester1997', use: 'Primera demostración experimental con fotones.' },
    { key: 'ren2017', use: 'Teleportación entre tierra y satélite, hasta 1400 km.' },
    { key: 'wootters1982', use: 'No clonación.' },
    { key: 'nielsen2010', use: 'Derivación del protocolo y medición diferida.' },
    { key: 'qiskit-feedforward', use: 'Circuitos dinámicos con if_test.' },
    { key: 'qiskit-aer-docs', use: 'Simulación de circuitos dinámicos con AerSimulator.' },
  ],

  related: ['estados-bell-recurso', 'que-es-protocolo', 'medicion-cuantica', 'qubits-logicos', 'matrices-de-densidad'],
  next: 'superdense-coding',
};
