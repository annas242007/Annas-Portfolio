const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pointerFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

const header = document.querySelector(".site-header");
const progressBar = document.querySelector(".scroll-progress");
const backToTop = document.querySelector(".back-to-top");

function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - document.documentElement.clientHeight;

  header.classList.toggle("scrolled", y > 10);
  progressBar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
  backToTop.classList.toggle("show", y > 600);
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

if (backToTop) {
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });
}

const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");

function closeMenu() {
  if (!navMenu) return;
  navMenu.classList.remove("open");
  navToggle.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("menu-open");
}

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const open = navMenu.classList.toggle("open");
    navToggle.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.classList.contains("open")) {
      closeMenu();
      navToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024 && navMenu.classList.contains("open")) {
      closeMenu();
    }
  });
}

document.querySelectorAll("[data-stagger]").forEach((group) => {
  const step = Number(group.dataset.stagger) || 80;
  Array.from(group.children).forEach((child, index) => {
    child.classList.add("reveal");
    child.style.transitionDelay = Math.min(index, 8) * step + "ms";
  });
});

const revealEls = document.querySelectorAll(".reveal");

if (reduceMotion) {
  revealEls.forEach((el) => el.classList.add("visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
}

const typedEl = document.querySelector(".typed");
const roles = ["AI Undergraduate", "Python Learner", "Sales Professional", "Agentic AI Enthusiast"];

if (typedEl) {
  const startText = typedEl.textContent.trim() || roles[0];

  if (reduceMotion) {
    typedEl.textContent = startText;
  } else {
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let deleting = false;
    typedEl.textContent = roles[0];

    const type = () => {
      const current = roles[roleIndex];

      if (!deleting) {
        charIndex++;
        typedEl.textContent = current.slice(0, charIndex);
        if (charIndex >= current.length) {
          deleting = true;
          window.setTimeout(type, 1700);
          return;
        }
      } else {
        charIndex--;
        typedEl.textContent = current.slice(0, charIndex);
        if (charIndex <= 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          window.setTimeout(type, 420);
          return;
        }
      }

      window.setTimeout(type, deleting ? 42 : 88);
    };

    window.setTimeout(type, 1600);
  }
}

const sections = Array.from(document.querySelectorAll("section[id]"));
const navLinks = Array.from(document.querySelectorAll('.nav-menu a[href^="#"]'));

if (sections.length && navLinks.length) {
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((link) => {
          const active = link.getAttribute("href") === "#" + id;
          link.classList.toggle("active", active);
          if (active) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  sections.forEach((section) => spy.observe(section));
}

const profileCard = document.querySelector(".profile-card");
const heroVisual = document.querySelector(".hero-visual");

if (profileCard && heroVisual && pointerFine && !reduceMotion) {
  heroVisual.addEventListener("mousemove", (event) => {
    const rect = profileCard.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    profileCard.style.transform =
      "rotateX(" + (-py * 8).toFixed(2) + "deg) rotateY(" + (px * 10).toFixed(2) + "deg)";
  });

  heroVisual.addEventListener("mouseleave", () => {
    profileCard.style.transform = "";
  });
}

if (pointerFine && !reduceMotion) {
  document.body.classList.add("pointer-fine");
  window.addEventListener(
    "pointermove",
    (event) => {
      document.documentElement.style.setProperty("--mx", event.clientX + "px");
      document.documentElement.style.setProperty("--my", event.clientY + "px");
    },
    { passive: true }
  );
}

const contactForm = document.querySelector(".contact-form");
const formStatus = document.querySelector(".form-status");

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name || !email || !message || !contactForm.checkValidity()) {
      formStatus.style.color = "#fca5a5";
      formStatus.textContent = "Please fill in every field with a valid email address.";
      const firstInvalid = contactForm.querySelector(":invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const subject = encodeURIComponent("Portfolio enquiry from " + name);
    const body = encodeURIComponent("Name: " + name + "\nEmail: " + email + "\n\n" + message);

    formStatus.style.color = "";
    formStatus.textContent = "Opening your email app…";
    window.location.href = "mailto:annasbintauqeer2@gmail.com?subject=" + subject + "&body=" + body;
    contactForm.reset();
  });
}
