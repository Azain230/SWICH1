const UI = (() => {
  const showToast = (message) => {
    const toast = document.getElementById('statusToast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(() => toast.classList.remove('show'), 3200);
  };

  const setLoading = (isLoading) => {
    const overlay = document.getElementById('loadingOverlay');
    if (!overlay) return;
    overlay.classList.toggle('hidden', !isLoading);
  };

  const createReview = (data) => {
    const review = document.getElementById('reviewSummary');
    if (!review) return;
    const groups = [
      ['Business Summary', ['companyName', 'shortName', 'businessType', 'natureOfBusiness', 'websiteUrl', 'registeredPhone', 'registeredAddress']],
      ['Owner Information', ['ownerName', 'ownerCnic', 'ownerPhone', 'ownerEmail', 'ownerAddress', 'pocName', 'pocDesignation']],
      ['Financial & Bank Info', ['annualSales', 'monthlySales', 'avgTransaction', 'bankName', 'iban', 'accountTitle', 'branchName']],
      ['Verification', ['verificationNotes', 'expectedVolume', 'consentAccepted']],
    ];

    const sections = groups.map(([title, keys]) => {
      const rows = keys.filter((key) => data[key] !== undefined && data[key] !== '').map((key) => {
        const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, (char) => char.toUpperCase());
        const value = data[key] === true ? 'Yes' : data[key] === false ? 'No' : data[key];
        return `<div class="review-item"><strong>${Utils.escapeHtml(label)}</strong><span>${Utils.escapeHtml(value)}</span></div>`;
      }).join('');
      return `
        <div class="review-card">
          <h3>${Utils.escapeHtml(title)}</h3>
          <div class="review-grid">${rows}</div>
        </div>
      `;
    }).join('');

    const uploadSummary = Object.entries(Upload.getAllFiles()).map(([field, files]) => {
      const names = (files || []).map((file) => `• ${Utils.escapeHtml(file.name)}`).join('<br>');
      return `<div class="review-card"><h3>${Utils.escapeHtml(field)}</h3>${names || '<p>No files uploaded</p>'}</div>`;
    }).join('');

    review.innerHTML = `${sections}${uploadSummary}`;
  };

  return {
    showToast,
    setLoading,
    createReview,
  };
})();
