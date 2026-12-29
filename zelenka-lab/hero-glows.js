(() => {
  const hero = document.getElementById('hv');
  if (!hero) return;

  const sources = {
    'lagoon-crown': './hero-lagoon-crown.html',
    'night-rise': './hero-night-rise.html',
  };
  function createGlowLayer(glow, className, lazy = false) {
    const usesCanvas = Object.hasOwn(sources, glow);
    const layer = document.createElement(usesCanvas ? 'iframe' : 'div');
    layer.className = className;
    layer.setAttribute('aria-hidden', 'true');
    if (usesCanvas) {
      layer.title = '';
      layer.tabIndex = -1;
      if (lazy) layer.loading = 'lazy';
      const part = document.documentElement.dataset.casePart;
      layer.src = sources[glow] + (part === 'compare' ? '?still' : part === 'sky' ? '?sky' : '');
    }
    return layer;
  }

  for (const card of document.querySelectorAll('.app-promo[data-glow]')) {
    card.prepend(createGlowLayer(card.dataset.glow, 'app-promo-glow', true));
  }

  if (['tour','demo'].includes(document.documentElement.dataset.casePart)) return
  let frame;
  let currentGlow;

  function sync() {
    const glow = hero.dataset.glow;
    const usesCanvas = Object.hasOwn(sources, glow);
    const glowEnabled = (usesCanvas || glow === 'solar-floor') && hero.dataset.cardGradient !== 'false';

    if (!glowEnabled || currentGlow !== glow) {
      frame?.remove();
      frame = currentGlow = undefined;
    }
    if (!glowEnabled) return;
    if (!frame) {
      frame = createGlowLayer(glow, 'hero-glow-frame');
      hero.prepend(frame);
      currentGlow = glow;
    }
  }

  new MutationObserver(sync).observe(hero, { attributes: true, attributeFilter: ['data-glow', 'data-card-gradient'] });
  sync();

  const atmospheres = ['grain', 'silk', 'rays', 'veil', 'grid', 'meteors'].map(scene => {
    const layer = document.createElement('div');
    layer.className = 'hero-texture hero-texture-atmosphere';
    layer.dataset.scene = scene;
    return layer;
  });
  const art = document.createElement('canvas');
  art.className = 'hero-texture hero-texture-art';
  const twinkles = document.createElement('div');
  twinkles.className = 'hero-texture hero-star-twinkles';
  const meteors = document.createElement('div');
  meteors.className = 'hero-meteor-field';
  for (const [x, y, length, delay, duration] of [[12, 23, 94, 3, 32], [86, 28, 122, 11, 41], [24, 52, 155, 20, 47], [73, 58, 139, 29, 57]]) {
    const streak = document.createElement('span');
    streak.style.cssText = `--x:${x}%;--y:${y}%;--tail:${length}px;--delay:${delay}s;--duration:${duration}s`;
    meteors.append(streak);
  }
  atmospheres.find(layer => layer.dataset.scene === 'meteors').append(meteors);
  for (const layer of [...atmospheres, art, twinkles]) layer.setAttribute('aria-hidden', 'true');
  hero.prepend(...atmospheres, art, twinkles);

  const ctx = art.getContext('2d');
  if (!ctx) return;

  function drawDust(width, height) {
    let seed = 143;
    const rand = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
    const count = Math.min(240, Math.round(62 + width / 7.8));
    const lowerStart = Math.min(.57, Math.max(.42, (hero.querySelector('.hv-w')?.getBoundingClientRect().bottom - art.getBoundingClientRect().top + 30) / height || .49));
    const lowerEnd = Math.min(.86, (window.innerHeight + 80) / height);
    const glints = document.createDocumentFragment();
    let glintCount = 0;
    for (let index = 0; index < count; index++) {
      const lower = index >= count * .38;
      const xf = rand();
      const yf = lower ? lowerStart + rand() * (Math.max(lowerStart + .13, lowerEnd) - lowerStart) : .095 + rand() * (lowerStart - .095);
      const size = .42 + rand() ** 2 * (lower ? 1.32 : 1.06);
      const sparkle = rand();
      const edge = Math.abs(xf - .5) * 2;
      const clearZone = lower ? .58 + .42 * edge : .07 + .93 * edge ** 2;
      const alpha = (.46 + rand() * .51) * clearZone;
      if (alpha < .10) continue;
      const x = width * xf;
      const y = height * yf;
      if (sparkle > .8 && alpha > .3 && glintCount < 16) {
        const glint = document.createElement('span');
        glint.style.cssText = `--x:${xf * 100}%;--y:${yf * 100}%;--duration:${5 + (index % 7)}s;--delay:-${(index * 1.37) % 10}s;--glint:${(alpha * .32).toFixed(2)}`;
        glints.append(glint);
        glintCount++;
      }
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      if (lower && size > .85) {
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = `rgba(3, 43, 34, ${alpha * .55})`;
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(226, 255, 243, ${alpha})`;
      ctx.fill();
      if (sparkle > (lower ? .89 : .96) && edge > (lower ? .36 : .60)) {
        const halo = ctx.createRadialGradient(x, y, 0, x, y, 7);
        halo.addColorStop(0, `rgba(190, 255, 231, ${alpha * .42})`);
        halo.addColorStop(1, 'transparent');
        ctx.fillStyle = halo;
        ctx.fillRect(x - 7, y - 7, 14, 14);
        ctx.fillStyle = `rgba(242, 255, 250, ${alpha * .64})`;
        ctx.beginPath();
        ctx.moveTo(x, y - 4.2);
        ctx.lineTo(x + .65, y - .6);
        ctx.lineTo(x + 3, y);
        ctx.lineTo(x + .65, y + .6);
        ctx.lineTo(x, y + 4.2);
        ctx.lineTo(x - .65, y + .6);
        ctx.lineTo(x - 3, y);
        ctx.lineTo(x - .65, y - .6);
        ctx.fill();
      }
    }
    twinkles.replaceChildren(glints);
  }

  function drawRefraction(width, height) {
    for (const side of [0, 1]) {
      ctx.save();
      if (side) {
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
      }
      const reach = Math.min(width * .41, 570);
      const shift = (side ? .05 : -.04) * height;
      const shimmer = ctx.createLinearGradient(0, 0, reach, 0);
      shimmer.addColorStop(0, 'rgba(165, 246, 216, 0)');
      shimmer.addColorStop(.21, 'rgba(177, 250, 223, .25)');
      shimmer.addColorStop(.49, 'rgba(226, 255, 244, .44)');
      shimmer.addColorStop(.78, 'rgba(154, 246, 216, .09)');
      shimmer.addColorStop(1, 'transparent');
      ctx.strokeStyle = shimmer;
      for (let line = 0; line < 5; line++) {
        const spread = line ** 1.55 * 5;
        ctx.globalAlpha = [0.44, 1, .63, .46, .31][line];
        ctx.lineWidth = line === 1 ? 1.15 : .66;
        ctx.shadowColor = '#77ffcf';
        ctx.shadowBlur = line === 1 ? 7 : 0;
        ctx.beginPath();
        ctx.moveTo(-15, height * .48 + shift + spread);
        ctx.bezierCurveTo(reach * .33, height * .64 + shift + spread, reach * .56, height * .52 + shift + spread * .48, reach, height * .40 + shift + spread * .2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  let lastRender;
  function drawTexture() {
    const { texture } = hero.dataset;
    const width = art.clientWidth;
    const height = art.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const key = `${texture}:${width}:${height}:${ratio}`;
    if (key === lastRender) return;
    lastRender = key;
    art.width = Math.round(width * ratio);
    art.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const selected = new Set((texture || '').split(' '));
    if (selected.has('dust') || selected.has('meteors')) drawDust(width, height);
    if (selected.has('refraction')) drawRefraction(width, height);
  }

  new ResizeObserver(drawTexture).observe(art);
  new MutationObserver(drawTexture).observe(hero, { attributes: true, attributeFilter: ['data-texture'] });
  drawTexture();
})();
