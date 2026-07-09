const Stepper = (() => {
  let currentStep = 1;
  const totalSteps = 5;

  const setStep = (form, stepIndex) => {
    currentStep = Math.min(Math.max(stepIndex, 1), totalSteps);
    form.querySelectorAll('.step-panel').forEach((panel) => {
      panel.classList.toggle('active', Number(panel.dataset.step) === currentStep);
    });

    const stepItems = document.querySelectorAll('.step-item');
    stepItems.forEach((item, index) => {
      const stepNumber = index + 1;
      item.classList.toggle('active', stepNumber === currentStep);
      item.classList.toggle('done', stepNumber < currentStep);
    });

    const progressPercent = Math.round(((currentStep - 1) / (totalSteps - 1)) * 100);
    const progressFill = document.getElementById('progressFill');
    const stepLabel = document.getElementById('stepLabel');
    if (progressFill) progressFill.style.width = `${progressPercent}%`;
    if (stepLabel) stepLabel.textContent = `Step ${currentStep} of ${totalSteps}`;
    const progressPercentLabel = document.getElementById('progressPercent');
    if (progressPercentLabel) progressPercentLabel.textContent = `${progressPercent}%`;

    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    const prevBtn = document.getElementById('prevBtn');
    if (prevBtn) prevBtn.disabled = currentStep === 1;
    if (nextBtn) nextBtn.classList.toggle('hidden', currentStep === totalSteps);
    if (submitBtn) submitBtn.classList.toggle('hidden', currentStep !== totalSteps);
  };

  const init = (form) => {
    const stepper = document.getElementById('stepper');
    if (stepper) {
      const steps = [
        'Business Information',
        'Owner Information',
        'Business Documents',
        'Review',
        'Consent',
      ];
      stepper.innerHTML = steps.map((title, index) => `
        <div class="step-item ${index === 0 ? 'active' : ''}" data-step-item="${index + 1}" style="cursor: pointer;" onclick="Stepper.setStep(document.getElementById('onboardingForm'), ${index + 1}); UI.createReview(Utils.serializeForm(document.getElementById('onboardingForm')));">
          <span class="step-badge">${index + 1}</span>
          <span>${title}</span>
        </div>
      `).join('');
    }
    setStep(form, 1);
  };

  const next = (form) => {
    if (currentStep < totalSteps) {
      const invalid = Validation.validateStep(currentStep, form);
      if (invalid.length) {
        const firstInvalid = invalid[0];
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstInvalid.focus();
        UI.showToast('Please correct the highlighted fields before continuing.');
        return false;
      }
      setStep(form, currentStep + 1);
      return true;
    }
    return false;
  };

  const previous = (form) => {
    if (currentStep > 1) {
      setStep(form, currentStep - 1);
    }
  };

  const getCurrentStep = () => currentStep;

  return {
    init,
    next,
    previous,
    setStep,
    getCurrentStep,
  };
})();
