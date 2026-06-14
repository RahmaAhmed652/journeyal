

const Storage = (() => {
  const LS_KEY = 'journeyai_trips';
  const DB_NAME = 'JourneyAIDB';
  const DB_VERSION = 1;
  const STORE_NAME = 'trips';

  let _db = null;

 

  function saveToLS(trip) {
    try {
      const trips = getAllFromLS();
      const idx = trips.findIndex(t => t.id === trip.id);
      if (idx > -1) {
        trips[idx] = trip;
      } else {
        trips.unshift(trip);   
      }
      localStorage.setItem(LS_KEY, JSON.stringify(trips));
      return true;
    } catch (e) {
      console.error('LocalStorage save error:', e);
      return false;
    }
  }

  function getAllFromLS() {
    try {
      return JSON.parse(localStorage.getItem(LS_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function deleteFromLS(id) {
    try {
      const trips = getAllFromLS().filter(t => t.id !== id);
      localStorage.setItem(LS_KEY, JSON.stringify(trips));
      return true;
    } catch {
      return false;
    }
  }

 

  function openDB() {
    return new Promise((resolve, reject) => {
      if (_db) return resolve(_db);

      const req = indexedDB.open(DB_NAME, DB_VERSION);

      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('destination', 'destination', { unique: false });
          store.createIndex('savedAt', 'savedAt', { unique: false });
        }
      };

      req.onsuccess = (e) => {
        _db = e.target.result;
        resolve(_db);
      };

      req.onerror = () => reject(req.error);
    });
  }

  async function saveFullTrip(tripData) {
    try {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(tripData);
        req.onsuccess = () => resolve(true);
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      console.error('IndexedDB save error:', e);
      return false;
    }
  }

  async function getFullTrip(id) {
    try {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      return null;
    }
  }

  async function getAllTripsFromDB() {
    try {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return [];
    }
  }

  
  async function saveTrip(formData, aiResult) {
    const id = 'trip_' + Date.now();
    const tripMeta = {
      id,
      destination: formData.destination,
      startDate: formData.startDate,
      endDate: formData.endDate,
      travelers: formData.adults + formData.children,
      budget: formData.budget,
      savedAt: new Date().toISOString(),
      summary: aiResult?.summary?.substring(0, 100) + '...'
    };

    const tripFull = {
      ...tripMeta,
      formData,
      aiResult
    };

    saveToLS(tripMeta);
    await saveFullTrip(tripFull);
    return id;
  }

  function getSavedTrips() {
    return getAllFromLS();
  }

  async function loadTrip(id) {
    return await getFullTrip(id);
  }

  function deleteTrip(id) {
    deleteFromLS(id);
    openDB().then(db => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
    }).catch(() => {});
  }

  return {
    saveTrip,
    getSavedTrips,
    loadTrip,
    deleteTrip
  };
})();
