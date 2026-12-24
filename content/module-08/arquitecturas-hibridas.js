// Lección 8.6 — Arquitecturas híbridas clásico-cuánticas
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 + qiskit-ibm-runtime 0.53.0
// (2026-12-24). El modelo de latencia está en src/utils/qse.js. Se apoya en la QPU y la
// computación híbrida (2.5), el bucle variacional (7.13) y el diseño de componentes (8.4).

export default {
  id: 'arquitecturas-hibridas',
  title: 'Arquitecturas híbridas clásico-cuánticas',
  lede: 'En un sistema híbrido, la QPU es un recurso remoto, escaso y compartido, al que se accede a través de colas. Eso hace que la arquitectura dependa sobre todo de una pregunta: ¿cuántas veces hay que ir y volver entre la parte clásica y la cuántica? Un algoritmo variacional que envía un trabajo por iteración puede pasar el 99 % del tiempo esperando en la cola.',
  updated: '2026-12-24',
  essentials: [
    'Componentes típicos: la aplicación clásica, un orquestador o flujo de trabajo, el servicio del proveedor (transpilación, colas, primitivas) y la QPU.',
    'Los datos viajan como circuitos y parámetros hacia la QPU, y como recuentos o valores esperados de vuelta.',
    'El acoplamiento importa: un trabajo independiente por llamada, una sesión que reserva el equipo durante un bucle, o el bucle desplegado junto a la QPU.',
    'En los bucles iterativos, la cola y la red suelen dominar el tiempo total, no la QPU.',
  ],

  context: {
    learn: 'Qué componentes tiene un sistema híbrido, cómo fluyen los datos entre ellos, qué modos de ejecución ofrecen los proveedores y cómo afectan al tiempo total.',
    why: 'Una arquitectura que ignora la latencia de las colas puede convertir un cálculo de minutos en uno de días. Es la decisión de arquitectura con más impacto en el rendimiento de los programas híbridos.',
    previous: 'En [[>qpu-computacion-hibrida|la lección 2.5]] vimos la QPU como acelerador remoto; en [[>programas-hibridos|la 7.13]], el bucle variacional; y en [[>diseno-modelado|la 8.4]], cómo encapsular el componente cuántico.',
    next: 'La lección 8.7 trata la QPU como un servicio en la nube: APIs, colas, costes y portabilidad entre proveedores.',
  },

  objectives: [
    'Identificar los componentes y el flujo de datos de un sistema híbrido.',
    'Distinguir los modos de ejecución: trabajo, lote y sesión.',
    'Estimar dónde se va el tiempo de un bucle híbrido.',
    'Elegir el acoplamiento adecuado según el tipo de algoritmo.',
  ],

  prerequisites: { lessons: ['diseno-modelado', 'programas-hibridos'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Un estudio sobre plataformas de computación cuántica propone una arquitectura general y concluye que, salvo el rendimiento y la escalabilidad, la mayoría de los atributos de calidad, como la mantenibilidad, la facilidad de prueba y la fiabilidad, se ven perjudicados por las características de estas plataformas [@sodhi2021]. La arquitectura tiene que compensarlo.' },
  ],

  levels: {
    comprender: {
      intro: 'Componentes, flujo de datos y modos de ejecución.',
      sections: [
        {
          id: 'componentes',
          title: 'Componentes y flujo de datos',
          blocks: [
            { type: 'table', head: ['Componente', 'Responsabilidad', 'Qué recibe y qué envía'], rows: [
              ['Aplicación clásica', 'Lógica de negocio; usa el componente cuántico como un servicio', 'Problema → respuesta'],
              ['Orquestador o flujo de trabajo', 'Ordena los pasos clásicos y cuánticos, gestiona errores y reintentos', 'Pasos y datos intermedios'],
              ['Componente cuántico', 'Codifica, construye el circuito y decodifica (lección 8.4)', 'Datos → circuitos; recuentos → resultado'],
              ['Servicio del proveedor', 'Autenticación, transpilación, colas, primitivas y resultados', 'Circuitos → trabajos; trabajos → resultados'],
              ['QPU y su control', 'Ejecuta los shots', 'Pulsos → mediciones'],
            ] },
            { type: 'p', text: 'Lo que viaja es pequeño: circuitos, parámetros y recuentos. Lo costoso es el número de viajes y la espera en cada uno.' },
          ],
        },
        {
          id: 'modos',
          title: 'Modos de ejecución',
          blocks: [
            { type: 'p', text: 'IBM Quantum, por ejemplo, ofrece tres modos [@qiskit-execution-modes]:' },
            { type: 'list', items: [
              '<b>Trabajo:</b> una petición independiente. Cada una pasa por la cola.',
              '<b>Lote (batch):</b> varios trabajos independientes que se planifican juntos; adecuado cuando no dependen unos de otros. No da acceso exclusivo al equipo.',
              '<b>[[sesion-cuantica|Sesión]]:</b> una ventana dedicada con acceso exclusivo, pensada para cargas iterativas como los algoritmos variacionales: los trabajos no vuelven a la cola entre iteraciones.',
            ] },
            { type: 'widget', id: 'hybrid-latency', caption: 'Un algoritmo variacional con los tres modos. La cola y la red son supuestos editables; la QPU trabaja 200 µs por shot.' },
            { type: 'callout', kind: 'note', title: 'Otros proveedores', text: 'Otras plataformas tienen mecanismos equivalentes, como ejecutar el código clásico del bucle en una instancia gestionada junto a la QPU, con prioridad en la cola. El nombre cambia; la idea arquitectónica es la misma: reducir las idas y vueltas por la cola en los bucles. En Amazon Braket, por ejemplo, los «Hybrid Jobs» ejecutan el código clásico en una instancia gestionada [@braket-pricing].' },
          ],
        },
        {
          id: 'decisiones',
          title: 'Cómo elegir',
          blocks: [
            { type: 'table', head: ['Tipo de carga', 'Modo adecuado', 'Por qué'], rows: [
              ['Un circuito o pocos, sin dependencias', 'Trabajo', 'Simple; la cola se paga una vez'],
              ['Muchos circuitos independientes (barridos de parámetros, pruebas)', 'Lote', 'Se planifican juntos y se ejecutan antes'],
              ['Bucle con dependencias (variacional, circuitos adaptativos)', 'Sesión o bucle junto a la QPU', 'Evitan volver a la cola en cada iteración'],
            ] },
            { type: 'callout', kind: 'warning', title: 'La sesión no es gratis', text: 'Mientras dura la sesión, el equipo está reservado, también mientras el optimizador clásico calcula. Si cada iteración tiene mucho cálculo clásico, se paga tiempo de QPU sin usarla.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'El modelo de tiempo del simulador.',
      sections: [
        {
          id: 'tiempo',
          title: 'Sumar las esperas',
          key: 'Con I iteraciones, cada una con C circuitos de S shots de τ segundos: QPU = I·C·S·τ. Con un trabajo por iteración, la cola Q y la red L se pagan I veces; con sesión, la cola una vez; con el bucle junto a la QPU, también la red una vez.',
          blocks: [
            { type: 'math', tex: 'T_{\\text{trabajos}} = I\\,(Q + L + P) + I\\,C\\,S\\,\\tau, \\qquad T_{\\text{sesión}} = Q + I\\,(L + P) + I\\,C\\,S\\,\\tau' },
            { type: 'p', text: 'Ejemplo: I = 100, C = 3, S = 4000, τ = 200 µs, Q = 600 s, L = 0,2 s y P = 0,05 s. La QPU trabaja 240 s. Con trabajos sueltos, la cola suma 60 000 s: casi 17 horas, y la QPU solo ocupa el 0,4 % del tiempo. Con sesión, unos 14 minutos.' },
            { deep: true, type: 'p', text: 'El modelo ignora que el tiempo de cola es variable, que la transpilación se hace en paralelo y que las sesiones tienen tiempos máximos: si se superan, los trabajos pendientes fallan [@qiskit-execution-modes]. Aun así, captura la conclusión principal: en cargas iterativas, el número de idas y vueltas domina el coste.' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'El modelo de tiempo en Python y una sesión en el modo local de Qiskit.',
      sections: [
        {
          id: 'python-latencia',
          title: 'Tiempo total por modo',
          blocks: [
            { type: 'code', lang: 'python', file: 'latencia.py', code: `iteraciones, circuitos, shots = 100, 3, 4000
t_shot, cola, red, clasico = 200e-6, 600, 0.2, 0.05     # supuestos: s por shot, s de cola, s de red, s por iteración

qpu = iteraciones * circuitos * shots * t_shot
modos = {
    "un trabajo por iteración": iteraciones * cola + iteraciones * red,
    "sesión (una cola)": cola + iteraciones * red,
    "bucle junto a la QPU": cola + red,
}
for nombre, espera in modos.items():
    total = espera + qpu + iteraciones * clasico
    print(f"{nombre:25} total {total / 60:7.1f} min   QPU {100 * qpu / total:5.1f} % del tiempo")`,
            output: `un trabajo por iteración  total  1004.4 min   QPU   0.4 % del tiempo
sesión (una cola)         total    14.4 min   QPU  27.7 % del tiempo
bucle junto a la QPU      total    14.1 min   QPU  28.4 % del tiempo` },
            { type: 'list', items: [
              '<b>De 1004 a 14 minutos</b> sin cambiar el algoritmo: solo la arquitectura de ejecución.',
              '<b>Entre sesión y bucle junto a la QPU</b> hay poca diferencia con estos supuestos; la habría con más iteraciones o más latencia de red.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime import SamplerV2 as Sampler, Session
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()                     # copia local de un equipo de 5 qubits, con su ruido
qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()
isa = generate_preset_pass_manager(optimization_level=1, backend=backend, seed_transpiler=1).run(qc)

with Session(backend=backend) as session:    # en un equipo real: una sola espera en cola
    sampler = Sampler(mode=session)
    sampler.options.simulator.seed_simulator = 42
    counts = sampler.run([isa], shots=1000).result()[0].data.meas.get_counts()
print(dict(sorted(counts.items())))</code></pre>Salida con Qiskit 2.6.3 y qiskit-ibm-runtime 0.53.0:<pre><samp>{'00': 484, '01': 30, '10': 29, '11': 457}</samp></pre><code>FakeManilaV2</code> es una copia local de un equipo real, con su modelo de ruido: por eso aparecen 01 y 10. En el modo local, la sintaxis de sesión se acepta pero no tiene efecto; el mismo código, con un equipo real, abre una sesión de verdad. Así se puede desarrollar y probar la arquitectura sin gastar tiempo de QPU [@qiskit-local-mode; @qiskit-execution-modes].` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«En un programa híbrido, lo lento es la QPU».', reality: 'En bucles con un trabajo por iteración, la cola y la red pueden ocupar más del 99 % del tiempo.' },
    { myth: '«Una sesión siempre es la mejor opción».', reality: 'Reserva el equipo también mientras se calcula en la parte clásica; para trabajos independientes, un lote es más adecuado [@qiskit-execution-modes].' },
    { myth: '«Para probar la arquitectura hace falta hardware real».', reality: 'El modo local con copias de equipos reales permite probar el flujo completo sin gastar tiempo de QPU [@qiskit-local-mode].' },
  ],

  summary: [
    'Un sistema híbrido tiene aplicación, orquestador, componente cuántico, servicio del proveedor y QPU.',
    'Modos de ejecución: trabajo, lote y sesión [@qiskit-execution-modes].',
    'En bucles iterativos, el número de viajes por la cola domina el tiempo total.',
    'El modo local permite desarrollar y probar la arquitectura sin hardware [@qiskit-local-mode].',
  ],

  exercises: [
    { level: 'comprender', question: 'Quieres ejecutar 500 circuitos independientes para un barrido de parámetros. ¿Qué modo eliges?', answer: 'Lote: son independientes, se planifican juntos y no necesitan acceso exclusivo.' },
    { level: 'comprender', question: '¿Por qué una sesión mantiene la misma calibración durante el bucle, y por qué importa?', answer: 'Porque da acceso exclusivo y no se intercalan calibraciones de otros; así las iteraciones son comparables entre sí, algo importante para que el optimizador no persiga cambios del equipo.' },
    { level: 'matematico', question: 'Con los supuestos del ejemplo y 500 iteraciones, ¿cuánto tarda el modo de trabajos sueltos?', answer: '500·(600 + 0,2 + 0,05) + 500·3·4000·0,0002 = 300 125 + 1200 ≈ 301 325 s: unos 3,5 días.' },
    { level: 'implementar', question: 'En <code>latencia.py</code>, baja la cola a 5 segundos. ¿Sigue mereciendo la pena la sesión?', answer: 'La diferencia se reduce mucho: con trabajos sueltos, la cola suma 500 s (unos 8 minutos) frente a 5 s con sesión. Sigue ganando, pero ya no por un factor 70.' },
  ],

  references: [
    { key: 'sodhi2021', use: 'Arquitectura general de las plataformas cuánticas y su impacto en los atributos de calidad.' },
    { key: 'qiskit-execution-modes', use: 'Modos de ejecución: trabajo, lote y sesión.' },
    { key: 'qiskit-local-mode', use: 'Modo local con copias de equipos reales.' },
    { key: 'braket-pricing', use: 'Hybrid Jobs de Amazon Braket: código clásico en una instancia gestionada.' },
  ],

  related: ['diseno-modelado', 'servicios-cuanticos', 'programas-hibridos', 'qpu-computacion-hibrida', 'arquitecturas-referencia'],
  next: 'servicios-cuanticos',
};
