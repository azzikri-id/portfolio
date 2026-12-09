/* Merender konten (dari Firestore atau content.js) ke halaman. */
import { sendMessage } from "./data.js";
import { firebaseEnabled } from "./firebase.js";

export const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** Hanya izinkan link http(s), mailto, atau path relatif — mencegah "javascript:" dari data. */
export const safeUrl = (u = "") => {
  const s = String(u).trim();
  return /^(https?:|mailto:|\/|\.{0,2}\/|[\w-]+(\/|\.))/i.test(s) && !/^javascript:/i.test(s) ? s : "";
};

const ARROW = `<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;

/** Link utama sebuah proyek: halaman case study kalau ada, kalau tidak demo/repo. */
export function projectHref(p) {
  if (p.caseStudy) return `project.html?p=${encodeURIComponent(p.slug)}`;
  return safeUrl(p.demo) || safeUrl(p.repo) || "";
}

export function mediaStyle(p) {
  const ok = (c) => (/^#[0-9a-f]{3,8}$/i.test(c || "") ? c : null);
  const [g1, g2] = p.colors || [];
  return `--g1:${ok(g1) || "#d4ff3f"};--g2:${ok(g2) || "#141414"};`;
}

export function projectLinks(p, cls = "card__links") {
  const links = [];
  const demo = safeUrl(p.demo), repo = safeUrl(p.repo);
  if (demo) links.push(`<a href="${esc(demo)}" target="_blank" rel="noopener" data-hover="Live">Live demo ${ARROW}</a>`);
  if (repo) links.push(`<a href="${esc(repo)}" target="_blank" rel="noopener" data-hover="Code">GitHub ${ARROW}</a>`);
  return links.length ? `<div class="${cls} mono">${links.join("")}</div>` : "";
}

function projectCard(p, i) {
  const href = projectHref(p);
  const external = href && !p.caseStudy;
  const title = href
    ? `<a class="card__link" href="${esc(href)}"${external ? ' target="_blank" rel="noopener"' : ""}>${esc(p.title)}</a>`
    : esc(p.title);
  const imgSrc = safeUrl(p.image);
  const img = imgSrc ? `<img src="${esc(imgSrc)}" alt="Tampilan ${esc(p.title)}" loading="lazy" />` : "";
  const tags = [...(p.tags || []), p.year].filter(Boolean);
  return `
    <article class="card" data-tilt data-hover="${p.caseStudy ? "Detail" : href ? "Buka" : ""}">
      <div class="card__media" style="${mediaStyle(p)}">${img}<span class="card__num">${String(i + 1).padStart(2, "0")}</span></div>
      <div class="card__body">
        <h3>${title}</h3>
        <p class="muted">${esc(p.summary)}</p>
        <div class="tags mono">${tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
        ${projectLinks(p)}
      </div>
    </article>`;
}

export function renderHome(content) {
  /* Proyek — disisipkan sebelum kartu CTA */
  const track = document.querySelector(".work__track");
  const cta = track?.querySelector(".card--cta");
  if (cta) cta.insertAdjacentHTML("beforebegin", content.projects.map(projectCard).join(""));

  /* Pendidikan */
  const edu = document.querySelector("#eduList");
  if (edu) edu.innerHTML = content.education.map((e) => `
    <li class="edu__item">
      <span class="mono muted">${esc(e.period)}</span>
      <h3>${esc(e.title)}</h3>
      <p>${esc(e.place)}</p>
      ${e.note ? `<p class="muted">${esc(e.note)}</p>` : ""}
    </li>`).join("");

  /* Sertifikat */
  const certs = document.querySelector("#certList");
  if (certs) certs.innerHTML = content.certificates.map((c) => {
    const url = safeUrl(c.url);
    const inner = `
      <span class="cert__issuer mono">${esc(c.issuer)} · ${esc(c.year)}</span>
      <span class="cert__title">${esc(c.title)}</span>
      ${url ? `<span class="cert__cta mono">Lihat kredensial ${ARROW}</span>` : ""}`;
    return url
      ? `<li><a class="cert" href="${esc(url)}" target="_blank" rel="noopener" data-hover="Cek">${inner}</a></li>`
      : `<li><div class="cert">${inner}</div></li>`;
  }).join("");

  /* Testimoni */
  const testi = document.querySelector("#testiList");
  if (testi) testi.innerHTML = content.testimonials.map((t) => `
    <figure class="testi__card">
      <blockquote>“${esc(t.quote)}”</blockquote>
      <figcaption><span class="testi__avatar" aria-hidden="true">${esc((t.name || "?").replace(/^TODO:\s*/, "").charAt(0))}</span>
        <span><strong>${esc(t.name)}</strong><span class="muted">${esc(t.role)}</span></span></figcaption>
    </figure>`).join("");

  renderShared(content.profile);
}

/** Bagian yang dipakai di semua halaman: email, sosmed, CV. */
export function renderShared(profile) {
  document.querySelectorAll("[data-email]").forEach((a) => {
    a.href = `mailto:${profile.email}`;
    if (a.dataset.email === "text") a.textContent = profile.email;
  });

  document.querySelectorAll("[data-socials]").forEach((el) => {
    el.innerHTML = (profile.socials || [])
      .filter((s) => safeUrl(s.url))
      .map((s) => `<a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener" data-hover>${esc(s.label)}</a>`)
      .join("") || `<span class="muted">Tambahkan link sosmed</span>`;
  });

  // Tombol CV: sembunyikan otomatis kalau file belum ada
  const cvLinks = document.querySelectorAll("[data-cv]");
  const cv = safeUrl(profile.cv);
  cvLinks.forEach((a) => (a.href = cv || "#"));
  if (cvLinks.length) {
    (cv ? fetch(cv, { method: "HEAD" }) : Promise.reject())
      .then((r) => { if (!r.ok) throw 0; })
      .catch(() => cvLinks.forEach((a) => (a.hidden = true)));
  }
}

/** Penghitung kunjungan di footer. */
export function renderViews(views) {
  const el = document.querySelector("[data-views]");
  if (!el || views == null) return;
  el.textContent = `${new Intl.NumberFormat("id-ID").format(views)} kunjungan`;
  el.hidden = false;
}

/**
 * Form kontak. Urutan pengiriman:
 *  1. Firestore (koleksi "messages", dibaca di admin.html)
 *  2. Formspree, kalau profile.formspreeId diisi
 *  3. mailto sebagai jalan terakhir
 */
export function initContactForm(profile) {
  const form = document.querySelector("#contactForm");
  if (!form) return;
  const status = form.querySelector(".form__status");
  const btn = form.querySelector("button[type=submit]");
  const setStatus = (text, state = "") => { status.textContent = text; status.dataset.state = state; };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    if (data.get("_gotcha")) return; // honeypot anti-spam
    const msg = {
      name: String(data.get("name")).trim().slice(0, 100),
      email: String(data.get("email")).trim().slice(0, 200),
      message: String(data.get("message")).trim().slice(0, 5000),
    };

    if (!firebaseEnabled && !profile.formspreeId) {
      const body = `${msg.message}\n\n— ${msg.name} (${msg.email})`;
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent("Halo dari portofolio")}&body=${encodeURIComponent(body)}`;
      return;
    }

    btn.disabled = true;
    setStatus("Mengirim…");
    try {
      if (firebaseEnabled) {
        await sendMessage(msg);
      } else {
        const res = await fetch(`https://formspree.io/f/${profile.formspreeId}`, {
          method: "POST", body: data, headers: { Accept: "application/json" },
        });
        if (!res.ok) throw new Error(res.status);
      }
      form.reset();
      setStatus("Terkirim! Saya akan membalas secepatnya.", "ok");
    } catch (err) {
      console.warn("[contact]", err);
      setStatus(`Gagal mengirim. Coba lagi atau email langsung ke ${profile.email}.`, "error");
    } finally {
      btn.disabled = false;
    }
  });
}
