// ===== Навбар: смена фона при скролле =====
// Поведение навигации и оформление шапки при прокрутке.
const navbar = document.querySelector('.navbar');
const menuButton = document.querySelector('.nav-toggle');
const primaryNavigation = document.querySelector('.nav-links');

function setMenuOpen(isOpen) {
  if (!navbar || !menuButton) return;
  navbar.classList.toggle('menu-open', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
}

menuButton?.addEventListener('click', () => {
  setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
});
primaryNavigation?.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenuOpen(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenuOpen(false);
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 720) setMenuOpen(false);
});

function onScroll() {
  if (menuButton?.getAttribute('aria-expanded') === 'true') setMenuOpen(false);
  if (window.scrollY > 40) navbar.classList.add('scrolled');
  else navbar.classList.remove('scrolled');
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ===== Reveal-анимации при скролле =====
const revealEls = document.querySelectorAll('.reveal, .reveal-scale');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let revealObserver = null;
if (reducedMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('visible'));
} else {
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
  );
  revealEls.forEach((el, i) => {
    el.style.setProperty('--delay', `${Math.min(i % 4, 3) * 0.12}s`);
    revealObserver.observe(el);
  });
}

// ===== Анимированные счётчики (секция «О нас») =====
function animateCounter(el) {
  const target = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const duration = 1400;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target < 10 ? (target * eased).toFixed(1) : Math.round(target * eased);
    el.textContent = value + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const counters = document.querySelectorAll('[data-count]');
if (reducedMotion || !('IntersectionObserver' in window)) {
  counters.forEach((el) => { el.textContent = `${el.dataset.count}${el.dataset.suffix || ''}`; });
} else {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((el) => counterObserver.observe(el));
}

// ===== Тизер блога на главной =====
const teaserGrid = document.getElementById('blogTeaserGrid');

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

function placeholderThumb(seed) {
  const hueShift = seed % 3;
  const lines = [
    '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">',
    '<rect width="320" height="200" fill="#eaf1fb"/>',
    '<g stroke="#1d4a98" stroke-width="1.4" fill="none" opacity="0.85">',
    hueShift === 0
      ? '<path d="M20 170 L20 90 L90 50 L160 90 L160 170 M20 90 L160 90"/><rect x="60" y="120" width="24" height="50"/><rect x="110" y="110" width="30" height="60"/>'
      : hueShift === 1
      ? '<circle cx="90" cy="100" r="46"/><path d="M90 54 V146 M44 100 H136"/>'
      : '<path d="M30 160 L110 60 L190 160 Z"/><path d="M60 160 V120 H100 V160"/>',
    '</g>',
    '<g stroke="#dde6f3" stroke-width="1">',
    '<line x1="200" y1="20" x2="200" y2="180"/>',
    '</g>',
    '</svg>'
  ];
  return lines.join('');
}

async function loadTeaserPosts() {
  if (!teaserGrid) return;
  try {
    const res = await fetch('/api/posts?limit=3', { cache: 'no-store' });
    const posts = await res.json();
    if (!Array.isArray(posts) || posts.length === 0) {
      teaserGrid.innerHTML = '<p class="home-empty-state"><span>Пока нет опубликованных статей — загляните позже.</span></p>';
      return;
    }
    teaserGrid.classList.toggle('is-single', posts.length === 1);
    teaserGrid.classList.toggle('is-double', posts.length === 2);
    teaserGrid.innerHTML = posts
      .map((post, i) => {
        const image = post.previewImage || post.blocks?.find((block) => block.type === 'image' && block.src)?.src;
        const author = post.author
          ? `${post.author.name}${post.author.role ? ` — ${post.author.role}` : ''}`
          : 'Мастерская ЕКА';
        return `
      <a class="home-insight-card reveal" href="/blog/${encodeURIComponent(post.slug)}" style="--delay:${i * 0.12}s">
        <div class="post-cover">
          <div class="post-cover-media">${image ? `<img src="${escapeHtml(image)}" alt="" loading="lazy">` : placeholderThumb(i)}</div>
          <div class="post-cover-shade"></div>
          <div class="post-cover-content">
            <h3>${escapeHtml(post.title)}</h3>
            <div class="post-cover-meta"><span>${escapeHtml(author)}</span><span>${formatReadingTime(post.readingMinutes)}</span></div>
          </div>
        </div>
        ${post.excerpt ? `<p class="post-card-excerpt">${escapeHtml(post.excerpt)}</p>` : ''}
      </a>`;
      })
      .join('');

    scheduleCardTitleFit(teaserGrid);

    teaserGrid.querySelectorAll('.reveal').forEach((el) => {
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add('visible');
    });
  } catch (err) {
    teaserGrid.innerHTML = '<p style="color:var(--text-muted)">Не удалось загрузить статьи блога.</p>';
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatReadingTime(value) {
  const minutes = Math.max(1, Number.parseInt(value, 10) || 1);
  return `${minutes} мин`;
}

window.formatReadingTime = formatReadingTime;

function fitCardTitles(root = document) {
  root.querySelectorAll('.post-cover-content h3, .post-cover-title').forEach((title) => {
    title.style.fontSize = '';
    title.style.maxHeight = '';
    const baseSize = parseFloat(getComputedStyle(title).fontSize) || 20;
    const content = title.parentElement;
    const meta = content?.querySelector('.post-cover-meta');
    if (!content || !meta || !content.clientHeight) return;
    const styles = getComputedStyle(content);
    const available = content.clientHeight
      - parseFloat(styles.paddingTop || 0)
      - parseFloat(styles.paddingBottom || 0)
      - meta.offsetHeight
      - parseFloat(styles.gap || 0);
    if (available <= 0) return;
    title.style.maxHeight = `${available}px`;
    title.style.overflow = 'hidden';
    for (let size = baseSize; title.scrollHeight > title.clientHeight + 1 && size > 8; size -= 0.5) {
      title.style.fontSize = `${size - 0.5}px`;
    }
  });
}

function scheduleCardTitleFit(root = document) {
  requestAnimationFrame(() => fitCardTitles(root));
}

// Clear IDs and consent state from the previous visitor-level analytics version.
try {
  localStorage.removeItem('eka_analytics_session_v1');
  localStorage.removeItem('eka_analytics_consent_v1');
} catch (_) {}

window.fitCardTitles = fitCardTitles;
window.addEventListener('resize', () => scheduleCardTitleFit());
document.fonts?.ready?.then(() => scheduleCardTitleFit());

// Открывает фотографии статей и проектов поверх страницы.
const imageLightbox = document.createElement('div');
imageLightbox.className = 'image-lightbox';
imageLightbox.hidden = true;
imageLightbox.setAttribute('role', 'dialog');
imageLightbox.setAttribute('aria-modal', 'true');
imageLightbox.setAttribute('aria-label', 'Просмотр фотографии');
imageLightbox.innerHTML = `
  <div class="image-lightbox-backdrop"></div>
  <div class="image-lightbox-panel">
    <button class="image-lightbox-close" type="button" aria-label="Закрыть фото">×</button>
    <img class="image-lightbox-image" alt="">
    <p class="image-lightbox-caption" hidden></p>
  </div>`;
document.body.append(imageLightbox);

const imageLightboxImage = imageLightbox.querySelector('.image-lightbox-image');
const imageLightboxCaption = imageLightbox.querySelector('.image-lightbox-caption');
const imageLightboxClose = imageLightbox.querySelector('.image-lightbox-close');
let imageLightboxTrigger = null;

function closeImageLightbox() {
  if (imageLightbox.hidden) return;
  imageLightbox.hidden = true;
  document.documentElement.classList.remove('image-lightbox-open');
  document.body.classList.remove('image-lightbox-open');
  imageLightboxImage.removeAttribute('src');
  imageLightboxTrigger?.focus();
  imageLightboxTrigger = null;
}

document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const photo = target.closest('.post-full .post-figure img');
  if (photo) {
    event.preventDefault();
    imageLightboxTrigger = photo;
    imageLightboxImage.src = photo.currentSrc || photo.src;
    imageLightboxImage.alt = photo.alt || '';
    const caption = photo.alt || photo.closest('figure')?.querySelector('figcaption')?.textContent?.trim() || '';
    imageLightboxCaption.textContent = caption;
    imageLightboxCaption.hidden = !caption;
    imageLightbox.hidden = false;
    document.documentElement.classList.add('image-lightbox-open');
    document.body.classList.add('image-lightbox-open');
    imageLightboxClose.focus();
    return;
  }
  if (target === imageLightbox || target.classList.contains('image-lightbox-backdrop') || target.closest('.image-lightbox-close')) {
    closeImageLightbox();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeImageLightbox();
});

loadTeaserPosts();

// Избранные проекты главной: берём только опубликованные карточки из портфолио.
const portfolioTeaserGrid = document.getElementById('portfolioTeaserGrid');

async function loadTeaserProjects() {
  if (!portfolioTeaserGrid) return;
  try {
    const res = await fetch('/api/portfolio?featured=1&limit=4');
    if (!res.ok) throw new Error('Не удалось загрузить проекты');
    const projects = await res.json();
    if (!Array.isArray(projects) || projects.length === 0) {
      portfolioTeaserGrid.innerHTML = '<p class="home-empty-state">Пока нет избранных проектов.</p>';
      return;
    }
    portfolioTeaserGrid.classList.toggle('is-single', projects.length === 1);
    portfolioTeaserGrid.innerHTML = projects.map((project, i) => `
      <a class="home-project-card reveal" href="/portfolio/${encodeURIComponent(project.slug)}" style="--delay:${i * 0.08}s">
        ${project.coverImage ? `<img src="${escapeHtml(project.coverImage)}" alt="" loading="lazy">` : ''}
        <div class="home-project-meta">
          ${[project.category, project.location, project.year].filter(Boolean).map((value) => `<span>${escapeHtml(value)}</span>`).join('')}
        </div>
        <div>
          <h3>${escapeHtml(project.title)}</h3>
          ${project.excerpt ? `<p>${escapeHtml(project.excerpt)}</p>` : ''}
        </div>
      </a>`).join('');

    portfolioTeaserGrid.querySelectorAll('.reveal').forEach((el) => {
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add('visible');
    });
  } catch (err) {
    portfolioTeaserGrid.innerHTML = '<p class="home-empty-state">Не удалось загрузить проекты. Откройте портфолио.</p>';
  }
}

loadTeaserProjects();

// Кастомный курсор, параллакс водяных знаков, 3D-наклон карточек и
// «магнитные» кнопки убраны вместе со сменой стиля: в спокойной
// типографической подаче они читались как лишний аттракцион.
