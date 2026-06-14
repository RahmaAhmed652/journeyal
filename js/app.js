
function showToast(message, duration = 3000) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}


const Theme = (() => {
  const KEY = 'journeyai_theme';

  function init() {
    const saved = localStorage.getItem(KEY) || 'light';
    apply(saved);

    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        apply(current === 'light' ? 'dark' : 'light');
      });
    }
  }

  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(KEY, theme);
    const btn = document.getElementById('themeToggle');
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  return { init };
})();


function initSavedTripsBtn() {
  const trips = Storage.getSavedTrips();
  if (trips.length === 0) return;

  const btn = document.createElement('button');
  btn.className = 'saved-trips-btn';
  btn.innerHTML = `🗺️ Saved Trips <span class="saved-count">${trips.length}</span>`;
  btn.addEventListener('click', showSavedTrips);
  document.body.appendChild(btn);
}

function showSavedTrips() {
  const trips = Storage.getSavedTrips();
  if (trips.length === 0) {
    showToast('No saved trips yet.');
    return;
  }

     
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:200;
    display:flex;align-items:center;justify-content:center;padding:24px;
  `;

  overlay.innerHTML = `
    <div style="background:var(--bg-card);border-radius:var(--radius-xl);padding:28px;max-width:500px;width:100%;max-height:80vh;overflow-y:auto;box-shadow:var(--shadow-lg);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
        <h2 style="font-size:18px;font-weight:700;color:var(--text-primary);">🗺️ Saved Trips</h2>
        <button id="close-saved" style="background:var(--bg-hover);border:none;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:16px;color:var(--text-secondary);">✕</button>
      </div>
      ${trips.map(t => `
        <div style="background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-md);padding:16px;margin-bottom:12px;">
          <div style="font-size:15px;font-weight:600;color:var(--text-primary);margin-bottom:4px;">✈️ ${t.destination}</div>
          <div style="font-size:13px;color:var(--text-muted);">
            📅 ${Validator.formatDate(t.startDate)} – ${Validator.formatDate(t.endDate)} •
            👥 ${t.travelers} travelers • 💰 ${t.budget}
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">Saved ${new Date(t.savedAt).toLocaleDateString()}</div>
        </div>
      `).join('')}
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.querySelector('#close-saved').addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
}

document.addEventListener('DOMContentLoaded', () => {
  Theme.init();
  Router.init();
  initSavedTripsBtn();

  console.log('%c✈️ JourneyAI Loaded', 'color:#2563EB;font-size:16px;font-weight:700;');
  console.log('%cPure JS SPA | Observer Pattern | Promise.all | IndexedDB', 'color:#64748B;font-size:12px;');
});
