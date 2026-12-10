/**
 * Ple. — Dark / Light Theme Controller
 * Dùng chung helper window.__pleTheme từ _includes/theme-init.html để tránh lặp logic.
 */
(function () {
  'use strict';

  var api = window.__pleTheme;
  if (!api) return;

  var root = document.documentElement;
  var toggleBtn = document.getElementById('theme-toggle');

  function syncButton(mode) {
    if (!toggleBtn) return;
    var isDark = mode === 'dark';
    var nextLabel = isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
    toggleBtn.setAttribute('aria-pressed', String(isDark));
    toggleBtn.setAttribute('aria-label', nextLabel);
    toggleBtn.setAttribute('title', nextLabel);
  }

  function setTheme(theme, persist) {
    syncButton(api.apply(theme, persist));
  }

  syncButton(root.getAttribute('data-theme') || api.getStored() || api.getSystem());

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      setTheme(next, true);
    });
  }

  if (api.mediaQuery) {
    var handleMediaChange = function (event) {
      if (!api.getStored()) {
        setTheme(event.matches ? 'dark' : 'light', false);
      }
    };

    if (typeof api.mediaQuery.addEventListener === 'function') {
      api.mediaQuery.addEventListener('change', handleMediaChange);
    } else if (typeof api.mediaQuery.addListener === 'function') {
      api.mediaQuery.addListener(handleMediaChange);
    }
  }
})();
