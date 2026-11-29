(() => {
  const stage = document.querySelector('[data-game-stage]');
  if (!stage) return;

  const frame = document.createElement('iframe');
  frame.title = 'Play Every Last Grain';
  frame.setAttribute('allowfullscreen', '');
  frame.setAttribute('loading', 'eager');
  frame.setAttribute('fetchpriority', 'high');
  frame.src = decodeEmbed('__GAME_EMBED__');
  frame.addEventListener('load', () => {
    stage.querySelector('[data-game-loading]')?.setAttribute('hidden', '');
  }, { once: true });
  stage.appendChild(frame);

  function decodeEmbed(encoded) {
    return atob(encoded).split('').reverse().join('');
  }
})();
