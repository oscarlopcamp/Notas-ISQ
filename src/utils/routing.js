// Lección 3.19: conectividad. En un chip, solo los qubits unidos en el mapa de
// acoplamiento pueden hacer una CNOT directamente; si no, hay que acercarlos con SWAP.

/** Mapas de acoplamiento: posiciones para dibujar (x, y en una rejilla) y pares conectados. */
export const COUPLINGS = {
  line5: { name: 'Línea de 5', pos: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], edges: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  grid6: { name: 'Rejilla de 2 × 3', pos: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], edges: [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]] },
  ring6: { name: 'Anillo de 6', pos: [[1, 0], [2, 0], [3, 0.5], [2, 1], [1, 1], [0, 0.5]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] },
  all5: { name: 'Todos con todos (5)', pos: [[1, 0], [2, 0.4], [1.6, 1.2], [0.4, 1.2], [0, 0.4]], edges: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]] },
};

export const connected = (map, a, b) => map.edges.some(([u, v]) => (u === a && v === b) || (u === b && v === a));

/** Distancia (número de enlaces) entre dos posiciones del mapa, por búsqueda en anchura. */
export function distance(map, a, b) {
  const n = map.pos.length, dist = new Array(n).fill(Infinity), queue = [a];
  dist[a] = 0;
  while (queue.length) {
    const u = queue.shift();
    for (const [p, q] of map.edges) {
      const v = p === u ? q : q === u ? p : -1;
      if (v >= 0 && dist[v] === Infinity) { dist[v] = dist[u] + 1; queue.push(v); }
    }
  }
  return dist[b];
}

/** Mínimo de SWAP para que dos qubits queden vecinos: la distancia menos 1. */
export const minSwaps = (map, a, b) => Math.max(0, distance(map, a, b) - 1);

/** Cada SWAP se construye con 3 CNOT. */
export const cnotsWithSwaps = (swaps) => 3 * swaps + 1;
