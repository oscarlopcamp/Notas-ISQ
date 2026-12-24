// Programa académico: módulos → unidades → lecciones.
//
// Este archivo es el índice del libro. Cada lección declara:
//   id           identificador estable (se usa en URLs y en el progreso)
//   title        título
//   topics       temas del programa que cubre
//   prerequisites lecciones previas recomendadas (ids)
//   load         importación dinámica del contenido; si falta, la lección está pendiente
//
// Para publicar una lección basta con crear su archivo en content/module-XX/
// y añadir `load` aquí. La interfaz no necesita cambios.

const L = (id, title, topics, extra = {}) => ({ id, title, topics, prerequisites: [], ...extra });

export const modules = [
  {
    id: 'm01',
    number: '01',
    title: 'Fundamentos clásicos (repaso)',
    fullTitle: 'Repaso: de la información a la computación clásica',
    objective: 'Repasar cómo una computadora clásica representa, procesa y transforma información. Es opcional: si ya dominas el binario, Unicode, la lógica digital y la arquitectura de una CPU, puedes empezar en el Módulo 2. Conviene al menos echar un vistazo a las lecciones 1.6 (compuertas reversibles) y 1.11 (complejidad), que el resto del libro usa a menudo.',
    units: [
      {
        title: 'Información y representación',
        lessons: [
          L('representacion-informacion', '¿Cómo representa información una computadora clásica?',
            ['¿Qué es la información?', '¿Cómo interpreta información una computadora?', 'Bits', 'Sistema binario (introducción)', 'Conversión decimal-binario', 'Caracteres', 'Código ASCII', 'Unicode (introducción)', 'Representación de texto', 'Representación de imágenes (introducción)'],
            { load: () => import('./module-01/representacion-informacion.js'), minutes: 60 }),
          L('sistema-binario', 'Sistema binario y representación de números',
            ['Sistema binario', 'Conversión decimal-binario', 'Representación de números', 'Enteros con signo (complemento a dos)', 'Punto flotante (IEEE 754)'],
            { prerequisites: ['representacion-informacion'], load: () => import('./module-01/sistema-binario.js'), minutes: 75 }),
          L('texto-ascii-unicode', 'Caracteres y texto: ASCII, Unicode y UTF-8',
            ['Caracteres', 'Código ASCII', 'Unicode', 'Representación de texto'],
            { load: () => import('./module-01/texto-ascii-unicode.js'), minutes: 60, prerequisites: ['representacion-informacion'] }),
          L('imagenes-y-datos', 'Representación de imágenes, sonido y otros datos',
            ['Representación de imágenes', 'Color', 'Sonido y muestreo', 'Compresión (introducción)'],
            { load: () => import('./module-01/imagenes-y-datos.js'), minutes: 60, prerequisites: ['representacion-informacion'] }),
        ],
      },
      {
        title: 'Lógica digital',
        lessons: [
          L('algebra-booleana', 'Álgebra booleana', ['Álgebra booleana'], { load: () => import('./module-01/algebra-booleana.js'), minutes: 55, prerequisites: ['sistema-binario'] }),
          L('compuertas-logicas', 'Compuertas lógicas: AND, OR, NOT, XOR, NAND y NOR',
            ['Compuertas AND, OR y NOT', 'Compuertas XOR, NAND y NOR', 'Tablas de verdad'], { load: () => import('./module-01/compuertas-logicas.js'), minutes: 60, prerequisites: ['algebra-booleana'] }),
          L('circuitos-logicos', 'Tablas de verdad y circuitos lógicos', ['Tablas de verdad', 'Circuitos lógicos'], { load: () => import('./module-01/circuitos-logicos.js'), minutes: 65, prerequisites: ['compuertas-logicas'] }),
        ],
      },
      {
        title: 'Arquitectura y ejecución',
        lessons: [
          L('procesador-memoria', '¿Qué hace un procesador? CPU y memoria', ['¿Qué hace un procesador?', 'CPU', 'Memoria'], { load: () => import('./module-01/procesador-memoria.js'), minutes: 60, prerequisites: ['circuitos-logicos'] }),
          L('von-neumann', 'Instrucciones y arquitectura de von Neumann', ['Instrucciones', 'Arquitectura de von Neumann'], { load: () => import('./module-01/von-neumann.js'), minutes: 70, prerequisites: ['procesador-memoria'] }),
          L('ejecucion-programas', 'Ejecución de programas: del código fuente a la máquina', ['Ejecución de programas'], { load: () => import('./module-01/ejecucion-programas.js'), minutes: 60, prerequisites: ['von-neumann'] }),
        ],
      },
      {
        title: 'Límites de la computación clásica',
        lessons: [
          L('limites-complejidad', 'Limitaciones de la computación clásica e introducción a la complejidad',
            ['Limitaciones de la computación clásica', 'Introducción a complejidad computacional'], { load: () => import('./module-01/limites-complejidad.js'), minutes: 70, prerequisites: ['ejecucion-programas'] }),
        ],
      },
    ],
  },
  {
    id: 'm02',
    number: '02',
    title: 'Introducción a la computación cuántica',
    fullTitle: 'Introducción a la computación cuántica',
    objective: 'Comprender por qué surgió la computación cuántica y qué problemas busca abordar.',
    units: [
      {
        title: 'Qué es y de dónde viene',
        lessons: [
          L('que-es-computacion-cuantica', '¿Qué es la computación cuántica?', ['¿Qué es computación cuántica?', 'Computación clásica frente a cuántica'], { load: () => import('./module-02/que-es-computacion-cuantica.js'), minutes: 60, prerequisites: ['limites-complejidad'] }),
          L('historia-computacion-cuantica', 'Historia: Feynman, Deutsch, Shor y Grover', ['Historia', 'Richard Feynman', 'David Deutsch', 'Peter Shor', 'Lov Grover'], { load: () => import('./module-02/historia-computacion-cuantica.js'), minutes: 60 }),
        ],
      },
      {
        title: 'Motivaciones y límites',
        lessons: [
          L('motivaciones-simulacion', 'Motivaciones: simular la naturaleza', ['Motivaciones de la computación cuántica', 'Simulación de sistemas físicos', 'Simulación molecular', 'Crecimiento de espacios de estados'], { load: () => import('./module-02/motivaciones-simulacion.js'), minutes: 45 }),
          L('ventajas-y-limitaciones', 'Posibles ventajas y limitaciones', ['Problemas de optimización', 'Posibles ventajas cuánticas', 'Limitaciones', 'Qué problemas no se benefician necesariamente', 'Computación cuántica como complemento de la clásica'], { load: () => import('./module-02/ventajas-y-limitaciones.js'), minutes: 50 }),
        ],
      },
      {
        title: 'El sistema de cómputo',
        lessons: [
          L('qpu-computacion-hibrida', 'La QPU y la computación híbrida', ['¿Qué es una QPU?', 'Computación híbrida', 'Arquitectura general de una computadora cuántica'], { load: () => import('./module-02/qpu-computacion-hibrida.js'), minutes: 45 }),
          L('panorama-tecnologico', 'Panorama tecnológico', ['Panorama tecnológico'], { load: () => import('./module-02/panorama-tecnologico.js'), minutes: 45 }),
        ],
      },
    ],
  },
  {
    id: 'm03',
    number: '03',
    title: 'Fundamentos conceptuales',
    fullTitle: 'Fundamentos conceptuales de computación cuántica',
    objective: 'Comprender los fundamentos de la computación cuántica antes de programarlos y formalizarlos.',
    units: [
      {
        title: 'El qubit',
        lessons: [
          L('el-qubit', '¿Qué es un qubit? Bit frente a qubit', ['¿Qué es un qubit?', 'Bit frente a qubit', 'Estados base'], { prerequisites: ['qpu-computacion-hibrida'], load: () => import('./module-03/el-qubit.js'), minutes: 35 }),
          L('notacion-dirac', 'Notación de Dirac: |0⟩ y |1⟩', ['Notación de Dirac', 'Ket cero', 'Ket uno', 'Representación vectorial introductoria'], { load: () => import('./module-03/notacion-dirac.js'), minutes: 30 }),
          L('estado-general-amplitudes', 'Estado general y amplitudes de probabilidad', ['Estado general', 'Amplitudes de probabilidad'], { load: () => import('./module-03/estado-general-amplitudes.js'), minutes: 35 }),
          L('esfera-de-bloch', 'La esfera de Bloch', ['Esfera de Bloch', 'Interpretación geométrica'], { load: () => import('./module-03/esfera-de-bloch.js'), minutes: 35 }),
        ],
      },
      {
        title: 'Propiedades cuánticas',
        lessons: [
          L('superposicion', 'Superposición', ['Superposición', 'Amplitudes'], { load: () => import('./module-03/superposicion.js'), minutes: 35 }),
          L('fase-relativa', 'Fase relativa', ['Fase relativa'], { load: () => import('./module-03/fase-relativa.js'), minutes: 30 }),
          L('entrelazamiento', 'Entrelazamiento y correlación clásica', ['Entrelazamiento', 'Correlación clásica frente a entrelazamiento'], { load: () => import('./module-03/entrelazamiento.js'), minutes: 40 }),
          L('interferencia', 'Interferencia constructiva y destructiva', ['Interferencia constructiva', 'Interferencia destructiva', 'Relación entre fase e interferencia'], { load: () => import('./module-03/interferencia.js'), minutes: 35 }),
        ],
      },
      {
        title: 'Sistemas de varios qubits',
        lessons: [
          L('varios-qubits', 'Sistemas de uno, dos, tres y n qubits', ['Un qubit', 'Dos qubits', 'Tres qubits', 'Estados base', 'Sistemas compuestos', 'Crecimiento exponencial de la dimensión del espacio', 'Superposición de estados de varios qubits'], { load: () => import('./module-03/varios-qubits.js'), minutes: 40 }),
        ],
      },
      {
        title: 'Circuitos cuánticos',
        lessons: [
          L('circuitos-cuanticos', 'Cómo leer un circuito cuántico', ['¿Qué es un circuito?', 'Cómo leer un circuito', 'Líneas de qubits', 'Estado inicial', 'Operaciones', 'Compuertas', 'Mediciones', 'Registros clásicos', 'Interpretación de símbolos'], { load: () => import('./module-03/circuitos-cuanticos.js'), minutes: 45 }),
        ],
      },
      {
        title: 'Compuertas cuánticas',
        lessons: [
          L('compuertas-x-h-z', 'Compuertas X, H y Z', ['X', 'H', 'Z'], { load: () => import('./module-03/compuertas-x-h-z.js'), minutes: 35 }),
          L('compuertas-y-s-t', 'Compuertas Y, S y T', ['Y', 'S', 'T'], { load: () => import('./module-03/compuertas-y-s-t.js'), minutes: 35 }),
          L('compuertas-multiqubit', 'CNOT, CZ, SWAP y Toffoli', ['CNOT', 'CZ', 'SWAP', 'Toffoli'], { load: () => import('./module-03/compuertas-multiqubit.js'), minutes: 45 }),
        ],
      },
      {
        title: 'Medición cuántica',
        lessons: [
          L('medicion-cuantica', '¿Qué significa medir un qubit?', ['¿Qué significa medir?', 'Resultado clásico', 'Medición en base computacional', 'Probabilidades', 'Estado posterior a una medición ideal', 'Introducción a bases de medición'], { load: () => import('./module-03/medicion-cuantica.js'), minutes: 40 }),
          L('shots-histogramas', 'Shots, histogramas y distribuciones', ['Shots', 'Histogramas', 'Distribución de resultados'], { load: () => import('./module-03/shots-histogramas.js'), minutes: 35 }),
        ],
      },
      {
        title: 'Del qubit ideal al qubit real',
        lessons: [
          L('ruido-decoherencia', 'Ruido, decoherencia, T1 y T2', ['Qubit ideal', 'Qubit físico', 'Ruido', 'Decoherencia', 'Relajación', 'T1', 'T2', 'Errores de compuertas', 'Errores de medición', 'Fidelidad'], { load: () => import('./module-03/ruido-decoherencia.js'), minutes: 45 }),
          L('qubits-logicos', 'Qubits físicos, qubits lógicos y corrección de errores', ['Qubits físicos', 'Qubits lógicos', 'Corrección de errores', 'Mitigación de errores', 'No clonación'], { load: () => import('./module-03/qubits-logicos.js'), minutes: 45 }),
        ],
      },
      {
        title: 'Hardware cuántico',
        lessons: [
          L('hardware-cuantico', 'Tecnologías de qubits', ['Qubits superconductores', 'Iones atrapados', 'Fotones', 'Átomos neutros', 'Otras tecnologías'], { load: () => import('./module-03/hardware-cuantico.js'), minutes: 35 }),
          L('sistemas-de-control', 'Refrigeración, control, conectividad y simuladores', ['Refrigeración', 'Sistemas de control', 'Conectividad', 'Limitaciones físicas', 'Simuladores frente a hardware real'], { load: () => import('./module-03/sistemas-de-control.js'), minutes: 40 }),
        ],
      },
    ],
  },
  {
    id: 'm04',
    number: '04',
    title: 'Programación cuántica',
    fullTitle: 'Programación cuántica con Python y Qiskit',
    objective: 'Llevar a código lo aprendido en el Módulo 3: construir, simular, ejecutar y analizar programas cuánticos.',
    units: [
      {
        title: 'Entorno y primeros circuitos',
        lessons: [
          L('entorno-desarrollo', 'Entorno de desarrollo: Python, entornos virtuales, Qiskit y Jupyter', ['Entorno de desarrollo', 'Instalación de Python', 'Entornos virtuales', 'Instalación de Qiskit', 'Jupyter Notebook'], { load: () => import('./module-04/entorno-desarrollo.js'), minutes: 35 }),
          L('primer-circuito', 'Primer circuito con QuantumCircuit', ['Primer circuito', 'QuantumCircuit', 'Registros cuánticos', 'Registros clásicos', 'Inicialización'], { load: () => import('./module-04/primer-circuito.js'), minutes: 40 }),
          L('compuertas-qiskit', 'Compuertas de un qubit en Qiskit', ['Compuerta X', 'Compuerta Y', 'Compuerta Z', 'Compuerta H', 'Compuertas parametrizadas'], { load: () => import('./module-04/compuertas-qiskit.js'), minutes: 40 }),
          L('multiqubit-qiskit', 'Circuitos de varios qubits, CNOT y estados de Bell', ['Circuitos de múltiples qubits', 'CNOT', 'Estados de Bell'], { load: () => import('./module-04/multiqubit-qiskit.js'), minutes: 40 }),
        ],
      },
      {
        title: 'Ejecutar y analizar',
        lessons: [
          L('medicion-simulacion-qiskit', 'Mediciones, shots, simulación e histogramas', ['Mediciones', 'Shots', 'Simulación', 'Histogramas'], { load: () => import('./module-04/medicion-simulacion-qiskit.js'), minutes: 40 }),
          L('statevector-operadores', 'Statevector y operadores', ['Statevector', 'Operadores'], { load: () => import('./module-04/statevector-operadores.js'), minutes: 40 }),
          L('transpilacion-hardware', 'Transpilación y ejecución en hardware real', ['Transpilación', 'Hardware real', 'Interpretación de resultados'], { load: () => import('./module-04/transpilacion-hardware.js'), minutes: 45 }),
          L('ruido-qiskit', 'Modelos de ruido', ['Modelos de ruido'], { load: () => import('./module-04/ruido-qiskit.js'), minutes: 40 }),
        ],
      },
    ],
  },
  {
    id: 'm05',
    number: '05',
    title: 'Matemáticas para computación cuántica',
    fullTitle: 'Matemáticas para computación cuántica',
    objective: 'Formalizar matemáticamente lo que ya se ha visto y programado, comprobando cada resultado con código.',
    units: [
      {
        title: 'Números y vectores',
        lessons: [
          L('numeros-complejos', 'Números complejos', ['Números complejos', 'Parte real e imaginaria', 'Módulo', 'Fase', 'Forma polar'], { load: () => import('./module-05/numeros-complejos.js'), minutes: 40 }),
          L('vectores', 'Vectores, producto interno y normalización', ['Vectores', 'Vectores columna', 'Operaciones vectoriales', 'Producto interno', 'Norma', 'Normalización'], { load: () => import('./module-05/vectores.js'), minutes: 40 }),
          L('espacios-vectoriales', 'Espacios vectoriales, bases y espacios de Hilbert', ['Espacios vectoriales', 'Bases', 'Ortogonalidad', 'Espacios de Hilbert'], { load: () => import('./module-05/espacios-vectoriales.js'), minutes: 35 }),
          L('bra-ket', 'Notación bra-ket y producto externo', ['Notación bra-ket', 'Producto externo'], { load: () => import('./module-05/bra-ket.js'), minutes: 35 }),
        ],
      },
      {
        title: 'Matrices y operadores',
        lessons: [
          L('matrices', 'Matrices, conjugación y matriz adjunta', ['Matrices', 'Multiplicación matricial', 'Conjugación', 'Transposición', 'Matriz adjunta'], { load: () => import('./module-05/matrices.js'), minutes: 40 }),
          L('operadores', 'Operadores lineales, unitarios y hermitianos', ['Operadores lineales', 'Operadores unitarios', 'Operadores hermitianos'], { load: () => import('./module-05/operadores.js'), minutes: 35 }),
          L('autovalores', 'Autovalores y autovectores', ['Autovalores', 'Autovectores'], { load: () => import('./module-05/autovalores.js'), minutes: 40 }),
          L('matrices-de-compuertas', 'Matrices de compuertas', ['Matrices de compuertas'], { load: () => import('./module-05/matrices-de-compuertas.js'), minutes: 35 }),
        ],
      },
      {
        title: 'Sistemas compuestos y medición',
        lessons: [
          L('producto-tensorial', 'Producto tensorial y estados de múltiples qubits', ['Producto tensorial', 'Estados de múltiples qubits'], { load: () => import('./module-05/producto-tensorial.js'), minutes: 40 }),
          L('regla-de-born', 'Regla de Born, proyectores y medición', ['Regla de Born', 'Proyectores', 'Medición'], { load: () => import('./module-05/regla-de-born.js'), minutes: 35 }),
          L('fase-global-relativa', 'Fase global y fase relativa', ['Fase global', 'Fase relativa'], { load: () => import('./module-05/fase-global-relativa.js'), minutes: 30 }),
          L('matrices-de-densidad', 'Matrices de densidad, estados mixtos y ruido', ['Matrices de densidad', 'Estados puros', 'Estados mixtos', 'Introducción matemática al ruido'], { load: () => import('./module-05/matrices-de-densidad.js'), minutes: 45 }),
        ],
      },
    ],
  },
  {
    id: 'm06',
    number: '06',
    title: 'Protocolos de comunicación',
    fullTitle: 'Protocolos de comunicación cuántica',
    objective: 'Comprender cómo se utilizan recursos cuánticos para tareas de comunicación y procesamiento de información.',
    units: [
      {
        title: 'Comunicación cuántica',
        lessons: [
          L('que-es-protocolo', '¿Qué es un protocolo cuántico?', ['¿Qué es un protocolo cuántico?', 'Diferencia entre protocolo y algoritmo', 'Comunicación cuántica', 'Comunicación clásica y cuántica'], { load: () => import('./module-06/que-es-protocolo.js'), minutes: 35 }),
          L('estados-bell-recurso', 'Estados de Bell como recurso', ['Estados de Bell', 'Desigualdades de Bell'], { load: () => import('./module-06/estados-bell-recurso.js'), minutes: 40 }),
          L('teleportacion', 'Teleportación cuántica', ['Teleportación cuántica', 'Circuitos dinámicos'], { load: () => import('./module-06/teleportacion.js'), minutes: 45 }),
          L('superdense-coding', 'Codificación superdensa', ['Superdense coding'], { load: () => import('./module-06/superdense-coding.js'), minutes: 35 }),
        ],
      },
    ],
  },
  {
    id: 'm07',
    number: '07',
    title: 'Algoritmos cuánticos',
    fullTitle: 'Algoritmos cuánticos',
    objective: 'Comprender cómo se diseñan algoritmos que aprovechan propiedades cuánticas.',
    units: [
      {
        title: 'Introducción',
        lessons: [
          L('que-es-algoritmo-cuantico', '¿Qué es un algoritmo cuántico? Oráculos e interferencia', ['Qué es un algoritmo cuántico', 'Diferencia entre algoritmo y protocolo', 'Oráculos', 'Interferencia'], { load: () => import('./module-07/que-es-algoritmo-cuantico.js'), minutes: 40 }),
          L('amplificacion-amplitudes', 'Amplificación de amplitudes', ['Amplificación de amplitudes'], { load: () => import('./module-07/amplificacion-amplitudes.js'), minutes: 35 }),
          L('qft', 'Transformada cuántica de Fourier', ['Transformada cuántica de Fourier'], { load: () => import('./module-07/qft.js'), minutes: 40 }),
          L('estimacion-fase', 'Estimación de fase', ['Estimación de fase'], { load: () => import('./module-07/estimacion-fase.js'), minutes: 40 }),
        ],
      },
      {
        title: 'Algoritmo de Grover',
        lessons: [
          L('grover-problema', 'Búsqueda no estructurada y ventaja cuadrática', ['Problema de búsqueda no estructurada', 'Solución clásica', 'Ventaja cuadrática'], { load: () => import('./module-07/grover-problema.js'), minutes: 30 }),
          L('grover-oraculo-difusion', 'Oráculo, difusión e iteraciones', ['Oráculo', 'Marcado de soluciones', 'Operador de difusión', 'Amplificación de amplitudes', 'Número de iteraciones', 'Circuito', 'Ejemplo manual'], { load: () => import('./module-07/grover-oraculo-difusion.js'), minutes: 45 }),
          L('grover-qiskit', 'Grover en Qiskit, resultados y limitaciones', ['Implementación en Qiskit', 'Resultados', 'Limitaciones', 'Aplicaciones'], { load: () => import('./module-07/grover-qiskit.js'), minutes: 40 }),
        ],
      },
      {
        title: 'Algoritmo de Shor',
        lessons: [
          L('shor-motivacion', 'Factorización e importancia criptográfica', ['Factorización', 'Importancia criptográfica'], { load: () => import('./module-07/shor-motivacion.js'), minutes: 30 }),
          L('shor-periodo', 'Búsqueda de período y aritmética modular', ['Búsqueda de período', 'Aritmética modular', 'Reducción del problema'], { load: () => import('./module-07/shor-periodo.js'), minutes: 40 }),
          L('shor-circuito', 'Circuito, QFT, estimación de fase y procesamiento clásico', ['Transformada cuántica de Fourier', 'Estimación de fase', 'Circuito', 'Procesamiento clásico', 'Ejemplo numérico', 'Implementación educativa'], { load: () => import('./module-07/shor-circuito.js'), minutes: 50 }),
          L('shor-recursos-rsa', 'Recursos necesarios e implicaciones para RSA', ['Recursos necesarios', 'Limitaciones actuales', 'Implicaciones para RSA'], { load: () => import('./module-07/shor-recursos-rsa.js'), minutes: 35 }),
        ],
      },
      {
        title: 'Algoritmos variacionales híbridos',
        lessons: [
          L('circuitos-variacionales', 'Circuitos parametrizados y variacionales', ['Circuitos parametrizados', 'Circuitos variacionales'], { load: () => import('./module-07/circuitos-variacionales.js'), minutes: 40 }),
          L('programas-hibridos', 'Programas híbridos clásico-cuánticos', ['Programas híbridos'], { load: () => import('./module-07/programas-hibridos.js'), minutes: 45 }),
        ],
      },
    ],
  },
  {
    id: 'm08',
    number: '08',
    title: 'Ingeniería de software cuántico',
    fullTitle: 'Ingeniería de software cuántico',
    objective: 'Aplicar las prácticas de la ingeniería de software (ciclo de vida, arquitectura, pruebas, depuración, despliegue y mantenimiento) a sistemas que incluyen componentes cuánticos.',
    units: [
      {
        title: 'Fundamentos',
        lessons: [
          L('que-es-isq', '¿Qué es la ingeniería de software cuántico?', ['¿Qué es ingeniería de software cuántico?', 'Programación frente a ingeniería de software', 'Qué cambia respecto al software clásico'], { load: () => import('./module-08/que-es-isq.js'), minutes: 35 }),
          L('ciclo-de-vida', 'El ciclo de vida del software cuántico', ['Ciclo de vida', 'Fases', 'Modelos de proceso', 'Metodologías ágiles en proyectos cuánticos'], { load: () => import('./module-08/ciclo-de-vida.js'), minutes: 40 }),
        ],
      },
      {
        title: 'Requisitos y diseño',
        lessons: [
          L('requisitos-viabilidad', 'Requisitos y viabilidad: ¿cuándo usar un componente cuántico?', ['Ingeniería de requisitos', 'Viabilidad', 'Estimación de recursos', 'Criterios de decisión'], { load: () => import('./module-08/requisitos-viabilidad.js'), minutes: 40 }),
          L('diseno-modelado', 'Diseño y modelado de software cuántico', ['Diseño', 'Modelado', 'Abstracciones', 'Notaciones de modelado'], { load: () => import('./module-08/diseno-modelado.js'), minutes: 40 }),
          L('patrones-diseno', 'Patrones de diseño cuánticos', ['Patrones de diseño', 'Patrones de codificación de datos', 'Patrones híbridos'], { load: () => import('./module-08/patrones-diseno.js'), minutes: 40 }),
        ],
      },
      {
        title: 'Arquitectura',
        lessons: [
          L('arquitecturas-hibridas', 'Arquitecturas híbridas clásico-cuánticas', ['Sistemas híbridos', 'Arquitecturas clásico-cuánticas', 'Componentes', 'Flujo de datos'], { load: () => import('./module-08/arquitecturas-hibridas.js'), minutes: 40 }),
          L('servicios-cuanticos', 'Servicios cuánticos, APIs y computación en la nube', ['APIs', 'Servicios cuánticos', 'Computación cuántica como servicio', 'Colas y costes'], { load: () => import('./module-08/servicios-cuanticos.js'), minutes: 35 }),
          L('arquitecturas-referencia', 'Arquitecturas de referencia y atributos de calidad', ['Arquitecturas de referencia', 'Atributos de calidad', 'Decisiones de arquitectura'], { load: () => import('./module-08/arquitecturas-referencia.js'), minutes: 35 }),
        ],
      },
      {
        title: 'Pruebas y depuración',
        lessons: [
          L('pruebas-cuanticas', 'Pruebas de programas cuánticos', ['Pruebas', 'El problema del oráculo', 'Testing estadístico', 'Pruebas en simulador y en hardware'], { load: () => import('./module-08/pruebas-cuanticas.js'), minutes: 45 }),
          L('tecnicas-pruebas', 'Técnicas de prueba: unitarias, por propiedades y de mutación', ['Pruebas unitarias', 'Pruebas basadas en propiedades', 'Pruebas de mutación', 'Cobertura'], { load: () => import('./module-08/tecnicas-pruebas.js'), minutes: 45 }),
          L('depuracion', 'Depuración y errores típicos', ['Depuración', 'Bugs frecuentes', 'Aserciones', 'Herramientas'], { load: () => import('./module-08/depuracion.js'), minutes: 40 }),
          L('verificacion-validacion', 'Verificación y validación', ['Verificación formal', 'Validación', 'Equivalencia de circuitos'], { load: () => import('./module-08/verificacion-validacion.js'), minutes: 40 }),
        ],
      },
      {
        title: 'Construcción, despliegue y operación',
        lessons: [
          L('optimizacion-recursos', 'Optimización de circuitos, transpilación y gestión de recursos', ['Optimización de circuitos', 'Transpilación', 'Gestión de recursos'], { load: () => import('./module-08/optimizacion-recursos.js'), minutes: 45 }),
          L('reproducibilidad-devops', 'Reproducibilidad, integración continua y despliegue', ['Reproducibilidad', 'Control de versiones', 'Integración continua', 'Despliegue'], { load: () => import('./module-08/reproducibilidad-devops.js'), minutes: 40 }),
          L('operacion-observabilidad', 'Operación y observabilidad', ['Monitorización', 'Observabilidad', 'Deriva de calibración', 'Costes'], { load: () => import('./module-08/operacion-observabilidad.js'), minutes: 35 }),
        ],
      },
      {
        title: 'Mantenimiento y calidad',
        lessons: [
          L('mantenimiento-code-smells', 'Mantenimiento, refactorización, code smells y deuda técnica', ['Mantenimiento', 'Refactorización', 'Code smells', 'Deuda técnica'], { load: () => import('./module-08/mantenimiento-code-smells.js'), minutes: 40 }),
          L('calidad-metricas', 'Calidad y métricas del software cuántico', ['Calidad', 'Métricas', 'Estándares'], { load: () => import('./module-08/calidad-metricas.js'), minutes: 35 }),
          L('problemas-abiertos-isq', 'Problemas abiertos en ingeniería de software cuántico', ['Problemas abiertos', 'Líneas de investigación'], { load: () => import('./module-08/problemas-abiertos-isq.js'), minutes: 30 }),
        ],
      },
    ],
  },
];

// ---------- Índices derivados ----------

export const lessons = [];
modules.forEach((mod) => {
  mod.units.forEach((unit, ui) => {
    unit.lessons.forEach((lesson) => {
      lesson.moduleId = mod.id;
      lesson.unitTitle = unit.title;
      lesson.unitIndex = ui;
      lesson.status = lesson.load ? 'disponible' : 'pendiente';
      lesson.order = lessons.length;
      lesson.number = `${Number(mod.number)}.${mod.units.slice(0, ui).reduce((n, u) => n + u.lessons.length, 0) + unit.lessons.indexOf(lesson) + 1}`;
      lessons.push(lesson);
    });
  });
});

// En la ruta guiada, si una lección no declara requisitos, depende de la anterior.
lessons.forEach((lesson, i) => {
  if (i > 0 && lesson.prerequisites.length === 0) lesson.prerequisites = [lessons[i - 1].id];
});

const byId = Object.fromEntries(lessons.map((l) => [l.id, l]));
const modById = Object.fromEntries(modules.map((m) => [m.id, m]));

export const lessonById = (id) => byId[id];
export const moduleById = (id) => modById[id];
export const lessonsOfModule = (id) => lessons.filter((l) => l.moduleId === id);
export const nextLesson = (id) => lessons[(byId[id]?.order ?? -2) + 1];
export const previousLesson = (id) => lessons[(byId[id]?.order ?? 0) - 1];
export const availableLessons = () => lessons.filter((l) => l.status === 'disponible');
