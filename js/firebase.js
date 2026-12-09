/* Loader Firebase (SDK modular dari CDN resmi gstatic).
   Hanya dimuat kalau firebase-config.js sudah diisi, jadi situs tetap ringan & jalan tanpa Firebase. */
import { firebaseConfig } from "./firebase-config.js";

const SDK = "https://www.gstatic.com/firebasejs/13.4.0";

export const firebaseEnabled = Boolean(firebaseConfig?.projectId);

let cached = null;

/**
 * @param {{ withAuth?: boolean }} opts  withAuth=true untuk halaman admin (login Google)
 * @returns {Promise<null | { app, db, fs, auth?, authMod? }>}
 */
export async function getFirebase({ withAuth = false } = {}) {
  if (!firebaseEnabled) return null;
  if (cached && (!withAuth || cached.auth)) return cached;

  const [{ initializeApp, getApps }, fs] = await Promise.all([
    import(`${SDK}/firebase-app.js`),
    import(`${SDK}/firebase-firestore-lite.js`),
  ]);
  const app = getApps()[0] || initializeApp(firebaseConfig);

  let auth, authMod;
  if (withAuth) {
    // Auth harus diinisialisasi sebelum Firestore agar request membawa token login
    authMod = await import(`${SDK}/firebase-auth.js`);
    auth = authMod.getAuth(app);
  }
  const db = fs.getFirestore(app);
  cached = { app, db, fs, auth, authMod };
  return cached;
}

export const withTimeout = (promise, ms) =>
  Promise.race([promise, new Promise((_, rej) => setTimeout(() => rej(new Error(`timeout ${ms}ms`)), ms))]);
