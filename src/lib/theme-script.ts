// Inline, dependency-free anti-flash script. It runs before hydration (via
// next/script's `beforeInteractive` strategy) so the correct `.dark` class is
// already applied to <html> by the time React takes over, avoiding a flash
// of the wrong theme and keeping the server/client render in sync.
export const THEME_INIT_SCRIPT = `
(function () {
  try {
    var stored = localStorage.getItem('theme');
    var theme = stored === 'dark' || stored === 'light' ? stored : 'light';
    var root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
  } catch (e) {}
})();
`
