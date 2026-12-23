// Módulo 5: números complejos, vectores y matrices pequeñas, sin bibliotecas.
// Un complejo es [re, im]; un vector, una lista de complejos; una matriz, una
// lista de filas. Pensado para 2 y 4 dimensiones (uno y dos qubits).

export const C = (re, im = 0) => [re, im];
export const add = ([a, b], [c, d]) => [a + c, b + d];
export const sub = ([a, b], [c, d]) => [a - c, b - d];
export const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
export const scale = ([a, b], k) => [a * k, b * k];
export const conj = ([a, b]) => [a, -b];
export const abs = ([a, b]) => Math.hypot(a, b);
/** Fase (argumento) en radianes, en (−π, π]. */
export const arg = ([a, b]) => Math.atan2(b, a);
/** Complejo a partir de módulo y fase: r·e^{iφ}. */
export const polar = (r, phi) => [r * Math.cos(phi), r * Math.sin(phi)];
export const near = (x, y, tol = 1e-9) => Math.abs(x[0] - y[0]) < tol && Math.abs(x[1] - y[1]) < tol;

/** Texto «a + bi» con los decimales indicados (coma decimal, signo «−»). */
export function fmt([a, b], digits = 3) {
  const r = (x) => { const v = Number(x.toFixed(digits)); return Object.is(v, -0) ? 0 : v; };
  const re = r(a), im = r(b);
  const n = (x) => String(x).replace('.', ',').replace('-', '−');
  if (im === 0) return n(re);
  const imTxt = Math.abs(im) === 1 ? 'i' : `${n(Math.abs(im))}i`;
  if (re === 0) return `${im < 0 ? '−' : ''}${imTxt}`;
  return `${n(re)} ${im < 0 ? '−' : '+'} ${imTxt}`;
}

// ---------- Vectores ----------

/** Producto interno ⟨u|v⟩ = Σ conj(u_k)·v_k. */
export const inner = (u, v) => u.reduce((s, uk, k) => add(s, mul(conj(uk), v[k])), [0, 0]);
export const norm = (v) => Math.sqrt(v.reduce((s, x) => s + x[0] ** 2 + x[1] ** 2, 0));
export function normalize(v) {
  const n = norm(v);
  if (n === 0) throw new RangeError('El vector nulo no se puede normalizar');
  return v.map((x) => scale(x, 1 / n));
}

// ---------- Matrices ----------

export const matVec = (M, v) => M.map((row) => row.reduce((s, m, k) => add(s, mul(m, v[k])), [0, 0]));
export const matMul = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => add(s, mul(a, B[k][j])), [0, 0])));
/** Matriz adjunta (conjugada traspuesta), M†. */
export const dagger = (M) => M[0].map((_, j) => M.map((row) => conj(row[j])));
export const identity = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => [i === j ? 1 : 0, 0]));
export const matNear = (A, B, tol = 1e-9) => A.every((row, i) => row.every((x, j) => near(x, B[i][j], tol)));
export const isUnitary = (M) => matNear(matMul(dagger(M), M), identity(M.length));
export const isHermitian = (M) => matNear(M, dagger(M));
/** Producto tensorial (de Kronecker) de dos matrices o de dos vectores columna. */
export function kron(A, B) {
  const out = [];
  for (const ra of A) for (const rb of B) out.push(ra.flatMap((a) => rb.map((b) => mul(a, b))));
  return out;
}
export const kronVec = (u, v) => u.flatMap((a) => v.map((b) => mul(a, b)));
/** Producto externo |u⟩⟨v|. */
export const outer = (u, v) => u.map((a) => v.map((b) => mul(a, conj(b))));
export const trace = (M) => M.reduce((s, row, i) => add(s, row[i]), [0, 0]);

/**
 * Autovalores y autovectores de una matriz simétrica real de 2×2 [[a, b], [b, d]]
 * (números reales). Devuelve [{ value, vector: [x, y] }], de mayor a menor valor.
 */
export function eigenSym2(a, b, d) {
  const mean = (a + d) / 2, rad = Math.hypot((a - d) / 2, b);
  const values = [mean + rad, mean - rad];
  return values.map((l) => {
    // (A − λI)v = 0 → si b ≠ 0, v = (b, λ − a); si b = 0, la matriz ya es diagonal.
    let v = Math.abs(b) > 1e-12 ? [b, l - a] : (Math.abs(l - a) < 1e-12 ? [1, 0] : [0, 1]);
    const n = Math.hypot(...v);
    v = v.map((x) => x / n);
    if (v[0] < -1e-12 || (Math.abs(v[0]) < 1e-12 && v[1] < 0)) v = v.map((x) => -x); // signo canónico
    return { value: l, vector: v };
  });
}

// ---------- Matrices de densidad (un qubit) ----------

/** ρ = |ψ⟩⟨ψ| para un estado puro. */
export const densityOf = (psi) => outer(psi, psi);
/** Mezcla Σ p_k ρ_k. */
export const mix = (weights, rhos) => rhos[0].map((row, i) => row.map((_, j) => rhos.reduce((s, r, k) => add(s, scale(r[i][j], weights[k])), [0, 0])));
/** Pureza tr(ρ²): 1 para estados puros, 1/2 para la mezcla total de un qubit. */
export const purity = (rho) => trace(matMul(rho, rho))[0];
/** Vector de Bloch (x, y, z) de una matriz de densidad de un qubit. */
export const blochVector = (rho) => ({ x: 2 * rho[0][1][0], y: -2 * rho[0][1][1], z: rho[0][0][0] - rho[1][1][0] });
