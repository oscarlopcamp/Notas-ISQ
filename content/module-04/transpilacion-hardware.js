// Lección 4.7 — Transpilación y ejecución en hardware real
// Salida de código obtenida con CPython 3.14 (2026-12-20). Las traducciones a
// compuertas nativas y el ejemplo del chip en línea se obtuvieron con Qiskit 2.6.3
// (transpile, GenericBackendV2). El ejemplo de hardware real usa qiskit-ibm-runtime
// 0.53.0; se comprobó su API y su compilación con un chip ficticio, pero no se
// envió a una QPU (requiere una cuenta de IBM Quantum).
// Sin temas adelantados: compuertas nativas y conectividad (3.18–3.19), SWAP (3.13).

export default {
  id: 'transpilacion-hardware',
  title: 'Transpilación y ejecución en hardware real',
  lede: 'Un circuito no se ejecuta tal como lo escribes: antes, el compilador lo adapta a las compuertas y la conectividad del chip. Esta lección muestra qué hace la transpilación, cuánto cuesta, cómo influye el nivel de optimización y cómo se envía un circuito a una QPU real.',
  updated: '2026-12-20',
  essentials: [
    'transpile() adapta el circuito al chip: elige dónde va cada qubit, añade SWAP donde hace falta y traduce todo a las compuertas nativas.',
    'Una sola compuerta puede convertirse en muchas: una Toffoli son 6 CNOT y 13 compuertas de un qubit. El nivel de optimización (0 a 3) cambia mucho el resultado.',
    'Para usar una QPU real se necesita una cuenta: se compila para ese equipo, se envía el trabajo, se espera en la cola y se leen los recuentos.',
  ],

  context: {
    learn: 'Qué pasos sigue la transpilación (colocación, enrutado, traducción y optimización), qué cuesta en compuertas, qué cambia con el nivel de optimización y cómo se ejecuta un circuito en una QPU de IBM.',
    why: 'El circuito que se ejecuta de verdad es el transpilado, y su número de CNOT y su profundidad deciden cuánto ruido acumulará. Entender la transpilación explica por qué el mismo programa funciona bien en un equipo y mal en otro.',
    previous: 'En [[>hardware-cuantico|la lección 3.18]] vimos las compuertas nativas de cada tecnología; en [[>sistemas-de-control|la 3.19]], el mapa de acoplamiento y el coste de los SWAP; y en [[>statevector-operadores|la 4.6]], cómo comprobar que dos circuitos son equivalentes.',
    next: 'La lección 4.8 simula el ruido con Qiskit Aer, para prever cómo se comportará el circuito en el hardware sin gastar tiempo de QPU.',
  },

  objectives: [
    'Describir los pasos de la transpilación y su efecto en el número de compuertas y la profundidad.',
    'Estimar el coste en compuertas nativas de un programa.',
    'Explicar el flujo para ejecutar un circuito en una QPU real.',
  ],

  prerequisites: { lessons: ['statevector-operadores', 'sistemas-de-control'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Un chip solo sabe hacer unas pocas <b>[[compuertas-nativas|compuertas nativas]]</b>, y solo entre qubits conectados (lecciones 3.18 y 3.19). Los equipos actuales de IBM, por ejemplo, usan <code>rz</code>, <code>sx</code>, <code>x</code> y una compuerta de dos qubits. Un circuito escrito con H, Toffoli o CNOT entre qubits lejanos no se puede ejecutar tal cual: primero hay que <b>[[transpilacion|transpilarlo]]</b> [@qiskit-transpile].' },
  ],

  levels: {
    comprender: {
      intro: 'Los pasos de la transpilación, su coste y la ejecución en una QPU.',
      sections: [
        {
          id: 'pasos',
          title: 'Qué hace transpile()',
          blocks: [
            { type: 'list', ordered: true, items: [
              '<b>Colocación (<i>layout</i>).</b> Decide qué qubit físico del chip hace de cada qubit de tu programa. Una buena colocación pone juntos los qubits que interactúan.',
              '<b>Enrutado (<i>routing</i>).</b> Si dos qubits que deben interactuar no son vecinos, añade SWAP para acercarlos (lección 3.19).',
              '<b>Traducción.</b> Reescribe cada compuerta con las compuertas nativas.',
              '<b>Optimización.</b> Simplifica: une giros seguidos, elimina compuertas que se anulan (como dos H seguidas) y busca alternativas más cortas.',
            ] },
            { type: 'p', text: 'El resultado es un circuito que el chip puede ejecutar directamente; IBM lo llama circuito <b>ISA</b> (de <i>instruction set architecture</i>, como el juego de instrucciones de una CPU de la lección 1.9) [@qiskit-transpile].' },
          ],
        },
        {
          id: 'coste',
          title: 'Lo que cuesta cada compuerta',
          blocks: [
            { type: 'p', text: 'Escribe un programa y mira en qué se convierte. Los datos son los que da Qiskit 2.6.3 al traducir cada compuerta, sin optimizar entre ellas:' },
            { type: 'widget', id: 'native-cost', caption: 'Traducción compuerta a compuerta con optimization_level=0. Con optimización, Qiskit puede fusionar giros y el total baja. El éxito usa el modelo de la lección 2.6 con errores ilustrativos: 0,1 % por compuerta de un qubit y 1 % por compuerta de dos.' },
            { type: 'p', text: 'Dos conclusiones prácticas. Las compuertas de un qubit son casi gratis (Z, S y T son un solo <code>rz</code>). En cambio, las de varios qubits se multiplican: una CZ en un chip con CNOT, o una CNOT en un chip con CZ, necesita además varias de un qubit, y una Toffoli se convierte en 6 compuertas de dos qubits. Por eso se mide el coste de un circuito sobre todo por sus compuertas de dos qubits.' },
          ],
        },
        {
          id: 'niveles',
          title: 'Niveles de optimización',
          blocks: [
            { type: 'p', text: '<code>transpile(qc, backend, optimization_level=n)</code> admite niveles de 0 (casi sin optimizar, rápido) a 3 (el más agresivo, más lento de compilar) [@qiskit-transpile]. En un chip de 5 qubits en línea, un circuito con CNOT entre q0 y q4 y entre q1 y q3 queda así:' },
            { type: 'table', head: ['Nivel', 'CNOT', 'Profundidad', 'Por qué'], mono: [1, 2], rows: [
              ['0', '14', '15', 'Coloca los qubits en orden y necesita 4 SWAP (12 CNOT extra)'],
              ['1', '2', '5', 'Elige una colocación en la que los pares que interactúan ya son vecinos'],
              ['2 y 3', '2', '5', 'No hay más que mejorar en un circuito tan pequeño'],
            ], caption: 'Resultados de Qiskit 2.6.3 con un chip ficticio (GenericBackendV2) y semilla fija. Ver el código más abajo.' },
            { type: 'p', text: 'Ponte a prueba con fragmentos reales:' },
            { type: 'widget', id: 'code-quiz', options: { set: 'transpilacion' }, caption: 'Respuestas comprobadas con Qiskit 2.6.3.' },
          ],
        },
        {
          id: 'hardware',
          title: 'Ejecutar en una QPU real',
          blocks: [
            { type: 'p', text: 'IBM ofrece acceso a sus QPU en la nube; las condiciones de uso cambian con el tiempo, así que conviene consultarlas en su plataforma [@ibm-quantum-platform]. El flujo tiene cinco pasos:' },
            { type: 'list', ordered: true, items: [
              '<b>Guardar la cuenta una vez:</b> <code>QiskitRuntimeService.save_account(channel="ibm_quantum_platform", token="…")</code>. El token es una credencial: no lo escribas en el código que compartes ni lo subas a un repositorio.',
              '<b>Elegir un equipo:</b> por ejemplo, el menos ocupado con <code>service.least_busy(operational=True, simulator=False)</code>.',
              '<b>Compilar para ese equipo:</b> con <code>generate_preset_pass_manager(backend=backend, optimization_level=1)</code>, que hace lo mismo que transpile().',
              '<b>Enviar el trabajo</b> con su Sampler y anotar su identificador: la cola puede tardar minutos u horas.',
              '<b>Recoger el resultado</b> e interpretarlo: comparar con el simulador, teniendo en cuenta el ruido (lección 3.16) y la variación de los shots (lección 3.15).',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Cuánto empeora el éxito con cada compuerta añadida.',
      sections: [
        {
          id: 'coste-exito',
          title: 'Del número de compuertas al éxito',
          key: 'Si cada compuerta de dos qubits falla con probabilidad ε, multiplicar por 7 su número multiplica también, aproximadamente, la pérdida de éxito. Por eso la optimización importa tanto.',
          blocks: [
            { type: 'p', text: 'Con el modelo de la lección 2.6 y un 1 % de error por CNOT: las 2 CNOT del nivel 1 dan un éxito de $0{,}99^2 \\approx 0{,}98$; las 14 del nivel 0, $0{,}99^{14} \\approx 0{,}87$. El mismo programa, compilado de dos formas, pierde un 2 % o un 13 %.' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Traducir un programa a compuertas nativas en Python puro, y transpilar y ejecutar con Qiskit.',
      sections: [
        {
          id: 'python-traduccion',
          title: 'De compuertas a compuertas nativas',
          blocks: [
            { type: 'code', lang: 'python', file: 'traduccion.py', code: `# Compuertas nativas de cada compuerta en la base de IBM (rz, sx, x, cx),
# obtenidas con transpile(..., optimization_level=0) en Qiskit 2.6.3.
NATIVAS = {
    "h": {"rz": 2, "sx": 1}, "x": {"x": 1}, "z": {"rz": 1}, "s": {"rz": 1}, "t": {"rz": 1},
    "cx": {"cx": 1}, "cz": {"rz": 4, "sx": 2, "cx": 1}, "swap": {"cx": 3},
    "ccx": {"rz": 11, "sx": 2, "cx": 6},
}

def traducir(programa):
    total = {}
    for compuerta in programa:
        for nativa, veces in NATIVAS[compuerta].items():
            total[nativa] = total.get(nativa, 0) + veces
    return total

programa = ["h", "h", "cx", "cz", "t", "ccx"]
total = traducir(programa)
print("programa:", len(programa), "compuertas")
print("nativas:", total, "→", sum(total.values()), "compuertas")
exito = (1 - 0.001) ** (total.get("rz", 0) + total.get("sx", 0) + total.get("x", 0)) * (1 - 0.01) ** total["cx"]
print(f"éxito estimado (0,1 % por compuerta de un qubit, 1 % por CNOT): {exito:.2f}")`,
            output: `programa: 6 compuertas
nativas: {'rz': 20, 'sx': 6, 'cx': 8} → 34 compuertas
éxito estimado (0,1 % por compuerta de un qubit, 1 % por CNOT): 0.90` },
            { type: 'list', items: [
              '<b>Las dos H seguidas</b> se cuentan aquí como 6 compuertas nativas. Con optimización, Qiskit las eliminaría, porque H H no hace nada (lección 3.11).',
              '<b>La Toffoli sola</b> aporta 19 de las 34 compuertas nativas y 6 de las 8 CNOT.',
            ] },
            { type: 'callout', kind: 'note', title: 'Transpilar con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit, transpile
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import CouplingMap

# Un chip ficticio de 5 qubits en línea, con la base de compuertas de IBM.
chip = GenericBackendV2(num_qubits=5, coupling_map=CouplingMap.from_line(5),
                        basis_gates=["cx", "rz", "sx", "x"], seed=1)

qc = QuantumCircuit(5)
qc.h(0)
qc.cx(0, 4)                      # qubits que no son vecinos en el chip
qc.cx(1, 3)
qc.measure_all()

for nivel in range(4):
    t = transpile(qc, chip, optimization_level=nivel, seed_transpiler=1)
    cnots = t.count_ops().get("cx", 0)
    print(f"nivel {nivel}: {cnots:2} CNOT, profundidad {t.depth():2}")</code></pre>Salida con Qiskit 2.6.3:<pre><samp>nivel 0: 14 CNOT, profundidad 15
nivel 1:  2 CNOT, profundidad  5
nivel 2:  2 CNOT, profundidad  5
nivel 3:  2 CNOT, profundidad  5</samp></pre>` },
            { type: 'callout', kind: 'note', title: 'Ejecutar en una QPU de IBM (en tu equipo, con cuenta)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime import QiskitRuntimeService, SamplerV2 as Sampler

service = QiskitRuntimeService()          # usa la cuenta guardada con save_account
backend = service.least_busy(operational=True, simulator=False)

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()

pm = generate_preset_pass_manager(backend=backend, optimization_level=1)
isa = pm.run(qc)                          # circuito adaptado a ese chip
job = Sampler(mode=backend).run([isa], shots=1000)
print("trabajo:", job.job_id())           # para consultarlo más tarde
print(job.result()[0].data.meas.get_counts())</code></pre>Este programa no tiene salida publicada: depende del equipo, de su calibración de ese día y del azar. Se comprobó su API con qiskit-ibm-runtime 0.53.0 y la compilación con un chip ficticio. Espera ver sobre todo 00 y 11, y algunos 01 y 10 por el ruido [@qiskit-primitives].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«El circuito que escribo es el que se ejecuta».', reality: 'Se ejecuta el transpilado, que puede tener muchas más compuertas, otro orden y los qubits en otras posiciones físicas.' },
    { myth: '«Más optimización siempre es gratis».', reality: 'Los niveles altos tardan más en compilar, algo que importa con circuitos grandes o en bucles híbridos que compilan muchas veces.' },
    { myth: '«Puedo poner el token de IBM en el código para no olvidarlo».', reality: 'Es una credencial: quien la tenga usará tu cuenta. Se guarda una vez con save_account, fuera del código.' },
  ],

  summary: [
    'La transpilación coloca los qubits, enruta con SWAP, traduce a compuertas nativas y optimiza; el resultado es un circuito ISA [@qiskit-transpile].',
    'El coste se mide sobre todo en compuertas de dos qubits: una Toffoli son 6 CNOT. El nivel de optimización puede cambiar mucho el resultado.',
    'En una QPU real: cuenta, elegir equipo, compilar para él, enviar el trabajo, esperar la cola e interpretar los recuentos con su ruido [@qiskit-primitives; @ibm-quantum-platform].',
  ],

  exercises: [
    { level: 'comprender', question: 'Un circuito tiene 10 Toffoli. ¿Cuántas CNOT tendrá como mínimo al traducirlo sin optimizar en un chip con CNOT?', answer: '60: cada Toffoli se convierte en 6 CNOT. Además, si los qubits no son vecinos, el enrutado añadirá SWAP.' },
    { level: 'comprender', question: '¿Por qué el nivel 1 del ejemplo no necesita ningún SWAP, aunque el programa pide una CNOT entre q0 y q4?', answer: 'Porque la colocación no está obligada a poner el qubit 0 del programa en la posición 0 del chip: puede colocar los qubits 0 y 4 del programa en posiciones vecinas.' },
    { level: 'matematico', question: 'Con un 1 % de error por CNOT, ¿qué éxito tiene un circuito con 60 CNOT? ¿Y con 14?', answer: '$0{,}99^{60} \\approx 0{,}55$ y $0{,}99^{14} \\approx 0{,}87$.' },
    { level: 'implementar', question: 'Añade a <code>NATIVAS</code> la base con CZ de la lección 3.13 para la CNOT (<code>{"rz": 4, "sx": 2, "cz": 1}</code>) y calcula cuántas compuertas de dos qubits tiene el programa del ejemplo si la CZ ya es nativa.', answer: 'En ese chip, la CZ cuesta 1 y cada CNOT, 1 CZ más 6 de un qubit. El programa tiene 1 CNOT, 1 CZ y 1 Toffoli (6 compuertas de dos qubits): en total, 8 compuertas de dos qubits, igual que en el chip con CNOT. Cambia el número de compuertas de un qubit.' },
  ],

  references: [
    { key: 'qiskit-transpile', use: 'Pasos de la transpilación, niveles de optimización y circuitos ISA.' },
    { key: 'qiskit-primitives', use: 'Ejecución con SamplerV2 en hardware.' },
    { key: 'ibm-quantum-platform', use: 'Acceso a las QPU de IBM en la nube.' },
  ],

  related: ['hardware-cuantico', 'sistemas-de-control', 'statevector-operadores', 'ruido-qiskit', 'optimizacion-recursos'],
  next: 'ruido-qiskit',
};
