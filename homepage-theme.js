let archiveTheme = 'light';
try {
  const savedTheme = localStorage.getItem('archive-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') archiveTheme = savedTheme;
} catch {}
document.documentElement.dataset.theme = archiveTheme;

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function renderTheme() {
    const isLight = archiveTheme === 'light';
    document.documentElement.dataset.theme = archiveTheme;
    if (!toggle) return;
    toggle.textContent = isLight ? 'Dark mode' : 'Light mode';
    toggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    toggle.setAttribute('aria-pressed', String(isLight));
    if (themeColor) themeColor.content = isLight ? '#fbfaf7' : '#111113';
  }

  if (!toggle) return;
  toggle.addEventListener('click', () => {
    archiveTheme = archiveTheme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('archive-theme', archiveTheme); } catch {}
    renderTheme();
  });
  renderTheme();
});
