const navLinks = Array.from(document.querySelectorAll('.main-nav a'));
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);
const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
const searchInput = document.querySelector('#product-search');
const filterButtons = Array.from(document.querySelectorAll('.filter-button'));
const galleryStatus = document.querySelector('#gallery-status');
const backToTop = document.querySelector('.back-to-top');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let activeFilter = 'all';
let lastFocusedElement = null;

const normalize = (value) => value.toLowerCase().trim();

galleryItems.forEach((item) => {
  const image = item.querySelector('img');
  const code = item.querySelector('.lamp-code')?.textContent || 'lamp';
  const text = item.textContent || '';
  const type = code.startsWith('RL') ? 'floor' : 'table';

  item.dataset.type = type;
  item.dataset.search = normalize(`${code} ${text} ${type} lamp`);
  item.tabIndex = 0;
  item.setAttribute('role', 'button');
  item.setAttribute('aria-label', `View details for ${code}`);

  if (image) {
    image.loading = 'lazy';
    image.decoding = 'async';
  }
});

const updateActiveNav = () => {
  if (!sections.length) return;

  const current = sections.reduce((active, section) => {
    const top = section.getBoundingClientRect().top;
    return top <= 140 ? section : active;
  }, sections[0]);

  navLinks.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current?.id}`);
  });
};

const updateFilterButtons = () => {
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === activeFilter;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
};

const applyFilters = () => {
  const query = normalize(searchInput?.value || '');
  let visibleCount = 0;

  galleryItems.forEach((item) => {
    const matchesType = activeFilter === 'all' || item.dataset.type === activeFilter;
    const matchesQuery = !query || item.dataset.search.includes(query);
    const isVisible = matchesType && matchesQuery;

    item.hidden = !isVisible;
    if (isVisible) visibleCount += 1;
  });

  const productWord = visibleCount === 1 ? 'product' : 'products';
  if (galleryStatus) {
    galleryStatus.textContent = `Showing ${visibleCount} ${productWord}.`;
  }
};

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter || 'all';
    updateFilterButtons();
    applyFilters();
  });
});

searchInput?.addEventListener('input', applyFilters);

const lightbox = document.createElement('div');
lightbox.className = 'lightbox';
lightbox.innerHTML = `
  <div class="lightbox-panel" role="dialog" aria-modal="true" aria-labelledby="lightbox-title">
    <div class="lightbox-header">
      <button class="lightbox-close" type="button">Close preview</button>
    </div>
    <img alt="">
    <div class="lightbox-copy" id="lightbox-title"></div>
  </div>
`;
document.body.appendChild(lightbox);

const lightboxImage = lightbox.querySelector('img');
const lightboxCopy = lightbox.querySelector('.lightbox-copy');
const lightboxClose = lightbox.querySelector('.lightbox-close');

const openLightbox = (item) => {
  const image = item.querySelector('img');
  const caption = item.querySelector('figcaption');
  if (!image || !caption || !lightboxImage || !lightboxCopy || !lightboxClose) return;

  lastFocusedElement = document.activeElement;
  lightboxImage.src = image.src;
  lightboxImage.alt = image.alt;
  lightboxCopy.innerHTML = caption.innerHTML;
  lightbox.classList.add('open');
  document.body.classList.add('lightbox-open');
  lightboxClose.focus();
};

const closeLightbox = () => {
  if (!lightbox.classList.contains('open')) return;

  lightbox.classList.remove('open');
  document.body.classList.remove('lightbox-open');

  if (lastFocusedElement instanceof HTMLElement) {
    lastFocusedElement.focus();
  }
};

galleryItems.forEach((item) => {
  item.addEventListener('click', () => openLightbox(item));
  item.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openLightbox(item);
    }
  });
});

lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox || event.target === lightboxClose) {
    closeLightbox();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Tab' && lightbox.classList.contains('open')) {
    const focusable = Array.from(lightbox.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
      .filter((element) => !element.hasAttribute('disabled'));
    const firstElement = focusable[0];
    const lastElement = focusable[focusable.length - 1];

    if (firstElement && lastElement) {
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  }

  if (event.key === 'Escape') {
    closeLightbox();
  }
});

const updateScrollControls = () => {
  updateActiveNav();
  backToTop?.classList.toggle('show', window.scrollY > 520);
};

backToTop?.addEventListener('click', () => {
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
  });
});

window.addEventListener('scroll', updateScrollControls, { passive: true });
window.addEventListener('load', () => {
  updateActiveNav();
  updateFilterButtons();
  applyFilters();
});
