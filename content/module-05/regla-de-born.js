// Lección 5.10 — Regla de Born, proyectores y medición
// Salida de código obtenida con CPython 3.14 (2026-12-23). El simulador usa una
// semilla fija (src/utils/hardware.js).
// Formaliza la medición de las lecciones 3.3, 3.14 y 3.15 con proyectores (5.4),
// bases ortonormales (5.3) y el producto tensorial (5.9).

export default {
  id: 'regla-de-born',
  title: 'Regla de Born, proyectores y medición',
  lede: 'La regla «probabilidad = amplitud al cuadrado» de la lección 3.3 es un caso particular de una regla general: medir en cualquier base, o medir solo una parte de un registro, se describe con proyectores. Esta lección escribe esa regla y la conecta con todo lo que hemos medido hasta ahora.',
  updated: '2026-12-23',
  essentials: [
    'Medir en una base ortonormal da el resultado k con probabilidad |⟨b_k|ψ⟩|²: el cuadrado de la coordenada del estado en esa base.',
    'Tras la medición, el estado pasa a ser el vector de la base que salió: su proyección, reescalada a longitud 1.',
    'Con proyectores, la misma regla sirve para medir solo algunos qubits de un registro: P(k) = ⟨ψ|P_k|ψ⟩.',
  ],

  context: {
    learn: 'La regla de Born general con productos internos y con proyectores, el estado posterior a una medición, la medición de parte de un registro y el valor esperado.',
    why: 'Es la conexión entre el estado matemático y los recuentos que devuelve una QPU. Sirve para predecir histogramas, diseñar mediciones en otras bases y entender por qué medir a mitad de un circuito cambia el resultado.',
    previous: 'En [[>estado-general-amplitudes|la lección 3.3]] vimos la regla del cuadrado; en [[>medicion-cuantica|la 3.14]], la medición en la base +/− y la de parte de un registro; en [[>bra-ket|la 5.4]], los proyectores; y en [[>producto-tensorial|la 5.9]], el producto tensorial.',
    next: 'La lección 5.11 vuelve a la fase con números complejos y explica, con la regla de Born, por qué la fase global no se puede medir.',
  },

  objectives: [
    'Calcular la probabilidad de cada resultado al medir en cualquier base ortonormal.',
    'Escribir el estado posterior a una medición ideal.',
    'Usar proyectores para medir parte de un registro y calcular valores esperados.',
  ],

  prerequisites: { lessons: ['producto-tensorial'], knowledge: [] },

  introduction: [
    { type: 'p', text: 'Max Born propuso en 1926 que el cuadrado de la amplitud es una probabilidad [@born1926]. En la forma que usaremos, la <b>[[regla-de-born|regla de Born]]</b> dice: al medir el estado $|\\psi\\rangle$ en una base ortonormal $\\{|b_k\\rangle\\}$, se obtiene el resultado $k$ con probabilidad $|\\langle b_k|\\psi\\rangle|^2$ [@nielsen2010].' },
  ],

  levels: {
    comprender: {
      intro: 'Medir en cualquier base, el estado posterior y la medición parcial.',
      sections: [
        {
          id: 'cualquier-base',
          title: 'Medir en cualquier base',
          blocks: [
            { type: 'p', text: 'Con la base 0/1, $|\\langle 0|\\psi\\rangle|^2$ es el cuadrado de la primera amplitud: la regla de la lección 3.3. Con la base +/−, es la regla de la lección 3.14. Y funciona igual con cualquier otra base ortonormal: la probabilidad de cada resultado es el cuadrado de la coordenada del estado sobre ese vector de la base (lección 5.3).' },
            { type: 'widget', id: 'vector-plane', options: { mode: 'born' }, caption: 'Gira la base y mide. «Medir 100 estados iguales» prepara el estado cada vez; «Medir una vez» lo cambia, y la siguiente medición parte del estado nuevo. Semilla fija.' },
          ],
        },
        {
          id: 'despues',
          title: 'Después de medir',
          blocks: [
            { type: 'p', text: 'En una medición ideal, si sale $k$, el estado pasa a ser $|b_k\\rangle$: la proyección del estado sobre ese vector, reescalada a longitud 1. Por eso medir otra vez en la misma base repite el resultado (lección 3.1), y medir después en otra base vuelve a ser aleatorio (lección 3.14).' },
          ],
        },
        {
          id: 'parcial',
          title: 'Medir solo una parte del registro',
          blocks: [
            { type: 'p', text: 'Para medir solo q0 de un registro de dos qubits se usan los proyectores sobre «q0 vale 0» y «q0 vale 1». En el orden de Qiskit, el segundo es $I \\otimes |1\\rangle\\langle 1|$ (lección 5.9): se queda con las cadenas en las que q0 vale 1. La probabilidad es la longitud al cuadrado de esa proyección, es decir, la suma de las probabilidades de esas cadenas. Es la regla de la lección 3.14, «sumar las compatibles, tachar las demás y reescalar», escrita con un proyector.' },
            { type: 'callout', kind: 'note', title: 'Valor esperado', text: 'Si cada resultado $k$ tiene un valor numérico $\\lambda_k$, el promedio de muchas mediciones es $\\sum_k \\lambda_k\\,P(k) = \\langle\\psi|A|\\psi\\rangle$, con $A = \\sum_k \\lambda_k |b_k\\rangle\\langle b_k|$. Es el valor esperado de la lección 5.7 y lo que calcula el Estimator de Qiskit [@qiskit-primitives].' },
          ],
        },
      ],
    },

    matematico: {
      intro: 'La regla con proyectores y el estado posterior.',
      sections: [
        {
          id: 'proyectores',
          title: 'Regla de Born con proyectores',
          key: 'Si P_k es el proyector de un resultado, la probabilidad es ⟨ψ|P_k|ψ⟩ (la longitud al cuadrado de la proyección) y el estado posterior es P_k|ψ⟩ dividido por su longitud.',
          blocks: [
            { type: 'math', tex: 'P(k) = \\langle\\psi|P_k|\\psi\\rangle, \\qquad |\\psi\\rangle \\;\\longrightarrow\\; \\frac{P_k|\\psi\\rangle}{\\sqrt{P(k)}}' },
            { type: 'p', text: 'Ejemplo: $|\\psi\\rangle = 0{,}6|0\\rangle + 0{,}8|1\\rangle$ medido en la base +/−. $\\langle +|\\psi\\rangle = 0{,}707 \\cdot 1{,}4 \\approx 0{,}990$, así que $P(+) \\approx 0{,}98$; $\\langle -|\\psi\\rangle \\approx -0{,}141$, $P(-) \\approx 0{,}02$. Si sale «+», el estado pasa a ser $|+\\rangle$.' },
            { deep: true, type: 'p', text: 'Los proyectores de una medición cumplen $P_k P_j = \\delta_{kj} P_k$ y $\\sum_k P_k = I$, lo que garantiza que las probabilidades sean positivas y sumen 1. Existen mediciones más generales (POVM) que no se reducen a proyectores; se usan, por ejemplo, para describir detectores imperfectos [@nielsen2010].' },
          ],
        },
      ],
    },

    implementar: {
      intro: 'La regla de Born en Python, para cualquier base.',
      sections: [
        {
          id: 'python-born',
          title: 'Medir en una base cualquiera',
          blocks: [
            { type: 'code', lang: 'python', file: 'born.py', code: `import math
import random

random.seed(5)
r = 1 / math.sqrt(2)

def interno(u, v):
    return sum(a.conjugate() * b for a, b in zip(u, v))

def medir(psi, base):
    """Regla de Born: P(k) = |⟨b_k|ψ⟩|². Tras medir, el estado pasa a ser b_k."""
    probs = [abs(interno(b, psi)) ** 2 for b in base]
    k = random.choices(range(len(base)), weights=probs)[0]
    return k, [round(p, 3) for p in probs], base[k]

psi = [0.6, 0.8]
print("base 0/1:", medir(psi, [[1, 0], [0, 1]])[1])
print("base +/−:", medir(psi, [[r, r], [r, -r]])[1])
k, probs, despues = medir([r, r], [[r, r], [r, -r]])
print("|+⟩ en la base +/−:", probs, "→ salió", "+−"[k], "y el estado es", [round(x, 3) for x in despues])`,
            output: `base 0/1: [0.36, 0.64]
base +/−: [0.98, 0.02]
|+⟩ en la base +/−: [1.0, 0.0] → salió + y el estado es [0.707, 0.707]` },
            { type: 'list', items: [
              '<b>La misma función</b> sirve para la base 0/1, la +/− o cualquier otra: solo cambia la lista de vectores.',
              '<b><code>random.choices</code></b> sortea el resultado con las probabilidades de Born, como cada shot de una QPU.',
            ] },
          ],
        },
      ],
    },
  },

  misconceptions: [
    { myth: '«La regla de Born solo vale para la base 0/1».', reality: 'Vale para cualquier base ortonormal: la probabilidad es el cuadrado de la coordenada en esa base.' },
    { myth: '«Tras medir, el estado se queda como estaba si el resultado era probable».', reality: 'Siempre pasa a ser el vector de la base que salió, aunque fuese muy probable.' },
    { myth: '«Medir un qubit de un par no afecta al otro».', reality: 'Si están entrelazados, la proyección afecta al estado conjunto, como en el par de Bell (lección 3.14).' },
  ],

  summary: [
    'Regla de Born: al medir en una base ortonormal, P(k) = |⟨b_k|ψ⟩|² [@born1926; @nielsen2010].',
    'Tras medir, el estado pasa a ser P_k|ψ⟩ reescalado: el vector de la base que salió.',
    'Con proyectores se describe también la medición de parte de un registro; el valor esperado es ⟨ψ|A|ψ⟩ [@qiskit-primitives].',
  ],

  exercises: [
    { level: 'comprender', question: '¿Qué base hay que elegir para que $|-\\rangle$ dé un resultado seguro?', answer: 'Una que contenga a $|-\\rangle$, como la base +/−: entonces $P(-) = 1$.' },
    { level: 'comprender', question: 'En el estado $\\tfrac{1}{\\sqrt3}(|00\\rangle + |01\\rangle + |11\\rangle)$, ¿con qué probabilidad sale q0 = 1?', answer: 'Las cadenas con q0 = 1 son 01 y 11: $\\tfrac13 + \\tfrac13 = \\tfrac23$ (lección 3.14).' },
    { level: 'matematico', question: 'Mide $|0\\rangle$ en la base girada 30°: $b_0 = (\\cos 30°, \\sin 30°)$ y $b_1 = (-\\sin 30°, \\cos 30°)$.', answer: '$P(b_0) = \\cos^2 30° = 0{,}75$ y $P(b_1) = \\sin^2 30° = 0{,}25$.' },
    { level: 'implementar', question: 'Usa <code>medir</code> 1000 veces con $|0\\rangle$ y la base girada 30° y cuenta los resultados.', answer: '<pre><code class="language-python">c, s = math.cos(math.radians(30)), math.sin(math.radians(30))\nbase = [[c, s], [-s, c]]\nunos = sum(medir([1, 0], base)[0] for _ in range(1000))\nprint(1000 - unos, unos)</code></pre>Da unos 750 y 250.' },
  ],

  references: [
    { key: 'born1926', use: 'Interpretación probabilística de las amplitudes.' },
    { key: 'nielsen2010', use: 'Postulado de la medición con proyectores; POVM.' },
    { key: 'qiskit-primitives', use: 'Valores esperados con el Estimator.' },
  ],

  related: ['estado-general-amplitudes', 'medicion-cuantica', 'bra-ket', 'espacios-vectoriales', 'autovalores'],
  next: 'fase-global-relativa',
};
