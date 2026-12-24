// Gráficas SVG compartidas por los simuladores del Módulo 7: barras (con o sin signo),
// curvas y mapas de calor. No es un simulador: no está en el registro.

import { svg } from '../utils/dom.js';

const fmt = (v, d = 2) => v.toLocaleString('es', { maximumFractionDigits: d, minimumFractionDigits: 0 });

/**
 * Barras verticales. `values` puede tener signo (signed: true dibuja el cero en medio).
 * `labels`: texto bajo cada barra (se omiten si hay demasiadas). `highlight`: índices en
 * color de acento. `meanLine`: valor de una línea discontinua (p. ej., la media).
 * `onBar(i)`: hace clicables las barras.
 */
export function barChart(values, { signed = false, labels = null, highlight = [], meanLine = null, max = null, height = 150, label = 'Gráfica de barras', onBar = null, showValues = false } = {}) {
  const n = values.length, W = 560, padL = 34, padB = labels ? 22 : 8, padT = 10;
  const top = max ?? Math.max(1e-9, ...values.map(Math.abs));
  const H = height, plotH = H - padT - padB;
  const zeroY = signed ? padT + plotH / 2 : padT + plotH;
  const scale = signed ? plotH / 2 / top : plotH / top;
  const bw = (W - padL - 4) / n;
  const pic = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'al-svg', role: 'img', 'aria-label': label });
  // Ejes y marcas
  pic.append(svg('line', { x1: padL, x2: W - 2, y1: zeroY, y2: zeroY, class: 'al-axis' }));
  const ticks = signed ? [top, 0, -top] : [top, top / 2, 0];
  ticks.forEach((t) => pic.append(svg('text', { x: padL - 4, y: zeroY - t * scale + 3, class: 'al-tick', 'text-anchor': 'end' }, fmt(t))));
  const every = Math.ceil(n / 16);
  values.forEach((v, i) => {
    const x = padL + i * bw + bw * 0.12, w = bw * 0.76;
    const hgt = Math.abs(v) * scale;
    const y = v >= 0 ? zeroY - hgt : zeroY;
    const cls = `al-bar${highlight.includes(i) ? ' hi' : ''}${v < 0 ? ' neg' : ''}${onBar ? ' click' : ''}`;
    const bar = svg('rect', { x, y, width: Math.max(w, 1), height: Math.max(hgt, 0.5), class: cls });
    if (onBar) {
      // Zona clicable de toda la columna, para que las barras pequeñas también se puedan pulsar.
      const hit = svg('rect', { x: padL + i * bw, y: padT, width: bw, height: plotH, class: 'al-hit', tabindex: '0', role: 'button', 'aria-label': labels ? `Elemento ${labels[i]}` : `Elemento ${i}`, dataset: { i: String(i) } });
      hit.addEventListener('click', () => onBar(i));
      hit.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onBar(i); } });
      pic.append(bar, hit);
    } else pic.append(bar);
    if (showValues && n <= 16) pic.append(svg('text', { x: x + w / 2, y: v >= 0 ? y - 3 : y + hgt + 10, class: 'al-val', 'text-anchor': 'middle' }, fmt(v, 2)));
    if (labels && i % every === 0) pic.append(svg('text', { x: x + w / 2, y: H - 6, class: 'al-label', 'text-anchor': 'middle' }, labels[i]));
  });
  if (meanLine != null) {
    const y = zeroY - meanLine * scale;
    pic.append(svg('line', { x1: padL, x2: W - 2, y1: y, y2: y, class: 'al-mean' }), svg('text', { x: W - 4, y: y - 4, class: 'al-tick', 'text-anchor': 'end' }, `media ${fmt(meanLine, 3)}`));
  }
  return pic;
}

/**
 * Curvas sobre un eje x discreto o continuo. `series`: [{ points: [[x, y]…], cls }].
 * `markers`: [{ x, y, cls }]. Ejes con límites x0..x1 e y0..y1.
 */
export function lineChart(series, { x0, x1, y0, y1, height = 170, xTicks = [], yTicks = [], label = 'Gráfica', markers = [], xFmt = (v) => fmt(v), yFmt = (v) => fmt(v), dots = false } = {}) {
  const W = 560, H = height, padL = 40, padB = 22, padT = 10, padR = 8;
  const sx = (x) => padL + ((x - x0) / (x1 - x0)) * (W - padL - padR);
  const sy = (y) => padT + (1 - (y - y0) / (y1 - y0)) * (H - padT - padB);
  const pic = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'al-svg', role: 'img', 'aria-label': label });
  pic.append(svg('line', { x1: padL, x2: W - padR, y1: sy(y0), y2: sy(y0), class: 'al-axis' }), svg('line', { x1: padL, x2: padL, y1: padT, y2: sy(y0), class: 'al-axis' }));
  yTicks.forEach((t) => pic.append(svg('line', { x1: padL, x2: W - padR, y1: sy(t), y2: sy(t), class: 'al-grid' }), svg('text', { x: padL - 4, y: sy(t) + 3, class: 'al-tick', 'text-anchor': 'end' }, yFmt(t))));
  xTicks.forEach((t) => pic.append(svg('text', { x: sx(t), y: H - 6, class: 'al-tick', 'text-anchor': 'middle' }, xFmt(t))));
  series.forEach(({ points, cls = '' }) => {
    if (!points.length) return;
    pic.append(svg('polyline', { points: points.map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(' '), class: `al-line ${cls}` }));
    if (dots) points.forEach(([x, y]) => pic.append(svg('circle', { cx: sx(x), cy: sy(y), r: 3, class: `al-dot ${cls}` })));
  });
  markers.forEach(({ x, y, cls = '' }) => pic.append(svg('circle', { cx: sx(x), cy: sy(y), r: 5, class: `al-marker ${cls}` })));
  return pic;
}

/**
 * Mapa de calor de f(x, y) en [x0, x1] × [y0, y1], con un camino opcional (lista de [x, y])
 * y un punto actual. `onPick(x, y)` permite elegir un punto con el ratón.
 */
export function heatmap(f, { x0, x1, y0, y1, n = 36, vmin, vmax, path = [], point = null, label = 'Mapa de calor', onPick = null, xName = 'x', yName = 'y' }) {
  const W = 300, H = 300, pad = 26, cw = (W - pad) / n, ch = (H - pad) / n;
  const sx = (x) => pad + ((x - x0) / (x1 - x0)) * (W - pad);
  const sy = (y) => (1 - (y - y0) / (y1 - y0)) * (H - pad);
  const pic = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'al-svg al-heat', role: 'img', 'aria-label': label });
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const x = x0 + (i + 0.5) * (x1 - x0) / n, y = y0 + (j + 0.5) * (y1 - y0) / n;
      const t = Math.min(1, Math.max(0, (f(x, y) - vmin) / (vmax - vmin)));
      // De oscuro (coste bajo) a claro (coste alto): una sola tonalidad, legible en los dos temas.
      pic.append(svg('rect', { x: pad + i * cw, y: (n - 1 - j) * ch, width: cw, height: ch, class: 'al-cell', style: `fill-opacity:${(0.08 + 0.92 * (1 - t)).toFixed(3)}` }));
    }
  }
  pic.append(svg('text', { x: pad + (W - pad) / 2, y: H - 6, class: 'al-tick', 'text-anchor': 'middle' }, xName),
    svg('text', { x: 10, y: (H - pad) / 2, class: 'al-tick', 'text-anchor': 'middle', transform: `rotate(-90 10 ${(H - pad) / 2})` }, yName));
  // Une puntos consecutivos salvo cuando el camino «da la vuelta» por un borde (ángulos periódicos).
  for (let i = 1; i < path.length; i += 1) {
    const [ax, ay] = path[i - 1], [bx, by] = path[i];
    if (Math.abs(bx - ax) < (x1 - x0) / 3 && Math.abs(by - ay) < (y1 - y0) / 3) pic.append(svg('line', { x1: sx(ax), y1: sy(ay), x2: sx(bx), y2: sy(by), class: 'al-path' }));
  }
  path.forEach(([x, y]) => pic.append(svg('circle', { cx: sx(x), cy: sy(y), r: 2.2, class: 'al-path-dot' })));
  if (point) pic.append(svg('circle', { cx: sx(point[0]), cy: sy(point[1]), r: 6, class: 'al-marker' }));
  if (onPick) {
    pic.classList.add('click');
    pic.addEventListener('click', (e) => {
      const r = pic.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W, py = ((e.clientY - r.top) / r.height) * H;
      if (px < pad || py > H - pad) return;
      onPick(x0 + ((px - pad) / (W - pad)) * (x1 - x0), y0 + (1 - py / (H - pad)) * (y1 - y0));
    });
  }
  return pic;
}
