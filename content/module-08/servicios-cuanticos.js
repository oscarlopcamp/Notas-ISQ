// Lección 8.7 — Servicios cuánticos, APIs y computación en la nube
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 (2026-12-24). Los precios del
// simulador son supuestos editables. Se apoya en el panorama tecnológico (2.6) y la arquitectura (8.6).

export default {
  id: 'servicios-cuanticos',
  title: 'Servicios cuánticos, APIs y computación en la nube',
  lede: 'Casi nadie tiene una computadora cuántica: se alquila tiempo en la nube, a través de una API, con colas y precio por uso. Eso convierte al componente cuántico en un servicio externo con todo lo que implica: autenticación, límites, costes que dependen de los shots y del tiempo, y el riesgo de quedar atado a un proveedor.',
  updated: '2026-12-24',
  essentials: [
    'La computación cuántica se ofrece como servicio en la nube: IBM Quantum, Amazon Braket o Azure Quantum dan acceso a equipos propios o de varios fabricantes y a simuladores.',
    'Hay dos modelos de precio habituales: por tarea más por shot, y por tiempo de uso de la QPU. El coste de un algoritmo variacional crece con iteraciones × circuitos × shots.',
    'Las colas son parte del servicio: el tiempo de espera puede ser mucho mayor que el de ejecución.',
    'Para reducir la dependencia de un proveedor: una capa propia de acceso, formatos portables como OpenQASM y pruebas que se puedan ejecutar en simuladores locales.',
  ],

  context: {
    learn: 'Cómo se accede a la QPU como servicio, cómo se cobra, cómo estimar el coste de una carga de trabajo, qué patrones de servicio existen y cómo reducir la dependencia de un proveedor.',
    why: 'El coste y la dependencia del proveedor son requisitos no funcionales que deciden si un sistema llega a producción. Un algoritmo variacional mal dimensionado puede costar miles de dólares sin dar un resultado útil.',
    previous: 'En [[>panorama-tecnologico|la lección 2.6]] vimos los proveedores de hardware, y en [[>arquitecturas-hibridas|la 8.6]], los modos de ejecución y su efecto en el tiempo.',
    next: 'La lección 8.8 reúne estas decisiones en arquitecturas de referencia y atributos de calidad, y muestra cómo documentarlas.',
  },

  objectives: [
    'Describir cómo se accede a una QPU como servicio en la nube.',
    'Estimar el coste de una carga de trabajo con distintos modelos de precio.',
    'Aplicar patrones de servicio como la pasarela de API cuántica.',
    'Reducir la dependencia de un proveedor con decisiones de diseño.',
  ],

  prerequisites: { lessons: ['arquitecturas-hibridas'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Los equipos cuánticos se ofrecen en la nube como <b>[[servicio-cuantico|servicios]]</b> de pago por uso, lo que lleva a adoptar las buenas prácticas de la computación orientada a servicios. Pero los servicios cuánticos no se pueden desplegar como los tradicionales: no se instala un circuito en un servidor propio, se envía al equipo del proveedor [@garciaalonso2022].' },
  ],

  levels: {
    comprender: {
      intro: 'Acceso, precios, patrones y portabilidad.',
      sections: [
        {
          id: 'acceso',
          title: 'Cómo se accede',
          blocks: [
            { type: 'list', items: [
              '<b>Plataformas:</b> IBM Quantum da acceso a sus procesadores [@ibm-quantum-platform]; Amazon Braket y Azure Quantum, a equipos de varios fabricantes y a simuladores [@amazon-braket; @azure-quantum].',
              '<b>APIs:</b> se usan casi siempre a través de un SDK (Qiskit, el SDK de Braket), que envía circuitos y recibe resultados con peticiones a un servicio web autenticado.',
              '<b>Trabajos o tareas:</b> cada envío entra en una cola. El resultado se recoge cuando termina, de forma asíncrona.',
              '<b>Simuladores gestionados:</b> se cobran por tiempo; los simuladores locales del SDK son gratuitos [@braket-pricing].',
            ] },
          ],
        },
        {
          id: 'costes',
          title: 'Cuánto cuesta',
          blocks: [
            { type: 'p', text: 'En Amazon Braket, por ejemplo, el uso bajo demanda de una QPU se cobra con una tarifa por tarea más una por shot, que depende del equipo; los simuladores gestionados, por minuto [@braket-pricing]. Otros proveedores cobran por segundos de ejecución en la QPU. En los dos casos, un algoritmo variacional multiplica: iteraciones × circuitos por iteración × shots.' },
            { type: 'widget', id: 'cloud-cost', caption: 'Precios de ejemplo, no tarifas reales: cámbialos por los vigentes del proveedor que uses.' },
            { type: 'callout', kind: 'warning', title: 'Presupuesta antes de ejecutar', text: 'Calcula el coste máximo de una ejecución completa antes de lanzarla, pon límites en el código (número de iteraciones, shots) y prueba primero en simulador. Un bucle sin condición de parada en una QPU de pago es un error caro.' },
          ],
        },
        {
          id: 'patrones',
          title: 'Patrones de servicio y portabilidad',
          blocks: [
            { type: 'list', items: [
              '<b>Pasarela de API cuántica:</b> una adaptación del patrón API Gateway que, en tiempo de ejecución, recomienda el mejor equipo para ejecutar un servicio cuántico concreto [@garciaalonso2022].',
              '<b>Capa propia de acceso:</b> el resto del sistema habla con una interfaz propia (lección 8.4); cambiar de proveedor afecta solo a esa capa.',
              '<b>Formatos portables:</b> OpenQASM describe circuitos en texto, independiente del SDK; sirve para guardar, comparar y mover circuitos entre herramientas.',
              '<b>Simulación local:</b> las pruebas deben poder ejecutarse sin el proveedor.',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'El coste como producto.',
      sections: [
        {
          id: 'modelo-coste',
          title: 'Dos modelos de precio',
          key: 'Por tarea y shot: coste = T·(p_tarea + S·p_shot), con T = I·C tareas. Por tiempo: coste = T·t·p_segundo. Un modelo crece con los shots; el otro, con la duración de cada tarea.',
          blocks: [
            { type: 'math', tex: '\\text{coste} = I\\,C\\,(p_{\\text{tarea}} + S\\,p_{\\text{shot}}) \\qquad\\text{o}\\qquad \\text{coste} = I\\,C\\,t\\,p_{\\text{segundo}}' },
            { type: 'p', text: 'Ejemplo con precios supuestos: 100 iteraciones × 3 circuitos = 300 tareas de 1000 shots. Con 0,30 por tarea y 0,001 por shot: 300 · (0,30 + 1) = 390. Con 1,60 por segundo y 2 s por tarea: 300 · 2 · 1,60 = 960.' },
            { deep: true, type: 'p', text: 'El número de shots necesario depende de la precisión: el error de una estimación baja como $1/\\sqrt{S}$ (lección 3.15), así que dividir el error por 10 multiplica el coste por 100 en el modelo por shot. Por eso reducir la varianza (agrupar términos del observable, mitigar errores con cuidado, elegir bien los puntos de evaluación) es también una optimización de coste.' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Los dos modelos de precio en Python y un circuito en OpenQASM con Qiskit.',
      sections: [
        {
          id: 'python-costes',
          title: 'Coste de un algoritmo variacional',
          blocks: [
            { type: 'code', lang: 'python', file: 'costes.py', code: `# Modelos de precio de la nube cuántica. Los precios son SUPUESTOS para el ejemplo:
# consulta siempre la tarifa vigente del proveedor.
iteraciones, circuitos, shots = 100, 3, 1000

def por_tarea(tareas, shots, por_tarea, por_shot):
    return tareas * (por_tarea + shots * por_shot)

def por_segundo(segundos, precio):
    return segundos * precio

tareas = iteraciones * circuitos
print(f"tareas: {tareas}, shots totales: {tareas * shots}")
print(f"por tarea y por shot (0,30 por tarea, 0,001 por shot): {por_tarea(tareas, shots, 0.30, 0.001):8.2f}")
print(f"por segundo de QPU (1,60 por s, 2 s por tarea):         {por_segundo(tareas * 2, 1.60):8.2f}")`,
            output: `tareas: 300, shots totales: 300000
por tarea y por shot (0,30 por tarea, 0,001 por shot):   390.00
por segundo de QPU (1,60 por s, 2 s por tarea):           960.00` },
            { type: 'list', items: [
              '<b>Los precios son inventados</b>, pero la estructura es la de las tarifas reales: lo que hay que estimar bien son las tareas y los shots.',
              '<b>Una buena práctica</b> es que el propio programa calcule y registre este coste antes y después de cada ejecución (lección 8.15).',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit, qasm3
qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()
print(qasm3.dumps(qc))</code></pre>Salida con Qiskit 2.6.3:<pre><samp>OPENQASM 3.0;
include "stdgates.inc";
bit[2] meas;
qubit[2] q;
h q[0];
cx q[0], q[1];
barrier q[0], q[1];
meas[0] = measure q[0];
meas[1] = measure q[1];</samp></pre>OpenQASM 3 es un formato de texto independiente del SDK: se puede guardar en el control de versiones, comparar con <code>diff</code> (lección 8.14) y cargar en otras herramientas que lo admitan.` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«El coste depende solo del número de circuitos».', reality: 'Depende de las tareas, los shots o el tiempo de QPU según el modelo; en algoritmos variacionales se multiplica por las iteraciones [@braket-pricing].' },
    { myth: '«Un servicio cuántico se despliega como cualquier microservicio».', reality: 'El circuito se ejecuta en el equipo del proveedor; el servicio propio solo puede orquestar, elegir equipo y procesar resultados [@garciaalonso2022].' },
    { myth: '«Cambiar de proveedor es cambiar una URL».', reality: 'Cambian las compuertas nativas, los SDK, los límites y los precios; hace falta una capa propia y formatos portables para que el cambio sea razonable.' },
  ],

  summary: [
    'La QPU se usa como servicio en la nube, con API, colas y pago por uso [@ibm-quantum-platform; @amazon-braket].',
    'Coste por tarea y shot, o por tiempo de QPU; en los variacionales, iteraciones × circuitos × shots [@braket-pricing].',
    'La pasarela de API cuántica elige el equipo en tiempo de ejecución [@garciaalonso2022].',
    'Capa propia, OpenQASM y simulación local reducen la dependencia del proveedor.',
  ],

  exercises: [
    { level: 'comprender', question: '¿Por qué conviene que las pruebas automáticas no dependan del servicio del proveedor?', answer: 'Porque cuestan dinero, dependen de colas y de la disponibilidad del equipo, y sus resultados tienen ruido. Las pruebas automáticas deben ejecutarse en simuladores locales; en hardware, solo pruebas de humo periódicas.' },
    { level: 'comprender', question: 'En el simulador de costes, ¿qué pasa con cada modelo si se multiplican los shots por 10?', answer: 'En el modelo por shot, el coste crece casi 10 veces (dominan los shots). En el de tiempo, crece en la medida en que crezca la duración de cada tarea.' },
    { level: 'matematico', question: 'Con 0,30 por tarea y 0,001 por shot, ¿cuánto cuestan 200 iteraciones de 5 circuitos con 4000 shots?', answer: '1000 tareas · (0,30 + 4) = 4300.' },
    { level: 'implementar', question: 'Añade a <code>costes.py</code> un límite: que el programa se niegue a ejecutar si el coste estimado supera 500. ¿Qué pasa con los dos modelos?', answer: 'Con <code>if coste > 500: raise RuntimeError(...)</code>, el modelo por tarea (390) se ejecutaría y el de tiempo (960) se detendría.' },
  ],

  references: [
    { key: 'garciaalonso2022', use: 'Software cuántico como servicio y la pasarela de API cuántica.' },
    { key: 'braket-pricing', use: 'Estructura de precios: por tarea y shot, simuladores por minuto, Hybrid Jobs.' },
    { key: 'ibm-quantum-platform', use: 'Acceso en la nube a procesadores de IBM.' },
    { key: 'amazon-braket', use: 'Acceso a equipos de varios fabricantes.' },
    { key: 'azure-quantum', use: 'Acceso a equipos de varios fabricantes.' },
  ],

  related: ['arquitecturas-hibridas', 'arquitecturas-referencia', 'panorama-tecnologico', 'reproducibilidad-devops', 'operacion-observabilidad'],
  next: 'arquitecturas-referencia',
};
