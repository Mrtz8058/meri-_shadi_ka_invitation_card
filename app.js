/* ===================================================================
   SOFIA & ADRIAN — WEDDING INVITATION — script.js
   Sections:
   1. Config (edit this to personalize the site)
   2. Loader
   3. Custom cursor
   4. Particle background
   5. Scroll reveal engine (Framer-Motion-style, via IntersectionObserver)
   6. Dot navigation
   7. Countdown timer (with flip animation)
   8. Open Invitation -> unfold transition -> petals & sparkles
   9. Magnetic + ripple buttons
   10. Gallery + lightbox
   11. Music player
   12. RSVP form validation
   =================================================================== */

/* ============ 1. CONFIG — edit these values to personalize ============ */
const WEDDING_CONFIG = {
  brideName: "Sofia",
  groomName: "Adrian",
  weddingDateISO: "2026-11-14T17:00:00", // local time of the venue
  galleryImageCount: 9
};

document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initCustomCursor();
  initParticles();
  initRevealEngine();
  initDotNav();
  initCountdown();
  initOpenInvitation();
  initMagneticButtons();
  initRippleButtons();
  initGallery();
  initLightbox();
  initMusicPlayer();
  initRsvpForm();
  initHeroParallaxZoom();
});

/* ============ 2. LOADER ============ */
function initLoader(){
  const loader = document.getElementById('loader');
  const fill = document.getElementById('loaderFill');
  const pct = document.getElementById('loaderPct');
  let progress = 0;

  const interval = setInterval(() => {
    // ease toward 100, slows near the end for a premium feel
    progress += (100 - progress) * 0.12 + 1.2;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(() => {
        loader.classList.add('is-done');
        document.body.classList.remove('locked');
        // re-lock until invitation is opened, loader unlock only reveals hero
        document.body.classList.add('locked');
      }, 350);
    }
    fill.style.width = progress + '%';
    pct.textContent = Math.round(progress) + '%';
  }, 90);
}

/* ============ 3. CUSTOM CURSOR ============ */
function initCustomCursor(){
  const ring = document.querySelector('.cursor-ring');
  const dot = document.querySelector('.cursor-dot');
  if (!ring || !dot) return;
  if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

  document.documentElement.classList.add('has-custom-cursor');

  let mouseX = window.innerWidth/2, mouseY = window.innerHeight/2;
  let ringX = mouseX, ringY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top = mouseY + 'px';
  });

  function animateRing(){
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    ring.style.left = ringX + 'px';
    ring.style.top = ringY + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  const hoverTargets = 'a, button, .gallery__item, .story__card, input, textarea';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverTargets)) ring.classList.add('is-hover');
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverTargets)) ring.classList.remove('is-hover');
  });
}

/* ============ 4. PARTICLE BACKGROUND (floating golden particles) ============ */
function initParticles(){
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function createParticles(){
    const count = window.innerWidth < 700 ? 26 : 50;
    particles = Array.from({length: count}, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 0.6,
      speedY: Math.random() * 0.4 + 0.1,
      speedX: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.5 + 0.2,
      glow: Math.random() > 0.7
    }));
  }
  createParticles();

  function tick(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    particles.forEach(p => {
      p.y -= p.speedY;
      p.x += p.speedX;
      if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random()*canvas.width; }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = `rgba(212,175,55,${p.alpha})`;
      if (p.glow){ ctx.shadowColor = 'rgba(212,175,55,0.8)'; ctx.shadowBlur = 8; } else { ctx.shadowBlur = 0; }
      ctx.fill();
    });
    if (!reduceMotion) requestAnimationFrame(tick);
  }
  tick();
}

/* ============ 5. SCROLL REVEAL ENGINE ============ */
function initRevealEngine(){
  const revealEls = document.querySelectorAll('.reveal, .story__item, .gallery__item, .schedule__item');

  // Add stagger delay within natural groupings (siblings revealing together)
  const groups = {};
  revealEls.forEach(el => {
    const parentKey = el.parentElement;
    if (!groups[parentKey]) groups[parentKey] = [];
    groups[parentKey].push(el);
  });
  Object.values(groups).forEach(group => {
    group.forEach((el, i) => {
      el.style.transitionDelay = Math.min(i * 90, 360) + 'ms';
    });
  });

  // Sections without explicit data-reveal still get a default fade-up class for animation
  document.querySelectorAll('.story__item, .gallery__item, .schedule__item').forEach(el => {
    el.classList.add('reveal');
    if (!el.dataset.reveal) el.dataset.reveal = 'fade-up';
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ============ 6. DOT NAVIGATION ============ */
function initDotNav(){
  const dots = document.querySelectorAll('.dot-nav__dot');
  if (!dots.length) return;
  const sections = Array.from(dots).map(d => document.querySelector(d.dataset.target)).filter(Boolean);

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const target = document.querySelector(dot.dataset.target);
      if (target) target.scrollIntoView({ behavior:'smooth' });
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        const idx = sections.indexOf(entry.target);
        dots.forEach(d => d.classList.remove('is-active'));
        if (dots[idx]) dots[idx].classList.add('is-active');
      }
    });
  }, { threshold: 0.5 });

  sections.forEach(s => observer.observe(s));
}

/* ============ 7. COUNTDOWN TIMER ============ */
function initCountdown(){
  const target = new Date(WEDDING_CONFIG.weddingDateISO).getTime();
  const els = {
    days: document.querySelector('[data-unit="days"] .countdown__digit'),
    hours: document.querySelector('[data-unit="hours"] .countdown__digit'),
    minutes: document.querySelector('[data-unit="minutes"] .countdown__digit'),
    seconds: document.querySelector('[data-unit="seconds"] .countdown__digit')
  };
  if (!els.days) return;
  let last = { days:null, hours:null, minutes:null, seconds:null };

  function pad(n){ return String(Math.max(n,0)).padStart(2,'0'); }

  function update(){
    const now = Date.now();
    let diff = Math.max(target - now, 0);
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const vals = { days:d, hours:h, minutes:m, seconds:s };

    Object.keys(vals).forEach(key => {
      const text = pad(vals[key]);
      const el = els[key];
      if (!el) return;
      if (last[key] !== vals[key]){
        el.textContent = text;
        el.classList.remove('is-flipping');
        // restart animation
        void el.offsetWidth;
        el.classList.add('is-flipping');
        last[key] = vals[key];
      }
    });
  }
  update();
  setInterval(update, 1000);
}

/* ============ 8. OPEN INVITATION -> UNFOLD TRANSITION -> PETALS & SPARKLES ============ */
function initOpenInvitation(){
  const btn = document.getElementById('openInvitationBtn');
  const overlay = document.getElementById('unfoldOverlay');
  const petalsLayer = document.getElementById('petalsLayer');
  const sparklesLayer = document.getElementById('sparklesLayer');
  const musicPlayer = document.getElementById('musicPlayer');
  if (!btn) return;

  btn.addEventListener('click', () => {
    btn.disabled = true;
    overlay.classList.add('is-active');

    spawnPetals(petalsLayer, 36);
    setTimeout(() => spawnSparkles(sparklesLayer, 22), 250);

    setTimeout(() => {
      document.body.classList.remove('locked');
      document.getElementById('invitation').scrollIntoView({ behavior:'smooth' });
      musicPlayer.classList.add('is-shown');
    }, 600);

    setTimeout(() => {
      overlay.classList.remove('is-active');
    }, 1500);
  });
}

function spawnPetals(layer, count){
  if (!layer) return;
  for (let i=0; i<count; i++){
    const petal = document.createElement('div');
    petal.className = 'petal';
    const startX = Math.random() * window.innerWidth;
    const duration = Math.random() * 2.5 + 3;
    const drift = (Math.random() - 0.5) * 200;
    const hueShift = Math.random() > 0.5 ? 'var(--rose-gold)' : 'var(--gold-light)';
    petal.style.left = startX + 'px';
    petal.style.background = hueShift;
    petal.style.setProperty('--drift', drift + 'px');
    petal.style.animationDuration = duration + 's';
    petal.style.animationDelay = (Math.random() * 0.6) + 's';
    layer.appendChild(petal);
    setTimeout(() => petal.remove(), (duration + 1) * 1000);
  }
}

function spawnSparkles(layer, count){
  if (!layer) return;
  for (let i=0; i<count; i++){
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    sparkle.style.left = (Math.random() * window.innerWidth) + 'px';
    sparkle.style.top = (Math.random() * window.innerHeight * 0.6 + window.innerHeight*0.1) + 'px';
    sparkle.style.animationDelay = (Math.random() * 0.5) + 's';
    layer.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 2000);
  }
}

/* ============ 9. MAGNETIC + RIPPLE BUTTONS ============ */
function initMagneticButtons(){
  document.querySelectorAll('.btn--magnetic').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width/2;
      const y = e.clientY - rect.top - rect.height/2;
      btn.style.transform = `translate(${x*0.18}px, ${y*0.3}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });
}

function initRippleButtons(){
  document.querySelectorAll('.btn--ripple').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const rect = btn.getBoundingClientRect();
      btn.style.setProperty('--rx', (e.clientX - rect.left) + 'px');
      btn.style.setProperty('--ry', (e.clientY - rect.top) + 'px');
      btn.classList.remove('is-rippling');
      void btn.offsetWidth;
      btn.classList.add('is-rippling');
    });
  });
}

/* ============ 10. GALLERY ============ */
function initGallery(){
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;
  const captions = [
    'Golden hour, just the two of us',
    'Laughing about something only we understood',
    'The proposal trail at sunset',
    'Engagement day, surrounded by family',
    'A quiet morning before everything changed',
    'Dancing in the kitchen, no music needed',
    'Our favorite coastal weekend',
    'The ring, the moment, the yes',
    'Getting lost on purpose, somewhere lovely'
  ];

  for (let i=1; i<=WEDDING_CONFIG.galleryImageCount; i++){
    const fig = document.createElement('figure');
    fig.className = 'gallery__item reveal';
    fig.dataset.reveal = 'fade-up';
    fig.innerHTML = `
      <img data-src="https://picsum.photos/seed/sofiaadrian${i}/700/${i % 3 === 0 ? 900 : (i % 2 === 0 ? 600 : 800)}"
           alt="${captions[i-1] || 'A moment from our story'}" loading="lazy" class="lazy-img">
      <div class="gallery__icon"><i class="fa-solid fa-up-right-and-down-left-from-center"></i></div>
    `;
    grid.appendChild(fig);
  }

  // Lazy-load via IntersectionObserver
  const lazyImgs = grid.querySelectorAll('.lazy-img');
  const lazyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        const img = entry.target;
        img.src = img.dataset.src;
        img.classList.remove('lazy-img');
        lazyObserver.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });
  lazyImgs.forEach(img => lazyObserver.observe(img));

  // attach reveal observer to newly created items too
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  grid.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = (i % 3) * 90 + 'ms';
    revealObserver.observe(el);
  });
}

/* ============ 11. LIGHTBOX ============ */
function initLightbox(){
  const lightbox = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  if (!lightbox) return;
  let currentIndex = 0;
  let items = [];

  function refreshItems(){
    items = Array.from(document.querySelectorAll('#galleryGrid img'));
  }

  function openAt(index){
    refreshItems();
    if (!items.length) return;
    currentIndex = (index + items.length) % items.length;
    const target = items[currentIndex];
    img.src = target.src || target.dataset.src;
    img.alt = target.alt;
    lightbox.classList.add('is-open');
  }

  document.addEventListener('click', (e) => {
    const item = e.target.closest('.gallery__item');
    if (item){
      refreshItems();
      const allItems = Array.from(document.querySelectorAll('.gallery__item'));
      openAt(allItems.indexOf(item));
    }
  });

  closeBtn.addEventListener('click', () => lightbox.classList.remove('is-open'));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.classList.remove('is-open'); });
  prevBtn.addEventListener('click', () => openAt(currentIndex - 1));
  nextBtn.addEventListener('click', () => openAt(currentIndex + 1));
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') lightbox.classList.remove('is-open');
    if (e.key === 'ArrowRight') openAt(currentIndex + 1);
    if (e.key === 'ArrowLeft') openAt(currentIndex - 1);
  });
}

/* ============ 12. MUSIC PLAYER ============ */
function initMusicPlayer(){
  const toggle = document.getElementById('musicToggle');
  const player = document.getElementById('musicPlayer');
  const audio = document.getElementById('bgMusic');
  if (!toggle || !audio) return;

  toggle.addEventListener('click', () => {
    if (audio.paused){
      audio.play().then(() => {
        player.classList.add('is-playing');
        toggle.innerHTML = '<i class="fa-solid fa-pause"></i>';
      }).catch(() => {
        // No audio file provided — add your own track at assets/wedding-music.mp3
        console.info('Add a track at assets/wedding-music.mp3 to enable music.');
      });
    } else {
      audio.pause();
      player.classList.remove('is-playing');
      toggle.innerHTML = '<i class="fa-solid fa-music"></i>';
    }
  });
}

/* ============ 13. RSVP FORM VALIDATION ============ */
function initRsvpForm(){
  const form = document.getElementById('rsvpForm');
  const success = document.getElementById('rsvpSuccess');
  if (!form) return;

  const fields = {
    name: { input: document.getElementById('rsvpName'), validate: v => v.trim().length > 1 },
    guests: { input: document.getElementById('rsvpGuests'), validate: v => v && Number(v) >= 1 && Number(v) <= 10 },
    phone: { input: document.getElementById('rsvpPhone'), validate: v => /^[+\d][\d\s-]{6,}$/.test(v.trim()) }
  };

  Object.values(fields).forEach(f => {
    f.input.addEventListener('input', () => validateField(f));
  });

  function validateField(f){
    const group = f.input.closest('.field-group');
    const valid = f.validate(f.input.value);
    group.classList.toggle('has-error', !valid && f.input.value.length > 0);
    return valid;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let allValid = true;
    Object.values(fields).forEach(f => {
      const group = f.input.closest('.field-group');
      const valid = f.validate(f.input.value);
      group.classList.toggle('has-error', !valid);
      if (!valid) allValid = false;
    });

    if (!allValid){
      form.classList.add('animate__animated', 'animate__shakeX');
      setTimeout(() => form.classList.remove('animate__animated','animate__shakeX'), 700);
      return;
    }

    form.style.display = 'none';
    success.classList.add('is-visible');
    success.classList.add('animate__animated', 'animate__fadeInUp');
    success.setAttribute('aria-hidden', 'false');
  });
}

/* ============ 14. HERO PARALLAX ZOOM ============ */
function initHeroParallaxZoom(){
  const hero = document.getElementById('hero');
  if (!hero) return;
  setTimeout(() => hero.classList.add('is-zoomed'), 800);

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const bg = document.getElementById('heroParallax');
    if (bg && scrollY < window.innerHeight){
      bg.style.transform = `scale(1.18) translateY(${scrollY * 0.25}px)`;
    }
  });
}s