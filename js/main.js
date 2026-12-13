/* ==========================================================================
   Main Entry Point — Orchestrates Icons, 3D Workspace, Animations & UI
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const yearEl = document.getElementById("footer-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }

    if (typeof window.initThreeWorkspace === "function") {
      window.initThreeWorkspace();
    }

    if (typeof window.initAnimations === "function") {
      window.initAnimations();
    }

    if (typeof window.initInteractions === "function") {
      window.initInteractions();
    }
  });
})();
