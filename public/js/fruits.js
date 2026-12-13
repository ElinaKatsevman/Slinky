// Illustrated fruits, drawn with canvas paths (no image files).
// Every draw function has the signature (ctx, cx, cy, r): centre and radius of the fruit.

export const FRUIT_TYPES = ['apple', 'strawberry', 'banana', 'watermelon', 'cherries'];

/** Random fruit type, never the same as `prev`. */
export function pickFruitType(prev) {
  const options = FRUIT_TYPES.filter((t) => t !== prev);
  return options[Math.floor(Math.random() * options.length)];
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, rot, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function shine(ctx, x, y, rx, ry, rot) {
  ellipse(ctx, x, y, rx, ry, rot, 'rgba(255,255,255,0.6)');
}

function apple(ctx, cx, cy, r) {
  line(ctx, cx, cy - r * 0.4, cx + r * 0.12, cy - r * 0.88, r * 0.14, '#6b4423');
  circle(ctx, cx - r * 0.3, cy + r * 0.1, r * 0.62, '#e8413c');
  circle(ctx, cx + r * 0.3, cy + r * 0.1, r * 0.62, '#e8413c');
  ellipse(ctx, cx + r * 0.36, cy - r * 0.74, r * 0.3, r * 0.13, -0.5, '#4caf50');
  shine(ctx, cx - r * 0.45, cy - r * 0.08, r * 0.11, r * 0.22, 0.4);
}

function strawberry(ctx, cx, cy, r) {
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.moveTo(cx, cy + r * 0.92);
  ctx.bezierCurveTo(cx - r * 1.05, cy + r * 0.2, cx - r * 0.9, cy - r * 0.7, cx, cy - r * 0.48);
  ctx.bezierCurveTo(cx + r * 0.9, cy - r * 0.7, cx + r * 1.05, cy + r * 0.2, cx, cy + r * 0.92);
  ctx.fill();
  const seeds = [[-0.4, -0.18], [0, -0.22], [0.4, -0.18], [-0.22, 0.12], [0.22, 0.12], [0, 0.42], [-0.38, 0.32 - 0.25], [0.38, 0.07]];
  for (const [dx, dy] of seeds) ellipse(ctx, cx + dx * r, cy + dy * r, r * 0.05, r * 0.08, 0, '#ffd166');
  for (let i = -2; i <= 2; i++) {
    ellipse(ctx, cx + i * r * 0.17, cy - r * 0.56, r * 0.2, r * 0.09, i * 0.45, '#3a9d3f');
  }
  line(ctx, cx, cy - r * 0.6, cx + r * 0.05, cy - r * 0.86, r * 0.1, '#3a7d2c');
  shine(ctx, cx - r * 0.4, cy - r * 0.05, r * 0.08, r * 0.17, 0.5);
}

function banana(ctx, cx, cy, r) {
  const lx = cx - r * 0.9, ly = cy - r * 0.35;
  const rx = cx + r * 0.85, ry = cy - r * 0.55;
  ctx.fillStyle = '#ffd23f';
  ctx.strokeStyle = '#d9a400';
  ctx.lineWidth = Math.max(1, r * 0.06);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.quadraticCurveTo(cx, cy + r * 1.25, rx, ry);
  ctx.quadraticCurveTo(cx - r * 0.05, cy + r * 0.35, lx, ly);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  line(ctx, rx, ry, rx + r * 0.1, ry - r * 0.18, r * 0.12, '#7a5a1e');
  circle(ctx, lx, ly, r * 0.07, '#5a3d12');
  shine(ctx, cx - r * 0.1, cy + r * 0.28, r * 0.25, r * 0.05, -0.15);
}

function watermelon(ctx, cx, cy, r) {
  const oy = cy - r * 0.2;
  const slice = (radius, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, oy, radius, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  };
  slice(r * 0.98, '#2a9d4b');
  slice(r * 0.84, '#d8f3a8');
  slice(r * 0.74, '#ff4d6d');
  const seeds = [[-0.38, 0.12], [0, 0.32], [0.38, 0.12], [-0.16, 0.06], [0.16, 0.06], [0, 0.55 - 0.05]];
  for (const [dx, dy] of seeds) ellipse(ctx, cx + dx * r, oy + dy * r, r * 0.045, r * 0.085, dx * 0.6, '#2b2118');
}

function cherries(ctx, cx, cy, r) {
  const top = [cx + r * 0.12, cy - r * 0.82];
  const a = [cx - r * 0.38, cy + r * 0.42];
  const b = [cx + r * 0.4, cy + r * 0.3];
  ctx.strokeStyle = '#3a7d2c';
  ctx.lineWidth = r * 0.09;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(a[0], a[1] - r * 0.35);
  ctx.quadraticCurveTo(cx - r * 0.3, cy - r * 0.5, top[0], top[1]);
  ctx.moveTo(b[0], b[1] - r * 0.35);
  ctx.quadraticCurveTo(cx + r * 0.35, cy - r * 0.35, top[0], top[1]);
  ctx.stroke();
  ellipse(ctx, top[0] + r * 0.28, top[1] + r * 0.04, r * 0.26, r * 0.11, 0.3, '#4caf50');
  circle(ctx, a[0], a[1], r * 0.4, '#c1121f');
  circle(ctx, b[0], b[1], r * 0.4, '#d62828');
  shine(ctx, a[0] - r * 0.14, a[1] - r * 0.14, r * 0.07, r * 0.12, 0.6);
  shine(ctx, b[0] - r * 0.14, b[1] - r * 0.14, r * 0.07, r * 0.12, 0.6);
}

const DRAWERS = { apple, strawberry, banana, watermelon, cherries };

/** Draw a fruit of `type` centred at (cx, cy) with radius r. */
export function drawFruit(ctx, type, cx, cy, r) {
  ctx.save();
  // soft shadow
  ellipse(ctx, cx, cy + r * 0.95, r * 0.6, r * 0.14, 0, 'rgba(0,0,0,0.12)');
  (DRAWERS[type] || apple)(ctx, cx, cy, r);
  ctx.restore();
}
