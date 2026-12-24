// Cálculos del Módulo 8 (ingeniería de software cuántico).
// Un simulador pequeño de vector de estado con compuertas con ángulo, más los modelos de
// los simuladores: viabilidad, latencia, costes, pruebas estadísticas, mutación, equivalencia,
// optimización, fiabilidad de la integración continua, deriva, code smells y métricas.
// Convenio de Qiskit: q0 es el bit menos significativo; la cadena se escribe con q(n−1) a la izquierda.
// Las cifras «de Qiskit» se obtuvieron con Qiskit 2.6.3 (2026-12-24).

const SQ = Math.SQRT1_2;

// ---------------------------------------------------------------------------
// Simulador: un programa es una lista de operaciones { g, q: [qubits], a: ángulo }.
// ---------------------------------------------------------------------------

/** Matriz 2×2 compleja ([[re, im], …]) de una compuerta de un qubit. */
function matrix1(g, a = 0) {
  const c = Math.cos(a / 2), s = Math.sin(a / 2);
  switch (g) {
    case 'h': return [[[SQ, 0], [SQ, 0]], [[SQ, 0], [-SQ, 0]]];
    case 'x': return [[[0, 0], [1, 0]], [[1, 0], [0, 0]]];
    case 'y': return [[[0, 0], [0, -1]], [[0, 1], [0, 0]]];
    case 'z': return [[[1, 0], [0, 0]], [[0, 0], [-1, 0]]];
    case 's': return [[[1, 0], [0, 0]], [[0, 0], [0, 1]]];
    case 'sdg': return [[[1, 0], [0, 0]], [[0, 0], [0, -1]]];
    case 't': return [[[1, 0], [0, 0]], [[0, 0], [SQ, SQ]]];
    case 'tdg': return [[[1, 0], [0, 0]], [[0, 0], [SQ, -SQ]]];
    case 'rx': return [[[c, 0], [0, -s]], [[0, -s], [c, 0]]];
    case 'ry': return [[[c, 0], [-s, 0]], [[s, 0], [c, 0]]];
    case 'rz': return [[[Math.cos(a / 2), -Math.sin(a / 2)], [0, 0]], [[0, 0], [Math.cos(a / 2), Math.sin(a / 2)]]];
    case 'p': return [[[1, 0], [0, 0]], [[0, 0], [Math.cos(a), Math.sin(a)]]];
    case 'id': return [[[1, 0], [0, 0]], [[0, 0], [1, 0]]];
    default: throw new Error(`Compuerta desconocida: ${g}`);
  }
}

export const TWO_QUBIT = ['cx', 'cz', 'swap', 'cp'];
export const THREE_QUBIT = ['ccx', 'ccz'];
const bit = (i, q) => Math.floor(i / 2 ** q) % 2;

export function zero(n) { const re = new Float64Array(2 ** n), im = new Float64Array(2 ** n); re[0] = 1; return { n, re, im }; }
const copyState = (s) => ({ n: s.n, re: Float64Array.from(s.re), im: Float64Array.from(s.im) });

/** Aplica una operación (sin medición) a un estado. Devuelve un estado nuevo. */
export function applyOp(state, op) {
  const s = copyState(state), N = s.re.length, { g, q, a } = op;
  if (g === 'measure' || g === 'barrier') return s;
  if (q.length === 1) {
    const m = matrix1(g, a), step = 2 ** q[0];
    for (let i = 0; i < N; i += 1) {
      if (bit(i, q[0])) continue;
      const j = i + step, ar = s.re[i], ai = s.im[i], br = s.re[j], bi = s.im[j];
      s.re[i] = m[0][0][0] * ar - m[0][0][1] * ai + m[0][1][0] * br - m[0][1][1] * bi;
      s.im[i] = m[0][0][0] * ai + m[0][0][1] * ar + m[0][1][0] * bi + m[0][1][1] * br;
      s.re[j] = m[1][0][0] * ar - m[1][0][1] * ai + m[1][1][0] * br - m[1][1][1] * bi;
      s.im[j] = m[1][0][0] * ai + m[1][0][1] * ar + m[1][1][0] * bi + m[1][1][1] * br;
    }
    return s;
  }
  if (g === 'cx' || g === 'ccx') {
    const ctrls = q.slice(0, -1), t = q[q.length - 1], step = 2 ** t;
    for (let i = 0; i < N; i += 1) {
      if (bit(i, t) || !ctrls.every((c) => bit(i, c))) continue;
      const j = i + step;
      [s.re[i], s.re[j]] = [s.re[j], s.re[i]]; [s.im[i], s.im[j]] = [s.im[j], s.im[i]];
    }
    return s;
  }
  if (g === 'cz' || g === 'ccz') {
    for (let i = 0; i < N; i += 1) if (q.every((c) => bit(i, c))) { s.re[i] = -s.re[i]; s.im[i] = -s.im[i]; }
    return s;
  }
  if (g === 'cp') {
    const c = Math.cos(a), sn = Math.sin(a);
    for (let i = 0; i < N; i += 1) if (bit(i, q[0]) && bit(i, q[1])) { const r = s.re[i], m = s.im[i]; s.re[i] = r * c - m * sn; s.im[i] = r * sn + m * c; }
    return s;
  }
  if (g === 'swap') {
    const [x, y] = q;
    for (let i = 0; i < N; i += 1) {
      if (bit(i, x) === 1 && bit(i, y) === 0) {
        const j = i - 2 ** x + 2 ** y;
        [s.re[i], s.re[j]] = [s.re[j], s.re[i]]; [s.im[i], s.im[j]] = [s.im[j], s.im[i]];
      }
    }
    return s;
  }
  throw new Error(`Compuerta desconocida: ${g}`);
}

export const run = (n, ops, start = zero(n)) => ops.reduce((s, op) => applyOp(s, op), start);
export const probs = (s) => Array.from(s.re, (r, i) => r * r + s.im[i] * s.im[i]);
export const bits = (i, n) => i.toString(2).padStart(n, '0');

/**
 * Probabilidades finales con mediciones intermedias: cada { g: 'measure', q: [k] } a mitad del
 * programa colapsa el qubit k; se promedian las ramas con su probabilidad.
 */
export function probsWithMeasurements(n, ops) {
  const out = Array(2 ** n).fill(0);
  const go = (state, from, weight) => {
    let s = state;
    for (let k = from; k < ops.length; k += 1) {
      const op = ops[k];
      if (op.g === 'measure' && op.mid) {
        const q = op.q[0];
        for (const v of [0, 1]) {
          const t = copyState(s);
          let p = 0;
          for (let i = 0; i < t.re.length; i += 1) {
            if (bit(i, q) !== v) { t.re[i] = 0; t.im[i] = 0; } else p += t.re[i] ** 2 + t.im[i] ** 2;
          }
          if (p < 1e-15) continue;
          const f = 1 / Math.sqrt(p);
          for (let i = 0; i < t.re.length; i += 1) { t.re[i] *= f; t.im[i] *= f; }
          go(t, k + 1, weight * p);
        }
        return;
      }
      s = applyOp(s, op);
    }
    probs(s).forEach((p, i) => { out[i] += weight * p; });
  };
  go(zero(n), 0, 1);
  return out;
}

/** Matriz unitaria del programa (columna j = programa aplicado a |j⟩). */
export function unitary(n, ops) {
  const N = 2 ** n, cols = [];
  for (let j = 0; j < N; j += 1) {
    const st = zero(n); st.re[0] = 0; st.re[j] = 1;
    cols.push(run(n, ops, st));
  }
  return cols;
}

/** ¿Dos estados son iguales salvo una fase global? */
export function sameUpToPhase(a, b, eps = 1e-9) {
  let k = -1;
  for (let i = 0; i < a.re.length; i += 1) if (Math.hypot(a.re[i], a.im[i]) > 1e-9) { k = i; break; }
  if (k < 0) return false;
  const den = b.re[k] ** 2 + b.im[k] ** 2;
  if (den < 1e-18) return false;
  // fase = a_k / b_k
  const fr = (a.re[k] * b.re[k] + a.im[k] * b.im[k]) / den, fi = (a.im[k] * b.re[k] - a.re[k] * b.im[k]) / den;
  for (let i = 0; i < a.re.length; i += 1) {
    const r = fr * b.re[i] - fi * b.im[i], m = fr * b.im[i] + fi * b.re[i];
    if (Math.abs(r - a.re[i]) > eps || Math.abs(m - a.im[i]) > eps) return false;
  }
  return true;
}

/** ¿Dos programas son equivalentes salvo una fase global (la misma para todas las entradas)? */
export function equivalent(n, opsA, opsB) {
  const A = unitary(n, opsA), B = unitary(n, opsB);
  // Misma fase global en todas las columnas: se comprueba con una entrada en superposición
  // de todas las columnas, además de columna a columna.
  if (!A.every((col, j) => sameUpToPhase(col, B[j]))) return false;
  const plus = zero(n); plus.re.fill(1 / Math.sqrt(2 ** n));
  return sameUpToPhase(run(n, opsA, plus), run(n, opsB, plus));
}

/** Estado aleatorio normalizado (para estímulos con superposición). */
export function randomState(n, random) {
  const s = zero(n);
  let norm = 0;
  for (let i = 0; i < s.re.length; i += 1) { s.re[i] = random() * 2 - 1; s.im[i] = random() * 2 - 1; norm += s.re[i] ** 2 + s.im[i] ** 2; }
  const f = 1 / Math.sqrt(norm);
  for (let i = 0; i < s.re.length; i += 1) { s.re[i] *= f; s.im[i] *= f; }
  return s;
}

/** Muestreo de shots: recuentos por índice. */
export function sample(p, shots, random) {
  const c = Array(p.length).fill(0);
  for (let s = 0; s < shots; s += 1) {
    let u = random(), k = 0;
    while (k < p.length - 1 && u >= p[k]) { u -= p[k]; k += 1; }
    c[k] += 1;
  }
  return c;
}

// ---------------------------------------------------------------------------
// 8.1 Hábitos clásicos frente a un programa cuántico
// ---------------------------------------------------------------------------

export const HABITS = {
  print: { title: 'Imprimir un valor intermedio', ops: [{ g: 'h', q: [0] }, { g: 'measure', q: [0], mid: true }, { g: 'h', q: [0] }], base: [{ g: 'h', q: [0] }, { g: 'h', q: [0] }] },
  copy: { title: 'Copiar una variable para inspeccionarla', ops: [{ g: 'h', q: [0] }, { g: 'cx', q: [0, 1] }, { g: 'h', q: [0] }, { g: 'h', q: [1] }] },
};

/** Memoria (bytes) de un vector de estado de n qubits con complejos de 16 bytes. */
export const statevectorBytes = (n) => 16 * 2 ** n;

export function humanBytes(b) {
  const u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  let i = 0, v = b;
  while (v >= 1024 && i < u.length - 1) { v /= 1024; i += 1; }
  return `${v.toLocaleString('es', { maximumFractionDigits: v < 10 ? 1 : 0 })} ${u[i]}`;
}

// ---------------------------------------------------------------------------
// 8.2 Ciclo de vida (Weder, Barzen, Leymann y Vietz, 2022)
// ---------------------------------------------------------------------------

export const LIFECYCLE = [
  { id: 'req', name: 'Análisis de requisitos', what: 'Requisitos funcionales (qué problema se resuelve) y no funcionales (rendimiento, disponibilidad, coste), documentados de forma medible.', artifact: 'Requisitos priorizados y medibles', back: null },
  { id: 'split', name: 'División clásico-cuántica', what: 'Decidir qué partes se ejecutan en una computadora cuántica y cuáles en una clásica, y con qué tipo de máquina, según los algoritmos disponibles y las capacidades reales del hardware.', artifact: 'Partes cuánticas y clásicas', back: 'req' },
  { id: 'design', name: 'Arquitectura y diseño', what: 'Componentes con sus funciones e interfaces, y después su diseño interno. Se puede modelar con UML, que tiene una extensión para computación cuántica.', artifact: 'Arquitectura y diseño de componentes', back: 'split' },
  { id: 'impl', name: 'Implementación', what: 'Se buscan implementaciones reutilizables y, si no las hay, se entra en los ciclos de los programas clásicos, de los circuitos y de los flujos de trabajo que los orquestan.', artifact: 'Programas clásicos, circuitos y flujos de trabajo', back: 'design' },
  { id: 'test', name: 'Pruebas', what: 'Pruebas de cada artefacto por separado y de integración. Una estrategia de pruebas completa para aplicaciones híbridas es todavía un problema abierto.', artifact: 'Resultados de pruebas', back: 'impl' },
  { id: 'deploy', name: 'Despliegue', what: 'Preparar todo para ejecutar: entornos para los programas clásicos, despliegue de circuitos y flujos, o uso de servicios ya disponibles.', artifact: 'Aplicación desplegada', back: 'test' },
  { id: 'observe', name: 'Observabilidad', what: 'Monitorizar la aplicación y su entorno, y guardar datos a largo plazo para analizarla, rastrearla y reproducirla.', artifact: 'Métricas, registros y datos de ejecución', back: null },
  { id: 'analysis', name: 'Análisis', what: 'Buscar errores y mejoras en los datos recogidos. Por ejemplo, si los circuitos fallan a menudo, quizá la división clásico-cuántica no es buena para el hardware actual.', artifact: 'Mejoras para la siguiente iteración', back: 'req' },
];

export const CIRCUIT_LIFECYCLE = [
  { id: 'c-split', name: 'División', what: '¿Algoritmo puramente cuántico o híbrido? Por ejemplo, para autovalores, estimación de fase (lección 7.4) o un algoritmo variacional (lección 7.12).' },
  { id: 'c-impl', name: 'Implementación independiente del hardware', what: 'El circuito se escribe sin atarlo a un equipo ni a unos datos concretos, para poder reutilizarlo y elegir el hardware después.' },
  { id: 'c-test', name: 'Pruebas y verificación', what: 'Aserciones estadísticas, pruebas en simulador y verificación; depurar y probar circuitos sigue siendo un problema abierto.' },
  { id: 'c-enrich', name: 'Enriquecimiento', what: 'Se añade lo que depende del problema concreto: la preparación del estado con los datos (codificación) y la expansión de los oráculos.' },
  { id: 'c-select', name: 'Selección del hardware', what: 'Elegir el equipo según el circuito (anchura, profundidad) y las características actuales de los equipos, que cambian con cada calibración.' },
  { id: 'c-compile', name: 'Optimización y compilación', what: 'Asignar qubits lógicos a físicos y traducir a las compuertas nativas del equipo elegido (lección 4.7).' },
  { id: 'c-exec', name: 'Ejecución', what: 'Enviar el trabajo a una cola o a una franja reservada, con muchos shots; en los algoritmos variacionales, muchas iteraciones.' },
  { id: 'c-mitig', name: 'Mitigación de errores', what: 'Reducir el efecto del ruido con preparación adicional o con posprocesamiento clásico, por ejemplo para los errores de lectura.' },
];

// ---------------------------------------------------------------------------
// 8.3 Viabilidad de una ventaja cuadrática
// ---------------------------------------------------------------------------

/**
 * Búsqueda no estructurada: clásico N/2 operaciones de c segundos; cuántico (π/4)·√N iteraciones
 * de k operaciones lógicas de q segundos. Punto de cruce N* = ((π/2)·k·q/c)².
 * Si hay que cargar los N datos, el cuántico paga además N·c y nunca cruza.
 */
export function feasibility({ c, q, k, N, load = false }) {
  const classical = (N / 2) * c;
  const quantum = (Math.PI / 4) * Math.sqrt(N) * k * q + (load ? N * c : 0);
  const crossN = load ? Infinity : ((Math.PI / 2) * k * q / c) ** 2;
  return { classical, quantum, crossN, crossTime: Number.isFinite(crossN) ? (crossN / 2) * c : Infinity, wins: quantum < classical };
}

export function humanTime(s) {
  if (!Number.isFinite(s)) return 'nunca';
  if (s < 1e-3) return `${(s * 1e6).toLocaleString('es', { maximumFractionDigits: 1 })} µs`;
  if (s < 1) return `${(s * 1e3).toLocaleString('es', { maximumFractionDigits: 1 })} ms`;
  if (s < 120) return `${s.toLocaleString('es', { maximumFractionDigits: 1 })} s`;
  if (s < 7200) return `${(s / 60).toLocaleString('es', { maximumFractionDigits: 1 })} min`;
  if (s < 172800) return `${(s / 3600).toLocaleString('es', { maximumFractionDigits: 1 })} h`;
  if (s < 3.15e7 * 2) return `${(s / 86400).toLocaleString('es', { maximumFractionDigits: 1 })} días`;
  const y = s / 3.15e7;
  return `${y.toLocaleString('es', { maximumFractionDigits: y < 100 ? 1 : 0, notation: y >= 1e6 ? 'scientific' : 'standard' })} años`;
}

// ---------------------------------------------------------------------------
// 8.4 Niveles de abstracción (cifras de Qiskit 2.6.3: transpile con rz, sx, x, cx,
// optimization_level=1, seed_transpiler=1; «cadena» = conexiones solo entre vecinos)
// ---------------------------------------------------------------------------

export const LEVELS = {
  QFT: { 3: { all: [23, 9, 20], line: [26, 12, 23] }, 4: { all: [42, 18, 28], line: [53, 27, 37] }, 5: { all: [63, 26, 36], line: [89, 50, 55] }, 6: { all: [92, 39, 44], line: [137, 81, 85] } },
  'X multicontrolada': { 3: { all: [18, 6, 13], line: [21, 9, 19] }, 4: { all: [34, 14, 29], line: [49, 29, 41] }, 5: { all: [97, 36, 81], line: [137, 76, 104] }, 6: { all: [216, 82, 112], line: [403, 178, 237] } },
};

// ---------------------------------------------------------------------------
// 8.5 Patrones de codificación de datos
// ---------------------------------------------------------------------------

/** CNOT de StatePreparation transpilado (Qiskit 2.6.3, datos al azar): 4, 8, 16 y 32 valores. */
export const AMPLITUDE_CX = { 4: 1, 8: 4, 16: 11, 32: 26 };

export function basisEncoding(values, width) {
  const bitsTotal = values.length * width;
  return { qubits: bitsTotal, gates: values.reduce((s, v) => s + bits(v, width).split('').filter((b) => b === '1').length, 0), note: 'una X por cada bit a 1' };
}
export const angleEncoding = (values) => ({ qubits: values.length, gates: values.length, note: 'una rotación RY por valor' });
export function amplitudeEncoding(values) {
  let L = 1;
  while (L < values.length) L *= 2;
  const n = Math.log2(L), norm = Math.hypot(...values) || 1;
  const amps = Array.from({ length: L }, (_, i) => (values[i] ?? 0) / norm);
  return { qubits: n, amps, cx: AMPLITUDE_CX[L] ?? null, probs: amps.map((a) => a * a) };
}

// ---------------------------------------------------------------------------
// 8.6 Latencia de un bucle híbrido según el modo de ejecución
// ---------------------------------------------------------------------------

/**
 * I iteraciones, C circuitos por iteración, S shots, τ s por shot, cola Q s por trabajo,
 * red L s por ida y vuelta, P s de cálculo clásico por iteración.
 */
export function hybridTime({ I, C, S, tau, Q, L, P }, mode) {
  const qpu = I * C * S * tau, classical = I * P;
  if (mode === 'trabajos') return { queue: I * Q, network: I * L, qpu, classical };
  if (mode === 'sesion') return { queue: Q, network: I * L, qpu, classical };
  return { queue: Q, network: L, qpu, classical };      // 'cerca': el bucle se ejecuta junto a la QPU
}
export const totalOf = (t) => t.queue + t.network + t.qpu + t.classical;

// ---------------------------------------------------------------------------
// 8.7 Costes de ejecución en la nube (modelos de precio; los valores son supuestos editables)
// ---------------------------------------------------------------------------

export function costPerTask({ tasks, shots, perTask, perShot }) { return tasks * (perTask + shots * perShot); }
export function costPerSecond({ seconds, perSecond }) { return seconds * perSecond; }

// ---------------------------------------------------------------------------
// 8.8 Registros de decisiones de arquitectura (ADR)
// ---------------------------------------------------------------------------

export const DECISIONS = {
  backend: {
    title: 'Dónde se ejecutan los circuitos',
    context: 'El componente cuántico debe ejecutarse en desarrollo, en pruebas y en producción.',
    options: {
      'Solo simulador': { pro: ['Resultados exactos y reproducibles', 'Sin colas ni coste por ejecución'], con: ['No escala más allá de unas decenas de qubits', 'No refleja el ruido real'] },
      'Un proveedor de hardware': { pro: ['Resultados en hardware real', 'Integración más sencilla con un único SDK'], con: ['Dependencia del proveedor', 'Colas, coste y deriva de calibración'] },
      'Varios proveedores tras una capa propia': { pro: ['Portabilidad y poder de negociación', 'Elegir el equipo según el circuito'], con: ['Más código que mantener', 'Mínimo común denominador de funciones'] },
    },
  },
  mitigation: {
    title: 'Mitigación de errores',
    context: 'Los resultados en hardware tienen ruido y la precisión es un requisito no funcional.',
    options: {
      'Sin mitigación': { pro: ['Menos ejecuciones y menos coste', 'Resultados fáciles de interpretar'], con: ['Precisión limitada por el ruido'] },
      'Mitigación de errores de lectura': { pro: ['Mejora barata con circuitos de calibración'], con: ['Solo corrige la lectura', 'Hay que repetir la calibración cuando cambia el equipo'] },
      'Extrapolación a ruido cero': { pro: ['Reduce errores de compuertas sin qubits extra'], con: ['Multiplica el número de ejecuciones', 'Aumenta la varianza del resultado'] },
    },
  },
  loop: {
    title: 'Dónde se ejecuta el bucle híbrido',
    context: 'Un algoritmo variacional necesita cientos de iteraciones entre el optimizador y la QPU.',
    options: {
      'En el cliente, un trabajo por iteración': { pro: ['Simple y sin dependencias especiales'], con: ['Cada iteración vuelve a la cola: latencia enorme'] },
      'En el cliente, dentro de una sesión': { pro: ['Una sola espera en cola', 'Mismo equipo y calibración durante el bucle'], con: ['Reserva el equipo: coste mientras dura', 'Depende de que el proveedor ofrezca sesiones'] },
      'Junto a la QPU (servicio gestionado)': { pro: ['Latencia mínima entre iteraciones'], con: ['El código clásico se despliega en la plataforma del proveedor', 'Más dependencia del proveedor'] },
    },
  },
  tests: {
    title: 'Estrategia de pruebas del componente cuántico',
    context: 'Las salidas son probabilísticas y el hardware es caro.',
    options: {
      'Pruebas exactas en simulador': { pro: ['Deterministas y rápidas', 'Detectan errores de fase'], con: ['Solo circuitos pequeños', 'No prueban el comportamiento con ruido'] },
      'Pruebas estadísticas con semilla': { pro: ['Se parecen a la ejecución real', 'Reproducibles en la integración continua'], con: ['Hay que elegir umbrales y número de shots', 'Pueden dar falsas alarmas'] },
      'Pruebas de humo periódicas en hardware': { pro: ['Detectan cambios del equipo y de la plataforma'], con: ['Coste y colas', 'Resultados con ruido que exigen tolerancias'] },
    },
  },
};

export function adrMarkdown(topic, choice) {
  const d = DECISIONS[topic], o = d.options[choice];
  const others = Object.keys(d.options).filter((k) => k !== choice);
  return [
    `# ADR: ${d.title}`,
    '',
    '## Estado',
    'Propuesta',
    '',
    '## Contexto',
    d.context,
    '',
    '## Decisión',
    `${choice}.`,
    '',
    '## Consecuencias',
    ...o.pro.map((p) => `- (+) ${p}`),
    ...o.con.map((c) => `- (−) ${c}`),
    '',
    '## Alternativas consideradas',
    ...others.map((k) => `- ${k}`),
  ].join('\n');
}

// ---------------------------------------------------------------------------
// 8.9 Pruebas estadísticas: χ² con valor p
// ---------------------------------------------------------------------------

function lnGamma(x) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015;
  for (const v of c) { y += 1; ser += v / y; }
  return -tmp + Math.log(2.5066282746310005 * ser / x);
}
/** Función gamma incompleta regularizada superior Q(a, x). */
export function gammaQ(a, x) {
  if (x <= 0) return 1;
  if (x < a + 1) {
    let sum = 1 / a, del = sum, ap = a;
    for (let n = 0; n < 500; n += 1) { ap += 1; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-14) break; }
    return 1 - sum * Math.exp(-x + a * Math.log(x) - lnGamma(a));
  }
  let b = x + 1 - a, c = 1 / 1e-300, d = 1 / b, h = d;
  for (let i = 1; i < 500; i += 1) {
    const an = -i * (i - a); b += 2;
    d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300;
    c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300;
    d = 1 / d; const del = d * c; h *= del;
    if (Math.abs(del - 1) < 1e-14) break;
  }
  return Math.exp(-x + a * Math.log(x) - lnGamma(a)) * h;
}

/**
 * Prueba χ² de bondad de ajuste. Si aparece un resultado con probabilidad esperada 0,
 * la prueba falla directamente (p = 0): ese resultado es imposible para el programa correcto.
 */
export function chiSquare(counts, expected) {
  const total = counts.reduce((a, b) => a + b, 0);
  const impossible = counts.some((c, i) => c > 0 && expected[i] < 1e-12);
  if (impossible) return { stat: Infinity, df: 0, p: 0, impossible: true };
  let stat = 0, cells = 0;
  expected.forEach((e, i) => { if (e > 1e-12) { stat += (counts[i] - total * e) ** 2 / (total * e); cells += 1; } });
  const df = cells - 1;
  return { stat, df, p: df > 0 ? gammaQ(df / 2, stat / 2) : 1, impossible: false };
}

export const BELL = [{ g: 'h', q: [0] }, { g: 'cx', q: [0, 1] }];
export const BELL_EXPECTED = [0.5, 0, 0, 0.5];
export const PROGRAM_BUGS = {
  ninguno: { label: 'Ninguno (programa correcto)', ops: BELL },
  'sin-cnot': { label: 'Falta la CNOT', ops: [{ g: 'h', q: [0] }] },
  fase: { label: 'Una Z de más al final', ops: [...BELL, { g: 'z', q: [0] }] },
  angulo: { label: 'Rotación imprecisa (RY de 90° + 6°)', ops: [{ g: 'ry', q: [0], a: Math.PI / 2 + 0.1 }, { g: 'cx', q: [0, 1] }] },
};

// ---------------------------------------------------------------------------
// 8.10 Pruebas de mutación sobre el par de Bell
// ---------------------------------------------------------------------------

export const MUTANTS = [
  { id: 'M1', label: 'Quitar la H', ops: [{ g: 'cx', q: [0, 1] }] },
  { id: 'M2', label: 'Cambiar H por X', ops: [{ g: 'x', q: [0] }, { g: 'cx', q: [0, 1] }] },
  { id: 'M3', label: 'Invertir la CNOT', ops: [{ g: 'h', q: [0] }, { g: 'cx', q: [1, 0] }] },
  { id: 'M4', label: 'Cambiar CNOT por CZ', ops: [{ g: 'h', q: [0] }, { g: 'cz', q: [0, 1] }] },
  { id: 'M5', label: 'Añadir X en q1 al final', ops: [...BELL, { g: 'x', q: [1] }] },
  { id: 'M6', label: 'Añadir Z en q0 al final', ops: [...BELL, { g: 'z', q: [0] }] },
  { id: 'M7', label: 'Añadir S en q1 al final', ops: [...BELL, { g: 's', q: [1] }] },
  { id: 'M8', label: 'Añadir Z en q0 al principio', ops: [{ g: 'z', q: [0] }, ...BELL] },
];

const close = (a, b, eps = 1e-9) => a.every((v, i) => Math.abs(v - b[i]) < eps);
export const MUTATION_TESTS = {
  T1: { label: 'Sale 00 alguna vez', kills: (ops) => probs(run(2, ops))[0] < 1e-9 },
  T2: { label: '00 y 11 al 50 % (base 0/1)', kills: (ops) => !close(probs(run(2, ops)), BELL_EXPECTED) },
  T3: { label: '00 y 11 al 50 % tras H en los dos (base X)', kills: (ops) => !close(probs(run(2, [...ops, { g: 'h', q: [0] }, { g: 'h', q: [1] }])), BELL_EXPECTED) },
  T4: { label: 'Vector de estado exacto (solo simulador)', kills: (ops) => !sameUpToPhase(run(2, ops), run(2, BELL)) },
};

/** Matriz de mutantes muertos por cada prueba y puntuación de mutación. */
export function mutationMatrix(testIds) {
  // Un mutante es equivalente si, con la entrada del programa (|00⟩), produce el mismo estado.
  const rows = MUTANTS.map((m) => ({ ...m, killedBy: testIds.filter((t) => MUTATION_TESTS[t].kills(m.ops)), equivalent: sameUpToPhase(run(2, m.ops), run(2, BELL)) }));
  const killable = rows.filter((r) => !r.equivalent);
  const killed = killable.filter((r) => r.killedBy.length > 0).length;
  return { rows, killed, killable: killable.length, score: killable.length ? killed / killable.length : 0 };
}

// ---------------------------------------------------------------------------
// 8.11 Errores típicos
// ---------------------------------------------------------------------------

export const BUG_CASES = [
  {
    id: 'orden', n: 2, title: 'Pongo q0 a 1 y sale «01»',
    code: 'qc = QuantumCircuit(2)\nqc.x(0)\nqc.measure_all()\n# esperaba «10»: q0 es el primero',
    ops: [{ g: 'x', q: [0] }],
    expect: 'Esperaba leer «10»',
    options: ['El circuito está mal', 'Qiskit escribe q0 a la derecha', 'Ruido del equipo'], answer: 1,
    why: 'No hay ningún error en el circuito: en las cadenas de Qiskit, q0 es el bit de la derecha (lecciones 3.9 y 4.5). Es el error de lectura más común.',
  },
  {
    id: 'grados', n: 1, title: 'Quiero un 50 % y sale un 72 %',
    code: 'qc = QuantumCircuit(1)\nqc.ry(90, 0)      # «90 grados»\nqc.measure_all()',
    ops: [{ g: 'ry', q: [0], a: 90 }], fix: [{ g: 'ry', q: [0], a: Math.PI / 2 }],
    expect: 'Esperaba 0 y 1 al 50 %',
    options: ['El ángulo está en grados y Qiskit usa radianes', 'Falta una H', 'Hacen falta más shots'], answer: 0,
    why: 'Qiskit interpreta 90 como 90 radianes. La rotación correcta es math.pi / 2 (lección 4.3).',
  },
  {
    id: 'intermedia', n: 1, title: 'H, H debería dar siempre 0, pero sale al 50 %',
    code: 'qc = QuantumCircuit(1, 2)\nqc.h(0)\nqc.measure(0, 0)  # para «ver» el estado\nqc.h(0)\nqc.measure(0, 1)',
    ops: [{ g: 'h', q: [0] }, { g: 'measure', q: [0], mid: true }, { g: 'h', q: [0] }], fix: [{ g: 'h', q: [0] }, { g: 'h', q: [0] }],
    expect: 'Esperaba 0 siempre en la medición final',
    options: ['La medición intermedia destruye la interferencia', 'H no es su propia inversa', 'Error de lectura'], answer: 0,
    why: 'Medir colapsa el estado: la segunda H ya no puede deshacer la primera (lección 3.8). Para inspeccionar el estado, usa un simulador o una aserción, no una medición en mitad del circuito.',
  },
  {
    id: 'control', n: 2, title: 'Mi par de Bell da 00 y 01',
    code: 'qc = QuantumCircuit(2)\nqc.h(0)\nqc.cx(1, 0)\nqc.measure_all()',
    ops: [{ g: 'h', q: [0] }, { g: 'cx', q: [1, 0] }], fix: [{ g: 'h', q: [0] }, { g: 'cx', q: [0, 1] }],
    expect: 'Esperaba 00 y 11 al 50 %',
    options: ['Control y objetivo están intercambiados', 'Falta measure en q1', 'El simulador tiene ruido'], answer: 0,
    why: 'cx(control, objetivo): el primer argumento es el control. Con cx(1, 0), el control es q1, que vale 0, y la CNOT no hace nada.',
  },
  {
    id: 'interferencia', n: 1, title: 'Deutsch debería dar siempre 1 con f balanceada',
    code: 'qc = QuantumCircuit(1)\nqc.h(0)\nqc.z(0)           # oráculo de fase de f(x) = x\nqc.measure_all()  # ¿y la H final?',
    ops: [{ g: 'h', q: [0] }, { g: 'z', q: [0] }], fix: [{ g: 'h', q: [0] }, { g: 'z', q: [0] }, { g: 'h', q: [0] }],
    expect: 'Esperaba 1 siempre',
    options: ['Falta la H final que hace interferir', 'El oráculo está mal', 'Hay que medir dos veces'], answer: 0,
    why: 'Sin la H final, el signo del oráculo no se convierte en un resultado medible (lección 7.1). Es un error de omisión: el circuito «funciona» pero no hace lo que debe.',
  },
  {
    id: 'exacta', n: 1, title: 'La prueba falla una de cada pocas veces',
    code: 'counts = ejecutar(qc_con_h, shots=1000)\nassert counts["0"] == 500',
    ops: [{ g: 'h', q: [0] }], fix: null,
    expect: 'La prueba espera exactamente 500 ceros',
    options: ['El circuito está mal', 'La prueba exige un valor exacto a un resultado aleatorio', 'Hay que usar 500 shots'], answer: 1,
    why: 'Con 1000 shots, el número de ceros varía de una ejecución a otra (lección 3.15). La prueba debe usar una tolerancia o una prueba estadística (lección 8.9), o fijar la semilla del simulador.',
  },
];

// ---------------------------------------------------------------------------
// 8.12 Verificación de equivalencia
// ---------------------------------------------------------------------------

export const EQUIV_PAIRS = [
  { id: 'hzh', n: 1, a: [{ g: 'h', q: [0] }, { g: 'z', q: [0] }, { g: 'h', q: [0] }], b: [{ g: 'x', q: [0] }], label: 'H Z H frente a X' },
  { id: 'ss', n: 1, a: [{ g: 's', q: [0] }, { g: 's', q: [0] }], b: [{ g: 'z', q: [0] }], label: 'S S frente a Z' },
  { id: 'cx', n: 2, a: [{ g: 'cx', q: [1, 0] }], b: [{ g: 'h', q: [0] }, { g: 'h', q: [1] }, { g: 'cx', q: [0, 1] }, { g: 'h', q: [0] }, { g: 'h', q: [1] }], label: 'CX(1,0) frente a H H CX(0,1) H H' },
  { id: 'ts', n: 1, a: [{ g: 't', q: [0] }], b: [{ g: 's', q: [0] }], label: 'T frente a S' },
  { id: 'zfin', n: 2, a: BELL, b: [...BELL, { g: 'z', q: [0] }], label: 'Bell frente a Bell con una Z al final' },
];

/** Tres estrategias: matriz completa, estímulos (base o al azar) y histograma desde |0…0⟩. */
export function equivalenceReport(pair, { stimuli = 'base', k = 4, random = Math.random, shots = 1000 } = {}) {
  const { n, a, b } = pair;
  const exact = equivalent(n, a, b);
  let differs = false, tried = 0;
  for (let i = 0; i < k && !differs; i += 1) {
    let st;
    if (stimuli === 'base') { st = zero(n); st.re[0] = 0; st.re[Math.floor(random() * 2 ** n)] = 1; } else st = randomState(n, random);
    tried += 1;
    if (!sameUpToPhase(run(n, a, st), run(n, b, st))) differs = true;
  }
  const pa = probs(run(n, a)), pb = probs(run(n, b));
  const ca = sample(pa, shots, random), cb = sample(pb, shots, random);
  const histogramDiffers = pa.some((p, i) => Math.abs(p - pb[i]) > 1e-9);
  return { exact, stimuliFound: differs, tried, histogramDiffers, ca, cb };
}

// ---------------------------------------------------------------------------
// 8.13 Optimización de circuitos: pasadas sencillas
// ---------------------------------------------------------------------------

const INVERSE = { h: 'h', x: 'x', y: 'y', z: 'z', s: 'sdg', sdg: 's', t: 'tdg', tdg: 't', cx: 'cx', cz: 'cz', swap: 'swap' };
const sameQ = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const touches = (op, qs) => op.q.some((x) => qs.includes(x));

/** Siguiente operación que toca alguno de los qubits de ops[i], o −1. */
function nextOnQubits(ops, i) {
  for (let j = i + 1; j < ops.length; j += 1) if (touches(ops[j], ops[i].q)) return j;
  return -1;
}

/** Cancela pares adyacentes (en sus qubits) de una compuerta y su inversa: H·H, X·X, CX·CX, T·T†… */
export function cancelInverses(ops) {
  const out = ops.slice();
  for (let i = 0; i < out.length; i += 1) {
    const inv = INVERSE[out[i].g];
    if (!inv) continue;
    const j = nextOnQubits(out, i);
    if (j > 0 && out[j].g === inv && sameQ(out[i].q, out[j].q)) {
      // nextOnQubits garantiza que ninguna operación intermedia toca esos qubits.
      out.splice(j, 1); out.splice(i, 1); i = Math.max(-1, i - 2);
    }
  }
  return out;
}

/** Fusiona rotaciones RZ consecutivas sobre el mismo qubit. */
export function mergeRotations(ops) {
  const out = ops.slice();
  for (let i = 0; i < out.length; i += 1) {
    if (out[i].g !== 'rz') continue;
    const j = nextOnQubits(out, i);
    if (j > 0 && out[j].g === 'rz' && out[j].q[0] === out[i].q[0]) {
      out[i] = { g: 'rz', q: out[i].q, a: out[i].a + out[j].a };
      out.splice(j, 1); i -= 1;
    }
  }
  return out;
}

/** Elimina rotaciones de ángulo 0 (o múltiplo de 2π, que solo añade una fase global) y compuertas identidad. */
export function removeTrivial(ops) {
  return ops.filter((op) => !(op.g === 'id' || (['rz', 'rx', 'ry'].includes(op.g) && Math.abs(Math.sin(op.a / 2)) < 1e-12)));
}

export const OPT_PASSES = { cancel: cancelInverses, merge: mergeRotations, trivial: removeTrivial };

export function optimizeAll(ops) {
  let cur = ops, prev;
  do { prev = cur; cur = removeTrivial(mergeRotations(cancelInverses(cur))); } while (cur.length !== prev.length);
  return cur;
}

export const REDUNDANT = [
  { g: 'h', q: [0] }, { g: 'h', q: [0] },
  { g: 'h', q: [1] }, { g: 'cx', q: [1, 2] }, { g: 'cx', q: [1, 2] },
  { g: 'rz', q: [2], a: 0.3 }, { g: 'rz', q: [2], a: -0.3 },
  { g: 't', q: [0] }, { g: 'tdg', q: [0] },
  { g: 'cx', q: [0, 1] }, { g: 'rz', q: [1], a: 0.5 }, { g: 'rz', q: [1], a: 0.25 },
  { g: 'x', q: [2] }, { g: 'x', q: [2] }, { g: 'h', q: [2] }, { g: 'cx', q: [1, 2] },
];

// ---------------------------------------------------------------------------
// 8.13 y 8.17 Métricas de un circuito
// ---------------------------------------------------------------------------

export function depth(n, ops) {
  const level = Array(n).fill(0);
  for (const op of ops) {
    if (op.g === 'barrier') continue;
    const d = Math.max(...op.q.map((q) => level[q])) + 1;
    op.q.forEach((q) => { level[q] = d; });
  }
  return Math.max(0, ...level);
}

export function metrics(n, ops, { e1 = 0.001, e2 = 0.01 } = {}) {
  const gates = ops.filter((o) => o.g !== 'measure' && o.g !== 'barrier');
  const one = gates.filter((o) => o.q.length === 1).length;
  const two = gates.filter((o) => o.q.length === 2).length;
  const multi = gates.filter((o) => o.q.length >= 3).length;
  const tcount = gates.filter((o) => o.g === 't' || o.g === 'tdg').length;
  const used = new Set(gates.flatMap((o) => o.q)).size;
  return { width: n, used, depth: depth(n, gates), gates: gates.length, one, two, multi, tcount, success: (1 - e1) ** one * (1 - e2) ** (two + 3 * multi) };
}

const H = (q) => ({ g: 'h', q: [q] });
export const METRIC_CIRCUITS = {
  'Par de Bell': { n: 2, ops: BELL },
  'GHZ de 4 qubits': { n: 4, ops: [H(0), { g: 'cx', q: [0, 1] }, { g: 'cx', q: [1, 2] }, { g: 'cx', q: [2, 3] }] },
  'QFT de 3 qubits': { n: 3, ops: [H(2), { g: 'cp', q: [1, 2], a: Math.PI / 2 }, { g: 'cp', q: [0, 2], a: Math.PI / 4 }, H(1), { g: 'cp', q: [0, 1], a: Math.PI / 2 }, H(0), { g: 'swap', q: [0, 2] }] },
  'Deutsch–Jozsa (3 + 1 qubits)': { n: 4, ops: [{ g: 'x', q: [3] }, H(0), H(1), H(2), H(3), { g: 'cx', q: [0, 3] }, { g: 'cx', q: [2, 3] }, H(0), H(1), H(2)] },
  'Grover de 3 qubits (una iteración)': { n: 3, ops: [H(0), H(1), H(2), { g: 'x', q: [1] }, { g: 'ccz', q: [0, 1, 2] }, { g: 'x', q: [1] }, H(0), H(1), H(2), { g: 'x', q: [0] }, { g: 'x', q: [1] }, { g: 'x', q: [2] }, { g: 'ccz', q: [0, 1, 2] }, { g: 'x', q: [0] }, { g: 'x', q: [1] }, { g: 'x', q: [2] }, H(0), H(1), H(2)] },
  'Estimación de fase de T (t = 3)': { n: 4, ops: [{ g: 'x', q: [3] }, H(0), H(1), H(2), { g: 'cp', q: [0, 3], a: Math.PI / 4 }, { g: 'cp', q: [1, 3], a: Math.PI / 2 }, { g: 'cp', q: [2, 3], a: Math.PI }, { g: 'swap', q: [0, 2] }, H(0), { g: 'cp', q: [0, 1], a: -Math.PI / 2 }, H(1), { g: 'cp', q: [0, 2], a: -Math.PI / 4 }, { g: 'cp', q: [1, 2], a: -Math.PI / 2 }, H(2)] },
};

// ---------------------------------------------------------------------------
// 8.14 Falsas alarmas en la integración continua
// ---------------------------------------------------------------------------

/** Probabilidad de que al menos una de k pruebas falle por azar (α por prueba, independientes). */
export const falseAlarm = (alpha, k) => 1 - (1 - alpha) ** k;
export const bonferroni = (alpha, k) => alpha / k;

// ---------------------------------------------------------------------------
// 8.15 Deriva de calibración y gráfico de control (datos sintéticos con semilla)
// ---------------------------------------------------------------------------

function gauss(random) { let u = 0, v = 0; while (u === 0) u = random(); v = random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

/** Serie diaria de la fidelidad de un circuito de referencia: estable y, desde `start`, con deriva. */
export function driftSeries({ days = 60, base = 0.95, sigma = 0.005, start = 35, slope = -0.002, random }) {
  return Array.from({ length: days }, (_, d) => base + sigma * gauss(random) + (d >= start ? slope * (d - start + 1) : 0));
}

/** Límite inferior μ − kσ con los `window` primeros días; primera alarma (punto o racha de 8 bajo la media). */
export function controlChart(series, { window = 20, k = 3, run: runLen = 8 } = {}) {
  const ref = series.slice(0, window);
  const mu = ref.reduce((a, b) => a + b, 0) / window;
  const sd = Math.sqrt(ref.reduce((a, b) => a + (b - mu) ** 2, 0) / (window - 1));
  const lower = mu - k * sd;
  let point = -1, streak = -1, below = 0;
  for (let d = window; d < series.length; d += 1) {
    if (point < 0 && series[d] < lower) point = d;
    below = series[d] < mu ? below + 1 : 0;
    if (streak < 0 && below >= runLen) streak = d;
  }
  return { mu, sd, lower, point, streak };
}

// ---------------------------------------------------------------------------
// 8.16 Code smells en un subconjunto de Qiskit
// ---------------------------------------------------------------------------

/**
 * Analiza un programa escrito con un subconjunto de Qiskit: QuantumCircuit(n), qc.h(0), qc.cx(0, 1),
 * qc.rz(0.3, 2), qc.measure(q, c), qc.measure_all(), qc.unitary(...), transpile(...), bucles for.
 * Devuelve las operaciones y los smells encontrados (nombres de la herramienta QSmell).
 */
export function analyzeSmells(code, { idle = 6, long = 40 } = {}) {
  const lines = code.split('\n');
  const ops = [], smells = [];
  let n = 0, inLoop = false, loopIndent = -1, rebuildInLoop = false, runInLoop = false, numericAngleInLoop = false;
  const params = new Set();
  const add = (id, name, line, detail) => smells.push({ id, name, line, detail });
  lines.forEach((raw, idx) => {
    const ln = idx + 1, line = raw.replace(/#.*$/, ''), indent = raw.match(/^\s*/)[0].length;
    if (inLoop && line.trim() && indent <= loopIndent) inLoop = false;
    if (/^\s*for\s/.test(line)) { inLoop = true; loopIndent = indent; }
    const pm = line.match(/(\w+)\s*=\s*Parameter\(/);
    if (pm) params.add(pm[1]);
    let m = line.match(/QuantumCircuit\(\s*(\d+)/);
    if (m) { n = Number(m[1]); if (inLoop) rebuildInLoop = true; }
    if (/\.unitary\(|UnitaryGate\(/.test(line)) add('CG', 'Compuertas personalizadas', ln, 'Una compuerta definida por su matriz es opaca: no se puede optimizar ni leer, y su coste real es desconocido hasta transpilar.');
    if (/transpile\(/.test(line) && !/initial_layout/.test(line)) add('LPQ', 'Sin correspondencia explícita entre qubits lógicos y físicos', ln, 'Se transpila sin initial_layout: los qubits físicos cambian de una ejecución a otra y los resultados son menos reproducibles.');
    if (inLoop && /(\.run\(|execute\()/.test(line)) runInLoop = true;
    m = line.match(/qc\.(h|x|y|z|s|sdg|t|tdg|rx|ry|rz|p|cx|cz|swap|ccx|measure)\(([^)]*)\)/);
    if (m) {
      const args = m[2].split(',').map((s) => s.trim()).filter(Boolean);
      const g = m[1];
      const isRot = ['rx', 'ry', 'rz', 'p'].includes(g);
      if (isRot && inLoop && !params.has(args[0])) numericAngleInLoop = true;
      const qs = (isRot ? args.slice(1) : g === 'measure' ? args.slice(0, 1) : args).map(Number).filter((v) => Number.isInteger(v));
      if (qs.length) ops.push({ g, q: qs, line: ln });
    }
    if (/measure_all\(/.test(line)) ops.push({ g: 'measure_all', q: [...Array(n).keys()], line: ln });
  });
  // IM: una compuerta sobre un qubit ya medido.
  const measured = new Map();
  ops.forEach((op) => {
    if (op.g === 'measure' || op.g === 'measure_all') { op.q.forEach((q) => measured.set(q, op.line)); return; }
    const hit = op.q.find((q) => measured.has(q));
    if (hit !== undefined) add('IM', 'Medición intermedia', op.line, `q${hit} se midió en la línea ${measured.get(hit)} y después se usa otra vez: la medición destruye la superposición y, en muchos equipos, es lenta.`);
  });
  // IdQ: un qubit pasa muchas operaciones de otros sin usarse entre dos usos suyos.
  for (let q = 0; q < n; q += 1) {
    let last = -1;
    ops.forEach((op, i) => {
      if (op.g === 'measure_all' || !op.q.includes(q)) return;
      if (last >= 0 && i - last - 1 >= idle) add('IdQ', 'Qubit inactivo', op.line, `q${q} espera ${i - last - 1} operaciones sin hacer nada: mientras tanto acumula decoherencia (lección 3.16).`);
      last = i;
    });
  }
  // ROC: un bloque de tres o más operaciones repetido seguido.
  const sig = ops.map((o) => `${o.g}(${o.q.join(',')})`);
  for (let size = 3; size <= Math.floor(sig.length / 2); size += 1) {
    let found = false;
    for (let i = 0; i + 2 * size <= sig.length; i += 1) {
      if (sig.slice(i, i + size).join() === sig.slice(i + size, i + 2 * size).join()) { add('ROC', 'Conjunto de operaciones repetido', ops[i + size].line, `Las líneas ${ops[i].line}–${ops[i + size - 1].line} se repiten: convertirlas en una función o un subcircuito evita errores al modificarlas.`); found = true; break; }
    }
    if (found) break;
  }
  if (runInLoop && rebuildInLoop && numericAngleInLoop) add('NC', 'Circuito sin parámetros', null, 'El circuito se reconstruye en cada vuelta del bucle con un ángulo distinto: con Parameter se construye una vez y se ejecuta con muchos valores (lección 4.3).');
  const gateCount = ops.filter((o) => o.g !== 'measure' && o.g !== 'measure_all').length;
  if (gateCount > long) add('LC', 'Circuito largo', null, `${gateCount} compuertas: en hardware ruidoso, la probabilidad de que todo salga bien baja con cada una.`);
  return { n, ops, smells };
}

export const SMELL_EXAMPLES = {
  'Mediciones y qubit inactivo': `from qiskit import QuantumCircuit
qc = QuantumCircuit(3, 3)
qc.h(0)
qc.x(2)
qc.cx(0, 1)
qc.measure(0, 0)
qc.h(1)
qc.cx(1, 0)
qc.h(1)
qc.x(1)
qc.h(1)
qc.z(1)
qc.h(1)
qc.cx(1, 2)
qc.measure_all()`,
  'Bloque repetido': `from qiskit import QuantumCircuit, transpile
qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.rz(0.5, 1)
qc.h(0)
qc.cx(0, 1)
qc.rz(0.5, 1)
qc.measure_all()
isa = transpile(qc, backend)`,
  'Bucle sin parámetros': `from qiskit import QuantumCircuit
for angulo in [0.1, 0.2, 0.3, 0.4]:
    qc = QuantumCircuit(1)
    qc.ry(angulo, 0)
    qc.measure_all()
    resultado = sampler.run([qc]).result()`,
  'Sin problemas': `from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
theta = Parameter("θ")
qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.ry(theta, 1)
qc.measure_all()`,
};

// ---------------------------------------------------------------------------
// 8.18 Mapa de problemas abiertos (áreas de Murillo et al., 2025)
// ---------------------------------------------------------------------------

export const CHALLENGES = [
  { area: 'Pruebas y depuración', phase: 'Pruebas', title: 'Oráculos de prueba eficientes', why: 'La salida es una distribución; comprobarla exige muchos shots y, para circuitos grandes, ni siquiera se conoce la distribución correcta.', status: 'abierto' },
  { area: 'Pruebas y depuración', phase: 'Pruebas', title: 'Pruebas que escalen más allá del simulador', why: 'La simulación exacta necesita memoria exponencial en el número de qubits; en hardware hay ruido.', status: 'abierto' },
  { area: 'Pruebas y depuración', phase: 'Implementación', title: 'Depuración sin observar el estado', why: 'Medir destruye la superposición; las aserciones en tiempo de ejecución consumen qubits y compuertas.', status: 'parcial' },
  { area: 'Computación orientada a servicios', phase: 'Despliegue', title: 'Servicios cuánticos portables', why: 'Cada proveedor tiene su API, sus compuertas nativas y sus precios; cambiar de proveedor obliga a reescribir.', status: 'parcial' },
  { area: 'Ingeniería dirigida por modelos', phase: 'Arquitectura y diseño', title: 'Modelos que generen código para varias plataformas', why: 'Hay extensiones de UML y de flujos de trabajo, pero poca generación automática fiable.', status: 'abierto' },
  { area: 'Paradigmas de programación', phase: 'Implementación', title: 'Lenguajes de más alto nivel', why: 'Se programa todavía casi compuerta a compuerta, como en ensamblador.', status: 'abierto' },
  { area: 'Arquitecturas de software', phase: 'Arquitectura y diseño', title: 'Patrones y decisiones para sistemas híbridos', why: 'Faltan arquitecturas de referencia validadas en producción y criterios para dividir el trabajo clásico-cuántico.', status: 'parcial' },
  { area: 'Procesos de desarrollo', phase: 'Análisis de requisitos', title: 'Estimar pronto si un componente cuántico compensa', why: 'La viabilidad depende de recursos que cambian cada año y de la mejor alternativa clásica.', status: 'abierto' },
  { area: 'Procesos de desarrollo', phase: 'Observabilidad', title: 'Operación con hardware que deriva', why: 'La calibración cambia; los resultados de ayer no garantizan los de hoy.', status: 'parcial' },
  { area: 'Inteligencia artificial', phase: 'Implementación', title: 'IA para optimizar circuitos y mitigar errores', why: 'Prometedora, pero sus resultados deben verificarse: un optimizador incorrecto cambia el programa.', status: 'abierto' },
];
