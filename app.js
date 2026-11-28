(() => {
  // Game player: the embed URL is injected at build time (see src/build.mjs) and never
  // appears in the page HTML. Decoding is obfuscation, not secrecy.
  const decodeEmbed = encoded => atob(encoded).split('').reverse().join('');
  const player = document.querySelector('.elg-player');
  const stage = document.querySelector('[data-game-stage]');
  if (stage) {
    const frame = document.createElement('iframe');
    frame.title = 'Play Every Last Grain';
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('loading', 'eager');
    frame.src = decodeEmbed('bG10aC54ZWRuaS9uaWFyZy10c2FsLXlyZXZlL3NlbWFnL3Rlbi5vb2xieWFscC5uZGMvLzpzcHR0aA==');
    stage.appendChild(frame);
  }

  const fullscreenButton = document.querySelector('[data-fullscreen]');
  if (player && fullscreenButton) {
    const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement;
    const label = fullscreenButton.querySelector('[data-fullscreen-label]');
    const sync = () => {
      const active = fsElement() === player;
      (label || fullscreenButton).textContent = active ? 'Exit fullscreen' : 'Fullscreen';
      fullscreenButton.setAttribute('aria-pressed', String(active));
    };
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(event =>
      document.addEventListener(event, sync)
    );
    fullscreenButton.addEventListener('click', () => {
      if (fsElement() === player) {
        (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
      } else {
        (player.requestFullscreen || player.webkitRequestFullscreen)?.call(player);
      }
    });
    sync();
  }

  const nav = document.querySelector('.top-nav');
  const toggle = document.querySelector('.nav-toggle');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', e => {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  const tracker = document.querySelector('[data-finds-tracker]');
  if (tracker) {
    const key = 'everylastgrain-finds-v1';
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
    if (!Array.isArray(saved)) saved = [];
    const cards = [...tracker.querySelectorAll('[data-find]')];
    const count = document.querySelector('[data-find-count]');
    const filter = document.querySelector('#find-filter');
    const render = () => {
      const found = cards.filter(card => card.classList.contains('found')).length;
      if (count) count.textContent = `${found} / ${cards.length}`;
      const value = filter?.value || 'all';
      cards.forEach(card => {
        card.hidden = value === 'found' && !card.classList.contains('found') || value === 'missing' && card.classList.contains('found');
      });
      tracker.querySelectorAll('[data-find]').forEach(card => {
        const button = card.querySelector('button');
        button?.setAttribute('aria-pressed', String(card.classList.contains('found')));
        button?.setAttribute('aria-label', `${card.classList.contains('found') ? 'Mark as missing' : 'Mark as found'}: ${card.dataset.name || card.querySelector('h3')?.textContent}`);
      });
    };
    cards.forEach(card => {
      card.classList.toggle('found', saved.includes(card.dataset.find));
      card.querySelector('button')?.addEventListener('click', () => {
        card.classList.toggle('found');
        const found = cards.filter(c => c.classList.contains('found')).map(c => c.dataset.find);
        try { localStorage.setItem(key, JSON.stringify(found)); } catch {}
        render();
      });
    });
    filter?.addEventListener('change', render);
    document.querySelector('[data-reset]')?.addEventListener('click', () => {
      cards.forEach(card => card.classList.remove('found'));
      try { localStorage.removeItem(key); } catch {}
      render();
    });
    render();
  }

  const calculator = document.querySelector('[data-calculator]');
  if (calculator) {
    const fields = [...calculator.querySelectorAll('input[type=number]')];
    const outputs = calculator.querySelectorAll('[data-output]');
    const calculate = () => {
      const [base, units, time, rate, bonus] = fields.map(field => Number(field.value));
      if (![base, units, time, rate, bonus].every(Number.isFinite)) return;
      const gross = base * units;
      const bonusValue = gross * Math.max(0, bonus) / 100;
      const net = gross + bonusValue;
      const minutes = Math.max(0, time);
      const perMinute = minutes ? net / minutes : 0;
      const hourly = perMinute * 60 * rate;
      const values = [Math.max(0, net), Math.max(0, perMinute), Math.max(0, hourly)];
      outputs.forEach((out, i) => out.textContent = values[i].toLocaleString('en-US', { maximumFractionDigits: 2 }));
    };
    fields.forEach(field => field.addEventListener('input', calculate));
    calculate();
  }

  const tree = document.querySelector('[data-skill-tree]');
  if (tree) {
    const points = document.querySelector('[data-points]');
    const status = document.querySelector('[data-tree-status]');
    const total = Number(tree.dataset.points || 5);
    const nodes = [...tree.querySelectorAll('[data-skill]')];
    const update = () => {
      const selected = nodes.filter(node => node.getAttribute('aria-pressed') === 'true');
      points.textContent = `${total - selected.length} / ${total}`;
      status.textContent = selected.length ? `${selected.length} priorities selected · planning only` : 'No priorities selected';
      nodes.forEach(node => {
        const requires = node.dataset.requires?.split(',').filter(Boolean) || [];
        const locked = node.getAttribute('aria-pressed') !== 'true' && requires.some(id => !nodes.find(n => n.dataset.skill === id)?.matches('[aria-pressed=true]'));
        node.disabled = locked;
      });
    };
    nodes.forEach(node => node.addEventListener('click', () => {
      const selected = nodes.filter(n => n.getAttribute('aria-pressed') === 'true').length;
      if (node.getAttribute('aria-pressed') !== 'true' && selected >= total) return;
      node.setAttribute('aria-pressed', String(node.getAttribute('aria-pressed') !== 'true'));
      update();
    }));
    document.querySelector('[data-tree-reset]')?.addEventListener('click', () => {
      nodes.forEach(node => node.setAttribute('aria-pressed', 'false'));
      update();
    });
    update();
  }

  const timer = document.querySelector('[data-speedrun-timer]');
  if (timer) {
    const display = timer.querySelector('[data-time]');
    const state = timer.querySelector('[data-timer-state]');
    const splits = timer.querySelector('[data-splits]');
    let start = 0, elapsed = 0, running = false, frame = 0, splitCount = 0;
    const format = ms => {
      const centis = Math.floor(ms / 10) % 100;
      const seconds = Math.floor(ms / 1000) % 60;
      const minutes = Math.floor(ms / 60000) % 60;
      const hours = Math.floor(ms / 3600000);
      return `${hours ? String(hours).padStart(2, '0') + ':' : ''}${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
    };
    const tick = now => {
      if (!running) return;
      elapsed = now - start;
      display.textContent = format(elapsed);
      frame = requestAnimationFrame(tick);
    };
    const setRunning = value => {
      running = value;
      state.textContent = value ? 'Running' : elapsed ? 'Paused' : 'Ready';
      timer.querySelector('[data-toggle]').textContent = value ? 'Pause' : elapsed ? 'Resume' : 'Start';
      cancelAnimationFrame(frame);
      if (value) { start = performance.now() - elapsed; frame = requestAnimationFrame(tick); }
    };
    timer.querySelector('[data-toggle]').addEventListener('click', () => setRunning(!running));
    timer.querySelector('[data-split]').addEventListener('click', () => {
      if (!running) return;
      splitCount++;
      const row = document.createElement('li');
      const label = document.createElement('span'); label.textContent = `Split ${splitCount}`;
      const value = document.createElement('strong'); value.textContent = format(elapsed);
      row.append(label, value); splits.append(row);
    });
    timer.querySelector('[data-reset]').addEventListener('click', () => {
      setRunning(false); elapsed = 0; splitCount = 0; display.textContent = format(0); splits.replaceChildren();
    });
  }
})();
