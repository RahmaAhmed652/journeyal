

const AIService = (() => {

  function buildPrompt(tripPayload) {
    return `You are an expert travel planner. Create a detailed, personalized travel plan based on the following trip data.

Trip Data:
${JSON.stringify(tripPayload, null, 2)}

Return a JSON object with EXACTLY this structure (no extra text, just valid JSON):
{
  "summary": "A 2-3 sentence overview of the trip highlighting the main experiences",
  "destination": "Full destination name with country flag emoji",
  "highlights": ["highlight 1", "highlight 2", "highlight 3"],
  "dailyPlan": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "title": "Day theme title",
      "activities": [
        {
          "time": "09:00 AM",
          "name": "Activity name",
          "description": "2-3 sentence description",
          "emoji": "relevant emoji",
          "type": "sightseeing|food|activity|rest|transport"
        }
      ]
    }
  ],
  "budget": {
    "total": 0,
    "currency": "USD",
    "breakdown": {
      "flights": 0,
      "hotels": 0,
      "food": 0,
      "activities": 0,
      "transport": 0,
      "shopping": 0,
      "misc": 0
    },
    "tips": ["money saving tip 1", "tip 2"]
  },
  "bestPlaces": [
    {
      "name": "Place name",
      "type": "Museum|Beach|Restaurant|Landmark|Park|Market",
      "emoji": "🏛️",
      "description": "One line description",
      "mustSee": true
    }
  ],
  "packingList": {
    "clothing": ["item1", "item2"],
    "documents": ["Passport", "Travel insurance", "Hotel bookings"],
    "electronics": ["item1"],
    "toiletries": ["item1"],
    "other": ["item1"]
  },
  "quickInfo": {
    "currency": "EUR",
    "language": "French",
    "timezone": "CET (UTC+1)",
    "voltage": "230V / Type C",
    "tipping": "5-10% in restaurants",
    "emergency": "112"
  },
  "warnings": [
    {
      "type": "info|warning|danger",
      "title": "Warning title",
      "description": "Warning description"
    }
  ],
  "localPhrases": [
    {"phrase": "Hello", "translation": "Bonjour", "pronunciation": "bohn-ZHOOR"}
  ]
}

IMPORTANT:
- Generate ${tripPayload.dates ? Math.ceil((new Date(tripPayload.dates.to) - new Date(tripPayload.dates.from)) / 86400000) : 5} days of detailed activities
- Make budget numbers realistic and consistent with the "${tripPayload.budget}" budget level
- If weather data is available, mention it in relevant day activities
- Tailor activities to interests: ${tripPayload.interests?.join(', ')}
- Include 6-8 best places
- Packing list should reflect the weather and activities`;
  }

  async function generateTravelPlan(formData, apiResults) {
    const tripPayload = {
      destination: formData.destination,
      dates: {
        from: formData.startDate,
        to: formData.endDate
      },
      travelers: {
        adults: formData.adults,
        children: formData.children,
        total: parseInt(formData.adults) + parseInt(formData.children)
      },
      budget: formData.budget,
      customBudget: formData.customBudget || null,
      interests: formData.interests,
      preferences: {
        hotelRating: formData.hotelRating,
        flightClass: formData.flightClass,
        weatherPref: formData.weatherPref,
        tripPace: formData.tripPace
      },
      notes: formData.notes,
      weather: apiResults.weather,
      location: apiResults.geo,
      hotels: apiResults.hotels,
      flights: apiResults.flights
    };

    const prompt = buildPrompt(tripPayload);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4000,
          messages: [
            { role: 'user', content: prompt }
          ]
        })
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error?.message || `API Error: ${response.status}`);
      }

      const data = await response.json();
      const text = data.content?.[0]?.text || '';

        
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('Invalid AI response format');

      const result = JSON.parse(jsonMatch[0]);
      return result;

    } catch (err) {
      console.error('AI API error:', err);
      return generateMockAIResult(formData, apiResults);
    }
  }

  function generateMockAIResult(formData, apiResults) {
    const days = Math.ceil((new Date(formData.endDate) - new Date(formData.startDate)) / 86400000) || 5;
    const dest = formData.destination || 'Your Destination';
    const isLuxury = formData.budget === 'luxury';
    const isLow = formData.budget === 'low';

    const dailyPlan = Array.from({ length: Math.min(days, 7) }, (_, i) => {
      const date = new Date(formData.startDate || Date.now());
      date.setDate(date.getDate() + i);
      return {
        day: i + 1,
        date: date.toISOString().split('T')[0],
        title: ['Arrival & Exploration', 'Cultural Immersion', 'Hidden Gems', 'Local Life', 'Adventure Day', 'Relaxation', 'Farewell Day'][i] || `Day ${i + 1}`,
        activities: [
          {
            time: '09:00 AM',
            name: `${dest} Morning Walk`,
            description: `Start your day exploring the historic center of ${dest}. Soak in the local atmosphere and enjoy your first coffee at a traditional café.`,
            emoji: '🌅',
            type: 'sightseeing'
          },
          {
            time: '12:30 PM',
            name: 'Local Lunch Experience',
            description: `Enjoy authentic local cuisine at a highly-rated restaurant. Try the signature dish that ${dest} is famous for.`,
            emoji: '🍽️',
            type: 'food'
          },
          {
            time: '03:00 PM',
            name: formData.interests?.includes('museums') ? 'Museum Visit' : 'City Exploration',
            description: `Explore the iconic landmarks and attractions. Perfect time for photos and discovering local culture.`,
            emoji: formData.interests?.includes('museums') ? '🏛️' : '🗺️',
            type: 'activity'
          },
          {
            time: '07:00 PM',
            name: 'Dinner & Evening',
            description: `End the day with a memorable dinner. ' + (formData.interests?.includes('nightlife') ? 'Head out to experience the local nightlife scene.' : 'Enjoy a relaxed evening stroll.')`,
            emoji: '🌙',
            type: 'food'
          }
        ]
      };
    });

    const baseHotel = isLuxury ? 600 : isLow ? 50 : 150;
    const baseFlight = isLuxury ? 1500 : isLow ? 200 : 450;
    const baseFood = isLuxury ? 100 : isLow ? 20 : 50;
    const travelers = parseInt(formData.adults || 2) + parseInt(formData.children || 0);

    return {
      summary: `Experience the magic of ${dest} on this carefully crafted ${days}-day journey. From iconic landmarks to hidden local gems, this trip balances culture, cuisine, and relaxation perfectly. Tailored for ${travelers} traveler${travelers > 1 ? 's' : ''} with ${formData.budget} budget preferences.`,
      destination: dest + ' 🌍',
      highlights: [`Iconic landmarks of ${dest}`, 'Local cuisine experiences', 'Cultural immersion'],
      dailyPlan,
      budget: {
        total: Math.round((baseFlight * travelers + baseHotel * days + baseFood * travelers * days + 200 * travelers)),
        currency: 'USD',
        breakdown: {
          flights: Math.round(baseFlight * travelers),
          hotels: Math.round(baseHotel * days),
          food: Math.round(baseFood * travelers * days),
          activities: Math.round(40 * travelers * days),
          transport: Math.round(15 * travelers * days),
          shopping: Math.round(30 * travelers),
          misc: Math.round(20 * travelers * days)
        },
        tips: ['Book flights 6-8 weeks in advance for best prices', 'Use local transport to save on getting around', 'Eat where locals eat — better food, lower prices']
      },
      bestPlaces: [
        { name: `${dest} Old Town`, type: 'Landmark', emoji: '🏛️', description: 'Historic heart of the city', mustSee: true },
        { name: 'Central Market', type: 'Market', emoji: '🛍️', description: 'Best local products and souvenirs', mustSee: true },
        { name: 'Waterfront Promenade', type: 'Park', emoji: '🌊', description: 'Scenic walks and sunset views', mustSee: false },
        { name: 'National Museum', type: 'Museum', emoji: '🏺', description: 'Rich cultural and historical exhibits', mustSee: formData.interests?.includes('museums') },
        { name: 'Local Food District', type: 'Restaurant', emoji: '🍜', description: 'Best street food and restaurants', mustSee: formData.interests?.includes('food') },
        { name: 'City Viewpoint', type: 'Landmark', emoji: '👁️', description: 'Panoramic views of the entire city', mustSee: true }
      ],
      packingList: {
        clothing: ['Comfortable walking shoes', 'Light layers', 'Smart casual outfit', 'Rain jacket'],
        documents: ['Passport', 'Travel insurance', 'Hotel bookings printout', 'Emergency contacts'],
        electronics: ['Phone + charger', 'Power bank', 'Universal adapter', 'Camera'],
        toiletries: ['Sunscreen SPF 50+', 'Hand sanitizer', 'Basic first aid kit', 'Medications'],
        other: ['Reusable water bottle', 'Small daypack', 'Local currency', 'Guidebook/offline maps']
      },
      quickInfo: {
        currency: apiResults.geo?.currency || 'Local Currency',
        language: apiResults.geo?.language || 'Local Language',
        timezone: apiResults.geo?.timezone || 'Local Time',
        voltage: '230V / Type C',
        tipping: 'Check local customs',
        emergency: '112 (Europe) / 911 (USA)'
      },
      warnings: [
        { type: 'info', title: 'Check Visa Requirements', description: `Verify visa requirements for ${dest} well in advance of your trip.` },
        { type: 'warning', title: 'Travel Insurance', description: 'Ensure you have comprehensive travel insurance covering medical emergencies and trip cancellation.' },
        { type: 'info', title: 'Local Customs', description: 'Research local customs and dress codes, especially when visiting religious sites.' }
      ],
      localPhrases: [
        { phrase: 'Hello', translation: 'Local Hello', pronunciation: 'varies' },
        { phrase: 'Thank you', translation: 'Local Thank You', pronunciation: 'varies' },
        { phrase: 'Where is...?', translation: 'Local phrase', pronunciation: 'varies' }
      ],
      isMock: true
    };
  }

  return { generateTravelPlan, buildPrompt };
})();
