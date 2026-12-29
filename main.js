// Click a screenshot to enlarge it.
const page = document.getElementById('page');
const zoom = document.getElementById('zoom');
const big = zoom.querySelector('img');

page.querySelectorAll('.shot').forEach(button => {
  const img = button.querySelector('img');
  button.setAttribute('aria-label', button.dataset.full ? 'Open: ' + button.dataset.alt : 'Enlarge: ' + img.alt);
  button.addEventListener('click', () => {
    big.src = button.dataset.full || img.src;
    big.alt = button.dataset.alt || img.alt;
    zoom.showModal();
  });
});
zoom.addEventListener('click', event => {
  if (event.target !== big) zoom.close();
});

// Videos play, muted, while they are on screen. If a visitor pauses one, it stays paused.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const state = new Map(); // video -> 'on', 'off' or 'held'
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ target: video, isIntersecting }) => {
      if (state.get(video) === 'held') return;
      state.set(video, isIntersecting ? 'on' : 'off');
      if (isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
  }, { threshold: 0.35 });

  page.querySelectorAll('video').forEach(video => {
    video.muted = true;
    video.loop = true;
    observer.observe(video);
    video.addEventListener('pause', () => {
      if (state.get(video) === 'on' && !document.hidden) state.set(video, 'held');
    });
    video.addEventListener('play', () => {
      if (state.get(video) === 'held') state.set(video, 'on');
    });
  });
}
