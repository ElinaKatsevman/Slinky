# Slinky 🐍
Guide Slinky across an orchard to munch on illustrated fruits in this lightweight browser Snake game.

**Slinky The Snake** is a cute snake game for phone and PC. Eat randomly spawning fruit (apples, strawberries, bananas, watermelons and cherries), grow longer, and get onto the shared scoreboard.

- **Opening page**: short instructions, an animated snake, and a name field (the only thing a player enters).
- **Game**: 20 × 20 grid, keyboard (arrows / WASD) on PC, swipe or on-screen arrows on phones.
- **Scoreboard**: top 10 players, stored in Firebase Cloud Firestore.

Full requirements: [PRD.md](PRD.md). Agent guidelines: [CLAUDE.md](CLAUDE.md).

## Project structure
```
public/              game files (deployed)
  index.html
  style.css
  js/                game modules + firebase-config.js
scripts/dev-server.mjs   local server for development
firebase.json        Firebase Hosting + Firestore settings
firestore.rules      Firestore security rules
PRD.md               product requirements
CLAUDE.md            instructions for AI agents
```

## Run locally
Requires [Node.js](https://nodejs.org) (LTS).
```
node scripts/dev-server.mjs
```
Open http://localhost:5173.

## Firebase
1. Put your web app config in `public/js/firebase-config.js`.
2. Install the CLI once: `npm install -g firebase-tools@13` (version 13 works with Node 18), then `firebase login`.
3. The project is already linked in `.firebaserc` (slinky-c574b).
4. Deploy rules and the game: `firebase deploy`.

The game is then live at `https://<your-project-id>.web.app`.

Scores are stored in the `scores` collection as `{ name, score, createdAt }`. Without login, someone could post a fake score; App Check can be added later.

## Tech
Plain HTML, CSS and JavaScript (ES modules) with HTML5 Canvas. Firebase JS SDK v10 from Google's CDN. No build step.
