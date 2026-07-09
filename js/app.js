document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('onboardingForm');
  const nextBtn = document.getElementById('nextBtn');
  const prevBtn = document.getElementById('prevBtn');
  const submitBtn = document.getElementById('submitBtn');

  Stepper.init(form);
  Validation.setupLiveValidation(form);
  Upload.attachListeners();


  const renderPartnerFields = (containerSelector, countSelector) => {
    const container = form.querySelector(containerSelector);
    const count = Math.max(0, Number(form.querySelector(countSelector)?.value || 0));
    if (!container) return;
    container.innerHTML = '';
    if (count < 1) return;
    const list = document.createElement('div');
    list.className = 'partner-list';
    const containerId = containerSelector.replace('#', '');
    for (let index = 1; index <= count; index += 1) {
      list.insertAdjacentHTML('beforeend', `
        <div class="partner-card">
          <h4>Partner ${index}</h4>
          <div class="form-grid">
            <div class="form-group">
              <label for="${containerId}PartnerName${index}">Partner Name <span class="required">*</span></label>
              <input id="${containerId}PartnerName${index}" name="${containerId}PartnerName${index}" type="text" />
            </div>
          </div>
          <div class="form-grid">
            <div class="form-group full-width">
              <label for="${containerId}Partner${index}CnicFront">Partner ${index} CNIC Front</label>
              <div class="upload-card" data-upload-field="${containerId}Partner${index}CnicFront" data-accepted=".pdf,.jpg,.jpeg,.png">
                <input id="${containerId}Partner${index}CnicFront" class="file-input" name="${containerId}Partner${index}CnicFront" type="file" accept=".pdf,.jpg,.jpeg,.png" />
                <div class="dropzone" role="button" tabindex="0"><p><strong>Drag & drop</strong> your file here</p><p>PDF, JPG, PNG up to 8MB</p></div>
                <div class="file-preview-list"></div>
              </div>
            </div>
            <div class="form-group full-width">
              <label for="${containerId}Partner${index}CnicBack">Partner ${index} CNIC Back</label>
              <div class="upload-card" data-upload-field="${containerId}Partner${index}CnicBack" data-accepted=".pdf,.jpg,.jpeg,.png">
                <input id="${containerId}Partner${index}CnicBack" class="file-input" name="${containerId}Partner${index}CnicBack" type="file" accept=".pdf,.jpg,.jpeg,.png" />
                <div class="dropzone" role="button" tabindex="0"><p><strong>Drag & drop</strong> your file here</p><p>PDF, JPG, PNG up to 8MB</p></div>
                <div class="file-preview-list"></div>
              </div>
            </div>
          </div>
        </div>
      `);
    }
    container.appendChild(list);
    Upload.attachListeners();
  };

  const applyBusinessDocumentRules = () => {
    const typeMapping = {
      'Individual': 'individual',
      'Sole Proprietorship': 'sole_proprietor',
      'Partnership': 'partnership',
      'Public/Private Limited Company': 'company'
    };
    const dropdownValue = form.querySelector('select[name="businessType"]')?.value;
    const selectedEntity = typeMapping[dropdownValue] || 'individual';
    const individualSection = document.getElementById('individualBusinessSection');
    const soleSection = document.getElementById('soleProprietorBusinessSection');
    const partnershipSection = document.getElementById('partnershipBusinessSection');
    const companySection = document.getElementById('companyBusinessSection');
    const companyLess18 = document.getElementById('companyLess18Section');
    const companyMore18 = document.getElementById('companyMore18Section');

    individualSection?.classList.toggle('hidden', selectedEntity !== 'individual');
    soleSection?.classList.toggle('hidden', selectedEntity !== 'sole_proprietor');
    partnershipSection?.classList.toggle('hidden', selectedEntity !== 'partnership');
    companySection?.classList.toggle('hidden', selectedEntity !== 'company');

    const companyAgeSelected = form.querySelector('input[name="companyAgeRange"]:checked')?.value;
    if (companyAgeSelected === 'less_than_18') {
      companyLess18?.classList.remove('hidden');
      companyMore18?.classList.add('hidden');
    } else if (companyAgeSelected === 'more_than_18') {
      companyLess18?.classList.add('hidden');
      companyMore18?.classList.remove('hidden');
    } else {
      companyLess18?.classList.add('hidden');
      companyMore18?.classList.add('hidden');
    }

    renderPartnerFields('#partnershipPartnerFields', '[name="partnershipPartnerCount"]');
    renderPartnerFields('#companyPartnerFields', '[name="companyPartnerCount"]');
  };

  form.querySelector('select[name="businessType"]')?.addEventListener('change', applyBusinessDocumentRules);

  form.querySelectorAll('input[name="companyAgeRange"]').forEach((radio) => {
    radio.addEventListener('change', applyBusinessDocumentRules);
  });

  form.querySelector('[name="partnershipPartnerCount"]')?.addEventListener('input', () => {
    renderPartnerFields('#partnershipPartnerFields', '[name="partnershipPartnerCount"]');
  });

  form.querySelector('[name="companyPartnerCount"]')?.addEventListener('input', () => {
    renderPartnerFields('#companyPartnerFields', '[name="companyPartnerCount"]');
  });

  applyBusinessDocumentRules();

  const charLimitFields = form.querySelectorAll('[data-char-limit]');
  charLimitFields.forEach((field) => {
    const limit = Number(field.dataset.charLimit || 0);
    const counter = document.getElementById(`${field.id}Counter`);
    const updateCounter = () => {
      const length = field.value.length;
      if (counter) counter.textContent = `${length} / ${limit} characters`;
    };
    field.addEventListener('input', updateCounter);
    updateCounter();
  });

  nextBtn.addEventListener('click', () => {
    Stepper.next(form);
    UI.createReview(Utils.serializeForm(form));
  });

  prevBtn.addEventListener('click', () => {
    Stepper.previous(form);
    UI.createReview(Utils.serializeForm(form));
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const invalid = Validation.validateForm(form);
    if (invalid.length) {
      const firstInvalid = invalid[0];
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstInvalid.focus();
      UI.showToast('Please review your details before submitting.');
      return;
    }

    UI.setLoading(true);
    const submissionId = Utils.generateSubmissionId();
    const ownerName = Utils.sanitizeText(form.querySelector('[name="ownerName"]').value) || 'Merchant';
    const payload = {
      submissionId,
      timestamp: new Date().toISOString(),
      status: 'Submitted',
      ownerName,
      ...Utils.serializeForm(form),
    };

    try {
      const renamedUploads = await Upload.prepareUploads(ownerName);
      const result = await GoogleIntegration.submitPayload(payload, renamedUploads);
      UI.setLoading(false);
      if (result.success) {
        UI.showToast(`Submission received with ID ${result.submissionId || submissionId}.`);
        form.innerHTML = `
          <div class="success-card">
            <span class="eyebrow">Submission Complete</span>
            <h2>Application Accepted</h2>
            <p>Your merchant onboarding request has been submitted successfully.</p>
            <p><strong>Submission ID:</strong> ${Utils.escapeHtml(result.submissionId || submissionId)}</p>
            <p><strong>Status:</strong> ${Utils.escapeHtml(result.status || 'Received')}</p>
            <p>${Utils.escapeHtml(result.message || 'A confirmation has been prepared for review.')}</p>
          </div>
        `;
      } else {
        throw new Error(result.message || 'Submission failed.');
      }
    } catch (error) {
      UI.setLoading(false);
      UI.showToast(error.message || 'Submission could not be completed.');
    }
  });

  window.addEventListener('beforeunload', (event) => {
    const hasChanges = Object.keys(Utils.serializeForm(form)).some((key) => Utils.serializeForm(form)[key]);
    if (hasChanges) {
      event.preventDefault();
      event.returnValue = '';
    }
  });

  UI.createReview(Utils.serializeForm(form));
});
