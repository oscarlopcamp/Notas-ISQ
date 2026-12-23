// Lección 6.4 — Codificación superdensa
// Salida de código obtenida con CPython 3.14 y Qiskit 2.6.3 (2026-12-23). El simulador
// usa una semilla fija (src/utils/hardware.js); los cálculos, src/utils/protocols.js.
// Se apoya en los estados de Bell y su distinción (4.4), la mezcla de un qubit de un
// par (5.12), la cota de un bit por qubit (6.1, a gran escala) y la teleportación (6.3).

export default {
  id: 'superdense-coding',
  title: 'Codificación superdensa',
  lede: 'En la lección 6.1 vimos que un qubit enviado no puede llevar más de un bit clásico. La codificación superdensa envía dos con un solo qubit, sin contradecir esa regla: el truco está en el par de Bell que Alice y Bob compartían de antemano. Es la teleportación al revés.',
  updated: '2026-12-23',
  essentials: [
    'Con un par de Bell compartido, Alice envía dos bits clásicos mandando a Bob un solo qubit.',
    'Alice codifica tocando solo su qubit: nada, X, Z o las dos convierten el par en uno de los cuatro estados de Bell. Bob, con los dos qubits, deshace el par y lee los dos bits.',
    'Es la teleportación al revés: gasta un par de Bell y un qubit enviado para transmitir dos bits. El qubit enviado, por sí solo, no revela nada del mensaje.',
  ],

  context: {
    learn: 'Cómo se envían dos bits con un qubit usando un par de Bell, por qué funciona, qué ve quien intercepte el qubit y en qué se parece y se diferencia de la teleportación.',
    why: 'Es el ejemplo más directo de que el entrelazamiento es un recurso con valor medible: con un par de Bell, un canal cuántico transporta el doble de bits. También muestra cómo se distinguen los cuatro estados de Bell, una operación que reaparece en muchos protocolos.',
    previous: 'En [[>multiqubit-qiskit|la lección 4.4]] vimos que una CNOT y una H distinguen los cuatro estados de Bell; en [[>que-es-protocolo|la 6.1]], que un qubit lleva como mucho un bit sin entrelazamiento; y en [[>teleportacion|la 6.3]], la teleportación.',
    next: 'Con esta lección termina el Módulo 6. El Módulo 7 pasa de la comunicación al cálculo: los algoritmos cuánticos.',
  },

  objectives: [
    'Describir los pasos de la codificación superdensa y los recursos que gasta.',
    'Elegir las compuertas de Alice para cada mensaje de dos bits.',
    'Explicar por qué el qubit enviado, por sí solo, no revela el mensaje.',
    'Comparar la codificación superdensa con la teleportación.',
  ],

  prerequisites: { lessons: ['teleportacion'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'La <b>[[codificacion-superdensa|codificación superdensa]]</b> fue propuesta por Charles Bennett y Stephen Wiesner en 1992, un año antes que la teleportación [@bennett1992]. Usa los mismos ingredientes en el orden contrario: en vez de enviar un qubit con dos bits, envía dos bits con un qubit.' },
  ],

  levels: {
    comprender: {
      intro: 'Los pasos, el simulador y por qué funciona.',
      sections: [
        {
          id: 'pasos',
          title: 'Los pasos del protocolo',
          blocks: [
            { type: 'list', ordered: true, items: [
              '<b>Antes:</b> se reparte un par de Bell $\\tfrac{1}{\\sqrt2}(|00\\rangle + |11\\rangle)$. Alice se queda q0 y Bob q1.',
              '<b>Alice</b> elige un mensaje de dos bits y toca solo su qubit: X si el bit de la izquierda es 1, y Z si el de la derecha es 1.',
              '<b>Alice</b> envía su qubit a Bob por un canal cuántico. Es el único qubit que viaja.',
              '<b>Bob</b>, que ahora tiene los dos qubits, aplica una CNOT de q0 a q1 y una H a q0, mide y lee el mensaje.',
            ] },
            { type: 'table', head: ['Mensaje', 'Alice aplica', 'Estado del par', 'Bob lee'], rows: [
              ['00', 'nada', 'Φ+ = $\\tfrac{1}{\\sqrt2}(|00\\rangle + |11\\rangle)$', '00'],
              ['01', 'Z', 'Φ− = $\\tfrac{1}{\\sqrt2}(|00\\rangle - |11\\rangle)$', '01'],
              ['10', 'X', 'Ψ+ = $\\tfrac{1}{\\sqrt2}(|01\\rangle + |10\\rangle)$', '10'],
              ['11', 'X y después Z', 'Ψ− = $\\tfrac{1}{\\sqrt2}(|01\\rangle - |10\\rangle)$', '11'],
            ], caption: 'En el último caso el par queda en −Ψ−, que es Ψ− salvo una fase global (lección 5.11). Las cadenas siguen el orden de Qiskit: q1 a la izquierda.' },
            { type: 'widget', id: 'superdense', caption: 'Elige un mensaje, prueba compuertas y envía. Activa la interceptación para ver qué obtiene quien mide el qubit por el camino. Semilla fija.' },
          ],
        },
        {
          id: 'por-que',
          title: 'Por qué funciona',
          blocks: [
            { type: 'p', text: 'Con solo tocar su mitad, Alice puede convertir el par en cualquiera de los cuatro estados de Bell. Esos cuatro estados se distinguen con certeza, como vimos en la lección 4.4: la CNOT y la H de Bob son la preparación del par hecha al revés, y llevan cada estado de Bell a una cadena distinta. Distinguir así los cuatro estados de Bell se llama <b>medición en la base de Bell</b>.' },
            { type: 'p', text: 'Lo curioso es dónde está el mensaje. No está en el qubit de Alice: mirado por separado, ese qubit es una mezcla total (lección 5.12), sea cual sea el mensaje. Está en la relación entre los dos qubits, y solo quien tiene los dos puede leerlo. Por eso, quien intercepte el qubit por el camino y lo mida obtiene 0 o 1 al azar, no aprende nada y, además, altera el par: Bob ya no lee bien el mensaje.' },
            { type: 'callout', kind: 'note', title: 'No es dar algo a cambio de nada', text: 'Para repartir el par de Bell también hubo que enviar un qubit. Contando ese envío, se mandaron dos qubits para dos bits. La ventaja es que el par se puede repartir antes, cuando el canal está libre, y gastarse después para enviar el doble de rápido. La cota de un bit por qubit de la lección 6.1 se cumple: con un ebit, el máximo es dos bits por qubit enviado [@nielsen2010].' },
          ],
        },
        {
          id: 'comparacion',
          title: 'Dos protocolos simétricos',
          blocks: [
            { type: 'table', head: ['', 'Teleportación (6.3)', 'Codificación superdensa (6.4)'], rows: [
              ['Gasta', '1 par de Bell y 2 bits clásicos', '1 par de Bell y 1 qubit enviado'],
              ['Consigue', 'Enviar 1 qubit', 'Enviar 2 bits clásicos'],
              ['Alice', 'CNOT y H, mide y envía dos bits', 'X y/o Z en su qubit, y lo envía'],
              ['Bob', 'Corrige con X y/o Z', 'CNOT y H, mide y lee dos bits'],
            ] },
            { type: 'p', text: 'La codificación superdensa se demostró con fotones en 1996. Aquel experimento transmitía uno de tres mensajes posibles manipulando solo una de las dos partículas entrelazadas: unos 1,58 bits, no los dos del protocolo ideal, pero sí más del bit que permite una partícula sin entrelazamiento [@mattle1996].' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'El recorrido de un mensaje, amplitud por amplitud.',
      sections: [
        {
          id: 'recorrido',
          title: 'De Φ+ al mensaje',
          key: 'X en el qubit de Alice cambia el valor de q0 en cada cadena; Z cambia el signo cuando q0 vale 1. Así salen los cuatro estados de Bell, y la CNOT y la H de Bob los llevan a 00, 01, 10 y 11.',
          blocks: [
            { type: 'math', tex: '\\Phi^+ \\xrightarrow{\\;X\\;} \\tfrac{1}{\\sqrt2}(|01\\rangle + |10\\rangle) \\xrightarrow{\\text{CNOT}} \\tfrac{1}{\\sqrt2}(|11\\rangle + |10\\rangle) = |1\\rangle|{+}\\rangle \\xrightarrow{\\;H\\;} |10\\rangle' },
            { type: 'p', text: 'Ejemplo: el mensaje 10. La X convierte $|00\\rangle$ en $|01\\rangle$ y $|11\\rangle$ en $|10\\rangle$. La CNOT de Bob, que actúa cuando q0 vale 1, convierte $|01\\rangle$ en $|11\\rangle$. Queda q1 en $|1\\rangle$ y q0 en $|+\\rangle$, y la H lleva $|+\\rangle$ a $|0\\rangle$: Bob lee 10.' },
            { deep: true, type: 'p', text: 'Los cuatro estados de Bell son ortogonales dos a dos, por ejemplo $\\langle\\Phi^+|\\Psi^+\\rangle = 0$, y forman una base ortonormal del espacio de dos qubits (lección 5.3). La CNOT seguida de H en q0 es una matriz unitaria que lleva esa base a la base 0/1, así que medir después en la base 0/1 equivale a medir en la base de Bell (lección 5.10). La cota de Holevo implica que, con un ebit compartido, un qubit enviado no puede llevar más de dos bits: la codificación superdensa es óptima [@nielsen2010; @bennett1992].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'La codificación superdensa en Python puro y en Qiskit.',
      sections: [
        {
          id: 'python-superdensa',
          title: 'Cuatro mensajes, un qubit cada uno',
          blocks: [
            { type: 'code', lang: 'python', file: 'superdensa.py', code: `r = 2 ** -0.5

def x0(e):                       # X en q0
    a00, a01, a10, a11 = e
    return [a01, a00, a11, a10]

def z0(e):                       # Z en q0
    a00, a01, a10, a11 = e
    return [a00, -a01, a10, -a11]

def cx01(e):                     # CNOT de q0 a q1
    a00, a01, a10, a11 = e
    return [a00, a11, a10, a01]

def h0(e):                       # H en q0
    a00, a01, a10, a11 = e
    return [r * (a00 + a01), r * (a00 - a01), r * (a10 + a11), r * (a10 - a11)]

def enviar(mensaje):
    e = [r, 0, 0, r]             # par de Bell: Alice tiene q0 y Bob q1
    if mensaje[0] == "1":        # Alice codifica dos bits tocando solo SU qubit
        e = x0(e)
    if mensaje[1] == "1":
        e = z0(e)
    e = h0(cx01(e))              # Bob, que ya tiene los dos qubits, deshace el par
    probs = [round(abs(a) ** 2, 3) for a in e]
    return ["00", "01", "10", "11"][probs.index(1.0)], probs

for m in ["00", "01", "10", "11"]:
    leido, probs = enviar(m)
    print(f"Alice envía {m} → Bob lee {leido}  {probs}")`,
            output: `Alice envía 00 → Bob lee 00  [1.0, 0.0, 0.0, 0.0]
Alice envía 01 → Bob lee 01  [0.0, 1.0, 0.0, 0.0]
Alice envía 10 → Bob lee 10  [0.0, 0.0, 1.0, 0.0]
Alice envía 11 → Bob lee 11  [0.0, 0.0, 0.0, 1.0]` },
            { type: 'list', items: [
              '<b>Las funciones son las de la lección 4.4</b>: cada compuerta reordena o combina las cuatro amplitudes.',
              '<b>Cada mensaje da una probabilidad de 1</b> en una sola cadena: Bob lee sin errores, en un solo intento.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

def superdensa(mensaje):
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)                   # par de Bell: q0 para Alice, q1 para Bob
    if mensaje[0] == "1":
        qc.x(0)                   # Alice toca solo su qubit
    if mensaje[1] == "1":
        qc.z(0)
    qc.cx(0, 1)                   # Bob deshace el par
    qc.h(0)
    qc.measure_all()
    return qc

sampler = StatevectorSampler(seed=7)
for m in ["00", "01", "10", "11"]:
    counts = sampler.run([superdensa(m)], shots=1000).result()[0].data.meas.get_counts()
    print(m, "→", counts)</code></pre>Salida con Qiskit 2.6.3:<pre><samp>00 → {'00': 1000}
01 → {'01': 1000}
10 → {'10': 1000}
11 → {'11': 1000}</samp></pre>Los mil shots dan siempre el mensaje enviado. El <code>if</code> de Python decide qué compuertas se añaden al circuito antes de ejecutarlo; no es un circuito dinámico como el de la lección 6.3 [@qiskit-primitives].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«La codificación superdensa comprime dos bits en un qubit sin coste».', reality: 'Gasta un par de Bell, y repartirlo exigió enviar otro qubit. La ventaja es poder repartirlo antes [@bennett1992].' },
    { myth: '«Los dos bits viajan dentro del qubit de Alice».', reality: 'Ese qubit, por separado, es una mezcla total con cualquier mensaje. El mensaje está en la relación entre los dos qubits.' },
    { myth: '«Es lo mismo que la teleportación».', reality: 'Usa los mismos ingredientes al revés: la teleportación envía un qubit con dos bits; esta, dos bits con un qubit.' },
  ],

  summary: [
    'Con un par de Bell compartido, Alice envía dos bits mandando un solo qubit [@bennett1992].',
    'Alice aplica X y/o Z a su qubit, lo que da uno de los cuatro estados de Bell; Bob aplica CNOT y H y lee los dos bits.',
    'El qubit enviado, por sí solo, es una mezcla total: no revela el mensaje.',
    'Es la contrapartida de la teleportación; se demostró con fotones en 1996 [@mattle1996].',
  ],

  exercises: [
    { level: 'comprender', question: '¿Qué compuertas aplica Alice para enviar 01? ¿Qué estado de Bell resulta?', answer: 'Solo Z, porque el bit de la izquierda es 0 y el de la derecha es 1. El par queda en Φ− = $\\tfrac{1}{\\sqrt2}(|00\\rangle - |11\\rangle)$.' },
    { level: 'comprender', question: 'Alice quiere enviar 1000 bits. ¿Cuántos pares de Bell y cuántos qubits enviados necesita?', answer: '500 pares de Bell y 500 qubits enviados: cada qubit lleva dos bits y gasta un par.' },
    { level: 'matematico', question: 'Sigue el mensaje 01: aplica Z a Φ+, después la CNOT y la H de Bob.', answer: 'Z: $\\tfrac{1}{\\sqrt2}(|00\\rangle - |11\\rangle)$. CNOT (actúa cuando q0 vale 1): $\\tfrac{1}{\\sqrt2}(|00\\rangle - |01\\rangle) = |0\\rangle|{-}\\rangle$. H lleva $|-\\rangle$ a $|1\\rangle$: Bob lee 01.' },
    { level: 'implementar', question: 'Añade a <code>superdensa.py</code> una función que calcule la probabilidad de que q0 valga 1 justo después de que Alice codifique. ¿Depende del mensaje?', answer: 'Tras la codificación, <code>p = [abs(a) ** 2 for a in e]</code> y <code>p[1] + p[3]</code> (las cadenas con q0 = 1). Da 0,5 con los cuatro mensajes: medir el qubit de Alice no revela nada.' },
  ],

  references: [
    { key: 'bennett1992', use: 'Protocolo de codificación superdensa.' },
    { key: 'mattle1996', use: 'Demostración experimental: uno de tres mensajes (≈ 1,58 bits) manipulando una sola partícula.' },
    { key: 'nielsen2010', use: 'Medición en la base de Bell y cota de Holevo.' },
    { key: 'qiskit-primitives', use: 'Ejecución con StatevectorSampler.' },
  ],

  related: ['teleportacion', 'estados-bell-recurso', 'que-es-protocolo', 'multiqubit-qiskit', 'matrices-de-densidad'],
  next: 'que-es-algoritmo-cuantico',
};
