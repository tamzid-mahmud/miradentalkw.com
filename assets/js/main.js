(() => {
  'use strict';
  const body = document.body;
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.mobile-menu');
  const backdrop = document.querySelector('.mobile-backdrop');
  let lastFocus = null;
  const closeMenu = () => {
    if (!menuButton || !menu) return;
    body.classList.remove('menu-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    menu.setAttribute('aria-hidden','true');
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  };
  const openMenu = () => {
    if (!menuButton || !menu) return;
    lastFocus = document.activeElement;
    body.classList.add('menu-open');
    menuButton.setAttribute('aria-expanded','true');
    menuButton.setAttribute('aria-label','Close navigation');
    menu.setAttribute('aria-hidden','false');
    const firstLink = menu.querySelector('a');
    if (firstLink) firstLink.focus();
  };
  menuButton?.addEventListener('click', () => body.classList.contains('menu-open') ? closeMenu() : openMenu());
  backdrop?.addEventListener('click', closeMenu);
  menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  window.addEventListener('resize', () => { if (window.innerWidth > 900 && body.classList.contains('menu-open')) closeMenu(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && body.classList.contains('menu-open')) { event.preventDefault(); closeMenu(); }
    if (event.key === 'Tab' && body.classList.contains('menu-open') && menu && menuButton) {
      const focusables = [menuButton, ...menu.querySelectorAll('a')].filter(el => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
  const progress = document.querySelector('.scroll-progress');
  if (progress) {
    let ticking = false;
    const updateProgress = () => {
      const d = document.documentElement;
      const max = d.scrollHeight - d.clientHeight;
      progress.style.width = `${max > 0 ? Math.max(0,Math.min(100,100*d.scrollTop/max)) : 0}%`;
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); } }, { passive:true });
    updateProgress();
  }
  const reveals = document.querySelectorAll('.reveal');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('in'));
  } else {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
    }), { threshold: .055, rootMargin:'0px 0px 80px 0px' });
    reveals.forEach(el => observer.observe(el));
  }

  // Gallery filters
  const filters = [...document.querySelectorAll('.filter-btn')];
  const items = [...document.querySelectorAll('.gallery-item[data-category]')];
  filters.forEach(btn => btn.addEventListener('click', () => {
    const selected = btn.dataset.filter;
    filters.forEach(b => { const active = b === btn; b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active)); });
    items.forEach(item => { item.hidden = selected !== 'all' && item.dataset.category !== selected; });
  }));

  // Lightbox uses user-provided imagery only
  const lightbox = document.querySelector('.lightbox');
  const lightboxImage = lightbox?.querySelector('img');
  const lightboxClose = lightbox?.querySelector('.lightbox-close');
  let galleryFocus = null;
  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    if (!body.classList.contains('menu-open')) body.style.overflow = '';
    if (galleryFocus) galleryFocus.focus();
  };
  document.querySelectorAll('[data-lightbox]').forEach(trigger => trigger.addEventListener('click', () => {
    if (!lightboxImage || !lightbox) return;
    galleryFocus = trigger;
    lightboxImage.src = trigger.dataset.lightbox;
    lightboxImage.alt = trigger.querySelector('img')?.alt || 'Mira Dental Care photograph';
    lightbox.classList.add('open'); body.style.overflow = 'hidden'; lightboxClose?.focus();
  }));
  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && lightbox?.classList.contains('open')) closeLightbox(); });

  // Forms open a prefilled WhatsApp conversation; they do not submit to a server.
  const form = document.querySelector('#appointment-form');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const name = (values.get('name') || '').toString().trim();
    const phone = (values.get('phone') || '').toString().trim();
    const service = (values.get('service') || 'General consultation').toString();
    const preferred = (values.get('preferred') || '').toString().trim();
    const message = (values.get('message') || '').toString().trim();
    const lines = ['Hello Mira Dental Care, I would like to request an appointment.', '',
      `Name: ${name}`, `Contact number: ${phone}`, `Enquiry: ${service}`,
      preferred ? `Preferred time: ${preferred}` : '', message ? `Additional note: ${message}` : ''].filter(Boolean);
    const link = 'https://wa.me/96597255446?text=' + encodeURIComponent(lines.join('\n'));
    window.location.href = link;
  });
})();
