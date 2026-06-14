
const WeatherService = (() => {

  async function getCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      return {
        lat: data.results[0].latitude,
        lon: data.results[0].longitude,
        name: data.results[0].name,
        country: data.results[0].country
      };
    }
    return null;
  }

  async function getWeather(lat, lon, startDate, endDate) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max&timezone=auto&start_date=${startDate}&end_date=${endDate}`;
    const res = await fetch(url);
    return await res.json();
  }

  function parseWeatherCode(code) {
    if (code === 0) return { icon: '☀️', desc: 'Clear sky' };
    if (code <= 3) return { icon: '⛅', desc: 'Partly cloudy' };
    if (code <= 49) return { icon: '🌫️', desc: 'Foggy' };
    if (code <= 69) return { icon: '🌧️', desc: 'Rainy' };
    if (code <= 79) return { icon: '❄️', desc: 'Snowy' };
    if (code <= 82) return { icon: '🌦️', desc: 'Showers' };
    if (code <= 99) return { icon: '⛈️', desc: 'Thunderstorm' };
    return { icon: '🌡️', desc: 'Variable' };
  }

  function formatWeatherData(raw, coords) {
    if (!raw || !raw.daily) return null;
    const { time, temperature_2m_max, temperature_2m_min, weathercode, precipitation_probability_max } = raw.daily;

    const days = time.map((date, i) => {
      const weather = parseWeatherCode(weathercode[i]);
      return {
        date,
        dayName: new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
        high: Math.round(temperature_2m_max[i]),
        low: Math.round(temperature_2m_min[i]),
        icon: weather.icon,
        description: weather.desc,
        rainChance: precipitation_probability_max[i] || 0
      };
    });

    const avgHigh = Math.round(days.reduce((s, d) => s + d.high, 0) / days.length);
    const avgLow = Math.round(days.reduce((s, d) => s + d.low, 0) / days.length);

    return {
      location: coords?.name || 'Destination',
      country: coords?.country || '',
      avgHigh,
      avgLow,
      currentTemp: days[0]?.high || avgHigh,
      currentCondition: days[0]?.description || 'Pleasant',
      currentIcon: days[0]?.icon || '☀️',
      days: days.slice(0, 7)
    };
  }

  function getMockWeather(destination) {
    const dest = destination.toLowerCase();
    let baseTemp = 22;
    let icon = '☀️';
    let condition = 'Sunny';

    if (dest.includes('paris') || dest.includes('london')) { baseTemp = 18; icon = '⛅'; condition = 'Partly Cloudy'; }
    else if (dest.includes('dubai') || dest.includes('cairo') || dest.includes('egypt')) { baseTemp = 35; icon = '☀️'; condition = 'Hot & Sunny'; }
    else if (dest.includes('japan') || dest.includes('tokyo')) { baseTemp = 20; icon = '🌸'; condition = 'Pleasant'; }
    else if (dest.includes('bali') || dest.includes('maldives')) { baseTemp = 29; icon = '🌴'; condition = 'Tropical Warm'; }
    else if (dest.includes('new york') || dest.includes('usa')) { baseTemp = 20; icon = '⛅'; condition = 'Partly Cloudy'; }

    const days = ['MON','TUE','WED','THU','FRI','SAT','SUN'].map((day, i) => ({
      dayName: day,
      high: baseTemp + Math.floor(Math.random() * 4) - 1,
      low: baseTemp - 6 + Math.floor(Math.random() * 3),
      icon: i === 2 ? '🌧️' : icon,
      description: i === 2 ? 'Light Rain' : condition,
      rainChance: i === 2 ? 60 : 10,
      date: new Date(Date.now() + i * 86400000).toISOString().split('T')[0]
    }));

    return {
      location: destination,
      country: 'World',
      avgHigh: baseTemp + 2,
      avgLow: baseTemp - 5,
      currentTemp: baseTemp,
      currentCondition: condition,
      currentIcon: icon,
      days,
      isMock: true
    };
  }

  async function fetchWeather(destination, startDate, endDate) {
    try {
      const coords = await getCoordinates(destination);
      if (!coords) throw new Error('City not found');

      const raw = await getWeather(coords.lat, coords.lon, startDate, endDate);
      const formatted = formatWeatherData(raw, coords);
      if (!formatted) throw new Error('Weather data unavailable');

      return formatted;
    } catch (err) {
      console.warn('Weather API fallback to mock:', err.message);
      return getMockWeather(destination);
    }
  }

  return { fetchWeather };
})();
