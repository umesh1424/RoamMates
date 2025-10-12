/**
 * Seed Data for All Hotel Locations
 *
 * This file contains realistic sample data for testing and development:
 * - Users for each hotel location
 * - Events/plans specific to each city
 * - Venues and restaurants
 * - Going out posts
 */

import { Timestamp } from 'firebase/firestore';

// =============================================================================
// HOTEL DATA
// =============================================================================

export const HOTELS = [
  { id: 'marriott-lisbon', name: 'Marriott Lisbon', city: 'Lisbon', country: 'Portugal', emoji: '🇵🇹', timezone: 'Europe/Lisbon' },
  { id: 'marriott-barcelona', name: 'Marriott Barcelona', city: 'Barcelona', country: 'Spain', emoji: '🇪🇸', timezone: 'Europe/Madrid' },
  { id: 'marriott-tulum', name: 'Marriott Tulum', city: 'Tulum', country: 'Mexico', emoji: '🇲🇽', timezone: 'America/Cancun' },
  { id: 'marriott-bali', name: 'Marriott Bali', city: 'Bali', country: 'Indonesia', emoji: '🇮🇩', timezone: 'Asia/Makassar' },
  { id: 'marriott-tokyo', name: 'Marriott Tokyo', city: 'Tokyo', country: 'Japan', emoji: '🇯🇵', timezone: 'Asia/Tokyo' },
  { id: 'marriott-paris', name: 'Marriott Paris', city: 'Paris', country: 'France', emoji: '🇫🇷', timezone: 'Europe/Paris' },
  { id: 'marriott-dubai', name: 'Marriott Dubai', city: 'Dubai', country: 'UAE', emoji: '🇦🇪', timezone: 'Asia/Dubai' },
  { id: 'marriott-nyc', name: 'Marriott Times Square', city: 'New York', country: 'USA', emoji: '🇺🇸', timezone: 'America/New_York' },
];

// =============================================================================
// USERS BY LOCATION
// =============================================================================

export const SEED_USERS = {
  'marriott-lisbon': [
    { firstName: 'Sofia', lastName: 'Costa', vibes: ['foodie', 'culture', 'nightlife'], bio: 'Portuguese food tour guide. Love sharing hidden gems! 🍷', age: 28, verified: true },
    { firstName: 'Miguel', lastName: 'Santos', vibes: ['adventure', 'beach', 'photography'], bio: 'Surf instructor exploring coastal Portugal 🏄', age: 32 },
    { firstName: 'Emma', lastName: 'Williams', vibes: ['culture', 'art', 'music'], bio: 'Art student from London, here for 3 months', age: 24 },
    { firstName: 'Lucas', lastName: 'Silva', vibes: ['foodie', 'wine', 'relaxation'], bio: 'Wine sommelier. Let me show you the best tascas!', age: 35, verified: true },
    { firstName: 'Isabella', lastName: 'Rodrigues', vibes: ['nightlife', 'music', 'dancing'], bio: 'DJ & music producer. Bairro Alto nights! 🎧', age: 27 },
    { firstName: 'James', lastName: 'Anderson', vibes: ['adventure', 'hiking', 'nature'], bio: 'Digital nomad exploring Europe one city at a time', age: 29 },
    { firstName: 'Ana', lastName: 'Ferreira', vibes: ['culture', 'history', 'photography'], bio: 'History PhD student researching Portuguese architecture', age: 26 },
    { firstName: 'Pedro', lastName: 'Alves', vibes: ['foodie', 'coffee', 'brunch'], bio: 'Chef exploring Lisbon\'s food scene', age: 31 },
    { firstName: 'Maria', lastName: 'Oliveira', vibes: ['beach', 'yoga', 'wellness'], bio: 'Yoga teacher. Sunset sessions at Cascais! 🧘‍♀️', age: 30 },
    { firstName: 'Ryan', lastName: 'Murphy', vibes: ['nightlife', 'sports', 'socializing'], bio: 'Football fan here for the big game!', age: 25 },
  ],

  'marriott-barcelona': [
    { firstName: 'Carlos', lastName: 'García', vibes: ['foodie', 'culture', 'art'], bio: 'Tapas tour guide. Best pintxos in town! 🍤', age: 34, verified: true },
    { firstName: 'Laura', lastName: 'Martínez', vibes: ['beach', 'music', 'dancing'], bio: 'Flamenco dancer & beach volleyball player', age: 26 },
    { firstName: 'David', lastName: 'Cohen', vibes: ['architecture', 'photography', 'art'], bio: 'Architectural photographer documenting Gaudí', age: 31 },
    { firstName: 'Valentina', lastName: 'Rossi', vibes: ['nightlife', 'music', 'fashion'], bio: 'Fashion designer from Milan loving Barcelona vibes', age: 28 },
    { firstName: 'Alex', lastName: 'Kim', vibes: ['foodie', 'adventure', 'culture'], bio: 'Food blogger exploring Mediterranean cuisine', age: 27 },
    { firstName: 'Marina', lastName: 'López', vibes: ['art', 'culture', 'wine'], bio: 'Art gallery curator. Private viewings available!', age: 33, verified: true },
    { firstName: 'Tom', lastName: 'Baker', vibes: ['beach', 'sports', 'socializing'], bio: 'Beach rugby player. Join our Sunday games!', age: 29 },
    { firstName: 'Lucia', lastName: 'Fernández', vibes: ['nightlife', 'dancing', 'music'], bio: 'Salsa instructor. Razzmatazz every Saturday! 💃', age: 25 },
    { firstName: 'Marco', lastName: 'Bellini', vibes: ['foodie', 'wine', 'cooking'], bio: 'Italian chef doing Spanish cooking classes', age: 36 },
    { firstName: 'Sophie', lastName: 'Dubois', vibes: ['culture', 'shopping', 'brunch'], bio: 'Fashion buyer on work trip, love making friends!', age: 30 },
  ],

  'marriott-tulum': [
    { firstName: 'Diego', lastName: 'Hernández', vibes: ['beach', 'adventure', 'nature'], bio: 'Cenote diving instructor. Best spots! 🤿', age: 30, verified: true },
    { firstName: 'Camila', lastName: 'Ruiz', vibes: ['yoga', 'wellness', 'spirituality'], bio: 'Yoga & meditation teacher. Sunrise sessions 🧘', age: 28 },
    { firstName: 'Jake', lastName: 'Morrison', vibes: ['adventure', 'photography', 'beach'], bio: 'Travel photographer capturing Mayan magic', age: 27 },
    { firstName: 'Valentina', lastName: 'Cruz', vibes: ['foodie', 'culture', 'art'], bio: 'Mexican cuisine expert & cooking class host', age: 32, verified: true },
    { firstName: 'Connor', lastName: 'O\'Brien', vibes: ['beach', 'diving', 'adventure'], bio: 'Scuba instructor. Reef tours daily!', age: 29 },
    { firstName: 'Luna', lastName: 'García', vibes: ['wellness', 'nature', 'spirituality'], bio: 'Sound healing practitioner. Full moon ceremonies 🌙', age: 31 },
    { firstName: 'Max', lastName: 'Weber', vibes: ['adventure', 'cycling', 'nature'], bio: 'Mountain biker exploring jungle trails', age: 26 },
    { firstName: 'Sophia', lastName: 'Chen', vibes: ['beach', 'photography', 'socializing'], bio: 'Content creator documenting Caribbean vibes', age: 24 },
    { firstName: 'Ricardo', lastName: 'Morales', vibes: ['nightlife', 'music', 'dancing'], bio: 'DJ spinning at beach clubs. Join my sets! 🎵', age: 33 },
    { firstName: 'Emma', lastName: 'Thompson', vibes: ['yoga', 'wellness', 'vegan'], bio: 'Vegan chef & wellness coach', age: 35 },
  ],

  'marriott-bali': [
    { firstName: 'Made', lastName: 'Wijaya', vibes: ['culture', 'spirituality', 'nature'], bio: 'Balinese tour guide. Temple tours & ceremonies 🕉️', age: 35, verified: true },
    { firstName: 'Sarah', lastName: 'Johnson', vibes: ['yoga', 'wellness', 'meditation'], bio: 'Yoga teacher training in Ubud. Daily classes! 🧘‍♀️', age: 29 },
    { firstName: 'Liam', lastName: 'O\'Connor', vibes: ['surfing', 'beach', 'adventure'], bio: 'Surf coach. Best waves at Uluwatu! 🏄', age: 27 },
    { firstName: 'Ketut', lastName: 'Sari', vibes: ['culture', 'art', 'cooking'], bio: 'Balinese cooking teacher. Learn family recipes!', age: 31, verified: true },
    { firstName: 'Nina', lastName: 'Petersen', vibes: ['wellness', 'vegan', 'nature'], bio: 'Raw vegan chef & health coach from Denmark', age: 28 },
    { firstName: 'Wayan', lastName: 'Putra', vibes: ['adventure', 'nature', 'photography'], bio: 'Volcano trekking guide. Sunrise at Mount Batur!', age: 32, verified: true },
    { firstName: 'Olivia', lastName: 'Martinez', vibes: ['yoga', 'spirituality', 'wellness'], bio: 'Breathwork facilitator. Transform your life! ✨', age: 30 },
    { firstName: 'Jack', lastName: 'Williams', vibes: ['diving', 'marine', 'photography'], bio: 'Underwater photographer & diving instructor', age: 34 },
    { firstName: 'Ayu', lastName: 'Dewi', vibes: ['culture', 'dance', 'art'], bio: 'Traditional Balinese dancer. Show performances! 💃', age: 26 },
    { firstName: 'Chris', lastName: 'Anderson', vibes: ['beach', 'socializing', 'nightlife'], bio: 'Digital nomad. Co-working at beach clubs!', age: 31 },
  ],

  'marriott-tokyo': [
    { firstName: 'Yuki', lastName: 'Tanaka', vibes: ['foodie', 'culture', 'nightlife'], bio: 'Food blogger. Best ramen spots! 🍜', age: 27, verified: true },
    { firstName: 'Kenji', lastName: 'Sato', vibes: ['culture', 'tech', 'gaming'], bio: 'Tech entrepreneur. Akihabara tours!', age: 32 },
    { firstName: 'Emma', lastName: 'Wilson', vibes: ['culture', 'shopping', 'art'], bio: 'English teacher exploring Japanese culture', age: 25 },
    { firstName: 'Hiroshi', lastName: 'Nakamura', vibes: ['foodie', 'sake', 'tradition'], bio: 'Sake sommelier. Private tastings available! 🍶', age: 38, verified: true },
    { firstName: 'Sophie', lastName: 'Laurent', vibes: ['art', 'fashion', 'photography'], bio: 'Fashion photographer. Harajuku fashion tours!', age: 29 },
    { firstName: 'Takeshi', lastName: 'Yamamoto', vibes: ['nightlife', 'music', 'karaoke'], bio: 'Karaoke bar owner. Shibuya nights! 🎤', age: 31 },
    { firstName: 'Maria', lastName: 'Garcia', vibes: ['culture', 'temples', 'meditation'], bio: 'Zen meditation practitioner. Temple tours', age: 33 },
    { firstName: 'Ryu', lastName: 'Kobayashi', vibes: ['martial-arts', 'culture', 'fitness'], bio: 'Karate instructor. Traditional dojo classes', age: 35, verified: true },
    { firstName: 'Lisa', lastName: 'Chen', vibes: ['foodie', 'shopping', 'nightlife'], bio: 'Travel influencer from Hong Kong', age: 26 },
    { firstName: 'Akira', lastName: 'Ishikawa', vibes: ['tech', 'anime', 'gaming'], bio: 'Game developer. Gaming cafe hangouts!', age: 28 },
  ],

  'marriott-paris': [
    { firstName: 'Antoine', lastName: 'Dubois', vibes: ['foodie', 'wine', 'culture'], bio: 'Sommelier. Best wine bars in Le Marais! 🍷', age: 34, verified: true },
    { firstName: 'Chloé', lastName: 'Martin', vibes: ['art', 'fashion', 'culture'], bio: 'Fashion designer. Exclusive atelier visits!', age: 29 },
    { firstName: 'James', lastName: 'Thompson', vibes: ['culture', 'art', 'photography'], bio: 'Art historian specializing in Impressionism', age: 31 },
    { firstName: 'Amélie', lastName: 'Bernard', vibes: ['foodie', 'patisserie', 'cooking'], bio: 'Pastry chef. Macaron making classes! 🥐', age: 27, verified: true },
    { firstName: 'Oliver', lastName: 'Schmidt', vibes: ['culture', 'music', 'nightlife'], bio: 'Jazz musician. Live shows at Le Caveau!', age: 33 },
    { firstName: 'Camille', lastName: 'Rousseau', vibes: ['fashion', 'shopping', 'art'], bio: 'Personal stylist. Shopping tours Champs-Élysées', age: 28 },
    { firstName: 'Lucas', lastName: 'Petit', vibes: ['foodie', 'wine', 'bistro'], bio: 'Restaurant critic. Hidden bistro gems!', age: 36 },
    { firstName: 'Isabella', lastName: 'Rossi', vibes: ['art', 'architecture', 'culture'], bio: 'Architect studying Haussmann buildings', age: 30 },
    { firstName: 'Pierre', lastName: 'Moreau', vibes: ['nightlife', 'music', 'socializing'], bio: 'Club promoter. Best parties in Paris! 🎉', age: 32 },
    { firstName: 'Sofia', lastName: 'Lopez', vibes: ['culture', 'photography', 'cafes'], bio: 'Street photographer. Montmartre mornings ☕', age: 26 },
  ],

  'marriott-dubai': [
    { firstName: 'Ahmed', lastName: 'Al-Mansoori', vibes: ['luxury', 'dining', 'culture'], bio: 'Luxury hospitality consultant. VIP experiences! ✨', age: 36, verified: true },
    { firstName: 'Layla', lastName: 'Hassan', vibes: ['shopping', 'fashion', 'luxury'], bio: 'Personal shopper. Dubai Mall private tours', age: 29 },
    { firstName: 'Marcus', lastName: 'Johnson', vibes: ['adventure', 'desert', 'sports'], bio: 'Desert safari guide. Dune bashing expert! 🏜️', age: 31 },
    { firstName: 'Fatima', lastName: 'Ahmed', vibes: ['culture', 'art', 'heritage'], bio: 'Cultural heritage specialist. Old Dubai tours', age: 33, verified: true },
    { firstName: 'Ryan', lastName: 'O\'Neill', vibes: ['nightlife', 'beach-clubs', 'luxury'], bio: 'Event promoter. Beach club VIP access 🌴', age: 28 },
    { firstName: 'Yasmin', lastName: 'Khan', vibes: ['wellness', 'spa', 'yoga'], bio: 'Wellness coordinator at luxury spa', age: 30 },
    { firstName: 'Omar', lastName: 'Rashid', vibes: ['foodie', 'luxury-dining', 'culture'], bio: 'Food critic. Michelin star restaurant tours', age: 35 },
    { firstName: 'Elena', lastName: 'Petrova', vibes: ['luxury', 'fashion', 'socializing'], bio: 'Fashion influencer from Russia', age: 27 },
    { firstName: 'Khalid', lastName: 'Al-Falasi', vibes: ['adventure', 'watersports', 'beach'], bio: 'Jet ski instructor. Marina water sports! 🚤', age: 29 },
    { firstName: 'Sophia', lastName: 'Williams', vibes: ['luxury', 'brunch', 'beach'], bio: 'Lifestyle blogger. Friday brunch expert!', age: 26 },
  ],

  'marriott-nyc': [
    { firstName: 'Michael', lastName: 'Chen', vibes: ['foodie', 'culture', 'art'], bio: 'Food tour guide. Best of NYC eats! 🗽', age: 32, verified: true },
    { firstName: 'Jessica', lastName: 'Rodriguez', vibes: ['art', 'broadway', 'culture'], bio: 'Broadway actress. Theatre tickets hookup!', age: 28 },
    { firstName: 'David', lastName: 'Goldstein', vibes: ['foodie', 'jazz', 'nightlife'], bio: 'Jazz club owner in Greenwich Village 🎷', age: 45, verified: true },
    { firstName: 'Sarah', lastName: 'Kim', vibes: ['shopping', 'fashion', 'brunch'], bio: 'Fashion buyer. Sample sale insider info!', age: 29 },
    { firstName: 'Antonio', lastName: 'Martinez', vibes: ['culture', 'art', 'photography'], bio: 'Street photographer. Brooklyn mural tours', age: 31 },
    { firstName: 'Emily', lastName: 'Thompson', vibes: ['fitness', 'wellness', 'brunch'], bio: 'Fitness instructor. Central Park running club! 🏃', age: 27 },
    { firstName: 'Jake', lastName: 'Sullivan', vibes: ['nightlife', 'rooftop-bars', 'socializing'], bio: 'Bartender at rooftop bar. Best views in town!', age: 26 },
    { firstName: 'Olivia', lastName: 'Davis', vibes: ['foodie', 'wine', 'culture'], bio: 'Wine sommelier at Michelin restaurant', age: 33 },
    { firstName: 'Marcus', lastName: 'Williams', vibes: ['sports', 'bars', 'socializing'], bio: 'Sports journalist. Game day watch parties! 🏀', age: 34 },
    { firstName: 'Zoe', lastName: 'Park', vibes: ['art', 'culture', 'museums'], bio: 'MoMA curator. Private gallery tours', age: 30, verified: true },
  ],
};

// =============================================================================
// EVENTS/PLANS BY LOCATION
// =============================================================================

export const SEED_EVENTS = {
  'marriott-lisbon': [
    {
      title: 'Sunset Fado Night in Alfama',
      description: 'Experience authentic Portuguese Fado music in a traditional casa de fados. Includes dinner and wine tasting.',
      venueName: 'Casa de Linhares',
      location: 'Alfama, Lisbon',
      price: 45,
      capacity: 20,
      bonvoyPoints: 500,
      vibes: ['culture', 'music', 'nightlife'],
      imageUrl: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b',
    },
    {
      title: 'Pastel de Nata Baking Class',
      description: 'Learn to make the famous Portuguese custard tarts from a local pastry chef. Take home your creations!',
      venueName: 'Time Out Market',
      location: 'Cais do Sodré',
      price: 35,
      capacity: 12,
      bonvoyPoints: 400,
      vibes: ['foodie', 'cooking', 'culture'],
    },
    {
      title: 'Tram 28 Photo Walk',
      description: 'Guided photography tour following the historic tram route through Lisbon\'s most picturesque neighborhoods.',
      venueName: 'Praça Martim Moniz',
      location: 'Downtown Lisbon',
      price: 0,
      capacity: 15,
      bonvoyPoints: 200,
      vibes: ['photography', 'culture', 'adventure'],
    },
    {
      title: 'Rooftop Wine Tasting',
      description: 'Sample Portuguese wines with panoramic views of Lisbon. Sommelier-guided tasting of 6 regional wines.',
      venueName: 'PARK Bar',
      location: 'Bairro Alto',
      price: 40,
      capacity: 25,
      bonvoyPoints: 450,
      vibes: ['wine', 'socializing', 'foodie'],
      isSponsored: true,
      sponsoredRank: 1,
    },
    {
      title: 'Cascais Beach Day Trip',
      description: 'Group trip to Cascais for beach activities, lunch, and sunset viewing. Transportation included.',
      venueName: 'Praia da Rainha',
      location: 'Cascais',
      price: 50,
      capacity: 30,
      bonvoyPoints: 600,
      vibes: ['beach', 'adventure', 'socializing'],
    },
  ],

  'marriott-barcelona': [
    {
      title: 'Sagrada Familia Sunrise Tour',
      description: 'Beat the crowds with an early morning guided tour of Gaudí\'s masterpiece. Coffee and pastries included.',
      venueName: 'Sagrada Familia',
      location: 'Eixample',
      price: 55,
      capacity: 15,
      bonvoyPoints: 600,
      vibes: ['culture', 'architecture', 'art'],
      isSponsored: true,
      sponsoredRank: 1,
    },
    {
      title: 'Tapas & Flamenco Evening',
      description: 'Authentic tapas dinner followed by passionate flamenco show. Transportation to/from venue included.',
      venueName: 'Tablao Flamenco Cordobes',
      location: 'Las Ramblas',
      price: 75,
      capacity: 40,
      bonvoyPoints: 800,
      vibes: ['foodie', 'culture', 'nightlife'],
    },
    {
      title: 'Paella Cooking Workshop',
      description: 'Learn to cook authentic Valencian paella from a local chef. Includes market tour and lunch.',
      venueName: 'Barcelona Cooking',
      location: 'Gothic Quarter',
      price: 65,
      capacity: 12,
      bonvoyPoints: 700,
      vibes: ['foodie', 'cooking', 'culture'],
    },
    {
      title: 'Beach Volleyball Tournament',
      description: 'Join our weekly beach volleyball tournament at Barceloneta. All skill levels welcome!',
      venueName: 'Barceloneta Beach',
      location: 'Barceloneta',
      price: 0,
      capacity: 24,
      bonvoyPoints: 300,
      vibes: ['sports', 'beach', 'socializing'],
    },
    {
      title: 'Park Güell Sunset Photography',
      description: 'Capture the magic of Park Güell at golden hour with a professional photographer guide.',
      venueName: 'Park Güell',
      location: 'Gràcia',
      price: 35,
      capacity: 10,
      bonvoyPoints: 400,
      vibes: ['photography', 'art', 'culture'],
    },
  ],

  'marriott-tulum': [
    {
      title: 'Cenote Diving Adventure',
      description: 'Explore underwater caves and cenotes with certified guide. Equipment and transportation included.',
      venueName: 'Gran Cenote',
      location: 'Tulum',
      price: 85,
      capacity: 8,
      bonvoyPoints: 900,
      vibes: ['adventure', 'diving', 'nature'],
      isSponsored: true,
      sponsoredRank: 1,
    },
    {
      title: 'Sunrise Yoga on the Beach',
      description: 'Start your day with beachfront yoga as the sun rises over the Caribbean. All levels welcome.',
      venueName: 'Playa Paraiso',
      location: 'Tulum Beach',
      price: 20,
      capacity: 20,
      bonvoyPoints: 250,
      vibes: ['yoga', 'wellness', 'beach'],
    },
    {
      title: 'Mayan Ruins & Jungle Tour',
      description: 'Guided tour of ancient Mayan ruins followed by jungle zipline adventure. Lunch included.',
      venueName: 'Coba Archaeological Site',
      location: 'Cobá',
      price: 95,
      capacity: 16,
      bonvoyPoints: 1000,
      vibes: ['culture', 'adventure', 'history'],
    },
    {
      title: 'Taco & Tequila Tasting',
      description: 'Sample authentic Yucatan tacos paired with premium tequilas. Learn about Mexican food culture.',
      venueName: 'El Asadero',
      location: 'Tulum Pueblo',
      price: 45,
      capacity: 25,
      bonvoyPoints: 500,
      vibes: ['foodie', 'culture', 'socializing'],
    },
    {
      title: 'Full Moon Beach Party',
      description: 'Monthly beach party with DJ, bonfires, and dancing under the stars. Drinks included.',
      venueName: 'Papaya Playa Project',
      location: 'Tulum Beach',
      price: 60,
      capacity: 100,
      bonvoyPoints: 650,
      vibes: ['nightlife', 'music', 'beach'],
    },
  ],

  'marriott-bali': [
    {
      title: 'Mount Batur Sunrise Trek',
      description: 'Pre-dawn trek to volcanic summit for breathtaking sunrise views. Breakfast at the peak included.',
      venueName: 'Mount Batur',
      location: 'Kintamani',
      price: 55,
      capacity: 20,
      bonvoyPoints: 600,
      vibes: ['adventure', 'nature', 'hiking'],
      isSponsored: true,
      sponsoredRank: 1,
    },
    {
      title: 'Traditional Balinese Cooking Class',
      description: 'Learn to cook authentic Balinese dishes. Market tour, cooking, and feast included.',
      venueName: 'Paon Bali Cooking Class',
      location: 'Ubud',
      price: 40,
      capacity: 12,
      bonvoyPoints: 450,
      vibes: ['foodie', 'cooking', 'culture'],
    },
    {
      title: 'Yoga & Meditation Retreat',
      description: 'Full-day wellness retreat with yoga, meditation, and spa treatments in jungle setting.',
      venueName: 'Yoga Barn',
      location: 'Ubud',
      price: 80,
      capacity: 15,
      bonvoyPoints: 850,
      vibes: ['yoga', 'wellness', 'spirituality'],
    },
    {
      title: 'Uluwatu Temple & Surf',
      description: 'Morning surf lesson at Padang Padang, lunch, then sunset at Uluwatu Temple with Kecak dance.',
      venueName: 'Uluwatu Temple',
      location: 'Uluwatu',
      price: 70,
      capacity: 18,
      bonvoyPoints: 750,
      vibes: ['surfing', 'culture', 'beach'],
    },
    {
      title: 'Rice Terrace Cycling Tour',
      description: 'Bike through stunning Tegallalang rice terraces. Coffee plantation visit and lunch included.',
      venueName: 'Tegallalang Rice Terraces',
      location: 'Ubud',
      price: 45,
      capacity: 14,
      bonvoyPoints: 500,
      vibes: ['adventure', 'nature', 'photography'],
    },
  ],

  'marriott-tokyo': [
    {
      title: 'Tsukiji Fish Market Food Tour',
      description: 'Early morning tour of famous fish market with sushi breakfast. Learn about Japanese seafood culture.',
      venueName: 'Tsukiji Outer Market',
      location: 'Chuo',
      price: 60,
      capacity: 10,
      bonvoyPoints: 650,
      vibes: ['foodie', 'culture', 'early-bird'],
      isSponsored: true,
      sponsoredRank: 1,
    },
    {
      title: 'Karaoke Night in Shibuya',
      description: 'Private karaoke room for 3 hours in Shibuya. Drinks and snacks included. Sing your heart out!',
      venueName: 'Big Echo Karaoke',
      location: 'Shibuya',
      price: 35,
      capacity: 20,
      bonvoyPoints: 400,
      vibes: ['nightlife', 'music', 'socializing'],
    },
    {
      title: 'Sake Brewery Tour & Tasting',
      description: 'Visit traditional sake brewery, learn brewing process, taste premium sakes with paired appetizers.',
      venueName: 'Sawanoi Sake Brewery',
      location: 'Ome',
      price: 50,
      capacity: 16,
      bonvoyPoints: 550,
      vibes: ['foodie', 'culture', 'sake'],
    },
    {
      title: 'TeamLab Borderless Evening',
      description: 'Group visit to stunning digital art museum. Dinner at nearby restaurant included.',
      venueName: 'teamLab Borderless',
      location: 'Odaiba',
      price: 55,
      capacity: 25,
      bonvoyPoints: 600,
      vibes: ['art', 'tech', 'culture'],
    },
    {
      title: 'Harajuku Fashion Walk',
      description: 'Explore Harajuku street fashion with local guide. Visit vintage shops and trendy cafes.',
      venueName: 'Takeshita Street',
      location: 'Harajuku',
      price: 0,
      capacity: 15,
      bonvoyPoints: 200,
      vibes: ['fashion', 'culture', 'photography'],
    },
  ],

  'marriott-paris': [
    {
      title: 'Wine & Cheese Pairing Workshop',
      description: 'Master sommelier teaches wine and cheese pairing. Sample 6 wines and artisanal cheeses.',
      venueName: 'O Chateau Wine Tasting',
      location: 'Le Marais',
      price: 75,
      capacity: 12,
      bonvoyPoints: 800,
      vibes: ['wine', 'foodie', 'culture'],
      isSponsored: true,
      sponsoredRank: 1,
    },
    {
      title: 'Macaron Baking Class',
      description: 'Learn to make perfect French macarons from expert pastry chef. Take home a box!',
      venueName: 'La Cuisine Paris',
      location: 'Saint-Germain',
      price: 85,
      capacity: 10,
      bonvoyPoints: 900,
      vibes: ['foodie', 'cooking', 'patisserie'],
    },
    {
      title: 'Eiffel Tower Champagne Picnic',
      description: 'Sunset picnic at Champ de Mars with champagne, cheese, and charcuterie. Très romantique!',
      venueName: 'Champ de Mars',
      location: 'Eiffel Tower',
      price: 55,
      capacity: 20,
      bonvoyPoints: 600,
      vibes: ['socializing', 'wine', 'culture'],
    },
    {
      title: 'Montmartre Art Walk',
      description: 'Guided tour of artist quarter, visit studios, see street artists, end at Sacré-Cœur for sunset.',
      venueName: 'Montmartre',
      location: '18th Arrondissement',
      price: 30,
      capacity: 18,
      bonvoyPoints: 350,
      vibes: ['art', 'culture', 'photography'],
    },
    {
      title: 'Jazz Club Night',
      description: 'Live jazz performance at historic club in Saint-Germain. Cover and 2 drinks included.',
      venueName: 'Le Caveau de la Huchette',
      location: 'Latin Quarter',
      price: 45,
      capacity: 50,
      bonvoyPoints: 500,
      vibes: ['music', 'nightlife', 'culture'],
    },
  ],

  'marriott-dubai': [
    {
      title: 'Desert Safari & BBQ Dinner',
      description: 'Dune bashing, camel ride, sandboarding, and traditional BBQ dinner under the stars. Full experience!',
      venueName: 'Dubai Desert Conservation Reserve',
      location: 'Dubai Desert',
      price: 120,
      capacity: 40,
      bonvoyPoints: 1200,
      vibes: ['adventure', 'culture', 'dining'],
      isSponsored: true,
      sponsoredRank: 1,
    },
    {
      title: 'Burj Khalifa At The Top',
      description: 'Skip-the-line access to world\'s tallest building observation deck. Sunset time slot.',
      venueName: 'Burj Khalifa',
      location: 'Downtown Dubai',
      price: 85,
      capacity: 30,
      bonvoyPoints: 900,
      vibes: ['luxury', 'views', 'photography'],
    },
    {
      title: 'Yacht Cruise & Dinner',
      description: 'Luxury yacht cruise along Dubai Marina with international dinner buffet and entertainment.',
      venueName: 'Dubai Marina',
      location: 'Marina',
      price: 150,
      capacity: 50,
      bonvoyPoints: 1500,
      vibes: ['luxury', 'dining', 'socializing'],
    },
    {
      title: 'Old Dubai Heritage Walk',
      description: 'Explore traditional souks, Al Fahidi district, and abra ride across Dubai Creek. Local guide.',
      venueName: 'Al Fahidi Historical District',
      location: 'Bur Dubai',
      price: 40,
      capacity: 20,
      bonvoyPoints: 450,
      vibes: ['culture', 'history', 'shopping'],
    },
    {
      title: 'Beach Club Pool Party',
      description: 'All-day access to exclusive beach club. DJ, pools, beach, and lunch included.',
      venueName: 'Zero Gravity',
      location: 'Dubai Marina',
      price: 100,
      capacity: 100,
      bonvoyPoints: 1000,
      vibes: ['beach', 'luxury', 'socializing'],
    },
  ],

  'marriott-nyc': [
    {
      title: 'Broadway Show & Dinner',
      description: 'Premium orchestra seats to hit Broadway show with pre-theatre dinner at nearby restaurant.',
      venueName: 'Broadway Theatre',
      location: 'Theatre District',
      price: 180,
      capacity: 20,
      bonvoyPoints: 2000,
      vibes: ['culture', 'entertainment', 'dining'],
      isSponsored: true,
      sponsoredRank: 1,
    },
    {
      title: 'NYC Food Tour: Pizza to Bagels',
      description: 'Taste iconic NYC foods across 5 boroughs. Pizza, bagels, cheesecake, and more!',
      venueName: 'Multiple Locations',
      location: 'NYC',
      price: 75,
      capacity: 12,
      bonvoyPoints: 800,
      vibes: ['foodie', 'culture', 'adventure'],
    },
    {
      title: 'Brooklyn Street Art Tour',
      description: 'Explore Bushwick murals and street art with local artist. Photo opportunities galore!',
      venueName: 'Bushwick Collective',
      location: 'Brooklyn',
      price: 30,
      capacity: 15,
      bonvoyPoints: 350,
      vibes: ['art', 'photography', 'culture'],
    },
    {
      title: 'Rooftop Bar Crawl',
      description: 'Visit 4 best rooftop bars in Manhattan. Drink included at each stop. Amazing views!',
      venueName: 'Multiple Rooftops',
      location: 'Manhattan',
      price: 65,
      capacity: 25,
      bonvoyPoints: 700,
      vibes: ['nightlife', 'socializing', 'views'],
    },
    {
      title: 'Central Park Running Club',
      description: 'Morning run around Central Park reservoir with local running group. Coffee after!',
      venueName: 'Central Park',
      location: 'Upper West Side',
      price: 0,
      capacity: 20,
      bonvoyPoints: 200,
      vibes: ['fitness', 'health', 'socializing'],
    },
  ],
};

// =============================================================================
// VENUE/RESTAURANT DATA BY LOCATION
// =============================================================================

export const SEED_VENUES = {
  'marriott-lisbon': [
    { name: 'Time Out Market', category: 'Food Hall', priceRange: '€€', vibes: ['foodie'] },
    { name: 'PARK Bar', category: 'Rooftop Bar', priceRange: '€€', vibes: ['nightlife', 'views'] },
    { name: 'Cervejaria Ramiro', category: 'Seafood', priceRange: '€€€', vibes: ['foodie'] },
    { name: 'LuxFrágil', category: 'Nightclub', priceRange: '€€', vibes: ['nightlife', 'dancing'] },
    { name: 'A Brasileira', category: 'Cafe', priceRange: '€', vibes: ['culture', 'coffee'] },
  ],

  'marriott-barcelona': [
    { name: 'El Xampanyet', category: 'Tapas Bar', priceRange: '€€', vibes: ['foodie', 'traditional'] },
    { name: 'Paradiso', category: 'Cocktail Bar', priceRange: '€€€', vibes: ['nightlife', 'cocktails'] },
    { name: 'La Boqueria', category: 'Market', priceRange: '€', vibes: ['foodie', 'market'] },
    { name: 'Opium Barcelona', category: 'Beach Club', priceRange: '€€€', vibes: ['beach', 'nightlife'] },
    { name: 'Els Quatre Gats', category: 'Cafe', priceRange: '€€', vibes: ['culture', 'art'] },
  ],

  'marriott-tulum': [
    { name: 'Hartwood', category: 'Farm-to-Table', priceRange: '$$$', vibes: ['foodie', 'organic'] },
    { name: 'Papaya Playa Project', category: 'Beach Club', priceRange: '$$$', vibes: ['beach', 'music'] },
    { name: 'El Asadero', category: 'Tacos', priceRange: '$', vibes: ['foodie', 'authentic'] },
    { name: 'Gitano', category: 'Restaurant & Bar', priceRange: '$$$', vibes: ['nightlife', 'jungle'] },
    { name: 'Batey Mojito Bar', category: 'Bar', priceRange: '$$', vibes: ['cocktails', 'authentic'] },
  ],

  'marriott-bali': [
    { name: 'Locavore', category: 'Fine Dining', priceRange: '$$$', vibes: ['foodie', 'innovative'] },
    { name: 'Potato Head Beach Club', category: 'Beach Club', priceRange: '$$$', vibes: ['beach', 'sunset'] },
    { name: 'Warung Biah Biah', category: 'Indonesian', priceRange: '$', vibes: ['foodie', 'local'] },
    { name: 'La Favela', category: 'Restaurant & Club', priceRange: '$$', vibes: ['nightlife', 'eclectic'] },
    { name: 'Seniman Coffee Studio', category: 'Cafe', priceRange: '$', vibes: ['coffee', 'work'] },
  ],

  'marriott-tokyo': [
    { name: 'Tsukiji Outer Market', category: 'Market', priceRange: '¥¥', vibes: ['foodie', 'seafood'] },
    { name: 'Robot Restaurant', category: 'Entertainment', priceRange: '¥¥¥', vibes: ['unique', 'show'] },
    { name: 'Ichiran Ramen', category: 'Ramen', priceRange: '¥', vibes: ['foodie', 'authentic'] },
    { name: 'New York Bar', category: 'Bar', priceRange: '¥¥¥', vibes: ['nightlife', 'views'] },
    { name: 'Blue Note Tokyo', category: 'Jazz Club', priceRange: '¥¥¥', vibes: ['music', 'jazz'] },
  ],

  'marriott-paris': [
    { name: 'Le Comptoir du Relais', category: 'Bistro', priceRange: '€€€', vibes: ['foodie', 'traditional'] },
    { name: 'Harry\'s New York Bar', category: 'Bar', priceRange: '€€€', vibes: ['historic', 'cocktails'] },
    { name: 'L\'As du Fallafel', category: 'Street Food', priceRange: '€', vibes: ['foodie', 'quick'] },
    { name: 'Le Perchoir', category: 'Rooftop Bar', priceRange: '€€€', vibes: ['nightlife', 'views'] },
    { name: 'Angelina', category: 'Patisserie', priceRange: '€€', vibes: ['sweets', 'traditional'] },
  ],

  'marriott-dubai': [
    { name: 'At.mosphere', category: 'Fine Dining', priceRange: '$$$$', vibes: ['luxury', 'views'] },
    { name: 'Zuma', category: 'Japanese', priceRange: '$$$', vibes: ['upscale', 'contemporary'] },
    { name: 'Al Mallah', category: 'Lebanese', priceRange: '$', vibes: ['authentic', 'late-night'] },
    { name: 'White Dubai', category: 'Nightclub', priceRange: '$$$', vibes: ['nightlife', 'rooftop'] },
    { name: 'La Petite Maison', category: 'French', priceRange: '$$$', vibes: ['upscale', 'mediterranean'] },
  ],

  'marriott-nyc': [
    { name: 'Katz\'s Delicatessen', category: 'Deli', priceRange: '$$', vibes: ['iconic', 'foodie'] },
    { name: 'The Dead Rabbit', category: 'Bar', priceRange: '$$', vibes: ['cocktails', 'historic'] },
    { name: 'Joe\'s Pizza', category: 'Pizza', priceRange: '$', vibes: ['classic', 'quick'] },
    { name: 'The Campbell', category: 'Cocktail Bar', priceRange: '$$$', vibes: ['upscale', 'grand-central'] },
    { name: 'Levain Bakery', category: 'Bakery', priceRange: '$', vibes: ['sweets', 'cookies'] },
  ],
};

// =============================================================================
// "GOING OUT" POSTS BY LOCATION
// =============================================================================

export const SEED_POSTS = {
  'marriott-lisbon': [
    { content: 'Who\'s down for drinks in Bairro Alto tonight? 🍷', vibes: ['nightlife', 'socializing'] },
    { content: 'Looking for brunch buddies at Time Out Market tomorrow! 🥐', vibes: ['foodie', 'brunch'] },
    { content: 'Sunset at PARK Bar in 30 mins, join me! Amazing views', vibes: ['views', 'socializing'] },
    { content: 'Anyone want to explore Alfama and grab pastéis de nata? 🥧', vibes: ['culture', 'foodie'] },
    { content: 'Beach day at Cascais tomorrow, who\'s in?? 🏖️', vibes: ['beach', 'adventure'] },
  ],

  'marriott-barcelona': [
    { content: 'Tapas crawl through El Born tonight, let\'s go! 🍤', vibes: ['foodie', 'nightlife'] },
    { content: 'Beach volleyball at Barceloneta in 1 hour, need players!', vibes: ['sports', 'beach'] },
    { content: 'Anyone up for rooftop drinks with Sagrada views? 🏛️', vibes: ['socializing', 'architecture'] },
    { content: 'Exploring Park Güell this afternoon, join me for photos! 📸', vibes: ['art', 'photography'] },
    { content: 'Razzmatazz tonight? Looking for dance crew! 💃', vibes: ['nightlife', 'dancing'] },
  ],

  'marriott-tulum': [
    { content: 'Sunrise yoga on the beach tomorrow, all welcome! 🧘', vibes: ['yoga', 'wellness'] },
    { content: 'Who wants to explore cenotes today?? 🤿', vibes: ['adventure', 'diving'] },
    { content: 'Beach club hopping tomorrow, need party crew! 🌴', vibes: ['beach', 'nightlife'] },
    { content: 'Taco tour through Tulum Pueblo tonight, let\'s eat! 🌮', vibes: ['foodie', 'culture'] },
    { content: 'Full moon party at Papaya Playa tonight!! Who\'s coming?', vibes: ['nightlife', 'music'] },
  ],

  'marriott-bali': [
    { content: 'Sunrise trek up Mount Batur tomorrow 3am, who\'s brave? 🌄', vibes: ['adventure', 'hiking'] },
    { content: 'Surf lesson at Uluwatu in 2 hours, beginners welcome! 🏄', vibes: ['surfing', 'beach'] },
    { content: 'Yoga and smoothie bowls in Ubud this morning? 🥥', vibes: ['yoga', 'wellness'] },
    { content: 'Anyone want to visit the rice terraces and temples? 🏯', vibes: ['culture', 'nature'] },
    { content: 'Beach club sunset session at Potato Head, join! 🌅', vibes: ['beach', 'socializing'] },
  ],

  'marriott-tokyo': [
    { content: 'Ramen crawl through Shinjuku tonight, let\'s do this! 🍜', vibes: ['foodie', 'nightlife'] },
    { content: 'Karaoke in Shibuya in 1 hour, need singers (or not)! 🎤', vibes: ['karaoke', 'socializing'] },
    { content: 'Anyone up for early morning Tsukiji fish market? 5am 🐟', vibes: ['foodie', 'early-bird'] },
    { content: 'TeamLab Borderless tonight, who wants to see digital art? 🎨', vibes: ['art', 'tech'] },
    { content: 'Sake tasting in Roppongi tomorrow evening? 🍶', vibes: ['sake', 'culture'] },
  ],

  'marriott-paris': [
    { content: 'Wine tasting in Le Marais tonight, who\'s classy? 🍷', vibes: ['wine', 'foodie'] },
    { content: 'Picnic at Champ de Mars tomorrow with Eiffel views! 🥖', vibes: ['culture', 'socializing'] },
    { content: 'Jazz club in Saint-Germain tonight, need music lovers! 🎷', vibes: ['music', 'nightlife'] },
    { content: 'Sunrise photo walk through Montmartre? Early birds only 📸', vibes: ['photography', 'art'] },
    { content: 'Croissant and coffee tour of best patisseries tomorrow! 🥐', vibes: ['foodie', 'culture'] },
  ],

  'marriott-dubai': [
    { content: 'Desert safari tonight, who\'s ready for dune bashing?? 🏜️', vibes: ['adventure', 'desert'] },
    { content: 'Beach club day at Zero Gravity tomorrow, need party crew! 🌴', vibes: ['beach', 'luxury'] },
    { content: 'Rooftop drinks with Burj Khalifa views tonight? 🏙️', vibes: ['luxury', 'socializing'] },
    { content: 'Old Dubai souk shopping this afternoon, who\'s in? 🕌', vibes: ['shopping', 'culture'] },
    { content: 'Yacht brunch tomorrow, looking for bougie friends! ⛵', vibes: ['luxury', 'brunch'] },
  ],

  'marriott-nyc': [
    { content: 'Rooftop bar crawl through Manhattan tonight, let\'s go! 🍸', vibes: ['nightlife', 'views'] },
    { content: 'Central Park running club at 7am, join us! ☕ after 🏃', vibes: ['fitness', 'socializing'] },
    { content: 'Pizza tour: trying 5 best slices in NYC today! 🍕', vibes: ['foodie', 'adventure'] },
    { content: 'Anyone want to catch a Broadway show tonight? 🎭', vibes: ['culture', 'entertainment'] },
    { content: 'Brooklyn street art tour this afternoon, cameras ready! 📸', vibes: ['art', 'photography'] },
  ],
};

// Helper function to generate future timestamps
export function getUpcomingTimestamp(hoursFromNow: number): Timestamp {
  const now = new Date();
  now.setHours(now.getHours() + hoursFromNow);
  return Timestamp.fromDate(now);
}

// Helper to get random items from array
export function getRandomItems<T>(array: T[], count: number): T[] {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}
