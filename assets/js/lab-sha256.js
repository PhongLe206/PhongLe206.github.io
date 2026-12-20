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
  let requestId = 0;
  let copyResetTimer = null;
  const defaultCopyLabel = copyBtn?.textContent || 'Sao chép mã băm';

  function toHex(buffer) {
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function showCopyFeedback(label) {
    if (!copyBtn) return;
    clearTimeout(copyResetTimer);
    copyBtn.textContent = label;
    copyResetTimer = setTimeout(() => {
      copyBtn.textContent = defaultCopyLabel;
      copyResetTimer = null;
    }, 1500);
  }

  function updateComparison() {
    if (!matchEl) return;
    const expected = (expectedInput?.value || '').trim().toLowerCase();
    if (!currentHash || !expected) {
      matchEl.hidden = true;
      matchEl.className = 'ple-badge';
      matchEl.textContent = '';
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

  function resetResult(outputText, metaText = '') {
    clearTimeout(copyResetTimer);
    copyResetTimer = null;
    currentHash = '';
    outputEl.textContent = outputText;
    if (metaEl) metaEl.textContent = metaText;
    if (copyBtn) {
      copyBtn.disabled = true;
      copyBtn.textContent = defaultCopyLabel;
    }
    updateComparison();
  }

  async function hashBuffer(reqId, buffer, label) {
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    if (reqId !== requestId) return;
    currentHash = toHex(digest);
    outputEl.textContent = currentHash;
    if (metaEl) metaEl.textContent = label;
    if (copyBtn) copyBtn.disabled = false;
    updateComparison();
  }

  async function handleFile(file) {
    if (!file) return;
    const reqId = ++requestId;
    resetResult(
      'Đang tính SHA-256...',
      `Đang tính SHA-256 cho "${file.name}" (${(file.size / 1024).toFixed(1)} KB)...`
    );
    try {
      const buffer = await file.arrayBuffer();
      if (reqId !== requestId) return;
      await hashBuffer(reqId, buffer, `Tệp: ${file.name} (${file.size.toLocaleString('vi-VN')} bytes)`);
    } catch (err) {
      if (reqId !== requestId) return;
      resetResult(
        'Không thể đọc hoặc tính SHA-256 cho tệp này.',
        err?.message || 'Lỗi đọc tệp hoặc tính mã băm.'
      );
    }
  }

  if (fileInput) {
    fileInput.addEventListener('change', () => {
      handleFile(fileInput.files?.[0]);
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
      handleFile(e.dataTransfer?.files?.[0]);
    });
  }

  if (textInput) {
    textInput.addEventListener('input', async () => {
      const reqId = ++requestId;
      const value = textInput.value;
      if (!value) {
        resetResult('Chưa có dữ liệu đầu vào.', '');
        return;
      }
      resetResult('Đang tính SHA-256...', 'Đang tính SHA-256 cho văn bản...');
      try {
        const bytes = new TextEncoder().encode(value);
        await hashBuffer(reqId, bytes, `Văn bản UTF-8 (${bytes.byteLength} bytes)`);
      } catch (err) {
        if (reqId !== requestId) return;
        resetResult(
          'Không thể tính SHA-256 cho văn bản này.',
          err?.message || 'Lỗi Web Crypto API.'
        );
      }
    });
  }

  if (expectedInput) {
    expectedInput.addEventListener('input', updateComparison);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const hashToCopy = currentHash;
      const reqAtClick = requestId;
      if (!hashToCopy) return;
      if (!navigator.clipboard?.writeText) {
        showCopyFeedback('Không thể sao chép');
        return;
      }
      try {
        await navigator.clipboard.writeText(hashToCopy);
        if (reqAtClick === requestId && currentHash === hashToCopy) {
          showCopyFeedback('Đã sao chép');
        }
      } catch {
        if (reqAtClick === requestId) {
          showCopyFeedback('Không thể sao chép');
        }
      }
    });
  }
})();
