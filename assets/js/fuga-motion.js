for (const player of document.querySelectorAll('[data-fuga-motion]')) {
  const button = player.querySelector('[data-fuga-motion-button]');
  const image = player.querySelector('img[data-gif]');
  const still = image.getAttribute('src');
  let isPlaying = false;
  button.addEventListener('click', () => {
    isPlaying = !isPlaying;
    image.src = isPlaying ? image.dataset.gif : still;
    const label = isPlaying ? '停止播放 GIF' : '播放循环 GIF';
    button.textContent = label;
    button.setAttribute('aria-label', `${label} · ${button.dataset.fugaAction}`);
  });
}
