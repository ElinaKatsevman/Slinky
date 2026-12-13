// Scoreboard storage in Cloud Firestore. Only { name, score, createdAt } is ever stored.
import { firebaseConfig } from './firebase-config.js';

const SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';
const TIMEOUT_MS = 8000;
let dbPromise = null;

export function isConfigured() {
  return Boolean(firebaseConfig && firebaseConfig.apiKey && !String(firebaseConfig.apiKey).startsWith('YOUR_')
    && firebaseConfig.projectId && !String(firebaseConfig.projectId).startsWith('YOUR_'));
}

function withTimeout(promise) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS)),
  ]);
}

// The SDK is loaded lazily, so a missing config or no network never breaks the game itself.
function getDb() {
  if (!isConfigured()) return Promise.reject(new Error('not-configured'));
  if (!dbPromise) {
    dbPromise = (async () => {
      const { initializeApp } = await import(SDK + 'firebase-app.js');
      const fs = await import(SDK + 'firebase-firestore.js');
      const app = initializeApp(firebaseConfig);
      return { db: fs.getFirestore(app), fs };
    })();
    dbPromise.catch(() => { dbPromise = null; });
  }
  return dbPromise;
}

/** Save one game's result. Returns the new document id. */
export async function saveScore(name, score) {
  const { db, fs } = await withTimeout(getDb());
  const ref = await withTimeout(fs.addDoc(fs.collection(db, 'scores'), {
    name,
    score,
    createdAt: fs.serverTimestamp(),
  }));
  return ref.id;
}

/** Top `n` scores, highest first. */
export async function getTopScores(n = 10) {
  const { db, fs } = await withTimeout(getDb());
  const q = fs.query(fs.collection(db, 'scores'), fs.orderBy('score', 'desc'), fs.limit(n));
  // From the server only: never show a local, not-yet-confirmed (possibly rejected) score.
  const snap = await withTimeout(fs.getDocsFromServer(q));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
