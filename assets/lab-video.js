// Quiet inline previews; pause offscreen and respect the visitor's pause choice.
(() => {
  const videos = [...document.querySelectorAll('video[data-inline-preview]')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const states = new Map();

  function sync(video) {
    const state = states.get(video);
    if (state.visible && !document.hidden && !reducedMotion.matches && !state.userPaused) {
      video.play().catch(() => { /* Native controls remain available. */ });
    } else if (!video.paused) {
      state.autoPausing = true;
      video.pause();
    }
  }

  videos.forEach(video => {
    video.muted = true;
    video.defaultMuted = true;
    const state = { visible: false, userPaused: false, autoPausing: false };
    states.set(video, state);
    video.addEventListener('pause', () => {
      if (state.autoPausing) state.autoPausing = false;
      else state.userPaused = true;
    });
    video.addEventListener('play', () => { state.userPaused = false; });
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        states.get(entry.target).visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        sync(entry.target);
      });
    }, { threshold: [0, 0.25] });
    videos.forEach(video => observer.observe(video));
  } else {
    videos.forEach(video => { states.get(video).visible = true; sync(video); });
  }
  document.addEventListener('visibilitychange', () => videos.forEach(sync));
  reducedMotion.addEventListener('change', () => videos.forEach(sync));
})();
