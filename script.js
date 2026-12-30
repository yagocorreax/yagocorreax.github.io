const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-nav');

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Abrir menu' : 'Fechar menu');
  navigation?.classList.toggle('is-open', !isOpen);
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Abrir menu');
    navigation.classList.remove('is-open');
  });
});

// The detached signature row was removed from the closing panel.

// Reveals de entrada conforme a rolagem, com respeito a preferencia por movimento reduzido.
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
if (!motionPreference.matches && 'IntersectionObserver' in window) {
  const revealTargets = document.querySelectorAll(
    '.pre-about-statement, .intro-grid > div, .about-proof, .section-heading, .experience-card, .project-card, .cert-card, .stack-card'
  );

  revealTargets.forEach((element, index) => {
    element.classList.add('scroll-reveal');
    if (element.matches('.project-card, .cert-card, .stack-card')) {
      element.classList.add(index % 2 === 0 ? 'reveal-from-left' : 'reveal-from-right');
    }
    const stagger = Math.min(index % 4, 3) * 85;
    element.style.setProperty('--reveal-delay', `${stagger}ms`);
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -35px 0px' });

  revealTargets.forEach((element) => revealObserver.observe(element));
}

const scrollProgress = document.createElement('div');
scrollProgress.className = 'scroll-progress';
scrollProgress.setAttribute('aria-hidden', 'true');
document.body.append(scrollProgress);

let progressFrame = 0;
const updateScrollProgress = () => {
  if (progressFrame) return;
  progressFrame = window.requestAnimationFrame(() => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    scrollProgress.style.transform = `scaleX(${Math.min(Math.max(progress, 0), 1)})`;
    progressFrame = 0;
  });
};

window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('resize', updateScrollProgress, { passive: true });
updateScrollProgress();
// Acende cada palavra do destaque conforme a seção atravessa a tela.
const statement = document.querySelector('.statement-copy');
const statementWords = statement?.querySelectorAll('.word');
if (statement && statementWords?.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let wordFrame = 0;
  const paintStatement = () => {
    if (wordFrame) return;
    wordFrame = requestAnimationFrame(() => {
      const rect = statement.getBoundingClientRect();
      const start = window.innerHeight * 0.9;
      const finish = window.innerHeight * 0.48;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / Math.max(1, start - finish)));
      const activeCount = Math.ceil(progress * statementWords.length);
      statementWords.forEach((word, index) => word.classList.toggle('is-lit', index < activeCount));
      wordFrame = 0;
    });
  };
  window.addEventListener('scroll', paintStatement, { passive: true });
  window.addEventListener('resize', paintStatement, { passive: true });
  paintStatement();
} else {
  statementWords?.forEach((word) => word.classList.add('is-lit'));
}
// Horizontal Stack cards driven by vertical page scroll on desktop.
const stackScrollArea = document.querySelector('.stack-scroll-area');
const stackScrollSticky = stackScrollArea?.querySelector('.stack-scroll-sticky');
const stackTrack = stackScrollArea?.querySelector('.stack-grid');
const stackDesktop = window.matchMedia('(min-width: 761px)');
const stackReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (stackScrollArea && stackScrollSticky && stackTrack) {
  let stackFrame = 0;
  const updateStackPosition = () => {
    if (!stackDesktop.matches || stackReducedMotion.matches) return;
    const maxTravel = Math.max(0, stackTrack.scrollWidth - stackScrollSticky.clientWidth);
    const maxScroll = Math.max(1, stackScrollArea.offsetHeight - stackScrollSticky.clientHeight);
    const progress = Math.min(1, Math.max(0, -stackScrollArea.getBoundingClientRect().top / maxScroll));
    stackTrack.style.transform = `translate3d(${-maxTravel * progress}px, 0, 0)`;
  };
  const measureStack = () => {
    if (stackDesktop.matches && !stackReducedMotion.matches) {
      const maxTravel = Math.max(0, stackTrack.scrollWidth - stackScrollSticky.clientWidth);
      stackScrollArea.style.height = `${stackScrollSticky.clientHeight + maxTravel}px`;
      updateStackPosition();
    } else {
      stackScrollArea.style.height = '';
      stackTrack.style.transform = '';
    }
  };
  const queueStackUpdate = () => {
    if (stackFrame) return;
    stackFrame = window.requestAnimationFrame(() => {
      updateStackPosition();
      stackFrame = 0;
    });
  };
  window.addEventListener('scroll', queueStackUpdate, { passive: true });
  window.addEventListener('resize', measureStack, { passive: true });
  stackDesktop.addEventListener('change', measureStack);
  stackReducedMotion.addEventListener('change', measureStack);
  if ('ResizeObserver' in window) {
    const stackResizeObserver = new ResizeObserver(measureStack);
    stackResizeObserver.observe(stackScrollSticky);
    stackResizeObserver.observe(stackTrack);
  }
  measureStack();
}
// Keep the closing panel fixed beneath the page; the final scroll reveals it as the content moves up.
// The contact panel is fixed, so send its links to the document's reveal point.
document.querySelectorAll('a[href="#contato"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const bottom = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    window.scrollTo({ top: bottom, behavior });
  });
});
const contactBand = document.querySelector('.contact-band');
if (contactBand) {
  const updateContactSpacing = () => {
    document.body.style.paddingBottom = `${contactBand.offsetHeight}px`;
  };
  updateContactSpacing();
  window.addEventListener('resize', updateContactSpacing);
}