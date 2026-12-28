(function () {
  "use strict";

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const toastEl = document.getElementById("toast");
  const currentYearEl = document.getElementById("current-year");

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Dark / Light Theme Toggle with localStorage Persistence
     ------------------------------------------------------------------------ */
  const THEME_KEY = "portfolio-theme";

  function applyTheme(theme) {
    const resolved = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", resolved);

    if (themeToggle) {
      const nextMode = resolved === "dark" ? "light" : "dark";
      themeToggle.setAttribute("aria-label", `Switch to ${nextMode} mode`);
    }
  }

  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch {
      // Ignore storage access issues
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  applyTheme(getPreferredTheme());

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      root.classList.add("theme-transition");
      applyTheme(next);
      setTimeout(() => root.classList.remove("theme-transition"), 300);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore storage access issues
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  function setMenuOpen(isOpen) {
    if (!primaryNav || !menuToggle) return;
    primaryNav.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = primaryNav.classList.contains("open");
      setMenuOpen(!isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("open")) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        primaryNav.classList.contains("open") &&
        !primaryNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Active Navigation Link Highlighting on Scroll
     ------------------------------------------------------------------------ */
  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    const setActiveLink = (id) => {
      navLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${id}`;
        link.classList.toggle("active", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     5. Progressive Scroll Reveal Animation
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (revealItems.length && !prefersReducedMotion && "IntersectionObserver" in window) {
    root.classList.add("reveal-ready");

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("in-view"));
  }

  /* ------------------------------------------------------------------------
     6. Project Category Filtering
     ------------------------------------------------------------------------ */
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));

  if (filterButtons.length && projectCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.dataset.filter || "all";

        filterButtons.forEach((button) => {
          const isActive = button === btn;
          button.classList.toggle("active", isActive);
          button.setAttribute("aria-pressed", String(isActive));
        });

        projectCards.forEach((card) => {
          const categories = (card.dataset.category || "").split(/\s+/).filter(Boolean);
          const shouldShow = selected === "all" || categories.includes(selected);

          card.classList.toggle("is-hidden", !shouldShow);
          card.classList.remove("is-entering");

          if (shouldShow && !prefersReducedMotion) {
            void card.offsetWidth;
            card.classList.add("in-view", "is-entering");
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Toast Feedback for Placeholder Buttons (CV / Demo Links)
     ------------------------------------------------------------------------ */
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;

    if (toastTimer) {
      clearTimeout(toastTimer);
    }

    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3400);
  }

  const downloadCvBtn = document.getElementById("download-cv-btn");
  if (downloadCvBtn) {
    downloadCvBtn.addEventListener("click", (event) => {
      if (downloadCvBtn.dataset.placeholder === "true") {
        event.preventDefault();
        showToast("CV placeholder active — link your PDF file in index.html to enable downloads.");
      }
    });
  }

  document.querySelectorAll("a[data-placeholder='true'][data-demo]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const label = link.dataset.demo || "Project";
      showToast(`${label} link is a placeholder — replace the href in index.html with your live URL.`);
    });
  });

  /* ------------------------------------------------------------------------
     8. Contact Form Validation & Submission Feedback
     ------------------------------------------------------------------------ */
  if (contactForm) {
    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const messageInput = document.getElementById("message");

    const nameError = document.getElementById("name-error");
    const emailError = document.getElementById("email-error");
    const messageError = document.getElementById("message-error");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function setFieldState(input, errorEl, errorMessage) {
      if (!input || !errorEl) return true;
      errorEl.textContent = errorMessage;
      input.classList.toggle("invalid", Boolean(errorMessage));
      input.setAttribute("aria-invalid", errorMessage ? "true" : "false");
      return !errorMessage;
    }

    function validateName() {
      const value = nameInput.value.trim();
      if (!value) return setFieldState(nameInput, nameError, "Please enter your name.");
      if (value.length < 2) return setFieldState(nameInput, nameError, "Name must be at least 2 characters.");
      return setFieldState(nameInput, nameError, "");
    }

    function validateEmail() {
      const value = emailInput.value.trim();
      if (!value) return setFieldState(emailInput, emailError, "Please enter your email address.");
      if (!emailRegex.test(value)) return setFieldState(emailInput, emailError, "Please enter a valid email address.");
      return setFieldState(emailInput, emailError, "");
    }

    function validateMessage() {
      const value = messageInput.value.trim();
      if (!value) return setFieldState(messageInput, messageError, "Please enter a message.");
      if (value.length < 10) return setFieldState(messageInput, messageError, "Message should be at least 10 characters.");
      return setFieldState(messageInput, messageError, "");
    }

    nameInput.addEventListener("input", () => {
      if (nameInput.classList.contains("invalid")) validateName();
    });
    emailInput.addEventListener("input", () => {
      if (emailInput.classList.contains("invalid")) validateEmail();
    });
    messageInput.addEventListener("input", () => {
      if (messageInput.classList.contains("invalid")) validateMessage();
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (formStatus) {
        formStatus.textContent = "";
        formStatus.className = "form-status";
      }

      const isNameValid = validateName();
      const isEmailValid = validateEmail();
      const isMessageValid = validateMessage();

      if (!isNameValid) {
        nameInput.focus();
        return;
      }
      if (!isEmailValid) {
        emailInput.focus();
        return;
      }
      if (!isMessageValid) {
        messageInput.focus();
        return;
      }

      const senderName = nameInput.value.trim();
      contactForm.reset();

      if (formStatus) {
        formStatus.textContent = `Thanks, ${senderName}! Your message has been validated and prepared. Connect a backend service (like Formspree or EmailJS) to receive submissions live.`;
        formStatus.classList.add("success");
      }
    });
  }
})();
