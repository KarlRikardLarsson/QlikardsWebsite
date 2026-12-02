/* Qlikard desktop. Tiling windows, workspaces, a dock, and a phone home screen. */

(function () {
  const shell = document.querySelector('.os-shell');
  if (!shell) return;

  const THEMES = [
    { id: 'neon', name: 'Neon' },
    { id: 'tokyo', name: 'Tokyo Night' },
    { id: 'catppuccin', name: 'Catppuccin' },
    { id: 'gruvbox', name: 'Gruvbox' },
    { id: 'paper', name: 'Warm paper' },
  ];

  const svg = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  const APPS = [
    { id: 'terminal', title: 'Terminal', keys: 'shell command help whoami', icon: svg('<polyline points="4 7 9 12 4 17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><line x1="12" y1="17" x2="20" y2="17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>') },
    { id: 'gallery', title: 'Gallery', keys: 'sheets work frames', icon: svg('<rect x="3" y="3" width="8" height="8" rx="1.5" fill="currentColor"/><rect x="13" y="3" width="8" height="5" rx="1.5" fill="currentColor" opacity="0.7"/><rect x="13" y="10" width="8" height="11" rx="1.5" fill="currentColor"/><rect x="3" y="13" width="8" height="8" rx="1.5" fill="currentColor" opacity="0.7"/>') },
    { id: 'resume', title: 'Resume', keys: 'about rikard cv', icon: svg('<circle cx="12" cy="8" r="3.2" fill="currentColor"/><path d="M5 19.2c1.2-3 3.4-4.5 7-4.5s5.8 1.5 7 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>') },
    { id: 'bots', title: 'Bot team', keys: 'agents flows mail', icon: svg('<circle cx="6" cy="8" r="2.2" fill="currentColor"/><circle cx="18" cy="6" r="2.2" fill="currentColor"/><circle cx="14" cy="17" r="2.2" fill="currentColor"/><path d="M8 8.5 L15.5 6.5 M7.5 9.5 L12.5 15.5 M16.2 8 L15 14.8" fill="none" stroke="currentColor" stroke-width="1.4"/>') },
    { id: 'posts', title: 'Posts', keys: 'notes read blog', icon: svg('<path d="M7 3.5h7l5 5V20a1.5 1.5 0 0 1-1.5 1.5h-10.5A1.5 1.5 0 0 1 5.5 20V5A1.5 1.5 0 0 1 7 3.5z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M14 3.8V9h5" fill="none" stroke="currentColor" stroke-width="1.6"/>') },
    { id: 'thoughts', title: 'Thoughts', keys: 'opinions ideas', icon: svg('<path d="M5 6.5h10.5a3.5 3.5 0 0 1 0 7H9l-3.2 3v-3H5a3 3 0 0 1 0-7z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>') },
    { id: 'snake', title: 'Snake', keys: 'game konami points', icon: svg('<circle cx="8" cy="12" r="3.2" fill="currentColor"/><circle cx="15.5" cy="9" r="2.1" fill="currentColor" opacity="0.75"/><circle cx="18.5" cy="6" r="1.3" fill="currentColor"/>') },
    { id: 'icons', title: 'Icons', keys: 'tool generator png', icon: svg('<rect x="3.5" y="5" width="17" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="9" cy="10" r="1.6" fill="currentColor"/><path d="M3.8 16.5 L9 12.5 L12.5 15 L16 11.5 L20.2 15.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>') },
    { id: 'mail', title: 'Mail', keys: 'contact email hire', icon: svg('<rect x="3.5" y="5.5" width="17" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>') },
    { id: 'settings', title: 'Settings', keys: 'theme neon tokyo catppuccin gruvbox paper boot', icon: svg('<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3.5v2.2M12 18.3V20.5M3.5 12h2.2M18.3 12H20.5M5.8 5.8l1.6 1.6M16.6 16.6l1.6 1.6M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>') },
  ];

  const phoneQuery = window.matchMedia('(max-width: 800px)');
  const spaces = [[], [], [], [], []];
  let current = 0;
  let focused = null;
  let uid = 1;

  const desktop = document.getElementById('os-desktop');
  const dock = document.getElementById('os-dock');
  const phone = document.getElementById('os-phone');
  const workspaceBar = document.getElementById('os-workspaces');

  function isPhone() { return phoneQuery.matches; }

  function setTheme(id) {
    const next = THEMES.some(theme => theme.id === id) ? id : 'neon';
    document.documentElement.dataset.osTheme = next;
    try { localStorage.setItem('qlikard-os-theme', next); } catch (err) { /* private mode */ }
    document.querySelectorAll('.os-theme').forEach(button => {
      button.classList.toggle('is-on', button.dataset.theme === next);
    });
    tintFrames(next);
    return next;
  }

  function tintFrames(theme) {
    document.querySelectorAll('.os-body iframe').forEach(frame => {
      try {
        frame.contentWindow.postMessage({ type: 'qlikard-os-theme', theme }, location.origin);
      } catch (err) { /* frame not ready */ }
    });
  }

  function cycleTheme() {
    const now = document.documentElement.dataset.osTheme || 'neon';
    const index = THEMES.findIndex(theme => theme.id === now);
    const next = THEMES[(index + 1) % THEMES.length];
    setTheme(next.id);
    return next.name;
  }

  function launchables() { return APPS; }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  }

  function listedPosts() {
    if (typeof publishedPosts !== 'function') return [];
    return publishedPosts().slice().sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  function findOpen(appId) {
    for (let i = 0; i < spaces.length; i++) {
      const win = spaces[i].find(item => item.appId === appId);
      if (win) return { win, space: i };
    }
    return null;
  }

  const READER = { id: 'reader', title: 'Note', keys: 'post read' };
  const WELCOME = { id: 'welcome', title: 'Welcome', keys: 'hello start' };

  function open(appId) {
    const app = APPS.find(item => item.id === appId)
      || (appId === 'reader' ? READER : null)
      || (appId === 'welcome' ? WELCOME : null);
    if (!app) return null;
    const existing = findOpen(appId);
    if (existing) {
      current = existing.space;
      focus(existing.win);
      render();
      return existing.win;
    }
    const win = createWindow(app);
    spaces[current].push(win);
    focus(win);
    render();
    return win;
  }

  function openPost(post) {
    const win = open('reader') || findOpen('reader').win;
    win.el.querySelector('h2').textContent = post.title;
    loadPost(win.body, post);
    return win;
  }

  function createWindow(app) {
    const el = document.createElement('section');
    el.className = 'os-window is-opening';
    el.dataset.app = app.id;
    el.innerHTML = `
      <header class="os-title">
        <button type="button" class="os-close" aria-label="Close ${escapeHtml(app.title)}">×</button>
        <h2></h2>
      </header>
      <div class="os-body"></div>`;
    el.querySelector('h2').textContent = app.title;
    const body = el.querySelector('.os-body');
    const win = { uid: uid++, appId: app.id, el, body, destroy: null };
    el.querySelector('.os-close').addEventListener('click', event => {
      event.stopPropagation();
      close(win);
    });
    el.querySelector('.os-title').addEventListener('pointerdown', event => startDrag(win, event));
    el.addEventListener('pointerdown', () => focus(win));
    mount(win, app);
    return win;
  }

  function mount(win, app) {
    const host = { open, cycleTheme };
    if (app.id === 'terminal') {
      win.body.innerHTML = `
        <div class="term os-term">
          <div class="term-screen">
            <div class="term-log" role="log" aria-live="polite"></div>
            <form class="term-form" autocomplete="off">
              <span class="term-prompt" aria-hidden="true">❯</span>
              <input type="text" spellcheck="false" autocapitalize="off" aria-label="Terminal">
            </form>
          </div>
        </div>`;
      if (window.mountTerminal) window.mountTerminal(win.body.querySelector('.term'), host);
      return;
    }
    if (app.id === 'gallery') return frame(win, 'gallery.html?embed=1', 'Gallery');
    if (app.id === 'resume') return frame(win, 'about.html?embed=1', 'Resume');
    if (app.id === 'bots') return frame(win, 'bots.html?embed=1', 'Bot team');
    if (app.id === 'icons') return frame(win, 'tools/icon-generator/index.html?embed=1', 'Icon generator');
    if (app.id === 'posts') return postList(win, listedPosts());
    if (app.id === 'thoughts') return postList(win, listedPosts().filter(post => post.category === 'thoughts'));
    if (app.id === 'reader') return;
    if (app.id === 'snake' && window.mountSnake) {
      win.destroy = window.mountSnake(win.body);
      return;
    }
    if (app.id === 'mail') return mail(win);
    if (app.id === 'settings') return settings(win);
    if (app.id === 'welcome') return welcome(win);
  }

  function welcome(win) {
    win.body.innerHTML = `
      <div class="os-welcome">
        <p>workspace 1</p>
        <h3>Hey. I'm Rikard.</h3>
        <p>This desk is the site. The notes are still normal pages, one click away.</p>
        <p>Ctrl+K launches anything. The terminal takes <code>help</code>.</p>
        <div class="os-welcome-actions">
          <button type="button" data-open="terminal">Terminal</button>
          <button type="button" data-open="gallery">Gallery</button>
          <button type="button" data-open="resume">Resume</button>
        </div>
      </div>`;
    win.body.querySelectorAll('[data-open]').forEach(button => {
      button.addEventListener('click', () => open(button.dataset.open));
    });
  }

  function frame(win, src, title) {
    const theme = document.documentElement.dataset.osTheme || 'neon';
    const iframe = document.createElement('iframe');
    iframe.src = src + (src.includes('?') ? '&' : '?') + 'os=' + encodeURIComponent(theme);
    iframe.title = title;
    iframe.addEventListener('load', () => tintFrames(document.documentElement.dataset.osTheme || 'neon'));
    win.body.append(iframe);
  }

  function postList(win, posts) {
    win.body.innerHTML = `
      <div class="os-list">
        <input class="os-filter" type="search" placeholder="Filter notes" aria-label="Filter notes">
        <ul></ul>
      </div>`;
    const input = win.body.querySelector('input');
    const ul = win.body.querySelector('ul');
    function draw() {
      const q = input.value.trim().toLowerCase();
      ul.innerHTML = '';
      posts.filter(post => !q || post.title.toLowerCase().includes(q)).forEach(post => {
        const li = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        const cat = (typeof CATEGORIES !== 'undefined' && CATEGORIES[post.category]) ? CATEGORIES[post.category].label : '';
        button.innerHTML = `<span>${escapeHtml(cat)}</span>${escapeHtml(post.title)}`;
        button.addEventListener('click', () => openPost(post));
        li.append(button);
        ul.append(li);
      });
      if (!ul.children.length) {
        const li = document.createElement('li');
        li.className = 'os-empty';
        li.textContent = 'No notes under that.';
        ul.append(li);
      }
    }
    input.addEventListener('input', draw);
    draw();
  }

  async function loadPost(body, post) {
    body.innerHTML = '<p class="os-loading">Opening…</p>';
    let doc;
    try {
      const res = await fetch(post.file);
      if (!res.ok) throw new Error(String(res.status));
      doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    } catch (err) {
      body.innerHTML = '<p class="os-loading">Could not open that note. <a href="' + escapeHtml(post.file) + '">Try the page</a>.</p>';
      return;
    }
    const title = doc.querySelector('.post-title');
    const content = doc.querySelector('.post-content');
    if (!content) {
      body.innerHTML = '<p class="os-loading">This note has no body.</p>';
      return;
    }
    const base = new URL(post.file, location.href);
    content.querySelectorAll('[href],[src]').forEach(el => {
      ['href', 'src'].forEach(attr => {
        const value = el.getAttribute(attr);
        if (!value || /^(https?:|mailto:|#|data:)/.test(value)) return;
        el.setAttribute(attr, new URL(value, base).href);
      });
    });
    body.innerHTML = '';
    const head = document.createElement('div');
    head.className = 'os-reader-head';
    const kicker = document.createElement('p');
    kicker.textContent = (typeof CATEGORIES !== 'undefined' && CATEGORIES[post.category]) ? CATEGORIES[post.category].label : '';
    const heading = document.createElement('h3');
    heading.textContent = title ? title.textContent : post.title;
    const link = document.createElement('a');
    link.href = post.file;
    link.textContent = 'Open the page';
    head.append(kicker, heading, link);
    content.addEventListener('click', event => {
      const anchor = event.target.closest('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (!href || /^(https?:|mailto:|#)/.test(href)) return;
      const file = href.split('/').pop();
      if (!file || !file.endsWith('.html') || href.includes('..')) return;
      const match = listedPosts().find(item => item.file.endsWith(file));
      if (!match) return;
      event.preventDefault();
      openPost(match);
    });
    body.append(head, content);
  }

  function mail(win) {
    win.body.innerHTML = `
      <form class="os-mail">
        <label>To <input name="to" value="${Qlikard.email}" readonly></label>
        <label>Subject <input name="subject" placeholder="A model people will actually use"></label>
        <label>Message <textarea name="body" rows="8" placeholder="What you are trying to build."></textarea></label>
        <button type="submit">Open in mail</button>
        <p>Nothing is stored here. This hands the note to your mail app.</p>
      </form>`;
    win.body.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(event.target);
      const href = 'mailto:' + Qlikard.email
        + '?subject=' + encodeURIComponent(data.get('subject') || '')
        + '&body=' + encodeURIComponent(data.get('body') || '');
      window.location.href = href;
    });
  }

  function settings(win) {
    const wrap = document.createElement('div');
    wrap.className = 'os-settings';
    wrap.innerHTML = '<h3>Theme</h3><div class="os-themes"></div><button type="button" class="os-boot-again">Show the boot sequence next visit</button><p class="os-hint">Alt+1 to 5 switches workspace. Alt+W closes the focused window. Ctrl+K or ⌘K launches.</p>';
    const row = wrap.querySelector('.os-themes');
    THEMES.forEach(theme => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'os-theme';
      button.dataset.theme = theme.id;
      button.textContent = theme.name;
      button.addEventListener('click', () => setTheme(theme.id));
      row.append(button);
    });
    wrap.querySelector('.os-boot-again').addEventListener('click', () => {
      try { localStorage.removeItem('qlikard-booted'); } catch (err) { /* private mode */ }
      wrap.querySelector('.os-boot-again').textContent = 'Next visit will boot again.';
    });
    win.body.append(wrap);
    setTheme(document.documentElement.dataset.osTheme || 'neon');
  }

  function close(win) {
    if (!win || win.closing) return;
    win.closing = true;
    win.el.classList.add('is-closing');
    const wait = Qlikard.reducedMotion() ? 0 : 220;
    window.setTimeout(() => {
      spaces.forEach(space => {
        const index = space.indexOf(win);
        if (index >= 0) space.splice(index, 1);
      });
      if (win.destroy) win.destroy();
      win.el.remove();
      if (focused === win) focused = spaces[current][spaces[current].length - 1] || null;
      render();
    }, wait);
  }

  function focus(win) {
    focused = win;
    document.querySelectorAll('.os-window').forEach(el => el.classList.remove('is-focus'));
    if (win) win.el.classList.add('is-focus');
    if (isPhone()) shell.classList.add('os-show-app');
  }

  function focusNext(step) {
    const list = spaces[current];
    if (!list.length) return;
    const index = Math.max(0, list.indexOf(focused));
    focus(list[(index + step + list.length) % list.length]);
  }

  function closeFocused() {
    if (focused) close(focused);
  }

  function switchWorkspace(index) {
    current = index;
    focused = spaces[current][spaces[current].length - 1] || null;
    if (isPhone()) shell.classList.remove('os-show-app');
    render();
  }

  function render() {
    workspaceBar.querySelectorAll('button').forEach((button, index) => {
      const on = index === current;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
      button.classList.toggle('has-windows', spaces[index].length > 0);
    });
    desktop.querySelectorAll('.os-window').forEach(el => { el.hidden = true; });
    const list = spaces[current];
    list.forEach(win => {
      win.el.hidden = false;
      if (!win.el.parentElement) desktop.append(win.el);
    });
    if (!isPhone()) {
      const rect = desktop.getBoundingClientRect();
      layout(list, { x: 14, y: 14, w: Math.max(0, rect.width - 28), h: Math.max(0, rect.height - 28) });
    }
    document.querySelectorAll('.os-dock button, .os-phone button[data-app]').forEach(button => {
      const openHere = spaces[current].some(win => win.appId === button.dataset.app);
      button.classList.toggle('is-open', openHere);
    });
    if (focused && list.includes(focused)) focus(focused);
    else shell.classList.toggle('os-show-app', isPhone() && !!focused && list.includes(focused));
    const opening = list.filter(item => item.el.classList.contains('is-opening'));
    if (opening.length) {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        opening.forEach(item => item.el.classList.remove('is-opening'));
      }));
    }
  }

  function layout(list, rect) {
    if (!list.length || rect.w < 20 || rect.h < 20) return;
    if (list.length === 1) {
      place(list[0], rect);
      return;
    }
      const gap = 14;
    if (rect.w >= rect.h) {
      const master = Math.round(rect.w * 0.56) - gap / 2;
      place(list[0], { x: rect.x, y: rect.y, w: master, h: rect.h });
      layout(list.slice(1), { x: rect.x + master + gap, y: rect.y, w: rect.w - master - gap, h: rect.h });
    } else {
      const master = Math.round(rect.h * 0.56) - gap / 2;
      place(list[0], { x: rect.x, y: rect.y, w: rect.w, h: master });
      layout(list.slice(1), { x: rect.x, y: rect.y + master + gap, w: rect.w, h: rect.h - master - gap });
    }
  }

  function place(win, rect) {
    const el = win.el;
    el.style.left = Math.round(rect.x) + 'px';
    el.style.top = Math.round(rect.y) + 'px';
    el.style.width = Math.round(rect.w) + 'px';
    el.style.height = Math.round(rect.h) + 'px';
  }

  function startDrag(win, event) {
    if (event.button !== 0 || isPhone()) return;
    if (event.target.closest('button')) return;
    const startX = event.clientX;
    const startY = event.clientY;
    let dragging = false;
    function move(ev) {
      if (!dragging && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6) {
        dragging = true;
        win.el.classList.add('is-dragging');
      }
    }
    function up(ev) {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      win.el.classList.remove('is-dragging');
      if (!dragging) return;
      const under = document.elementFromPoint(ev.clientX, ev.clientY);
      const otherEl = under && under.closest('.os-window');
      const other = otherEl && spaces[current].find(item => item.el === otherEl);
      if (other && other !== win) {
        const list = spaces[current];
        const a = list.indexOf(win);
        const b = list.indexOf(other);
        list[a] = other;
        list[b] = win;
        render();
      }
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  }

  function buildLaunchers(container, className) {
    APPS.forEach(app => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.app = app.id;
      button.className = className;
      button.innerHTML = `<span class="os-glyph">${app.icon}</span><span>${escapeHtml(app.title)}</span>`;
      button.addEventListener('click', () => open(app.id));
      container.append(button);
    });
  }

  function tick() {
    const clock = document.getElementById('os-clock');
    if (clock) {
      clock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      clock.dateTime = new Date().toISOString();
    }
    const coffee = document.getElementById('os-coffee');
    if (coffee) {
      const hour = new Date().getHours();
      const level = hour < 6 ? 15 : hour < 10 ? 92 : hour < 14 ? 68 : hour < 18 ? 36 : 18;
      coffee.textContent = 'coffee ' + level + '%';
    }
  }

  function boot() {
    const panel = document.getElementById('boot');
    if (!panel) return Promise.resolve();
    const skip = document.documentElement.classList.contains('os-skip-boot');
    if (skip) {
      panel.hidden = true;
      return Promise.resolve();
    }
    const lines = [
      'desk online',
      'agents 4 · one flow each',
      'wallpaper awake',
      'workspaces 1–5',
      'ctrl+k launches · type help',
    ];
    const log = document.getElementById('boot-log');
    let stopped = false;
    const finish = () => {
      if (stopped) return;
      stopped = true;
      panel.classList.add('is-out');
      window.setTimeout(() => { panel.hidden = true; }, Qlikard.reducedMotion() ? 0 : 480);
      try { localStorage.setItem('qlikard-booted', '1'); } catch (err) { /* private mode */ }
    };
    document.getElementById('boot-skip').addEventListener('click', finish);
    panel.addEventListener('click', event => {
      if (event.target === panel) finish();
    });
    document.addEventListener('keydown', function onKey(event) {
      if (!panel.hidden) {
        event.preventDefault();
        finish();
      }
      document.removeEventListener('keydown', onKey);
    });
    return new Promise(resolve => {
      let i = 0;
      const step = () => {
        if (stopped) { resolve(); return; }
        if (i < lines.length) {
          log.textContent += (i ? '\n' : '') + lines[i++];
          window.setTimeout(step, 70);
        } else {
          window.setTimeout(() => { finish(); resolve(); }, 1100);
        }
      };
      step();
    });
  }

  document.querySelectorAll('#os-workspaces button').forEach(button => {
    button.addEventListener('click', () => switchWorkspace(Number(button.dataset.space)));
  });
  buildLaunchers(dock, 'os-dock-btn');
  buildLaunchers(phone.querySelector('.os-apps'), 'os-app-btn');
  document.getElementById('os-home').addEventListener('click', () => {
    shell.classList.remove('os-show-app');
    focused = null;
    document.querySelectorAll('.os-window').forEach(el => el.classList.remove('is-focus'));
  });

  document.addEventListener('keydown', event => {
    if (event.target.closest('input, textarea')) return;
    const alt = event.altKey && !event.metaKey && !event.ctrlKey;
    if (!alt) return;
    if (event.key >= '1' && event.key <= '5') {
      event.preventDefault();
      switchWorkspace(Number(event.key) - 1);
    } else if (event.key.toLowerCase() === 'w') {
      event.preventDefault();
      closeFocused();
    } else if (event.key.toLowerCase() === 'j') {
      event.preventDefault();
      focusNext(1);
    } else if (event.key.toLowerCase() === 'k') {
      event.preventDefault();
      focusNext(-1);
    }
  });

  phoneQuery.addEventListener('change', render);
  window.addEventListener('resize', () => render());
  tick();
  window.setInterval(tick, 30000);

  window.QlikardOS = { open, openPost, launchables, setTheme, cycleTheme, boot };

  setTheme(document.documentElement.dataset.osTheme || 'neon');
  boot().then(() => {
    if (!isPhone()) open('welcome');
    showHint();
    render();
  });

  function showHint() {
    const toast = document.getElementById('os-toast');
    if (!toast) return;
    try {
      if (localStorage.getItem('qlikard-hint') === '1') return;
      localStorage.setItem('qlikard-hint', '1');
    } catch (err) { /* private mode */ }
    toast.hidden = false;
    const hide = () => { toast.hidden = true; };
    toast.addEventListener('click', hide);
    window.setTimeout(hide, 6800);
  }
})();
