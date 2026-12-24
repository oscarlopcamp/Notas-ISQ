// Lección 8.4 — Diseño y modelado de software cuántico
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 (2026-12-24). Las cifras del
// simulador están en src/utils/qse.js. Se apoya en la transpilación (4.7) y la QFT (7.3).

export default {
  id: 'diseno-modelado',
  title: 'Diseño y modelado de software cuántico',
  lede: 'Un buen diseño aísla el componente cuántico detrás de una interfaz clara: entra un problema clásico, sale una respuesta clásica, y lo que pasa dentro (codificación, circuito, ejecución, decodificación) se puede cambiar sin tocar el resto del sistema. Las abstracciones ayudan a escribirlo, pero esconden un coste que solo aparece al bajar a las compuertas nativas.',
  updated: '2026-12-24',
  essentials: [
    'Un componente cuántico tiene cuatro responsabilidades: codificar los datos, construir el circuito, ejecutarlo y decodificar los resultados.',
    'Su interfaz debe ser clásica y estable; el ejecutor (simulador, equipo real, proveedor) debe poder cambiarse sin modificar el resto.',
    'Las abstracciones (QFTGate, una X con varios controles) hacen el código legible, pero una sola instrucción puede convertirse en cientos de compuertas nativas, y más aún si los qubits no están todos conectados.',
    'Para modelar se usan extensiones de UML y modelos de flujos de trabajo que orquestan los programas clásicos y cuánticos.',
  ],

  context: {
    learn: 'Cómo estructurar un componente cuántico, qué responsabilidades separar, qué esconden las abstracciones y qué notaciones existen para modelar sistemas híbridos.',
    why: 'El diseño decide si el sistema se puede probar, cambiar de proveedor y mantener. Las decisiones malas aquí, como mezclar la codificación con la lógica de negocio o atar el código a un equipo, se pagan durante toda la vida del sistema.',
    previous: 'En [[>requisitos-viabilidad|la lección 8.3]] decidimos si compensa un componente cuántico, y en [[>transpilacion-hardware|la 4.7]] vimos cómo se adapta un circuito a un equipo.',
    next: 'La lección 8.5 presenta patrones de diseño: soluciones reutilizables para codificar datos y organizar algoritmos híbridos.',
  },

  objectives: [
    'Separar las responsabilidades de un componente cuántico y definir su interfaz.',
    'Diseñar el componente para que el ejecutor sea intercambiable.',
    'Medir el coste real de una abstracción bajando hasta las compuertas nativas.',
    'Conocer las notaciones de modelado para sistemas híbridos.',
  ],

  prerequisites: { lessons: ['requisitos-viabilidad', 'qft'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En la fase de arquitectura y diseño se definen los componentes, sus funciones y sus interfaces, y después el diseño interno de cada uno [@weder2022]. Para la parte cuántica, una revisión sistemática de 2023 concluye que los procesos y notaciones de arquitectura existentes se pueden adaptar, y que los elementos cuánticos se pueden tratar como componentes y conectores de la arquitectura [@khan2023].' },
  ],

  levels: {
    comprender: {
      intro: 'Responsabilidades, interfaz, abstracciones y modelado.',
      sections: [
        {
          id: 'componente',
          title: 'Las cuatro responsabilidades de un componente cuántico',
          blocks: [
            { type: 'table', head: ['Responsabilidad', 'Qué hace', 'Por qué separarla'], rows: [
              ['Codificar', 'Convierte los datos de entrada en una preparación de estado o en parámetros', 'La codificación cambia con el tamaño del problema (lección 8.5)'],
              ['Construir el circuito', 'Algoritmo independiente de los datos y del equipo', 'Se reutiliza y se prueba por separado (lección 8.2)'],
              ['Ejecutar', 'Transpila y envía al simulador o al equipo', 'Cambia con el proveedor, el equipo y la calibración'],
              ['Decodificar', 'Convierte recuentos en la respuesta del problema', 'Aquí se aplican tolerancias, votaciones y mitigación'],
            ] },
            { type: 'callout', kind: 'analogy', title: 'Como un repositorio de acceso a datos', text: 'En una aplicación web, la lógica de negocio no sabe si los datos vienen de PostgreSQL o de un fichero: habla con una interfaz. El componente cuántico es igual: el resto del sistema pide «la paridad de estos bits» o «la energía de esta molécula», y no sabe si detrás hay un simulador o un equipo de un proveedor concreto.' },
          ],
        },
        {
          id: 'abstracciones',
          title: 'Lo que esconde una abstracción',
          blocks: [
            { type: 'p', text: 'En Qiskit, la QFT de la lección 7.3 es una sola instrucción, <code>QFTGate(n)</code>. Al ejecutarla, el transpilador la convierte en compuertas nativas, y si los qubits del equipo solo están conectados con sus vecinos, añade intercambios (lección 3.19).' },
            { type: 'widget', id: 'abstraction-levels', caption: 'Cifras de Qiskit 2.6.3 con las compuertas rz, sx, x y cx y optimization_level=1.' },
            { type: 'p', text: 'La conclusión de diseño: las decisiones de arquitectura se toman con métricas del circuito <em>transpilado</em>, no del de alto nivel. Una X con cinco controles es una línea de código y más de 200 compuertas nativas.' },
          ],
        },
        {
          id: 'modelado',
          title: 'Notaciones de modelado',
          blocks: [
            { type: 'list', items: [
              '<b>UML con extensiones cuánticas:</b> diagramas de clases y de secuencia que marcan qué elementos son cuánticos; existe una extensión de UML para computación cuántica [@weder2022].',
              '<b>Flujos de trabajo:</b> modelos de orquestación (por ejemplo, con BPMN) que ordenan programas clásicos y cuánticos y el paso de datos entre ellos [@weder2022].',
              '<b>El propio circuito:</b> el diagrama de circuito (lección 3.10) es el modelo de bajo nivel; para el diseño interesa más su anchura, profundidad y número de compuertas de dos qubits.',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Por qué la conectividad multiplica las compuertas.',
      sections: [
        {
          id: 'swaps',
          title: 'El coste de mover qubits',
          key: 'Una CNOT entre dos qubits que no están conectados necesita SWAP intermedios, y cada SWAP son tres CNOT. En una cadena, llevar un qubit a distancia d cuesta del orden de d SWAP.',
          blocks: [
            { type: 'math', tex: '\\text{SWAP} = \\text{CNOT}_{a\\to b}\\,\\text{CNOT}_{b\\to a}\\,\\text{CNOT}_{a\\to b}' },
            { type: 'p', text: 'Ejemplo: la QFT de 6 qubits necesita 39 CNOT con todos los qubits conectados y 81 en una cadena: la QFT conecta cada qubit con todos los demás, y en una cadena muchos de esos pares están lejos.' },
            { deep: true, type: 'p', text: 'La QFT de n qubits tiene n(n − 1)/2 fases controladas, una por cada pareja de qubits. En una cadena, el número medio de pasos entre dos qubits crece con n, y con él los SWAP necesarios; el transpilador busca colocaciones y rutas que lo minimicen, un problema difícil en general que se resuelve con heurísticas [@qiskit-transpile].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Un componente con interfaz clásica y ejecutor intercambiable, y la medida de una abstracción con Qiskit.',
      sections: [
        {
          id: 'python-componente',
          title: 'Un componente de paridad',
          blocks: [
            { type: 'code', lang: 'python', file: 'componente.py', code: `import random

class ComponenteParidad:
    """Contrato: recibe bits, devuelve su paridad. Por dentro, un circuito y un ejecutor intercambiable."""

    def __init__(self, ejecutor):
        self.ejecutor = ejecutor

    def codificar(self, bits):                 # bits → circuito (lista de operaciones)
        ops = [("x", i) for i, b in enumerate(bits) if b]
        ops += [("cx", i, len(bits)) for i in range(len(bits))]   # paridad en un qubit auxiliar
        return ops, len(bits) + 1

    def decodificar(self, conteos):            # conteos del qubit auxiliar → resultado
        return max(conteos, key=conteos.get)

    def paridad(self, bits):
        ops, n = self.codificar(bits)
        return self.decodificar(self.ejecutor(ops, n))

def ejecutor_exacto(ops, n):                   # simula bits clásicos: basta para X y CNOT
    estado = [0] * n
    for op in ops:
        if op[0] == "x":
            estado[op[1]] = 1 - estado[op[1]]
        else:
            estado[op[2]] = (estado[op[2]] + estado[op[1]]) % 2
    return {estado[-1]: 1000}

rng = random.Random(3)

def ejecutor_ruidoso(ops, n, error=0.05):
    ideal = next(iter(ejecutor_exacto(ops, n)))
    unos = sum((ideal if rng.random() > error else 1 - ideal) for _ in range(1000))
    return {1: unos, 0: 1000 - unos}

for ejecutor in (ejecutor_exacto, ejecutor_ruidoso):
    comp = ComponenteParidad(ejecutor)
    print(ejecutor.__name__, [comp.paridad(b) for b in ([1, 0, 1], [1, 1, 1], [0, 0, 0])])`,
            output: `ejecutor_exacto [0, 1, 0]
ejecutor_ruidoso [0, 1, 0]` },
            { type: 'list', items: [
              '<b>El resto del sistema solo llama a <code>paridad</code></b>: no sabe nada de circuitos ni de ejecutores.',
              '<b>El ejecutor ruidoso falla un 5 % de los shots</b>, pero la decodificación por mayoría da la respuesta correcta. Cambiar de ejecutor no ha exigido tocar el componente.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit, transpile
from qiskit.circuit.library import QFTGate
from qiskit.transpiler import CouplingMap

qc = QuantumCircuit(4)
qc.append(QFTGate(4), range(4))              # alto nivel: una instrucción
nativas = ["rz", "sx", "x", "cx"]
todos = transpile(qc, basis_gates=nativas, optimization_level=1, seed_transpiler=1)
cadena = transpile(qc, basis_gates=nativas, coupling_map=CouplingMap.from_line(4), optimization_level=1, seed_transpiler=1)
print("alto nivel:", dict(qc.count_ops()))
print("un nivel más abajo:", dict(qc.decompose().count_ops()))
for nombre, t in [("nativas, todos conectados", todos), ("nativas, en cadena", cadena)]:
    print(f"{nombre}: {sum(t.count_ops().values())} compuertas, {t.count_ops().get('cx', 0)} CNOT, profundidad {t.depth()}")</code></pre>Salida con Qiskit 2.6.3:<pre><samp>alto nivel: {'qft': 1}
un nivel más abajo: {'cp': 6, 'h': 4, 'swap': 2}
nativas, todos conectados: 42 compuertas, 18 CNOT, profundidad 28
nativas, en cadena: 53 compuertas, 27 CNOT, profundidad 37</samp></pre><code>decompose()</code> baja un nivel de abstracción; <code>transpile</code> llega hasta las compuertas nativas. <code>CouplingMap.from_line(4)</code> describe un equipo con los qubits en cadena [@qiskit-transpile; @qiskit-qftgate].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«El componente cuántico debe exponer el circuito al resto del sistema».', reality: 'Mejor una interfaz clásica del problema; el circuito es un detalle interno que cambiará.' },
    { myth: '«Una línea de código es una operación barata».', reality: 'Una instrucción de alto nivel puede ser cientos de compuertas nativas, y el coste depende de la conectividad del equipo [@qiskit-transpile].' },
    { myth: '«No hay notaciones para modelar software cuántico».', reality: 'Hay extensiones de UML y modelos de flujos de trabajo para sistemas híbridos [@weder2022; @khan2023].' },
  ],

  summary: [
    'Un componente cuántico separa codificación, circuito, ejecución y decodificación detrás de una interfaz clásica.',
    'El ejecutor debe ser intercambiable: simulador, equipo o proveedor.',
    'Las decisiones se toman con métricas del circuito transpilado: la conectividad puede duplicar las CNOT [@qiskit-transpile].',
    'Para modelar hay extensiones de UML y flujos de trabajo [@weder2022; @khan2023].',
  ],

  exercises: [
    { level: 'comprender', question: '¿En qué responsabilidad pondrías la mitigación de errores de lectura? ¿Por qué?', answer: 'En la ejecución o la decodificación: depende del equipo y de su calibración, y se aplica a los recuentos. No debe afectar a la interfaz ni al circuito del algoritmo.' },
    { level: 'comprender', question: 'Con el simulador, ¿cuántas CNOT añade la conectividad en cadena a la X con 5 controles (6 qubits)?', answer: '178 − 82 = 96 CNOT más que con todos los qubits conectados.' },
    { level: 'matematico', question: 'Una CNOT entre qubits a distancia 3 en una cadena necesita, en un enfoque sencillo, 2 SWAP para acercarlos. ¿Cuántas CNOT son en total?', answer: '2 SWAP × 3 CNOT + 1 CNOT = 7 (sin contar los SWAP para devolverlos a su sitio).' },
    { level: 'implementar', question: 'Añade a <code>componente.py</code> un ejecutor con un 60 % de error. ¿Qué devuelve el componente?', answer: 'Las respuestas invertidas ([1, 0, 1]): con más del 50 % de error, la mayoría es la respuesta equivocada. Una decodificación por mayoría solo funciona si el error es menor que el 50 %.' },
  ],

  references: [
    { key: 'weder2022', use: 'Fase de arquitectura y diseño; UML y flujos de trabajo.' },
    { key: 'khan2023', use: 'Revisión sistemática de arquitectura de software cuántico.' },
    { key: 'qiskit-transpile', use: 'Transpilación, colocación y enrutado.' },
    { key: 'qiskit-qftgate', use: 'QFTGate.' },
  ],

  related: ['requisitos-viabilidad', 'patrones-diseno', 'arquitecturas-hibridas', 'transpilacion-hardware', 'qft'],
  next: 'patrones-diseno',
};
