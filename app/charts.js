// Charts for Hearth & Ledger: small, dependency-free SVG charts drawn from
// the household's own figures. No canvas, no libraries, no network — the
// markup is built as strings and dropped into the page by app.js.

export function money(value) {
  return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(value) {
  if (value >= 1000) return '$' + (value / 1000).toFixed(1) + 'k';
  return '$' + Math.round(value);
}

// A donut of spending by category. `slices` is [{ label, value, color }].
// The centre shows the total; each slice gets a legend row underneath.
export function donutChart(slices, total) {
  const size = 200;
  const radius = 84;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const arcs = slices
    .filter((s) => s.value > 0)
    .map((s) => {
      const frac = s.value / total;
      const dash = frac * circumference;
      const gap = circumference - dash;
      const arc =
        `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${s.color}" ` +
        `stroke-width="30" stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}" ` +
        `stroke-dashoffset="${(-offset).toFixed(2)}" />`;
      offset += dash;
      return arc;
    })
    .join('');
  const legend = slices
    .filter((s) => s.value > 0)
    .map((s) => {
      const pct = Math.round((s.value / total) * 100);
      return (
        `<li><span class="dot" style="background:${s.color}"></span>` +
        `<span class="legend-label">${s.label}</span>` +
        `<span class="legend-value">${money(s.value)}</span>` +
        `<span class="legend-pct">${pct}%</span></li>`
      );
    })
    .join('');
  return (
    `<div class="donut-wrap">` +
    `<svg class="donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category, total ${money(total)}">` +
    `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#efe7d8" stroke-width="30" />` +
    arcs +
    `<text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-total">${moneyShort(total)}</text>` +
    `<text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-caption">spent in month</text>` +
    `</svg>` +
    `<ul class="legend">${legend}</ul>` +
    `</div>`
  );
}

// Grouped bars: income vs spending for each month in `months`
// ([{ label, income, spent }]). Drawn as SVG with value labels on top.
export function trendChart(months) {
  const width = 640;
  const height = 260;
  const padLeft = 52;
  const padBottom = 30;
  const padTop = 26;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spent))) * 1.08;
  const slot = plotW / months.length;
  const barW = Math.min(26, slot * 0.3);
  const y = (v) => padTop + plotH - (v / max) * plotH;
  const grid = [0.25, 0.5, 0.75, 1]
    .map((f) => {
      const gy = padTop + plotH - f * plotH;
      return (
        `<line x1="${padLeft}" y1="${gy.toFixed(1)}" x2="${width - 16}" y2="${gy.toFixed(1)}" class="grid-line" />` +
        `<text x="${padLeft - 8}" y="${(gy + 4).toFixed(1)}" text-anchor="end" class="axis-label">${moneyShort(max * f)}</text>`
      );
    })
    .join('');
  const bars = months
    .map((m, i) => {
      const cx = padLeft + slot * i + slot / 2;
      const incH = (m.income / max) * plotH;
      const spH = (m.spent / max) * plotH;
      return (
        `<rect x="${(cx - barW - 3).toFixed(1)}" y="${y(m.income).toFixed(1)}" width="${barW}" height="${incH.toFixed(1)}" rx="3" fill="#1f4d3a" />` +
        `<rect x="${(cx + 3).toFixed(1)}" y="${y(m.spent).toFixed(1)}" width="${barW}" height="${spH.toFixed(1)}" rx="3" fill="#c96f3f" />` +
        `<text x="${cx.toFixed(1)}" y="${(y(m.income) - 6).toFixed(1)}" text-anchor="middle" class="bar-label">${moneyShort(m.income)}</text>` +
        `<text x="${cx.toFixed(1)}" y="${(height - 8).toFixed(1)}" text-anchor="middle" class="axis-label">${m.label}</text>`
      );
    })
    .join('');
  return (
    `<svg class="trend" viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus spending, last six months">` +
    grid + bars +
    `<line x1="${padLeft}" y1="${padTop + plotH}" x2="${width - 16}" y2="${padTop + plotH}" class="axis-line" />` +
    `</svg>` +
    `<p class="chart-key"><span class="key-swatch income"></span> Income ` +
    `<span class="key-swatch spent"></span> Spending</p>`
  );
}

// A horizontal progress bar for a budget or a goal. `pct` is 0–100+;
// over 100 it turns red and the bar caps at full width.
export function progressBar(pct, over) {
  const shown = Math.min(pct, 100);
  const cls = over ? 'bar over' : 'bar';
  return (
    `<div class="${cls}" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100">` +
    `<span style="width:${shown.toFixed(1)}%"></span></div>`
  );
}
