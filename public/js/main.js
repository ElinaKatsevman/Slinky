// Screen flow: opening page → game → scoreboard.
import { startIntro, stopIntro } from './intro.js';
import { createGame } from './game.js';
import { saveScore, getTopScores, isConfigured } from './scores.js';

const $ = (id) => document.getElementById(id);

const nameInput = $('name');
const playBtn = $('play-btn');
let playerName = '';

// ---------- name (the only thing we collect) ----------
const cleanName = (s) => s.replace(/\s+/g, ' ').trim().slice(0, 16);

nameInput.value = ''; // always start empty; names are never remembered on the device
const validate = () => { playBtn.disabled = cleanName(nameInput.value).length === 0; };
nameInput.addEventListener('input', validate);
validate();

$('start-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = cleanName(nameInput.value);
  if (!name) return;
  playerName = name;
  nameInput.blur();
  startGame();
});

// ---------- screens ----------
function showScreen(id) {
  for (const s of document.querySelectorAll('.screen')) s.classList.toggle('active', s.id === id);
  document.body.classList.toggle('playing', id === 'game');
  if (id === 'start') startIntro($('intro-canvas')); else stopIntro();
  window.scrollTo(0, 0);
}

const game = createGame(
  {
    canvas: $('board'),
    wrap: $('board-wrap'),
    scoreEl: $('score'),
    pauseBtn: $('pause-btn'),
    dpad: $('dpad'),
  },
  { onGameOver: (score) => showScores(score) },
);

if (new URLSearchParams(location.search).has('debug')) window.__snake = game;

function startGame() {
  $('hud-name').textContent = playerName;
  showScreen('game');
  game.start();
}

// ---------- scoreboard ----------
async function showScores(score) {
  game.stop();
  showScreen('scores');
  $('final-name').textContent = playerName;
  $('final-score').textContent = String(score);
  const status = $('scores-status');
  const table = $('scores-table');
  table.hidden = true;

  if (!isConfigured()) {
    status.textContent = 'Scoreboard unavailable (Firebase is not connected yet).';
    return;
  }

  status.textContent = 'Saving your score…';
  let myId = null;
  try {
    myId = await saveScore(playerName, score);
  } catch (err) {
    console.warn('Could not save score:', err);
  }

  status.textContent = 'Loading top players…';
  try {
    const top = await getTopScores(10);
    renderTable(top, myId);
    const inTop = myId && top.some((r) => r.id === myId);
    status.textContent = !myId ? "Couldn't save your score, but here are the top players."
      : inTop ? 'You made the top 10! 🎉' : 'Not in the top 10 yet. Keep snacking!';
  } catch (err) {
    console.warn('Could not load scores:', err);
    status.textContent = 'Scoreboard unavailable right now. Check your connection.';
  }
}

function renderTable(rows, myId) {
  const body = $('scores-body');
  body.replaceChildren();
  rows.forEach((r, i) => {
    const tr = document.createElement('tr');
    if (r.id === myId) tr.className = 'me';
    for (const val of [i + 1, r.name, r.score]) {
      const td = document.createElement('td');
      td.textContent = String(val); // textContent: names are never treated as HTML
      tr.appendChild(td);
    }
    body.appendChild(tr);
  });
  $('scores-table').hidden = rows.length === 0;
}

$('again-btn').addEventListener('click', startGame);
$('home-btn').addEventListener('click', () => {
  nameInput.value = '';
  playerName = '';
  validate();
  showScreen('start');
});

showScreen('start');
