// ── PARTICLES (Animación del fondo) ──
(function() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return; // Validación de seguridad
  
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], mouse = { x: -999, y: -999 };
  const COUNT = 85;
  const BLUE = '26,111,255';
  const LBLUE = '90,159,255';

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  
  function rand(a, b) { return a + Math.random() * (b - a); }
  
  function spawn() {
    return {
      x: rand(0, W), y: rand(0, H),
      vx: rand(-0.22, 0.22), vy: rand(-0.3, 0.05),
      r: rand(1, 2.6),
      alpha: rand(0.15, 0.5),
      color: Math.random() > 0.5 ? BLUE : LBLUE,
      pulse: rand(0, Math.PI * 2),
      pulseSpeed: rand(0.01, 0.025)
    };
  }
  
  for (let i = 0; i < COUNT; i++) particles.push(spawn());

  function drawLine(a, b, dist, maxDist) {
    const alpha = (1 - dist / maxDist) * 0.16;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = `rgba(${BLUE},${alpha})`;
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    const maxDist = 120;
    
    particles.forEach((p, i) => {
      const dx = p.x - mouse.x, dy = p.y - mouse.y;
      const d = Math.sqrt(dx*dx + dy*dy);
      
      if (d < 100) { p.vx += dx / d * 0.07; p.vy += dy / d * 0.07; }
      
      const spd = Math.sqrt(p.vx*p.vx + p.vy*p.vy);
      if (spd > 1.1) { p.vx *= 0.94; p.vy *= 0.94; }
      
      p.x += p.vx; p.y += p.vy;
      p.pulse += p.pulseSpeed;
      
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      
      const glow = p.alpha + Math.sin(p.pulse) * 0.1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${glow})`;
      ctx.fill();
      
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const ex = p.x - q.x, ey = p.y - q.y;
        const ed = Math.sqrt(ex*ex + ey*ey);
        if (ed < maxDist) drawLine(p, q, ed, maxDist);
      }
    });
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  const hero = document.getElementById('hero');
  
  if (hero) {
    hero.addEventListener('mousemove', e => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('mouseleave', () => { mouse.x = -999; mouse.y = -999; });
  }
  
  resize();
  loop();
})();

// ── EMAIL LINK (Para evitar spam bots) ──
const _e = document.getElementById('email-link');
if (_e) {
  const u = ['contacto', 'webzio'].join('');
  const d = ['gmail', 'com'].join('.');
  const addr = u + '\u0040' + d;
  _e.textContent = addr;
  _e.href = 'mailto:' + addr;
}

// ── SCROLL REVEAL (Animación al bajar la pantalla) ──
const observer = new IntersectionObserver((entries) => {
  entries.forEach(el => {
    if (el.isIntersecting) {
      el.target.style.opacity = '1';
      el.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

// CORRECCIÓN APLICADA: Ahora sí le decimos al observer que vigile los elementos
const elementsToReveal = document.querySelectorAll('.service-card, .project-card, .sobre-inner');
elementsToReveal.forEach(el => observer.observe(el));

// ── MOBILE MENU LOGIC (Menú Hamburguesa) ──
const menuBtn = document.getElementById('menu-btn');
const navLinks = document.getElementById('nav-links');
const navItems = document.querySelectorAll('.nav-links a');

if (menuBtn && navLinks) {
  // Abrir/Cerrar menú al hacer clic en la hamburguesa
  menuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });

  // Cerrar el menú automáticamente cuando se hace clic en un enlace
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navLinks.classList.remove('active');
    });
  });
}

// ── TEAM MODAL LOGIC ──
const teamModal = document.getElementById('team-modal');
const modalClose = document.getElementById('team-modal-close');
const modalImg = document.getElementById('modal-img');
const modalSvgFallback = document.getElementById('modal-svg-fallback');
const modalName = document.getElementById('modal-name');
const modalRole = document.getElementById('modal-role');
const modalBio = document.getElementById('modal-bio');
const modalTech = document.getElementById('modal-tech');
const teamCards = document.querySelectorAll('.team-card-interactive');

if (teamModal && teamCards) {
  teamCards.forEach(card => {
    card.addEventListener('click', (e) => {
      // Ignorar clicks si provienen del enlace de LinkedIn (para que puedan navegar a LinkedIn sin abrir el modal a la fuerza o dejarlos hacer ambas)
      if (e.target.closest('.team-social')) return;

      const name = card.getAttribute('data-name');
      const role = card.getAttribute('data-role');
      const bio = card.getAttribute('data-bio');
      const img = card.getAttribute('data-img');
      const techStr = card.getAttribute('data-tech');

      modalName.textContent = name;
      modalRole.textContent = role;
      modalBio.textContent = bio;

      // Render image or fallback
      if (img && !img.includes('placeholder')) {
        modalImg.src = img;
        modalImg.style.display = 'block';
        modalSvgFallback.style.display = 'none';
      } else {
        modalImg.style.display = 'none';
        modalSvgFallback.style.display = 'block';
      }

      // Render tags
      modalTech.innerHTML = '';
      if (techStr) {
        techStr.split(',').forEach(tech => {
          const span = document.createElement('span');
          span.className = 'modal-tech-tag';
          span.textContent = tech.trim();
          modalTech.appendChild(span);
        });
      }

      teamModal.classList.add('active');
    });
  });

  // Zoom foto
  const modalPhotoContainer = document.querySelector('.team-modal-photo');
  modalPhotoContainer.addEventListener('click', () => {
    modalPhotoContainer.classList.toggle('enlarged');
  });

  // Cerrar modal
  const closeModal = () => {
    teamModal.classList.remove('active');
    modalPhotoContainer.classList.remove('enlarged'); // reset zoom
  };
  
  modalClose.addEventListener('click', closeModal);
  teamModal.addEventListener('click', (e) => {
    if (e.target === teamModal) closeModal(); // Click en el overlay
  });
  
  // Cerrar con Escape
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}