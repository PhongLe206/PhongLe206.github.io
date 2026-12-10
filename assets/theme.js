/**
 * Ple. — Dark / Light Theme Controller
 * - Đọc trạng thái từ localStorage ('ple-theme')
 * - Tôn trọng prefers-color-scheme mặc định của hệ thống nếu người dùng chưa chọn thủ công
 * - Đồng bộ nút toggle (#theme-toggle) và <meta name="theme-color">
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'ple-theme';
  var THEME_COLORS = {
    light: '#fafbfc',
    dark: '#0b0f14'
  };

  var root = document.documentElement;
  var toggleBtn = document.getElementById('theme-toggle');
  var metaThemeColor = document.querySelector('meta[name="theme-color"]');
  var mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function getStoredTheme() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === 'light' || saved === 'dark' ? saved : null;
    } catch (e) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // Bỏ qua khi trình duyệt chặn localStorage (ví dụ chế độ riêng tư nghiêm ngặt)
    }
  }

  function getSystemTheme() {
    return mediaQuery && mediaQuery.matches ? 'dark' : 'light';
  }

  function applyTheme(theme, persist) {
    var normalized = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', normalized);

    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', THEME_COLORS[normalized]);
    }

    if (toggleBtn) {
      var isDark = normalized === 'dark';
      var nextLabel = isDark
        ? 'Chuyển sang giao diện sáng'
        : 'Chuyển sang giao diện tối';
      toggleBtn.setAttribute('aria-pressed', String(isDark));
      toggleBtn.setAttribute('aria-label', nextLabel);
      toggleBtn.setAttribute('title', nextLabel);
    }

    if (persist) {
      saveTheme(normalized);
    }
  }

  // Khởi tạo trạng thái đồng bộ với inline script ở <head>
  var initialTheme = root.getAttribute('data-theme') || getStoredTheme() || getSystemTheme();
  applyTheme(initialTheme, false);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
    });
  }

  // Tự động cập nhật theo hệ thống nếu người dùng chưa lưu lựa chọn riêng
  if (mediaQuery) {
    var handleMediaChange = function (event) {
      if (!getStoredTheme()) {
        applyTheme(event.matches ? 'dark' : 'light', false);
      }
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleMediaChange);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(handleMediaChange);
    }
  }
})();
