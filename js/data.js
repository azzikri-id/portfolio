/* Sumber data situs.
   - Firebase aktif  → baca dari Firestore (dikelola lewat admin.html)
   - Firebase belum disetup / gagal / lambat → pakai js/content.js
   Koleksi yang masih kosong di Firestore juga jatuh ke content.js,
   jadi situs tidak pernah tampil kosong sebelum data diimpor. */
import * as local from "./content.js";
import { getFirebase, withTimeout } from "./firebase.js";

export const COLLECTIONS = ["projects", "certificates", "education", "testimonials"];

const localContent = () => ({
  source: "local",
  profile: local.PROFILE,
  skills: local.SKILLS,
  projects: local.PROJECTS,
  certificates: local.CERTIFICATES,
  education: local.EDUCATION,
  testimonials: local.TESTIMONIALS,
});

async function fetchRemote({ db, fs }) {
  const list = async (name) => {
    const snap = await fs.getDocs(fs.query(fs.collection(db, name), fs.orderBy("order")));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((x) => x.published !== false);
  };
  const [profile, skills, ...cols] = await Promise.all([
    fs.getDoc(fs.doc(db, "settings", "profile")),
    fs.getDoc(fs.doc(db, "settings", "skills")),
    ...COLLECTIONS.map(list),
  ]);
  const out = { source: "firebase", profile: profile.data(), skills: skills.data()?.items };
  COLLECTIONS.forEach((name, i) => (out[name] = cols[i]));
  // slug proyek = id dokumen
  out.projects = out.projects.map((p) => ({ ...p, slug: p.id }));
  return out;
}

let pending = null;

/** Memuat seluruh konten situs (dipanggil sekali per halaman). */
export function loadContent({ timeout = 4000 } = {}) {
  pending ??= (async () => {
    const fallback = localContent();
    try {
      const fb = await getFirebase();
      if (!fb) return fallback;
      const remote = await withTimeout(fetchRemote(fb), timeout);
      const merged = { source: "firebase" };
      for (const key of Object.keys(fallback)) {
        if (key === "source") continue;
        const v = remote[key];
        const empty = v == null || (Array.isArray(v) && v.length === 0);
        merged[key] = empty ? fallback[key] : v;
      }
      return merged;
    } catch (err) {
      console.warn("[data] Firestore tidak tersedia, memakai content.js:", err.message);
      return fallback;
    }
  })();
  return pending;
}

/* ---------- Penghitung kunjungan ---------- */
export async function trackVisit() {
  try {
    const fb = await getFirebase();
    if (!fb) return null;
    const { db, fs } = fb;
    const ref = fs.doc(db, "stats", "site");
    let counted = false;
    try { counted = sessionStorage.getItem("aas-visit") === "1"; } catch {}
    if (!counted) {
      await fs.updateDoc(ref, { views: fs.increment(1) });
      try { sessionStorage.setItem("aas-visit", "1"); } catch {}
    }
    const snap = await fs.getDoc(ref);
    return snap.data()?.views ?? null;
  } catch (err) {
    console.warn("[data] penghitung kunjungan:", err.message);
    return null;
  }
}

/* ---------- Pesan dari form kontak ---------- */
export async function sendMessage({ name, email, message }) {
  const fb = await getFirebase();
  if (!fb) return false;
  const { db, fs } = fb;
  await fs.addDoc(fs.collection(db, "messages"), {
    name, email, message, read: false, createdAt: fs.serverTimestamp(),
  });
  return true;
}
