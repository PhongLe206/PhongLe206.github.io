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

  const cards = Array.from(grid.querySelectorAll('[data-app-card]'));

  function normalizeText(value) {
    return (value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  }

  function applyFilter() {
    const q = normalizeText(queryInput?.value || '').trim();
    const os = osSelect?.value || '';
    const appType = typeSelect?.value || '';
    const status = statusSelect?.value || '';
    const sortMode = sortSelect?.value || 'updated';

    const visible = [];
    for (const card of cards) {
      const text = normalizeText(card.dataset.search || '');
      const cardOs = (card.dataset.os || '').split('|');
      const cardType = card.dataset.type || '';
      const cardStatus = card.dataset.status || '';

      const matchesQ = !q || text.includes(q);
      const matchesOs = !os || cardOs.includes(os);
      const matchesType = !appType || cardType === appType;
      const matchesStatus = !status || cardStatus === status;

      const show = matchesQ && matchesOs && matchesType && matchesStatus;
      card.hidden = !show;
      if (show) visible.push(card);
    }

    visible.sort((a, b) => {
      if (sortMode === 'title') {
        return (a.dataset.title || '').localeCompare(b.dataset.title || '', 'vi');
      }
      return (b.dataset.updated || '').localeCompare(a.dataset.updated || '');
    });

    for (const card of visible) {
      grid.appendChild(card);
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
