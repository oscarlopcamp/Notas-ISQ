// Lección 3.12 — Compuertas Y, S y T
// Salida de código obtenida con CPython 3.14 (2026-12-20). Simulación exacta con
// amplitudes complejas en src/utils/gates.js (tests/module3.test.js).
// Sin temas adelantados: S y T se presentan como giros de la fase relativa en
// grados (lección 3.6) y Y como «Z y después X, salvo fase global». Los números
// complejos que necesitan sus amplitudes solo aparecen en «Para profundizar».

export default {
  id: 'compuertas-y-s-t',
  title: 'Compuertas Y, S y T',
  lede: 'Z gira la fase media vuelta. S y T la giran un cuarto y un octavo de vuelta, y Y combina X y Z. Con ellas, la fase deja de ser «más o menos» y pasa a ser cualquier ángulo. Esta lección las presenta como giros, sin necesidad de números complejos.',
  updated: '2026-12-20',
  essentials: [
    'S y T giran la fase un cuarto y un octavo de vuelta; Z es media vuelta.',
    'S y T no se deshacen solas: hacen falta sus inversas, S† y T†.',
    'Con H, T y CNOT se puede aproximar cualquier programa cuántico, igual que con NAND cualquier circuito clásico.',
  ],

  context: {
    learn: 'Qué hacen las compuertas S, T y Y, cómo se relacionan entre sí y con Z, cómo se deshacen (S† y T†) y por qué H, T y CNOT bastan para construir cualquier programa cuántico.',
    why: 'S y T son las compuertas de fase más usadas: aparecen en los algoritmos que manipulan fases (Módulo 7) y en las listas de compuertas que acepta el hardware. Y completa el trío de Pauli que se usa para describir errores (lección 3.16).',
    previous: 'En [[>fase-relativa|la lección 3.6]] vimos que la fase relativa puede ser cualquier ángulo y que, tras mezclar, la probabilidad de 0 baja del 100 % al 0 % a medida que la fase pasa de 0° a 180°. En [[>compuertas-x-h-z|la 3.11]], que Z es media vuelta alrededor del eje vertical.',
    next: 'La lección 3.13 presenta las compuertas de varios qubits: CNOT, CZ, SWAP y Toffoli.',
  },

  objectives: [
    'Explicar S y T como giros de la fase relativa de 90° y 45°, y relacionarlas con Z.',
    'Deshacer S y T con S† y T†.',
    'Describir Y como media vuelta de la esfera de Bloch y como «Z y después X», salvo fase global.',
    'Explicar qué significa que H, T y CNOT formen un conjunto universal.',
  ],

  prerequisites: { lessons: ['compuertas-x-h-z', 'fase-relativa'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Z gira la esfera de Bloch media vuelta alrededor del eje vertical: suma 180° a la fase relativa. Nada impide girar menos. Las dos compuertas de fase más usadas suman 90° (<b>S</b>) y 45° (<b>T</b>). Las tres son <b>[[compuerta-de-fase|compuertas de fase]]</b>: cambian la fase sin tocar la altura, así que no cambian las probabilidades al medir directamente.' },
  ],

  levels: {
    comprender: {
      intro: 'S y T como giros de fase, cómo se deshacen, la compuerta Y y por qué con unas pocas compuertas basta.',
      sections: [
        {
          id: 'fase-en-pasos',
          title: 'S y T: la fase en pasos',
          blocks: [
            { type: 'table', head: ['Compuerta', 'Giro de la fase', 'Equivale a', 'En Qiskit'], rows: [
              ['Z', '180° (media vuelta)', 'S S, o T T T T', '<code>qc.z(0)</code>'],
              ['S', '90° (un cuarto de vuelta)', 'T T', '<code>qc.s(0)</code>'],
              ['T', '45° (un octavo de vuelta)', '—', '<code>qc.t(0)</code>'],
            ] },
            { type: 'p', text: 'Como Z, S y T no cambian $|0\\rangle$ ni $|1\\rangle$ (los polos no se mueven al girar alrededor del eje vertical). Su efecto aparece en los estados del ecuador: S lleva $|+\\rangle$ a un estado con fase 90°, y dos S lo llevan a $|-\\rangle$.' },
            { type: 'p', text: 'Pruébalo en la esfera. Empieza en $|+\\rangle$, aplica S o T y observa que la altura, y con ella las probabilidades, no cambia:' },
            { type: 'widget', id: 'gate-sphere', options: { gates: ['X', 'Y', 'Z', 'H', 'S', 'T', 'Sdg', 'Tdg'], challenges: 'yst', start: '|+⟩' }, caption: 'S y T giran el punto alrededor del eje vertical; S† y T†, en sentido contrario. Cuando la fase no es 0° ni 180°, el simulador muestra la altura y la fase en lugar de las amplitudes, que serían números complejos (Módulo 5).' },
            { type: 'p', text: 'Para que la fase se note hay que mezclar antes de medir. Tras una H, la probabilidad de 0 baja a medida que crece la fase (lección 3.6): 100 % con fase 0°, 85 % con 45° (una T), 50 % con 90° (una S) y 0 % con 180° (una Z).' },
          ],
        },
        {
          id: 'deshacer',
          title: 'Deshacer S y T',
          blocks: [
            { type: 'p', text: 'X, H y Z se deshacen a sí mismas: dos medias vueltas son una vuelta completa. S y T no: dos S dan Z, no «nada». Para deshacerlas hace falta girar en sentido contrario. Esas compuertas se escriben <b>S†</b> y <b>T†</b> («S daga» y «T daga»; en Qiskit, <code>qc.sdg(0)</code> y <code>qc.tdg(0)</code>) y restan 90° y 45° [@qiskit-circuit-library].' },
            { type: 'callout', kind: 'note', status: 'establecido', title: 'Toda compuerta se puede deshacer', text: 'Igual que las compuertas reversibles de la lección 1.6, toda compuerta cuántica tiene una inversa que la deshace. Es lo que la distingue de la medición, que no se puede deshacer [@nielsen2010].' },
          ],
        },
        {
          id: 'y',
          title: 'La compuerta Y',
          blocks: [
            { type: 'p', text: '<b>Y</b> es la tercera compuerta de Pauli. En la esfera es media vuelta alrededor del eje que queda «de frente»: el que pasa por los puntos del ecuador con fase 90° y 270°. Como X, intercambia los polos; como Z, lleva $|+\\rangle$ a $|-\\rangle$.' },
            { type: 'p', text: 'De hecho, Y hace lo mismo que aplicar Z y después X, salvo una fase global. Esa fase global no se puede escribir con un simple signo: necesita números complejos, y por eso Y aparece aquí y no en la lección anterior. Para lo que se puede medir, Y equivale a «Z y después X» [@nielsen2010].' },
            { type: 'callout', kind: 'preview', title: 'Errores X, Y y Z', text: 'En la lección 3.16 veremos que el ruido se describe con estas tres compuertas: un error X invierte el bit, un error Z invierte la fase y un error Y hace las dos cosas a la vez.' },
          ],
        },
        {
          id: 'universal',
          title: 'Un conjunto universal',
          blocks: [
            { type: 'p', text: 'En la lección 1.6 vimos que con NAND basta para construir cualquier circuito lógico. En computación cuántica hay un resultado parecido: con H, T y CNOT se puede aproximar cualquier operación sobre cualquier número de qubits, con la precisión que se quiera [@barenco1995; @nielsen2010]. Por eso se dice que forman un <b>[[conjunto-universal-cuantico|conjunto universal]]</b>.' },
            { type: 'p', text: 'La palabra importante es «aproximar». Las operaciones cuánticas son giros con cualquier ángulo, infinitas, y con un conjunto finito de compuertas solo se pueden aproximar. Pero la aproximación mejora rápido al usar más compuertas, y en la práctica basta.' },
            { type: 'callout', kind: 'preview', status: 'establecido', title: 'La T es la compuerta cara', text: 'En las computadoras con corrección de errores (lección 3.17), H, S y CNOT son relativamente baratas, pero cada T exige un procedimiento especial y costoso. Por eso el número de compuertas T es una medida habitual del coste de un algoritmo [@fowler2012].' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'S y T suman ángulos a la fase; la curva de la lección 3.6 da el resultado tras mezclar.',
      sections: [
        {
          id: 'sumar-fases',
          title: 'Sumar ángulos',
          key: 'Cada compuerta de fase suma su ángulo a la fase relativa: Z 180°, S 90°, T 45°; S† y T† restan. Tras mezclar, P(0) = cos²(fase/2).',
          blocks: [
            { type: 'p', text: 'Ejemplo: $|+\\rangle$ (fase 0°), T, S y T†. La fase queda en $0° + 45° + 90° - 45° = 90°$. Tras una H:' },
            { type: 'math', tex: 'P(0) = \\cos^2\\!\\left(\\tfrac{90°}{2}\\right) = \\cos^2(45°) = 0{,}5' },
            { deep: true, type: 'math', tex: 'S = \\begin{pmatrix} 1 & 0 \\\\ 0 & i \\end{pmatrix}, \\quad T = \\begin{pmatrix} 1 & 0 \\\\ 0 & e^{i\\pi/4} \\end{pmatrix}, \\quad Y = \\begin{pmatrix} 0 & -i \\\\ i & 0 \\end{pmatrix} = i\\,XZ' },
            { deep: true, type: 'p', text: 'S multiplica la amplitud del 1 por $i = e^{i\\pi/2}$, que es un giro de 90° en el plano complejo, y T por $e^{i\\pi/4}$, un giro de 45°. $T^2 = S$, $S^2 = Z$, y las inversas son las matrices conjugadas: $S^\\dagger = \\mathrm{diag}(1, -i)$. La identidad $Y = iXZ$ muestra que Y es «Z y después X» multiplicado por la fase global $i$. Los números complejos se estudian en el Módulo 5.' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'Las compuertas de fase como sumas de ángulos.',
      sections: [
        {
          id: 'python-fases',
          title: 'Encadenar S, T y Z',
          blocks: [
            { type: 'code', lang: 'python', file: 'fases.py', code: `import math

# Un estado «mitad y mitad» se describe con su fase relativa en grados (lección 3.6).
GIROS = {"Z": 180, "S": 90, "T": 45, "S†": -90, "T†": -45}

def aplicar(fase, compuertas):
    for c in compuertas:
        fase = (fase + GIROS[c]) % 360
    return fase

def p0_tras_mezclar(fase):
    return math.cos(math.radians(fase) / 2) ** 2

for secuencia in [[], ["T"], ["S"], ["T", "T"], ["S", "S"], ["Z"], ["T"] * 4, ["S", "S†"]]:
    fase = aplicar(0, secuencia)
    nombre = " ".join(secuencia) or "(nada)"
    print(f"|+⟩ y después {nombre:8} fase = {fase:3}°   P(0) tras mezclar = {p0_tras_mezclar(fase):.2f}")`,
            output: `|+⟩ y después (nada)   fase =   0°   P(0) tras mezclar = 1.00
|+⟩ y después T        fase =  45°   P(0) tras mezclar = 0.85
|+⟩ y después S        fase =  90°   P(0) tras mezclar = 0.50
|+⟩ y después T T      fase =  90°   P(0) tras mezclar = 0.50
|+⟩ y después S S      fase = 180°   P(0) tras mezclar = 0.00
|+⟩ y después Z        fase = 180°   P(0) tras mezclar = 0.00
|+⟩ y después T T T T  fase = 180°   P(0) tras mezclar = 0.00
|+⟩ y después S S†     fase =   0°   P(0) tras mezclar = 1.00` },
            { type: 'list', items: [
              '<b><code>% 360</code></b> mantiene la fase entre 0° y 359°: una vuelta completa es lo mismo que no girar.',
              '<b>Las filas iguales lo confirman:</b> T T = S, S S = Z = T T T T, y S† deshace S.',
              '<b>El modelo solo vale para estados del ecuador</b> («mitad y mitad»), que es donde se nota la fase. El simulador de la esfera hace el cálculo general.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«S y T no hacen nada porque no cambian las probabilidades».', reality: 'Cambian la fase relativa, y tras una H cambian el resultado: con una T, P(0) pasa del 100 % al 85 %.' },
    { myth: '«Aplicar S dos veces vuelve al estado inicial, como con X».', reality: 'Dos S dan Z (180°). Para deshacer S hace falta S†.' },
    { myth: '«Un conjunto universal reproduce cualquier operación de forma exacta».', reality: 'La aproxima con la precisión que se quiera, usando más compuertas cuanto más precisión se pida [@nielsen2010].' },
  ],

  summary: [
    'S y T suman 90° y 45° a la fase relativa; T T = S y S S = Z. No cambian las probabilidades al medir directamente.',
    'S† y T† las deshacen. Toda compuerta cuántica tiene inversa; la medición no.',
    'Y es media vuelta de la esfera y equivale a Z y después X, salvo una fase global [@nielsen2010].',
    'H, T y CNOT forman un conjunto universal: aproximan cualquier operación [@barenco1995]. En las computadoras con corrección de errores, T es la compuerta cara [@fowler2012].',
  ],

  exercises: [
    { level: 'comprender', question: '¿Cuántas T seguidas equivalen a una Z? ¿Cuántas dejan el qubit como estaba?', answer: 'Cuatro T suman 180°, como Z. Ocho suman 360°: una vuelta completa, como no hacer nada.' },
    { level: 'comprender', question: 'Un qubit en $|+\\rangle$ pasa por S, después por H y se mide. ¿Con qué probabilidad sale 0?', answer: 'S deja la fase en 90°, y tras la H la probabilidad de 0 es del 50 %, como en el dial de fase de la lección 3.6.' },
    { level: 'matematico', question: 'Partiendo de $|+\\rangle$, aplica T, T, S y T†. ¿Qué fase queda y qué probabilidad de 0 da tras una H?', answer: '$45° + 45° + 90° - 45° = 135°$. $P(0) = \\cos^2(67{,}5°) \\approx 0{,}15$.' },
    { level: 'implementar', question: 'Añade a <code>fases.py</code> una secuencia que, después de T T S, vuelva a la fase 0° usando solo S† y T†.', answer: 'T T S suma 180°. Valen, por ejemplo, <code>["T", "T", "S", "S†", "S†"]</code> o <code>["T", "T", "S", "S†", "T†", "T†"]</code>: ambas terminan en fase 0° y P(0) = 1.00.' },
  ],

  references: [
    { key: 'nielsen2010', use: 'Compuertas S, T y Y; universalidad aproximada; inversas.' },
    { key: 'barenco1995', use: 'Las compuertas de un qubit y la CNOT bastan para construir cualquier operación.' },
    { key: 'fowler2012', use: 'Coste de la compuerta T en un código de superficie.' },
    { key: 'qiskit-circuit-library', use: 'Nombres de las compuertas en Qiskit (s, t, sdg, tdg, y).' },
  ],

  related: ['compuertas-x-h-z', 'fase-relativa', 'esfera-de-bloch', 'compuertas-multiqubit'],
  next: 'compuertas-multiqubit',
};
