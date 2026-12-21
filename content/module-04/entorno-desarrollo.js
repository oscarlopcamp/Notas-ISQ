// Lección 4.1 — Entorno de desarrollo: Python, entornos virtuales, Qiskit y Jupyter
// Salida de código obtenida con CPython 3.14 (2026-12-20). Versiones de Qiskit
// comprobadas con pip ese mismo día: qiskit 2.6.3 y qiskit-aer 0.18.4.
// El código de las lecciones del Módulo 4 se ejecuta en el navegador en Python puro;
// el equivalente con Qiskit se muestra aparte y se comprobó con Qiskit 2.6.3.

export default {
  id: 'entorno-desarrollo',
  title: 'Entorno de desarrollo: Python, entornos virtuales, Qiskit y Jupyter',
  lede: 'Antes de escribir programas cuánticos hay que preparar el taller: una versión de Python, un entorno virtual aislado, Qiskit con versiones fijas y, si se quiere, cuadernos Jupyter. Esta lección lo deja listo y explica por qué cada pieza importa.',
  updated: '2026-12-20',
  essentials: [
    'Qiskit es una biblioteca de Python: se instala con pip, mejor dentro de un entorno virtual propio de cada proyecto.',
    'Qiskit cambia rápido entre versiones; fija las versiones en requirements.txt para que tu código siga funcionando y otros lo puedan reproducir.',
    'En este libro, el código se ejecuta en el navegador en Python puro; el equivalente con Qiskit se ejecuta en tu equipo.',
  ],

  context: {
    learn: 'Qué es Qiskit y de qué partes se compone, cómo crear un entorno virtual e instalar Qiskit con versiones fijas, para qué sirven Jupyter y requirements.txt, y cómo se organiza el código de este módulo.',
    why: 'Un programa cuántico es, ante todo, un programa de Python. Los problemas de un proyecto real suelen empezar en el entorno: versiones incompatibles, dependencias globales o resultados que no se pueden reproducir en otra máquina.',
    previous: 'En el [[>circuitos-cuanticos|Módulo 3]] leímos circuitos y vimos su equivalente en Qiskit (<code>qc.h(0)</code>, <code>qc.cx(0, 1)</code>). En [[>qpu-computacion-hibrida|la lección 2.5]], que un programa cuántico es sobre todo software clásico que envía circuitos a una QPU.',
    next: 'La lección 4.2 escribe el primer circuito con QuantumCircuit y lo ejecuta en un simulador.',
  },

  objectives: [
    'Crear un entorno virtual de Python e instalar Qiskit y Qiskit Aer con versiones fijas.',
    'Explicar qué aporta cada paquete: qiskit, qiskit-aer y qiskit-ibm-runtime.',
    'Usar requirements.txt para que un proyecto cuántico sea reproducible.',
  ],

  prerequisites: { lessons: ['sistemas-de-control'], knowledge: ['Python básico: variables, funciones, listas y diccionarios.', 'Usar una terminal.'] },

  introduction: [
    { type: 'p', text: '<b>Qiskit</b> es el kit de desarrollo de software cuántico de código abierto más usado. Es una biblioteca de Python: no hace falta un lenguaje nuevo, sino aprender una API [@qiskit-docs]. Se reparte en varios paquetes:' },
    { type: 'table', head: ['Paquete', 'Para qué sirve', 'Lecciones'], rows: [
      ['<code>qiskit</code>', 'Construir circuitos, simularlos exactamente con pocos qubits (Statevector), compararlos y compilarlos (transpile)', '4.2 a 4.7'],
      ['<code>qiskit-aer</code>', 'Simulador de alto rendimiento, con modelos de ruido', '4.5 y 4.8'],
      ['<code>qiskit-ibm-runtime</code>', 'Enviar trabajos a las QPU de IBM en la nube', '4.7'],
    ] },
  ],

  levels: {
    comprender: {
      intro: 'Las piezas del entorno, cómo instalarlas y cómo está organizado el código de este módulo.',
      sections: [
        {
          id: 'entorno-virtual',
          title: 'Un entorno virtual por proyecto',
          blocks: [
            { type: 'p', text: 'Un <b>[[entorno-virtual|entorno virtual]]</b> es una carpeta con su propio Python y sus propios paquetes. Lo que instalas dentro no afecta al resto del sistema ni a otros proyectos [@python-venv]. Para un ingeniero de software es lo mismo que <code>node_modules</code> en JavaScript o un entorno de Maven por proyecto en Java.' },
            { type: 'p', text: 'Con Qiskit es especialmente importante. La biblioteca evoluciona deprisa y cada versión mayor elimina funciones que antes estaban marcadas como obsoletas. Un tutorial escrito para Qiskit 0.x puede no funcionar en Qiskit 2.x. Por eso conviene <b>fijar las versiones</b>: instalar <code>qiskit==2.6.3</code> y no simplemente «la última» [@qiskit-install].' },
            { type: 'widget', id: 'env-setup', caption: 'Los comandos instalan las versiones con las que se comprobó este libro (diciembre de 2026). En Windows, el lanzador de Python se llama py. Si ya usas conda o uv, el procedimiento es equivalente.' },
          ],
        },
        {
          id: 'jupyter',
          title: 'Scripts y cuadernos Jupyter',
          blocks: [
            { type: 'p', text: 'Hay dos formas habituales de trabajar. Un <b>script</b> (<code>programa.py</code>) se ejecuta de principio a fin, se versiona fácilmente y es lo que acaba en producción. Un <b>cuaderno Jupyter</b> mezcla celdas de código, resultados y texto, y es cómodo para explorar: dibujar un circuito, cambiar un parámetro y volver a ejecutar solo esa celda.' },
            { type: 'callout', kind: 'note', title: 'Una recomendación práctica', text: 'Explora en un cuaderno y, cuando algo funcione, pásalo a funciones en un archivo .py con sus pruebas (Módulo 8). Los cuadernos guardan el estado entre celdas, y eso hace fácil obtener resultados que no se reproducen al ejecutarlos de nuevo de arriba abajo.' },
          ],
        },
        {
          id: 'como-funciona-este-modulo',
          title: 'Cómo está organizado el código de este módulo',
          blocks: [
            { type: 'p', text: 'Qiskit no se puede ejecutar dentro del navegador: parte de él está escrita en Rust y C++ y no existe una versión para Python en WebAssembly. Por eso, en cada lección de este módulo encontrarás dos cosas:' },
            { type: 'list', items: [
              '<b>Un programa en Python puro que se ejecuta aquí mismo.</b> Imita lo que hace Qiskit con las mismas ideas y, a menudo, los mismos nombres. Construirlo tú mismo es la mejor manera de entender qué hace la biblioteca por dentro.',
              '<b>El programa equivalente con Qiskit,</b> para copiarlo y ejecutarlo en tu equipo. Todos se comprobaron con Qiskit 2.6.3 y Qiskit Aer 0.18.4, y se muestra la salida obtenida.',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Una idea sencilla y muy útil: cómo se comparan versiones.',
      sections: [
        {
          id: 'versiones',
          title: 'Versionado semántico',
          key: 'Una versión tiene tres números: mayor, menor y parche. Se comparan de izquierda a derecha, como números, no como texto: 3.10 es mayor que 3.8.',
          blocks: [
            { type: 'p', text: 'Qiskit sigue el versionado semántico: <code>2.6.3</code> es la versión mayor 2, menor 6, parche 3. Un cambio de versión mayor (de 1.x a 2.x) puede romper código; uno menor añade funciones; un parche corrige errores [@qiskit-install].' },
            { type: 'p', text: 'Ejemplo de la trampa: como texto, «3.10» va antes que «3.8» porque el carácter 1 es menor que el 8. Como versión es al revés: la menor 10 es mayor que la 8. Por eso se comparan los números uno a uno, como listas.' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Comprobar un requirements.txt contra lo que hay instalado.',
      sections: [
        {
          id: 'python-requisitos',
          title: '¿Cumple mi entorno los requisitos?',
          blocks: [
            { type: 'code', lang: 'python', file: 'requisitos.py', code: `# requirements.txt fija las versiones con las que se probó un proyecto.
requisitos = """
qiskit==2.6.3
qiskit-aer==0.18.4
matplotlib>=3.8
"""
instaladas = {"qiskit": "2.2.3", "qiskit-aer": "0.18.4", "matplotlib": "3.10.0"}

def version(texto):
    return tuple(int(parte) for parte in texto.split("."))   # "3.10.0" → (3, 10, 0)

for linea in requisitos.split():
    if "==" in linea:
        nombre, pedida = linea.split("==")
        ok = instaladas[nombre] == pedida
        regla = f"exactamente {pedida}"
    else:
        nombre, minima = linea.split(">=")
        ok = version(instaladas[nombre]) >= version(minima)
        regla = f"al menos {minima}"
    print(f"{nombre:11} instalada {instaladas[nombre]:7} se pide {regla:18} {'✓' if ok else '✗ actualizar'}")`,
            output: `qiskit      instalada 2.2.3   se pide exactamente 2.6.3  ✗ actualizar
qiskit-aer  instalada 0.18.4  se pide exactamente 0.18.4 ✓
matplotlib  instalada 3.10.0  se pide al menos 3.8       ✓` },
            { type: 'list', items: [
              '<b><code>==</code></b> fija una versión exacta; <b><code>&gt;=</code></b>, una mínima. En proyectos que deben reproducirse se prefiere <code>==</code>.',
              '<b><code>version()</code></b> convierte el texto en una tupla de números, y Python compara tuplas elemento a elemento: <code>(3, 10, 0) &gt;= (3, 8)</code> es <code>True</code>.',
              '<b>En tu equipo</b>, <code>pip freeze &gt; requirements.txt</code> genera este archivo con lo que tienes instalado, y <code>pip install -r requirements.txt</code> lo reproduce en otra máquina.',
            ] },
            { type: 'callout', kind: 'note', title: 'Comprobar Qiskit en tu equipo', text: `Con el entorno activado, este programa muestra las versiones instaladas:<pre><code class="language-python">import sys

import qiskit
import qiskit_aer

print("Python", sys.version.split()[0])
print("Qiskit", qiskit.__version__)
print("Qiskit Aer", qiskit_aer.__version__)</code></pre>Con las versiones de este libro imprime <code>Python 3.14.0</code>, <code>Qiskit 2.6.3</code> y <code>Qiskit Aer 0.18.4</code>.` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Para programar computadoras cuánticas hay que aprender un lenguaje nuevo».', reality: 'Con Qiskit se programa en Python. Lo nuevo son los conceptos (Módulo 3) y la API de la biblioteca.' },
    { myth: '«Basta con instalar la última versión de Qiskit».', reality: 'Las versiones mayores eliminan funciones. Sin fijar versiones, un programa que hoy funciona puede fallar mañana en otra máquina.' },
    { myth: '«Para usar Qiskit hace falta una computadora cuántica».', reality: 'Qiskit incluye simuladores que funcionan en cualquier portátil con pocos qubits. El hardware real solo hace falta al final (lección 4.7).' },
  ],

  summary: [
    'Qiskit es una biblioteca de Python; qiskit-aer añade un simulador con ruido y qiskit-ibm-runtime, acceso a hardware real [@qiskit-docs].',
    'Cada proyecto, en su entorno virtual; las versiones, fijadas en requirements.txt [@python-venv; @qiskit-install].',
    'Los cuadernos Jupyter sirven para explorar; el código definitivo va en archivos .py con pruebas.',
    'En este módulo, el código se ejecuta en el navegador en Python puro, y su equivalente con Qiskit en tu equipo.',
  ],

  exercises: [
    { level: 'comprender', question: 'Un compañero te pasa un cuaderno con <code>from qiskit import execute</code> y no funciona en tu Qiskit 2.6. ¿Qué ha pasado y qué harías?', answer: 'Es código escrito para una versión antigua: <code>execute</code> se eliminó en Qiskit 1.0. Puedes crear un entorno con la versión antigua para ejecutarlo tal cual o, mejor, actualizar el código a la API actual (primitivas, lección 4.5). Por eso conviene que todo proyecto incluya su requirements.txt.' },
    { level: 'comprender', question: '¿Por qué no conviene instalar Qiskit en el Python del sistema?', answer: 'Porque todos tus proyectos compartirían la misma versión, y actualizarla para uno podría romper los demás. Además, en algunos sistemas el Python global lo usan herramientas del propio sistema operativo.' },
    { level: 'matematico', question: 'Ordena de menor a mayor estas versiones: 2.10.0, 2.9.1, 2.6.3, 10.0.0.', answer: '2.6.3 &lt; 2.9.1 &lt; 2.10.0 &lt; 10.0.0. Se comparan número a número: en la menor, 10 es mayor que 9.' },
    { level: 'implementar', question: 'Añade a <code>requisitos.py</code> la regla <code>&lt;</code> («menor que»), para poder escribir <code>numpy&lt;3</code>.', answer: '<pre><code class="language-python">elif "&lt;" in linea:\n    nombre, tope = linea.split("&lt;")\n    ok = version(instaladas[nombre]) &lt; version(tope)\n    regla = f"menor que {tope}"</code></pre>Hay que añadir también <code>numpy</code> al diccionario <code>instaladas</code>.' },
  ],

  references: [
    { key: 'qiskit-docs', use: 'Qué es Qiskit y de qué paquetes se compone.' },
    { key: 'qiskit-install', use: 'Instalación con pip y versiones.' },
    { key: 'python-venv', use: 'Entornos virtuales de Python.' },
  ],

  related: ['qpu-computacion-hibrida', 'circuitos-cuanticos', 'primer-circuito', 'reproducibilidad-devops'],
  next: 'primer-circuito',
};
