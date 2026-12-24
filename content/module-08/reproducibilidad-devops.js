// Lección 8.14 — Reproducibilidad, integración continua y despliegue
// Salidas de código obtenidas con CPython 3.14 y Qiskit 2.6.3 + qiskit-ibm-runtime 0.53.0
// (2026-12-24). El simulador usa src/utils/qse.js. Se apoya en las pruebas (8.9–8.10),
// la optimización (8.13) y OpenQASM (8.7).

export default {
  id: 'reproducibilidad-devops',
  title: 'Reproducibilidad, integración continua y despliegue',
  lede: 'Reproducir un resultado cuántico exige fijar mucho más que el código: la versión del SDK, la semilla del simulador, la semilla del transpilador, el equipo y su calibración. Y una integración continua con pruebas estadísticas tiene un problema propio: con suficientes pruebas, alguna fallará por azar en casi cada ejecución, y el equipo dejará de confiar en ella.',
  updated: '2026-12-24',
  essentials: [
    'Para reproducir hay que registrar: versiones de las bibliotecas, semillas del simulador y del transpilador, equipo, fecha de calibración, opciones de ejecución y el circuito transpilado.',
    'El transpilador también es aleatorio: con un circuito que obliga a enrutar, las semillas de 1 a 10 dieron 20 o 24 CNOT.',
    'Con k pruebas estadísticas de nivel α, la probabilidad de alguna falsa alarma es 1 − (1 − α)^k: con 10 pruebas al 5 %, el 40 % de las ejecuciones.',
    'Una tubería de integración continua típica: pruebas exactas en simulador, pruebas estadísticas con semilla, comprobación de métricas del circuito transpilado y pruebas periódicas en hardware fuera de la tubería principal.',
  ],

  context: {
    learn: 'Qué hay que registrar para reproducir un resultado cuántico, cómo versionar circuitos, cómo diseñar una integración continua sin falsas alarmas constantes y cómo desplegar un componente cuántico.',
    why: 'Un resultado que no se puede reproducir no se puede depurar, ni auditar, ni comparar con el siguiente. Y una integración continua que falla sin motivo acaba ignorada, que es peor que no tenerla.',
    previous: 'En [[>pruebas-cuanticas|la lección 8.9]] vimos que una prueba estadística falla con probabilidad α aunque el programa sea correcto; en [[>optimizacion-recursos|la 8.13]], el transpilador.',
    next: 'La lección 8.15 trata lo que pasa después del despliegue: la operación y la observabilidad de un sistema que depende de hardware que cambia.',
  },

  objectives: [
    'Enumerar lo que hay que registrar para reproducir un resultado cuántico.',
    'Calcular la probabilidad de falsas alarmas de una batería de pruebas y corregirla.',
    'Diseñar una tubería de integración continua para un componente cuántico.',
    'Desplegar un componente cuántico de forma controlada.',
  ],

  prerequisites: { lessons: ['optimizacion-recursos', 'pruebas-cuanticas'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'La observabilidad del ciclo de vida incluye guardar datos a largo plazo para que las aplicaciones cuánticas sean rastreables, comprensibles y reproducibles [@weder2022]. En la práctica, eso empieza mucho antes de la operación: en cómo se escribe, versiona y prueba el código.' },
  ],

  levels: {
    comprender: {
      intro: 'Reproducibilidad, integración continua y despliegue.',
      sections: [
        {
          id: 'reproducir',
          title: 'Qué hay que fijar y registrar',
          blocks: [
            { type: 'table', head: ['Fuente de variación', 'Cómo controlarla'], rows: [
              ['Versiones de Qiskit y demás bibliotecas', 'Fijar versiones exactas (requirements.txt con ==, o un fichero de bloqueo); los SDK cambian deprisa y retiran funciones'],
              ['Muestreo del simulador', 'Semilla del simulador (seed_simulator, seed del sampler)'],
              ['Transpilación', 'seed_transpiler y nivel de optimización; guardar el circuito transpilado'],
              ['Equipo real', 'Nombre del equipo, fecha de calibración y sus propiedades (lección 8.15)'],
              ['Opciones de ejecución', 'Shots, mitigación, modo de ejecución'],
              ['Circuitos', 'Guardarlos en texto (OpenQASM) en el control de versiones: se pueden comparar con diff'],
            ] },
            { type: 'callout', kind: 'warning', title: 'En hardware no hay semilla', text: 'Un equipo real no se puede reproducir bit a bit: el ruido y la calibración cambian. Lo reproducible es el procedimiento y el registro: qué se ejecutó, dónde, cuándo y con qué opciones, y que los resultados caigan dentro de las tolerancias esperadas.' },
          ],
        },
        {
          id: 'ci',
          title: 'Integración continua sin falsas alarmas constantes',
          blocks: [
            { type: 'p', text: 'Cada prueba estadística da una [[falsa-alarma|falsa alarma]] con probabilidad α aunque el programa sea correcto (lección 8.9). Con muchas, alguna falla casi siempre. Hay tres remedios complementarios: fijar las semillas en la integración continua (resultados deterministas), corregir el nivel de cada prueba (Bonferroni: α/k) y separar las pruebas estadísticas sin semilla en ejecuciones periódicas con reintentos analizados.' },
            { type: 'widget', id: 'ci-flakiness', caption: 'Probabilidad de que una batería de pruebas estadísticas falle sin ningún error en el código, con 20 integraciones al día durante 22 días.' },
            { type: 'list', ordered: true, items: [
              '<b>En cada cambio:</b> análisis estático y code smells (lección 8.16), pruebas unitarias exactas en simulador, pruebas estadísticas con semilla.',
              '<b>En cada cambio:</b> métricas del circuito transpilado (CNOT, profundidad) comparadas con límites o con la versión anterior, para detectar regresiones.',
              '<b>Cada noche:</b> pruebas estadísticas sin semilla y con simulador con ruido; pruebas de mutación (lección 8.10).',
              '<b>Periódicamente:</b> pruebas de humo en hardware con tolerancias amplias, fuera de la tubería que bloquea los cambios.',
            ] },
          ],
        },
        {
          id: 'despliegue',
          title: 'Despliegue',
          blocks: [
            { type: 'list', items: [
              '<b>Empaquetado:</b> el componente cuántico es código clásico (Python) que genera y envía circuitos; se empaqueta y despliega como cualquier servicio, por ejemplo en un contenedor con las versiones fijadas.',
              '<b>Configuración externa:</b> proveedor, equipo, shots, límites de coste y credenciales, fuera del código.',
              '<b>Despliegue gradual:</b> la versión nueva primero en simulador, después en hardware con tráfico limitado, y siempre con la alternativa clásica disponible.',
              '<b>Despliegue en el proveedor:</b> parte del código puede desplegarse en la plataforma del proveedor, junto a la QPU (lección 8.6).',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Falsas alarmas con muchas pruebas.',
      sections: [
        {
          id: 'bonferroni',
          title: 'La corrección de Bonferroni',
          key: 'Si cada una de k pruebas independientes falla por azar con probabilidad α, la probabilidad de que falle al menos una es 1 − (1 − α)^k. Usando α/k en cada prueba, esa probabilidad queda por debajo de α.',
          blocks: [
            { type: 'math', tex: 'P(\\text{alguna falsa alarma}) = 1 - (1-\\alpha)^k \\;\\le\\; k\\,\\alpha' },
            { type: 'p', text: 'Ejemplo: 10 pruebas con α = 0,05 dan $1 - 0{,}95^{10} \\approx 0{,}40$. Con Bonferroni, cada prueba usa 0,005 y la probabilidad conjunta es $1 - 0{,}995^{10} \\approx 0{,}049$.' },
            { deep: true, type: 'p', text: 'El precio de Bonferroni es potencia: con un α más pequeño, cada prueba necesita más shots para detectar el mismo error (lección 8.9). Por eso conviene combinarlo con semillas fijas en la tubería principal. La desigualdad $1 - (1-\\alpha)^k \\le k\\alpha$ se cumple aunque las pruebas no sean independientes, lo que hace la corrección segura en general, aunque conservadora.' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Falsas alarmas en Python y la semilla del transpilador en Qiskit.',
      sections: [
        {
          id: 'python-falsas',
          title: 'Cuántas falsas alarmas al mes',
          blocks: [
            { type: 'code', lang: 'python', file: 'falsas_alarmas.py', code: `def alguna_falsa_alarma(alfa, k):            # al menos una de k pruebas falla por azar
    return 1 - (1 - alfa) ** k

ejecuciones_al_mes = 20 * 22                 # 20 integraciones al día, 22 días laborables
for k in [1, 10, 40]:
    for nombre, alfa in [("α = 0,05", 0.05), ("Bonferroni α/k", 0.05 / k)]:
        p = alguna_falsa_alarma(alfa, k)
        print(f"{k:2} pruebas, {nombre:15}: P(alguna falla sin bug) = {p:.3f} → unas {p * ejecuciones_al_mes:5.1f} falsas alarmas al mes")`,
            output: ` 1 pruebas, α = 0,05       : P(alguna falla sin bug) = 0.050 → unas  22.0 falsas alarmas al mes
 1 pruebas, Bonferroni α/k : P(alguna falla sin bug) = 0.050 → unas  22.0 falsas alarmas al mes
10 pruebas, α = 0,05       : P(alguna falla sin bug) = 0.401 → unas 176.6 falsas alarmas al mes
10 pruebas, Bonferroni α/k : P(alguna falla sin bug) = 0.049 → unas  21.5 falsas alarmas al mes
40 pruebas, α = 0,05       : P(alguna falla sin bug) = 0.871 → unas 383.5 falsas alarmas al mes
40 pruebas, Bonferroni α/k : P(alguna falla sin bug) = 0.049 → unas  21.5 falsas alarmas al mes` },
            { type: 'list', items: [
              '<b>Incluso con Bonferroni</b>, un 5 % por ejecución son unas 22 falsas alarmas al mes con 20 integraciones diarias. Para la tubería principal hace falta un α global mucho menor, o semillas fijas.',
              '<b>Con semillas fijas</b>, cada prueba da siempre el mismo resultado; las ejecuciones sin semilla se reservan para las pruebas nocturnas.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit, transpile, qasm3
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

qc = QuantumCircuit(5)                        # CNOT entre todas las parejas: obliga a enrutar
qc.h(0)
for a in range(5):
    for b in range(a + 1, 5):
        qc.cx(a, b)
qc.measure_all()
backend = FakeManilaV2()

def transpilado(semilla):
    return transpile(qc, backend=backend, optimization_level=1, seed_transpiler=semilla)

print("misma semilla, mismo circuito:", qasm3.dumps(transpilado(11)) == qasm3.dumps(transpilado(11)))
cnots = [transpilado(s).count_ops().get("cx", 0) for s in range(1, 11)]
print("CNOT tras transpilar con las semillas 1 a 10:", cnots)</code></pre>Salida con Qiskit 2.6.3:<pre><samp>misma semilla, mismo circuito: True
CNOT tras transpilar con las semillas 1 a 10: [24, 24, 24, 20, 20, 20, 20, 24, 24, 24]</samp></pre>El transpilador usa heurísticas aleatorias para colocar y enrutar. Con la misma semilla, el circuito transpilado es idéntico (se compara su texto OpenQASM); con otras, cambia el número de CNOT, y con él la probabilidad de acierto en hardware. Fija la semilla y guarda el circuito transpilado junto al resultado.` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Con el mismo código, el resultado se reproduce».', reality: 'Hacen falta también las versiones, las semillas del simulador y del transpilador, el equipo y su calibración.' },
    { myth: '«Una prueba que falla de vez en cuando es una prueba inestable que hay que borrar».', reality: 'Si es estadística, fallar con probabilidad α es su comportamiento esperado; hay que diseñar la batería (semillas, Bonferroni, separación) para que eso no bloquee el trabajo.' },
    { myth: '«Las pruebas en hardware deben bloquear cada cambio».', reality: 'Son lentas, caras y ruidosas: mejor periódicas, con tolerancias amplias, fuera de la tubería principal.' },
  ],

  summary: [
    'Registrar versiones, semillas, equipo, calibración, opciones y circuito transpilado [@weder2022].',
    'El transpilador también es aleatorio: fija seed_transpiler y guarda el resultado.',
    'Con k pruebas al nivel α, las falsas alarmas crecen como 1 − (1 − α)^k; Bonferroni y las semillas lo controlan.',
    'Tubería: exactas y con semilla en cada cambio, sin semilla cada noche, hardware periódicamente.',
  ],

  exercises: [
    { level: 'comprender', question: 'Un resultado de hace tres meses no se reproduce en el mismo simulador. ¿Qué compruebas primero?', answer: 'Las versiones de las bibliotecas (el transpilador y los simuladores cambian entre versiones), las semillas y si se guardó el circuito transpilado o se volvió a transpilar.' },
    { level: 'comprender', question: '¿Por qué guardar los circuitos en OpenQASM y no solo el código Python que los genera?', answer: 'Porque el texto del circuito no depende de la versión del SDK ni de la semilla, y se puede comparar con diff para ver exactamente qué ha cambiado.' },
    { level: 'matematico', question: 'Con 25 pruebas, ¿qué α por prueba da una probabilidad de falsa alarma conjunta de como mucho el 1 %?', answer: 'Con Bonferroni, α = 0,01/25 = 0,0004.' },
    { level: 'implementar', question: 'Modifica <code>falsas_alarmas.py</code> para calcular el α por prueba que da como mucho una falsa alarma al mes con 40 pruebas.', answer: 'Hace falta P ≤ 1/440 por ejecución; con Bonferroni, α ≈ (1/440)/40 ≈ 0,000057 por prueba. Con un α tan pequeño, cada prueba necesita muchos más shots: por eso se prefieren las semillas fijas.' },
  ],

  references: [
    { key: 'weder2022', use: 'Observabilidad, trazabilidad y reproducibilidad en el ciclo de vida.' },
    { key: 'qiskit-transpile', use: 'Semilla y niveles del transpilador.' },
  ],

  related: ['optimizacion-recursos', 'operacion-observabilidad', 'pruebas-cuanticas', 'tecnicas-pruebas', 'servicios-cuanticos'],
  next: 'operacion-observabilidad',
};
