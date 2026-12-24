// Lección 8.13 — Optimización de circuitos, transpilación y gestión de recursos
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 + qiskit-ibm-runtime 0.53.0
// (2026-12-24). El simulador usa src/utils/qse.js. Se apoya en la transpilación (4.7) y la
// equivalencia (8.12).

export default {
  id: 'optimizacion-recursos',
  title: 'Optimización de circuitos, transpilación y gestión de recursos',
  lede: 'En hardware ruidoso, cada compuerta que se ahorra es probabilidad de acierto que se gana. El transpilador optimiza automáticamente: cancela compuertas que se anulan, fusiona rotaciones y elige dónde colocar cada qubit. Pero hay que saber qué nivel de optimización pedir, comprobar que el resultado sigue siendo equivalente y gestionar los recursos escasos: qubits, profundidad, shots y presupuesto.',
  updated: '2026-12-24',
  essentials: [
    'La transpilación tiene etapas: preparación, colocación de qubits, enrutado con SWAP, traducción a compuertas nativas, optimización y planificación temporal.',
    'Las optimizaciones locales cancelan pares que se anulan (H·H, CX·CX, T·T†), fusionan rotaciones y eliminan las triviales; se aplican repetidamente hasta que el circuito no cambia.',
    'En Qiskit, optimization_level va de 0 a 3: más nivel, más optimización y más tiempo de compilación. En un circuito con redundancias, pasar de 0 a 1 redujo las compuertas de 18 a 6.',
    'Los recursos que se gestionan son qubits, profundidad (frente a la coherencia), compuertas de dos qubits, shots y dinero.',
  ],

  context: {
    learn: 'Qué hace cada etapa del transpilador, cómo funcionan las optimizaciones locales, qué cambia con el nivel de optimización y cómo gestionar los recursos de un sistema cuántico.',
    why: 'La diferencia entre un circuito optimizado y otro sin optimizar puede ser la diferencia entre un resultado útil y ruido. Y un optimizador que cambia el significado del circuito es un error grave y silencioso.',
    previous: 'En [[>transpilacion-hardware|la lección 4.7]] vimos la transpilación por primera vez, y en [[>verificacion-validacion|la 8.12]], cómo comprobar que dos circuitos son equivalentes.',
    next: 'La lección 8.14 trata la reproducibilidad, el control de versiones, la integración continua y el despliegue.',
  },

  objectives: [
    'Describir las etapas de la transpilación.',
    'Aplicar a mano optimizaciones locales y comprobar que conservan la equivalencia.',
    'Elegir el nivel de optimización según el caso.',
    'Gestionar los recursos de un componente cuántico con presupuestos explícitos.',
  ],

  prerequisites: { lessons: ['verificacion-validacion', 'transpilacion-hardware'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'El [[transpilacion|transpilador]] de Qiskit trabaja por etapas, y cada una está formada por pasadas que transforman el circuito: preparación, colocación (layout), enrutado, traducción a las compuertas nativas, optimización y planificación temporal [@qiskit-transpiler-stages; @qiskit-transpile].' },
  ],

  levels: {
    comprender: {
      intro: 'Etapas, optimizaciones locales y recursos.',
      sections: [
        {
          id: 'etapas',
          title: 'Las etapas de la transpilación',
          blocks: [
            { type: 'table', head: ['Etapa', 'Qué hace'], rows: [
              ['Preparación', 'Descompone instrucciones de más de dos qubits y prepara el circuito'],
              ['Colocación', 'Asigna cada qubit lógico a un qubit físico del equipo'],
              ['Enrutado', 'Añade SWAP para que cada compuerta de dos qubits actúe sobre qubits conectados'],
              ['Traducción', 'Convierte las compuertas a las nativas del equipo'],
              ['Optimización', 'Reduce compuertas y profundidad, repitiendo pasadas hasta que no mejora'],
              ['Planificación', 'Decide cuándo se ejecuta cada instrucción y añade esperas'],
            ], caption: 'Etapas del transpilador de Qiskit [@qiskit-transpiler-stages].' },
          ],
        },
        {
          id: 'locales',
          title: 'Optimizaciones locales',
          blocks: [
            { type: 'p', text: 'Las más sencillas miran compuertas vecinas en los mismos qubits: dos H seguidas se anulan, dos CNOT iguales también, T seguida de T† también, y dos RZ seguidas se suman en una. Al cancelar un par pueden quedar juntas otras compuertas que antes no lo estaban, así que las pasadas se repiten.' },
            { type: 'widget', id: 'optimization-passes', caption: 'Aplica las pasadas y mira el circuito, sus métricas y el éxito estimado. Cada pasada conserva la equivalencia, comprobada con las matrices.' },
            { type: 'callout', kind: 'warning', title: 'Un optimizador también puede tener errores', text: 'Los componentes que compilan y optimizan programas son de los que más errores específicamente cuánticos tienen en las plataformas [@paltenghi2022]. Por eso existen optimizadores verificados formalmente [@hietala2021] y por eso conviene comprobar la equivalencia en los circuitos pequeños de las pruebas (lección 8.12).' },
          ],
        },
        {
          id: 'recursos',
          title: 'Gestión de recursos',
          blocks: [
            { type: 'list', items: [
              '<b>Qubits:</b> anchura del circuito transpilado, incluidos los auxiliares, frente a los del equipo.',
              '<b>Profundidad:</b> frente a los tiempos de coherencia T1 y T2 (lección 3.16): un circuito demasiado largo pierde la información antes de terminar.',
              '<b>Compuertas de dos qubits:</b> las que más fallan. El presupuesto de error (1 − ε)^G de la lección 8.2 se calcula con ellas.',
              '<b>Shots:</b> la precisión estadística cuesta shots, y los shots cuestan tiempo y dinero (lecciones 8.7 y 8.9).',
              '<b>Presupuesto:</b> límites explícitos en el código, comprobados antes de enviar.',
            ] },
            { type: 'p', text: 'Una práctica útil es que el componente cuántico calcule y registre estas métricas del circuito transpilado antes de enviarlo, y que se niegue a enviarlo si supera los límites acordados.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Por qué fusionar rotaciones es correcto.',
      sections: [
        {
          id: 'fusion',
          title: 'Reglas de reescritura',
          key: 'RZ(a) seguida de RZ(b) es RZ(a + b), porque son giros alrededor del mismo eje. H·H = I, CX·CX = I y T·T† = I porque cada una es la inversa de la otra. Cada regla sustituye un trozo de circuito por otro equivalente.',
          blocks: [
            { type: 'math', tex: 'R_Z(b)\\,R_Z(a) = R_Z(a+b), \\qquad H^2 = \\text{CX}^2 = T\\,T^{\\dagger} = I' },
            { type: 'p', text: 'Ejemplo: RZ(0,5) seguida de RZ(0,25) es RZ(0,75); RZ(0,3) seguida de RZ(−0,3) es RZ(0), la identidad, que se elimina. El circuito del simulador baja de 16 compuertas a 5 con estas reglas.' },
            { deep: true, type: 'p', text: 'Las reglas solo valen si no hay nada entre las dos compuertas <em>en esos qubits</em>; operaciones en otros qubits no estorban, porque conmutan. Optimizadores más potentes usan además reglas de conmutación (por ejemplo, una RZ en el control de una CNOT puede atravesarla) y resíntesis de bloques de dos qubits. Las reglas se demuestran como identidades de matrices, y eso es lo que hace posible verificar un optimizador formalmente [@hietala2021].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Un optimizador local en Python puro y los niveles de optimización de Qiskit.',
      sections: [
        {
          id: 'python-optimizador',
          title: 'Cancelar y fusionar',
          blocks: [
            { type: 'code', lang: 'python', file: 'optimizador.py', code: `INVERSA = {"h": "h", "x": "x", "z": "z", "t": "tdg", "tdg": "t", "cx": "cx"}

def siguiente(ops, i):                       # siguiente operación que toca los qubits de ops[i]
    for j in range(i + 1, len(ops)):
        if set(ops[j][1]) & set(ops[i][1]):
            return j
    return None

def optimizar(ops):
    ops = list(ops)
    cambiado = True
    while cambiado:
        cambiado = False
        for i in range(len(ops)):
            j = siguiente(ops, i)
            if j is None or ops[j][1] != ops[i][1]:
                continue
            if INVERSA.get(ops[i][0]) == ops[j][0]:          # par inverso: se cancelan
                del ops[j], ops[i]
                cambiado = True
                break
            if ops[i][0] == ops[j][0] == "rz":                # dos RZ seguidas: se suman
                ops[i] = ("rz", ops[i][1], ops[i][2] + ops[j][2])
                del ops[j]
                cambiado = True
                break
    return ops

def exito(ops, e1=0.001, e2=0.01):
    n2 = sum(1 for op in ops if len(op[1]) == 2)
    return (1 - e1) ** (len(ops) - n2) * (1 - e2) ** n2

circuito = [("h", (0,)), ("h", (0,)), ("h", (1,)), ("cx", (1, 2)), ("cx", (1, 2)), ("t", (0,)), ("tdg", (0,)),
            ("cx", (0, 1)), ("rz", (1,), 0.5), ("rz", (1,), 0.25), ("x", (2,)), ("x", (2,)), ("cx", (1, 2))]
opt = optimizar(circuito)
print(f"antes: {len(circuito)} compuertas, éxito estimado {exito(circuito):.4f}")
print(f"después: {len(opt)} compuertas, éxito estimado {exito(opt):.4f}")
print(opt)`,
            output: `antes: 13 compuertas, éxito estimado 0.9520
después: 4 compuertas, éxito estimado 0.9781
[('h', (1,)), ('cx', (0, 1)), ('rz', (1,), 0.75), ('cx', (1, 2))]` },
            { type: 'list', items: [
              '<b><code>siguiente</code></b> busca la próxima operación que comparte algún qubit: si es la inversa y actúa sobre los mismos qubits, nada se interpone.',
              '<b>El bucle se repite</b> hasta que una pasada completa no cambia nada, como en el transpilador.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit, transpile
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

qc = QuantumCircuit(3)
qc.h(0)
qc.h(0)                                   # se cancela con la anterior
qc.cx(0, 1)
qc.cx(0, 1)                               # se cancela con la anterior
qc.rz(0.3, 2)
qc.rz(0.4, 2)                             # se fusiona en rz(0.7)
qc.h(1)
qc.cx(1, 2)
qc.cx(0, 2)                               # q0 y q2 no están conectados en este equipo
qc.measure_all()

backend = FakeManilaV2()
for nivel in range(4):
    t = transpile(qc, backend=backend, optimization_level=nivel, seed_transpiler=7)
    ops = t.count_ops()
    print(f"nivel {nivel}: {sum(ops.values()) - ops.get('measure', 0) - ops.get('barrier', 0):2} compuertas, "
          f"{ops.get('cx', 0) + ops.get('ecr', 0)} de dos qubits, profundidad {t.depth()}")</code></pre>Salida con Qiskit 2.6.3:<pre><samp>nivel 0: 18 compuertas, 7 de dos qubits, profundidad 17
nivel 1:  6 compuertas, 2 de dos qubits, profundidad 6
nivel 2:  6 compuertas, 2 de dos qubits, profundidad 6
nivel 3:  6 compuertas, 2 de dos qubits, profundidad 6</samp></pre>Con el nivel 0 no se optimiza: se conservan las redundancias y se añaden SWAP para conectar q0 y q2. Desde el nivel 1 se cancelan los pares, se fusionan las rotaciones y se elige una colocación que evita los SWAP. En circuitos más grandes, los niveles 2 y 3 sí suelen marcar diferencias, a cambio de más tiempo de compilación [@qiskit-transpile].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«El nivel de optimización más alto siempre es mejor».', reality: 'Optimiza más pero tarda más en compilar; en bucles con miles de circuitos, el tiempo de compilación cuenta. Hay que medir.' },
    { myth: '«Optimizar no puede cambiar el resultado».', reality: 'Un optimizador con errores puede cambiar el significado del circuito; los componentes de compilación y optimización son de los que más errores cuánticos tienen [@paltenghi2022].' },
    { myth: '«Solo importa el número total de compuertas».', reality: 'Importan sobre todo las de dos qubits y la profundidad, frente a la coherencia del equipo.' },
  ],

  summary: [
    'Etapas: preparación, colocación, enrutado, traducción, optimización y planificación [@qiskit-transpiler-stages].',
    'Optimizaciones locales: cancelar inversas, fusionar rotaciones, eliminar triviales, repetidas hasta que no cambie.',
    'optimization_level de 0 a 3: más optimización y más tiempo de compilación [@qiskit-transpile].',
    'Recursos: qubits, profundidad, compuertas de dos qubits, shots y presupuesto, con límites explícitos.',
  ],

  exercises: [
    { level: 'comprender', question: '¿Se pueden cancelar H(0), X(1), H(0)?', answer: 'Sí: la X está en otro qubit y no se interpone. Las dos H sobre q0 son vecinas en q0 y se anulan.' },
    { level: 'comprender', question: '¿Y H(0), CX(0, 1), H(0)?', answer: 'No: la CNOT actúa sobre q0 entre las dos H, así que no son vecinas en q0.' },
    { level: 'matematico', question: '¿En qué se convierte RZ(π/2), RZ(π/2), RZ(π)?', answer: 'En RZ(2π), que es −I: una fase global. Se puede eliminar si el circuito no se va a controlar desde otro qubit.' },
    { level: 'implementar', question: 'Añade a <code>optimizador.py</code> la regla «S seguida de S† se cancela». ¿Qué cambia en el diccionario?', answer: 'Añadir <code>"s": "sdg", "sdg": "s"</code> a <code>INVERSA</code>; el resto del algoritmo no cambia.' },
  ],

  references: [
    { key: 'qiskit-transpiler-stages', use: 'Etapas del transpilador de Qiskit.' },
    { key: 'qiskit-transpile', use: 'Niveles de optimización y adaptación al equipo.' },
    { key: 'paltenghi2022', use: 'Errores en los componentes de compilación y optimización.' },
    { key: 'hietala2021', use: 'Optimizador de circuitos verificado.' },
  ],

  related: ['transpilacion-hardware', 'verificacion-validacion', 'reproducibilidad-devops', 'calidad-metricas', 'ruido-decoherencia'],
  next: 'reproducibilidad-devops',
};
