/* Cmd/Ctrl+K palette. Pages, posts, and a few actions. */

(function () {
  if (document.documentElement.classList.contains('is-embed')) return;

  const mac = /Mac|iPhone|iPad/.test(navigator.platform);
  const hintKeys = mac ? '⌘K' : 'Ctrl K';

  const root = document.createElement('div');
  root.className = 'palette';
  root.hidden = true;
  root.innerHTML = `
    <div class="palette-backdrop" data-close="1"></div>
    <div class="palette-panel" role="dialog" aria-modal="true" aria-label="Command palette">
      <input class="palette-input" type="text" placeholder="Search notes, pages, actions" aria-label="Search" autocomplete="off" spellcheck="false">
      <ul class="palette-list" role="listbox"></ul>
      <p class="palette-foot"><kbd>${hintKeys}</kbd> to toggle · ↑↓ · enter · esc</p>
    </div>`;
  document.body.append(root);

  const chip = document.createElement('button');
  chip.type = 'button';
  chip.className = 'k-chip';
  chip.innerHTML = `<kbd>${hintKeys}</kbd>`;
  chip.setAttribute('aria-label', 'Open command palette');
  if (!document.body.classList.contains('os')) document.body.append(chip);

  const input = root.querySelector('.palette-input');
  const list = root.querySelector('.palette-list');
  let items = [];
  let shown = [];
  let active = 0;
  let lastFocus = null;

  function copyEmail() {
    const done = () => foot('Copied ' + Qlikard.email);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(Qlikard.email).then(done).catch(() => foot(Qlikard.email));
    } else foot(Qlikard.email);
  }

  function foot(message) {
    const el = root.querySelector('.palette-foot');
    el.textContent = message;
  }

  function galleryLabel() {
    const listBtn = document.querySelector('.view-toggle button[data-view="list"]');
    if (!listBtn) return 'Open gallery as a list';
    return listBtn.getAttribute('aria-pressed') === 'true' ? 'Show gallery grid' : 'Show gallery list';
  }

  function toggleGallery() {
    const listBtn = document.querySelector('.view-toggle button[data-view="list"]');
    const gridBtn = document.querySelector('.view-toggle button[data-view="grid"]');
    if (!listBtn || !gridBtn) {
      window.location.href = Qlikard.url('gallery.html?view=list');
      return;
    }
    const showList = listBtn.getAttribute('aria-pressed') !== 'true';
    (showList ? listBtn : gridBtn).click();
  }

  function pages() {
    if (window.QlikardOS) {
      return QlikardOS.launchables().map(app => ({
        kind: 'App',
        label: app.title,
        keys: app.keys || '',
        run: () => QlikardOS.open(app.id),
      })).concat([
        { kind: 'Action', label: 'Classic view', keys: 'classic blog pages', href: 'classic.html' },
        { kind: 'Action', label: 'Copy email', keys: 'contact mail hire', stay: true, run: copyEmail },
      ]);
    }
    return [
      { kind: 'Action', label: 'Copy email', keys: 'contact mail hire rikard', stay: true, run: copyEmail },
      { kind: 'Action', label: 'Open LinkedIn', keys: 'linkedin', run: () => window.open(Qlikard.linkedin, '_blank', 'noopener') },
      { kind: 'Action', label: 'Toggle theme', keys: 'theme ink paper dark', run: () => Qlikard.toggleTheme() },
      { kind: 'Action', label: galleryLabel(), keys: 'view grid list gallery toggle', run: toggleGallery },
      { kind: 'Page', label: 'Desktop', keys: 'home os', href: 'index.html' },
      { kind: 'Page', label: 'Classic home', keys: 'blog index', href: 'classic.html' },
      { kind: 'Page', label: 'Gallery', keys: 'work sheets', href: 'gallery.html' },
      { kind: 'Page', label: 'Bot team', keys: 'bots agents flows', href: 'bots.html' },
      { kind: 'Page', label: 'Tools', keys: 'icon generator', href: 'tools.html' },
      { kind: 'Page', label: 'About', keys: 'resume', href: 'about.html' },
    ];
  }

  function posts() {
    if (typeof publishedPosts !== 'function') return [];
    return publishedPosts().map(post => {
      const keys = ((typeof CATEGORIES !== 'undefined' && CATEGORIES[post.category]) ? CATEGORIES[post.category].label : '') + ' ' + (post.excerpt || '');
      if (window.QlikardOS) {
        return { kind: 'Post', label: post.title, keys, run: () => QlikardOS.openPost(post) };
      }
      return { kind: 'Post', label: post.title, keys, href: post.file };
    });
  }

  function score(query, item) {
    if (!query) return item.kind === 'Post' ? 0 : 1;
    const hay = (item.label + ' ' + (item.keys || '')).toLowerCase();
    const q = query.toLowerCase();
    if (item.label.toLowerCase().includes(q)) return item.label.toLowerCase().startsWith(q) ? 5 : 4;
    if (hay.includes(q)) return 3;
    let i = 0;
    for (const ch of item.label.toLowerCase()) {
      if (ch === q[i]) i += 1;
      if (i === q.length) return 2;
    }
    return 0;
  }

  function render() {
    const query = input.value.trim();
    const ranked = items
      .map(item => ({ item, score: score(query, item) }))
      .filter(row => row.score > 0)
      .sort((a, b) => b.score - a.score);
    shown = ranked.slice(0, 8).map(row => row.item);
    if (active >= shown.length) active = 0;
    list.innerHTML = '';
    if (!shown.length) {
      const empty = document.createElement('li');
      empty.className = 'palette-empty';
      empty.textContent = 'Nothing under that name.';
      list.append(empty);
      return;
    }
    shown.forEach((item, index) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', index === active ? 'true' : 'false');
      li.className = 'palette-row' + (index === active ? ' is-active' : '');
      const kind = document.createElement('span');
      kind.className = 'palette-kind';
      kind.textContent = item.kind;
      const label = document.createElement('span');
      label.className = 'palette-label';
      label.textContent = item.label;
      li.append(kind, label);
      li.addEventListener('mousemove', () => {
        active = index;
        paintActive();
      });
      li.addEventListener('click', () => choose(index));
      list.append(li);
    });
  }

  function paintActive() {
    list.querySelectorAll('.palette-row').forEach((row, index) => {
      row.classList.toggle('is-active', index === active);
      row.setAttribute('aria-selected', index === active ? 'true' : 'false');
    });
  }

  function choose(index) {
    const item = shown[index];
    if (!item) return;
    if (item.stay) {
      item.run();
      return;
    }
    close();
    if (item.run) item.run();
    else if (item.href) window.location.href = Qlikard.url(item.href);
  }

  function open() {
    items = pages().concat(posts());
    lastFocus = document.activeElement;
    root.hidden = false;
    document.body.classList.add('palette-open');
    input.value = '';
    active = 0;
    const el = root.querySelector('.palette-foot');
    el.innerHTML = `<kbd>${hintKeys}</kbd> to toggle · ↑↓ · enter · esc`;
    render();
    input.focus();
  }

  function close() {
    root.hidden = true;
    document.body.classList.remove('palette-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function toggle() {
    if (root.hidden) open();
    else close();
  }

  chip.addEventListener('click', toggle);
  root.addEventListener('click', event => {
    if (event.target.dataset.close) close();
  });

  input.addEventListener('input', () => {
    active = 0;
    render();
  });

  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      active = shown.length ? (active + 1) % shown.length : 0;
      paintActive();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      active = shown.length ? (active - 1 + shown.length) % shown.length : 0;
      paintActive();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      choose(active);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  });

  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      toggle();
    } else if (event.key === 'Escape' && !root.hidden) {
      close();
    }
  });
})();
