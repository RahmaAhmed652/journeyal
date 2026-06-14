

const Router = (() => {

  const COMPONENTS = {
    1: Step1Component,
    2: Step2Component,
    3: Step3Component
  };

  function goTo(step) {
    AppState.setStep(step);
  }

  function _renderStep(step) {
    const root = document.getElementById('app-root');
    if (!root) return;

    const component = COMPONENTS[step];
    if (!component) return;

    _updateStepper(step);

    component.render(root);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function _updateStepper(step) {
    for (let i = 1; i <= 3; i++) {
      const indicator = document.getElementById(`step-indicator-${i}`);
      if (!indicator) continue;

      indicator.classList.remove('active', 'completed');
      if (i < step) indicator.classList.add('completed');
      else if (i === step) indicator.classList.add('active');
    }

    const line12 = document.getElementById('line-1-2');
    const line23 = document.getElementById('line-2-3');
    if (line12) line12.classList.toggle('completed', step > 1);
    if (line23) line23.classList.toggle('completed', step > 2);

    for (let i = 1; i < step; i++) {
      const circle = document.querySelector(`#step-indicator-${i} .step-circle`);
      if (circle) circle.textContent = '✓';
    }
    for (let i = step; i <= 3; i++) {
      const circle = document.querySelector(`#step-indicator-${i} .step-circle`);
      if (circle) circle.textContent = i;
    }
  }

  function init() {
    AppState.subscribe('stepChange', (step) => {
      _renderStep(step);
    });

    _renderStep(AppState.getCurrentStep());
  }

  return { goTo, init };
})();
