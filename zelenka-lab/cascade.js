(() => {
  if(document.documentElement.dataset.casePart==='sky')return;
  const hero = document.getElementById('hv');
  const plane = document.getElementById('heroStagePlane');
  const stage = document.getElementById('heroStageViewport');
  if (!hero || !plane || !stage || !CSS.supports('offset-path', "path('M 0 0 L 100 100')")) return;

  const rows = [...plane.querySelectorAll('.orders-row:not([hidden])')];
  const sourceCards = rows.map(row => [...row.querySelectorAll('.oc-card')]);
  let arc = 72;
  const rowHeight = 180;
  let resizeFrame = 0;

  function resizeCurvedRows() {
    const width = hero.clientWidth;
    if (width < 100) return;
    const mobile = width <= 760;
    const cardWidth = sourceCards[0]?.[0]?.offsetWidth || (mobile ? 222 : 246);
    const cardHeight = Math.max(0, ...sourceCards.flat().map(card => card.offsetHeight)) || 190;
    const pitch = cardWidth + 9;
    const middle = mobile ? 104 : 108;
    const count = Math.max(2, Math.ceil((width + cardWidth * 2 + 80) / pitch));
    const pathLength = count * pitch;
    const curveReferenceWidth = mobile ? Math.max(width, 1000) : width;
    const visibleCurveHeight = arc * (Math.min(pathLength, width + cardWidth) / curveReferenceWidth) ** 2;
    const topPadding = Math.max(0, Math.ceil(visibleCurveHeight + cardHeight / 2 - middle + 20));
    const finalRowBottom = (rows.length - 1) * rowHeight + middle + visibleCurveHeight + cardHeight / 2;
    const stageHeight = topPadding + Math.max(rowHeight * rows.length, finalRowBottom) + 24;
    hero.style.setProperty('--hero-stage-top-padding', `${topPadding}px`);
    hero.style.setProperty('--hero-stage-height', `${stageHeight}px`);

    const margin = (pathLength - width) / 2;
    const curveHeight = arc * (pathLength / curveReferenceWidth) ** 2;
    const path = `path('M ${-margin} ${middle - curveHeight} Q ${width / 2} ${middle + curveHeight} ${width + margin} ${middle - curveHeight}')`;
    rows.forEach((row, rowIndex) => {
      row.style.zIndex = String(rows.length - rowIndex);
      const cards = [...row.querySelectorAll('.oc-card')];
      const previousAnimation = cards[0]?.getAnimations().find(animation => animation.animationName === 'curve-travel');
      const previousDuration = Number(previousAnimation?.effect?.getTiming().duration) || 1;
      const progress = (Number(previousAnimation?.currentTime || 0) / previousDuration) % 1;
      while (cards.length > count) cards.pop().remove();
      while (cards.length < count && sourceCards[rowIndex].length) {
        const clone = sourceCards[rowIndex][cards.length % sourceCards[rowIndex].length].cloneNode(true);
        clone.classList.remove('curve-extra');
        clone.removeAttribute('id');
        row.append(clone);
        cards.push(clone);
      }
      const duration = pathLength / (rowIndex ? 22 : 25);
      row.style.setProperty('--curve-path', path);
      row.style.setProperty('--curve-width-ratio', pathLength / width);
      row.style.setProperty('--curve-duration', `${duration.toFixed(2)}s`);
      cards.forEach((card, index) => {
        const phase = ((index * pitch + (rowIndex ? pitch / 2 : 0)) / pathLength) % 1;
        card.classList.remove('curve-extra');
        card.style.setProperty('--curve-stack', rowIndex === 1 ? index + 1 : count - index);
        card.style.setProperty('--curve-delay', `${(-duration * phase).toFixed(4)}s`);
        card.style.setProperty('--curve-position', `${(phase * 100).toFixed(4)}%`);
        card.style.setProperty('--curve-start-progress', phase);
        for (const animation of card.getAnimations()) {
          if (animation.animationName === 'curve-travel') animation.currentTime = progress * duration * 1000;
        }
      });
    });
  }

  function scheduleResize() {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(resizeCurvedRows);
  }

  new MutationObserver(() => {
    arc=Number(hero.dataset.arc ?? 72);
    scheduleResize()
  }).observe(hero,{attributes:true,attributeFilter:['data-arc']})
  hero.dataset.curved = 'true';
  new ResizeObserver(scheduleResize).observe(hero);
  scheduleResize();
})();
