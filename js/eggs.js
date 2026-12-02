/* Konami code starts a tiny snake. Devtools gets a note. */

(function () {
  if (document.documentElement.classList.contains('is-embed')) return;

  console.log(
    '%cqlikard%c\nHiring? → ' + Qlikard.email + '\nKonami code (↑ ↑ ↓ ↓ ← → ← → B A) starts a small game.',
    'color:#1F8B4C;font-weight:700;font-size:15px',
    'color:inherit;font-size:13px;font-weight:400'
  );

  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let buffer = [];

  function typing(target) {
    if (!target || !target.tagName) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable;
  }

  document.addEventListener('keydown', event => {
    if (typing(event.target)) {
      buffer = [];
      return;
    }
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    buffer.push(key);
    if (buffer.length > KONAMI.length) buffer.shift();
    if (KONAMI.every((step, i) => buffer[i] === step)) {
      buffer = [];
      if (window.QlikardOS) window.QlikardOS.open('snake');
      else openGame();
    }
  });

  const COLS = 16;
  const ROWS = 14;
  let overlay = null;
  let timer = 0;
  let state = null;

  function openGame() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'game';
    overlay.innerHTML = `
      <div class="game-card" role="dialog" aria-modal="true" aria-label="Data snake">
        <div class="game-bar">
          <p>Data snake <span class="game-score">0</span></p>
          <button type="button" class="game-close">Close</button>
        </div>
        <canvas class="game-board" width="${COLS * 16}" height="${ROWS * 16}"></canvas>
        <p class="game-help">Arrows or the buttons. Eat the green points. Don't bite yourself.</p>
        <div class="game-pad">
          <button type="button" data-dir="up" aria-label="Up">↑</button>
          <button type="button" data-dir="left" aria-label="Left">←</button>
          <button type="button" data-dir="down" aria-label="Down">↓</button>
          <button type="button" data-dir="right" aria-label="Right">→</button>
        </div>
      </div>`;
    document.body.append(overlay);
    document.body.classList.add('game-open');
    overlay.querySelector('.game-close').addEventListener('click', closeGame);
    overlay.addEventListener('click', event => {
      if (event.target === overlay) closeGame();
    });
    overlay.querySelectorAll('.game-pad button').forEach(button => {
      button.addEventListener('click', () => turn(button.dataset.dir));
    });
    const canvas = overlay.querySelector('.game-board');
    bindSwipe(canvas);
    reset(canvas);
    state.scoreEl = overlay.querySelector('.game-score');
    document.addEventListener('keydown', onKey);
  }

  window.mountSnake = function (parent) {
    closeGame();
    parent.innerHTML = `
      <div class="snake-app">
        <p class="snake-app-bar">Data snake <span class="game-score">0</span></p>
        <canvas class="game-board" width="${COLS * 16}" height="${ROWS * 16}"></canvas>
        <p class="game-help">Arrows, swipe, or the buttons. Eat the green points.</p>
        <div class="game-pad">
          <button type="button" data-dir="up" aria-label="Up">↑</button>
          <button type="button" data-dir="left" aria-label="Left">←</button>
          <button type="button" data-dir="down" aria-label="Down">↓</button>
          <button type="button" data-dir="right" aria-label="Right">→</button>
        </div>
      </div>`;
    parent.querySelectorAll('.game-pad button').forEach(button => {
      button.addEventListener('click', () => turn(button.dataset.dir));
    });
    const canvas = parent.querySelector('.game-board');
    bindSwipe(canvas);
    reset(canvas);
    state.inline = true;
    state.scoreEl = parent.querySelector('.game-score');
    document.addEventListener('keydown', onKey);
    return () => closeGame();
  };

  function closeGame() {
    window.clearInterval(timer);
    document.removeEventListener('keydown', onKey);
    document.body.classList.remove('game-open');
    if (overlay) overlay.remove();
    overlay = null;
    state = null;
  }

  function reset(canvas) {
    const scoreEl = state && state.scoreEl;
    const inline = state && state.inline;
    state = {
      canvas,
      ctx: canvas.getContext('2d'),
      snake: [{ x: 4, y: 7 }, { x: 3, y: 7 }, { x: 2, y: 7 }],
      dir: 'right',
      next: 'right',
      food: { x: 11, y: 7 },
      score: 0,
      over: false,
      scoreEl,
      inline,
    };
    placeFood();
    paint();
    window.clearInterval(timer);
    timer = window.setInterval(step, 140);
  }

  function placeFood() {
    const open = [];
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!state.snake.some(part => part.x === x && part.y === y)) open.push({ x, y });
      }
    }
    state.food = open[Math.floor(Math.random() * open.length)] || { x: 0, y: 0 };
  }

  function turn(dir) {
    if (!state || state.over) return;
    const opposite = { up: 'down', down: 'up', left: 'right', right: 'left' };
    if (opposite[dir] === state.dir) return;
    state.next = dir;
  }

  function step() {
    if (!state || state.over) return;
    state.dir = state.next;
    const head = { ...state.snake[0] };
    if (state.dir === 'up') head.y -= 1;
    if (state.dir === 'down') head.y += 1;
    if (state.dir === 'left') head.x -= 1;
    if (state.dir === 'right') head.x += 1;
    const hitWall = head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS;
    const hitSelf = state.snake.some(part => part.x === head.x && part.y === head.y);
    if (hitWall || hitSelf) {
      state.over = true;
      paint();
      return;
    }
    state.snake.unshift(head);
    if (head.x === state.food.x && head.y === state.food.y) {
      state.score += 1;
      placeFood();
    } else {
      state.snake.pop();
    }
    paint();
  }

  function paint() {
    const ctx = state.ctx;
    const cell = 16;
    ctx.clearRect(0, 0, COLS * cell, ROWS * cell);
    ctx.fillStyle = '#1F1D1B';
    ctx.fillRect(0, 0, COLS * cell, ROWS * cell);
    ctx.fillStyle = '#1F8B4C';
    ctx.beginPath();
    ctx.arc(state.food.x * cell + 8, state.food.y * cell + 8, 5, 0, Math.PI * 2);
    ctx.fill();
    state.snake.forEach((part, index) => {
      ctx.fillStyle = index === 0 ? '#FAF7F2' : '#D9D0C5';
      ctx.fillRect(part.x * cell + 1, part.y * cell + 1, cell - 2, cell - 2);
    });
    if (state.scoreEl) state.scoreEl.textContent = state.over ? state.score + ' · reload?' : String(state.score);
    if (state.over) {
      ctx.fillStyle = 'rgba(250,247,242,0.88)';
      ctx.font = '14px IBM Plex Sans, sans-serif';
      ctx.fillText('Click to reload', 78, 112);
    }
  }

  function onKey(event) {
    if (!state) return;
    if (!overlay && !state.inline) return;
    const dirs = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    if (dirs[event.key]) {
      event.preventDefault();
      turn(dirs[event.key]);
    } else if (event.key === 'Escape' && overlay) {
      closeGame();
    } else if (state && state.over && (event.key === 'Enter' || event.key === ' ')) {
      reset(state.canvas);
    }
  }

  function bindSwipe(canvas) {
    let start = null;
    canvas.addEventListener('pointerdown', event => {
      start = { x: event.clientX, y: event.clientY };
      if (state && state.over) reset(state.canvas);
    });
    canvas.addEventListener('pointerup', event => {
      if (!start) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
      if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 'right' : 'left');
      else turn(dy > 0 ? 'down' : 'up');
      start = null;
    });
  }
})();
