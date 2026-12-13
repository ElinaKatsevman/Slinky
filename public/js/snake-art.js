// Shared cute-snake drawing, used by both the intro animation and the game board.

export const SNAKE_COLORS = {
  body: '#4fbf63',
  belly: '#7ad98a',
  outline: '#2f8f45',
  cheek: 'rgba(255,120,150,0.55)',
};

/**
 * Draw a snake through `points` (head first) with body radius R.
 * angle: direction the head faces (radians). opts: { blink, tongue (0..1) }.
 */
export function drawSnake(ctx, points, R, angle, opts = {}) {
  if (!points.length) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const path = () => {
    ctx.beginPath();
    ctx.moveTo(points[points.length - 1].x, points[points.length - 1].y);
    for (let i = points.length - 2; i >= 0; i--) ctx.lineTo(points[i].x, points[i].y);
  };

  // outline, body, belly stripe
  if (points.length > 1) {
    path(); ctx.strokeStyle = SNAKE_COLORS.outline; ctx.lineWidth = R * 2 + 3; ctx.stroke();
    path(); ctx.strokeStyle = SNAKE_COLORS.body; ctx.lineWidth = R * 2; ctx.stroke();
    path(); ctx.strokeStyle = SNAKE_COLORS.belly; ctx.lineWidth = R * 0.7; ctx.stroke();
    // little spots on every other segment
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 2; i < points.length; i += 2) {
      ctx.beginPath();
      ctx.arc(points[i].x, points[i].y, R * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // head
  const h = points[0];
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const at = (fx, fy) => ({ x: h.x + fx * cos - fy * sin, y: h.y + fx * sin + fy * cos });
  const HR = R * 1.18;

  // tongue
  if (opts.tongue > 0) {
    const len = HR * 0.9 * opts.tongue;
    const base = at(HR * 0.85, 0);
    const tip = at(HR * 0.85 + len, 0);
    const f1 = at(HR * 0.85 + len + R * 0.3, -R * 0.22);
    const f2 = at(HR * 0.85 + len + R * 0.3, R * 0.22);
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = Math.max(1.5, R * 0.16);
    ctx.beginPath();
    ctx.moveTo(base.x, base.y); ctx.lineTo(tip.x, tip.y);
    ctx.moveTo(tip.x, tip.y); ctx.lineTo(f1.x, f1.y);
    ctx.moveTo(tip.x, tip.y); ctx.lineTo(f2.x, f2.y);
    ctx.stroke();
  }

  ctx.fillStyle = SNAKE_COLORS.outline;
  ctx.beginPath(); ctx.arc(h.x, h.y, HR + 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = SNAKE_COLORS.body;
  ctx.beginPath(); ctx.arc(h.x, h.y, HR, 0, Math.PI * 2); ctx.fill();

  // cheeks
  for (const side of [-1, 1]) {
    const c = at(HR * 0.2, side * HR * 0.72);
    ctx.fillStyle = SNAKE_COLORS.cheek;
    ctx.beginPath(); ctx.ellipse(c.x, c.y, R * 0.24, R * 0.16, angle, 0, Math.PI * 2); ctx.fill();
  }

  // eyes
  for (const side of [-1, 1]) {
    const e = at(HR * 0.32, side * HR * 0.42);
    if (opts.blink) {
      ctx.strokeStyle = '#1d2b22';
      ctx.lineWidth = Math.max(1.5, R * 0.14);
      ctx.beginPath();
      const a = at(HR * 0.32, side * HR * 0.42 - R * 0.25);
      const b = at(HR * 0.32, side * HR * 0.42 + R * 0.25);
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(e.x, e.y, R * 0.38, 0, Math.PI * 2); ctx.fill();
      const p = at(HR * 0.32 + R * 0.12, side * HR * 0.42);
      ctx.fillStyle = '#1d2b22';
      ctx.beginPath(); ctx.arc(p.x, p.y, R * 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(p.x - R * 0.07, p.y - R * 0.08, R * 0.08, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}
