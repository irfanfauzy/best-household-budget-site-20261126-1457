// Small SVG chart builders: a donut for spending by category and a bar
// chart for weekly spending. No library, no network — plain SVG strings.
import { formatShort } from './data.js';

export function donutChart(parts, size = 220) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r - 34;
  let angle = -Math.PI / 2;
  let paths = '';
  for (const p of parts) {
    if (p.value <= 0) continue;
    const frac = p.value / total;
    const a0 = angle, a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const large = frac > 0.5 ? 1 : 0;
    paths += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${cx} ${cy} Z" fill="${p.color}"><title>${p.label}: ${formatShort(p.value)}</title></path>`;
  }
  const hole = `<circle cx="${cx}" cy="${cy}" r="${inner}" fill="#fff"/><text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${formatShort(total)}</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">total belanja</text>`;
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Donat pengeluaran per kategori">${paths}${hole}</svg>`;
}

export function barChart(bars, { width = 560, height = 220, unit = 'Rp' } = {}) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  const padL = 8, padB = 26, padT = 22, bw = (width - padL * 2) / bars.length;
  let rects = '';
  bars.forEach((b, i) => {
    const h = Math.max(2, ((height - padB - padT) * b.value) / max);
    const x = padL + i * bw + bw * 0.18;
    const y = height - padB - h;
    rects += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${b.color || '#1565c0'}"><title>${b.label}: ${formatShort(b.value)}</title></rect>`;
    rects += `<text x="${(x + bw * 0.32).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" class="bar-value">${formatShort(b.value)}</text>`;
    rects += `<text x="${(x + bw * 0.32).toFixed(1)}" y="${(height - 8).toFixed(1)}" text-anchor="middle" class="bar-label">${b.label}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik batang ${unit}">${rects}</svg>`;
}

export function progressBar(pct, color) {
  const safe = Math.max(0, Math.min(100, pct));
  const cls = pct > 100 ? ' over' : pct > 85 ? ' warn' : '';
  return `<div class="bar${cls}" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${Math.min(100, safe)}%;background:${color}"></span></div>`;
}
