const Utils = (() => {
  const escapeHtml = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const debounce = (func, wait = 250) => {
    let timeout;
    return (...args) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  };

  const formatFileSize = (size) => {
    if (!size) return '0 KB';
    const units = ['B', 'KB', 'MB', 'GB'];
    let index = 0;
    let value = size;
    while (value >= 1024 && index < units.length - 1) {
      value /= 1024;
      index += 1;
    }
    return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
  };

  const sanitizeText = (value) => String(value ?? '').trim().replace(/<[^>]*>/g, '');

  const generateSubmissionId = () => `SWICH-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  const getInputValue = (input) => {
    if (input.type === 'checkbox') return input.checked;
    if (input.type === 'radio') return input.checked ? input.value : null;
    return input.value;
  };

  const setInputValue = (input, value) => {
    if (input.type === 'checkbox') {
      input.checked = Boolean(value);
      return;
    }
    if (input.type === 'radio') {
      input.checked = input.value === String(value);
      return;
    }
    input.value = value ?? '';
  };

  const serializeForm = (form) => {
    const data = {};
    form.querySelectorAll('input, select, textarea').forEach((element) => {
      if (!element.name) return;
      if (element.type === 'file') return;
      if (element.type === 'radio' && !element.checked) return;
      data[element.name] = getInputValue(element);
    });
    return data;
  };

  return {
    escapeHtml,
    debounce,
    formatFileSize,
    sanitizeText,
    generateSubmissionId,
    getInputValue,
    setInputValue,
    serializeForm,
  };
})();
