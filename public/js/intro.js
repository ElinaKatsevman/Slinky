// Cute snake slithering across the opening page, eating fruit and growing.
import { drawSnake } from './snake-art.js';
import { drawFruit, pickFruitType } from './fruits.js';

const SPACING = 10;     // px between body points along x
const SPEED = 0.07;     // px per ms
const R = 11;           // body radius
const START_LEN = 6;

let raf = 0;
let canvas, ctx, W = 0, H = 0;
let headX, length, fruit, noms, last, blinkUntil, nextBlink;

const waveY = (x) => H / 2 + Math.sin(x * 0.035) * (H * 0.18);

function resize() {
  const dpr = window.devicePixelRatio || 1;
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function placeFruit(minX) {
  const x = minX + 60 + Math.random() * 90;
  fruit = x < W - 20 ? { x, type: pickFruitType(fruit && fruit.type) } : null;
}

function reset() {
  headX = -R * 2;
  length = START_LEN;
  fruit = null;
  placeFruit(W * 0.15);
}

function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  headX += dt * SPEED;

  if (headX - length * SPACING > W + R * 2) reset();

  if (fruit && headX >= fruit.x - R * 0.5) {
    noms.push({ x: fruit.x, y: waveY(fruit.x) - 18, born: now });
    length += 2;
    placeFruit(headX);
  }
  if (now > nextBlink) { blinkUntil = now + 140; nextBlink = now + 2200 + Math.random() * 2200; }

  draw(now);
  raf = requestAnimationFrame(frame);
}

function draw(now) {
  ctx.clearRect(0, 0, W, H);

  if (fruit) {
    const bob = Math.sin(now * 0.005) * 3;
    drawFruit(ctx, fruit.type, fruit.x, waveY(fruit.x) + bob, 12);
  }

  const points = [];
  for (let i = 0; i <= length; i++) {
    const x = headX - i * SPACING;
    points.push({ x, y: waveY(x) });
  }
  const angle = Math.atan2(waveY(headX + 1) - waveY(headX), 1);
  const tPhase = (now % 1600) / 1600;
  const tongue = tPhase < 0.2 ? Math.sin((tPhase / 0.2) * Math.PI) : 0;
  drawSnake(ctx, points, R, angle, { blink: now < blinkUntil, tongue });

  // "nom!" bubbles
  noms = noms.filter((n) => now - n.born < 700);
  ctx.textAlign = 'center';
  ctx.font = '700 16px Fredoka, system-ui, sans-serif';
  for (const n of noms) {
    const t = (now - n.born) / 700;
    ctx.fillStyle = `rgba(230,57,70,${1 - t})`;
    ctx.fillText('nom!', n.x, n.y - t * 20);
  }
}

export function startIntro(el) {
  canvas = el;
  ctx = canvas.getContext('2d');
  resize();
  window.addEventListener('resize', resize);
  noms = [];
  nextBlink = 0;
  blinkUntil = 0;
  reset();

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    headX = W * 0.65;
    fruit = { x: W * 0.85, type: 'apple' };
    draw(1);
    return;
  }
  last = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(frame);
}

export function stopIntro() {
  cancelAnimationFrame(raf);
  raf = 0;
  window.removeEventListener('resize', resize);
}
