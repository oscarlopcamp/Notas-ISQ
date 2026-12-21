// Lección 3.13 — CNOT, CZ, SWAP y Toffoli
// Salida de código obtenida con CPython 3.14 (2026-12-20). Las compuertas de varios
// qubits se simulan en src/utils/circuit.js y se prueban en tests/module3.test.js.
// Sin temas adelantados: CNOT y Toffoli vienen de la lección 1.6, el semisumador de
// la 1.7, el entrelazamiento de la 3.7 y H Z H = X de la 3.11. Las matrices de 4 × 4
// y el producto tensorial quedan para «Para profundizar» (Módulo 5).

export default {
  id: 'compuertas-multiqubit',
  title: 'CNOT, CZ, SWAP y Toffoli',
  lede: 'Las compuertas de un qubit no bastan: para que los qubits se influyan entre sí, y para crear entrelazamiento, hacen falta compuertas de varios qubits. Esta lección presenta las cuatro más usadas y te deja combinarlas en el editor de circuitos.',
  updated: '2026-12-20',
  essentials: [
    'CNOT, CZ, SWAP y Toffoli actúan sobre varios qubits a la vez; son las únicas que pueden crear entrelazamiento.',
    'Se construyen unas con otras: una CZ con H antes y después del objetivo es una CNOT, y un SWAP son tres CNOT.',
    'En el hardware son las operaciones más lentas y que más fallan, así que conviene contar cuántas usa un circuito.',
  ],

  context: {
    learn: 'Qué hacen CNOT, CZ, SWAP y Toffoli, cómo se dibujan, cómo se construyen unas a partir de otras y por qué las compuertas de varios qubits son las únicas que crean entrelazamiento.',
    why: 'Toda la potencia de un circuito pasa por sus compuertas de varios qubits, y también la mayor parte de sus errores: en el hardware actual son las más lentas y las que más fallan (lección 2.6). Saber cuántas usa un circuito, y cómo sustituir unas por otras, es trabajo diario de un ingeniero cuántico.',
    previous: 'En [[>compuertas-logicas|la lección 1.6]] vimos las compuertas reversibles CNOT y Toffoli; en [[>circuitos-logicos|la 1.7]], el semisumador; en [[>entrelazamiento|la 3.7]], el entrelazamiento; y en [[>compuertas-x-h-z|la 3.11]], que H Z H = X.',
    next: 'Las lecciones siguientes estudian la medición con detalle: qué significa medir (lección 3.14) y cómo se leen los resultados de muchas repeticiones (3.15).',
  },

  objectives: [
    'Describir qué hacen CNOT, CZ, SWAP y Toffoli sobre los estados base y reconocer sus símbolos.',
    'Construir una CNOT con H y CZ, y explicar por qué un SWAP equivale a tres CNOT.',
    'Usar Toffoli y CNOT para calcular funciones lógicas de forma reversible.',
    'Explicar por qué solo las compuertas de varios qubits pueden crear entrelazamiento.',
  ],

  prerequisites: { lessons: ['compuertas-y-s-t', 'entrelazamiento'], knowledge: ['Compuertas CNOT y Toffoli clásicas (lección 1.6).'] },

  introduction: [
    { type: 'p', text: 'Si aplicas compuertas de un qubit a dos qubits independientes, siguen siendo independientes: cada uno gira en su propia esfera. Para que uno influya en el otro hace falta una compuerta que actúe sobre los dos a la vez. Las cuatro más usadas son:' },
    { type: 'table', head: ['Compuerta', 'Símbolo', 'Qué hace', 'En Qiskit'], rows: [
      ['[[cnot|CNOT]]', '● unido a ⊕', 'Si el control vale 1, aplica X al objetivo', '<code>qc.cx(0, 1)</code>'],
      ['[[cz|CZ]]', '● unido a ●', 'Si los dos valen 1, cambia el signo', '<code>qc.cz(0, 1)</code>'],
      ['[[swap|SWAP]]', '× unido a ×', 'Intercambia los estados de los dos qubits', '<code>qc.swap(0, 1)</code>'],
      ['[[toffoli|Toffoli]]', '● ● unidos a ⊕', 'Si los dos controles valen 1, aplica X al objetivo', '<code>qc.ccx(0, 1, 2)</code>'],
    ], caption: 'Nombres de las compuertas según la biblioteca de circuitos de Qiskit [@qiskit-circuit-library].' },
  ],

  levels: {
    comprender: {
      intro: 'Cada compuerta, cómo se relacionan y un editor con retos para construirlas.',
      sections: [
        {
          id: 'cnot',
          title: 'CNOT: el NOT controlado',
          blocks: [
            { type: 'p', text: 'La conoces desde la lección 1.6: sobre bits calcula $(a, b) \\to (a, a \\oplus b)$, y en la 3.10 la usamos para preparar el par de Bell. Lo nuevo es lo que ocurre cuando el control está en superposición: la CNOT no «elige» una rama, sino que actúa en cada una. En $|+\\rangle|0\\rangle$, la rama con control 0 deja el objetivo en 0 y la rama con control 1 lo pone en 1. El resultado, $\\tfrac{1}{\\sqrt2}(|00\\rangle + |11\\rangle)$, está entrelazado [@nielsen2010].' },
          ],
        },
        {
          id: 'cz',
          title: 'CZ: un signo compartido',
          blocks: [
            { type: 'p', text: 'La CZ cambia el signo de la amplitud de $|11\\rangle$ y deja las demás igual. No cambia ningún bit, así que en una tabla de verdad parece no hacer nada, igual que Z sobre un solo qubit. Su efecto aparece cuando los qubits están en superposición y después se mezclan.' },
            { type: 'list', items: [
              '<b>Es simétrica.</b> Solo importa si los dos valen 1, así que da igual cuál se llame control. Por eso se dibuja con dos puntos.',
              '<b>CZ y CNOT son la misma idea.</b> Como H Z H = X (lección 3.11), poner una H antes y otra después del objetivo convierte una CZ en una CNOT.',
              '<b>Muchos equipos la hacen de forma nativa.</b> En varios procesadores superconductores, la compuerta de dos qubits que ofrece el hardware es una CZ, y las CNOT de tu programa se traducen a CZ con H [@krantz2019].',
            ] },
          ],
        },
        {
          id: 'swap',
          title: 'SWAP: intercambiar qubits',
          blocks: [
            { type: 'p', text: 'SWAP intercambia el estado completo de dos qubits, no solo sus valores 0 o 1: si q0 estaba en $0{,}6|0\\rangle + 0{,}8|1\\rangle$ y q1 en $|0\\rangle$, después es al revés. Se construye con tres CNOT alternando el sentido: de q0 a q1, de q1 a q0 y de nuevo de q0 a q1 [@nielsen2010].' },
            { type: 'callout', kind: 'preview', title: 'Para qué sirve', text: 'En muchos chips, cada qubit solo puede hacer CNOT con sus vecinos. Si dos qubits alejados tienen que interactuar, el compilador los acerca con SWAP, y cada SWAP añade tres CNOT con sus errores. Lo verás con un simulador en la lección 3.19.' },
          ],
        },
        {
          id: 'toffoli',
          title: 'Toffoli: AND sin perder información',
          blocks: [
            { type: 'p', text: 'La Toffoli de la lección 1.6 tiene dos controles: aplica X al objetivo solo si los dos valen 1. Con el objetivo en 0, calcula el AND de los controles sin borrar las entradas [@toffoli1980]. Combinada con una CNOT, forma un semisumador reversible como el de la lección 1.7: la Toffoli calcula el acarreo y la CNOT, la suma.' },
            { type: 'p', text: 'En el hardware no existe como operación única: se descompone en seis CNOT y varias compuertas de un qubit, entre ellas T y T† [@nielsen2010]. Por eso un circuito con muchas Toffoli es mucho más largo, y más propenso a errores, de lo que parece en el diagrama.' },
          ],
        },
        {
          id: 'editor',
          title: 'Constrúyelas tú',
          blocks: [
            { type: 'widget', id: 'circuit-builder', options: { tools: 'multi', challenges: 'multi', preset: 'CZ entre dos |+⟩' }, caption: 'Editor con SWAP (× ×), CZ (● ● sin ⊕) y Toffoli (● ● ⊕). Carga los ejemplos y mira la tabla: en «CZ entre dos |+⟩» la única amplitud negativa es la de |11⟩. Simulación exacta del vector de estado.' },
            { type: 'callout', kind: 'note', title: 'Una compuerta por columna', text: 'En este editor, una compuerta de varios qubits ocupa toda su columna. En los circuitos reales, compuertas sobre qubits distintos pueden ir en la misma columna si el hardware puede ejecutarlas a la vez.' },
          ],
        },
        {
          id: 'entrelazar',
          title: 'Solo ellas entrelazan',
          blocks: [
            { type: 'p', text: 'Un estado producto (lección 3.9) sigue siendo producto tras cualquier compuerta de un qubit, porque cada qubit cambia por separado. Para entrelazar hace falta una compuerta de varios qubits, como CNOT o CZ. Por eso un conjunto universal (lección 3.12) incluye al menos una: con compuertas de un qubit y CNOT se puede construir cualquier operación [@barenco1995].' },
            { type: 'callout', kind: 'warning', title: 'No todas entrelazan siempre', text: 'Una CNOT con el control en $|0\\rangle$ o en $|1\\rangle$ no entrelaza: solo hace nada o aplica X. Y un SWAP nunca crea entrelazamiento, porque solo cambia los qubits de sitio. Que una compuerta pueda entrelazar no significa que lo haga en cada caso.' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'Cada compuerta es una regla sobre la lista de cuatro amplitudes.',
      sections: [
        {
          id: 'reglas-4',
          title: 'Reglas sobre cuatro amplitudes',
          key: 'Con dos qubits hay cuatro amplitudes, en el orden |00⟩, |01⟩, |10⟩, |11⟩. CNOT intercambia dos de ellas, SWAP intercambia otras dos y CZ cambia el signo de la última.',
          blocks: [
            { type: 'table', head: ['Compuerta', 'Qué hace con las amplitudes (orden de Qiskit)'], rows: [
              ['CNOT, control q0 y objetivo q1', 'Intercambia las de $|01\\rangle$ y $|11\\rangle$ (las cadenas con q0 = 1)'],
              ['CZ', 'Cambia el signo de la de $|11\\rangle$'],
              ['SWAP', 'Intercambia las de $|01\\rangle$ y $|10\\rangle$'],
            ] },
            { type: 'p', text: 'Ejemplo: CZ sobre dos qubits en $|+\\rangle$. Las cuatro amplitudes valen $\\tfrac12$; tras la CZ son $\\left(\\tfrac12, \\tfrac12, \\tfrac12, -\\tfrac12\\right)$. Las probabilidades no cambian (25 % cada una), pero el estado ya está entrelazado: no se puede escribir como un qubit por un lado y otro por otro (lección 3.7).' },
            { deep: true, type: 'p', text: 'Cada compuerta de dos qubits es una matriz de $4 \\times 4$; la de una compuerta de un qubit sobre uno de los dos se obtiene con el producto tensorial (Módulo 5). La identidad $\\mathrm{CNOT} = (I \\otimes H)\\,\\mathrm{CZ}\\,(I \\otimes H)$ es la versión matricial de «H antes y después del objetivo». Y $\\mathrm{SWAP} = \\mathrm{CNOT}_{01}\\,\\mathrm{CNOT}_{10}\\,\\mathrm{CNOT}_{01}$ [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Tablas de verdad de las cuatro compuertas, con el orden de Qiskit.',
      sections: [
        {
          id: 'python-multi',
          title: 'Cuatro compuertas sobre cadenas de bits',
          blocks: [
            { type: 'code', lang: 'python', file: 'compuertas2.py', code: `def bit(cadena, q):
    return cadena[len(cadena) - 1 - q]   # como en Qiskit: q0 es el último carácter

def cambiar(cadena, q):
    i = len(cadena) - 1 - q
    return cadena[:i] + ("1" if cadena[i] == "0" else "0") + cadena[i + 1:]

def cnot(cadena, control, objetivo):
    return cambiar(cadena, objetivo) if bit(cadena, control) == "1" else cadena

def swap(cadena, a, b):
    if bit(cadena, a) != bit(cadena, b):
        cadena = cambiar(cambiar(cadena, a), b)
    return cadena

def toffoli(cadena, c1, c2, objetivo):
    if bit(cadena, c1) == "1" and bit(cadena, c2) == "1":
        return cambiar(cadena, objetivo)
    return cadena

def signo_cz(cadena, a, b):
    return -1 if bit(cadena, a) == "1" and bit(cadena, b) == "1" else 1

print("entrada   CNOT 0→1   SWAP 0,1   signo de CZ")
for e in ["00", "01", "10", "11"]:
    print(f"  {e}         {cnot(e, 0, 1)}         {swap(e, 0, 1)}          {signo_cz(e, 0, 1):+d}")

print("Toffoli (controles q0 y q1, objetivo q2):")
for e in ["000", "001", "010", "011"]:
    print(f"  {e} → {toffoli(e, 0, 1, 2)}")`,
            output: `entrada   CNOT 0→1   SWAP 0,1   signo de CZ
  00         00         00          +1
  01         11         10          +1
  10         10         01          +1
  11         01         11          -1
Toffoli (controles q0 y q1, objetivo q2):
  000 → 000
  001 → 001
  010 → 010
  011 → 111` },
            { type: 'list', items: [
              '<b>Estas funciones trabajan con cadenas de bits</b>, es decir, con estados base. Como las compuertas actúan igual en cada rama, basta con saber qué hacen con cada cadena para saber qué hacen con cualquier superposición.',
              '<b><code>signo_cz</code></b> devuelve el signo por el que se multiplica la amplitud: la CZ nunca cambia la cadena.',
              '<b>En la Toffoli</b>, la última fila es la única que cambia: 011 (q0 = 1 y q1 = 1) pasa a 111. Es el AND de los controles, guardado en q2.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«En una CNOT, el control nunca cambia».', reality: 'Sus valores 0 y 1 no cambian, pero el estado conjunto sí: si el control estaba en superposición, queda entrelazado con el objetivo.' },
    { myth: '«La CZ no hace nada porque no cambia ningún bit».', reality: 'Cambia un signo, que decide los resultados en cuanto los qubits se mezclan. Con H antes y después del objetivo, es una CNOT.' },
    { myth: '«Una Toffoli cuesta lo mismo que una CNOT».', reality: 'En el hardware se descompone en seis CNOT y varias compuertas de un qubit [@nielsen2010].' },
  ],

  summary: [
    'CNOT aplica X al objetivo si el control vale 1; CZ cambia el signo si los dos valen 1; SWAP intercambia dos qubits; Toffoli aplica X si dos controles valen 1 [@qiskit-circuit-library].',
    'CZ con H antes y después del objetivo es una CNOT; un SWAP son tres CNOT; una Toffoli, seis CNOT y varias compuertas de un qubit [@nielsen2010].',
    'Solo las compuertas de varios qubits pueden crear entrelazamiento; con compuertas de un qubit y CNOT se construye cualquier operación [@barenco1995].',
  ],

  exercises: [
    { level: 'comprender', question: '¿Qué hace una CZ sobre $|10\\rangle$? ¿Y sobre $|11\\rangle$? ¿Se nota la diferencia al medir?', answer: 'Sobre $|10\\rangle$, nada. Sobre $|11\\rangle$ da $-|11\\rangle$, que es el mismo estado salvo una fase global. Sobre estados base, la CZ no se nota nunca; solo importa cuando hay superposición.' },
    { level: 'comprender', question: 'Tu hardware solo ofrece CZ, y tu programa necesita una CNOT con control q1 y objetivo q0. ¿Cómo la construyes?', answer: 'H en q0 (el objetivo), CZ entre q0 y q1, y otra H en q0. Funciona porque H Z H = X.' },
    { level: 'matematico', question: 'Aplica un SWAP al estado $0{,}6|00\\rangle + 0{,}8|01\\rangle$.', answer: 'SWAP lleva $|01\\rangle$ a $|10\\rangle$ y deja $|00\\rangle$ igual: $0{,}6|00\\rangle + 0{,}8|10\\rangle$. El qubit que estaba en $0{,}6|0\\rangle + 0{,}8|1\\rangle$ era q0 y ahora es q1.' },
    { level: 'implementar', question: 'Con las funciones de <code>compuertas2.py</code>, construye un semisumador reversible: q0 y q1 son los sumandos, la suma debe quedar en q1 y el acarreo en q2.', answer: '<pre><code class="language-python">for e in ["000", "001", "010", "011"]:\n    s = toffoli(e, 0, 1, 2)   # q2 = acarreo: q0 AND q1\n    s = cnot(s, 0, 1)         # q1 = suma: q0 XOR q1\n    print(e, "→", s, " suma =", bit(s, 1), " acarreo =", bit(s, 2))</code></pre>Da suma 0, 1, 1, 0 y acarreo 0, 0, 0, 1. El orden importa: si la CNOT fuera primero, la Toffoli vería q1 ya cambiado.' },
  ],

  references: [
    { key: 'nielsen2010', use: 'CNOT, CZ, SWAP y Toffoli; descomposiciones; entrelazamiento con CNOT.' },
    { key: 'barenco1995', use: 'Las compuertas de un qubit y la CNOT son universales.' },
    { key: 'toffoli1980', use: 'La compuerta de Toffoli calcula funciones lógicas de forma reversible.' },
    { key: 'krantz2019', use: 'CZ como compuerta nativa de dos qubits en procesadores superconductores.' },
    { key: 'qiskit-circuit-library', use: 'Nombres de las compuertas en Qiskit (cx, cz, swap, ccx).' },
  ],

  related: ['compuertas-logicas', 'circuitos-logicos', 'entrelazamiento', 'compuertas-x-h-z', 'circuitos-cuanticos', 'sistemas-de-control'],
  next: 'medicion-cuantica',
};
