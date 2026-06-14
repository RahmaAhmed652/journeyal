

const HotelsService = (() => {

  const HOTEL_TYPES = {
    luxury: [
      { suffix: 'Palace', stars: 5, emoji: '🏰', type: 'Luxury Palace', multiplier: 3.5 },
      { suffix: 'Grand', stars: 5, emoji: '🌟', type: 'Grand Hotel', multiplier: 3.0 },
      { suffix: 'Royal Suites', stars: 5, emoji: '👑', type: 'Boutique Luxury', multiplier: 2.8 }
    ],
    medium: [
      { suffix: 'Hotel', stars: 4, emoji: '🏨', type: 'Boutique Hotel', multiplier: 1.0 },
      { suffix: 'Plaza', stars: 4, emoji: '🏢', type: 'City Hotel', multiplier: 1.1 },
      { suffix: 'Inn & Suites', stars: 3, emoji: '🏩', type: 'Comfortable Inn', multiplier: 0.85 }
    ],
    low: [
      { suffix: 'Hostel', stars: 2, emoji: '🛏️', type: 'Budget Hostel', multiplier: 0.3 },
      { suffix: 'Guesthouse', stars: 2, emoji: '🏠', type: 'Guesthouse', multiplier: 0.35 },
      { suffix: 'Budget Inn', stars: 2, emoji: '💤', type: 'Budget Hotel', multiplier: 0.4 }
    ]
  };

  const BASE_PRICES = {
    paris: 180, london: 170, dubai: 200, cairo: 80,
    tokyo: 150, 'new york': 220, bali: 100, rome: 160,
    barcelona: 140, amsterdam: 160, maldives: 400
  };

  const NEIGHBORHOODS = {
    paris: ['Le Marais', 'Saint-Germain', 'Montmartre', 'Champs-Élysées'],
    london: ['Kensington', 'Covent Garden', 'Mayfair', 'South Bank'],
    dubai: ['Downtown', 'JBR Beach', 'Deira', 'Business Bay'],
    cairo: ['Zamalek', 'Downtown', 'Giza', 'Maadi'],
    tokyo: ['Shinjuku', 'Shibuya', 'Ginza', 'Asakusa'],
    default: ['City Center', 'Old Town', 'Beach Area', 'Historic District']
  };

  const HOTEL_CHAINS = {
    luxury: ['Four Seasons', 'Ritz-Carlton', 'Waldorf Astoria', 'Mandarin Oriental'],
    medium: ['Marriott', 'Hilton', 'Hyatt', 'Le Méridien'],
    low: ['Ibis', 'Premier Inn', 'Holiday Inn Express', 'Novotel']
  };

  function getBase(destination) {
    const key = Object.keys(BASE_PRICES).find(k => destination.toLowerCase().includes(k));
    return key ? BASE_PRICES[key] : 130;
  }

  function getNeighborhoods(destination) {
    const key = Object.keys(NEIGHBORHOODS).find(k => destination.toLowerCase().includes(k));
    return key ? NEIGHBORHOODS[key] : NEIGHBORHOODS.default;
  }

  function generateRating() {
    return (3.8 + Math.random() * 1.1).toFixed(1);
  }

  function generateReviews() {
    return (Math.floor(Math.random() * 2000) + 200).toLocaleString();
  }

  function generateHotels(destination, budget, nights) {
    const basePrice = getBase(destination);
    const tier = budget === 'luxury' ? 'luxury' : budget === 'medium' ? 'medium' : 'low';
    const types = HOTEL_TYPES[tier];
    const chains = HOTEL_CHAINS[tier];
    const hoods = getNeighborhoods(destination);

    return types.map((t, i) => {
      const chain = chains[i % chains.length];
      const hood = hoods[i % hoods.length];
      const pricePerNight = Math.round(basePrice * t.multiplier * (0.9 + Math.random() * 0.2));
      const totalPrice = pricePerNight * nights;

      return {
        id: `hotel_${i + 1}`,
        name: `${chain} ${destination.split(' ')[0]} ${t.suffix}`,
        chain,
        stars: t.stars,
        emoji: t.emoji,
        type: t.type,
        neighborhood: hood,
        rating: generateRating(),
        reviews: generateReviews(),
        pricePerNight,
        totalPrice,
        amenities: getAmenities(tier),
        breakfastIncluded: tier !== 'low',
        cancellable: true,
        available: true
      };
    });
  }

  function getAmenities(tier) {
    const base = ['WiFi', 'Air Conditioning', '24hr Reception'];
    const medium = [...base, 'Restaurant', 'Gym', 'Concierge'];
    const luxury = [...medium, 'Spa', 'Pool', 'Butler Service', 'Room Service'];
    return tier === 'luxury' ? luxury : tier === 'medium' ? medium : base;
  }

  async function fetchHotels(destination, startDate, endDate, budget) {
    await new Promise(r => setTimeout(r, 600 + Math.random() * 400));

    const nights = Math.ceil((new Date(endDate) - new Date(startDate)) / 86400000);
    const hotels = generateHotels(destination, budget, nights);

    return {
      hotels,
      nights,
      destination,
      isMock: true,
      source: 'Mock Adapter — replace with Booking.com/Hotels.com API in production'
    };
  }

  return { fetchHotels };
})();
