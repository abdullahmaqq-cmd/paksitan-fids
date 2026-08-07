import { PAKISTANI_AIRPORTS } from '../constants/airports';

// List of international/domestic airlines active in Pakistan
const AIRLINES = [
  { name: 'Pakistan International Airlines', iata: 'PK', icao: 'PIA' },
  { name: 'Airblue', iata: 'PA', icao: 'ABQ' },
  { name: 'Serene Air', iata: 'ER', icao: 'SEP' },
  { name: 'Fly Jinnah', iata: '9P', icao: 'FJH' },
  { name: 'AirSial', iata: 'PF', icao: 'SIF' },
  { name: 'Emirates', iata: 'EK', icao: 'UAE' },
  { name: 'Qatar Airways', iata: 'QR', icao: 'QTR' },
  { name: 'Etihad Airways', iata: 'EY', icao: 'ETD' },
  { name: 'Saudi Arabian Airlines', iata: 'SV', icao: 'SVA' },
  { name: 'Flydubai', iata: 'FZ', icao: 'FDB' }
];

// International airports external to Pakistan for routes
const FOREIGN_AIRPORTS = [
  { iata: 'DXB', icao: 'OMDB', name: 'Dubai International Airport', city: 'Dubai', country: 'UAE', coordinates: [25.2532, 55.3657] },
  { iata: 'DOH', icao: 'OTBD', name: 'Hamad International Airport', city: 'Doha', country: 'Qatar', coordinates: [25.2611, 51.5650] },
  { iata: 'JED', icao: 'OEJN', name: 'King Abdulaziz International Airport', city: 'Jeddah', country: 'Saudi Arabia', coordinates: [21.6796, 39.1565] },
  { iata: 'MCT', icao: 'OOMS', name: 'Muscat International Airport', city: 'Muscat', country: 'Oman', coordinates: [23.5933, 58.2814] },
  { iata: 'RUH', icao: 'OERK', name: 'King Khalid International Airport', city: 'Riyadh', country: 'Saudi Arabia', coordinates: [24.9576, 46.6988] },
  { iata: 'IST', icao: 'LTFM', name: 'Istanbul Airport', city: 'Istanbul', country: 'Turkey', coordinates: [41.2752, 28.7519] }
];

// Definition of standard flights that repeat daily
// times are in HH:MM format
const BASE_FLIGHT_TEMPLATES = [
  // Domestic
  { number: '300', airline: 'PK', origin: 'KHI', dest: 'LHR', time: '07:30', duration: 105 },
  { number: '301', airline: 'PK', origin: 'LHR', dest: 'KHI', time: '10:15', duration: 105 },
  { number: '308', airline: 'PK', origin: 'KHI', dest: 'ISB', time: '09:00', duration: 120 },
  { number: '309', airline: 'PK', origin: 'ISB', dest: 'KHI', time: '12:00', duration: 120 },
  { number: '401', airline: 'PA', origin: 'KHI', dest: 'LHR', time: '13:30', duration: 105 },
  { number: '402', airline: 'PA', origin: 'LHR', dest: 'KHI', time: '16:00', duration: 105 },
  { number: '503', airline: 'ER', origin: 'KHI', dest: 'ISB', time: '15:15', duration: 120 },
  { number: '504', airline: 'ER', origin: 'ISB', dest: 'KHI', time: '18:30', duration: 120 },
  { number: '121', airline: '9P', origin: 'KHI', dest: 'PEW', time: '08:00', duration: 130 },
  { number: '122', airline: '9P', origin: 'PEW', dest: 'KHI', time: '11:10', duration: 130 },
  { number: '143', airline: 'PF', origin: 'KHI', dest: 'MUX', time: '17:00', duration: 75 },
  { number: '144', airline: 'PF', origin: 'MUX', dest: 'KHI', time: '19:00', duration: 75 },
  { number: '342', airline: 'PK', origin: 'ISB', dest: 'PEW', time: '06:30', duration: 40 },
  { number: '281', airline: 'PK', origin: 'LHR', dest: 'UET', time: '11:30', duration: 90 },
  { number: '282', airline: 'PK', origin: 'UET', dest: 'LHR', time: '14:00', duration: 90 },
  { number: '181', airline: 'PF', origin: 'SKT', dest: 'KHI', time: '14:45', duration: 110 },
  { number: '182', airline: 'PF', origin: 'KHI', dest: 'SKT', time: '11:30', duration: 110 },
  { number: '321', airline: '9P', origin: 'LYP', dest: 'KHI', time: '20:15', duration: 100 },
  { number: '322', airline: '9P', origin: 'KHI', dest: 'LYP', time: '18:00', duration: 100 },
 
  // International Outbound
  { number: '612', airline: 'PK', origin: 'ISB', dest: 'LHR', time: '10:00', duration: 50 },
  { number: '213', airline: 'PK', origin: 'KHI', dest: 'DXB', time: '22:15', duration: 180 },
  { number: '233', airline: 'PK', origin: 'ISB', dest: 'JED', time: '14:00', duration: 300 },
  { number: '601', airline: 'EK', origin: 'KHI', dest: 'DXB', time: '09:30', duration: 180 },
  { number: '602', airline: 'EK', origin: 'DXB', dest: 'KHI', time: '18:10', duration: 180 },
  { number: '622', airline: 'QR', origin: 'DOH', dest: 'LHR', time: '08:45', duration: 210 },
  { number: '623', airline: 'QR', origin: 'LHR', dest: 'DOH', time: '13:00', duration: 210 },
  { number: '628', airline: 'QR', origin: 'ISB', dest: 'DOH', time: '03:40', duration: 220 },
  { number: '629', airline: 'QR', origin: 'DOH', dest: 'ISB', time: '21:10', duration: 220 },
  { number: '241', airline: 'EY', origin: 'LHR', dest: 'DXB', time: '19:40', duration: 190 }, // actually Abu Dhabi, mapping to DXB for ease
  { number: '333', airline: 'FZ', origin: 'DXB', dest: 'PEW', time: '12:30', duration: 180 },
  { number: '334', airline: 'FZ', origin: 'PEW', dest: 'DXB', time: '16:00', duration: 180 },
  { number: '853', airline: 'SV', origin: 'JED', dest: 'MUX', time: '11:00', duration: 270 },
  { number: '854', airline: 'SV', origin: 'MUX', dest: 'JED', time: '16:00', duration: 270 },
  { number: '782', airline: 'EK', origin: 'DXB', dest: 'SKT', time: '06:10', duration: 190 },
  { number: '783', airline: 'EK', origin: 'SKT', dest: 'DXB', time: '10:00', duration: 190 },
  { number: '170', airline: 'SV', origin: 'RUH', dest: 'UET', time: '14:20', duration: 240 },
  { number: '171', airline: 'SV', origin: 'UET', dest: 'RUH', time: '19:30', duration: 240 }
];

// Generate dynamic data for the active system date
export const generateDemoFlights = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();

  const flightsList = [];

  BASE_FLIGHT_TEMPLATES.forEach((tpl, idx) => {
    // Parse scheduled time
    const [hours, minutes] = tpl.time.split(':').map(Number);
    const scheduledDepDate = new Date(year, month, date, hours, minutes, 0);
    const scheduledArrDate = new Date(scheduledDepDate.getTime() + tpl.duration * 60 * 1000);

    // Get airline and airport meta
    const airlineMeta = AIRLINES.find(a => a.iata === tpl.airline);
    
    // Origin airport details
    let depAirport = PAKISTANI_AIRPORTS.find(a => a.iata === tpl.origin);
    let isDepPakistani = true;
    if (!depAirport) {
      depAirport = FOREIGN_AIRPORTS.find(a => a.iata === tpl.origin);
      isDepPakistani = false;
    }

    // Destination airport details
    let arrAirport = PAKISTANI_AIRPORTS.find(a => a.iata === tpl.dest);
    let isArrPakistani = true;
    if (!arrAirport) {
      arrAirport = FOREIGN_AIRPORTS.find(a => a.iata === tpl.dest);
      isArrPakistani = false;
    }

    // Determine delay (10% chance of a delay between 15 and 90 mins, 3% chance of cancellation)
    let delayMin = 0;
    let isCancelled = false;
    
    // Seeded random number generation based on template index to keep it stable on refreshing
    const randomSeed = (idx + date) % 100;
    if (randomSeed < 3) {
      isCancelled = true;
    } else if (randomSeed < 13) {
      delayMin = Math.round(15 + ((randomSeed * 7) % 75)); // 15 to 90 min delay
    }

    const estDepDate = new Date(scheduledDepDate.getTime() + delayMin * 60 * 1000);
    const estArrDate = new Date(scheduledArrDate.getTime() + delayMin * 60 * 1000);

    // Determine status relative to system clock
    let status = 'scheduled';
    if (isCancelled) {
      status = 'cancelled';
    } else if (now.getTime() > estArrDate.getTime()) {
      status = 'landed';
    } else if (now.getTime() > estDepDate.getTime()) {
      status = 'active';
    } else if (now.getTime() > estDepDate.getTime() - 20 * 60 * 1000) {
      // 20 minutes before departure
      status = 'gate_closed';
    } else if (now.getTime() > estDepDate.getTime() - 45 * 60 * 1000) {
      // 45 minutes before departure
      status = 'boarding';
    } else if (now.getTime() > estDepDate.getTime() - 60 * 60 * 1000) {
      // 1 hour before departure
      status = 'check_in';
    }

    // Generate gates and terminals
    const termDep = isDepPakistani ? (depAirport.iata === 'KHI' ? 'M' : depAirport.iata === 'ISB' ? '1' : 'T1') : '3';
    const gateDep = String(Math.floor(1 + (idx % 25)));
    const termArr = isArrPakistani ? (arrAirport.iata === 'KHI' ? 'M' : arrAirport.iata === 'ISB' ? '1' : 'T2') : '2';
    const gateArr = String(Math.floor(1 + ((idx + 5) % 25)));

    // Generate aircraft meta based on airline and route length
    let aircraftModel = 'Airbus A320';
    if (tpl.duration > 180) {
      aircraftModel = tpl.airline === 'PK' ? 'Boeing 777-300ER' : 'Airbus A350-900';
    } else if (tpl.duration > 300) {
      aircraftModel = 'Boeing 787-9';
    } else if (tpl.airline === 'EK') {
      aircraftModel = idx % 2 === 0 ? 'Boeing 777-300ER' : 'Airbus A380-800';
    }

    // Coordinates for tracking (only for active flights)
    let liveTrack = null;
    if (status === 'active') {
      const depCoords = depAirport.coordinates;
      const arrCoords = arrAirport.coordinates;
      
      // Calculate interpolation progress (0.0 to 1.0)
      const totalFlightTime = estArrDate.getTime() - estDepDate.getTime();
      const elapsedFlightTime = now.getTime() - estDepDate.getTime();
      const progress = Math.min(1.0, Math.max(0.0, elapsedFlightTime / totalFlightTime));
      
      // Basic linear interpolation of latitude/longitude
      const currentLat = depCoords[0] + (arrCoords[0] - depCoords[0]) * progress;
      const currentLng = depCoords[1] + (arrCoords[1] - depCoords[1]) * progress;

      // Simulated altitude (standard cruise 32000-38000 ft) and speed (430-480 kts)
      let currentAlt = 36000;
      let currentSpeed = 450;
      
      // Climbing/Descending phase details
      if (progress < 0.1) {
        // Climb phase
        currentAlt = Math.round(progress * 10 * 36000);
        currentSpeed = Math.round(250 + progress * 10 * 200);
      } else if (progress > 0.9) {
        // Descent phase
        const descentProgress = (1.0 - progress) * 10;
        currentAlt = Math.round(descentProgress * 36000);
        currentSpeed = Math.round(180 + descentProgress * 270);
      }

      liveTrack = {
        latitude: Number(currentLat.toFixed(4)),
        longitude: Number(currentLng.toFixed(4)),
        altitude: currentAlt,
        speed: currentSpeed,
        updated: now.toISOString(),
        is_ground: false
      };
    } else if (status === 'landed') {
      const arrCoords = arrAirport.coordinates;
      liveTrack = {
        latitude: arrCoords[0],
        longitude: arrCoords[1],
        altitude: 0,
        speed: 0,
        updated: now.toISOString(),
        is_ground: true
      };
    } else if (['scheduled', 'check_in', 'boarding', 'gate_closed'].includes(status)) {
      const depCoords = depAirport.coordinates;
      liveTrack = {
        latitude: depCoords[0],
        longitude: depCoords[1],
        altitude: 0,
        speed: 0,
        updated: now.toISOString(),
        is_ground: true
      };
    }

    flightsList.push({
      flight_id: `${airlineMeta.iata}${tpl.number}-${scheduledDepDate.getDate()}`,
      flight: {
        number: tpl.number,
        iata: `${airlineMeta.iata}${tpl.number}`,
        icao: `${airlineMeta.icao}${tpl.number}`
      },
      airline: {
        name: airlineMeta.name,
        iata: airlineMeta.iata,
        icao: airlineMeta.icao
      },
      departure: {
        airport: depAirport.name,
        city: depAirport.city,
        timezone: depAirport.timezone,
        iata: depAirport.iata,
        icao: depAirport.icao,
        terminal: termDep,
        gate: gateDep,
        scheduled: scheduledDepDate.toISOString(),
        estimated: estDepDate.toISOString(),
        delay: delayMin,
        coordinates: depAirport.coordinates
      },
      arrival: {
        airport: arrAirport.name,
        city: arrAirport.city,
        timezone: arrAirport.timezone,
        iata: arrAirport.iata,
        icao: arrAirport.icao,
        terminal: termArr,
        gate: gateArr,
        scheduled: scheduledArrDate.toISOString(),
        estimated: estArrDate.toISOString(),
        delay: delayMin,
        coordinates: arrAirport.coordinates
      },
      aircraft: {
        model: aircraftModel
      },
      flight_status: status,
      live: liveTrack
    });
  });

  return flightsList;
};
