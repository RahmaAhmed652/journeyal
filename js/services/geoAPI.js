

const GeoService = (() => {

  async function fetchGeoData(destination) {
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1&language=en&format=json`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.results && data.results.length > 0) {
        const r = data.results[0];
        return {
          name: r.name,
          country: r.country,
          countryCode: r.country_code,
          latitude: r.latitude,
          longitude: r.longitude,
          timezone: r.timezone,
          population: r.population,
          mapUrl: `https://www.openstreetmap.org/#map=12/${r.latitude}/${r.longitude}`,
          staticMapUrl: `https://www.openstreetmap.org/export/embed.html?bbox=${r.longitude - 0.1},${r.latitude - 0.1},${r.longitude + 0.1},${r.latitude + 0.1}&layer=mapnik&marker=${r.latitude},${r.longitude}`
        };
      }

      throw new Error('Location not found');
    } catch (err) {
      console.warn('Geo API fallback:', err.message);
      return getMockGeo(destination);
    }
  }

  function getMockGeo(destination) {
    const locations = {
      'paris': { name: 'Paris', country: 'France', countryCode: 'FR', latitude: 48.8566, longitude: 2.3522, timezone: 'Europe/Paris', currency: 'EUR', language: 'French', voltage: '230V' },
      'london': { name: 'London', country: 'United Kingdom', countryCode: 'GB', latitude: 51.5074, longitude: -0.1278, timezone: 'Europe/London', currency: 'GBP', language: 'English', voltage: '230V' },
      'dubai': { name: 'Dubai', country: 'UAE', countryCode: 'AE', latitude: 25.2048, longitude: 55.2708, timezone: 'Asia/Dubai', currency: 'AED', language: 'Arabic', voltage: '220V' },
      'cairo': { name: 'Cairo', country: 'Egypt', countryCode: 'EG', latitude: 30.0444, longitude: 31.2357, timezone: 'Africa/Cairo', currency: 'EGP', language: 'Arabic', voltage: '220V' },
      'tokyo': { name: 'Tokyo', country: 'Japan', countryCode: 'JP', latitude: 35.6762, longitude: 139.6503, timezone: 'Asia/Tokyo', currency: 'JPY', language: 'Japanese', voltage: '100V' },
      'new york': { name: 'New York', country: 'USA', countryCode: 'US', latitude: 40.7128, longitude: -74.0060, timezone: 'America/New_York', currency: 'USD', language: 'English', voltage: '120V' },
      'bali': { name: 'Bali', country: 'Indonesia', countryCode: 'ID', latitude: -8.3405, longitude: 115.0920, timezone: 'Asia/Makassar', currency: 'IDR', language: 'Indonesian', voltage: '230V' },
    };

    const key = Object.keys(locations).find(k => destination.toLowerCase().includes(k));
    const geo = key ? locations[key] : {
      name: destination,
      country: 'World',
      countryCode: 'WW',
      latitude: 0,
      longitude: 0,
      timezone: 'UTC',
      currency: 'USD',
      language: 'English',
      voltage: '230V'
    };

    return {
      ...geo,
      mapUrl: `https://www.openstreetmap.org/#map=12/${geo.latitude}/${geo.longitude}`,
      staticMapUrl: `https://www.openstreetmap.org/export/embed.html?bbox=${geo.longitude - 0.1},${geo.latitude - 0.1},${geo.longitude + 0.1},${geo.latitude + 0.1}&layer=mapnik&marker=${geo.latitude},${geo.longitude}`,
      isMock: !key
    };
  }

  return { fetchGeoData };
})();
