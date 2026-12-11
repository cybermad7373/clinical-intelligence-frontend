(function () {
  try {
    var root = document.documentElement;
    var theme = window.localStorage.getItem('cip.theme');
    var prefersDark =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    var resolvedTheme =
      theme === 'dark' || theme === 'light' ? theme : prefersDark ? 'dark' : 'light';
    root.classList.toggle('dark', resolvedTheme === 'dark');

    var density = window.localStorage.getItem('cip.density');
    if (density === 'compact' || density === 'comfortable' || density === 'spacious') {
      root.dataset.density = density;
    }
  } catch (error) {
    // Storage access can be blocked; fall back to the default light theme.
  }
})();
