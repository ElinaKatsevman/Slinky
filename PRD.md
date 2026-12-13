# PRD: Slinky The Snake

## 1. Overview
Slinky The Snake is a cute, grid-based snake game that runs in the browser on both phones and computers.
A fruit appears at a random empty spot on the grid; the snake grows by one segment every time it eats one.
Players enter only their name, and their scores are saved to a shared online scoreboard (Firebase).

## 2. Goals
- A fun, polished snake game that anyone can open from a link, on phone or PC, with nothing to install.
- A shared scoreboard so players can compete.
- Collect as little player data as possible: **the player's name only**.

### Non-goals (for now)
- User accounts / login, multiplayer, sound, levels or obstacles.

## 3. Users
Casual players (e.g. classmates, friends) playing on a phone (touch) or a computer (keyboard).

## 4. User flow
`Opening page` → (enter name, Play) → `Game` → (game over) → `Scoreboard` → `Play again` (same player) or `Home` (name cleared, for the next player).

## 5. Functional requirements

### 5.1 Opening page
- Game title and a cute animated snake that slithers, blinks, flicks its tongue, eats a fruit ("nom!") and grows.
- 3–4 short instructions, matched to the device (keyboard on PC, swipe / arrow buttons on phone).
- **Name field**: the only input. Trimmed, 1–16 characters. Always starts **empty** (names are never remembered on the device). Play is disabled until a valid name is entered; Enter starts the game.
- Respects "reduce motion": shows a still snake instead of the animation.

### 5.2 Game
- 20 × 20 grid. The snake starts with 3 segments in the middle, moving right.
- Starts slow and beginner-friendly: 5 steps per second (200 ms per step). Every 5 fruits it gets 8 ms faster, up to a top speed of 75 ms per step (about 13 per second).
- **Fruit spawn**: a random *empty* cell (never on the snake). If no empty cell is left, the player wins.
- **Fruit type**: chosen at random each spawn from apple, strawberry, banana, watermelon and cherries, never the same type twice in a row. Fruits are drawn on the canvas (no image files).
- **Eating**: +1 score and the snake grows by one segment.
- **Game over**: hitting a wall or the snake's own body.
- Reversing straight back into itself is ignored; up to 2 quick turns are queued so fast inputs are not lost.
- Short "Ready?" moment before the snake starts; "Game over" overlay before the scoreboard.

### 5.3 Controls
| | PC | Phone |
|---|---|---|
| Steer | Arrow keys or W A S D | Swipe on the board, or on-screen arrow pad |
| Pause | Space or P, or the ⏸ button | ⏸ button; tap the board to resume |
- The game pauses automatically when the tab / app goes to the background.
- On phones the page must not scroll or zoom while playing.

### 5.4 Layout
- Works from small phones (320 px wide) to desktop. The board is square, as big as fits (max 480 px), sharp on high-DPI screens.
- Phone in landscape: the arrow pad sits next to the board.

### 5.5 Scoreboard
- Shows "*Name*, you scored *N*!", then the top 10 scores (rank, name, score), with the player's new entry highlighted.
- Tells the player if they made the top 10.
- If Firebase is not configured or the network fails, shows a friendly "Scoreboard unavailable" message; the game itself must keep working.
- Buttons: Play again, Home.

## 6. Data (Cloud Firestore)
Collection `scores`, one document per finished game:

| Field | Type | Rules |
|---|---|---|
| `name` | string | 1–16 characters |
| `score` | integer | 0–400 |
| `createdAt` | timestamp | set by the server |

- Top 10 query: order by `score` descending, limit 10.
- Security rules (`firestore.rules`): anyone can read; create only with exactly these fields and valid values; no updates or deletes.
- Known limitation: without login, someone could post a fake score. Possible future fix: Firebase App Check or Anonymous Auth.

## 7. Technical design
- Plain HTML, CSS and JavaScript (ES modules), HTML5 Canvas. No build step, no frameworks.
- Firebase JS SDK (v10, modular) loaded from Google's CDN, only when the scoreboard is needed.
- Hosted with Firebase Hosting from the `public/` folder.

| File | Purpose |
|---|---|
| `public/index.html` | The three screens |
| `public/style.css` | Look and responsive layout |
| `public/js/main.js` | Screen flow, name input, scoreboard |
| `public/js/intro.js` | Opening-page animation |
| `public/js/game.js` | Game logic, controls, rendering |
| `public/js/fruits.js` | Fruit drawings and random type picker |
| `public/js/snake-art.js` | Shared snake drawing |
| `public/js/scores.js` | Save / load scores in Firestore |
| `public/js/firebase-config.js` | Firebase project config |

## 8. Acceptance criteria
- [x] Opening page with instructions, animated snake, name-only input that always starts empty.
- [x] Fruit always spawns on an empty cell; type changes every spawn; all 5 types appear.
- [x] Eating adds exactly one segment and one point.
- [x] Walls and self-collision end the game; reverse input is ignored.
- [x] Playable with keyboard on PC and with swipe / arrow pad on a phone, without page scrolling.
- [x] Scoreboard falls back gracefully without Firebase.
- [ ] Scores are saved to and loaded from the real Firebase project.
- [ ] Game deployed to Firebase Hosting and tested on a real phone.

## 9. Future ideas
- Sound effects and a mute button.
- Wrap-around walls mode.
- Daily / weekly scoreboards.
- App Check to block fake scores.
