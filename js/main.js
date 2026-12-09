import { createScene } from "./scene.js";
import { renderHome, initContactForm, renderViews } from "./render.js";
import { loadContent, trackVisit } from "./data.js";
import { reduced, $, $$, initSmoothScroll, initPointerFX, initClock, initNavAutoHide } from "./ui.js";

// Muat konten (Firestore → fallback content.js) lalu render lebih dulu,
// supaya animasi & kursor mengenali elemennya. Preloader menutupi jeda ini.
const content = await loadContent();
const SKILLS = content.skills;
renderHome(content);
initContactForm(content.profile);
trackVisit().then(renderViews);

const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger);


const lenis = initSmoothScroll({ startStopped: true });

/* =========================================================
   SPLIT TEXT (tanpa plugin berbayar)
   ========================================================= */
$$("[data-split]").forEach((el) => {
  el.innerHTML = [...el.textContent].map((c) => `<span class="char">${c === " " ? "&nbsp;" : c}</span>`).join("");
});
$$("[data-words]").forEach((el) => {
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="word">${w}</span>`).join(" ");
});

/* =========================================================
   3D SCENE
   ========================================================= */
const loadCount = $("#loadCount");
const loadBar = $("#loadBar");
const loader = { p: 0 };
let assetsReady = false;

const world = createScene({
  canvas: $("#webgl"),
  photoUrl: "assets/foto-cutout.webp",
  onProgress: (p) => gsap.to(loader, { p: p * 100, duration: 0.6, onUpdate: renderLoader }),
  onLoad: () => (assetsReady = true),
});
if (!world) { document.documentElement.classList.add("no-webgl"); assetsReady = true; }

function renderLoader() {
  loadCount.textContent = Math.round(loader.p);
  loadBar.style.width = `${loader.p}%`;
}

/* =========================================================
   PRELOADER → INTRO
   ========================================================= */
const minTime = new Promise((r) => setTimeout(r, 1200));
const ready = new Promise((r) => {
  const check = () => (assetsReady ? r() : requestAnimationFrame(check));
  check();
});
Promise.all([minTime, ready]).then(intro);

function intro() {
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  tl.to(loader, { p: 100, duration: 0.4, onUpdate: renderLoader })
    .to(".preloader", { yPercent: -100, duration: 1.1, ease: "expo.inOut" })
    .set(".preloader", { display: "none" })
    .add(() => { document.body.classList.remove("is-loading"); lenis?.start(); }, "<")
    .from(".hero__name .char", { yPercent: 110, duration: 1.4, stagger: 0.05 }, "-=0.5")
    .add(() => world && gsap.to(world.state, { reveal: 1, duration: 2.2, ease: "power2.inOut" }), "<0.1")
    .from(".nav", { y: -40, opacity: 0, duration: 1, clearProps: "transform" }, "<0.3")
    .from(".reveal-up", { y: 40, opacity: 0, duration: 1.2, stagger: 0.12 }, "<0.3")
    .from(".marquee", { yPercent: 100, duration: 1 }, "<");
  if (!world) tl.from(".hero__fallback", { y: 80, opacity: 0, duration: 1.4 }, 1.4);
}

/* =========================================================
   SCROLL CHOREOGRAPHY — mengubah state 3D per section
   ========================================================= */
if (world) {
  const s = world.state;

  // Hero: foto ikut naik saat scroll + sedikit parallax
  gsap.to(s, {
    photoY: 0.85, photoOpacity: 0,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });

  const blobStage = (trigger, to) =>
    gsap.to(s, { ...to, ease: "none", scrollTrigger: { trigger, start: "top bottom", end: "top 30%", scrub: true } });

  blobStage(".about",   { blobX: 0.3, blobY: -0.12, blobScale: 1.4, blobDistort: 0.3 });
  blobStage(".skills",  { blobX: 0.24, blobY: 0.0, blobScale: 0.75, blobDistort: 0.18 });
  blobStage(".ai",      { blobX: -0.32, blobY: 0.18, blobScale: 1.1, blobDistort: 0.26 });
  blobStage(".work",    { blobX: 0.0, blobY: 0.0, blobScale: 1.8, blobDistort: 0.34 });
  blobStage(".exp",     { blobX: 0.35, blobY: 0.25, blobScale: 0.6, blobDistort: 0.2 });
  blobStage(".edu",     { blobX: -0.34, blobY: -0.2, blobScale: 0.8, blobDistort: 0.24 });
  blobStage(".testi",   { blobX: 0.3, blobY: 0.22, blobScale: 0.7, blobDistort: 0.3 });
  blobStage(".contact", { blobX: 0.22, blobY: 0.02, blobScale: 1.5, blobDistort: 0.4 });

  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate: (self) => world.setScroll(self.progress, self.getVelocity() / 100),
  });
}

/* =========================================================
   ABOUT — kata menyala satu per satu
   ========================================================= */
if (!reduced) {
  gsap.to(".about__statement .word", {
    opacity: 1, stagger: 0.1, ease: "none",
    scrollTrigger: { trigger: ".about__statement", start: "top 80%", end: "bottom 45%", scrub: true },
  });
}
$$("[data-count]").forEach((el) => {
  const obj = { v: 0 };
  gsap.to(obj, {
    v: +el.dataset.count, duration: 2, ease: "power3.out",
    scrollTrigger: { trigger: el, start: "top 85%", once: true },
    onUpdate: () => (el.textContent = Math.round(obj.v)),
  });
});

/* =========================================================
   SECTION TITLES reveal
   ========================================================= */
$$(".title, .exp__row").forEach((el) => {
  gsap.from(el, {
    y: 60, opacity: 0, duration: 1.2, ease: "expo.out",
    scrollTrigger: { trigger: el, start: "top 88%" },
  });
});
gsap.from(".ai__step", {
  y: 80, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.12,
  scrollTrigger: { trigger: ".ai__steps", start: "top 85%" },
});
gsap.from(".ai__principles li, .ai__tools .tags span", {
  y: 30, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.05,
  scrollTrigger: { trigger: ".ai__bottom", start: "top 85%" },
});
[".edu__item", ".cert__list li", ".testi__card", ".contact__grid > *"].forEach((sel) => {
  const els = $$(sel);
  if (!els.length) return;
  gsap.from(els, {
    y: 50, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08,
    scrollTrigger: { trigger: els[0], start: "top 88%" },
  });
});
gsap.from(".contact__big .char", {
  yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.04,
  scrollTrigger: { trigger: ".contact__big", start: "top 80%" },
});

/* =========================================================
   WORK — horizontal scroll (desktop) via pin
   ========================================================= */
const mm = gsap.matchMedia();
mm.add("(min-width: 641px)", () => {
  const track = $(".work__track");
  const distance = () => track.scrollWidth - window.innerWidth;
  gsap.to(track, {
    x: () => -distance(),
    ease: "none",
    scrollTrigger: {
      trigger: ".work__pin", start: "top top", end: () => `+=${distance()}`,
      pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
    },
  });
});

/* =========================================================
   MARQUEE — skew & speed mengikuti kecepatan scroll
   ========================================================= */
const marquee = $(".marquee__track");
const skew = gsap.quickTo(marquee, "skewX", { duration: 0.4, ease: "power3" });
lenis?.on("scroll", ({ velocity }) => skew(gsap.utils.clamp(-12, 12, velocity * -0.6)));

/* =========================================================
   SKILL SPHERE — DOM 3D, bisa di-drag
   ========================================================= */
(function skillSphere() {
  const root = $("#sphere");
  const list = $("#skillList");
  list.innerHTML = SKILLS.map((s) => `<li>${s}</li>`).join("");
  const items = SKILLS.map((label, i) => {
    const el = document.createElement("span");
    el.className = "sphere__item";
    el.textContent = label;
    el.setAttribute("aria-hidden", "true");
    root.appendChild(el);
    // distribusi fibonacci di permukaan bola
    const y = 1 - (i / (SKILLS.length - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = Math.PI * (3 - Math.sqrt(5)) * i;
    return { el, x: Math.cos(th) * r, y, z: Math.sin(th) * r };
  });

  let rotX = 0, rotY = 0, vx = 0.002, vy = 0.004, dragging = false, px = 0, py = 0, visible = false;

  root.addEventListener("pointerdown", (e) => { dragging = true; px = e.clientX; py = e.clientY; root.setPointerCapture(e.pointerId); });
  root.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    vy = (e.clientX - px) * 0.0006; vx = -(e.clientY - py) * 0.0006;
    px = e.clientX; py = e.clientY;
  });
  const end = () => (dragging = false);
  root.addEventListener("pointerup", end);
  root.addEventListener("pointercancel", end);

  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(root);

  function frame() {
    if (visible) {
      if (!dragging) { vx += (0.0015 - vx) * 0.02; vy += (0.003 - vy) * 0.02; }
      rotX += reduced ? 0 : vx; rotY += reduced ? 0 : vy;
      const R = root.clientWidth * 0.42;
      const cx = Math.cos(rotX), sx = Math.sin(rotX), cy = Math.cos(rotY), sy = Math.sin(rotY);
      for (const it of items) {
        // rotasi Y lalu X
        const x1 = it.x * cy + it.z * sy;
        const z1 = -it.x * sy + it.z * cy;
        const y2 = it.y * cx - z1 * sx;
        const z2 = it.y * sx + z1 * cx;
        const scale = 0.6 + (z2 + 1) * 0.35;
        it.el.style.transform = `translate(-50%,-50%) translate3d(${x1 * R}px, ${y2 * R}px, 0) scale(${scale})`;
        it.el.style.opacity = 0.2 + (z2 + 1) * 0.4;
        it.el.style.zIndex = Math.round(z2 * 100) + 100;
        it.el.classList.toggle("is-front", z2 > 0.75);
      }
    }
    requestAnimationFrame(frame);
  }
  frame();
})();

initPointerFX();
initClock();
initNavAutoHide();

window.addEventListener("load", () => ScrollTrigger.refresh());
