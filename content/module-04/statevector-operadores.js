// Lección 4.6 — Statevector y operadores
// Salida de código obtenida con CPython 3.14 (2026-12-20); el programa de Qiskit
// se ejecutó con Qiskit 2.6.3 (mismos resultados: H,Z,H idéntica a X; X,Z y Z,X
// equivalentes pero no idénticas).
// Sin temas adelantados: amplitudes (3.2–3.3), fase global (3.6), identidades de
// compuertas (3.11–3.12). Las matrices y los números complejos, en el Módulo 5.

export default {
  id: 'statevector-operadores',
  title: 'Statevector y operadores',
  lede: 'Un simulador puede hacer algo que ninguna QPU permite: enseñar el estado completo y la «tabla» exacta de lo que hace un circuito. Esta lección presenta Statevector y Operator, dos herramientas de Qiskit para depurar y para comprobar que dos circuitos hacen lo mismo.',
  updated: '2026-12-20',
  essentials: [
    'Statevector(qc) calcula las amplitudes exactas del estado final: la lista de la lección 3.2, sin sortear shots. Solo existe en simulación.',
    'Operator(qc) describe qué hace el circuito con cada estado de entrada; sirve para comparar circuitos.',
    'Dos circuitos pueden ser idénticos (==) o equivalentes salvo una fase global (.equiv()): para el usuario, lo segundo basta.',
  ],

  context: {
    learn: 'Qué es Statevector y cuándo se puede usar, qué es el operador de un circuito y cómo comparar dos circuitos, distinguiendo igualdad exacta y equivalencia salvo fase global.',
    why: 'Comprobar que dos circuitos hacen lo mismo es la base de las pruebas y de la optimización: ¿la versión optimizada sigue haciendo lo que la original? Con Operator se responde sin ejecutar nada en una QPU.',
    previous: 'En [[>notacion-dirac|la lección 3.2]] vimos que un estado es una lista de amplitudes; en [[>fase-relativa|la 3.6]], que la fase global no se observa; en [[>compuertas-x-h-z|la 3.11]], identidades como H Z H = X; y en [[>medicion-simulacion-qiskit|la 4.5]], que una ejecución normal solo da recuentos.',
    next: 'La lección 4.7 explica qué le pasa a un circuito antes de llegar al hardware: la transpilación.',
  },

  objectives: [
    'Obtener con Statevector las amplitudes y probabilidades exactas de un circuito.',
    'Explicar qué es el operador de un circuito y para qué sirve.',
    'Comparar circuitos con == y con .equiv(), y explicar la diferencia.',
  ],

  prerequisites: { lessons: ['medicion-simulacion-qiskit'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'En una QPU solo se ven recuentos (lección 3.14). Pero mientras se desarrolla, un simulador puede mostrar lo que hay «dentro»: el estado completo y la operación completa que realiza un circuito. Qiskit lo ofrece en el módulo <code>qiskit.quantum_info</code> [@qiskit-docs].' },
  ],

  levels: {
    comprender: {
      intro: 'El estado completo, el operador de un circuito y cómo comparar circuitos.',
      sections: [
        {
          id: 'statevector',
          title: 'Statevector: el estado completo',
          blocks: [
            { type: 'p', text: '<code>Statevector(qc)</code> simula un circuito sin mediciones y devuelve su <b>[[vector-de-estado|vector de estado]]</b>: la lista de amplitudes de la lección 3.2, en el orden de Qiskit (lección 3.9). <code>probabilities_dict()</code> da las probabilidades de cada cadena sin sortear shots, exactas.' },
            { type: 'callout', kind: 'warning', title: 'Solo en simulación, y solo con pocos qubits', text: 'Un Statevector guarda $2^n$ amplitudes: con 30 qubits ocupa unos 16 GiB (lección 3.19). Y en una QPU no existe: el estado no se puede leer sin medirlo. Úsalo para depurar circuitos pequeños y para escribir pruebas, nunca como resultado de un programa real.' },
            { type: 'callout', kind: 'note', title: 'El «+0.j» de las amplitudes', text: 'Si imprimes un Statevector verás amplitudes como <code>0.70710678+0.j</code>. Qiskit guarda cada amplitud como un número complejo, que se estudia en el Módulo 5; el <code>+0.j</code> indica que esa parte extra vale cero, así que la amplitud es simplemente 0,707.' },
          ],
        },
        {
          id: 'operator',
          title: 'Operator: lo que hace un circuito',
          blocks: [
            { type: 'p', text: 'Un circuito sin mediciones es una función que transforma estados. Para saber qué hace con cualquier estado basta con saber qué hace con los estados base: con $|0\\rangle$ y $|1\\rangle$ si es un qubit. Esa tabla es su <b>[[operador|operador]]</b>, y Qiskit la calcula con <code>Operator(qc)</code> [@qiskit-docs].' },
            { type: 'p', text: 'Comparar operadores responde a la pregunta «¿hacen lo mismo estos dos circuitos?». Hay dos respuestas posibles:' },
            { type: 'list', items: [
              '<b><code>Operator(a) == Operator(b)</code></b>: idénticos, número por número.',
              '<b><code>Operator(a).equiv(Operator(b))</code></b>: iguales salvo una fase global. Como la fase global no se puede observar (lección 3.6), dos circuitos equivalentes son intercambiables para cualquier usuario.',
            ] },
            { type: 'widget', id: 'operator-equivalence', caption: 'Simulación exacta. Prueba X, Z frente a Z, X: dan el mismo resultado salvo un signo global, y Qiskit las considera equivalentes pero no idénticas. Lo mismo pasa con Y frente a Z, X (lección 3.12).' },
          ],
        },
        {
          id: 'para-que',
          title: 'Para qué lo usa un ingeniero',
          blocks: [
            { type: 'list', items: [
              '<b>Probar refactorizaciones.</b> Si cambias un circuito para hacerlo más corto, <code>.equiv()</code> confirma que sigue haciendo lo mismo (Módulo 8).',
              '<b>Verificar al compilador.</b> El circuito transpilado (lección 4.7) debe ser equivalente al original; con pocos qubits se puede comprobar así.',
              '<b>Depurar.</b> Comparar el Statevector esperado con el obtenido localiza en qué compuerta se estropea un circuito, columna a columna, como en el editor de la lección 3.10.',
            ] },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Igualdad y equivalencia, con un ejemplo.',
      sections: [
        {
          id: 'igual-equivalente',
          title: 'Iguales frente a equivalentes',
          key: 'Dos circuitos son equivalentes si dan los mismos estados salvo un mismo factor global para todos. Con amplitudes reales, ese factor es +1 (idénticos) o −1.',
          blocks: [
            { type: 'p', text: 'Ejemplo: X y después Z lleva $|0\\rangle$ a $-|1\\rangle$ y $|1\\rangle$ a $|0\\rangle$. Z y después X lleva $|0\\rangle$ a $|1\\rangle$ y $|1\\rangle$ a $-|0\\rangle$. Cada resultado es el del otro multiplicado por $-1$: el mismo factor en los dos casos. No son idénticos, pero sí equivalentes.' },
            { deep: true, type: 'p', text: 'El operador es una matriz $U$ cuyas columnas son las imágenes de los estados base. Dos operadores son equivalentes si $U = e^{i\\gamma} V$ para algún ángulo $\\gamma$; con amplitudes reales, $e^{i\\gamma} = \\pm 1$. Por ejemplo, $XZ = -ZX$. Las matrices se estudian en el Módulo 5 [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'El «operador» de una secuencia, en Python puro, y la misma comparación con Qiskit.',
      sections: [
        {
          id: 'python-operador',
          title: 'Comparar secuencias de compuertas',
          blocks: [
            { type: 'code', lang: 'python', file: 'operadores.py', code: `import math

r = 1 / math.sqrt(2)
X = lambda a, b: (b, a)
Z = lambda a, b: (a, -b)
H = lambda a, b: (r * (a + b), r * (a - b))

def tabla(*compuertas):
    """Lo que hace la secuencia con |0⟩ y con |1⟩: su «operador»."""
    columnas = []
    for estado in [(1, 0), (0, 1)]:
        for g in compuertas:
            estado = g(*estado)
        columnas.append(tuple(round(v, 9) for v in estado))
    return columnas

def iguales(t1, t2):
    return t1 == t2

def equivalentes(t1, t2):        # iguales salvo un signo global
    menos = [tuple(-v for v in col) for col in t2]
    return t1 == t2 or t1 == menos

for nombre, a, b in [("H,Z,H frente a X", tabla(H, Z, H), tabla(X)),
                     ("X,Z frente a Z,X", tabla(X, Z), tabla(Z, X))]:
    print(f"{nombre}  iguales: {iguales(a, b)}  equivalentes: {equivalentes(a, b)}")
print("tabla de X,Z:", tabla(X, Z))
print("tabla de Z,X:", tabla(Z, X))`,
            output: `H,Z,H frente a X  iguales: True  equivalentes: True
X,Z frente a Z,X  iguales: False  equivalentes: True
tabla de X,Z: [(0, -1), (1, 0)]
tabla de Z,X: [(0, 1), (-1, 0)]` },
            { type: 'list', items: [
              '<b>Cada columna de la tabla</b> es lo que hace la secuencia con un estado base: la primera, con $|0\\rangle$; la segunda, con $|1\\rangle$.',
              '<b><code>round(v, 9)</code></b> evita que los errores de redondeo de $1/\\sqrt2$ (lección 1.2) hagan distintos dos números iguales.',
              '<b>Las tablas de X,Z y Z,X</b> son la una la otra con el signo cambiado: equivalentes, no idénticas.',
            ] },
            { type: 'callout', kind: 'note', title: 'Lo mismo con Qiskit (en tu equipo)', text: `<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.quantum_info import Operator, Statevector

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
for cadena, p in Statevector(bell).probabilities_dict().items():
    print(f"P({cadena}) = {p:.2f}")

def secuencia(*compuertas):
    qc = QuantumCircuit(1)
    for nombre in compuertas:
        getattr(qc, nombre)(0)       # qc.h(0), qc.z(0)…
    return qc

hzh, x = Operator(secuencia("h", "z", "h")), Operator(secuencia("x"))
print("H,Z,H frente a X  iguales:", hzh == x, " equivalentes:", hzh.equiv(x))
xz, zx = Operator(secuencia("x", "z")), Operator(secuencia("z", "x"))
print("X,Z frente a Z,X  iguales:", xz == zx, " equivalentes:", xz.equiv(zx))</code></pre>Salida con Qiskit 2.6.3:<pre><samp>P(00) = 0.50
P(11) = 0.50
H,Z,H frente a X  iguales: True  equivalentes: True
X,Z frente a Z,X  iguales: False  equivalentes: True</samp></pre><code>getattr(qc, nombre)</code> obtiene el método por su nombre, para construir el circuito a partir de una lista de textos.` },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«Puedo usar Statevector para leer el resultado de una QPU».', reality: 'Solo existe en simulación. En hardware real, el único resultado son los recuentos de las mediciones.' },
    { myth: '«Si Operator(a) == Operator(b) es False, los circuitos hacen cosas distintas».', reality: 'Pueden diferir solo en una fase global, que no se observa. Para saber si son intercambiables hay que usar .equiv().' },
    { myth: '«Statevector sirve para cualquier tamaño de circuito».', reality: 'Guarda 2ⁿ amplitudes: con unas decenas de qubits ya no cabe en la memoria de ninguna computadora.' },
  ],

  summary: [
    'Statevector(qc) da las amplitudes exactas y probabilities_dict(), las probabilidades sin shots; solo en simulación y con pocos qubits [@qiskit-docs].',
    'Operator(qc) describe qué hace un circuito con cada estado de entrada.',
    '== compara número por número; .equiv() compara salvo fase global, que es lo que importa para el usuario [@nielsen2010].',
  ],

  exercises: [
    { level: 'comprender', question: '¿Por qué no se puede usar Statevector para conocer el estado de los qubits de una QPU real?', answer: 'Porque leer el estado exigiría medirlo, y medir da un solo resultado y destruye la superposición (lección 3.14). Statevector solo existe dentro de un simulador, que calcula las amplitudes en lugar de medirlas.' },
    { level: 'comprender', question: 'Un optimizador sustituye H, Z, H por X en tu circuito. ¿Cómo comprobarías que no ha cambiado el comportamiento?', answer: 'Comparando los operadores del circuito original y del optimizado con <code>.equiv()</code>. En este caso incluso son idénticos (==).' },
    { level: 'matematico', question: '¿Son equivalentes H y después X frente a Z y después H? ¿Son idénticos?', answer: 'Sí, son idénticos: H X = Z H, porque H X H = Z (lección 3.11). Puedes comprobarlo en el simulador poniendo H, X en A y Z, H en B.' },
    { level: 'implementar', question: 'Usa <code>tabla</code> para comprobar que H y después X da lo mismo que Z y después H.', answer: '<pre><code class="language-python">print(iguales(tabla(H, X), tabla(Z, H)))</code></pre>Imprime <code>True</code>.' },
  ],

  references: [
    { key: 'qiskit-docs', use: 'Statevector, Operator y el módulo quantum_info.' },
    { key: 'nielsen2010', use: 'Operadores y equivalencia salvo fase global.' },
  ],

  related: ['notacion-dirac', 'fase-relativa', 'compuertas-x-h-z', 'medicion-simulacion-qiskit', 'transpilacion-hardware'],
  next: 'transpilacion-hardware',
};
