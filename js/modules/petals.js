(() => {
  const layer = document.querySelector('.petals--global');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!layer || reducedMotion.matches) return;

  const targetCount = () => (window.innerWidth <= 680 ? 17 : 27);

  const createPetal = () => {
    const petal = document.createElement('i');
    const duration = 10 + Math.random() * 9;
    const size = 7 + Math.random() * 10;
    const direction = Math.random() > .5 ? 1 : -1;
    const sway = direction * (20 + Math.random() * 58);
    const drift = -direction * (16 + Math.random() * 52);
    const turn = direction * (390 + Math.random() * 320);

    petal.style.setProperty('--petal-left', `${Math.random() * 100}%`);
    petal.style.setProperty('--petal-size', `${size.toFixed(1)}px`);
    petal.style.setProperty('--petal-height', `${(size * .72).toFixed(1)}px`);
    petal.style.setProperty('--petal-duration', `${duration.toFixed(2)}s`);
    petal.style.setProperty('--petal-delay', `${(-Math.random() * duration).toFixed(2)}s`);
    petal.style.setProperty('--petal-opacity', (0.48 + Math.random() * 0.4).toFixed(2));
    petal.style.setProperty('--petal-sway', `${sway.toFixed(1)}px`);
    petal.style.setProperty('--petal-sway-back', `${(-sway * .72).toFixed(1)}px`);
    petal.style.setProperty('--petal-drift', `${drift.toFixed(1)}px`);
    petal.style.setProperty('--petal-drift-end', `${(drift * .55).toFixed(1)}px`);
    petal.style.setProperty('--petal-turn', `${turn.toFixed(1)}deg`);
    petal.style.setProperty('--petal-turn-1', `${(turn * .27).toFixed(1)}deg`);
    petal.style.setProperty('--petal-turn-2', `${(turn * .56).toFixed(1)}deg`);
    petal.style.setProperty('--petal-turn-3', `${(turn * .82).toFixed(1)}deg`);
    layer.appendChild(petal);
  };

  const syncPetals = () => {
    const count = targetCount();
    while (layer.children.length < count) createPetal();
    while (layer.children.length > count) layer.lastElementChild.remove();
  };

  syncPetals();
  let resizeFrame;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(syncPetals);
  }, { passive: true });
})();
