// Lección 8.15 — Operación y observabilidad
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 + qiskit-ibm-runtime 0.53.0
// (2026-12-24). Los datos del simulador son sintéticos (src/utils/qse.js). Se apoya en el ruido
// (3.16), los modelos de ruido (4.8) y la reproducibilidad (8.14).

export default {
  id: 'operacion-observabilidad',
  title: 'Operación y observabilidad',
  lede: 'Un sistema clásico desplegado se comporta igual mañana que hoy. Uno cuántico no: el equipo se recalibra, sus tasas de error cambian y las colas varían. Operar un componente cuántico exige monitorizar la calidad de los resultados, no solo si el servicio responde, y detectar a tiempo cuándo el hardware ha derivado.',
  updated: '2026-12-24',
  essentials: [
    'Hay que monitorizar cuatro cosas: disponibilidad (trabajos que fallan, colas), calidad (fidelidad de circuitos de referencia), coste y el propio hardware (calibración).',
    'Cada ejecución debe registrar su contexto: equipo, fecha de calibración, versión del SDK, semillas, circuito transpilado, shots, coste y resultado.',
    'Los errores del hardware fluctúan con el tiempo; las herramientas que suponen tasas fijas pueden fallar sin avisar.',
    'Un gráfico de control con un circuito de referencia detecta la deriva: alarma si la fidelidad cae por debajo de un límite o si pasa muchos días seguidos bajo la media.',
  ],

  context: {
    learn: 'Qué monitorizar en un sistema con componentes cuánticos, qué registrar en cada ejecución, qué es la deriva de calibración y cómo detectarla con un gráfico de control.',
    why: 'El fallo más peligroso de un componente cuántico en producción es silencioso: el servicio responde, pero los resultados han empeorado porque el equipo ha cambiado. Solo la observabilidad lo detecta.',
    previous: 'En [[>ruido-decoherencia|la lección 3.16]] vimos el ruido y la decoherencia; en [[>reproducibilidad-devops|la 8.14]], qué registrar para reproducir.',
    next: 'La lección 8.16 trata el mantenimiento: cómo evoluciona el código cuántico, qué code smells tiene y cómo acumular menos deuda técnica.',
  },

  objectives: [
    'Definir las métricas de operación de un componente cuántico.',
    'Diseñar el registro de cada ejecución para que sea observable y reproducible.',
    'Explicar la deriva de calibración y sus consecuencias.',
    'Detectar la deriva con un gráfico de control y un circuito de referencia.',
  ],

  prerequisites: { lessons: ['reproducibilidad-devops', 'ruido-decoherencia'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Los errores de los procesadores cuánticos fluctúan con el tiempo (<b>[[deriva-de-calibracion|deriva]]</b>), mientras que las herramientas de caracterización más usadas suponen errores fijos. Ese desajuste puede causar fallos sin aviso, errores mal identificados y esfuerzo desperdiciado [@proctor2020].' },
  ],

  levels: {
    comprender: {
      intro: 'Qué monitorizar, qué registrar y cómo detectar la deriva.',
      sections: [
        {
          id: 'metricas',
          title: 'Qué monitorizar',
          blocks: [
            { type: 'table', head: ['Dimensión', 'Métricas', 'Alarma típica'], rows: [
              ['Disponibilidad', 'Trabajos fallidos, tiempo en cola, tiempo total', 'La cola supera el tiempo que admite el requisito'],
              ['Calidad', 'Fidelidad de circuitos de referencia, distancia a la distribución esperada', 'Cae por debajo del límite del gráfico de control'],
              ['Coste', 'Gasto por ejecución y acumulado', 'Supera el presupuesto mensual'],
              ['Hardware', 'Errores de CNOT y de lectura, T1 y T2 de la calibración', 'El equipo elegido empeora respecto a otros'],
            ] },
            { type: 'p', text: 'Un <b>circuito de referencia</b> (canario) es un circuito pequeño con resultado conocido, por ejemplo un par de Bell, que se ejecuta periódicamente en el mismo equipo. Su fidelidad es una señal directa de la salud del hardware para los circuitos de la aplicación.' },
          ],
        },
        {
          id: 'registro',
          title: 'Qué registrar en cada ejecución',
          blocks: [
            { type: 'list', items: [
              '<b>Qué:</b> versión del componente, circuito transpilado (o su huella), parámetros, shots, opciones de mitigación.',
              '<b>Dónde y cuándo:</b> proveedor, equipo, fecha y hora, fecha de la última calibración y las propiedades relevantes del equipo.',
              '<b>Cómo fue:</b> tiempo en cola y de ejecución, coste, recuentos, resultado decodificado y métricas de calidad.',
              '<b>Para relacionar:</b> un identificador de traza que una la petición del usuario con todos los trabajos cuánticos que generó.',
            ] },
            { type: 'callout', kind: 'note', title: 'Del registro al análisis', text: 'Estos datos alimentan la fase de análisis del ciclo de vida: por ejemplo, descubrir que los resultados empeoran siempre en un equipo concreto, o que una división clásico-cuántica distinta daría mejores resultados con el hardware actual [@weder2022].' },
          ],
        },
        {
          id: 'deriva',
          title: 'Detectar la deriva',
          blocks: [
            { type: 'p', text: 'Un <b>gráfico de control</b> toma un periodo de referencia, calcula la media μ y la desviación σ de la métrica, y avisa cuando un valor cae por debajo de μ − 3σ, o cuando muchos valores seguidos (por ejemplo, 8) quedan por debajo de la media: una tendencia, aunque ninguno cruce el límite.' },
            { type: 'widget', id: 'drift-monitor', caption: 'Fidelidad diaria de un circuito de referencia, con deriva desde el día 35. Datos sintéticos con semilla; cambia la deriva y el límite.' },
            { type: 'callout', kind: 'warning', title: 'Qué hacer cuando salta la alarma', text: 'Revisar la calibración del equipo; ejecutar el circuito de referencia en otro equipo; si la caída se confirma, cambiar de equipo o pasar a la alternativa clásica; y registrar el incidente. Los métodos de análisis de la deriva permiten incluso localizar su origen y compensarla [@proctor2020].' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'El límite de control y su compromiso.',
      sections: [
        {
          id: 'limite',
          title: 'Límite μ − kσ',
          key: 'Con datos estables y aproximadamente normales, un valor cae por debajo de μ − 3σ por azar en torno a una de cada 740 veces. Un límite más estricto (μ − 2σ) detecta antes las caídas reales, pero da más falsas alarmas: una de cada 44.',
          blocks: [
            { type: 'math', tex: 'P(X < \\mu - k\\sigma) \\approx \\tfrac12\\operatorname{erfc}\\!\\left(\\tfrac{k}{\\sqrt2}\\right)' },
            { type: 'p', text: 'Ejemplo: con k = 3, ½·erfc(2,12) ≈ 0,00135; con k = 2, ≈ 0,0228. Con una medida diaria, k = 2 da una falsa alarma cada mes y medio; k = 3, una cada dos años.' },
            { deep: true, type: 'p', text: 'La regla de racha de 8 puntos bajo la media tiene una probabilidad de falsa alarma de $(1/2)^8 \\approx 0{,}004$ por racha y detecta derivas lentas que no cruzan el límite. Las herramientas especializadas analizan el espectro de la serie temporal para encontrar dependencias del tiempo en los datos de caracterización, con garantías estadísticas [@proctor2020].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Un gráfico de control en Python y la calibración de un equipo en Qiskit.',
      sections: [
        {
          id: 'python-deriva',
          title: 'Detectar la deriva',
          blocks: [
            { type: 'code', lang: 'python', file: 'deriva.py', code: `import random
import statistics

rng = random.Random(8)
# Fidelidad diaria de un circuito de referencia (datos sintéticos): estable y, desde el día 35, con deriva.
serie = [0.95 + rng.gauss(0, 0.005) - (0.002 * (d - 34) if d >= 35 else 0) for d in range(60)]

ref = serie[:20]                              # 20 días de referencia
media, sd = statistics.mean(ref), statistics.stdev(ref)
limite = media - 3 * sd
print(f"referencia: media {media:.4f}, desviación {sd:.4f}, límite inferior {limite:.4f}")

racha = 0
for d in range(20, 60):
    racha = racha + 1 if serie[d] < media else 0
    if serie[d] < limite:
        print(f"día {d}: {serie[d]:.4f} por debajo del límite → alarma (la deriva empezó el día 35)")
        break
    if racha == 8:
        print(f"día {d}: 8 días seguidos por debajo de la media → aviso de tendencia")`,
            output: `referencia: media 0.9520, desviación 0.0050, límite inferior 0.9372
día 40: 0.9309 por debajo del límite → alarma (la deriva empezó el día 35)` },
            { type: 'list', items: [
              '<b>La alarma llega cinco días después</b> de que empiece la deriva: el precio de no dar falsas alarmas.',
              '<b>Los datos son sintéticos</b>: la forma de la deriva real depende del equipo, y conviene usar datos propios para elegir los límites.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()                     # instantánea de la calibración de un equipo real
target = backend.target
for (a, b), props in sorted(target["cx"].items()):
    if a < b:
        print(f"CNOT {a}-{b}: error {props.error:.4f}, duración {props.duration * 1e9:.0f} ns")
lectura = [target["measure"][(q,)].error for q in range(backend.num_qubits)]
print("error de lectura por qubit:", [round(e, 4) for e in lectura])</code></pre>Salida con Qiskit 2.6.3 y qiskit-ibm-runtime 0.53.0:<pre><samp>CNOT 0-1: error 0.0088, duración 277 ns
CNOT 1-2: error 0.0139, duración 469 ns
CNOT 2-3: error 0.0114, duración 356 ns
CNOT 3-4: error 0.0057, duración 334 ns
error de lectura por qubit: [0.0353, 0.0219, 0.0964, 0.0144, 0.0186]</samp></pre>El <code>target</code> de un equipo contiene, para cada compuerta y cada qubit, el error y la duración de la última calibración. Con un equipo real, se lee igual y cambia de un día a otro: es lo que hay que registrar con cada ejecución. Fíjate en el qubit 2: su error de lectura es casi siete veces el del qubit 3.` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Si el servicio responde, el componente funciona».', reality: 'Puede responder con resultados peores porque el hardware ha derivado; hay que monitorizar la calidad, no solo la disponibilidad [@proctor2020].' },
    { myth: '«La calibración de un equipo es una constante».', reality: 'Cambia con cada recalibración; los errores de compuertas y de lectura varían de un día a otro y de un qubit a otro.' },
    { myth: '«Un límite de alarma más estricto siempre es mejor».', reality: 'Detecta antes, pero da muchas más falsas alarmas: con μ − 2σ, unas 17 veces más que con μ − 3σ.' },
  ],

  summary: [
    'Monitorizar disponibilidad, calidad, coste y hardware.',
    'Registrar el contexto completo de cada ejecución, con un identificador de traza [@weder2022].',
    'Los errores del hardware fluctúan; los supuestos de tasas fijas fallan sin avisar [@proctor2020].',
    'Un gráfico de control con un circuito de referencia detecta la deriva: límite μ − 3σ y regla de racha.',
  ],

  exercises: [
    { level: 'comprender', question: 'La fidelidad del circuito de referencia cae solo en un equipo, no en otros. ¿Qué haces?', answer: 'Cambiar temporalmente las ejecuciones a otro equipo (o a la alternativa clásica), revisar la calibración del equipo afectado, registrar el incidente y volver cuando la fidelidad se recupere.' },
    { level: 'comprender', question: '¿Por qué un par de Bell es un buen circuito de referencia?', answer: 'Es pequeño, usa una CNOT (la compuerta que más falla), tiene un resultado conocido (00 y 11 al 50 %) y su fidelidad baja de forma visible si empeoran la CNOT o la lectura.' },
    { level: 'matematico', question: 'Con k = 2,5, ¿qué probabilidad de falsa alarma tiene cada medida?', answer: '½·erfc(2,5/√2) ≈ 0,0062: una de cada 160 medidas.' },
    { level: 'implementar', question: 'En <code>deriva.py</code>, cambia la deriva a 0,001 por día. ¿Qué regla avisa primero?', answer: 'Con esta semilla, el límite avisa también el día 40, pero por muy poco (0,9369 frente a un límite de 0,9372). Con derivas lentas, la detección depende mucho del ruido de cada día: la regla de racha es la red de seguridad cuando ningún valor cruza el límite.' },
  ],

  references: [
    { key: 'proctor2020', use: 'Los errores de los procesadores cuánticos fluctúan; detección y seguimiento de la deriva.' },
    { key: 'weder2022', use: 'Observabilidad y análisis en el ciclo de vida.' },
  ],

  related: ['reproducibilidad-devops', 'mantenimiento-code-smells', 'ruido-decoherencia', 'ruido-qiskit', 'arquitecturas-hibridas'],
  next: 'mantenimiento-code-smells',
};
