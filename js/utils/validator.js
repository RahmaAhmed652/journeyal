

const Validator = (() => {

  function validateDestination(value) {
    if (!value || value.trim().length < 2) {
      return { valid: false, msg: 'Please enter a destination (city, country, or region)' };
    }
    return { valid: true, msg: '' };
  }

  function validateDate(value, label) {
    if (!value) return { valid: false, msg: `Please select a ${label}` };
    const d = new Date(value);
    if (isNaN(d.getTime())) return { valid: false, msg: `Invalid ${label}` };
    return { valid: true, msg: '' };
  }

  function validateDateRange(start, end) {
    if (!start || !end) return { valid: false, msg: 'Please select both dates' };
    const s = new Date(start);
    const e = new Date(end);
    if (e <= s) return { valid: false, msg: 'End date must be after start date' };
    const days = Math.ceil((e - s) / (1000 * 60 * 60 * 24));
    if (days > 60) return { valid: false, msg: 'Trip cannot exceed 60 days' };
    return { valid: true, msg: '' };
  }

  function validateTravelers(adults, children) {
    const a = parseInt(adults, 10);
    const c = parseInt(children, 10);
    if (a < 1) return { valid: false, msg: 'At least 1 adult required' };
    if (a > 20 || c > 20) return { valid: false, msg: 'Maximum 20 travelers per group' };
    return { valid: true, msg: '' };
  }

  function validateBudget(budget, custom) {
    if (budget === 'custom') {
      const val = parseFloat(custom);
      if (!custom || isNaN(val) || val <= 0) {
        return { valid: false, msg: 'Please enter a valid custom budget amount' };
      }
    }
    return { valid: true, msg: '' };
  }

  function validateForm(formData) {
    const errors = {};

    const destCheck = validateDestination(formData.destination);
    if (!destCheck.valid) errors.destination = destCheck.msg;

    const startCheck = validateDate(formData.startDate, 'start date');
    if (!startCheck.valid) errors.startDate = startCheck.msg;

    const endCheck = validateDate(formData.endDate, 'end date');
    if (!endCheck.valid) errors.endDate = endCheck.msg;

    if (!errors.startDate && !errors.endDate) {
      const rangeCheck = validateDateRange(formData.startDate, formData.endDate);
      if (!rangeCheck.valid) errors.endDate = rangeCheck.msg;
    }

    const travCheck = validateTravelers(formData.adults, formData.children);
    if (!travCheck.valid) errors.travelers = travCheck.msg;

    const budCheck = validateBudget(formData.budget, formData.customBudget);
    if (!budCheck.valid) errors.customBudget = budCheck.msg;

    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }

  function daysBetween(start, end) {
    const s = new Date(start);
    const e = new Date(end);
    return Math.ceil((e - s) / (1000 * 60 * 60 * 24));
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  return {
    validateForm,
    validateDestination,
    validateDate,
    validateDateRange,
    validateTravelers,
    validateBudget,
    daysBetween,
    formatDate
  };
})();
