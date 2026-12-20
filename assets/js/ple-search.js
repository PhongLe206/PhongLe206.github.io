(() => {
  const modal = document.getElementById('ple-search-modal');
  const input = document.getElementById('ple-search-input');
  const resultsEl = document.getElementById('ple-search-results');
  const statusEl = document.getElementById('ple-search-status');
  const closeBtn = document.getElementById('ple-search-close');
  const triggers = document.querySelectorAll('[data-open-search]');

  if (!modal || !input || !resultsEl) return;

  let pagefind = null;
  let pagefindPromise = null;
  let activeIndex = -1;
  let lastTrigger = null;
  let debounceTimer = null;
  let searchSeq = 0;
  let renderedQuery = '';
  let isSearching = false;
  let isComposing = false;

  function normalizeVietnameseD(text) {
    return text.replace(/đ/g, 'd').replace(/Đ/g, 'D');
  }

  function clearSelection() {
    activeIndex = -1;
    resultsEl.querySelectorAll('.ple-search-item').forEach((item) => {
      item.setAttribute('aria-selected', 'false');
    });
  }

  function getFocusableElements() {
    const selector = 'input:not([disabled]), button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
    return Array.from(modal.querySelectorAll(selector)).filter(
      (el) => !el.hidden && el.offsetParent !== null
    );
  }

  async function ensurePagefind() {
    if (pagefind) return pagefind;
    if (!pagefindPromise) {
      pagefindPromise = (async () => {
        const pf = await import('/pagefind/pagefind.js');
        await pf.options({
          excerptLength: 20,
        });
        await pf.init();
        pagefind = pf;
        return pf;
      })().catch(() => {
        pagefindPromise = null;
        if (statusEl) {
          statusEl.textContent = 'Chỉ mục tìm kiếm chưa sẵn sàng trên bản preview này.';
        }
        return null;
      });
    }
    return pagefindPromise;
  }

  function openSearch(triggerEl) {
    lastTrigger = triggerEl || document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    ensurePagefind();
    const currentQuery = input.value.trim();
    if (renderedQuery && renderedQuery === currentQuery && resultsEl.querySelector('.ple-search-item')) {
      updateSelection(0);
    }
    requestAnimationFrame(() => input.focus());
  }

  function closeSearch() {
    clearTimeout(debounceTimer);
    debounceTimer = null;
    searchSeq += 1;
    isSearching = false;
    isComposing = false;
    activeIndex = -1;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function' && lastTrigger.isConnected) {
      lastTrigger.focus();
    }
  }

  function sectionLabel(url) {
    if (url.startsWith('/posts/')) return 'Bài viết';
    if (url.startsWith('/products/')) return 'Sản phẩm';
    if (url.startsWith('/about/')) return 'Giới thiệu';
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

  async function runSearch(trimmed, seq) {
    if (seq !== searchSeq || modal.hidden) return;
    if (!trimmed) {
      resultsEl.innerHTML = '';
      clearSelection();
      renderedQuery = '';
      isSearching = false;
      if (statusEl) statusEl.textContent = 'Nhập từ khóa tiếng Việt có dấu hoặc không dấu để tìm kiếm.';
      return;
    }

    try {
      const pf = await ensurePagefind();
      if (seq !== searchSeq || modal.hidden) return;
      if (!pf) {
        resultsEl.innerHTML = '';
        clearSelection();
        renderedQuery = '';
        isSearching = false;
        return;
      }

      if (statusEl) statusEl.textContent = 'Đang tìm kiếm...';
      let search = await pf.search(trimmed);
      if (seq !== searchSeq || modal.hidden) return;

      if ((!search || search.results.length === 0) && /[đĐ]/.test(trimmed)) {
        search = await pf.search(normalizeVietnameseD(trimmed));
        if (seq !== searchSeq || modal.hidden) return;
      }

      const hits = search ? search.results.slice(0, 12) : [];
      if (hits.length === 0) {
        resultsEl.innerHTML = '<div class="p-4 text-sm">Không tìm thấy kết quả phù hợp.</div>';
        clearSelection();
        renderedQuery = trimmed;
        isSearching = false;
        if (statusEl) statusEl.textContent = '0 kết quả.';
        return;
      }

      const loaded = await Promise.all(hits.map((hit) => hit.data()));
      if (seq !== searchSeq || modal.hidden) return;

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

      renderedQuery = trimmed;
      isSearching = false;
      activeIndex = deduped.length > 0 ? 0 : -1;
      if (statusEl) statusEl.textContent = `Tìm thấy ${deduped.length} kết quả.`;
    } catch {
      if (seq !== searchSeq || modal.hidden) return;
      resultsEl.innerHTML = '<div class="p-4 text-sm">Không thể thực hiện tìm kiếm lúc này.</div>';
      clearSelection();
      renderedQuery = '';
      isSearching = false;
      if (statusEl) statusEl.textContent = 'Đã xảy ra lỗi khi tìm kiếm.';
    }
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

  input.addEventListener('compositionstart', () => {
    isComposing = true;
  });

  input.addEventListener('compositionend', () => {
    isComposing = false;
  });

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = null;
    const seq = ++searchSeq;
    const trimmed = input.value.trim();
    clearSelection();
    renderedQuery = '';
    if (!trimmed) {
      isSearching = false;
      resultsEl.innerHTML = '';
      if (statusEl) statusEl.textContent = 'Nhập từ khóa tiếng Việt có dấu hoặc không dấu để tìm kiếm.';
      return;
    }
    isSearching = true;
    if (statusEl) statusEl.textContent = 'Đang tìm kiếm...';
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      runSearch(trimmed, seq);
    }, 120);
  });

  resultsEl.addEventListener('focusin', (e) => {
    const item = e.target.closest?.('.ple-search-item');
    if (!item) return;
    const items = Array.from(resultsEl.querySelectorAll('.ple-search-item'));
    const idx = items.indexOf(item);
    if (idx >= 0) {
      activeIndex = idx;
      items.forEach((el, i) => {
        el.setAttribute('aria-selected', i === activeIndex ? 'true' : 'false');
      });
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modal.hidden) openSearch();
      else closeSearch();
      return;
    }

    if (
      e.key === '/' &&
      modal.hidden &&
      !e.isComposing &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) &&
      !document.activeElement?.isContentEditable
    ) {
      e.preventDefault();
      openSearch();
      return;
    }

    if (modal.hidden) return;

    if (e.isComposing || e.keyCode === 229 || isComposing) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeSearch();
      return;
    }

    if (e.key === 'Tab') {
      const focusable = getFocusableElements();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (!modal.contains(active) || active === first) {
          e.preventDefault();
          last.focus();
        }
      } else if (!modal.contains(active) || active === last) {
        e.preventDefault();
        first.focus();
      }
      return;
    }

    const active = document.activeElement;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (isSearching) return;
      const inInput = active === input;
      const inResults = resultsEl.contains(active);
      if (!inInput && !inResults) return;
      const items = resultsEl.querySelectorAll('.ple-search-item');
      if (items.length === 0) return;
      e.preventDefault();
      if (inInput) {
        const next = e.key === 'ArrowDown'
          ? (activeIndex < 0 ? 0 : activeIndex + 1)
          : (activeIndex <= 0 ? 0 : activeIndex - 1);
        updateSelection(next);
        return;
      }
      if (e.key === 'ArrowUp' && activeIndex <= 0) {
        updateSelection(0);
        input.focus();
        return;
      }
      const next = e.key === 'ArrowDown' ? activeIndex + 1 : activeIndex - 1;
      updateSelection(next);
      items[activeIndex]?.focus();
      return;
    }

    if (e.key === 'Enter' && e.target === input && active === input) {
      e.preventDefault();
      const currentQuery = input.value.trim();
      if (isSearching || !currentQuery || currentQuery !== renderedQuery || activeIndex < 0) {
        return;
      }
      const items = resultsEl.querySelectorAll('.ple-search-item');
      const href = items[activeIndex]?.getAttribute('href');
      if (href) {
        window.location.href = href;
      }
    }
  });
})();
