# CLAUDE.md

Standing instructions for AI coding agents working on **Slinky The Snake**.

## Project
A cute browser snake game (phone + PC) with a Firebase (Firestore) scoreboard.
Requirements and design live in `PRD.md`. Read it before changing behaviour, and update it when requirements change.

## Structure
- `public/`: everything that is deployed (HTML, CSS, `js/` modules). Firebase Hosting serves this folder.
- `firebase.json`, `firestore.rules`: Firebase Hosting + Firestore setup.
- `scripts/dev-server.mjs`: tiny local static server (no dependencies).

## Rules
- **Plain HTML/CSS/JS only.** ES modules, HTML5 Canvas, no frameworks, no build step, no npm dependencies in the game.
- **Privacy:** the only data collected from a player is their **name**. Never add other fields, analytics or tracking. Never remember the name on the device (no localStorage for names); the name field always starts empty.
- **Firestore data** is `{ name, score, createdAt }` in the `scores` collection. If you change this shape, update `firestore.rules`, `public/js/scores.js` and `PRD.md` together.
- **Phone + PC:** every feature must work with keyboard *and* touch. Check at desktop size and at 375×812 mobile.
- Render player names with `textContent`, never `innerHTML`.
- The game must keep working if Firebase is not configured or offline.
- Keep the Firebase SDK version pinned (exact version in `public/js/scores.js`).
- Keep files small and focused; shared drawing code goes in `snake-art.js` / `fruits.js`.

## Run locally
```
node scripts/dev-server.mjs
```
Then open http://localhost:5173. Add `?debug` to the URL to expose a read-only `window.__snake.debug()` for testing.

## Deploy
```
firebase deploy
```
(Deploys `public/` to Hosting and `firestore.rules` to Firestore.)

## Git
- Commit small, focused changes with clear messages.
- Never commit secrets or `.claude/settings.local.json`. (The Firebase web config in `firebase-config.js` is public by design and is fine to commit; security comes from `firestore.rules`.)
