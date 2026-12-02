/* Shared bits for the terminal, the palette, and the theme toggle. */

const Qlikard = (() => {
  const email = 'rikard.larsson@kolibrivision.se';
  const linkedin = 'https://www.linkedin.com/in/kr-larsson/';

  function root() {
    const path = window.location.pathname;
    if (path.includes('/tools/icon-generator/')) return '../../';
    if (path.includes('/posts/')) return '../';
    return '';
  }

  function url(path) {
    return root() + path.replace(/^\//, '');
  }

  function theme() {
    return document.documentElement.dataset.theme === 'ink' ? 'ink' : 'paper';
  }

  function setTheme(next) {
    if (next === 'ink') document.documentElement.dataset.theme = 'ink';
    else delete document.documentElement.dataset.theme;
    try { localStorage.setItem('qlikard-theme', next === 'ink' ? 'ink' : 'paper'); }
    catch (err) { /* private mode */ }
  }

  function toggleTheme() {
    const next = theme() === 'ink' ? 'paper' : 'ink';
    setTheme(next);
    return next;
  }

  function reducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  window.addEventListener('message', event => {
    if (event.origin !== location.origin) return;
    const data = event.data;
    if (!data || data.type !== 'qlikard-os-theme') return;
    document.documentElement.classList.add('is-embed');
    document.documentElement.dataset.osTheme = data.theme;
  });

  return { email, linkedin, root, url, theme, setTheme, toggleTheme, reducedMotion };
})();
