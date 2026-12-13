/* ==========================================================================
   Navigation, Skills Filter, Project Switcher & Honest Contact Form Handler
   ========================================================================== */

(function () {
  "use strict";

  // Optional real form endpoint (e.g., "https://formspree.io/f/your_form_id").
  // Leave empty to prepare an honest mailto: email draft instead of faking delivery.
  const CONTACT_ENDPOINT = "";
  const RECIPIENT_EMAIL = "kanikeyuvaraj@gmail.com";

  function initNavigation() {
    const header = document.getElementById("site-header");
    const navToggle = document.getElementById("nav-toggle");
    const navLinksWrap = document.getElementById("nav-links");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));

    function closeMobileMenu() {
      if (!navToggle || !navLinksWrap) return;
      navLinksWrap.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    }

    if (navToggle && navLinksWrap) {
      navToggle.addEventListener("click", () => {
        const isOpen = navLinksWrap.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeMobileMenu();
      });

      document.addEventListener("click", (event) => {
        if (
          navLinksWrap.classList.contains("is-open") &&
          !navLinksWrap.contains(event.target) &&
          !navToggle.contains(event.target)
        ) {
          closeMobileMenu();
        }
      });
    }

    // Smooth scrolling for all internal anchor links
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        const targetId = anchor.getAttribute("href");
        if (!targetId || targetId === "#") return;
        const targetSection = document.querySelector(targetId);
        if (!targetSection) return;

        event.preventDefault();
        closeMobileMenu();
        targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // Header elevation on scroll
    window.addEventListener(
      "scroll",
      () => {
        if (header) {
          header.classList.toggle("is-scrolled", window.scrollY > 18);
        }
      },
      { passive: true }
    );

    // Active navigation highlighting via IntersectionObserver + bottom guard
    const sections = navLinks
      .map((link) => document.getElementById(link.dataset.section || ""))
      .filter(Boolean);

    function setActiveLink(sectionId) {
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.section === sectionId);
      });
    }

    if ("IntersectionObserver" in window && sections.length) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveLink(entry.target.id);
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 }
      );
      sections.forEach((sec) => navObserver.observe(sec));
    }

    window.addEventListener(
      "scroll",
      () => {
        const atBottom =
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
        if (atBottom) setActiveLink("contact");
      },
      { passive: true }
    );
  }

  function initSkillsShowcase() {
    const filterButtons = document.querySelectorAll("[data-skill-filter]");
    const skillCards = document.querySelectorAll(".skill-card");

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.skillFilter;
        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });

        skillCards.forEach((card) => {
          const matches = filter === "all" || card.dataset.category === filter;
          card.classList.toggle("is-hidden", !matches);
          card.classList.remove("is-active-touch");
        });
      });
    });

    // Allow tapping on touch devices to inspect technology names
    skillCards.forEach((card) => {
      card.addEventListener("click", () => {
        const wasActive = card.classList.contains("is-active-touch");
        skillCards.forEach((c) => c.classList.remove("is-active-touch"));
        if (!wasActive) {
          card.classList.add("is-active-touch");
        }
      });
    });
  }

  function initProjectSiteSwitcher() {
    const buttons = document.querySelectorAll("[data-site-key]");
    const urlEl = document.getElementById("showcase-url");
    const badgeEl = document.getElementById("showcase-badge");
    const titleEl = document.getElementById("showcase-title");
    const descEl = document.getElementById("showcase-desc");
    const linkEl = document.getElementById("showcase-link");

    if (!buttons.length || !urlEl || !titleEl || !linkEl) return;

    const sites = {
      raak: {
        url: "https://raaksapphire.com/",
        badge: "Corporate & Web Platform",
        title: "RAAK Sapphire",
        desc: "Responsive corporate website developed and maintained for RAAK Sapphire Pvt. Ltd. with clean UI and performance optimization."
      },
      steamit: {
        url: "https://steamit.org/",
        badge: "STEM & Education Hub",
        title: "STEAM IT",
        desc: "Interactive STEM learning and program showcase built with responsive layouts, accessible navigation, and cross-browser polish."
      },
      rosbotz: {
        url: "https://lms.rosbotz.com/",
        badge: "Full-Stack E-Learning",
        title: "ROSBOTZ LMS",
        desc: "Learning management system for robotics, coding, AI, and STEM courses featuring structured lessons, quizzes, and progress tracking."
      }
    };

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const data = sites[btn.dataset.siteKey];
        if (!data) return;

        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
        urlEl.textContent = data.url;
        if (badgeEl) badgeEl.textContent = data.badge;
        titleEl.textContent = data.title;
        if (descEl) descEl.textContent = data.desc;
        linkEl.href = data.url;
      });
    });
  }

  function initContactForm() {
    const form = document.getElementById("contact-form");
    const feedback = document.getElementById("form-feedback");
    const submitBtn = document.getElementById("contact-submit-btn");
    if (!form || !feedback || !submitBtn) return;

    const fields = {
      name: {
        input: document.getElementById("contact-name"),
        error: document.getElementById("error-name"),
        validate: (val) => (val.trim().length >= 2 ? "" : "Please enter your name (at least 2 characters).")
      },
      email: {
        input: document.getElementById("contact-email"),
        error: document.getElementById("error-email"),
        validate: (val) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? "" : "Please enter a valid email address."
      },
      subject: {
        input: document.getElementById("contact-subject"),
        error: document.getElementById("error-subject"),
        validate: (val) => (val.trim().length >= 3 ? "" : "Please enter a subject (at least 3 characters).")
      },
      message: {
        input: document.getElementById("contact-message"),
        error: document.getElementById("error-message"),
        validate: (val) => (val.trim().length >= 10 ? "" : "Please enter a message (at least 10 characters).")
      }
    };

    function validateField(key) {
      const field = fields[key];
      const msg = field.validate(field.input.value);
      field.error.textContent = msg;
      field.input.classList.toggle("is-invalid", Boolean(msg));
      return !msg;
    }

    Object.keys(fields).forEach((key) => {
      fields[key].input.addEventListener("input", () => {
        if (fields[key].input.classList.contains("is-invalid")) {
          validateField(key);
        }
      });
    });

    function showFeedback(type, message) {
      feedback.hidden = false;
      feedback.className = `form-feedback is-${type}`;
      feedback.textContent = message;
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      feedback.hidden = true;

      const allValid = Object.keys(fields).every((key) => validateField(key));
      if (!allValid) {
        showFeedback("error", "Please fix the highlighted fields before continuing.");
        return;
      }

      const payload = {
        name: fields.name.input.value.trim(),
        email: fields.email.input.value.trim(),
        subject: fields.subject.input.value.trim(),
        message: fields.message.input.value.trim()
      };

      if (CONTACT_ENDPOINT) {
        submitBtn.disabled = true;
        try {
          const response = await fetch(CONTACT_ENDPOINT, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json"
            },
            body: JSON.stringify(payload)
          });
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          showFeedback("success", "Your message was delivered successfully. Thank you for reaching out!");
          form.reset();
        } catch (_err) {
          showFeedback(
            "error",
            `Could not send via the configured email service. Please email ${RECIPIENT_EMAIL} directly.`
          );
        } finally {
          submitBtn.disabled = false;
        }
        return;
      }

      // Honest static handling: open the user's real email app with pre-filled details
      const mailtoSubject = encodeURIComponent(`[Portfolio] ${payload.subject}`);
      const mailtoBody = encodeURIComponent(
        `Hi Kanike,\n\nName: ${payload.name}\nEmail: ${payload.email}\n\n${payload.message}`
      );
      window.location.href = `mailto:${RECIPIENT_EMAIL}?subject=${mailtoSubject}&body=${mailtoBody}`;

      showFeedback(
        "info",
        `Validation passed! No backend email endpoint is configured on this static site, so your default email app was opened with a draft to ${RECIPIENT_EMAIL}.`
      );
    });
  }

  function initThemeToggle() {
    const toggleBtn = document.getElementById("theme-toggle");
    const labelEl = document.getElementById("theme-toggle-label");
    if (!toggleBtn) return;

    function applyTheme(theme, persist) {
      const isDark = theme === "dark";
      document.documentElement.setAttribute("data-theme", theme);
      toggleBtn.setAttribute("aria-pressed", String(isDark));
      toggleBtn.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
      if (labelEl) {
        labelEl.textContent = isDark ? "Light" : "Dark";
      }
      if (persist) {
        try {
          localStorage.setItem("ky-portfolio-theme", theme);
        } catch (_err) {
          /* Ignore storage restrictions */
        }
      }
      window.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
    }

    const current = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(current, false);

    toggleBtn.addEventListener("click", () => {
      const active = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      applyTheme(active === "dark" ? "light" : "dark", true);
    });
  }

  window.initInteractions = function initInteractions() {
    initThemeToggle();
    initNavigation();
    initSkillsShowcase();
    initProjectSiteSwitcher();
    initContactForm();
  };
})();
