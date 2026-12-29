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

document.querySelector('#year').textContent = new Date().getFullYear();

// Reveals de entrada conforme a rolagem, com respeito a preferencia por movimento reduzido.
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
if (!motionPreference.matches && 'IntersectionObserver' in window) {
  const revealTargets = document.querySelectorAll(
    '.pre-about-statement, .intro-grid > div, .about-proof, .section-heading, .experience-card, .project-card, .cert-card, .stack-card, .contact-inner'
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