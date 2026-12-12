(() => {
  // Defer all shape sampling, canvas creation and listeners until game mode is active.
  const createGameConstellation = () => {
    // Shapes use a shared 240 × 240 coordinate system. Each stroke becomes pixels.
    const shapes = {
      about: {
        paths: [
          [[87,207],[74,184],[57,161],[45,144],[45,135],[51,131],[58,134],[80,157],
            [69,104],[58,61],[59,52],[65,49],[72,53],[91,108],[80,40],[82,32],
            [89,30],[95,36],[109,101],[105,27],[110,21],[117,22],[122,29],[127,103],
            [133,45],[139,39],[146,41],[150,48],[146,120],[153,91],[160,86],
            [167,90],[169,98],[163,151],[151,183],[142,207],[87,207]],
          [[84,157],[104,141],[132,145]]
        ]
      },
      experience: {
        paths: [
          // An engineering briefcase: professional experience with a gear at its center.
          [[38,77],[202,77],[210,85],[210,187],[202,195],[38,195],[30,187],[30,85],[38,77]],
          [[87,77],[87,49],[94,42],[146,42],[153,49],[153,77]],
          [[100,77],[100,56],[140,56],[140,77]],
          [[30,111],[82,125]], [[158,125],[210,111]]
        ]
      },
      publications: {
        paths: [
          // A folded research paper containing the existing event-flow diagram.
          [[40,20],[170,20],[200,50],[200,220],[40,220],[40,20]],
          [[170,20],[170,50],[200,50]],
          [[60,43],[144,43]], [[60,56],[122,56]],
          [[60,199],[150,199]],
          ...[
            [[36,57],[80,57],[80,87],[36,87],[36,57]],
            [[156,57],[200,57],[200,87],[156,87],[156,57]],
            [[97,139],[141,139],[141,169],[97,169],[97,139]],
            [[80,72],[156,72]], [[145,65],[156,72],[145,79]],
            [[58,87],[58,115],[119,115],[119,139]], [[112,128],[119,139],[126,128]],
            [[178,87],[178,154],[141,154]], [[152,147],[141,154],[152,161]],
            [[119,169],[119,194],[210,194],[210,34],[58,34],[58,57]],
            [[51,46],[58,57],[65,46]]
          ].map((path) => path.map(([x, y]) => [44 + x * .62, 60 + y * .62]))
        ]
      },
      education: {
        paths: [
          [[120,70],[89,53],[37,53],[37,174],[88,174],[120,191],[151,174],[203,174],
            [203,53],[151,53],[120,70],[120,191]],
          [[49,184],[88,184],[120,201],[151,184],[191,184]],
          [[54,79],[83,79],[103,89]], [[54,102],[83,102],[103,112]],
          [[54,125],[83,125],[103,135]], [[138,89],[158,79],[187,79]],
          [[138,112],[158,102],[187,102]], [[138,135],[158,125],[187,125]]
        ]
      },
      projects: {
        paths: [
          // A laptop with code brackets: building and experimenting with software.
          [[47,48],[193,48],[201,56],[201,165],[39,165],[39,56],[47,48]],
          [[52,62],[188,62],[188,151],[52,151],[52,62]],
          [[39,165],[22,190],[27,198],[213,198],[218,190],[201,165]],
          [[22,190],[218,190]], [[96,165],[100,176],[140,176],[144,165]],
          [[96,85],[76,106],[96,127]], [[144,85],[164,106],[144,127]],
          [[129,81],[111,131]]
        ]
      },
      achievements: {
        paths: [
          [[77,47],[163,47],[158,106],[146,130],[120,143],[94,130],[82,106],[77,47]],
          [[79,60],[49,60],[49,88],[61,110],[88,117]],
          [[161,60],[191,60],[191,88],[179,110],[152,117]],
          [[112,142],[112,178],[86,178],[77,196],[163,196],[154,178],[128,178],[128,142]],
          [[120,68],[125,80],[139,81],[129,91],[132,105],[120,98],[108,105],
            [111,91],[101,81],[115,80],[120,68]]
        ]
      },
      skills: {
        paths: [
          // Draw each tool upright, then rotate them into a crossed pair.
          // Wrench: open parallel jaws, a slim shank and a rounded hanging-hole end.
          ...[
            [[-12,-58],[-24,-67],[-29,-82],[-27,-98],[-19,-108],[-19,-82],
              [0,-72],[19,-82],[19,-108],[27,-98],[29,-82],[24,-67],[12,-58],
              [9,72],[15,79],[18,88],[15,98],[8,104],[-8,104],[-15,98],
              [-18,88],[-15,79],[-9,72],[-12,-58]],
            [[-7,85],[-3,81],[3,81],[7,85],[7,91],[3,95],[-3,95],[-7,91],[-7,85]]
          ].map((path) => path.map(([x, y]) => [120 + (x + y) * Math.SQRT1_2,
            120 + (y - x) * Math.SQRT1_2])),
          // Flathead screwdriver: flared blade, straight shaft, collar and molded grip.
          ...[
            [[-5,-106],[5,-106],[7,-84],[4,-76],[4,28],[13,28],[17,38],
              [17,85],[13,98],[6,104],[-6,104],[-13,98],[-17,85],[-17,38],
              [-13,28],[-4,28],[-4,-76],[-7,-84],[-5,-106]],
            [[-13,39],[13,39]],
            [[-7,49],[-7,85],[-4,93]], [[7,49],[7,85],[4,93]]
          ].map((path) => path.map(([x, y]) => [120 + (x - y) * Math.SQRT1_2,
            120 + (x + y) * Math.SQRT1_2]))
        ]
      }
    };
    const gear = Array.from({ length: 41 }, (_, index) => {
      const angle = index / 40 * Math.PI * 2;
      const radius = index % 4 < 2 ? 29 : 23;
      return [120 + Math.cos(angle) * radius, 137 + Math.sin(angle) * radius];
    });
    const hub = Array.from({ length: 21 }, (_, index) => {
      const angle = index / 20 * Math.PI * 2;
      return [120 + Math.cos(angle) * 9, 137 + Math.sin(angle) * 9];
    });
    shapes.experience.paths.push(gear, hub);

    shapes.skills.holes = [shapes.skills.paths[1]];

    const outlineCount = 400;
    const fillCount = 280;
    const surroundCount = 100;
    const count = outlineCount + fillCount + surroundCount;
    const noise = (seed) => {
      const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
      return value - Math.floor(value);
    };
    // Equal-distance sampling keeps outline spacing uniform.
    const sampleShape = (paths) => {
      const segments = [];
      let total = 0;
      paths.forEach((path) => path.slice(1).forEach((end, index) => {
        const start = path[index];
        const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
        segments.push({ start, end, length, offset: total });
        total += length;
      }));
      let segmentIndex = 0;
      return Array.from({ length: outlineCount }, (_, index) => {
        const distance = (index + .5) / outlineCount * total;
        while (segmentIndex < segments.length - 1
          && distance > segments[segmentIndex].offset + segments[segmentIndex].length) segmentIndex += 1;
        const { start, end, length, offset } = segments[segmentIndex];
        const t = (distance - offset) / length;
        return { x: start[0] + (end[0] - start[0]) * t, y: start[1] + (end[1] - start[1]) * t };
      });
    };
    const fillRegions = {
      about: [shapes.about.paths[0]],
      experience: [shapes.experience.paths[0]],
      publications: [shapes.publications.paths[0]],
      education: [shapes.education.paths[0].slice(0, -1)],
      projects: [shapes.projects.paths[0], shapes.projects.paths[2]],
      achievements: [shapes.achievements.paths[0], shapes.achievements.paths[3]],
      skills: [shapes.skills.paths[0], shapes.skills.paths[2]]
    };
    const insidePolygon = ([x, y], polygon) => {
      let inside = false;
      for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
        const [ax, ay] = polygon[index];
        const [bx, by] = polygon[previous];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      return inside;
    };
    const sampleInterior = (shape, regions, outline) => {
      const vertices = regions.flat();
      const minX = Math.min(...vertices.map(([x]) => x));
      const minY = Math.min(...vertices.map(([, y]) => y));
      const width = Math.max(...vertices.map(([x]) => x)) - minX;
      const height = Math.max(...vertices.map(([, y]) => y)) - minY;
      const segments = shape.paths.flatMap((path) => path.slice(1).map((end, index) => [path[index], end]));
      const points = [];
      // Evenly scattered candidates stay within the silhouette and leave details clear.
      for (let index = 1; points.length < fillCount && index <= 20000; index += 1) {
        const x = minX + (index * .754877666 % 1) * width;
        const y = minY + (index * .569840291 % 1) * height;
        if (!regions.some((polygon) => insidePolygon([x, y], polygon))
          || shape.holes?.some((polygon) => insidePolygon([x, y], polygon))) continue;
        const nearStroke = segments.some(([[ax, ay], [bx, by]]) => {
          const dx = bx - ax;
          const dy = by - ay;
          const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
          return Math.hypot(x - ax - dx * t, y - ay - dy * t) < 3;
        });
        if (!nearStroke) points.push({ x, y });
      }
      // Keep particle identities stable during morphs, even for a future very thin shape.
      const source = points.length ? points : outline;
      return Array.from({ length: fillCount }, (_, index) => source[index % source.length]);
    };
    const sampleSurround = (regions, outline) => {
      const points = [];
      // Scatter a loose fringe just outside the silhouette, rather than thickening its edge.
      for (let index = 1; points.length < surroundCount && index <= 5000; index += 1) {
        const anchor = outline[Math.floor(noise(index + 1700) * outline.length)];
        const angle = noise(index + 2700) * Math.PI * 2;
        const distance = 6 + noise(index + 3700) * 12;
        const x = anchor.x + Math.cos(angle) * distance;
        const y = anchor.y + Math.sin(angle) * distance;
        if (x < 4 || x > 236 || y < 4 || y > 236
          || regions.some((polygon) => insidePolygon([x, y], polygon))) continue;
        points.push({ x, y });
      }
      const source = points.length ? points : outline;
      return Array.from({ length: surroundCount }, (_, index) => source[index % source.length]);
    };
    Object.entries(shapes).forEach(([id, shape]) => {
      const outline = sampleShape(shape.paths);
      shape.points = [...outline, ...sampleInterior(shape, fillRegions[id], outline),
        ...sampleSurround(fillRegions[id], outline)];
    });

    const content = document.querySelector('.resume-content');
    if (!content) return () => {};
    const layer = document.createElement('div');
    layer.className = 'constellation-layer';
    layer.setAttribute('aria-hidden', 'true');
    const canvas = document.createElement('canvas');
    layer.append(canvas);
    content.prepend(layer);
    const context = canvas.getContext('2d');
    if (!context) {
      layer.remove();
      return () => {};
    }
    const controller = new AbortController();
    const { signal } = controller;
    const sections = [...document.querySelectorAll('.resume-content > section[id]')]
      .filter((section) => shapes[section.id]);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: -1000, y: -1000 };
    const ambientPixels = Array.from({ length: 24 }, (_, index) => ({
      x: noise(index + 500) * 240,
      y: noise(index + 600) * 240,
      opacity: .3 + noise(index + 50) * .2
    }));
    const particles = Array.from({ length: count }, (_, index) => {
      const surround = index >= outlineCount + fillCount;
      const interior = index >= outlineCount && !surround;
      return {
        x: noise(index + 1) * 240,
        y: noise(index + 700) * 240,
        size: (.65 + noise(index + 900) * .85) * (surround ? 1.1 : interior ? 1.3 : 2.1),
        opacity: surround ? .3 : interior ? .5 : 1
      };
    });
    let active = 'about';
    let frame = 0;
    let previousTime = 0;

    const setupCanvas = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const size = Math.max(240, canvas.getBoundingClientRect().width);
      canvas.width = Math.round(size * ratio);
      canvas.height = canvas.width;
      const scale = canvas.width / 240;
      context.setTransform(scale, 0, 0, scale, 0, 0);
    };
    setupCanvas();
    const drawPixels = (ctx, points, time) => {
      ctx.clearRect(0, 0, 240, 240);
      ctx.fillStyle = '#fff';
      const scale = canvas.width / 240;
      // Snap every edge to backing pixels to avoid softened, fractional rectangles.
      const square = (x, y, size) => {
        const side = Math.max(1, Math.round(size * scale));
        ctx.fillRect(Math.round(x * scale - side / 2) / scale,
          Math.round(y * scale - side / 2) / scale, side / scale, side / scale);
      };
      ambientPixels.forEach((pixel) => {
        ctx.globalAlpha = pixel.opacity;
        square(pixel.x, pixel.y, .8);
      });
      points.forEach((point, index) => {
        const twinkle = reduced.matches ? .95 : .95 + Math.sin(time * .0013 + index * 2.1) * .05;
        ctx.globalAlpha = twinkle * point.opacity;
        square(point.x, point.y, point.size);
      });
      ctx.globalAlpha = 1;
    };
    const selectSection = () => {
      let selected = sections[0]?.id || 'about';
      sections.forEach((section) => {
        const heading = section.querySelector('.section-title, h2');
        if ((heading || section).getBoundingClientRect().top <= window.innerHeight * .4) selected = section.id;
      });
      // Short final sections may never reach the selection line before scrolling stops.
      if (window.scrollY > 0 && window.scrollY + window.innerHeight
        >= document.documentElement.scrollHeight - 2) selected = sections.at(-1)?.id || selected;
      if (selected !== active) {
        active = selected;
        return true;
      }
      return false;
    };
    const canAnimate = () => !document.hidden && !reduced.matches;
    const render = (time) => {
      frame = 0;
      const dt = Math.min((time - previousTime) || 16.7, 50);
      previousTime = time;
      const ease = reduced.matches ? 1 : 1 - Math.exp(-dt / 240);
      const moving = !reduced.matches;
      const angle = !moving ? 0 : active === 'about'
        ? Math.sin(time * .0028) * .1 : Math.sin(time * .00055) * .018;
      const scale = moving ? 1 + Math.sin(time * .0007) * .012 : 1;
      const driftX = moving ? Math.sin(time * .00045) * 2.5 : 0;
      const driftY = moving ? Math.sin(time * .00062) * 3 : 0;
      const pivotX = active === 'about' ? 115 : 120;
      const pivotY = active === 'about' ? 204 : 120;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      shapes[active].points.forEach((target, index) => {
        let tx = pivotX + ((target.x - pivotX) * cos - (target.y - pivotY) * sin) * scale + driftX;
        let ty = pivotY + ((target.x - pivotX) * sin + (target.y - pivotY) * cos) * scale + driftY;
        if (!reduced.matches) {
          const dx = tx - pointer.x;
          const dy = ty - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance > .1 && distance < 48) {
            const push = (1 - distance / 48) * 12;
            tx += dx / distance * push;
            ty += dy / distance * push;
          }
        }
        particles[index].x += (tx - particles[index].x) * ease;
        particles[index].y += (ty - particles[index].y) * ease;
      });
      drawPixels(context, particles, time);
      if (canAnimate()) frame = requestAnimationFrame(render);
    };
    const sync = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
      if (canAnimate() || reduced.matches) render(0);
    };
    // Listen through the decorative layer so links, selection and scrolling work normally.
    window.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') {
        pointer.x = pointer.y = -1000;
        return;
      }
      const bounds = canvas.getBoundingClientRect();
      pointer.x = (event.clientX - bounds.left) / bounds.width * 240;
      pointer.y = (event.clientY - bounds.top) / bounds.height * 240;
    }, { passive: true, signal });
    document.documentElement.addEventListener('pointerleave', () => { pointer.x = pointer.y = -1000; }, { signal });
    let scrollFrame = 0;
    window.addEventListener('scroll', () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        if (selectSection() && reduced.matches) render(0);
      });
    }, { passive: true, signal });
    window.addEventListener('resize', () => {
      setupCanvas();
      selectSection();
      sync();
    }, { signal });
    document.addEventListener('visibilitychange', sync, { signal });
    reduced.addEventListener('change', sync, { signal });
    selectSection();
    sync();
    return () => {
      controller.abort();
      if (frame) cancelAnimationFrame(frame);
      if (scrollFrame) cancelAnimationFrame(scrollFrame);
      layer.remove();
    };
  };

  window.SiteInitConstellation = () => {
    let dispose = null;
    const updateMode = () => {
      if (document.body.classList.contains('formal')) {
        dispose?.();
        dispose = null;
      } else if (!dispose) {
        dispose = createGameConstellation();
      }
    };
    new MutationObserver(updateMode).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    updateMode();
  };
})();
