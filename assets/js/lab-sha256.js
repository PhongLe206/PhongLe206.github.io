(() => {
  const fileInput = document.getElementById('sha-file-input');
  const dropzone = document.getElementById('sha-dropzone');
  const textInput = document.getElementById('sha-text-input');
  const expectedInput = document.getElementById('sha-expected-input');
  const outputEl = document.getElementById('sha-output');
  const metaEl = document.getElementById('sha-meta');
  const matchEl = document.getElementById('sha-match-status');
  const copyBtn = document.getElementById('sha-copy-btn');

  if (!outputEl || !window.crypto?.subtle) return;

  let currentHash = '';

  function toHex(buffer) {
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function updateComparison() {
    if (!matchEl) return;
    const expected = (expectedInput?.value || '').trim().toLowerCase();
    if (!currentHash || !expected) {
      matchEl.hidden = true;
      return;
    }
    matchEl.hidden = false;
    if (currentHash === expected) {
      matchEl.className = 'ple-badge ple-badge-success';
      matchEl.textContent = 'KHỚP CHÍNH XÁC — Tệp/văn bản toàn vẹn 100%';
    } else {
      matchEl.className = 'ple-badge ple-badge-warn';
      matchEl.textContent = 'KHÔNG KHỚP — Giá trị SHA-256 khác với mã đối chiếu';
    }
  }

  async function hashBuffer(buffer, label) {
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    currentHash = toHex(digest);
    outputEl.textContent = currentHash;
    if (metaEl) metaEl.textContent = label;
    if (copyBtn) copyBtn.disabled = false;
    updateComparison();
  }

  async function handleFile(file) {
    if (!file) return;
    if (metaEl) metaEl.textContent = `Đang tính SHA-256 cho "${file.name}" (${(file.size / 1024).toFixed(1)} KB)...`;
    const buffer = await file.arrayBuffer();
    await hashBuffer(buffer, `Tệp: ${file.name} (${file.size.toLocaleString('vi-VN')} bytes)`);
  }

  if (fileInput) {
    fileInput.addEventListener('change', () => {
      if (fileInput.files?.[0]) handleFile(fileInput.files[0]);
    });
  }

  if (dropzone && fileInput) {
    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    });
    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('is-dragover');
    });
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('is-dragover');
      if (e.dataTransfer?.files?.[0]) handleFile(e.dataTransfer.files[0]);
    });
  }

  if (textInput) {
    textInput.addEventListener('input', async () => {
      const value = textInput.value;
      if (!value) {
        currentHash = '';
        outputEl.textContent = 'Chưa có dữ liệu đầu vào.';
        if (metaEl) metaEl.textContent = '';
        if (copyBtn) copyBtn.disabled = true;
        updateComparison();
        return;
      }
      const bytes = new TextEncoder().encode(value);
      await hashBuffer(bytes, `Văn bản UTF-8 (${bytes.byteLength} bytes)`);
    });
  }

  if (expectedInput) {
    expectedInput.addEventListener('input', updateComparison);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      if (!currentHash) return;
      await navigator.clipboard.writeText(currentHash);
      const prev = copyBtn.textContent;
      copyBtn.textContent = 'Đã sao chép';
      setTimeout(() => {
        copyBtn.textContent = prev;
      }, 1500);
    });
  }
})();
