const {
  gradientCanvas,
  resumeContent
} = window.SiteDom;

function applyModeFonts(isFormal) {
  if (!resumeContent) return;
  if (isFormal) {
    resumeContent.style.removeProperty('--main-primary');
    resumeContent.style.removeProperty('--main-secondary');
    return;
  }
  resumeContent.style.setProperty('--main-primary', "'Press Start 2P', monospace");
  resumeContent.style.setProperty('--main-secondary', "'Geist Pixel', sans-serif");
}

function initPointerEffects(reducedMotion) {
  let pointerFrame;
  let latestPointer;
  window.addEventListener('pointermove', (event) => {
    if (reducedMotion.matches || !document.body.classList.contains('formal')) return;
    latestPointer = event;
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {
      document.body.style.setProperty('--mx', `${latestPointer.clientX}px`);
      document.body.style.setProperty('--my', `${latestPointer.clientY}px`);
      pointerFrame = null;
    });
  }, { passive: true });
}

function initGradient(reducedMotion) {
  if (!gradientCanvas) return;
  const context = gradientCanvas.getContext('2d');
  if (!context) return;
  const orbs = [
    { x: .14, y: .2, vx: .00032, vy: .00022, radius: .62, color: '#36218d' },
    { x: .82, y: .18, vx: -.00028, vy: .0003, radius: .7, color: '#087fa5' },
    { x: .52, y: .78, vx: .00025, vy: -.00027, radius: .66, color: '#29258f' },
    { x: .08, y: .88, vx: .00036, vy: -.00018, radius: .54, color: '#048f9a' },
    { x: .9, y: .82, vx: -.00024, vy: -.00026, radius: .58, color: '#6425a0' },
    { x: .42, y: .12, vx: .0003, vy: -.0002, radius: .46, color: '#b02688' },
    { x: .68, y: .54, vx: -.00034, vy: .0002, radius: .52, color: '#1b5fd0' },
    { x: .25, y: .58, vx: .00022, vy: -.00035, radius: .42, color: '#17a7a0' }
  ];
  const smallOrbColors = ['#6246ff', '#19bfff', '#00f0d0', '#c43cff', '#27d8ff', '#8d5cff', '#ff3fba', '#3f8cff'];
  for (let index = 0; index < 64; index += 1) {
    const angle = index * 2.39996;
    orbs.push({
      x: (Math.sin(angle * 1.7) + 1) / 2,
      y: (Math.cos(angle * 1.13) + 1) / 2,
      vx: (index % 2 ? -1 : 1) * (.00018 + (index % 5) * .000045),
      vy: (index % 3 ? 1 : -1) * (.00016 + (index % 4) * .00004),
      radius: .105 + (index % 5) * .025,
      color: smallOrbColors[index % smallOrbColors.length]
    });
  }
  const shadowOrbColors = ['#050617', '#0b0a28', '#101038', '#160d42', '#071b2d'];
  for (let index = 0; index < 24; index += 1) {
    const angle = index * 2.618;
    orbs.push({
      x: (Math.cos(angle * 1.31) + 1) / 2,
      y: (Math.sin(angle * 1.47) + 1) / 2,
      vx: (index % 2 ? -1 : 1) * (.0002 + (index % 4) * .00004),
      vy: (index % 3 ? 1 : -1) * (.00018 + (index % 5) * .000035),
      radius: .18 + (index % 4) * .035,
      color: shadowOrbColors[index % shadowOrbColors.length],
      dark: true
    });
  }
  const pointer = { x: .5, y: .5, active: false };
  let canvasWidth = 0;
  let canvasHeight = 0;
  let gradientFrame;

  const resizeGradient = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;
    gradientCanvas.width = canvasWidth * ratio;
    gradientCanvas.height = canvasHeight * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  const movePointer = (event) => {
    if (reducedMotion.matches || !document.body.classList.contains('formal')) return;
    pointer.x = event.clientX / window.innerWidth;
    pointer.y = event.clientY / window.innerHeight;
    pointer.active = true;
  };
  const drawGradient = (time = 0) => {
    context.clearRect(0, 0, canvasWidth, canvasHeight);
    context.fillStyle = '#080b14';
    context.fillRect(0, 0, canvasWidth, canvasHeight);
    orbs.forEach((orb, index) => {
      context.globalCompositeOperation = orb.dark ? 'multiply' : 'lighter';
      orb.x += orb.vx * 5;
      orb.y += orb.vy * 5;
      if (orb.x < -.15 || orb.x > 1.15) orb.vx *= -1;
      if (orb.y < -.15 || orb.y > 1.15) orb.vy *= -1;
      const pointerPull = pointer.active ? .018 : 0;
      const driftX = Math.sin(time * .00018 + index * 1.7) * pointerPull * (index % 2 ? -1 : 1);
      const driftY = Math.cos(time * .00015 + index) * pointerPull;
      const px = (orb.x + (pointer.x - .5) * pointerPull * 1.8 + driftX) * canvasWidth;
      const py = (orb.y + (pointer.y - .5) * pointerPull * 1.8 + driftY) * canvasHeight;
      const radius = orb.radius * Math.max(canvasWidth, canvasHeight);
      const gradient = context.createRadialGradient(px, py, 0, px, py, radius);
      gradient.addColorStop(0, `${orb.color}ff`);
      gradient.addColorStop(.2, `${orb.color}ee`);
      gradient.addColorStop(.5, `${orb.color}${orb.dark ? 'cc' : '88'}`);
      gradient.addColorStop(1, 'transparent');
      context.fillStyle = gradient;
      context.beginPath();
      context.arc(px, py, radius, 0, Math.PI * 2);
      context.fill();
    });
    context.globalCompositeOperation = 'source-over';
    if (!reducedMotion.matches) gradientFrame = requestAnimationFrame(drawGradient);
  };
  const syncGradient = () => {
    cancelAnimationFrame(gradientFrame);
    gradientFrame = null;
    if (document.body.classList.contains('formal') && !document.hidden) drawGradient();
  };
  resizeGradient();
  window.addEventListener('resize', () => {
    resizeGradient();
    if (reducedMotion.matches && document.body.classList.contains('formal')) drawGradient();
  });
  window.addEventListener('pointermove', movePointer, { passive: true });
  document.addEventListener('visibilitychange', syncGradient);
  reducedMotion.addEventListener('change', syncGradient);
  new MutationObserver(syncGradient).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  syncGradient();
}

window.SiteInitMode = function initMode() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  initPointerEffects(reducedMotion);
  initGradient(reducedMotion);
};

window.applyModeFonts = applyModeFonts;
