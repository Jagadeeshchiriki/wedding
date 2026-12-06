(() => {
  const audio = document.querySelector('#weddingMusic');
  const control = document.querySelector('#musicControl');
  const enterInvitation = document.querySelector('#enterInvitation');
  if (!audio || !control) return;

  const syncControl = () => {
    const isPlaying = !audio.paused && !audio.ended;
    control.classList.toggle('is-playing', isPlaying);
    control.setAttribute('aria-pressed', String(isPlaying));
    control.setAttribute('aria-label', isPlaying ? 'Pause wedding music' : 'Play wedding music');
    control.title = isPlaying ? 'Pause wedding music' : 'Play wedding music';
  };

  const playMusic = async () => {
    try {
      await audio.play();
    } catch {
      syncControl();
    }
  };

  control.addEventListener('click', () => {
    if (audio.paused) playMusic();
    else audio.pause();
  });

  audio.addEventListener('play', syncControl);
  audio.addEventListener('pause', syncControl);
  audio.addEventListener('ended', syncControl);

  enterInvitation?.addEventListener('click', playMusic, { once: true });
  syncControl();
})();
