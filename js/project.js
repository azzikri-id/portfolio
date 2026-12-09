/* Halaman case study: project.html?p=<slug> */
import { esc, mediaStyle, projectHref, renderShared, safeUrl } from "./render.js";
import { loadContent } from "./data.js";
import { $$, initSmoothScroll, initPointerFX, initClock, initNavAutoHide } from "./ui.js";

const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger);

const ARROW = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const list = (items = []) => `<ul class="case__list">${items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;

const content = await loadContent();
const PROFILE = content.profile;
const slug = new URLSearchParams(location.search).get("p");
const withCase = content.projects.filter((p) => p.caseStudy);
const project = withCase.find((p) => p.slug === slug);
const root = document.querySelector("#case");

if (!project) {
  root.innerHTML = `
    <section class="case__hero">
      <p class="mono eyebrow">Case study</p>
      <h1 class="case__title">Proyek tidak ditemukan.</h1>
      <p class="case__summary muted">Mungkin link-nya salah atau proyeknya belum punya case study.</p>
      <a href="index.html#work" class="btn" data-magnetic>← Kembali ke semua karya</a>
    </section>`;
} else {
  const p = project;
  const cs = p.caseStudy;
  const idx = withCase.indexOf(p);
  const next = withCase[(idx + 1) % withCase.length];

  document.title = `${p.title} — Case Study · ${PROFILE.name}`;
  document.querySelector('meta[name="description"]').content = p.summary;

  const demo = safeUrl(p.demo), repo = safeUrl(p.repo), image = safeUrl(p.image);
  const links = [
    demo && `<a class="btn" href="${esc(demo)}" target="_blank" rel="noopener" data-magnetic data-hover="Live"><span>Live demo</span>${ARROW}</a>`,
    repo && `<a class="btn btn--ghost" href="${esc(repo)}" target="_blank" rel="noopener" data-magnetic data-hover="Code"><span>Lihat kode</span>${ARROW}</a>`,
  ].filter(Boolean).join("");

  root.innerHTML = `
    <section class="case__hero">
      <p class="mono eyebrow">Case study · ${esc(p.year)}</p>
      <h1 class="case__title">${esc(p.title)}</h1>
      <p class="case__summary">${esc(p.summary)}</p>

      <dl class="case__meta">
        <div><dt class="mono">Peran</dt><dd>${esc(p.role)}</dd></div>
        <div><dt class="mono">Tahun</dt><dd>${esc(p.year)}</dd></div>
        <div><dt class="mono">Stack</dt><dd>${(p.tags || []).map(esc).join(", ")}</dd></div>
      </dl>
      ${links ? `<div class="btn-row">${links}</div>` : ""}
    </section>

    <div class="case__cover card__media" style="${mediaStyle(p)}">
      ${image ? `<img src="${esc(image)}" alt="Tampilan ${esc(p.title)}" />` : ""}
    </div>

    <section class="case__block">
      <p class="mono eyebrow">01 — Tantangan</p>
      <div class="case__split">
        <p class="case__lead">${esc(cs.problem)}</p>
        ${cs.goals?.length ? `<div><h3 class="case__h3">Tujuan</h3>${list(cs.goals)}</div>` : ""}
      </div>
    </section>

    <section class="case__block">
      <p class="mono eyebrow">02 — Proses</p>
      <ol class="case__steps">
        ${(cs.process || []).map((s, i) => `
          <li class="case__step">
            <span class="ai__num mono">${String(i + 1).padStart(2, "0")}</span>
            <h3 class="case__h3">${esc(s.title)}</h3>
            <p class="muted">${esc(s.text)}</p>
          </li>`).join("")}
      </ol>
    </section>

    <section class="case__block">
      <p class="mono eyebrow">03 — Peran AI & peran saya</p>
      <div class="case__ai">
        <div class="case__ai-col">
          <span class="case__badge mono">Dibantu AI</span>
          ${list(cs.ai)}
        </div>
        <div class="case__ai-col case__ai-col--me">
          <span class="case__badge case__badge--me mono">Keputusan & kendali saya</span>
          ${list(cs.me)}
        </div>
      </div>
    </section>

    <section class="case__block">
      <p class="mono eyebrow">04 — Hasil</p>
      <div class="case__results">
        ${(cs.results || []).map((r) => `
          <div class="case__result">
            <span class="case__result-value">${esc(r.value)}</span>
            <span class="mono muted">${esc(r.label)}</span>
          </div>`).join("")}
      </div>
    </section>

    ${next && next !== p ? `
    <a class="case__next" href="${esc(projectHref(next))}" data-hover="Next">
      <span class="mono eyebrow">Proyek berikutnya</span>
      <span class="case__next-title">${esc(next.title)} →</span>
    </a>` : ""}`;
}

renderShared(PROFILE);
initSmoothScroll();
initPointerFX();
initClock();
initNavAutoHide();

/* Animasi masuk */
gsap.from(".case__hero > *", { y: 50, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.08 });
gsap.from(".case__cover", { y: 80, opacity: 0, duration: 1.4, ease: "expo.out", delay: 0.3 });
$$(".case__block, .case__next").forEach((el) =>
  gsap.from(el.children, {
    y: 50, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08,
    scrollTrigger: { trigger: el, start: "top 85%" },
  })
);
