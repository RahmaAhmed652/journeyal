

const Step2Component = (() => {

  const TASKS = [
    { id: 'weather', icon: '🌤️', name: 'Fetching weather data', desc: 'Getting forecast for your dates' },
    { id: 'geo',     icon: '📍', name: 'Getting location details', desc: 'Map, coordinates & local info' },
    { id: 'flights', icon: '✈️', name: 'Finding best flights', desc: 'Searching for available flights' },
    { id: 'hotels',  icon: '🏨', name: 'Finding top hotels', desc: 'Best hotels for your stay' },
    { id: 'ai',      icon: '🤖', name: 'Crafting your AI plan', desc: 'This may take a few seconds...' }
  ];

  function render(container) {
    container.innerHTML = `
      <div class="step2-wrap fade-in">
        <div class="loading-illustration">
          <span class="illus-plane">✈️</span>
        </div>
        <h2 class="loading-title">Creating your perfect trip...</h2>
        <p class="loading-sub">Please wait while we gather information<br>and our AI builds your personalized plan.</p>

        <div class="loading-tasks" id="tasks-list">
          ${TASKS.map(t => `
            <div class="task-item pending" id="task-${t.id}">
              <div class="task-icon">${t.icon}</div>
              <div class="task-info">
                <div class="task-name">${t.name}</div>
                <div class="task-desc">${t.desc}</div>
              </div>
              <div class="task-status" id="status-${t.id}">Waiting...</div>
            </div>
          `).join('')}
        </div>

        <div class="loading-tip">
          💡 <strong>Tip:</strong> AI is creating a personalized plan based on your preferences, budget, and real-time data.
        </div>
      </div>
    `;

    _runAPIs();
  }

  function _setTaskStatus(id, status) {
    const taskEl = document.getElementById(`task-${id}`);
    const statusEl = document.getElementById(`status-${id}`);
    if (!taskEl || !statusEl) return;

    taskEl.className = `task-item ${status}`;

    if (status === 'running') {
      statusEl.innerHTML = '<span class="spinner"></span> In Progress';
    } else if (status === 'done') {
      statusEl.innerHTML = '✓ Completed';
    } else if (status === 'error') {
      statusEl.innerHTML = '⚠ Used fallback';
    }
  }

  async function _runAPIs() {
    const formData = AppState.getFormData();

    try {
      _setTaskStatus('weather', 'running');
      _setTaskStatus('geo', 'running');

      const [weatherResult, geoResult] = await Promise.all([
        WeatherService.fetchWeather(formData.destination, formData.startDate, formData.endDate)
          .then(r => { _setTaskStatus('weather', 'done'); return r; })
          .catch(() => { _setTaskStatus('weather', 'error'); return null; }),

        GeoService.fetchGeoData(formData.destination)
          .then(r => { _setTaskStatus('geo', 'done'); return r; })
          .catch(() => { _setTaskStatus('geo', 'error'); return null; })
      ]);

      AppState.setApiResult('weather', weatherResult);
      AppState.setApiResult('geo', geoResult);

      _setTaskStatus('flights', 'running');
      _setTaskStatus('hotels', 'running');

      const adults = parseInt(formData.adults) || 1;
      const nights = Validator.daysBetween(formData.startDate, formData.endDate) || 3;

      const [flightsResult, hotelsResult] = await Promise.all([
        FlightsService.fetchFlights(formData.destination, formData.startDate, formData.budget, adults)
          .then(r => { _setTaskStatus('flights', 'done'); return r; })
          .catch(() => { _setTaskStatus('flights', 'error'); return null; }),

        HotelsService.fetchHotels(formData.destination, formData.startDate, formData.endDate, formData.budget)
          .then(r => { _setTaskStatus('hotels', 'done'); return r; })
          .catch(() => { _setTaskStatus('hotels', 'error'); return null; })
      ]);

      AppState.setApiResult('flights', flightsResult);
      AppState.setApiResult('hotels', hotelsResult);

      _setTaskStatus('ai', 'running');

      const apiResults = AppState.getApiResults();
      const aiResult = await AIService.generateTravelPlan(formData, apiResults);
      AppState.setAiResult(aiResult);
      _setTaskStatus('ai', 'done');

      await new Promise(r => setTimeout(r, 600));

      Router.goTo(3);

    } catch (err) {
      console.error('Critical error in API pipeline:', err);
      _setTaskStatus('ai', 'error');
      await new Promise(r => setTimeout(r, 800));
      Router.goTo(3);
    }
  }

  return { render };
})();
