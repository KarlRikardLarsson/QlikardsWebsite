/* Home-page terminal. Real input, a short command list, nothing required.
   mountTerminal(root, host) also drops one into a desktop window. */

function mountTerminal(root, host) {
  if (!root || root.dataset.mounted) return;
  const screen = root.querySelector('.term-screen');
  const log = root.querySelector('.term-log');
  const form = root.querySelector('.term-form');
  const input = root.querySelector('input');
  if (!screen || !log || !form || !input) return;
  root.dataset.mounted = '1';
  const started = Date.now();

  const INTRO = [
    'welcome. this window is optional.',
    'type help. the links under it work if you would rather click.',
  ];

  const REPLIES = [
    (cmd) => `no such command: ${cmd}. type help.`,
    (cmd) => `${cmd} is not wired up. help lists the ones that are.`,
    (cmd) => `I don't know "${cmd}". the links under the window still work.`,
  ];

  let replyN = 0;
  let history = [];
  let cursor = -1;
  let draft = '';
  let typing = false;
  let stopIntro = false;

  const commands = [
    { name: 'help', run: help },
    { name: 'whoami', run: whoami },
    { name: 'ls', run: listRoot },
    { name: 'ls posts', run: listPosts },
    { name: 'cat resume', run: resume },
    { name: 'open gallery', run: () => launch('gallery', 'gallery.html', 'opening the gallery.') },
    { name: 'open bots', run: () => launch('bots', 'bots.html', 'opening the bot team.') },
    { name: 'contact', run: contact },
    { name: 'theme', run: theme },
    { name: 'sudo hire-rikard', run: hire },
    { name: 'clear', run: clear },
  ];

  function line(text, kind) {
    const row = document.createElement('div');
    row.className = 'term-line' + (kind ? ' term-' + kind : '');
    if (text instanceof Node) row.append(text);
    else row.textContent = text;
    log.append(row);
    screen.scrollTop = screen.scrollHeight;
    return row;
  }

  function rich(parts, kind) {
    const row = document.createElement('div');
    row.className = 'term-line' + (kind ? ' term-' + kind : '');
    parts.forEach(part => {
      row.append(typeof part === 'string' ? document.createTextNode(part) : part);
    });
    log.append(row);
    screen.scrollTop = screen.scrollHeight;
  }

  function anchor(label, href, appId) {
    const a = document.createElement('a');
    a.href = Qlikard.url(href);
    a.textContent = label;
    if (host && host.open && appId) {
      a.addEventListener('click', event => {
        event.preventDefault();
        host.open(appId);
      });
    }
    return a;
  }

  function help() {
    line('commands', 'dim');
    commands.forEach(cmd => line('  ' + cmd.name));
    line('tab completes. up and down walk history.', 'dim');
  }

  function whoami() {
    line('rikard — Qlik/BI consultant.');
    line('ERP data in. Models people actually use out.');
    line('A slim set of bots. Events, not a crowd.');
  }

  function listRoot() {
    line('gallery/');
    line('bots/');
    line('resume');
    const n = typeof publishedPosts === 'function' ? publishedPosts().length : 0;
    line('posts/    ' + n + ' notes');
  }

  function listPosts() {
    if (typeof publishedPosts !== 'function') {
      line('posts are not loaded on this page.');
      return;
    }
    const posts = publishedPosts()
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    posts.slice(0, 6).forEach(post => line(post.title));
    const rest = posts.length - 6;
    if (rest > 0) rich(['… and ' + rest + ' more. ', anchor('open the gallery', 'gallery.html')], 'dim');
    else rich([anchor('open the gallery', 'gallery.html', 'gallery')], 'dim');
  }

  function resume() {
    line('Rikard Larsson');
    line('Qlik/BI consultant at Kolibri Vision, Stockholm.');
    line('Qlik, Microsoft Fabric, Power BI.');
    line('Business Central, Fortnox, Visma. Adding Snowflake.');
    rich([anchor('read the resume', 'about.html', 'resume')]);
  }

  function contact() {
    rich([anchor(Qlikard.email, 'mailto:' + Qlikard.email)]);
    const a = document.createElement('a');
    a.href = Qlikard.linkedin;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = 'LinkedIn';
    rich([a]);
  }

  function theme() {
    if (host && host.cycleTheme) {
      line('theme: ' + host.cycleTheme());
      return;
    }
    const next = Qlikard.toggleTheme();
    line(next === 'ink' ? 'theme: ink. type theme again for paper.' : 'theme: paper.');
  }

  function hire() {
    line('sudo: password accepted. obviously.', 'dim');
    line('I take consulting work.');
    line('Qlik, Fabric, Power BI. ERP data into models people use.');
    rich(['write me: ', anchor(Qlikard.email, 'mailto:' + Qlikard.email)]);
  }

  function launch(appId, path, message) {
    line(message, 'dim');
    if (host && host.open) host.open(appId);
    else window.location.href = Qlikard.url(path);
  }

  function clear() {
    log.replaceChildren();
  }

  function run(raw) {
    const typed = raw.trim().replace(/\s+/g, ' ');
    line('❯ ' + typed, 'cmd');
    if (!typed) return;
    history.push(typed);
    cursor = -1;
    const found = commands.find(cmd => cmd.name === typed);
    if (found) found.run();
    else line(REPLIES[replyN++ % REPLIES.length](typed), 'warn');
  }

  function complete() {
    const value = input.value;
    const hits = commands.map(cmd => cmd.name).filter(name => name.startsWith(value));
    if (hits.length === 1) {
      input.value = hits[0];
      return;
    }
    if (hits.length > 1) {
      line(hits.join('   '), 'dim');
    }
  }

  function recall(direction) {
    if (!history.length) return;
    if (direction < 0) {
      if (cursor === -1) draft = input.value;
      cursor = Math.min(history.length - 1, cursor + 1);
    } else if (cursor >= 0) {
      cursor -= 1;
    }
    input.value = cursor === -1 ? draft : history[history.length - 1 - cursor];
  }

  function typeLine(text) {
    return new Promise(resolve => {
      const row = line('', 'dim');
      let i = 0;
      const step = () => {
        if (stopIntro) {
          row.textContent = text;
          resolve();
          return;
        }
        row.textContent = text.slice(0, ++i);
        if (i < text.length) window.setTimeout(step, 16);
        else resolve();
      };
      step();
    });
  }

  function swatch(text, kind) {
    const span = document.createElement('span');
    span.className = 'term-' + kind;
    span.textContent = text;
    return span;
  }

  function uptimeLabel() {
    const mins = Math.floor((Date.now() - started) / 60000);
    if (mins < 1) return 'under a minute';
    return mins === 1 ? '1 min' : mins + ' min';
  }

  function deskIntro() {
    rich([
      swatch('Q ', 'banner'),
      swatch('L ', 'accent'),
      swatch('I ', 'pink'),
      swatch('K ', 'banner'),
      swatch('A ', 'accent'),
      swatch('R ', 'pink'),
      swatch('D', 'banner'),
    ]);
    line('rikard@stockholm', 'accent');
    line('-----------------', 'dim');
    [
      ['role', 'Qlik/BI consultant'],
      ['stack', 'Qlik · Fabric · Power BI'],
      ['location', 'Stockholm'],
      ['uptime', uptimeLabel()],
      ['agents', '4'],
    ].forEach(([key, value]) => {
      rich([swatch(key.padEnd(10, ' '), 'label'), swatch(value, 'value')]);
    });
    line('type help.', 'dim');
  }

  async function intro() {
    typing = true;
    if (host) {
      deskIntro();
      typing = false;
      return;
    }
    if (Qlikard.reducedMotion()) {
      INTRO.forEach(text => line(text, 'dim'));
    } else {
      for (const text of INTRO) {
        if (stopIntro) break;
        await typeLine(text);
      }
    }
    typing = false;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    stopIntro = true;
    const value = input.value;
    input.value = '';
    run(value);
  });

  input.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
      event.preventDefault();
      complete();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      recall(-1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      recall(1);
    } else if (typing && event.key.length === 1) {
      stopIntro = true;
    }
  });

  screen.addEventListener('click', event => {
    if (event.target.closest('a')) return;
    input.focus();
  });

  intro();
}

window.mountTerminal = mountTerminal;
document.addEventListener('DOMContentLoaded', () => {
  const el = document.getElementById('term');
  if (el) mountTerminal(el);
});
