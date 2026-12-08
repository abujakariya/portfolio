// ============================================================
//  JAKARIYA PORTFOLIO — MAIN JS
// ============================================================

// ---- MATRIX RAIN EFFECT (Name & Info characters only, Golden & Red) ----
(function initMatrix() {
  const canvas = document.getElementById('matrixCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const chars = 'MDABUJAKARIYAITPROMERNCYBERSEC01'.split('');
  let fontSize = 14;
  let columns = 0;
  let drops = [];

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    columns = Math.floor(canvas.width / fontSize);
    drops = Array.from({ length: columns }, () => Math.random() * -40);
  }
  resize();
  window.addEventListener('resize', resize);

  function draw() {
    ctx.fillStyle = 'rgba(5, 11, 26, 0.09)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${fontSize}px "Fira Code", monospace`;

    for (let i = 0; i < drops.length; i++) {
      const char = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillStyle = (i % 5 === 0) ? '#7dd3fc' : '#38bdf8';
      ctx.fillText(char, i * fontSize, drops[i] * fontSize);
      if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    }
  }
  setInterval(draw, 50);
})();

// ---- TYPEWRITER ----
const titles = [
  "Fresher IT & Cyber Security Graduate",
  "Entry-Level MERN Stack Developer",
  "Aspiring SOC & Cyber Security Analyst",
  "Trained IT Support & Web Developer",
  "Seeking Full-Time Junior Tech Role",
];
let tIdx = 0, cIdx = 0, deleting = false;
const el = document.getElementById('typewriter');

function typeLoop() {
  const word = titles[tIdx];
  if (!deleting) {
    el.textContent = word.slice(0, ++cIdx);
    if (cIdx === word.length) {
      deleting = true;
      setTimeout(typeLoop, 1800);
      return;
    }
  } else {
    el.textContent = word.slice(0, --cIdx);
    if (cIdx === 0) {
      deleting = false;
      tIdx = (tIdx + 1) % titles.length;
      setTimeout(typeLoop, 400);
      return;
    }
  }
  setTimeout(typeLoop, deleting ? 50 : 90);
}
typeLoop();

// ---- SKILL BAR ANIMATION (Intersection Observer) ----
const skillFills = document.querySelectorAll('.skill-fill');
const skillObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const fill = entry.target;
      fill.style.width = fill.dataset.width + '%';
      skillObs.unobserve(fill);
    }
  });
}, { threshold: 0.3 });
skillFills.forEach(fill => skillObs.observe(fill));

// ---- FADE IN SECTIONS ----
const fadeEls = document.querySelectorAll('.section, .timeline-item, .cert-card, .skill-card, .it-card, .cyber-category');
const fadeObs = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      entry.target.style.transitionDelay = `${(i % 4) * 0.08}s`;
      fadeObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.05, rootMargin: '60px 0px' });
fadeEls.forEach(el => { el.classList.add('fade-in'); fadeObs.observe(el); });

// ---- SKILL FILTER ----
const filterBtns   = document.querySelectorAll('.filter-btn');
const skillCards   = document.querySelectorAll('#mernSkillsGrid .skill-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    skillCards.forEach(card => {
      if (f === 'all' || card.dataset.category === f) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// ---- HAMBURGER MENU ----
const hamburger = document.getElementById('hamburger');
const nav       = document.querySelector('nav');
hamburger.addEventListener('click', () => nav.classList.toggle('open'));
document.addEventListener('click', (e) => {
  if (!hamburger.contains(e.target) && !nav.contains(e.target)) {
    nav.classList.remove('open');
  }
});

// ---- ACTIVE NAV HIGHLIGHT ----
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('nav a');
const navObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => link.classList.remove('active-nav'));
      const link = document.querySelector(`nav a[href="#${entry.target.id}"]`);
      if (link) link.classList.add('active-nav');
    }
  });
}, { rootMargin: '-40% 0px -40% 0px' });
sections.forEach(s => navObs.observe(s));

// ---- BACKEND API INTEGRATION ----
const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:5000' : '';

// Track visitor count, IP & device info when backend is running
fetch(`${API_BASE}/api/analytics/visit`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    page: window.location.pathname || '/',
    screen: `${window.screen.width}x${window.screen.height}`
  })
}).catch(() => {});

// ---- CONTACT FORM (Saves to Backend DB, with offline localStorage fallback) ----
const form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const orig = btn.textContent;
    const inputs = form.querySelectorAll('input, textarea');
    const payload = {
      name: inputs[0].value.trim(),
      email: inputs[1].value.trim(),
      subject: inputs[2].value.trim(),
      message: inputs[3].value.trim()
    };

    btn.textContent = 'Sending...';
    btn.disabled = true;

    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Server error');
      btn.textContent = '✔ Saved to Database!';
      btn.style.background = '#38bdf8';
      form.reset();
    } catch {
      const saved = JSON.parse(localStorage.getItem('portfolio_messages') || '[]');
      saved.unshift({ ...payload, createdAt: new Date().toISOString() });
      localStorage.setItem('portfolio_messages', JSON.stringify(saved));
      btn.textContent = '✔ Message Saved!';
      btn.style.background = '#38bdf8';
      form.reset();
    }

    setTimeout(() => {
      btn.textContent = orig;
      btn.style.background = '';
      btn.disabled = false;
    }, 3000);
  });
}

// ---- ACTIVE NAV STYLE ----
const style = document.createElement('style');
style.textContent = `nav a.active-nav { color: var(--accent) !important; }`;
document.head.appendChild(style);

// ---- CERTIFICATE MODAL ----
function openCertModal(card) {
  const img = card.querySelector('img');
  const title = card.querySelector('h3')?.textContent || '';
  const sub = card.querySelector('p')?.textContent || '';
  const modal = document.getElementById('certModal');
  document.getElementById('certModalImg').src = img.src;
  document.getElementById('certModalCaption').textContent = `${title} — ${sub}`;
  modal.classList.add('open');
}
function closeCertModal() {
  document.getElementById('certModal').classList.remove('open');
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeCertModal();
});
