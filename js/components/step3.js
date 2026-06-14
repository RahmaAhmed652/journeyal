

const Step3Component = (() => {

  let _activeDay = 0;
  let _activeTab = 'itinerary';

  function render(container) {
    const aiResult = AppState.getAiResult();
    const apiResults = AppState.getApiResults();
    const formData = AppState.getFormData();

    if (!aiResult) {
      container.innerHTML = `<div style="text-align:center;padding:60px 20px;">
        <div style="font-size:48px;margin-bottom:16px;">⚠️</div>
        <h2 style="color:var(--text-primary);margin-bottom:8px;">Something went wrong</h2>
        <p style="color:var(--text-secondary);margin-bottom:24px;">We couldn't generate your trip plan.</p>
        <button class="btn-primary" style="width:auto;padding:12px 32px;" onclick="Router.goTo(1)">← Try Again</button>
      </div>`;
      return;
    }

    container.innerHTML = `
      <div class="step3-wrap fade-in">

        <!-- Hero Banner -->
        <div class="results-hero">
          <div class="hero-left">
            <div class="hero-dest">${aiResult.destination || formData.destination} </div>
            <div class="hero-meta">
              <span>📅 ${Validator.formatDate(formData.startDate)} – ${Validator.formatDate(formData.endDate)}</span>
              <span>👥 ${parseInt(formData.adults) + parseInt(formData.children)} Travelers</span>
              <span class="hero-badge">Budget: ${capitalize(formData.budget)}</span>
            </div>
          </div>
          <div class="hero-actions">
            <button class="btn-ghost" id="save-trip-btn">♥ Save Trip</button>
            <button class="btn-ghost" onclick="Router.goTo(1)">✎ Edit</button>
          </div>
        </div>

        <!-- Tabs -->
        <div class="results-tabs" id="tabs-bar">
          ${[
            { id: 'itinerary', label: '📅 Itinerary' },
            { id: 'places',    label: '📍 Top Places' },
            { id: 'hotels',    label: '🏨 Hotels' },
            { id: 'flights',   label: '✈️ Flights' },
            { id: 'budget',    label: '💰 Budget' },
            { id: 'packing',   label: '🎒 Packing List' },
            { id: 'warnings',  label: '⚠️ Warnings' }
          ].map(t => `
            <button class="tab-btn ${t.id === _activeTab ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>
          `).join('')}
        </div>

        <!-- Tab Panels -->
        <div id="tab-content">
          ${_renderItinerary(aiResult, apiResults)}
          ${_renderPlaces(aiResult)}
          ${_renderHotels(apiResults)}
          ${_renderFlights(apiResults, formData)}
          ${_renderBudget(aiResult, apiResults)}
          ${_renderPacking(aiResult)}
          ${_renderWarnings(aiResult)}
        </div>

      </div>
    `;

    _bindTabEvents();
    _bindDayNav(aiResult);
    _bindSave(formData, aiResult);
    _bindPackingChecks();
  }

 

  function _renderItinerary(aiResult, apiResults) {
    const weather = apiResults.weather;
    const days = aiResult.dailyPlan || [];

    return `
      <div class="tab-panel ${_activeTab === 'itinerary' ? 'active' : ''}" id="panel-itinerary">

        <!-- Summary Card -->
        <div class="summary-card">
          <div style="display:flex;gap:16px;align-items:flex-start;">
            <div style="flex:1;">
              <div style="font-size:13px;color:var(--blue);font-weight:600;margin-bottom:8px;">🤖 AI Trip Summary</div>
              <p class="summary-text">${aiResult.summary || ''}</p>
              <div class="summary-grid">
                <div class="summary-stat">
                  <div class="s-val">${days.length}</div>
                  <div class="s-label">Days</div>
                </div>
                <div class="summary-stat">
                  <div class="s-val">${(aiResult.bestPlaces || []).length}</div>
                  <div class="s-label">Places</div>
                </div>
                <div class="summary-stat">
                  <div class="s-val">$${(aiResult.budget?.total || 0).toLocaleString()}</div>
                  <div class="s-label">Est. Budget</div>
                </div>
              </div>
            </div>
            ${apiResults.geo ? `
            <div style="flex-shrink:0;">
              <div style="background:var(--bg-hover);border-radius:var(--radius-md);width:160px;height:120px;overflow:hidden;position:relative;">
                <iframe
                  src="${apiResults.geo.staticMapUrl}"
                  style="width:100%;height:100%;border:none;border-radius:var(--radius-md);"
                  loading="lazy" title="Map"
                ></iframe>
                <a href="${apiResults.geo.mapUrl}" target="_blank"
                   style="position:absolute;bottom:6px;right:6px;background:var(--blue);color:#fff;font-size:10px;padding:3px 7px;border-radius:4px;text-decoration:none;font-weight:600;">
                  View Map
                </a>
              </div>
            </div>
            ` : ''}
          </div>
        </div>

        <!-- Weather -->
        ${weather ? _renderWeatherCard(weather) : ''}

        <!-- Day-by-day -->
        ${days.length > 0 ? `
          <div class="itinerary-grid">
            <div class="day-nav" id="day-nav">
              ${days.map((day, i) => `
                <button class="day-nav-btn ${i === _activeDay ? 'active' : ''}" data-day="${i}">
                  <div style="font-weight:600;">Day ${day.day}</div>
                  <div style="font-size:11px;opacity:0.8;">${day.title}</div>
                </button>
              `).join('')}
            </div>
            <div class="day-content" id="day-content">
              ${_renderDayActivities(days[_activeDay])}
            </div>
          </div>
        ` : '<p style="color:var(--text-muted);text-align:center;padding:40px;">No itinerary generated.</p>'}

      </div>
    `;
  }

  function _renderWeatherCard(weather) {
    return `
      <div class="weather-summary">
        <div class="weather-header">
          <div class="weather-main">
            <div class="weather-temp">${weather.currentTemp}°C</div>
            <div>
              <div class="weather-condition">${weather.currentIcon} ${weather.currentCondition}</div>
              <div class="weather-loc">📍 ${weather.location}${weather.country ? ', ' + weather.country : ''}</div>
            </div>
          </div>
          <div style="font-size:13px;color:var(--text-muted);">
            Avg High: ${weather.avgHigh}°C / Low: ${weather.avgLow}°C
          </div>
        </div>
        <div class="weather-week">
          ${(weather.days || []).slice(0, 7).map(d => `
            <div class="weather-day-col">
              <div class="day">${d.dayName}</div>
              <span class="icon">${d.icon}</span>
              <div class="hi">${d.high}°</div>
              <div class="lo">${d.low}°</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function _renderDayActivities(day) {
    if (!day) return '';
    return `
      <div class="day-header">
        <div class="day-title">Day ${day.day} • ${day.title}</div>
        <div class="day-date">${Validator.formatDate(day.date)}</div>
      </div>
      ${(day.activities || []).map(act => `
        <div class="activity-item">
          <div class="activity-time">${act.time || ''}</div>
          <div class="activity-body">
            <div class="activity-name">${act.name}</div>
            <div class="activity-desc">${act.description || ''}</div>
          </div>
          <div class="activity-img" title="${act.name}">${act.emoji || '📍'}</div>
        </div>
      `).join('')}
    `;
  }

  function _renderPlaces(aiResult) {
    const places = aiResult.bestPlaces || [];
    return `
      <div class="tab-panel ${_activeTab === 'places' ? 'active' : ''}" id="panel-places">
        <div class="places-grid">
          ${places.map(p => `
            <div class="place-card">
              <div class="place-img">${p.emoji || '📍'}</div>
              <div class="place-info">
                <div class="place-name">${p.name}</div>
                <div class="place-type">${p.type} ${p.mustSee ? '• <span style="color:var(--blue);font-weight:600;">Must See</span>' : ''}</div>
                <div style="font-size:12px;color:var(--text-secondary);margin-top:4px;line-height:1.4;">${p.description || ''}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function _renderHotels(apiResults) {
    const hotels = apiResults.hotels?.hotels || [];
    return `
      <div class="tab-panel ${_activeTab === 'hotels' ? 'active' : ''}" id="panel-hotels">
        ${apiResults.hotels?.isMock ? '<div style="font-size:12px;color:var(--text-muted);margin-bottom:16px;">📌 Suggestions based on your preferences</div>' : ''}
        <div class="hotels-list">
          ${hotels.map(h => `
            <div class="hotel-card">
              <div class="hotel-icon">${h.emoji || '🏨'}</div>
              <div class="hotel-info">
                <div class="hotel-name">${h.name}</div>
                <div class="hotel-stars">${'★'.repeat(h.stars)}${'☆'.repeat(5 - h.stars)}</div>
                <div class="hotel-type">${h.type} • ${h.neighborhood}</div>
                <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">
                  ⭐ ${h.rating} (${h.reviews} reviews) ${h.breakfastIncluded ? '• 🍳 Breakfast included' : ''} ${h.cancellable ? '• ✓ Free cancellation' : ''}
                </div>
                <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:4px;">
                  ${(h.amenities || []).slice(0, 4).map(a => `<span style="font-size:11px;background:var(--bg-hover);padding:2px 7px;border-radius:4px;color:var(--text-secondary);">${a}</span>`).join('')}
                </div>
              </div>
              <div class="hotel-price">
                <div class="amount">$${h.pricePerNight}</div>
                <div class="per">per night</div>
                <div style="margin-top:4px;font-size:12px;color:var(--text-muted);">$${h.totalPrice?.toLocaleString()} total</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function _renderFlights(apiResults, formData) {
    const flights = apiResults.flights?.outbound || [];
    return `
      <div class="tab-panel ${_activeTab === 'flights' ? 'active' : ''}" id="panel-flights">
        ${apiResults.flights?.isMock ? '<div style="font-size:12px;color:var(--text-muted);margin-bottom:16px;">📌 Estimated prices based on your route</div>' : ''}
        <div class="flights-list">
          ${flights.map(f => `
            <div class="flight-card">
              <div class="flight-row">
                <div>
                  <div class="flight-airline">✈ ${f.airline}</div>
                  <div style="font-size:11px;color:var(--text-muted);">${f.flightNumber}</div>
                </div>
                <div class="flight-time">${f.departure}</div>
                <div class="flight-arrow">
                  <div class="flight-line"></div>
                  <div class="flight-duration">${f.duration} • ${f.stops}</div>
                  <div class="flight-line"></div>
                </div>
                <div class="flight-time">${f.arrival}</div>
                <div>
                  <div class="flight-price">$${f.pricePerPerson}</div>
                  <div class="flight-class">${f.class}</div>
                  <div style="font-size:11px;color:var(--text-muted);">${f.available} seats</div>
                </div>
              </div>
              <div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">
                <div style="font-size:12px;color:var(--text-muted);">📅 ${Validator.formatDate(f.date)}</div>
                <div style="font-size:13px;font-weight:600;color:var(--text-secondary);">Total (${formData.adults + formData.children} travelers): <span style="color:var(--blue);">$${f.totalPrice?.toLocaleString()}</span></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function _renderBudget(aiResult, apiResults) {
    const b = aiResult.budget || {};
    const breakdown = b.breakdown || {};
    const total = b.total || 0;
    const geo = apiResults.geo || {};

    const categories = [
      { key: 'flights',    label: 'Flights',    icon: '✈️' },
      { key: 'hotels',     label: 'Hotels',     icon: '🏨' },
      { key: 'food',       label: 'Food',       icon: '🍽️' },
      { key: 'activities', label: 'Activities', icon: '🎯' },
      { key: 'transport',  label: 'Transport',  icon: '🚌' },
      { key: 'shopping',   label: 'Shopping',   icon: '🛍️' },
      { key: 'misc',       label: 'Misc',       icon: '📦' }
    ];

    return `
      <div class="tab-panel ${_activeTab === 'budget' ? 'active' : ''}" id="panel-budget">
        <div class="budget-layout">
          <div>
            <div class="budget-total-card">
              <div class="budget-total-label">Total Estimated Budget</div>
              <div class="budget-total-val">$${total.toLocaleString()}</div>
              <div style="font-size:13px;color:var(--text-secondary);">For ${AppState.getFormData().adults + AppState.getFormData().children} travelers</div>
            </div>
            ${(b.tips || []).length > 0 ? `
              <div style="margin-top:16px;">
                <div style="font-size:13px;font-weight:600;color:var(--text-secondary);margin-bottom:8px;">💡 Money-Saving Tips</div>
                ${b.tips.map(tip => `
                  <div style="font-size:13px;color:var(--text-secondary);padding:6px 0;border-bottom:1px solid var(--border);display:flex;gap:8px;align-items:flex-start;">
                    <span>✓</span><span>${tip}</span>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
          <div>
            <div class="summary-card" style="margin-bottom:0;">
              <div style="font-size:14px;font-weight:600;margin-bottom:12px;">Breakdown</div>
              <div class="budget-breakdown">
                ${categories.filter(c => breakdown[c.key]).map(c => `
                  <div class="budget-row">
                    <div class="cat">${c.icon} ${c.label}</div>
                    <div class="amt">$${(breakdown[c.key] || 0).toLocaleString()}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Info -->
        ${geo.currency || geo.language ? `
          <div class="quick-info-card">
            <div class="quick-info-title">🌍 Quick Info</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              ${[
                { icon: '💱', label: 'Currency', val: aiResult.quickInfo?.currency || geo.currency },
                { icon: '🗣️', label: 'Language', val: aiResult.quickInfo?.language || geo.language },
                { icon: '🕐', label: 'Timezone', val: aiResult.quickInfo?.timezone || geo.timezone },
                { icon: '⚡', label: 'Voltage', val: aiResult.quickInfo?.voltage || '230V' },
                { icon: '🤝', label: 'Tipping', val: aiResult.quickInfo?.tipping || 'Check locally' },
                { icon: '🆘', label: 'Emergency', val: aiResult.quickInfo?.emergency || '112' }
              ].filter(r => r.val).map(r => `
                <div class="info-row">
                  <span class="icon">${r.icon}</span>
                  <span class="info-label">${r.label}</span>
                  <span class="info-val">${r.val}</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function _renderPacking(aiResult) {
    const list = aiResult.packingList || {};
    const cats = [
      { key: 'clothing',   label: '👕 Clothing',   items: list.clothing || [] },
      { key: 'documents',  label: '📄 Documents',  items: list.documents || [] },
      { key: 'electronics',label: '📱 Electronics', items: list.electronics || [] },
      { key: 'toiletries', label: '🧴 Toiletries',  items: list.toiletries || [] },
      { key: 'other',      label: '📦 Other',       items: list.other || [] }
    ].filter(c => c.items.length > 0);

    return `
      <div class="tab-panel ${_activeTab === 'packing' ? 'active' : ''}" id="panel-packing">
        <div style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;">
          <div style="font-size:14px;color:var(--text-secondary);">Check items as you pack them!</div>
          <button style="background:none;border:1px solid var(--border);border-radius:var(--radius-sm);padding:6px 12px;font-size:12px;cursor:pointer;color:var(--text-secondary);" onclick="document.querySelectorAll('.packing-item input').forEach(c=>c.checked=false);document.querySelectorAll('.packing-item').forEach(i=>i.classList.remove('checked'));">Reset All</button>
        </div>
        <div class="packing-grid">
          ${cats.map(cat => `
            <div class="packing-cat">
              <div class="packing-cat-title">${cat.label}</div>
              ${cat.items.map((item, i) => `
                <div class="packing-item" id="pack-${cat.key}-${i}">
                  <input type="checkbox" id="chk-${cat.key}-${i}" data-parent="pack-${cat.key}-${i}" />
                  <label for="chk-${cat.key}-${i}">${item}</label>
                </div>
              `).join('')}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function _renderWarnings(aiResult) {
    const warnings = aiResult.warnings || [];
    const phrases = aiResult.localPhrases || [];

    return `
      <div class="tab-panel ${_activeTab === 'warnings' ? 'active' : ''}" id="panel-warnings">
        ${warnings.length > 0 ? `
          <div style="font-size:14px;font-weight:600;margin-bottom:12px;">⚠️ Important Notices</div>
          <div class="warnings-list">
            ${warnings.map(w => `
              <div class="warning-item ${w.type === 'danger' ? 'danger' : w.type === 'info' ? 'info' : ''}">
                <div class="warning-icon">${w.type === 'danger' ? '🚨' : w.type === 'info' ? 'ℹ️' : '⚠️'}</div>
                <div class="warning-body">
                  <div class="warning-title">${w.title}</div>
                  <div class="warning-desc">${w.description}</div>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${phrases.length > 0 ? `
          <div style="margin-top:24px;">
            <div style="font-size:14px;font-weight:600;margin-bottom:12px;">🗣️ Useful Local Phrases</div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${phrases.map(p => `
                <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-md);padding:12px 16px;display:flex;justify-content:space-between;align-items:center;">
                  <div style="font-size:14px;font-weight:500;color:var(--text-primary);">${p.phrase}</div>
                  <div style="text-align:right;">
                    <div style="font-size:14px;font-weight:600;color:var(--blue);">${p.translation}</div>
                    <div style="font-size:12px;color:var(--text-muted);">${p.pronunciation}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  

  function _bindTabEvents() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        _activeTab = tab;
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const panel = document.getElementById(`panel-${tab}`);
        if (panel) panel.classList.add('active');
      });
    });
  }

  function _bindDayNav(aiResult) {
    const dayNav = document.getElementById('day-nav');
    const dayContent = document.getElementById('day-content');
    if (!dayNav || !dayContent) return;

    dayNav.querySelectorAll('.day-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.day);
        _activeDay = idx;
        dayNav.querySelectorAll('.day-nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const day = aiResult.dailyPlan?.[idx];
        if (day) {
          dayContent.innerHTML = _renderDayActivities(day);
          dayContent.classList.add('fade-in');
        }
      });
    });
  }

  function _bindSave(formData, aiResult) {
    const btn = document.getElementById('save-trip-btn');
    if (!btn) return;
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      btn.textContent = '💾 Saving...';
      try {
        await Storage.saveTrip(formData, aiResult);
        btn.textContent = '✓ Saved!';
        btn.style.background = 'rgba(22,163,74,0.3)';
        showToast('Trip saved successfully! 🎉');
      } catch (e) {
        btn.textContent = '♥ Save Trip';
        btn.disabled = false;
        showToast('Could not save. Please try again.');
      }
    });
  }

  function _bindPackingChecks() {
    document.querySelectorAll('.packing-item input[type="checkbox"]').forEach(chk => {
      chk.addEventListener('change', () => {
        const parent = document.getElementById(chk.dataset.parent);
        if (parent) parent.classList.toggle('checked', chk.checked);
      });
    });
  }

  

  function capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
  }

  return { render };
})();
