// Registro de visualizaciones y simuladores.
// Cada módulo exporta `mount(container, options)` y puede devolver una función de limpieza.
// Las lecciones las insertan con un bloque { type: 'widget', id, options }.

export const widgets = {
  'text-to-binary': {
    title: 'Conversor texto → binario',
    description: 'Escribe un texto y observa cómo se descompone en caracteres, puntos de código, bytes y bits, en ASCII o UTF-8.',
    module: 1,
    load: () => import('./text-to-binary.js'),
    lessons: ['representacion-informacion'],
  },
  'bit-explorer': {
    title: 'Explorador de bits',
    description: 'Activa y desactiva bits, observa el valor posicional de cada uno y cuántos patrones distintos existen con n bits.',
    module: 1,
    load: () => import('./bit-explorer.js'),
    lessons: ['representacion-informacion'],
  },
  'byte-interpretations': {
    title: 'Un byte, muchas interpretaciones',
    description: 'El mismo patrón de 8 bits leído como entero, carácter ASCII, nivel de gris o hexadecimal.',
    module: 1,
    load: () => import('./byte-interpretations.js'),
    lessons: ['representacion-informacion'],
  },
  'pixel-grid': {
    title: 'Imagen de 8 × 8 píxeles',
    description: 'Dibuja una imagen en blanco y negro y observa los bytes que la representan.',
    module: 1,
    load: () => import('./pixel-grid.js'),
    lessons: ['representacion-informacion'],
  },
  'voltage-threshold': {
    title: 'Del voltaje al bit',
    description: 'Una señal física con ruido se interpreta como 0 o 1 mediante umbrales. Aumenta el ruido y observa cuándo aparecen errores.',
    module: 1,
    load: () => import('./voltage-threshold.js'),
    lessons: ['representacion-informacion'],
  },
  'information-flow': {
    title: 'Recorrido de un carácter por la computadora',
    description: 'Modelo simplificado, paso a paso, de cómo una tecla pulsada se convierte en bits, se almacena, se procesa y se muestra.',
    module: 1,
    load: () => import('./information-flow.js'),
    lessons: ['representacion-informacion'],
  },
  'number-wheel': {
    title: 'La rueda de los números de ancho fijo',
    description: 'Los 16 patrones de 4 bits dispuestos en círculo. Suma y resta, observa el desbordamiento y compara sin signo, signo y magnitud y complemento a dos.',
    module: 1,
    load: () => import('./number-wheel.js'),
    lessons: ['sistema-binario'],
  },
  'binary-adder': {
    title: 'Sumador binario paso a paso',
    description: 'Suma dos números de 4 u 8 bits columna a columna, con acarreos visibles y detección de desbordamiento con y sin signo.',
    module: 1,
    load: () => import('./binary-adder.js'),
    lessons: ['sistema-binario'],
  },
  'twos-complement': {
    title: 'Laboratorio de complemento a dos',
    description: 'Niega cualquier entero de 8 bits invirtiendo los bits y sumando 1, y comprueba el resultado con los pesos.',
    module: 1,
    load: () => import('./twos-complement.js'),
    lessons: ['sistema-binario'],
  },
  'fraction-binary': {
    title: 'Fracciones decimales en binario',
    description: 'Convierte fracciones como 0,625 o 0,1 a binario por multiplicaciones sucesivas y descubre cuáles son periódicas.',
    module: 1,
    load: () => import('./fraction-binary.js'),
    lessons: ['sistema-binario'],
  },
  'float-explorer': {
    title: 'Explorador IEEE 754',
    description: 'Escribe un número o cambia sus bits: signo, exponente, fracción, valor exacto almacenado y error de redondeo en binary32 y binary64.',
    module: 1,
    load: () => import('./float-explorer.js'),
    lessons: ['sistema-binario'],
  },
  // ---------- Lecciones 1.3–1.11 ----------
  'string-inspector': { title: 'Inspector de cadenas Unicode', description: 'Cuenta grafemas, puntos de código, unidades UTF-16 y bytes UTF-8; normaliza (NFC/NFD) y detecta escrituras mezcladas.', module: 1, load: () => import('./string-inspector.js'), lessons: ['texto-ascii-unicode'] },
  'mojibake-lab': { title: 'Laboratorio de mojibake', description: 'Escribe un texto con una codificación y léelo con otra para ver cómo se corrompe (o se pierde) la información.', module: 1, load: () => import('./mojibake-lab.js'), lessons: ['texto-ascii-unicode'] },
  'rgb-mixer': { title: 'Mezclador RGB y profundidad de color', description: 'Un color son tres números de 8 bits. Reduce los bits por canal y observa las bandas de cuantización.', module: 1, load: () => import('./rgb-mixer.js'), lessons: ['imagenes-y-datos'] },
  'rle-compressor': { title: 'Compresión por longitud de series', description: 'Dibuja una imagen y comprueba cuándo la compresión RLE ahorra espacio y cuándo lo desperdicia.', module: 1, load: () => import('./rle-compressor.js'), lessons: ['imagenes-y-datos'] },
  'audio-sampling': { title: 'Muestreo y aliasing', description: 'Muestrea una señal con distinta frecuencia y bits por muestra; observa la cuantización y el aliasing.', module: 1, load: () => import('./audio-sampling.js'), lessons: ['imagenes-y-datos'] },
  'truth-table': { title: 'Generador de tablas de verdad', description: 'Escribe una expresión booleana y obtén su tabla de verdad con todas las subexpresiones.', module: 1, load: () => import('./truth-table.js'), lessons: ['algebra-booleana'] },
  'equivalence-checker': { title: 'Comprobador de equivalencias', description: 'Comprueba leyes booleanas como De Morgan probando todas las combinaciones, y encuentra contraejemplos.', module: 1, load: () => import('./equivalence-checker.js'), lessons: ['algebra-booleana'] },
  'logic-gates': { title: 'Compuertas lógicas', description: 'AND, OR, NOT, XOR, NAND, NOR y XNOR: símbolo, entradas y tabla de verdad.', module: 1, load: () => import('./logic-gates.js'), lessons: ['compuertas-logicas'] },
  'nand-builder': { title: 'Todo con NAND', description: 'NOT, AND, OR y XOR construidas solo con compuertas NAND, verificadas en todas las entradas.', module: 1, load: () => import('./nand-builder.js'), lessons: ['compuertas-logicas'] },
  'reversible-gates': { title: 'Compuertas reversibles e irreversibles', description: 'AND pierde información; CNOT y Toffoli no. Un puente directo hacia las compuertas cuánticas.', module: 1, load: () => import('./reversible-gates.js'), lessons: ['compuertas-logicas'] },
  'circuit-sim': { title: 'Simulador de circuitos', description: 'Semisumador, sumador completo, multiplexor y sumador de 4 bits, con propagación de señales por niveles.', module: 1, load: () => import('./circuit-sim.js'), lessons: ['circuitos-logicos'] },
  'sop-synth': { title: 'De la tabla de verdad al circuito', description: 'Define una función con su tabla y obtén la suma de productos, su simplificación y el mapa de Karnaugh.', module: 1, load: () => import('./sop-synth.js'), lessons: ['circuitos-logicos'] },
  'memory-endianness': { title: 'Memoria y orden de los bytes', description: 'Cómo se guardan los bytes de un entero de 32 bits en big-endian y little-endian, frente a un texto.', module: 1, load: () => import('./memory-endianness.js'), lessons: ['procesador-memoria'] },
  'cache-sim': { title: 'Simulador de caché', description: 'Recorre una matriz por filas o por columnas y observa los aciertos y fallos de una caché de correspondencia directa.', module: 1, load: () => import('./cache-sim.js'), lessons: ['procesador-memoria'] },
  'memory-hierarchy': { title: 'Jerarquía de memoria', description: 'Registros, cachés, RAM, SSD y disco en escala logarítmica, y a escala humana.', module: 1, load: () => import('./memory-hierarchy.js'), lessons: ['procesador-memoria'] },
  'mini-cpu': { title: 'MiniCPU: un procesador paso a paso', description: 'Procesador educativo de von Neumann con 8 instrucciones: ensambla, ejecuta y observa búsqueda, decodificación y ejecución.', module: 1, load: () => import('./mini-cpu.js'), lessons: ['von-neumann'] },
  'instruction-format': { title: 'Formato de instrucción', description: 'Los bits de una instrucción de la MiniCPU: código de operación y dirección.', module: 1, load: () => import('./instruction-format.js'), lessons: ['von-neumann'] },
  'expression-compiler': { title: 'Compilador de expresiones', description: 'Tokens, árbol sintáctico, código para una máquina de pila y ejecución paso a paso.', module: 1, load: () => import('./expression-compiler.js'), lessons: ['ejecucion-programas'] },
  'call-stack': { title: 'La pila de llamadas', description: 'Observa cómo se apilan y desapilan los marcos de factorial(n) recursivo.', module: 1, load: () => import('./call-stack.js'), lessons: ['ejecucion-programas'] },
  'growth-race': { title: 'Carrera de crecimiento', description: 'Compara n, n log n, n², 2ⁿ y n! y el tiempo que tardarían para cada tamaño de entrada.', module: 1, load: () => import('./growth-race.js'), lessons: ['limites-complejidad'] },
  'tsp-brute': { title: 'El viajante por fuerza bruta', description: 'Busca la ruta óptima entre ciudades probando todas las permutaciones y compárala con una heurística.', module: 1, load: () => import('./tsp-brute.js'), lessons: ['limites-complejidad'] },
  // ---------- Módulo 2 ----------
  interferometer: { title: 'Interferómetro de Mach–Zehnder', description: 'Envía fotones de uno en uno: dos caminos posibles interfieren, algo que un modelo clásico de caminos al azar no puede explicar.', module: 2, load: () => import('./interferometer.js'), lessons: ['que-es-computacion-cuantica'] },
  'history-timeline': { title: 'Línea de tiempo de la computación cuántica', description: 'De la paradoja EPR (1935) a la corrección de errores bajo el umbral (2025), con la fuente original de cada hito.', module: 2, load: () => import('./history-timeline.js'), lessons: ['historia-computacion-cuantica'] },
  'chronology-quiz': { title: 'Reto de cronología', description: 'Ordena hitos de la historia de la computación cuántica y comprueba el resultado.', module: 2, load: () => import('./chronology-quiz.js'), lessons: ['historia-computacion-cuantica'] },
  'deutsch-game': { title: 'El problema de Deutsch', description: '¿Es constante o balanceada? Descubre cuántas consultas necesita un algoritmo clásico.', module: 2, load: () => import('./deutsch-game.js'), lessons: ['historia-computacion-cuantica'] },
  'state-space': { title: 'La explosión del espacio de estados', description: 'Cuánta memoria hace falta para guardar el estado de n qubits en una computadora clásica.', module: 2, load: () => import('./state-space.js'), lessons: ['motivaciones-simulacion', 'varios-qubits'] },
  'simulation-benchmark': { title: 'Mide el coste de simular qubits', description: 'Tu navegador simula vectores de estado de 12 a 22 qubits y mide cómo se duplica el tiempo con cada qubit.', module: 2, load: () => import('./simulation-benchmark.js'), lessons: ['motivaciones-simulacion'] },
  'advantage-calculator': { title: '¿Cuándo empieza a ganar un algoritmo cuántico?', description: 'Modelo del punto de cruce entre un algoritmo clásico y uno cuántico más lento por operación.', module: 2, load: () => import('./advantage-calculator.js'), lessons: ['ventajas-y-limitaciones'] },
  'speedup-classifier': { title: '¿Se beneficia de la computación cuántica?', description: 'Clasifica diez tareas y compara tu respuesta con el estado actual del conocimiento.', module: 2, load: () => import('./speedup-classifier.js'), lessons: ['ventajas-y-limitaciones'] },
  'hybrid-flow': { title: 'El viaje de un programa cuántico', description: 'Sigue paso a paso un programa desde tu computadora hasta la QPU y de vuelta, y observa qué viaja entre cada componente.', module: 2, load: () => import('./hybrid-flow.js'), lessons: ['qpu-computacion-hibrida'] },
  'hybrid-loop': { title: 'Bucle híbrido clásico-cuántico', description: 'Mueve una perilla, envía el circuito a una QPU simulada y observa cómo el ruido de las repeticiones limita la precisión.', module: 2, load: () => import('./hybrid-loop.js'), lessons: ['qpu-computacion-hibrida'] },
  'technology-explorer': { title: 'Tecnologías de qubits', description: 'Superconductores, iones, átomos neutros, fotones y espines: cómo funcionan, sus puntos fuertes y sus retos. Incluye un juego para ponerte a prueba.', module: 2, load: () => import('./technology-explorer.js'), lessons: ['panorama-tecnologico'] },
  'qubit-metrics': { title: '¿Más qubits es mejor?', description: 'Compara tres procesadores ficticios con un circuito de tamaño ajustable y descubre por qué la tasa de error importa tanto como el número de qubits.', module: 2, load: () => import('./qubit-metrics.js'), lessons: ['panorama-tecnologico'] },
  'headline-check': { title: 'Leer anuncios con criterio', description: 'Titulares ficticios sobre computación cuántica: elige la pregunta que conviene hacer ante cada uno.', module: 2, load: () => import('./headline-check.js'), lessons: ['panorama-tecnologico'] },
  'qubit-lab': { title: 'Laboratorio: bit frente a qubit', description: 'Lee un bit tantas veces como quieras; mide un qubit y descubre que el resultado es aleatorio, que medir lo cambia y que hay que repetir para conocerlo.', module: 3, load: () => import('./qubit-lab.js'), lessons: ['el-qubit'] },
  'ket-match': { title: 'Une cada ket con su vector', description: 'Juego de emparejar: cada estado escrito en notación de Dirac con su lista de amplitudes.', module: 3, load: () => import('./ket-match.js'), lessons: ['notacion-dirac'] },
  'amplitude-builder': { title: 'Constructor de amplitudes', description: 'Elige las dos amplitudes de un qubit, comprueba si forman un estado válido, normalízalo y supera los retos.', module: 3, load: () => import('./amplitude-builder.js'), lessons: ['estado-general-amplitudes'] },
  'bloch-sphere': { title: 'Esfera de Bloch', description: 'Mueve el estado de un qubit por la esfera: la altura decide las probabilidades y el giro (la fase) no las cambia. Con retos.', module: 3, load: () => import('./bloch-sphere.js'), lessons: ['esfera-de-bloch', 'compuertas-qiskit'] },
  'superposition-vs-coin': { title: 'Superposición frente a moneda', description: 'Un qubit en |+⟩ y una moneda dan lo mismo al medir directamente, pero no tras la mezcla. Incluye una caja misteriosa para distinguirlos.', module: 3, load: () => import('./superposition-vs-coin.js'), lessons: ['superposicion'] },
  'phase-dial': { title: 'El dial de la fase', description: 'Cambia la fase relativa de un estado «mitad y mitad»: medido directamente no cambia nada; tras la mezcla, lo cambia todo. La fase global no tiene efecto.', module: 3, load: () => import('./phase-dial.js'), lessons: ['fase-relativa'] },
  'entanglement-lab': { title: 'Entrelazamiento frente a correlación clásica', description: 'Mide pares de qubits entrelazados y pares clásicos, directamente y tras mezclar, y compara cuántas veces coinciden.', module: 3, load: () => import('./entanglement-lab.js'), lessons: ['entrelazamiento'] },
  'interference-builder': { title: 'Constructor de interferencias', description: 'Encadena operaciones sobre un qubit y observa paso a paso cómo las amplitudes se refuerzan o se cancelan. Con retos.', module: 3, load: () => import('./interference-builder.js'), lessons: ['interferencia'] },
  'qubit-register': { title: 'Registro de n qubits', description: 'Prepara de 1 a 5 qubits (o entrelázalos), observa sus 2ⁿ amplitudes con el convenio de Qiskit y mide. Con retos sobre el orden de los qubits.', module: 3, load: () => import('./qubit-register.js'), lessons: ['varios-qubits'] },
  'circuit-builder': { title: 'Editor de circuitos cuánticos', description: 'Coloca compuertas H, X, Z, CNOT y, en la lección 3.13, CZ, SWAP y Toffoli en hasta 3 qubits; recorre el circuito columna a columna y ejecútalo 1000 veces. Simulación exacta del vector de estado.', module: 3, load: () => import('./circuit-builder.js'), lessons: ['circuitos-cuanticos', 'compuertas-multiqubit', 'primer-circuito', 'multiqubit-qiskit'] },
  'gate-sphere': { title: 'Compuertas en la esfera de Bloch', description: 'Aplica X, Y, Z, H, S y T a un qubit y mira cada compuerta como un giro de la esfera. Con retos.', module: 3, load: () => import('./gate-sphere.js'), lessons: ['compuertas-x-h-z', 'compuertas-y-s-t'] },
  'measurement-lab': { title: 'Laboratorio de medición', description: 'Mide un qubit en la base 0/1 o en la base +/− y observa el estado que queda después de cada medición. Con retos.', module: 3, load: () => import('./measurement-lab.js'), lessons: ['medicion-cuantica'] },
  'shots-histogram': { title: 'Shots e histogramas', description: 'Ejecuta circuitos con 1 a 10 000 shots, compara el histograma con las probabilidades y descubre la probabilidad de un qubit misterioso. Opcionalmente, con un modelo de ruido.', module: 3, load: () => import('./shots-histogram.js'), lessons: ['shots-histogramas', 'sistemas-de-control', 'medicion-simulacion-qiskit', 'ruido-qiskit'] },
  'decoherence-lab': { title: 'Laboratorio de decoherencia: T1 y T2', description: 'Experimentos de relajación y desfase con T1 y T2 ajustables, y el reto de estimar el T1 de un qubit desconocido. Modelo simplificado.', module: 3, load: () => import('./decoherence-lab.js'), lessons: ['ruido-decoherencia'] },
  'repetition-code': { title: 'Código de repetición', description: 'Provoca errores en un bloque de 3 qubits, corrígelos mirando solo las comprobaciones de paridad y descubre cuándo compensa repetir (el umbral).', module: 3, load: () => import('./repetition-code.js'), lessons: ['qubits-logicos'] },
  'qubit-anatomy': { title: 'Anatomía de un qubit por tecnología', description: 'Qué son |0⟩ y |1⟩, cómo se aplican compuertas, cómo se mide y de dónde vienen los errores en cinco tecnologías. Con un cuestionario.', module: 3, load: () => import('./qubit-anatomy.js'), lessons: ['hardware-cuantico'] },
  'coupling-router': { title: 'Enrutador de qubits', description: 'Acerca con SWAP dos qubits que no están conectados en el chip, como hace el compilador, y mide cuánto cuesta en compuertas y en probabilidad de éxito.', module: 3, load: () => import('./coupling-router.js'), lessons: ['sistemas-de-control'] },
  'env-setup': { title: 'Preparar el entorno de Qiskit', description: 'Elige tu sistema operativo y qué instalar, y obtén los comandos para crear un entorno virtual con versiones fijas.', module: 4, load: () => import('./env-setup.js'), lessons: ['entorno-desarrollo'] },
  'code-quiz': { title: 'Lee el código de Qiskit', description: 'Fragmentos reales de Qiskit: predice qué cadena sale, dónde están los recuentos o cuántas CNOT añade el compilador.', module: 4, load: () => import('./code-quiz.js'), lessons: ['medicion-simulacion-qiskit', 'transpilacion-hardware', 'ruido-qiskit'] },
  'operator-equivalence': { title: '¿Hacen lo mismo dos secuencias?', description: 'Compara dos secuencias de compuertas como Operator de Qiskit: idénticas, equivalentes salvo fase global o distintas. Con retos.', module: 4, load: () => import('./operator-equivalence.js'), lessons: ['statevector-operadores'] },
  'native-cost': { title: 'Coste en compuertas nativas', description: 'Escribe un programa con compuertas de alto nivel y mira en cuántas compuertas nativas se convierte en un chip con CNOT y en otro con CZ.', module: 4, load: () => import('./native-cost.js'), lessons: ['transpilacion-hardware'] },
  'complex-plane': { title: 'Plano complejo', description: 'Un número complejo por módulo y fase: multiplica por i, conjuga y comprueba que al multiplicar las fases se suman. Modo de fases: fase global frente a fase relativa. Con retos.', module: 5, load: () => import('./complex-plane.js'), lessons: ['numeros-complejos', 'fase-global-relativa'] },
  'vector-plane': { title: 'Estados como vectores', description: 'Estados de un qubit con amplitudes reales como flechas: producto interno, coordenadas en otra base, proyectores y medición en cualquier base. Con retos.', module: 5, load: () => import('./vector-plane.js'), lessons: ['vectores', 'espacios-vectoriales', 'bra-ket', 'regla-de-born'] },
  'matrix-vector': { title: 'Matrices de compuertas', description: 'Encadena compuertas, mira la matriz de cada una, su producto (en orden inverso al del circuito) y el estado resultante. Con retos.', module: 5, load: () => import('./matrix-vector.js'), lessons: ['matrices', 'matrices-de-compuertas'] },
  'unitary-checker': { title: '¿Unitaria? ¿Hermítica?', description: 'Elige o escribe una matriz de 2×2 y comprueba si conserva las probabilidades (U†U = I) y si es igual a su adjunta. Con retos.', module: 5, load: () => import('./unitary-checker.js'), lessons: ['operadores'] },
  'eigen-explorer': { title: 'Buscador de autovectores', description: 'Gira un vector y mira hacia dónde lo lleva una matriz: si queda en la misma recta, es un autovector. Encuentra los de X, Z y H.', module: 5, load: () => import('./eigen-explorer.js'), lessons: ['autovalores'] },
  'tensor-builder': { title: 'Producto tensorial', description: 'Combina dos qubits independientes y mira cómo sus amplitudes se multiplican; aplica una compuerta a un solo qubit con su matriz de 4×4.', module: 5, load: () => import('./tensor-builder.js'), lessons: ['producto-tensorial'] },
  'density-disk': { title: 'Estados puros y mezclas', description: 'Mezcla dos estados o añade desfase y mira cómo el estado entra en la esfera de Bloch, su matriz de densidad y su pureza. Con retos.', module: 5, load: () => import('./density-disk.js'), lessons: ['matrices-de-densidad'] },
  'no-signaling': { title: 'Lo que Bob puede saber', description: 'Alice y Bob comparten pares de Bell. Haga lo que haga Alice con su qubit, Bob solo ve 0 y 1 al azar; la correlación aparece al comparar por un canal clásico. Con retos.', module: 6, load: () => import('./no-signaling.js'), lessons: ['que-es-protocolo'] },
  'chsh-game': { title: 'El juego CHSH', description: 'Dos jugadores que no pueden comunicarse: con estrategias clásicas ganan como mucho el 75 % de las rondas; con un par de Bell, el 85,4 %. Con retos.', module: 6, load: () => import('./chsh-game.js'), lessons: ['estados-bell-recurso'] },
  'teleportation': { title: 'Teleportación paso a paso', description: 'Envía el estado de un qubit con un par de Bell y dos bits clásicos: amplitudes tras cada paso, medición de Alice y correcciones de Bob. Con retos.', module: 6, load: () => import('./teleportation.js'), lessons: ['teleportacion'] },
  'superdense': { title: 'Codificación superdensa', description: 'Envía dos bits con un solo qubit gracias a un par de Bell compartido; comprueba qué pasa si alguien intercepta el qubit. Con retos.', module: 6, load: () => import('./superdense.js'), lessons: ['superdense-coding'] },
  'circuit-quiz': { title: 'Leer circuitos', description: 'Cinco circuitos dibujados con los símbolos estándar: ¿qué puede salir al medirlos?', module: 3, load: () => import('./circuit-quiz.js'), lessons: ['circuitos-cuanticos'] },
};

export async function mountWidget(id, container, options = {}) {
  const entry = widgets[id];
  if (!entry) {
    container.textContent = `Visualización no encontrada: ${id}`;
    return null;
  }
  try {
    const mod = await entry.load();
    return mod.mount(container, options) || null;
  } catch (err) {
    console.error(err);
    container.textContent = 'No se pudo cargar esta visualización.';
    return null;
  }
}
