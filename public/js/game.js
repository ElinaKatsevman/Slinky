// Snake game: state, loop, collisions, input (keyboard, swipe, D-pad) and rendering.
import { drawSnake } from './snake-art.js';
import { drawFruit, pickFruitType } from './fruits.js';

export const GRID = 20;
const MAX_SIZE = 480;
const BASE_TICK = 200;   // ms per move at the start (5 moves/s), gentle for beginners
const SPEEDUP = 8;       // ms faster every 5 fruits
const MIN_TICK = 75;     // top speed
const READY_MS = 900;
const OVER_DELAY = 1300; // pause on "Game over" before the scoreboard

const DIRS = {
  up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 },
};
const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
};

/**
 * els: { canvas, wrap, scoreEl, pauseBtn, dpad }
 * hooks: { onScore(score), onGameOver(score) }
 */
export function createGame(els, hooks) {
  const { canvas, wrap, scoreEl, pauseBtn, dpad } = els;
  const ctx = canvas.getContext('2d');

  let size = 0, cell = 0;
  let snake, dir, queue, fruit, score, state, acc, last, stateAt, won;
  let raf = 0, active = false, overTimer = 0;

  // ---------- sizing ----------
  function resize() {
    const avail = Math.min(wrap.clientWidth, wrap.clientHeight, MAX_SIZE);
    const s = Math.max(GRID * 10, Math.floor(avail / GRID) * GRID);
    const dpr = window.devicePixelRatio || 1;
    size = s;
    cell = s / GRID;
    canvas.style.width = canvas.style.height = s + 'px';
    canvas.width = Math.round(s * dpr);
    canvas.height = Math.round(s * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (active && snake) render(performance.now());
  }

  // ---------- state ----------
  function reset() {
    const mid = Math.floor(GRID / 2);
    snake = [{ x: mid, y: mid }, { x: mid - 1, y: mid }, { x: mid - 2, y: mid }];
    dir = DIRS.right;
    queue = [];
    score = 0;
    won = false;
    fruit = null;
    spawnFruit();
    setState('ready');
    scoreEl.textContent = '0';
  }

  function setState(s) {
    state = s;
    stateAt = performance.now();
    pauseBtn.textContent = s === 'paused' ? '▶' : '⏸';
    pauseBtn.setAttribute('aria-label', s === 'paused' ? 'Resume' : 'Pause');
  }

  function spawnFruit() {
    const taken = new Set(snake.map((p) => p.y * GRID + p.x));
    const free = [];
    for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
      if (!taken.has(y * GRID + x)) free.push({ x, y });
    }
    if (!free.length) { fruit = null; return false; }
    const spot = free[Math.floor(Math.random() * free.length)];
    fruit = { ...spot, type: pickFruitType(fruit && fruit.type) };
    return true;
  }

  function tickMs() {
    return Math.max(MIN_TICK, BASE_TICK - Math.floor(score / 5) * SPEEDUP);
  }

  function step() {
    if (queue.length) dir = queue.shift();
    const head = snake[0];
    const nh = { x: head.x + dir.x, y: head.y + dir.y };

    if (nh.x < 0 || nh.y < 0 || nh.x >= GRID || nh.y >= GRID) return gameOver();
    const eating = fruit && nh.x === fruit.x && nh.y === fruit.y;
    const body = eating ? snake : snake.slice(0, -1);
    if (body.some((p) => p.x === nh.x && p.y === nh.y)) return gameOver();

    snake.unshift(nh);
    if (eating) {
      score++;
      scoreEl.textContent = String(score);
      hooks.onScore && hooks.onScore(score);
      if (!spawnFruit()) { won = true; return gameOver(); }
    } else {
      snake.pop();
    }
  }

  function gameOver() {
    setState('over');
    clearTimeout(overTimer);
    overTimer = setTimeout(() => { if (active) hooks.onGameOver(score, won); }, OVER_DELAY);
  }

  // ---------- loop ----------
  function frame(now) {
    if (!active) return;
    const dt = Math.min(250, now - last);
    last = now;
    if (state === 'ready' && now - stateAt >= READY_MS) { setState('playing'); acc = 0; }
    if (state === 'playing') {
      acc += dt;
      let t = tickMs();
      while (acc >= t && state === 'playing') { acc -= t; step(); t = tickMs(); }
    }
    render(now);
    raf = requestAnimationFrame(frame);
  }

  // ---------- rendering ----------
  function render(now) {
    ctx.clearRect(0, 0, size, size);
    for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#bfe8a3' : '#cdf0b5';
      ctx.fillRect(x * cell, y * cell, cell, cell);
    }

    if (fruit) {
      const bob = Math.sin(now * 0.006) * cell * 0.05;
      drawFruit(ctx, fruit.type, (fruit.x + 0.5) * cell, (fruit.y + 0.5) * cell + bob, cell * 0.42);
    }

    const pts = snake.map((p) => ({ x: (p.x + 0.5) * cell, y: (p.y + 0.5) * cell }));
    const angle = Math.atan2(dir.y, dir.x);
    const blink = (now % 3200) < 140;
    const tPhase = (now % 1800) / 1800;
    const tongue = state === 'playing' && tPhase < 0.18 ? Math.sin((tPhase / 0.18) * Math.PI) : 0;
    drawSnake(ctx, pts, cell * 0.38, angle, { blink: blink || state === 'over', tongue });

    if (state === 'ready') overlay('Ready?', 'Get set…');
    else if (state === 'paused') overlay('Paused', isTouch() ? 'Tap the board or ▶ to resume' : 'Press Space to resume');
    else if (state === 'over') overlay(won ? 'You win! 🎉' : 'Game over', `Score: ${score}`);
  }

  function overlay(title, sub) {
    ctx.fillStyle = 'rgba(32, 64, 40, 0.45)';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(size * 0.1)}px Fredoka, system-ui, sans-serif`;
    ctx.fillText(title, size / 2, size / 2 - size * 0.04);
    ctx.font = `500 ${Math.round(size * 0.045)}px Fredoka, system-ui, sans-serif`;
    ctx.fillText(sub, size / 2, size / 2 + size * 0.07);
  }

  // ---------- input ----------
  const isTouch = () => window.matchMedia('(pointer: coarse)').matches;

  function turn(name) {
    if (!active || state === 'over' || state === 'paused') return;
    const d = DIRS[name];
    const lastDir = queue.length ? queue[queue.length - 1] : dir;
    if (d === lastDir || (d.x === -lastDir.x && d.y === -lastDir.y)) return;
    if (queue.length < 2) queue.push(d);
  }

  function togglePause() {
    if (!active) return;
    if (state === 'playing' || state === 'ready') setState('paused');
    else if (state === 'paused') { setState('playing'); acc = 0; }
  }

  function onKey(e) {
    if (!active) return;
    if (KEYMAP[e.code]) { e.preventDefault(); turn(KEYMAP[e.code]); }
    else if (e.code === 'Space' || e.code === 'KeyP') { e.preventDefault(); togglePause(); }
  }

  let swipe = null;
  function onPointerDown(e) {
    if (!active) return;
    if (state === 'paused') { togglePause(); return; }
    swipe = { x: e.clientX, y: e.clientY, id: e.pointerId };
  }
  function onPointerMove(e) {
    if (!swipe || e.pointerId !== swipe.id) return;
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    swipe.x = e.clientX; swipe.y = e.clientY;
  }
  function onPointerUp() { swipe = null; }

  window.addEventListener('keydown', onKey);
  wrap.addEventListener('pointerdown', onPointerDown);
  wrap.addEventListener('pointermove', onPointerMove);
  wrap.addEventListener('pointerup', onPointerUp);
  wrap.addEventListener('pointercancel', onPointerUp);
  dpad.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('[data-dir]');
    if (!btn) return;
    e.preventDefault();
    turn(btn.dataset.dir);
  });
  pauseBtn.addEventListener('click', togglePause);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && active && (state === 'playing' || state === 'ready')) setState('paused');
  });
  window.addEventListener('resize', resize);

  // ---------- public API ----------
  return {
    start() {
      active = true;
      reset();
      resize();
      last = performance.now();
      acc = 0;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    },
    stop() {
      active = false;
      clearTimeout(overTimer);
      cancelAnimationFrame(raf);
    },
    resize,
    /** Read-only snapshot, used for testing. */
    debug: () => ({ snake: snake.map((p) => ({ ...p })), dir: { ...dir }, fruit: fruit && { ...fruit }, score, state }),
  };
}
