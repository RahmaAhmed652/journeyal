

const Step1Component = (() => {

  const INTERESTS = ['Food', 'Shopping', 'Museums', 'Adventure', 'Nature', 'Beach', 'History', 'Nightlife', 'Family-friendly'];
  const BUDGET_OPTIONS = [
    { value: 'low', symbol: '$', label: 'Low' },
    { value: 'medium', symbol: '$$', label: 'Medium' },
    { value: 'luxury', symbol: '$$$', label: 'Luxury' },
    { value: 'custom', symbol: '✎', label: 'Custom' }
  ];

  let _container = null;

  function render(container) {
    _container = container;
    const formData = AppState.getFormData();

    container.innerHTML = `
      <div class="step1-wrap fade-in">
        <h1 class="page-title">Let's plan your perfect trip ✈️</h1>
        <p class="page-sub">Tell us about your trip and preferences</p>

        <!-- Destination -->
        <div class="card">
          <div class="card-title">Destination</div>
          <div class="form-group">
            <label for="destination">Where do you want to go?</label>
            <input type="text" id="destination"
              placeholder="e.g. Paris, France or Europe or beach trip"
              value="${formData.destination}"
              autocomplete="off" />
            <div class="error-msg" id="err-destination"></div>
          </div>
        </div>

        <!-- Dates -->
        <div class="card">
          <div class="card-title">Travel Dates</div>
          <div class="date-row">
            <div class="form-group">
              <label for="startDate">Start Date</label>
              <input type="date" id="startDate" value="${formData.startDate}" min="${getTodayStr()}" />
              <div class="error-msg" id="err-startDate"></div>
            </div>
            <div class="form-group">
              <label for="endDate">End Date</label>
              <input type="date" id="endDate" value="${formData.endDate}" min="${getTodayStr()}" />
              <div class="error-msg" id="err-endDate"></div>
            </div>
          </div>
          <div id="trip-duration" style="font-size:13px;color:var(--blue);font-weight:600;margin-top:4px;"></div>
        </div>

        <!-- Travelers -->
        <div class="card">
          <div class="card-title">Travelers</div>
          <div class="traveler-row">
            <div style="display:flex;align-items:center;gap:16px;">
              <span style="font-size:14px;color:var(--text-secondary);min-width:60px;">Adults</span>
              <div class="counter-controls">
                <button class="counter-btn" id="adults-minus">−</button>
                <span class="counter-val" id="adults-val">${formData.adults}</span>
                <button class="counter-btn" id="adults-plus">+</button>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:16px;">
              <span style="font-size:14px;color:var(--text-secondary);min-width:60px;">Children</span>
              <div class="counter-controls">
                <button class="counter-btn" id="children-minus">−</button>
                <span class="counter-val" id="children-val">${formData.children}</span>
                <button class="counter-btn" id="children-plus">+</button>
              </div>
            </div>
          </div>
          <div class="traveler-total" id="travelers-total">Total: ${parseInt(formData.adults) + parseInt(formData.children)} Travelers</div>
          <div class="error-msg" id="err-travelers"></div>
        </div>

        <!-- Budget -->
        <div class="card">
          <div class="card-title">Budget</div>
          <div class="budget-grid">
            ${BUDGET_OPTIONS.map(opt => `
              <div class="budget-opt ${formData.budget === opt.value ? 'selected' : ''}"
                   data-budget="${opt.value}">
                <span class="budget-symbol">${opt.symbol}</span>
                <span class="budget-label">${opt.label}</span>
              </div>
            `).join('')}
          </div>
          <div class="custom-amount-wrap ${formData.budget === 'custom' ? 'visible' : ''}" id="custom-wrap">
            <div class="form-group" style="margin-top:12px;margin-bottom:0;">
              <label for="customBudget">Enter your total budget (USD)</label>
              <input type="number" id="customBudget" placeholder="e.g. 3000"
                value="${formData.customBudget}" min="1" />
              <div class="error-msg" id="err-customBudget"></div>
            </div>
          </div>
        </div>

        <!-- Interests -->
        <div class="card">
          <div class="card-title">Interests <span style="font-weight:400;text-transform:none;font-size:12px;">(Select all that apply)</span></div>
          <div class="chips-grid" id="interests-grid">
            ${INTERESTS.map(interest => `
              <div class="chip ${formData.interests.includes(interest.toLowerCase()) ? 'selected' : ''}"
                   data-interest="${interest.toLowerCase()}">
                ${getInterestEmoji(interest)} ${interest}
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Preferences -->
        <div class="card">
          <div class="card-title">Preferences</div>
          <div class="prefs-grid">
            <div class="form-group">
              <label for="hotelRating">Hotel Rating</label>
              <select id="hotelRating">
                <option value="any" ${formData.hotelRating === 'any' ? 'selected' : ''}>Any Rating</option>
                <option value="2stars" ${formData.hotelRating === '2stars' ? 'selected' : ''}>2 Stars & above</option>
                <option value="3stars" ${formData.hotelRating === '3stars' ? 'selected' : ''}>3 Stars & above</option>
                <option value="4stars" ${formData.hotelRating === '4stars' ? 'selected' : ''}>4 Stars & above</option>
                <option value="5stars" ${formData.hotelRating === '5stars' ? 'selected' : ''}>5 Stars only</option>
              </select>
            </div>
            <div class="form-group">
              <label for="flightClass">Flight Class</label>
              <select id="flightClass">
                <option value="economy" ${formData.flightClass === 'economy' ? 'selected' : ''}>Economy</option>
                <option value="business" ${formData.flightClass === 'business' ? 'selected' : ''}>Business</option>
                <option value="first" ${formData.flightClass === 'first' ? 'selected' : ''}>First Class</option>
              </select>
            </div>
            <div class="form-group">
              <label for="weatherPref">Weather Preference</label>
              <select id="weatherPref">
                <option value="any" ${formData.weatherPref === 'any' ? 'selected' : ''}>Any Weather</option>
                <option value="warm" ${formData.weatherPref === 'warm' ? 'selected' : ''}>☀️ Warm</option>
                <option value="mild" ${formData.weatherPref === 'mild' ? 'selected' : ''}>⛅ Mild</option>
                <option value="cold" ${formData.weatherPref === 'cold' ? 'selected' : ''}>❄️ Cold</option>
              </select>
            </div>
            <div class="form-group">
              <label for="tripPace">Trip Pace</label>
              <select id="tripPace">
                <option value="relaxed" ${formData.tripPace === 'relaxed' ? 'selected' : ''}>🐢 Relaxed</option>
                <option value="balanced" ${formData.tripPace === 'balanced' ? 'selected' : ''}>⚖️ Balanced</option>
                <option value="fast" ${formData.tripPace === 'fast' ? 'selected' : ''}>🚀 Fast-paced</option>
              </select>
            </div>
          </div>
          <div class="form-group" style="margin-top:4px;">
            <label for="notes">Special Notes (Optional)</label>
            <textarea id="notes" rows="3"
              placeholder="Any special requests, celebrations, accessibility needs...">${formData.notes}</textarea>
          </div>
        </div>

        <!-- Submit -->
        <button class="btn-primary" id="generate-btn">
          Generate My Trip Plan →
        </button>
      </div>
    `;

    _bindEvents();
    _updateDuration();
  }

  function _bindEvents() {
    _id('destination').addEventListener('input', e => {
      AppState.updateFormData({ destination: e.target.value });
      _clearError('destination');
    });

    _id('startDate').addEventListener('change', e => {
      AppState.updateFormData({ startDate: e.target.value });
      _updateDuration();
      _clearError('startDate');
      _clearError('endDate');
    });
    _id('endDate').addEventListener('change', e => {
      AppState.updateFormData({ endDate: e.target.value });
      _updateDuration();
      _clearError('endDate');
    });

    _bindCounter('adults', 1, 20);
    _bindCounter('children', 0, 20);

    _container.querySelectorAll('.budget-opt').forEach(opt => {
      opt.addEventListener('click', () => {
        _container.querySelectorAll('.budget-opt').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        const val = opt.dataset.budget;
        AppState.updateFormData({ budget: val });
        _id('custom-wrap').classList.toggle('visible', val === 'custom');
      });
    });

    const customInput = _id('customBudget');
    if (customInput) {
      customInput.addEventListener('input', e => {
        AppState.updateFormData({ customBudget: e.target.value });
      });
    }

    _container.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        chip.classList.toggle('selected');
        const current = AppState.getFormData().interests;
        const interest = chip.dataset.interest;
        const updated = chip.classList.contains('selected')
          ? [...current, interest]
          : current.filter(i => i !== interest);
        AppState.updateFormData({ interests: updated });
      });
    });

    ['hotelRating', 'flightClass', 'weatherPref', 'tripPace'].forEach(key => {
      _id(key).addEventListener('change', e => {
        AppState.updateFormData({ [key]: e.target.value });
      });
    });

    _id('notes').addEventListener('input', e => {
      AppState.updateFormData({ notes: e.target.value });
    });

    _id('generate-btn').addEventListener('click', _handleSubmit);
  }

  function _bindCounter(field, min, max) {
    const valEl = _id(`${field}-val`);
    let current = parseInt(AppState.getFormData()[field]);

    _id(`${field}-minus`).addEventListener('click', () => {
      if (current > min) {
        current--;
        valEl.textContent = current;
        AppState.updateFormData({ [field]: current });
        _updateTravelerTotal();
      }
    });

    _id(`${field}-plus`).addEventListener('click', () => {
      if (current < max) {
        current++;
        valEl.textContent = current;
        AppState.updateFormData({ [field]: current });
        _updateTravelerTotal();
      }
    });
  }

  function _updateTravelerTotal() {
    const { adults, children } = AppState.getFormData();
    const total = parseInt(adults) + parseInt(children);
    const el = _id('travelers-total');
    if (el) el.textContent = `Total: ${total} Traveler${total > 1 ? 's' : ''}`;
  }

  function _updateDuration() {
    const { startDate, endDate } = AppState.getFormData();
    const el = _id('trip-duration');
    if (!el) return;
    if (startDate && endDate) {
      const days = Validator.daysBetween(startDate, endDate);
      if (days > 0) {
        el.textContent = `✓ ${days} day${days > 1 ? 's' : ''} trip`;
      } else {
        el.textContent = '';
      }
    }
  }

  function _handleSubmit() {
    const formData = AppState.getFormData();
    const { valid, errors } = Validator.validateForm(formData);

    _clearAllErrors();
    if (!valid) {
      Object.entries(errors).forEach(([field, msg]) => {
        _showError(field, msg);
      });
      const firstErr = _container.querySelector('.error-msg.visible');
      if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    Router.goTo(2);
  }

  function _id(id) { return document.getElementById(id); }

  function _showError(field, msg) {
    const el = _id(`err-${field}`);
    const input = _id(field);
    if (el) { el.textContent = msg; el.classList.add('visible'); }
    if (input) input.classList.add('error');
  }

  function _clearError(field) {
    const el = _id(`err-${field}`);
    const input = _id(field);
    if (el) { el.textContent = ''; el.classList.remove('visible'); }
    if (input) input.classList.remove('error');
  }

  function _clearAllErrors() {
    _container.querySelectorAll('.error-msg').forEach(el => el.classList.remove('visible'));
    _container.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
  }

  function getTodayStr() {
    return new Date().toISOString().split('T')[0];
  }

  function getInterestEmoji(interest) {
    const map = { Food: '🍜', Shopping: '🛍️', Museums: '🏛️', Adventure: '🧗', Nature: '🌿', Beach: '🏖️', History: '📜', Nightlife: '🌃', 'Family-friendly': '👨‍👩‍👧' };
    return map[interest] || '✨';
  }

  return { render };
})();
