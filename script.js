'use strict';

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const prefersReducedMotion = () => reducedMotionQuery.matches;

/* Mobile navigation */
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');

function closeNav() {
  if (!navToggle || !navLinks) return;
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Open menu');
  navLinks.classList.remove('open');
}

navToggle?.addEventListener('click', () => {
  const open = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!open));
  navToggle.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
  navLinks?.classList.toggle('open', !open);
});

navLinks?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeNav));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeNav();
});
document.addEventListener('click', (event) => {
  if (navLinks?.classList.contains('open') && !navLinks.contains(event.target) && !navToggle?.contains(event.target)) {
    closeNav();
  }
});
window.matchMedia('(min-width: 851px)').addEventListener('change', (event) => {
  if (event.matches) closeNav();
});

/* GPU-composited sliding nav indicator */
const navAnchors = Array.from(document.querySelectorAll('.nav-links a'));
const navIndicator = document.querySelector('.nav-indicator');

function getActiveAnchor() {
  return navAnchors.find((link) => link.classList.contains('is-active')) || null;
}

function positionIndicator(target) {
  if (!navIndicator) return;
  if (!target) {
    navIndicator.classList.remove('is-visible');
    return;
  }
  navIndicator.style.transform = `translateX(${target.offsetLeft}px) scaleX(${target.offsetWidth})`;
  navIndicator.classList.add('is-visible');
}

if (navLinks && navIndicator) {
  positionIndicator(getActiveAnchor());
  navAnchors.forEach((link) => {
    link.addEventListener('mouseenter', () => positionIndicator(link));
    link.addEventListener('focus', () => positionIndicator(link));
  });
  navLinks.addEventListener('mouseleave', () => positionIndicator(getActiveAnchor()));
  window.addEventListener('resize', () => positionIndicator(getActiveAnchor()), { passive: true });
}

/* One-time scroll reveals */
const revealItems = document.querySelectorAll('.reveal');
if (revealItems.length) {
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  }
}

/* Live catalog search filter */
const searchInput = document.getElementById('catalogSearch');
const catalogRows = Array.from(document.querySelectorAll('.catalog-row'));
const countLabel = document.getElementById('catalogCount');
const emptyState = document.getElementById('emptyState');

function updateFilter() {
  if (!searchInput || !catalogRows.length) return;
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;

  catalogRows.forEach((row) => {
    const haystack = (row.getAttribute('data-search') || row.textContent || '').toLowerCase();
    const matches = !query || haystack.includes(query);
    row.hidden = !matches;
    if (matches) {
      row.classList.add('visible');
      visibleCount += 1;
    }
  });

  if (countLabel) {
    const unit = countLabel.getAttribute('data-unit') || 'items';
    const singular = countLabel.getAttribute('data-singular') || 'item';
    countLabel.textContent = `${visibleCount} ${visibleCount === 1 ? singular : unit}`;
  }

  if (emptyState) {
    emptyState.hidden = visibleCount > 0;
  }
}

searchInput?.addEventListener('input', updateFilter);

/* Graceful fallback if external cover images fail to load */
document.querySelectorAll('.catalog-thumb img').forEach((img) => {
  img.addEventListener('error', () => {
    img.style.opacity = '0';
  }, { once: true });
});
