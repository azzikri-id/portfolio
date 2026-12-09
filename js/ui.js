/* Efek UI bersama untuk semua halaman: smooth scroll, kursor, magnetic, tilt, jam. */
const { gsap, ScrollTrigger, Lenis } = window;

export const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/** Lenis + sinkron dengan ScrollTrigger. Mengembalikan instance (atau null bila reduced motion). */
export function initSmoothScroll({ startStopped = false } = {}) {
  let lenis = null;
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    if (startStopped) lenis.stop();
  }
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const target = $(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      lenis ? lenis.scrollTo(target, { duration: 1.6 }) : target.scrollIntoView();
    })
  );
  return lenis;
}

/** Nav sembunyi saat scroll ke bawah, muncul saat scroll ke atas (agar tidak menimpa konten). */
export function initNavAutoHide() {
  const nav = $(".nav");
  if (!nav) return;
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (Math.abs(y - lastY) < 6) return;
    nav.classList.toggle("nav--hidden", y > lastY && y > 120);
    lastY = y;
  }, { passive: true });
}

export function initPointerFX() {
  if (!finePointer || reduced) return;
  const cursor = $(".cursor");
  const label = $(".cursor__label");
  const dotX = gsap.quickTo(".cursor__dot", "x", { duration: 0.1 });
  const dotY = gsap.quickTo(".cursor__dot", "y", { duration: 0.1 });
  const ringX = gsap.quickTo(".cursor__ring", "x", { duration: 0.5, ease: "power3" });
  const ringY = gsap.quickTo(".cursor__ring", "y", { duration: 0.5, ease: "power3" });
  window.addEventListener("pointermove", (e) => { dotX(e.clientX); dotY(e.clientY); ringX(e.clientX); ringY(e.clientY); });

  $$("[data-hover], [data-magnetic], a, button").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      const text = el.dataset.hover;
      cursor.classList.add(text ? "has-label" : "is-hover");
      label.textContent = text || "";
    });
    el.addEventListener("mouseleave", () => cursor.classList.remove("has-label", "is-hover"));
  });

  $$("[data-magnetic]").forEach((el) => {
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.35);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
    });
    el.addEventListener("mouseleave", () => { xTo(0); yTo(0); });
  });

  $$("[data-tilt]").forEach((el) => {
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.5, ease: "power3" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.5, ease: "power3" });
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 14);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 14);
    });
    el.addEventListener("mouseleave", () => { rx(0); ry(0); });
  });
}

export function initClock() {
  const clockEl = $(".clock");
  if (!clockEl) return;
  const update = () => {
    const t = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: clockEl.dataset.tz }).format(new Date());
    clockEl.textContent = `${t} WIB`;
  };
  update();
  setInterval(update, 30_000);
}
