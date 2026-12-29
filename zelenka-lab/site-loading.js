(() => {
  const showPage = () => document.documentElement.classList.remove('is-loading');

  const fonts = document.fonts
    ? Promise.all([
        document.fonts.load('400 16px Inter', 'Earn online Зарабатывайте онлайн'),
        document.fonts.load('400 48px "Instrument Serif"', 'Earn online'),
        document.fonts.load('400 48px Oranienbaum', 'Зарабатывайте онлайн'),
        document.fonts.ready,
      ])
    : Promise.resolve();

  const glow = document.querySelector('#hv .hero-glow-frame');
  const glowReady = !glow || glow.tagName !== 'IFRAME' || (glow.contentDocument?.readyState === 'complete' && glow.contentDocument.URL !== 'about:blank')
    ? Promise.resolve()
    : new Promise(resolve => {
        glow.addEventListener('load', resolve, { once: true });
        glow.addEventListener('error', resolve, { once: true });
      });

  Promise.allSettled([fonts, glowReady]).then(showPage);
})();
