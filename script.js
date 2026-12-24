/* =========================================================
   DARSH MISHRA — PORTFOLIO INTERACTIONS
   Progressive enhancement: content remains usable without JS.
   ========================================================= */

"use strict";

/* 01. Small DOM helpers */
const select = (selector, scope = document) =>
  scope.querySelector(selector);

const selectAll = (selector, scope = document) =>
  [...scope.querySelectorAll(selector)];

/* 02. Shared accessibility and motion preferences */
document.documentElement.classList.add("js-ready");

const reducedMotionQuery = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

function updateMotionPreference() {
  document.documentElement.classList.toggle(
    "reduced-motion",
    reducedMotionQuery.matches
  );
}

updateMotionPreference();

if (typeof reducedMotionQuery.addEventListener === "function") {
  reducedMotionQuery.addEventListener("change", updateMotionPreference);
}

/* 03. Keep the copyright year current */
selectAll("[data-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});

/* 04. Mobile navigation */
const menuToggle = select(".menu-toggle");
const mainNav = select(".main-nav");

function closeMobileMenu({ restoreFocus = false } = {}) {
  if (!menuToggle || !mainNav) return;

  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
  mainNav.classList.remove("is-open", "open", "active");

  if (restoreFocus) {
    menuToggle.focus();
  }
}

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isExpanded =
      menuToggle.getAttribute("aria-expanded") === "true";

    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute(
      "aria-label",
      isExpanded ? "Open navigation" : "Close navigation"
    );

    mainNav.classList.toggle("is-open", !isExpanded);
  });

  selectAll("a", mainNav).forEach((link) => {
    link.addEventListener("click", () => {
      closeMobileMenu();
    });
  });

  // Close the menu when the user clicks outside it.
  document.addEventListener("click", (event) => {
    if (
      menuToggle.getAttribute("aria-expanded") === "true" &&
      !mainNav.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      closeMobileMenu();
    }
  });

  // Restore a predictable state when returning to desktop width.
  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) {
      closeMobileMenu();
    }
  });
}

/* 05. Reveal-on-scroll enhancement */
const revealTargets = selectAll(
  ".feature-card, .spotlight-card, .story-card, .timeline-item, " +
  ".project-card, .achievement-card, .skill-panel, " +
  ".strength-grid article, .learning-grid article, .values-grid article"
);

if (
  "IntersectionObserver" in window &&
  !reducedMotionQuery.matches
) {
  revealTargets.forEach((element) => {
    element.classList.add("reveal");
  });

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -35px 0px",
    }
  );

  revealTargets.forEach((element) => {
    revealObserver.observe(element);
  });
} else {
  // Ensure content stays visible when animation is unavailable.
  revealTargets.forEach((element) => {
    element.classList.add("is-visible");
  });
}

/* 06. Contact form: validation + Formspree submission */
const contactForm = select("#contact-form");

if (contactForm) {
  const nameInput = select("#name", contactForm);
  const emailInput = select("#email", contactForm);
  const messageInput = select("#message", contactForm);
  const consentInput = select("#consent", contactForm);
  const resultBox = select("#form-result", contactForm);
  const messageCount = select("#message-count", contactForm);
  const submitButton = select('[type="submit"]', contactForm);

  const MAX_NAME_LENGTH = 100;
  const MAX_EMAIL_LENGTH = 254;
  const MAX_MESSAGE_LENGTH = 1000;

  const validators = {
    name() {
      const value = nameInput.value.trim();

      if (!value) {
        return "Please enter your name.";
      }

      if (value.length < 2) {
        return "Your name must contain at least 2 characters.";
      }

      if (value.length > MAX_NAME_LENGTH) {
        return `Please keep your name under ${MAX_NAME_LENGTH} characters.`;
      }

      return "";
    },

    email() {
      const value = emailInput.value.trim();

      if (!value) {
        return "Please enter your email address.";
      }

      if (value.length > MAX_EMAIL_LENGTH) {
        return "Please enter a shorter email address.";
      }

      // Practical format check; the browser also validates type="email".
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return "Please enter a valid email address.";
      }

      return "";
    },

    message() {
      const value = messageInput.value.trim();

      if (!value) {
        return "Please enter your message.";
      }

      if (value.length < 10) {
        return "Please write at least 10 characters.";
      }

      if (value.length > MAX_MESSAGE_LENGTH) {
        return `Please keep your message to ${MAX_MESSAGE_LENGTH} characters or fewer.`;
      }

      return "";
    },
  };

  function setFieldError(fieldName, message) {
    const input = select(`#${fieldName}`, contactForm);
    const error = select(`#${fieldName}-error`, contactForm);

    if (!input) return;

    input.setAttribute("aria-invalid", String(Boolean(message)));

    if (error) {
      error.textContent = message;
    }

    if (message) {
      input.setAttribute("aria-describedby", `${fieldName}-error`);
    } else {
      input.removeAttribute("aria-describedby");
    }
  }

  function validateField(fieldName) {
    const validator = validators[fieldName];

    if (!validator) return true;

    const message = validator();
    setFieldError(fieldName, message);

    return !message;
  }

  function updateMessageCount() {
    if (!messageInput || !messageCount) return;

    const count = messageInput.value.length;

    messageCount.textContent = `${count} / ${MAX_MESSAGE_LENGTH}`;

    messageCount.style.color =
      count > MAX_MESSAGE_LENGTH ? "var(--danger)" : "";
  }

  function showResult(message, isError = false) {
    if (!resultBox) return;

    resultBox.hidden = false;
    resultBox.textContent = message;
    resultBox.classList.toggle("is-error", isError);
    resultBox.setAttribute("role", isError ? "alert" : "status");
  }

  function clearResult() {
    if (!resultBox) return;

    resultBox.hidden = true;
    resultBox.textContent = "";
    resultBox.classList.remove("is-error");
    resultBox.setAttribute("role", "status");
  }

  function clearErrors() {
    ["name", "email", "message"].forEach((fieldName) => {
      setFieldError(fieldName, "");
    });
  }

  function focusFirstInvalidField() {
    const firstInvalid = select('[aria-invalid="true"]', contactForm);

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    if (consentInput && !consentInput.checked) {
      consentInput.focus();
    }
  }

  function validateConsent() {
    if (consentInput && !consentInput.checked) {
      showResult(
        "Please confirm that your information may be processed to respond to your enquiry.",
        true
      );

      consentInput.focus();
      return false;
    }

    return true;
  }

  // Check fields as visitors leave them.
  nameInput?.addEventListener("blur", () => {
    validateField("name");
  });

  emailInput?.addEventListener("blur", () => {
    validateField("email");
  });

  messageInput?.addEventListener("blur", () => {
    validateField("message");
  });

  // Update the character counter while typing.
  messageInput?.addEventListener("input", () => {
    updateMessageCount();
    validateField("message");
  });

  nameInput?.addEventListener("input", () => {
    if (nameInput.getAttribute("aria-invalid") === "true") {
      validateField("name");
    }
  });

  emailInput?.addEventListener("input", () => {
    if (emailInput.getAttribute("aria-invalid") === "true") {
      validateField("email");
    }
  });

  // Remove stale submission messages when the visitor edits the form.
  contactForm.addEventListener("input", clearResult);
  contactForm.addEventListener("change", clearResult);

  // Keep the consent checkbox's validation state current.
  consentInput?.addEventListener("change", () => {
    if (consentInput.checked) {
      clearResult();
    }
  });

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Prevent double submissions.
    if (submitButton?.disabled) return;

    clearResult();

    // Run native browser validation first, including required fields.
    if (!contactForm.reportValidity()) {
      return;
    }

    const nameIsValid = validateField("name");
    const emailIsValid = validateField("email");
    const messageIsValid = validateField("message");
    const consentIsValid = validateConsent();

    if (
      !nameIsValid ||
      !emailIsValid ||
      !messageIsValid ||
      !consentIsValid
    ) {
      focusFirstInvalidField();
      return;
    }

    // Verify that the form points to a real Formspree-style endpoint.
    const endpoint = contactForm.action;

    let parsedEndpoint;

    try {
      parsedEndpoint = new URL(endpoint);
    } catch {
      showResult(
        "The contact form endpoint is invalid. Please check the form configuration.",
        true
      );
      return;
    }

    const validEndpoint =
      parsedEndpoint.protocol === "https:" &&
      parsedEndpoint.hostname === "formspree.io" &&
      /^\/f\/[A-Za-z0-9]+\/?$/.test(parsedEndpoint.pathname);

    if (!validEndpoint) {
      showResult(
        "The contact form has not been connected correctly. Please check the Formspree endpoint.",
        true
      );
      return;
    }

    const originalButtonHTML = submitButton
      ? submitButton.innerHTML
      : "";

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute("aria-disabled", "true");
      submitButton.textContent = "Sending...";
    }

    contactForm.setAttribute("aria-busy", "true");

    try {
      const formData = new FormData(contactForm);

      // Normalise important fields before sending.
      formData.set("name", nameInput.value.trim());
      formData.set("email", emailInput.value.trim());
      formData.set("message", messageInput.value.trim());

      // Optional fields are already included by FormData when present:
      // organisation, subject, topic, and consent.

      const response = await fetch(endpoint, {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
        },
      });

      let data = {};

      try {
        data = await response.json();
      } catch {
        // The error handling below covers non-JSON responses.
      }

      if (!response.ok || data.errors) {
        const detail = Array.isArray(data.errors)
          ? data.errors
              .map((error) => error.message)
              .filter(Boolean)
              .join(" ")
          : "";

        throw new Error(
          detail ||
            "The form service could not accept your message. Please try again."
        );
      }

      const senderName = nameInput.value.trim();

      showResult(
        `Thank you, ${senderName}. Your message has been submitted successfully.`
      );

      contactForm.reset();
      clearErrors();
      updateMessageCount();

      // Keep the confirmation visible after the form resets.
      if (resultBox) {
        resultBox.hidden = false;
      }
    } catch (error) {
      console.error("Contact form submission failed:", error);

      showResult(
        error instanceof TypeError
          ? "We couldn't connect to the form service. Please check your internet connection and try again."
          : error.message ||
              "Your message could not be submitted. Please try again.",
        true
      );
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-disabled");
        submitButton.innerHTML = originalButtonHTML;
      }

      contactForm.removeAttribute("aria-busy");
    }
  });

  updateMessageCount();
}

/* 07. Placeholder social links */
selectAll("[data-placeholder-link]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();

    const label = link.textContent
      .trim()
      .replace(/\s*[↗↗]\s*$/, "")
      .trim();

    window.alert(
      `This ${label} link is a placeholder. Replace its href="#" in contact.html with your real profile URL before publishing.`
    );
  });
});

/* 08. Active navigation item */
const currentPath =
  window.location.pathname.split("/").pop() || "index.html";

selectAll(".main-nav a[href]").forEach((link) => {
  const href = link.getAttribute("href");

  if (!href) return;

  const linkPath = href.split("#")[0] || currentPath;

  if (linkPath === currentPath) {
    link.classList.add("active");
  } else {
    link.classList.remove("active");
  }
});

/* 09. Keyboard interaction: Escape closes the mobile menu */
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  if (
    menuToggle &&
    mainNav &&
    menuToggle.getAttribute("aria-expanded") === "true"
  ) {
    closeMobileMenu({ restoreFocus: true });
  }
});

/* 10. Safe behaviour for links opening new tabs */
selectAll('a[target="_blank"]').forEach((link) => {
  const rel = new Set(
    (link.getAttribute("rel") || "")
      .split(/\s+/)
      .filter(Boolean)
  );

  rel.add("noopener");
  rel.add("noreferrer");

  link.setAttribute("rel", [...rel].join(" "));
});

/* 11. Back-to-top links */
selectAll("[data-back-to-top]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();

    window.scrollTo({
      top: 0,
      behavior: reducedMotionQuery.matches ? "auto" : "smooth",
    });
  });
});