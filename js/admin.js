/* Panel admin: login Google → kelola isi Firestore. */
import { getFirebase, firebaseEnabled } from "./firebase.js";
import { firebaseConfig } from "./firebase-config.js";
import { esc } from "./render.js";
import * as local from "./content.js";

const $ = (s, el = document) => el.querySelector(s);
const show = (id) => ["viewNoConfig", "viewLogin", "viewDenied", "viewApp"].forEach((v) => ($(`#${v}`).hidden = v !== id));

let toastTimer;
function toast(msg, type = "ok") {
  const t = $("#toast");
  t.textContent = msg;
  t.dataset.type = type;
  t.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("is-on"), 3200);
}

/* =====================================================================
   SKEMA FORM — mendefinisikan field tiap koleksi
   type: text | textarea | number | checkbox | url | csv | lines | pairs | colors
   ===================================================================== */
const SCHEMAS = {
  projects: {
    label: "Proyek", idKey: "slug", newLabel: "Tambah proyek",
    title: (d) => d.title, sub: (d) => `${d.year || "—"} · urutan ${d.order ?? "—"}${d.published === false ? " · draft" : ""}${d.caseStudy ? " · case study" : ""}`,
    fields: [
      { k: "slug", label: "Slug (dipakai di URL)", type: "text", idOnly: true, required: true, hint: "huruf kecil & tanda hubung, mis. aplikasi-kasir" },
      { k: "title", label: "Judul", type: "text", required: true },
      { k: "summary", label: "Ringkasan (tampil di kartu)", type: "textarea", rows: 3 },
      { k: "year", label: "Tahun", type: "text", half: true },
      { k: "order", label: "Urutan tampil", type: "number", half: true, hint: "angka kecil tampil duluan" },
      { k: "role", label: "Peran kamu", type: "text" },
      { k: "tags", label: "Stack / tag", type: "csv", hint: "pisahkan dengan koma" },
      { k: "colors", label: "Warna gradient (jika belum ada gambar)", type: "colors" },
      { k: "image", label: "Gambar", type: "text", hint: "path di repo (assets/projects/nama.webp) atau URL https://" },
      { k: "demo", label: "Link live demo", type: "url", half: true },
      { k: "repo", label: "Link GitHub", type: "url", half: true },
      { k: "published", label: "Tampilkan di situs", type: "checkbox", default: true },
    ],
    group: {
      k: "caseStudy", label: "Halaman case study",
      hint: "Kalau dimatikan, kartu langsung membuka link demo/GitHub.",
      fields: [
        { k: "problem", label: "Tantangan / masalah", type: "textarea", rows: 3 },
        { k: "goals", label: "Tujuan", type: "lines", hint: "satu tujuan per baris" },
        { k: "process", label: "Proses", type: "pairs", keys: ["title", "text"], rows: 4, hint: "satu langkah per baris →  Judul | penjelasan" },
        { k: "ai", label: "Bagian yang dibantu AI", type: "lines", hint: "satu poin per baris" },
        { k: "me", label: "Keputusan & kendali kamu", type: "lines", hint: "satu poin per baris" },
        { k: "results", label: "Hasil (angka)", type: "pairs", keys: ["value", "label"], hint: "satu per baris →  nilai | label   mis.  120 | pengguna aktif" },
      ],
    },
  },
  certificates: {
    label: "Sertifikat", newLabel: "Tambah sertifikat",
    title: (d) => d.title, sub: (d) => `${d.issuer || ""} · ${d.year || ""}`,
    fields: [
      { k: "title", label: "Nama sertifikat", type: "text", required: true },
      { k: "issuer", label: "Penerbit", type: "text", half: true },
      { k: "year", label: "Tahun", type: "text", half: true },
      { k: "url", label: "Link kredensial", type: "url" },
      { k: "order", label: "Urutan tampil", type: "number" },
    ],
  },
  education: {
    label: "Pendidikan", newLabel: "Tambah pendidikan",
    title: (d) => d.title, sub: (d) => `${d.place || ""} · ${d.period || ""}`,
    fields: [
      { k: "title", label: "Jenjang & jurusan", type: "text", required: true, hint: "mis. S1 Informatika" },
      { k: "place", label: "Institusi", type: "text" },
      { k: "period", label: "Periode", type: "text", half: true, hint: "mis. 2024 — Sekarang" },
      { k: "order", label: "Urutan tampil", type: "number", half: true },
      { k: "note", label: "Catatan", type: "textarea", rows: 2, hint: "IPK, fokus studi, organisasi (opsional)" },
    ],
  },
  testimonials: {
    label: "Testimoni", newLabel: "Tambah testimoni",
    title: (d) => d.name, sub: (d) => d.role || "",
    fields: [
      { k: "quote", label: "Kutipan", type: "textarea", rows: 4, required: true },
      { k: "name", label: "Nama", type: "text", half: true, required: true },
      { k: "role", label: "Jabatan / hubungan", type: "text", half: true },
      { k: "order", label: "Urutan tampil", type: "number" },
    ],
  },
};

const PROFILE_FIELDS = [
  { k: "name", label: "Nama", type: "text", half: true },
  { k: "role", label: "Peran", type: "text", half: true },
  { k: "email", label: "Email kontak", type: "text" },
  { k: "cv", label: "File CV", type: "text", hint: "path di repo, mis. assets/cv.pdf" },
  { k: "socials", label: "Sosial media", type: "pairs", keys: ["label", "url"], hint: "satu per baris →  Label | URL" },
];

/* =====================================================================
   FORM GENERATOR
   ===================================================================== */
function fieldHTML(f, value, prefix = "") {
  const id = `f-${prefix}${f.k}`;
  const name = `${prefix}${f.k}`;
  const hint = f.hint ? `<small class="muted">${esc(f.hint)}</small>` : "";
  const req = f.required ? " required" : "";
  const wrap = (inner) => `<label class="adm-field${f.half ? " adm-field--half" : ""}" for="${id}"><span class="mono">${esc(f.label)}</span>${inner}${hint}</label>`;
  switch (f.type) {
    case "textarea":
      return wrap(`<textarea id="${id}" name="${name}" rows="${f.rows || 3}"${req}>${esc(value ?? "")}</textarea>`);
    case "number":
      return wrap(`<input id="${id}" name="${name}" type="number" step="1" value="${esc(value ?? "")}"${req} />`);
    case "url":
      return wrap(`<input id="${id}" name="${name}" type="url" placeholder="https://" value="${esc(value ?? "")}"${req} />`);
    case "checkbox": {
      const on = value ?? f.default ?? false;
      return `<label class="adm-check" for="${id}"><input id="${id}" name="${name}" type="checkbox"${on ? " checked" : ""} /> <span>${esc(f.label)}</span></label>`;
    }
    case "csv":
      return wrap(`<input id="${id}" name="${name}" type="text" value="${esc((value || []).join(", "))}"${req} />`);
    case "lines":
      return wrap(`<textarea id="${id}" name="${name}" rows="${f.rows || 3}">${esc((value || []).join("\n"))}</textarea>`);
    case "pairs":
      return wrap(`<textarea id="${id}" name="${name}" rows="${f.rows || 3}">${esc((value || []).map((o) => f.keys.map((k) => o[k] ?? "").join(" | ")).join("\n"))}</textarea>`);
    case "colors": {
      const [a = "#d4ff3f", b = "#141414"] = value || [];
      return wrap(`<span class="adm-colors"><input id="${id}" name="${name}.0" type="color" value="${esc(a)}" /><input name="${name}.1" type="color" value="${esc(b)}" /></span>`);
    }
    default:
      return wrap(`<input id="${id}" name="${name}" type="text" value="${esc(value ?? "")}"${req}${f.idOnly && value ? " readonly" : ""} />`);
  }
}

function readField(form, f, prefix = "") {
  const name = `${prefix}${f.k}`;
  const el = form.elements[name];
  const lines = (s) => String(s || "").split("\n").map((x) => x.trim()).filter(Boolean);
  switch (f.type) {
    case "number": return el.value === "" ? null : Number(el.value);
    case "checkbox": return el.checked;
    case "csv": return el.value.split(",").map((x) => x.trim()).filter(Boolean);
    case "lines": return lines(el.value);
    case "pairs":
      return lines(el.value).map((line) => {
        const parts = line.split("|");
        const o = {};
        f.keys.forEach((k, i) => (o[k] = (i === f.keys.length - 1 ? parts.slice(i).join("|") : parts[i] || "").trim()));
        return o;
      });
    case "colors": return [form.elements[`${name}.0`].value, form.elements[`${name}.1`].value];
    default: return el.value.trim();
  }
}

/* =====================================================================
   APP
   ===================================================================== */
let fb, db, fs;
const state = { tab: "dashboard", cache: {} };

async function list(col, order = "order", dir = "asc") {
  const snap = await fs.getDocs(fs.query(fs.collection(db, col), fs.orderBy(order, dir)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/* ---------- Ringkasan ---------- */
async function renderDashboard(panel) {
  const [stats, msgs, ...cols] = await Promise.all([
    fs.getDoc(fs.doc(db, "stats", "site")),
    list("messages", "createdAt", "desc"),
    ...Object.keys(SCHEMAS).map((c) => list(c)),
  ]);
  const unread = msgs.filter((m) => !m.read).length;
  updateUnread(unread);
  const counts = Object.keys(SCHEMAS).map((c, i) => `<div class="adm-stat"><b>${cols[i].length}</b><span class="mono muted">${SCHEMAS[c].label}</span></div>`).join("");
  const empty = Object.keys(SCHEMAS).filter((c, i) => cols[i].length === 0);
  panel.innerHTML = `
    <div class="adm-stats">
      <div class="adm-stat adm-stat--accent"><b>${stats.exists() ? new Intl.NumberFormat("id-ID").format(stats.data().views || 0) : "—"}</b><span class="mono">Kunjungan</span></div>
      <div class="adm-stat"><b>${unread}</b><span class="mono muted">Pesan belum dibaca</span></div>
      ${counts}
    </div>
    <div class="adm-card">
      <h2 class="adm-h2">Impor data awal</h2>
      <p class="muted">Menyalin isi <code>js/content.js</code> ke database — hanya untuk koleksi yang masih kosong${stats.exists() ? "" : ", plus membuat penghitung kunjungan"}. Data yang sudah ada tidak akan ditimpa.</p>
      <p class="mono muted">Koleksi kosong: ${empty.length ? empty.map((c) => SCHEMAS[c].label).join(", ") : "tidak ada"}</p>
      <button class="adm-btn adm-btn--accent" id="seedBtn">Impor sekarang</button>
    </div>`;
  $("#seedBtn").onclick = seed;
}

async function seed() {
  const btn = $("#seedBtn");
  btn.disabled = true;
  try {
    const batch = fs.writeBatch(db);
    const map = { projects: local.PROJECTS, certificates: local.CERTIFICATES, education: local.EDUCATION, testimonials: local.TESTIMONIALS };
    let n = 0;
    for (const [col, items] of Object.entries(map)) {
      const existing = await fs.getDocs(fs.query(fs.collection(db, col), fs.limit(1)));
      if (!existing.empty) continue;
      items.forEach((item, i) => {
        const { slug, ...rest } = item;
        const ref = col === "projects" ? fs.doc(db, col, slug) : fs.doc(fs.collection(db, col));
        batch.set(ref, { ...rest, order: (i + 1) * 10, ...(col === "projects" ? { published: true } : {}) });
        n++;
      });
    }
    const profile = await fs.getDoc(fs.doc(db, "settings", "profile"));
    if (!profile.exists()) { batch.set(fs.doc(db, "settings", "profile"), { ...local.PROFILE }); n++; }
    const skills = await fs.getDoc(fs.doc(db, "settings", "skills"));
    if (!skills.exists()) { batch.set(fs.doc(db, "settings", "skills"), { items: local.SKILLS }); n++; }
    const stats = await fs.getDoc(fs.doc(db, "stats", "site"));
    if (!stats.exists()) { batch.set(fs.doc(db, "stats", "site"), { views: 0 }); n++; }
    await batch.commit();
    toast(n ? `${n} dokumen diimpor.` : "Semua koleksi sudah berisi — tidak ada yang diimpor.");
    renderTab();
  } catch (err) {
    console.error(err);
    toast(`Gagal impor: ${err.message}`, "error");
    btn.disabled = false;
  }
}

/* ---------- Koleksi (proyek, sertifikat, dst.) ---------- */
async function renderCollection(panel, col) {
  const schema = SCHEMAS[col];
  const items = await list(col);
  state.cache[col] = items;
  panel.innerHTML = `
    <div class="adm-split">
      <div class="adm-list">
        <button class="adm-btn adm-btn--accent adm-list__new" data-new>+ ${esc(schema.newLabel)}</button>
        ${items.length ? items.map((d) => `
          <button class="adm-item" data-edit="${esc(d.id)}">
            <b>${esc(schema.title(d) || "(tanpa judul)")}</b>
            <span class="mono muted">${esc(schema.sub(d))}</span>
          </button>`).join("") : `<p class="muted">Belum ada data. Tambahkan, atau gunakan "Impor data awal" di tab Ringkasan.</p>`}
      </div>
      <div class="adm-editor" id="editor"><p class="muted">Pilih item di kiri untuk mengedit.</p></div>
    </div>`;
  panel.querySelector("[data-new]").onclick = () => openEditor(col, null);
  panel.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => openEditor(col, items.find((d) => d.id === b.dataset.edit))));
}

function openEditor(col, doc) {
  const schema = SCHEMAS[col];
  const ed = $("#editor");
  const isNew = !doc;
  const data = doc ? { ...doc, ...(schema.idKey ? { [schema.idKey]: doc.id } : {}) } : { order: ((state.cache[col]?.length || 0) + 1) * 10 };
  const fields = schema.fields.filter((f) => !f.idOnly || schema.idKey);
  const g = schema.group;
  const groupData = doc?.[g?.k];

  ed.innerHTML = `
    <form class="adm-form" novalidate>
      <h2 class="adm-h2">${isNew ? esc(schema.newLabel) : `Edit: ${esc(schema.title(doc))}`}</h2>
      <div class="adm-grid">${fields.map((f) => fieldHTML(f, data[f.k])).join("")}</div>
      ${g ? `
        <fieldset class="adm-group">
          <label class="adm-check"><input type="checkbox" name="__group" ${groupData ? "checked" : ""} /> <span>${esc(g.label)}</span></label>
          <small class="muted">${esc(g.hint)}</small>
          <div class="adm-grid adm-group__body" ${groupData ? "" : "hidden"}>${g.fields.map((f) => fieldHTML(f, groupData?.[f.k], `${g.k}.`)).join("")}</div>
        </fieldset>` : ""}
      <div class="adm-actions">
        <button type="submit" class="adm-btn adm-btn--accent">${isNew ? "Simpan" : "Simpan perubahan"}</button>
        ${isNew ? "" : `<button type="button" class="adm-btn adm-btn--danger" data-del>Hapus</button>`}
        ${col === "projects" && !isNew ? `<a class="adm-btn adm-btn--ghost" href="project.html?p=${encodeURIComponent(doc.id)}" target="_blank" rel="noopener">Pratinjau ↗</a>` : ""}
      </div>
    </form>`;

  const form = ed.querySelector("form");
  const groupToggle = form.elements.__group;
  if (groupToggle) groupToggle.onchange = () => (form.querySelector(".adm-group__body").hidden = !groupToggle.checked);

  form.onsubmit = async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const out = {};
    for (const f of fields) if (!f.idOnly) out[f.k] = readField(form, f);
    if (g) out[g.k] = groupToggle.checked ? Object.fromEntries(g.fields.map((f) => [f.k, readField(form, f, `${g.k}.`)])) : null;
    if (out.order == null) out.order = 999;

    try {
      if (schema.idKey) {
        const id = isNew ? readField(form, schema.fields.find((f) => f.idOnly)) : doc.id;
        if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) return toast("Slug hanya boleh huruf kecil, angka, dan tanda hubung.", "error");
        const ref = fs.doc(db, col, id);
        if (isNew && (await fs.getDoc(ref)).exists()) return toast(`Slug "${id}" sudah dipakai.`, "error");
        await fs.setDoc(ref, out);
      } else if (isNew) {
        await fs.addDoc(fs.collection(db, col), out);
      } else {
        await fs.setDoc(fs.doc(db, col, doc.id), out);
      }
      toast("Tersimpan ✓");
      renderTab();
    } catch (err) {
      console.error(err);
      toast(`Gagal menyimpan: ${err.message}`, "error");
    }
  };

  const del = form.querySelector("[data-del]");
  if (del) del.onclick = async () => {
    if (!confirm(`Hapus "${schema.title(doc)}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await fs.deleteDoc(fs.doc(db, col, doc.id));
      toast("Dihapus.");
      renderTab();
    } catch (err) { toast(`Gagal menghapus: ${err.message}`, "error"); }
  };
}

/* ---------- Profil & skill ---------- */
async function renderSettings(panel) {
  const [p, s] = await Promise.all([fs.getDoc(fs.doc(db, "settings", "profile")), fs.getDoc(fs.doc(db, "settings", "skills"))]);
  const profile = p.data() || local.PROFILE;
  const skills = s.data()?.items || local.SKILLS;
  panel.innerHTML = `
    <form class="adm-form adm-card" id="settingsForm" novalidate>
      <h2 class="adm-h2">Profil</h2>
      ${p.exists() ? "" : `<p class="mono muted">Belum tersimpan di database — menampilkan isi content.js.</p>`}
      <div class="adm-grid">${PROFILE_FIELDS.map((f) => fieldHTML(f, profile[f.k])).join("")}</div>
      <h2 class="adm-h2">Skill (bola 3D)</h2>
      <div class="adm-grid">${fieldHTML({ k: "skills", label: "Daftar skill", type: "csv", hint: "pisahkan dengan koma" }, skills)}</div>
      <div class="adm-actions"><button type="submit" class="adm-btn adm-btn--accent">Simpan</button></div>
    </form>`;
  const form = $("#settingsForm");
  form.onsubmit = async (e) => {
    e.preventDefault();
    try {
      const out = Object.fromEntries(PROFILE_FIELDS.map((f) => [f.k, readField(form, f)]));
      out.formspreeId = profile.formspreeId || "";
      await Promise.all([
        fs.setDoc(fs.doc(db, "settings", "profile"), out),
        fs.setDoc(fs.doc(db, "settings", "skills"), { items: readField(form, { k: "skills", type: "csv" }) }),
      ]);
      toast("Profil & skill tersimpan ✓");
    } catch (err) { toast(`Gagal menyimpan: ${err.message}`, "error"); }
  };
}

/* ---------- Pesan ---------- */
function updateUnread(n) {
  const b = $("#unreadBadge");
  b.textContent = n;
  b.hidden = !n;
}

async function renderMessages(panel) {
  const msgs = await list("messages", "createdAt", "desc");
  updateUnread(msgs.filter((m) => !m.read).length);
  const fmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });
  panel.innerHTML = msgs.length ? `<div class="adm-msgs">${msgs.map((m) => `
    <article class="adm-msg${m.read ? "" : " is-unread"}" data-id="${esc(m.id)}">
      <header>
        <b>${esc(m.name)}</b>
        <a class="mono" href="mailto:${esc(m.email)}?subject=${encodeURIComponent("Re: pesan dari portofolio")}">${esc(m.email)}</a>
        <span class="mono muted">${m.createdAt ? fmt.format(m.createdAt.toDate()) : ""}</span>
      </header>
      <p>${esc(m.message).replace(/\n/g, "<br />")}</p>
      <div class="adm-actions">
        <a class="adm-btn adm-btn--accent" href="mailto:${esc(m.email)}?subject=${encodeURIComponent("Re: pesan dari portofolio")}">Balas via email</a>
        <button class="adm-btn adm-btn--ghost" data-read>${m.read ? "Tandai belum dibaca" : "Tandai sudah dibaca"}</button>
        <button class="adm-btn adm-btn--danger" data-del>Hapus</button>
      </div>
    </article>`).join("")}</div>` : `<p class="muted adm-card">Belum ada pesan masuk.</p>`;

  panel.querySelectorAll(".adm-msg").forEach((el) => {
    const id = el.dataset.id;
    const m = msgs.find((x) => x.id === id);
    el.querySelector("[data-read]").onclick = async () => {
      await fs.updateDoc(fs.doc(db, "messages", id), { read: !m.read });
      renderTab();
    };
    el.querySelector("[data-del]").onclick = async () => {
      if (!confirm(`Hapus pesan dari ${m.name}?`)) return;
      await fs.deleteDoc(fs.doc(db, "messages", id));
      toast("Pesan dihapus.");
      renderTab();
    };
  });
}

/* ---------- Router tab ---------- */
async function renderTab() {
  const panel = $("#panel");
  document.querySelectorAll("#tabs [data-tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === state.tab)));
  panel.innerHTML = `<p class="muted">Memuat…</p>`;
  try {
    if (state.tab === "dashboard") await renderDashboard(panel);
    else if (state.tab === "settings") await renderSettings(panel);
    else if (state.tab === "messages") await renderMessages(panel);
    else await renderCollection(panel, state.tab);
  } catch (err) {
    console.error(err);
    panel.innerHTML = `<p class="adm-card">Gagal memuat: <code>${esc(err.message)}</code></p>`;
  }
}

/* =====================================================================
   BOOT
   ===================================================================== */
async function boot() {
  if (!firebaseEnabled) return show("viewNoConfig");
  fb = await getFirebase({ withAuth: true });
  ({ db, fs } = fb);
  const { auth, authMod } = fb;

  $("#loginBtn").onclick = async () => {
    try {
      await authMod.signInWithPopup(auth, new authMod.GoogleAuthProvider());
    } catch (err) {
      toast(err.code === "auth/popup-closed-by-user" ? "Login dibatalkan." : `Gagal login: ${err.message}`, "error");
    }
  };
  $("#logoutBtn").onclick = () => authMod.signOut(auth);
  $("#copyUid").onclick = () => navigator.clipboard.writeText($("#uidText").textContent).then(() => toast("UID disalin."));
  $("#consoleLink").href = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/databases/-default-/data`;
  $("#tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (!b) return;
    state.tab = b.dataset.tab;
    renderTab();
  });

  authMod.onAuthStateChanged(auth, async (user) => {
    $("#logoutBtn").hidden = !user;
    $("#userInfo").textContent = user ? user.email : "";
    if (!user) return show("viewLogin");
    let admin = false;
    try { admin = (await fs.getDoc(fs.doc(db, "admins", user.uid))).exists(); } catch { admin = false; }
    if (!admin) {
      $("#uidText").textContent = user.uid;
      return show("viewDenied");
    }
    show("viewApp");
    renderTab();
  });
}

boot().catch((err) => {
  console.error(err);
  toast(`Gagal memuat Firebase: ${err.message}`, "error");
});
