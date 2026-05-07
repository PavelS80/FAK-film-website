/* FAK FILM — Main JS */

// ── Language ──────────────────────────────────────────────
let lang = 'cs';
const LANGS = ['cs', 'en', 'sk', 'hu', 'de', 'ru'];

function applyLang(l) {
  lang = l;
  document.documentElement.lang = l;

  document.querySelectorAll('[data-cs]').forEach(el => {
    el.textContent = el.dataset[l] ?? el.dataset.en ?? el.dataset.cs;
  });
  document.querySelectorAll('input[data-cs], textarea[data-cs]').forEach(el => {
    el.placeholder = el.dataset[l] ?? el.dataset.en ?? el.dataset.cs;
  });
  document.querySelectorAll('select option[data-cs]').forEach(opt => {
    opt.textContent = opt.dataset[l] ?? opt.dataset.en ?? opt.dataset.cs;
  });
  document.querySelectorAll('.nav__lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === l);
  });
}

document.querySelectorAll('.nav__lang-btn').forEach(btn => {
  btn.addEventListener('click', () => applyLang(btn.dataset.lang));
});

// ── Nav scroll effect ─────────────────────────────────────
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 60);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ── Mobile menu ───────────────────────────────────────────
const navToggle = document.getElementById('navToggle');
const navMenu   = document.getElementById('navMenu');

navToggle.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  navToggle.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

navMenu.querySelectorAll('.nav__link').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    navToggle.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// ── Smooth scroll ─────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = nav.offsetHeight + 16;
    window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
  });
});

// ── Scroll reveal ─────────────────────────────────────────
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    revealObs.unobserve(entry.target);
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

const gridObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const items = entry.target.querySelectorAll('[data-reveal]');
    items.forEach((el, i) => {
      setTimeout(() => {
        el.classList.add('visible');
        revealObs.unobserve(el);
      }, i * 90);
    });
    gridObs.unobserve(entry.target);
  });
}, { threshold: 0.05 });

document.querySelectorAll('[data-reveal]').forEach(el => revealObs.observe(el));
document.querySelectorAll(
  '.studio-specs, .facility-grid, .location__cards, .docs__grid, .grounds__features, .about__grid, .grounds__grid, .contact__grid'
).forEach(grid => gridObs.observe(grid));

// ── Active nav link ───────────────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav__link');

window.addEventListener('scroll', () => {
  const pos = window.scrollY + nav.offsetHeight + 60;
  sections.forEach(sec => {
    if (pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight) {
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + sec.id);
      });
    }
  });
}, { passive: true });

// ── Contact form (Formspree) ──────────────────────────────
const FORMSPREE_ID = 'YOUR_FORM_ID';
const form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    const origText = btn.textContent;

    btn.disabled = true;
    const sendingText = { cs:'Odesílám…', en:'Sending…', sk:'Odosielam…', hu:'Küldés…', de:'Sende…', ru:'Отправка…' };
    btn.textContent = sendingText[lang] ?? sendingText.en;

    const data = new FormData(form);
    const subjectMap = {
      cs: `Poptávka pronájmu — ${data.get('name')}`,
      en: `Studio Rental Inquiry — ${data.get('name')}`,
      sk: `Dopyt prenájmu — ${data.get('name')}`,
      hu: `Bérleti érdeklődés — ${data.get('name')}`,
      de: `Mietanfrage — ${data.get('name')}`,
      ru: `Запрос аренды — ${data.get('name')}`
    };
    data.append('_subject', subjectMap[lang] ?? subjectMap.en);

    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST', body: data, headers: { 'Accept': 'application/json' }
      });
      if (res.ok) {
        const okText = { cs:'✓ Zpráva odeslána', en:'✓ Message Sent', sk:'✓ Správa odoslaná', hu:'✓ Üzenet elküldve', de:'✓ Nachricht gesendet', ru:'✓ Сообщение отправлено' };
        btn.textContent = okText[lang] ?? okText.en;
        btn.style.background = '#2e6b2e';
        form.reset();
      } else { throw new Error('server'); }
    } catch {
      const name    = data.get('name') || '';
      const email   = data.get('email') || '';
      const type    = data.get('type') || '';
      const message = data.get('message') || '';
      const subject = encodeURIComponent(subjectMap[lang] ?? subjectMap.en);
      const body    = encodeURIComponent(`Jméno/Name: ${name}\nEmail: ${email}\nTyp: ${type}\n\n${message}`);
      window.location.href = `mailto:info@fakfilm.cz?subject=${subject}&body=${body}`;
      const openText = { cs:'✓ Otevírám e-mail…', en:'✓ Opening email…', sk:'✓ Otváram e-mail…', hu:'✓ E-mail megnyitása…', de:'✓ E-Mail öffnen…', ru:'✓ Открываю почту…' };
      btn.textContent = openText[lang] ?? openText.en;
      btn.style.background = '#2e6b2e';
    }

    setTimeout(() => {
      btn.disabled = false;
      btn.style.background = '';
      btn.textContent = origText;
    }, 3500);
  });
}

// ── Marquee duplicate (seamless loop) ─────────────────────
const marqueeInner = document.querySelector('.marquee__inner');
if (marqueeInner) {
  const clone = marqueeInner.cloneNode(true);
  marqueeInner.parentElement.appendChild(clone);
}

// ── Parallax hero title (subtle) ─────────────────────────
const heroTitle = document.querySelector('.hero__title');
if (heroTitle && window.matchMedia('(min-width: 768px)').matches) {
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y < window.innerHeight) {
      heroTitle.style.transform = `translateY(${y * 0.18}px)`;
    }
  }, { passive: true });
}
