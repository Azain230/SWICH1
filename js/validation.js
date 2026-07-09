const Validation = (() => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^\+92[0-9]{10}$/; // +92 followed by 10 digits
  const cnicRegex = /^\d{5}-?\d{7}-?\d{1}$/;
  const ntnRegex = /^\d{7}-?\d{1}$/; // e.g. 1234567-8
  const urlRegex = /^(https?:\/\/)[\w.-]+(?:\.[\w.-]+)+(?:[\w\-._~:/?#[\]@!$&'()*+,;=]+)?$/i;

  const validateField = (input) => {
    if (input.closest('.hidden')) return '';
    const rules = [];
    if (input.required) rules.push('required');
    if (input.dataset.validate) rules.push(input.dataset.validate);

    const value = Utils.sanitizeText(input.value);
    let error = '';

    if (rules.includes('required') && !value) {
      error = 'This field is required.';
    } else if (rules.includes('email') && value && !emailRegex.test(value)) {
      error = 'Please enter a valid email address.';
    } else if (rules.includes('phone') && value && !phoneRegex.test(value.replace(/[\s-]/g, ''))) {
      error = 'Please enter a valid phone number starting with +92.';
    } else if (rules.includes('cnic') && value && !cnicRegex.test(value)) {
      error = 'Please enter a valid CNIC (e.g. 12345-1234567-1).';
    } else if (rules.includes('ntn') && value && !ntnRegex.test(value)) {
      error = 'Please enter a valid NTN (e.g. 1234567-8).';
    } else if (rules.includes('url') && value && !urlRegex.test(value)) {
      error = 'Please enter a valid URL.';
    } else if (input.dataset.validate === 'date' && value) {
      const parsed = new Date(value);
      if (Number.isNaN(parsed.getTime())) error = 'Please enter a valid date.';
    } else if (input.type === 'number' && value && Number.isNaN(Number(value))) {
      error = 'Please enter a valid number.';
    }

    return error;
  };

  const showError = (input, error) => {
    const formGroup = input.closest('.form-group');
    let errorBlock = formGroup?.querySelector('.error-message');
    if (!errorBlock) {
      errorBlock = document.createElement('div');
      errorBlock.className = 'error-message';
      formGroup?.appendChild(errorBlock);
    }
    errorBlock.textContent = error;
    input.classList.toggle('error', Boolean(error));
  };

  const clearError = (input) => {
    const formGroup = input.closest('.form-group');
    const errorBlock = formGroup?.querySelector('.error-message');
    if (errorBlock) errorBlock.remove();
    input.classList.remove('error');
  };

  const showUploadError = (card, error) => {
    let errorBlock = card.querySelector('.error-message');
    if (!errorBlock) {
      errorBlock = document.createElement('div');
      errorBlock.className = 'error-message';
      card.appendChild(errorBlock);
    }
    errorBlock.textContent = error;
    card.classList.toggle('error', Boolean(error));
  };

  const clearUploadError = (card) => {
    const errorBlock = card.querySelector('.error-message');
    if (errorBlock) errorBlock.remove();
    card.classList.remove('error');
  };

  const validateUploadCard = (card) => {
    if (!card || card.closest('.hidden')) return '';
    const fieldName = card.dataset.uploadField;
    if (!fieldName) return '';
    const files = Upload.getFilesForField(fieldName);
    if (!files || files.length === 0) {
      return 'This document is required.';
    }
    return '';
  };

  const validateForm = (form) => {
    const invalid = [];
    form.querySelectorAll('input, select, textarea').forEach((element) => {
      if (element.type === 'file' || element.name === 'consentAccepted') return;
      const error = validateField(element);
      if (error) {
        invalid.push(element);
        showError(element, error);
      } else {
        clearError(element);
      }
    });

    form.querySelectorAll('.upload-card').forEach((card) => {
      const error = validateUploadCard(card);
      if (error) {
        invalid.push(card);
        showUploadError(card, error);
      } else {
        clearUploadError(card);
      }
    });

    const consent = form.querySelector('#consentAccepted');
    if (consent && !consent.checked) {
      invalid.push(consent);
    }

    return invalid;
  };

  const validateStep = (stepIndex, form) => {
    const stepPanel = form.querySelector(`.step-panel[data-step="${stepIndex}"]`);
    const invalid = [];
    if (!stepPanel) return invalid;

    stepPanel.querySelectorAll('input, select, textarea').forEach((element) => {
      if (element.type === 'file' || element.name === 'consentAccepted') return;
      const error = validateField(element);
      if (error) {
        invalid.push(element);
        showError(element, error);
      } else {
        clearError(element);
      }
    });

    stepPanel.querySelectorAll('.upload-card').forEach((card) => {
      const error = validateUploadCard(card);
      if (error) {
        invalid.push(card);
        showUploadError(card, error);
      } else {
        clearUploadError(card);
      }
    });

    return invalid;
  };

  const setupLiveValidation = (form) => {
    form.querySelectorAll('input, select, textarea').forEach((element) => {
      element.addEventListener('blur', () => {
        const error = validateField(element);
        if (error) showError(element, error);
        else clearError(element);
      });
      element.addEventListener('input', () => {
        const error = validateField(element);
        if (error) showError(element, error);
        else clearError(element);
      });
    });
  };

  return {
    validateField,
    showError,
    clearError,
    validateForm,
    validateStep,
    setupLiveValidation,
  };
})();
