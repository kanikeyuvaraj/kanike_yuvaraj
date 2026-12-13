/* ==========================================================================
   Scroll Reveals, Timeline Progress & 3D Card Tilt Interactions
   ========================================================================== */

(function () {
  "use strict";

  function initScrollReveals(prefersReducedMotion) {
    const elements = Array.from(document.querySelectorAll("[data-reveal]"));
    if (!elements.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    document.documentElement.classList.add("has-reveal-js");

    function revealInOrAboveViewport() {
      const triggerY = (window.innerHeight || 800) * 0.96;
      elements.forEach((el) => {
        if (el.classList.contains("is-visible")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          if (rect.bottom < 0) {
            el.style.transitionDuration = "0s";
          }
          el.classList.add("is-visible");
        }
      });
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top <= (window.innerHeight || 800)) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );

    elements.forEach((el) => observer.observe(el));
    revealInOrAboveViewport();
    window.addEventListener("load", () => requestAnimationFrame(revealInOrAboveViewport));
    window.addEventListener("scroll", revealInOrAboveViewport, { passive: true });
    window.addEventListener("hashchange", revealInOrAboveViewport);
  }

  function initTimelineProgress() {
    const timeline = document.getElementById("experience-timeline");
    const progressBar = document.getElementById("timeline-progress");
    if (!timeline || !progressBar) return;

    function updateProgress() {
      const rect = timeline.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 800;
      const start = viewportHeight * 0.78;
      const total = Math.max(rect.height, 1);
      const passed = start - rect.top;
      const pct = Math.max(0, Math.min(100, (passed / total) * 100));
      progressBar.style.height = `${pct.toFixed(1)}%`;
    }

    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          requestAnimationFrame(() => {
            updateProgress();
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );
    updateProgress();
  }

  function init3DTilt(prefersReducedMotion) {
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (prefersReducedMotion || isCoarsePointer) return;

    const tiltElements = document.querySelectorAll(".tilt-card, .skill-card");
    tiltElements.forEach((card) => {
      const target = card.classList.contains("skill-card")
        ? card.querySelector(".skill-card__inner")
        : card;
      if (!target) return;

      const intensity = Number(card.dataset.tiltIntensity) || (card.classList.contains("skill-card") ? 14 : 6);

      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / Math.max(rect.width, 1);
        const y = (event.clientY - rect.top) / Math.max(rect.height, 1);
        const rotateY = (x - 0.5) * intensity * 2;
        const rotateX = (0.5 - y) * intensity * 2;
        target.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener("pointerleave", () => {
        target.style.transform = "";
      });
    });
  }

  window.initAnimations = function initAnimations() {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    initScrollReveals(prefersReducedMotion);
    initTimelineProgress();
    init3DTilt(prefersReducedMotion);
  };
})();
