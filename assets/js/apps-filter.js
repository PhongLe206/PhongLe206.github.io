(() => {
  const grid = document.getElementById('apps-catalog-grid');
  if (!grid) return;

  const queryInput = document.getElementById('apps-filter-query');
  const osSelect = document.getElementById('apps-filter-os');
  const typeSelect = document.getElementById('apps-filter-type');
  const statusSelect = document.getElementById('apps-filter-status');
  const sortSelect = document.getElementById('apps-filter-sort');
  const countEl = document.getElementById('apps-filter-count');
  const emptyEl = document.getElementById('apps-filter-empty');

  function normalizeText(value) {
    return (value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  }

  const cards = Array.from(grid.querySelectorAll('[data-app-card]'), (element) => {
    const { search, os = '', type, status, title = '', updated = '' } = element.dataset;
    return { element, search: normalizeText(search), os: os.split('|'), type, status, title, updated };
  });

  function applyFilter() {
    const q = normalizeText(queryInput?.value || '').trim();
    const os = osSelect?.value || '';
    const appType = typeSelect?.value || '';
    const status = statusSelect?.value || '';
    const sortMode = sortSelect?.value || 'updated';

    const visible = [];
    for (const card of cards) {
      const matchesQ = !q || card.search.includes(q);
      const matchesOs = !os || card.os.includes(os);
      const matchesType = !appType || card.type === appType;
      const matchesStatus = !status || card.status === status;

      const show = matchesQ && matchesOs && matchesType && matchesStatus;
      card.element.hidden = !show;
      if (show) visible.push(card);
    }

    visible.sort((a, b) => {
      if (sortMode === 'title') {
        return a.title.localeCompare(b.title, 'vi');
      }
      return b.updated.localeCompare(a.updated);
    });

    for (const { element } of visible) {
      grid.appendChild(element);
    }

    if (countEl) {
      countEl.textContent = `${visible.length} / ${cards.length} ứng dụng`;
    }
    if (emptyEl) {
      emptyEl.hidden = visible.length > 0;
    }
  }

  [queryInput, osSelect, typeSelect, statusSelect, sortSelect].forEach((el) => {
    if (!el) return;
    el.addEventListener('input', applyFilter);
    el.addEventListener('change', applyFilter);
  });
})();
