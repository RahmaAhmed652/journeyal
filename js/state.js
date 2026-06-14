

const AppState = (() => {
  let _state = {
    currentStep: 1,          // 1, 2, or 3
    formData: {
      destination: '',
      startDate: '',
      endDate: '',
      adults: 2,
      children: 1,
      budget: 'medium',
      customBudget: '',
      interests: [],
      hotelRating: '4stars',
      flightClass: 'economy',
      weatherPref: 'warm',
      tripPace: 'balanced',
      notes: ''
    },
    apiResults: {
      weather: null,
      geo: null,
      flights: null,
      hotels: null
    },
    aiResult: null,               
    savedTrips: [],           
    isLoading: false,
    loadingTasks: []
  };

  const _observers = new Map();

  function subscribe(event, callback) {
    if (!_observers.has(event)) {
      _observers.set(event, []);
    }
    _observers.get(event).push(callback);
    return () => {
      const cbs = _observers.get(event);
      const idx = cbs.indexOf(callback);
      if (idx > -1) cbs.splice(idx, 1);
    };
  }

  function _notify(event, data) {
    if (_observers.has(event)) {
      _observers.get(event).forEach(cb => cb(data));
    }
    if (_observers.has('any')) {
      _observers.get('any').forEach(cb => cb({ event, data }));
    }
  }

  function setState(patch) {
    const prev = { ..._state };
    _state = { ..._state, ...patch };
    _notify('stateChange', { prev, current: _state });
  }

  function setStep(step) {
    _state.currentStep = step;
    _notify('stepChange', step);
    _notify('stateChange', _state);
  }

  function updateFormData(patch) {
    _state.formData = { ..._state.formData, ...patch };
    _notify('formChange', _state.formData);
  }

  function setApiResult(key, value) {
    _state.apiResults[key] = value;
    _notify('apiResult', { key, value });
  }

  function setAiResult(result) {
    _state.aiResult = result;
    _notify('aiResult', result);
  }

  function setLoadingTask(taskId, status) {
    const tasks = _state.loadingTasks;
    const idx = tasks.findIndex(t => t.id === taskId);
    if (idx > -1) {
      tasks[idx].status = status;
    }
    _notify('taskUpdate', { taskId, status });
  }

  function initLoadingTasks(tasks) {
    _state.loadingTasks = tasks;
    _notify('tasksInit', tasks);
  }

  function getState() { return { ..._state }; }
  function getFormData() { return { ..._state.formData }; }
  function getApiResults() { return { ..._state.apiResults }; }
  function getAiResult() { return _state.aiResult; }
  function getCurrentStep() { return _state.currentStep; }

  return {
    subscribe,
    setState,
    setStep,
    updateFormData,
    setApiResult,
    setAiResult,
    setLoadingTask,
    initLoadingTasks,
    getState,
    getFormData,
    getApiResults,
    getAiResult,
    getCurrentStep
  };
})();
