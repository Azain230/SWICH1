const Upload = (() => {
  const state = { files: {} };

  const getUploadCard = (fieldName) => document.querySelector(`.upload-card[data-upload-field="${fieldName}"]`);

  const renameFile = (file, ownerName) => {
    const extension = file.name.split('.').pop() || 'bin';
    const baseName = ownerName.trim().replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'merchant';
    const timestamp = Date.now();
    const sanitized = `${baseName}-${fieldNameToSlug(file.name)}-${timestamp}.${extension}`.toLowerCase();
    return new File([file], sanitized, { type: file.type });
  };

  const fieldNameToSlug = (name) => {
    const base = name.split('.').slice(0, -1).join('.').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return base || 'document';
  };

  const validateFile = (file, accept) => {
    const extensions = accept.split(',').map((item) => item.trim().toLowerCase());
    const name = file.name.toLowerCase();
    const extensionMatch = extensions.some((ext) => name.endsWith(ext));
    const sizeOk = file.size <= 8 * 1024 * 1024;
    return extensionMatch && sizeOk;
  };

  const renderPreview = (fieldName) => {
    const card = getUploadCard(fieldName);
    const list = card?.querySelector('.file-preview-list');
    const items = state.files[fieldName] || [];
    if (!list) return;
    list.innerHTML = '';
    items.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'file-preview-item';
      row.innerHTML = `
        <div>
          <strong>${Utils.escapeHtml(item.name)}</strong>
          <span>${Utils.escapeHtml(Utils.formatFileSize(item.size))}</span>
        </div>
        <div class="file-preview-actions">
          <button type="button" data-action="remove" data-index="${index}">Remove</button>
        </div>
      `;
      list.appendChild(row);
    });
  };

  const setFiles = (fieldName, files) => {
    state.files[fieldName] = Array.from(files);
    renderPreview(fieldName);
  };

  const attachUploadCard = (card) => {
    if (!card || card.dataset.uploadBound === 'true') return;
    const input = card.querySelector('.file-input');
    const dropzone = card.querySelector('.dropzone');
    const fieldName = card.dataset.uploadField;
    const accepted = card.dataset.accepted || '';
    if (input) input.required = true;

    input.addEventListener('change', (event) => {
      const files = Array.from(event.target.files || []);
      const validFiles = files.filter((file) => validateFile(file, accepted));
      const invalidFiles = files.filter((file) => !validateFile(file, accepted));
      if (invalidFiles.length) {
        UI.showToast(`Some files were skipped because they exceed the size limit or use an unsupported format.`);
      }
      setFiles(fieldName, [...(state.files[fieldName] || []), ...validFiles]);
      event.target.value = '';
    });

    ['dragenter', 'dragover'].forEach((eventName) => {
      dropzone.addEventListener(eventName, (event) => {
        event.preventDefault();
        dropzone.classList.add('drag-active');
      });
    });

    ['dragleave', 'dragend', 'drop'].forEach((eventName) => {
      dropzone.addEventListener(eventName, (event) => {
        event.preventDefault();
        dropzone.classList.remove('drag-active');
      });
    });

    dropzone.addEventListener('drop', (event) => {
      const files = Array.from(event.dataTransfer?.files || []);
      const validFiles = files.filter((file) => validateFile(file, accepted));
      setFiles(fieldName, [...(state.files[fieldName] || []), ...validFiles]);
    });

    dropzone.addEventListener('click', () => input.click());
    dropzone.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        input.click();
      }
    });

    card.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-action="remove"]');
      if (!button) return;
      const index = Number(button.dataset.index);
      const items = [...(state.files[fieldName] || [])];
      items.splice(index, 1);
      state.files[fieldName] = items;
      renderPreview(fieldName);
    });

    card.dataset.uploadBound = 'true';
  };

  const attachListeners = () => {
    document.querySelectorAll('.upload-card').forEach((card) => attachUploadCard(card));
  };

  const getFilesForField = (fieldName) => state.files[fieldName] || [];

  const getAllFiles = () => {
    const files = {};
    Object.keys(state.files).forEach((key) => {
      files[key] = state.files[key];
    });
    return files;
  };

  const fileToBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

  const prepareUploads = async (ownerName) => {
    const renamed = {};
    for (const [fieldName, items] of Object.entries(state.files)) {
      const prepared = [];
      for (const file of items || []) {
        const renamedFile = renameFile(file, ownerName);
        const content = await fileToBase64(renamedFile);
        prepared.push({
          name: renamedFile.name,
          type: renamedFile.type,
          size: renamedFile.size,
          content,
        });
      }
      renamed[fieldName] = prepared;
    }
    return renamed;
  };

  return {
    attachListeners,
    getFilesForField,
    getAllFiles,
    prepareUploads,
    setFiles,
    state,
  };
})();
