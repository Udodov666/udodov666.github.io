(() => {
  function startReveals() {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || new URLSearchParams(location.search).has('static') || !Element.prototype.animate) return;

  const hero = document.querySelector('#hero .hx-w h1');
  const headings = new Set(document.querySelectorAll('#about h2, #categories h2, #live h2, #compare h2, #toplist h2, #start h2, #reviews h2, #faq h2, #zw-app-title'));
  const blocks = document.querySelectorAll('.rv, #compare .zw-head p, #compare .zw-scroll, #zw-app-card');
  const pending = new Set();
  const playing = new Map();
  const easing = 'cubic-bezier(.22,.66,.26,1)';
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

  function focusLetters(heading, isHero) {
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (walker.currentNode.data.trim()) nodes.push(walker.currentNode);

    const restore = [];
    const animations = [];
    let index = 0;
    nodes.forEach(node => {
      const original = document.createElement('span');
      original.className = 'reveal-original';
      const visual = document.createElement('span');
      visual.dataset.revealVisual = '';
      visual.setAttribute('aria-hidden', 'true');
      node.before(original, visual);
      original.append(node);
      restore.push(() => {
        original.replaceWith(node);
        visual.remove();
      });

      node.data.split(/([ \t\r\n]+)/).filter(Boolean).forEach(token => {
        if (/^[ \t\r\n]+$/.test(token)) {
          visual.append(token);
          return;
        }
        const word = document.createElement('span');
        word.className = 'reveal-word';
        visual.append(word);
        const letters = segmenter ? Array.from(segmenter.segment(token), part => part.segment) : Array.from(token);
        letters.forEach(char => {
          if (!char.trim()) {
            word.append(char);
            return;
          }
          const letter = document.createElement('span');
          letter.className = 'reveal-letter';
          letter.textContent = char;
          word.append(letter);
          animations.push(letter.animate([
            { opacity: 0, filter: `blur(${isHero ? 8 : 5}px)`, transform: 'translateY(.22em)' },
            { opacity: 1, filter: 'blur(0px)', transform: 'translateY(0)' },
          ], { duration: isHero ? 530 : 460, delay: index++ * (isHero ? 23 : 14), easing, fill: 'both' }));
        });
      });
    });

    track(heading, animations, () => restore.forEach(reset => reset()));
  }

  function track(element, animations, restore = () => {}) {
    const finish = () => {
      playing.delete(element);
      animations.forEach(animation => animation.cancel());
      restore();
    };
    const lastAnimation = animations.at(-1);
    if (!lastAnimation) return finish();
    playing.set(element, finish);
    lastAnimation.onfinish = finish;
  }

  function liftBlock(element, delay = 0) {
    track(element, [element.animate([
      { opacity: 0, translate: '0 24px' },
      { opacity: 1, translate: '0 0' },
    ], { duration: 700, delay, easing, fill: 'backwards' })]);
  }

  function blockDelay(element) {
    if (element.matches('.stc, .zl14-qc')) return Array.from(element.parentElement.children).indexOf(element) * 55;
    if (element.matches('.sub, .zw-head p')) return 100;
    return 0;
  }

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) reveal(entry.target);
    });
  }, { rootMargin: '0px 0px -20px 0px' }) : null;

  function reveal(element, animate = true) {
    if (!pending.delete(element)) return;
    observer.unobserve(element);
    element.classList.remove('reveal-pending');
    if (!animate) return;
    if (headings.has(element)) focusLetters(element, false);
    else liftBlock(element, blockDelay(element));
  }

  if (hero) {
    focusLetters(hero, true);
    const intro = hero.parentElement.querySelector('p');
    const actions = hero.parentElement.querySelector('.hx-btns');
    if (intro) liftBlock(intro, 350);
    if (actions) liftBlock(actions, 455);
  }

  if (observer) {
    new Set([...headings, ...blocks]).forEach(element => {
      pending.add(element);
      element.classList.add('reveal-pending');
      observer.observe(element);
    });
    document.addEventListener('focusin', event => {
      for (let element = event.target; element; element = element.parentElement) {
        reveal(element, false);
        playing.get(element)?.();
      }
    });
  }

  new MutationObserver(() => {
    playing.forEach((finish, element) => {
      if (element === hero || headings.has(element)) finish();
    });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  preference.addEventListener('change', () => {
    if (!preference.matches) return;
    pending.forEach(element => reveal(element, false));
    playing.forEach(finish => finish());
  });
  }

  if (document.documentElement.classList.contains('is-loading')) {
    const loadingObserver = new MutationObserver(() => {
      if (document.documentElement.classList.contains('is-loading')) return;
      loadingObserver.disconnect();
      startReveals();
    });
    loadingObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  } else {
    startReveals();
  }
})();
