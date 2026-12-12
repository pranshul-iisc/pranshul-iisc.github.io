const { mobileMenuToggle, questLog } = window.SiteDom;

window.SiteInitNavigation = function initNavigation() {
  const setMenuOpen = (isOpen) => {
    questLog.classList.toggle('is-open', isOpen);
    mobileMenuToggle?.setAttribute('aria-expanded', String(isOpen));
    const icon = mobileMenuToggle?.querySelector('span');
    if (icon) icon.textContent = isOpen ? '×' : '☰';
  };

  mobileMenuToggle?.addEventListener('click', () => {
    setMenuOpen(!questLog.classList.contains('is-open'));
  });

  // Summary toggles only expand Contact; navigation and mode actions close the menu.
  questLog?.addEventListener('click', (event) => {
    if (window.matchMedia('(max-width: 900px)').matches
      && event.target.closest('nav a, #themeToggle, .contact-links a')) {
      setMenuOpen(false);
    }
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
};
