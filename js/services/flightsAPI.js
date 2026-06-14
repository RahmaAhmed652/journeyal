

const FlightsService = (() => {

  const AIRLINES = {
    economy: [
      { name: 'EasyJet', code: 'EZY', baseMultiplier: 0.7 },
      { name: 'Ryanair', code: 'RYR', baseMultiplier: 0.6 },
      { name: 'Air Arabia', code: 'G9', baseMultiplier: 0.65 },
      { name: 'FlyDubai', code: 'FZ', baseMultiplier: 0.75 }
    ],
    business: [
      { name: 'Emirates', code: 'EK', baseMultiplier: 2.8 },
      { name: 'Qatar Airways', code: 'QR', baseMultiplier: 2.6 },
      { name: 'Turkish Airlines', code: 'TK', baseMultiplier: 2.2 },
      { name: 'Air France', code: 'AF', baseMultiplier: 2.4 }
    ],
    first: [
      { name: 'Emirates', code: 'EK', baseMultiplier: 5.5 },
      { name: 'Qatar Airways', code: 'QR', baseMultiplier: 5.2 },
      { name: 'Singapore Airlines', code: 'SQ', baseMultiplier: 5.0 }
    ]
  };

  const BASE_PRICES = {
    paris: 350, london: 300, dubai: 450, cairo: 280,
    tokyo: 800, 'new york': 650, bali: 700, rome: 380,
    barcelona: 320, amsterdam: 310
  };

  function getBasePrice(destination) {
    const key = Object.keys(BASE_PRICES).find(k => destination.toLowerCase().includes(k));
    return key ? BASE_PRICES[key] : 400;
  }

  function generateFlightNumber(code) {
    return code + Math.floor(Math.random() * 9000 + 1000);
  }

  function randomTime() {
    const hours = ['06', '08', '10', '12', '14', '16', '18', '20', '22'];
    const mins = ['00', '15', '30', '45'];
    const h = hours[Math.floor(Math.random() * hours.length)];
    const m = mins[Math.floor(Math.random() * mins.length)];
    return `${h}:${m}`;
  }

  function addHours(time, hours) {
    const [h, m] = time.split(':').map(Number);
    const total = h * 60 + m + hours * 60;
    const newH = Math.floor(total / 60) % 24;
    const newM = total % 60;
    return `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
  }

  function generateMockFlights(destination, startDate, budget, adults) {
    const basePrice = getBasePrice(destination);
    const classKey = budget === 'luxury' ? 'first' : budget === 'medium' ? 'business' : 'economy';
    const flightClass = budget === 'luxury' ? 'First Class' : budget === 'medium' ? 'Business' : 'Economy';
    const airlines = [...AIRLINES[classKey]].sort(() => Math.random() - 0.5).slice(0, 3);

    return airlines.map(airline => {
      const departureTime = randomTime();
      const duration = 2 + Math.floor(Math.random() * 8); // 2-10 hours
      const arrivalTime = addHours(departureTime, duration);
      const pricePerPerson = Math.round(basePrice * airline.baseMultiplier * (0.9 + Math.random() * 0.2));
      const totalPrice = pricePerPerson * adults;

      return {
        flightNumber: generateFlightNumber(airline.code),
        airline: airline.name,
        airlineCode: airline.code,
        departure: departureTime,
        arrival: arrivalTime,
        duration: `${duration}h ${Math.floor(Math.random() * 60)}m`,
        stops: duration > 6 ? '1 stop' : 'Direct',
        class: flightClass,
        pricePerPerson,
        totalPrice,
        date: startDate,
        available: Math.floor(Math.random() * 8) + 2
      };
    }).sort((a, b) => a.pricePerPerson - b.pricePerPerson);
  }

  async function fetchFlights(destination, startDate, budget, adults) {
    await new Promise(r => setTimeout(r, 800 + Math.random() * 600));
    return {
      outbound: generateMockFlights(destination, startDate, budget, adults),
      isMock: true,
      source: 'Mock Adapter — replace with Amadeus/Kiwi API in production'
    };
  }

  return { fetchFlights };
})();
