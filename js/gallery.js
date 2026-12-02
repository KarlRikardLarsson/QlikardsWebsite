/* ===== QLIKARD — Gallery =====
   Framed sheets of the published posts.
   Selections work like one Qlik field: click toggles a value,
   selected is green, the rest go grey, clear wipes the field.
   A post may set `image` (site-root path) to replace the motif.
*/

const GALLERY_FILTERS = ['scripts', 'viz', 'automate', 'thoughts', 'general'];

let selected = new Set();
let view = 'grid';

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function seedFromId(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function series(seed, count) {
  const values = [];
  let x = seed || 1;
  for (let i = 0; i < count; i++) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    values.push(x / 4294967296);
  }
  return values;
}

/* Optional post.visual picks a drawing. Otherwise the category does. */
const MOTIFS = {
  scripts: barsMotif,
  viz: lineMotif,
  automate: flowMotif,
  thoughts: notesMotif,
  general: barsMotif,
  flows: flowsMotif,
  terminal: terminalMotif,
};

function motifSvg(post) {
  const kind = CATEGORIES[post.category] ? post.category : 'general';
  const rand = series(seedFromId(post.id), 12);
  const draw = MOTIFS[post.visual] || MOTIFS[kind] || notesMotif;
  const body = draw(rand);
  return `<svg class="motif motif-${kind}" viewBox="0 0 320 168" aria-hidden="true">${body}</svg>`;
}

function barsMotif(rand) {
  const bars = rand.slice(0, 7).map((n, i) => {
    const h = 28 + n * 92;
    const x = 28 + i * 40;
    const y = 142 - h;
    const accent = i === 3 + Math.floor(rand[8] * 2);
    return `<rect x="${x}" y="${y.toFixed(1)}" width="22" height="${h.toFixed(1)}" rx="2" class="${accent ? 'motif-accent' : 'motif-ink'}"/>`;
  });
  return `<line x1="20" y1="142" x2="300" y2="142" class="motif-axis"/>${bars.join('')}`;
}

function lineMotif(rand) {
  const pts = rand.slice(0, 8).map((n, i) => {
    const x = 24 + i * 38;
    const y = 28 + (1 - n) * 100;
    return [x, y];
  });
  const line = pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
  const area = `24,142 ${line} 290,142`;
  const dots = pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.2" class="motif-ink"/>`).join('');
  return `<polygon points="${area}" class="motif-wash"/><polyline points="${line}" class="motif-line"/>${dots}`;
}

function flowMotif(rand) {
  const nodes = [
    [48, 48],
    [150, 36 + rand[0] * 28],
    [150, 100 + rand[1] * 24],
    [252, 64 + rand[2] * 30],
  ];
  const links = [[0, 1], [0, 2], [1, 3], [2, 3]].map(([a, b]) => {
    const [x1, y1] = nodes[a];
    const [x2, y2] = nodes[b];
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="motif-line"/>`;
  }).join('');
  const circles = nodes.map(([x, y], i) => {
    const cls = i === nodes.length - 1 ? 'motif-accent' : 'motif-ink';
    return `<circle cx="${x}" cy="${y.toFixed(1)}" r="${i === 0 ? 11 : 8}" class="${cls}"/>`;
  }).join('');
  return links + circles;
}

function notesMotif(rand) {
  const lines = [0, 1, 2, 3].map(i => {
    const w = 120 + rand[i] * 140;
    const y = 42 + i * 28;
    return `<rect x="36" y="${y}" width="${w.toFixed(1)}" height="8" rx="4" class="${i === 0 ? 'motif-accent' : 'motif-ink'}"/>`;
  });
  return lines.join('');
}

/* A slim set: each row is one flow, and the rows never cross. */
function flowsMotif() {
  return [46, 84, 122].map((y, i) => {
    const mark = i === 1 ? 'motif-accent' : 'motif-ink';
    return `<circle cx="52" cy="${y}" r="7" class="${mark}"/><line x1="68" y1="${y}" x2="196" y2="${y}" class="motif-line"/><circle cx="212" cy="${y}" r="7" class="${mark}"/>`;
  }).join('');
}

/* A terminal: window, prompt, a few commands. */
function terminalMotif() {
  const commands = [66, 90, 114].map((y, i) => {
    const width = [118, 86, 146][i];
    return `<rect x="62" y="${y}" width="12" height="8" rx="1" class="motif-accent"/><rect x="80" y="${y}" width="${width}" height="8" rx="1" class="motif-ink"/>`;
  }).join('');
  return `<rect x="40" y="28" width="240" height="116" rx="8" class="motif-line"/><circle cx="58" cy="46" r="3.2" class="motif-ink"/><circle cx="70" cy="46" r="3.2" class="motif-ink"/><circle cx="82" cy="46" r="3.2" class="motif-accent"/>${commands}`;
}

function sheetHtml(post) {
  if (post.image) {
    return `<img class="sheet-shot" src="${escapeHtml(post.image)}" alt="" data-post="${escapeHtml(post.id)}">`;
  }
  return motifSvg(post);
}

function visiblePosts() {
  const posts = publishedPosts().sort((a, b) => new Date(b.date) - new Date(a.date));
  if (selected.size === 0) return posts;
  return posts.filter(post => selected.has(post.category));
}

function pieceHtml(post, index) {
  const cat = CATEGORIES[post.category] || CATEGORIES.general;
  const delay = Math.min(index, 11);
  return `
    <a class="piece" href="${escapeHtml(post.file)}" style="--i:${delay}; --cat: var(--c-${cat.color})">
      <figure class="frame">
        <div class="sheet">
          <div class="sheet-bar">
            <span class="sheet-mark" aria-hidden="true"></span>
            <span class="sheet-name">${escapeHtml(cat.label)}</span>
            <span class="sheet-read">${post.readTime} min</span>
          </div>
          <div class="sheet-body">${sheetHtml(post)}</div>
        </div>
      </figure>
      <div class="placard">
        <h2>${escapeHtml(post.title)}</h2>
        <p>${escapeHtml(formatDate(post.date))}</p>
      </div>
    </a>`;
}

function indexRowHtml(post, index) {
  const cat = CATEGORIES[post.category] || CATEGORIES.general;
  const n = String(index + 1).padStart(2, '0');
  return `
    <a class="index-row" href="${escapeHtml(post.file)}" style="--i:${Math.min(index, 11)}; --cat: var(--c-${cat.color})">
      <span class="index-num">${n}</span>
      <span class="index-main">
        <span class="index-title">${escapeHtml(post.title)}</span>
        <span class="index-meta">
          <span class="tag ${cat.color}">${escapeHtml(cat.label)}</span>
          <span>${escapeHtml(formatDate(post.date))}</span>
          <span>${post.readTime} min</span>
        </span>
      </span>
    </a>`;
}

function renderGallery() {
  const root = document.getElementById('gallery');
  if (!root) return;

  const posts = visiblePosts();
  const total = publishedPosts().length;
  const count = document.getElementById('gallery-count');
  if (count) count.textContent = `${posts.length} of ${total}`;

  const clearBtn = document.getElementById('clear-selections');
  if (clearBtn) clearBtn.disabled = selected.size === 0;

  document.querySelectorAll('.sel-pill').forEach(btn => {
    const key = btn.dataset.filter;
    btn.classList.toggle('is-selected', selected.has(key));
    btn.classList.toggle('is-excluded', selected.size > 0 && !selected.has(key));
    btn.setAttribute('aria-pressed', selected.has(key) ? 'true' : 'false');
  });

  root.classList.toggle('is-list', view === 'list');
  root.classList.toggle('is-grid', view !== 'list');

  if (posts.length === 0) {
    const which = [...selected].map(key => CATEGORIES[key].label).join(', ');
    root.innerHTML = `<p class="empty-state">Nothing selected in ${escapeHtml(which)}.</p>`;
    return;
  }

  root.innerHTML = view === 'list'
    ? posts.map(indexRowHtml).join('')
    : posts.map(pieceHtml).join('');
}

function renderPills() {
  const row = document.getElementById('gallery-pills');
  if (!row) return;

  const listed = publishedPosts();
  const keys = GALLERY_FILTERS.filter(key => {
    if (!CATEGORIES[key]) return false;
    if (key === 'thoughts') return true;
    return listed.some(post => post.category === key);
  });

  row.innerHTML = keys.map(key => {
    const n = listed.filter(post => post.category === key).length;
    return `
      <button type="button" class="sel-pill" data-filter="${key}" aria-pressed="false">
        ${escapeHtml(CATEGORIES[key].label)}
        <span class="pill-count">${n}</span>
      </button>`;
  }).join('');
}

function syncUrl() {
  const url = new URL(window.location.href);
  if (selected.size) url.searchParams.set('cat', [...selected].join(','));
  else url.searchParams.delete('cat');
  if (view === 'list') url.searchParams.set('view', 'list');
  else url.searchParams.delete('view');
  history.replaceState(null, '', url);
}

function readUrl() {
  const params = new URLSearchParams(window.location.search);
  const cats = (params.get('cat') || '').split(',').filter(key => CATEGORIES[key]);
  selected = new Set(cats);
  view = params.get('view') === 'list' ? 'list' : 'grid';
}

function setView(next) {
  view = next === 'list' ? 'list' : 'grid';
  document.querySelectorAll('.view-toggle button').forEach(btn => {
    btn.setAttribute('aria-pressed', btn.dataset.view === view ? 'true' : 'false');
  });
  syncUrl();
  renderGallery();
}

function toggleCategory(key) {
  if (selected.has(key)) selected.delete(key);
  else selected.add(key);
  syncUrl();
  renderGallery();
}

function clearSelections() {
  selected.clear();
  syncUrl();
  renderGallery();
}

function bindGallery() {
  const pills = document.getElementById('gallery-pills');
  if (pills) {
    pills.addEventListener('click', event => {
      const btn = event.target.closest('.sel-pill');
      if (!btn) return;
      toggleCategory(btn.dataset.filter);
    });
  }

  const clearBtn = document.getElementById('clear-selections');
  if (clearBtn) clearBtn.addEventListener('click', clearSelections);

  document.querySelectorAll('.view-toggle button').forEach(btn => {
    btn.addEventListener('click', () => setView(btn.dataset.view));
  });

  const gallery = document.getElementById('gallery');
  if (gallery) {
    gallery.addEventListener('error', event => {
      const img = event.target;
      if (!img.matches || !img.matches('img[data-post]')) return;
      const post = publishedPosts().find(item => item.id === img.dataset.post);
      if (!post) return;
      img.replaceWith(document.createRange().createContextualFragment(motifSvg(post)));
    }, true);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('gallery')) return;
  readUrl();
  renderPills();
  document.querySelectorAll('.view-toggle button').forEach(btn => {
    btn.setAttribute('aria-pressed', btn.dataset.view === view ? 'true' : 'false');
  });
  bindGallery();
  renderGallery();
});
