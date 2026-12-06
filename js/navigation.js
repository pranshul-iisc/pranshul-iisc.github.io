const { mobileMenuToggle, questLog } = window.SiteDom;

window.SiteInitNavigation = function initNavigation() {
  mobileMenuToggle?.addEventListener('click', () => {
    const isOpen = questLog.classList.toggle('is-open');
    mobileMenuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileMenuToggle.querySelector('span').textContent = isOpen ? '×' : '☰';
  });

  const links = [...document.querySelectorAll('.quest-log nav a')];
  const sections = links.map((link) => document.querySelector(link.getAttribute('href')));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: '-20% 0px -65% 0px' });
  sections.forEach((section) => section && observer.observe(section));

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.resume-section, .intro-panel').forEach((section) => {
    section.classList.add('reveal-on-scroll');
    revealObserver.observe(section);
  });

  links.forEach((link) => link.addEventListener('click', () => {
    if (window.matchMedia('(max-width: 900px)').matches) {
      questLog.classList.remove('is-open');
      mobileMenuToggle.setAttribute('aria-expanded', 'false');
      mobileMenuToggle.querySelector('span').textContent = '☰';
    }
  }));
};
