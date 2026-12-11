(() => {
  const modal = document.getElementById('ple-search-modal');
  const input = document.getElementById('ple-search-input');
  const resultsEl = document.getElementById('ple-search-results');
  const statusEl = document.getElementById('ple-search-status');
  const closeBtn = document.getElementById('ple-search-close');
  const triggers = document.querySelectorAll('[data-open-search]');

  if (!modal || !input || !resultsEl) return;

  let pagefind = null;
  let activeIndex = -1;
  let lastTrigger = null;
  let debounceTimer = null;

  function normalizeVietnameseD(text) {
    return text.replace(/đ/g, 'd').replace(/Đ/g, 'D');
  }

  async function ensurePagefind() {
    if (pagefind) return pagefind;
    try {
      pagefind = await import('/pagefind/pagefind.js');
      await pagefind.options({
        excerptLength: 20,
      });
      await pagefind.init();
      return pagefind;
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = 'Chỉ mục tìm kiếm chưa sẵn sàng trên bản preview này.';
      }
      return null;
    }
  }

  function openSearch(triggerEl) {
    lastTrigger = triggerEl || document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    ensurePagefind();
    requestAnimationFrame(() => input.focus());
  }

  function closeSearch() {
    modal.hidden = true;
    document.body.style.overflow = '';
    activeIndex = -1;
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  function sectionLabel(url) {
    if (url.startsWith('/posts/')) return 'Bài viết';
    if (url.startsWith('/apps/')) return 'Ứng dụng';
    if (url.startsWith('/projects/')) return 'Dự án';
    if (url.startsWith('/knowledge/')) return 'Kiến thức';
    if (url.startsWith('/lab/')) return 'Lab';
    return 'Trang';
  }

  function updateSelection(nextIndex) {
    const items = resultsEl.querySelectorAll('.ple-search-item');
    if (items.length === 0) {
      activeIndex = -1;
      return;
    }
    activeIndex = Math.max(0, Math.min(nextIndex, items.length - 1));
    items.forEach((item, idx) => {
      item.setAttribute('aria-selected', idx === activeIndex ? 'true' : 'false');
    });
    items[activeIndex].scrollIntoView({ block: 'nearest' });
  }

  async function runSearch(query) {
    const trimmed = query.trim();
    if (!trimmed) {
      resultsEl.innerHTML = '';
      if (statusEl) statusEl.textContent = 'Nhập từ khóa tiếng Việt có dấu hoặc không dấu để tìm kiếm.';
      return;
    }

    const pf = await ensurePagefind();
    if (!pf) return;

    if (statusEl) statusEl.textContent = 'Đang tìm kiếm...';
    let search = await pf.search(trimmed);

    if ((!search || search.results.length === 0) && /[đĐ]/.test(trimmed)) {
      search = await pf.search(normalizeVietnameseD(trimmed));
    } else if (!search || search.results.length === 0) {
      const asciiFolded = normalizeVietnameseD(trimmed);
      if (asciiFolded !== trimmed) {
        search = await pf.search(asciiFolded);
      }
    }

    const hits = search ? search.results.slice(0, 12) : [];
    if (hits.length === 0) {
      resultsEl.innerHTML = '<div class="p-4 text-sm text-[var(--ple-text-muted)]">Không tìm thấy kết quả phù hợp.</div>';
      if (statusEl) statusEl.textContent = '0 kết quả.';
      return;
    }

    const loaded = await Promise.all(hits.map((hit) => hit.data()));
    const seen = new Set();
    const deduped = loaded.filter((item) => {
      const key = item.url;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    resultsEl.innerHTML = deduped
      .map((item, idx) => {
        const title = item.meta?.title || item.url;
        const badge = sectionLabel(item.url);
        const excerpt = item.excerpt || '';
        return `
          <a class="ple-search-item" href="${item.url}" role="option" aria-selected="${idx === 0 ? 'true' : 'false'}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.25rem;">
              <strong style="font-size:0.95rem;">${title}</strong>
              <span class="ple-badge ple-badge-accent">${badge}</span>
            </div>
            <p style="font-size:0.84rem;color:var(--ple-text-muted);line-height:1.5;margin:0;">${excerpt}</p>
          </a>
        `;
      })
      .join('');

    activeIndex = 0;
    if (statusEl) statusEl.textContent = `Tìm thấy ${deduped.length} kết quả.`;
  }

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => openSearch(btn));
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeSearch);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeSearch();
  });

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => runSearch(input.value), 120);
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modal.hidden) openSearch();
      else closeSearch();
      return;
    }

    if (
      e.key === '/' &&
      modal.hidden &&
      !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
    ) {
      e.preventDefault();
      openSearch();
      return;
    }

    if (modal.hidden) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeSearch();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      updateSelection(activeIndex + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      updateSelection(activeIndex - 1);
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      const items = resultsEl.querySelectorAll('.ple-search-item');
      if (items[activeIndex]) {
        e.preventDefault();
        window.location.href = items[activeIndex].getAttribute('href');
      }
    }
  });
})();
