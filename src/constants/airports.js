export const PAKISTANI_AIRPORTS = [
  {
    iata: 'KHI',
    icao: 'OPKC',
    name: 'Jinnah International Airport',
    city: 'Karachi',
    province: 'Sindh',
    timezone: 'GMT+5',
    elevation: '100 ft (30 m)',
    coordinates: [24.9065, 67.1608],
    runways: [
      { designation: '07L/25R', length: '3,400 m (11,155 ft)', surface: 'Concrete' },
      { designation: '07R/25L', length: '3,400 m (11,155 ft)', surface: 'Asphalt' }
    ],
    details: 'Pakistan\'s busiest airport, serving as the primary hub for Pakistan International Airlines (PIA) and various private carriers. Named after Quaid-e-Azam Muhammad Ali Jinnah.'
  },
  {
    iata: 'LHR',
    icao: 'OPLA',
    name: 'Allama Iqbal International Airport',
    city: 'Lahore',
    province: 'Punjab',
    timezone: 'GMT+5',
    elevation: '702 ft (214 m)',
    coordinates: [31.5216, 74.4036],
    runways: [
      { designation: '18L/36R', length: '3,360 m (11,024 ft)', surface: 'Concrete' },
      { designation: '18R/36L', length: '2,900 m (9,514 ft)', surface: 'Asphalt' }
    ],
    details: 'The second largest civil airport in Pakistan, serving Lahore and the surrounding districts. Features a beautifully designed terminal inspired by Mughal architecture.'
  },
  {
    iata: 'ISB',
    icao: 'OPIS',
    name: 'Islamabad International Airport',
    city: 'Islamabad',
    province: 'Federal Capital',
    timezone: 'GMT+5',
    elevation: '1,902 ft (580 m)',
    coordinates: [33.5492, 72.8258],
    runways: [
      { designation: '10L/28R', length: '3,500 m (11,483 ft)', surface: 'Concrete' },
      { designation: '10R/28L', length: '3,500 m (11,483 ft)', surface: 'Concrete' }
    ],
    details: 'A state-of-the-art facility opened in 2018. It features Pakistan\'s first greenfield runway setup capable of handling large aircraft like the Airbus A380.'
  },
  {
    iata: 'PEW',
    icao: 'OPPS',
    name: 'Bacha Khan International Airport',
    city: 'Peshawar',
    province: 'Khyber Pakhtunkhwa',
    timezone: 'GMT+5',
    elevation: '1,175 ft (358 m)',
    coordinates: [33.9939, 71.5147],
    runways: [
      { designation: '17/35', length: '2,743 m (9,000 ft)', surface: 'Asphalt' }
    ],
    details: 'Serving Khyber Pakhtunkhwa province. Named after Khan Abdul Ghaffar Khan (Bacha Khan), a prominent Pashtun independence activist.'
  },
  {
    iata: 'MUX',
    icao: 'OPMT',
    name: 'Multan International Airport',
    city: 'Multan',
    province: 'Punjab',
    timezone: 'GMT+5',
    elevation: '407 ft (124 m)',
    coordinates: [30.2025, 71.4192],
    runways: [
      { designation: '18/36', length: '3,204 m (10,512 ft)', surface: 'Asphalt' }
    ],
    details: 'Serving the ancient city of Multan and southern Punjab. Recently upgraded to handle international wide-body airliner services.'
  },
  {
    iata: 'SKT',
    icao: 'OPST',
    name: 'Sialkot International Airport',
    city: 'Sialkot',
    province: 'Punjab',
    timezone: 'GMT+5',
    elevation: '801 ft (244 m)',
    coordinates: [32.5350, 74.3414],
    runways: [
      { designation: '04/22', length: '3,600 m (11,811 ft)', surface: 'Asphalt' }
    ],
    details: 'The first privately owned airport in Pakistan and South Asia, built by the Sialkot Chamber of Commerce. It boasts the longest runway in the region.'
  },
  {
    iata: 'LYP',
    icao: 'OPFA',
    name: 'Faisalabad International Airport',
    city: 'Faisalabad',
    province: 'Punjab',
    timezone: 'GMT+5',
    elevation: '607 ft (185 m)',
    coordinates: [31.3653, 72.9961],
    runways: [
      { designation: '03/21', length: '2,826 m (9,272 ft)', surface: 'Asphalt' }
    ],
    details: 'Serving Faisalabad and surrounding industrial hubs in central Punjab. Underwent major renovations in 2018 to support international passenger traffic.'
  },
  {
    iata: 'UET',
    icao: 'OPQT',
    name: 'Quetta International Airport',
    city: 'Quetta',
    province: 'Balochistan',
    timezone: 'GMT+5',
    elevation: '5,258 ft (1,603 m)',
    coordinates: [30.2514, 66.9372],
    runways: [
      { designation: '13/31', length: '3,658 m (12,000 ft)', surface: 'Asphalt' }
    ],
    details: 'One of the highest altitude airports in South Asia, serving the capital city of Balochistan province. Surrounded by mountain terrain.'
  }
];

export const getAirportByIata = (iata) => {
  return PAKISTANI_AIRPORTS.find(ap => ap.iata.toUpperCase() === iata.toUpperCase());
};

export const getAirportByIcao = (icao) => {
  return PAKISTANI_AIRPORTS.find(ap => ap.icao.toUpperCase() === icao.toUpperCase());
};

export const AIRPORT_SPEC_DB = {
  // Pakistani Airports
  'KHI': { city: 'Karachi', name: 'Jinnah International Airport', coords: [24.9065, 67.1608] },
  'LHE': { city: 'Lahore', name: 'Allama Iqbal International Airport', coords: [31.5216, 74.4036] },
  'LHR': { city: 'Lahore', name: 'Allama Iqbal International Airport', coords: [31.5216, 74.4036] },
  'ISB': { city: 'Islamabad', name: 'Islamabad International Airport', coords: [33.5492, 72.8258] },
  'PEW': { city: 'Peshawar', name: 'Bacha Khan International Airport', coords: [33.9939, 71.5147] },
  'MUX': { city: 'Multan', name: 'Multan International Airport', coords: [30.2025, 71.4192] },
  'SKT': { city: 'Sialkot', name: 'Sialkot International Airport', coords: [32.5350, 74.3414] },
  'LYP': { city: 'Faisalabad', name: 'Faisalabad International Airport', coords: [31.3653, 72.9961] },
  'UET': { city: 'Quetta', name: 'Quetta International Airport', coords: [30.2514, 66.9372] },
  'SKD': { city: 'Skardu', name: 'Skardu Airport', coords: [35.3402, 75.5367] },
  'KDU': { city: 'Skardu', name: 'Skardu Airport', coords: [35.3402, 75.5367] },
  'GWD': { city: 'Gwadar', name: 'Gwadar International Airport', coords: [25.2396, 62.3275] },
  'GIL': { city: 'Gilgit', name: 'Gilgit Airport', coords: [35.9189, 74.3332] },
  'SUG': { city: 'Sukkur', name: 'Sukkur Airport', coords: [27.7247, 68.7925] },
  'HDD': { city: 'Hyderabad', name: 'Hyderabad Airport', coords: [25.3283, 68.3667] },
  'WNS': { city: 'Nawabshah', name: 'Nawabshah Airport', coords: [26.2183, 68.3739] },
  'TUK': { city: 'Turbat', name: 'Turbat Airport', coords: [25.9839, 63.0189] },
  'CJL': { city: 'Chitral', name: 'Chitral Airport', coords: [35.8833, 71.8000] },
  'PJG': { city: 'Panjgur', name: 'Panjgur Airport', coords: [26.9553, 64.1333] },
  'DGI': { city: 'Dera Ghazi Khan', name: 'D.G. Khan Airport', coords: [29.9622, 70.4853] },
  'DSK': { city: 'Dera Ismail Khan', name: 'D.I. Khan Airport', coords: [31.8667, 70.8833] },

  // International Airports
  'DXB': { city: 'Dubai', name: 'Dubai International Airport', coords: [25.2532, 55.3657] },
  'SHJ': { city: 'Sharjah', name: 'Sharjah International Airport', coords: [25.3286, 55.5172] },
  'AUH': { city: 'Abu Dhabi', name: 'Abu Dhabi International Airport', coords: [24.4244, 54.6511] },
  'DOH': { city: 'Doha', name: 'Hamad International Airport', coords: [25.2611, 51.5650] },
  'MCT': { city: 'Muscat', name: 'Muscat International Airport', coords: [23.5933, 58.2844] },
  'JED': { city: 'Jeddah', name: 'King Abdulaziz International Airport', coords: [21.6796, 39.1565] },
  'RUH': { city: 'Riyadh', name: 'King Khalid International Airport', coords: [24.9576, 46.6988] },
  'MED': { city: 'Medina', name: 'Prince Mohammad bin Abdulaziz Airport', coords: [24.5534, 39.7051] },
  'BAH': { city: 'Bahrain', name: 'Bahrain International Airport', coords: [26.2708, 50.6336] },
  'DMM': { city: 'Dammam', name: 'King Fahd International Airport', coords: [26.4712, 49.7978] },
  'KWI': { city: 'Kuwait City', name: 'Kuwait International Airport', coords: [29.2244, 47.9689] },
  'MAN': { city: 'Manchester', name: 'Manchester Airport', coords: [53.3588, -2.2749] },
  'CDG': { city: 'Paris', name: 'Charles de Gaulle Airport', coords: [49.0097, 2.5479] },
  'AMS': { city: 'Amsterdam', name: 'Amsterdam Schiphol Airport', coords: [52.3086, 4.7639] },
  'FRA': { city: 'Frankfurt', name: 'Frankfurt Airport', coords: [50.0379, 8.5622] },
  'IST': { city: 'Istanbul', name: 'Istanbul Airport', coords: [41.2753, 28.7519] },
  'SAW': { city: 'Istanbul', name: 'Sabiha Gökçen Airport', coords: [40.8986, 29.3092] },
  'KBL': { city: 'Kabul', name: 'Kabul International Airport', coords: [34.5658, 69.2125] },
  'TAS': { city: 'Tashkent', name: 'Tashkent International Airport', coords: [41.2581, 69.2812] },
  'PEK': { city: 'Beijing', name: 'Beijing Capital Airport', coords: [40.0799, 116.6031] },
  'PKX': { city: 'Beijing', name: 'Beijing Daxing Airport', coords: [39.5098, 116.4105] },
  'CAN': { city: 'Guangzhou', name: 'Guangzhou Baiyun Airport', coords: [23.3924, 113.2988] },
  'PVG': { city: 'Shanghai', name: 'Shanghai Pudong Airport', coords: [31.1443, 121.8052] },
  'BKK': { city: 'Bangkok', name: 'Suvarnabhumi Airport', coords: [13.6900, 100.7501] },
  'KUL': { city: 'Kuala Lumpur', name: 'Kuala Lumpur International Airport', coords: [2.7456, 101.7099] },
  'SIN': { city: 'Singapore', name: 'Singapore Changi Airport', coords: [1.3644, 103.9915] },
  'JFK': { city: 'New York', name: 'John F. Kennedy International Airport', coords: [40.6413, -73.7781] },
  'ORD': { city: 'Chicago', name: 'O\'Hare International Airport', coords: [41.9742, -87.9073] },
  'YYZ': { city: 'Toronto', name: 'Toronto Pearson International Airport', coords: [43.6777, -79.6248] }
};

export const resolveAirportInfo = (iata) => {
  if (!iata) return null;
  return AIRPORT_SPEC_DB[iata.toUpperCase().trim()] || null;
};

export const getAirportCoords = (iata, defaultCoords) => {
  const info = resolveAirportInfo(iata);
  return info ? info.coords : defaultCoords;
};
