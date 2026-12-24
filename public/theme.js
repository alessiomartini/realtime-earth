/**
 * Light/dark toggle shared by the sites of Alessio (copied identical, like notes-widget.js). See README.md.
 *
 * Usage, in <head> BEFORE the stylesheet (so there is no flash of the wrong theme):
 *   <script src="js/theme.js?v=1" data-site="my-repo-name"></script>
 * and anywhere in the page, any number of times (also added later by React or a router):
 *   <button type="button" class="theme-btn" data-theme-toggle aria-label="Light or dark theme">◐</button>
 *
 * Follows the system until the visitor chooses; the choice is <html data-theme="light|dark">, kept in
 * localStorage under "<site>.theme". Colours are the site's own CSS: light-dark() tokens plus
 *   :root { color-scheme: light dark } :root[data-theme="light"] { color-scheme: light } :root[data-theme="dark"] { color-scheme: dark }
 */
(function () {
  'use strict';
  var root = document.documentElement;
  var KEY = ((document.currentScript && document.currentScript.dataset.site) || 'site') + '.theme';
  try {
    var saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  } catch (e) { /* storage off: follow the system */ }

  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('[data-theme-toggle]')) return;
    var dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem(KEY, root.dataset.theme); } catch (e2) { /* storage off */ }
  });
})();
