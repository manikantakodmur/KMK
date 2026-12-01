/**
 * Portfolio – K. Manikanta
 * main.js – All interactive behaviour
 */

'use strict';

/* ═══════════════════════════════════════════════════════════
   1. NAVBAR — scroll style + mobile menu
═══════════════════════════════════════════════════════════ */
const navbar     = document.getElementById('navbar');
const hamburger  = document.getElementById('hamburger');
const navLinks   = document.getElementById('navLinks');
const allLinks   = document.querySelectorAll('.nav-link');

function handleNavbarScroll () {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });
handleNavbarScroll();   // run once on load

hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
  // Prevent body scroll while menu is open
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close mobile menu when a link is clicked
allLinks.forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

// Close on outside click
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target) && navLinks.classList.contains('open')) {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
});


/* ═══════════════════════════════════════════════════════════
   2. ACTIVE NAV LINK — highlight current section
═══════════════════════════════════════════════════════════ */
const sections = document.querySelectorAll('section[id]');

function updateActiveLink () {
  const scrollPos = window.scrollY + 100;

  sections.forEach(section => {
    const top    = section.offsetTop;
    const bottom = top + section.offsetHeight;
    const id     = section.getAttribute('id');
    const link   = document.querySelector(`.nav-link[href="#${id}"]`);

    if (link) {
      if (scrollPos >= top && scrollPos < bottom) {
        allLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    }
  });
}

window.addEventListener('scroll', updateActiveLink, { passive: true });
updateActiveLink();


/* ═══════════════════════════════════════════════════════════
   3. TYPED TEXT ANIMATION — hero role cycling
═══════════════════════════════════════════════════════════ */
const typedEl = document.getElementById('typedText');
const phrases = [
  'Aspiring Software Developer',
  'CSE Student @ PESITM',
  'Problem Solver',
  'Python Programmer',
  'Tech Enthusiast',
];

let phraseIndex  = 0;
let charIndex    = 0;
let isDeleting   = false;
let typingTimer;

function typeEffect () {
  const current = phrases[phraseIndex];

  if (isDeleting) {
    charIndex--;
    typedEl.textContent = current.slice(0, charIndex);
  } else {
    charIndex++;
    typedEl.textContent = current.slice(0, charIndex);
  }

  let delay = isDeleting ? 50 : 90;

  if (!isDeleting && charIndex === current.length) {
    delay = 2000;         // pause at end
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    delay = 400;          // pause before next phrase
  }

  typingTimer = setTimeout(typeEffect, delay);
}

typeEffect();


/* ═══════════════════════════════════════════════════════════
   4. SCROLL REVEAL — fade-up elements on scroll
═══════════════════════════════════════════════════════════ */
const revealTargets = document.querySelectorAll(
  '.skill-card, .project-card, .edu-card, .contact-card, ' +
  '.contact-form-wrap, .about-grid, .stat-card, .highlight-item, ' +
  '.timeline-item, .section-header'
);

// Wrap each in a .reveal class so CSS handles the transition
revealTargets.forEach((el, i) => {
  el.classList.add('reveal');
  // Stagger siblings within the same parent grid
  const siblings = el.parentElement
    ? Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal'))
    : [];
  const sibIndex = siblings.indexOf(el);
  if (sibIndex > 0) {
    el.style.transitionDelay = `${sibIndex * 0.08}s`;
  }
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

revealTargets.forEach(el => revealObserver.observe(el));


/* ═══════════════════════════════════════════════════════════
   5. SKILL BAR ANIMATION — fill bars when in view
═══════════════════════════════════════════════════════════ */
const skillBars = document.querySelectorAll('.skill-bar');

const barObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar   = entry.target;
        const level = bar.getAttribute('data-level') || '0';
        bar.style.width = level + '%';
        barObserver.unobserve(bar);
      }
    });
  },
  { threshold: 0.3 }
);

skillBars.forEach(bar => barObserver.observe(bar));


/* ═══════════════════════════════════════════════════════════
   6. BACK-TO-TOP BUTTON
═══════════════════════════════════════════════════════════ */
const backBtn = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  backBtn.classList.toggle('visible', window.scrollY > 500);
}, { passive: true });

backBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ═══════════════════════════════════════════════════════════
   7. CONTACT FORM — validation + Formspree submission
═══════════════════════════════════════════════════════════ */

/**
 * HOW TO ACTIVATE THE CONTACT FORM
 * ----------------------------------
 * 1. Go to https://formspree.io and create a free account.
 * 2. Create a new form → copy the endpoint URL (looks like
 *    https://formspree.io/f/xxxxxxxx).
 * 3. Replace the placeholder below with that URL.
 */
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/YOUR_FORM_ID';

const form       = document.getElementById('contactForm');
const submitBtn  = document.getElementById('submitBtn');
const statusEl   = document.getElementById('formStatus');

const fields = {
  name:    { el: document.getElementById('name'),    error: document.getElementById('nameError') },
  email:   { el: document.getElementById('email'),   error: document.getElementById('emailError') },
  subject: { el: document.getElementById('subject'), error: document.getElementById('subjectError') },
  message: { el: document.getElementById('message'), error: document.getElementById('messageError') },
};

function validateEmail (val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

function validateField (key) {
  const { el, error } = fields[key];
  const val = el.value.trim();
  let msg = '';

  if (!val) {
    msg = 'This field is required.';
  } else if (key === 'email' && !validateEmail(val)) {
    msg = 'Please enter a valid email address.';
  } else if (key === 'name' && val.length < 2) {
    msg = 'Name must be at least 2 characters.';
  } else if (key === 'message' && val.length < 10) {
    msg = 'Message must be at least 10 characters.';
  }

  error.textContent = msg;
  el.classList.toggle('invalid', !!msg);
  return !msg;
}

// Live validation on blur
Object.keys(fields).forEach(key => {
  fields[key].el.addEventListener('blur', () => validateField(key));
  fields[key].el.addEventListener('input', () => {
    if (fields[key].el.classList.contains('invalid')) validateField(key);
  });
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Validate all fields first
  const valid = Object.keys(fields).map(validateField).every(Boolean);
  if (!valid) return;

  // Check placeholder endpoint
  if (FORMSPREE_ENDPOINT.includes('YOUR_FORM_ID')) {
    statusEl.textContent =
      '⚙️ Form not yet connected. Replace FORMSPREE_ENDPOINT in js/main.js with your Formspree URL.';
    statusEl.className = 'form-status error';
    return;
  }

  // Disable button and show loading state
  submitBtn.disabled = true;
  const originalHtml = submitBtn.innerHTML;
  submitBtn.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round"
      style="animation:spin .8s linear infinite">
      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
    </svg>
    Sending…
  `;

  // Add spin keyframe if not present
  if (!document.getElementById('spinStyle')) {
    const style = document.createElement('style');
    style.id = 'spinStyle';
    style.textContent = '@keyframes spin{to{transform:rotate(360deg)}}';
    document.head.appendChild(style);
  }

  try {
    const data = new FormData(form);
    const res  = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      body: data,
      headers: { 'Accept': 'application/json' },
    });

    if (res.ok) {
      statusEl.textContent = '✅ Message sent! I will get back to you soon.';
      statusEl.className = 'form-status success';
      form.reset();
      Object.values(fields).forEach(({ el }) => el.classList.remove('invalid'));
    } else {
      const json = await res.json().catch(() => ({}));
      const msg  = json?.errors?.map(e => e.message).join(', ') || 'Something went wrong.';
      statusEl.textContent = `❌ ${msg}`;
      statusEl.className = 'form-status error';
    }
  } catch {
    statusEl.textContent = '❌ Network error. Please try emailing me directly.';
    statusEl.className = 'form-status error';
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalHtml;
    // Clear status after 6 seconds
    setTimeout(() => { statusEl.textContent = ''; statusEl.className = 'form-status'; }, 6000);
  }
});


/* ═══════════════════════════════════════════════════════════
   8. SMOOTH SCROLL — polyfill for older Safari
═══════════════════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 72;   // navbar height
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});


/* ═══════════════════════════════════════════════════════════
   9. KEYBOARD ACCESSIBILITY — Escape closes mobile menu
═══════════════════════════════════════════════════════════ */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navLinks.classList.contains('open')) {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    hamburger.focus();
  }
});
