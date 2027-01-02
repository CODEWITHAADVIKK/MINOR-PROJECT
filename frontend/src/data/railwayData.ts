export interface Station {
  code: string;
  name: string;
  city: string;
  state: string;
}

export interface Journey {
  id: string;
  from: string;
  to: string;
  fromCode: string;
  toCode: string;
  corridor: string;
  duration: string;
  distance: string;
  image: string;
  imageAlt: string;
  trains: string;
  highlights: string;
}

export interface TrainResult {
  number: string;
  name: string;
  type: 'Rajdhani Express' | 'Duronto Express' | 'Superfast Express' | 'Vande Bharat' | 'Shatabdi';
  from: string;
  fromCode: string;
  to: string;
  toCode: string;
  departure: string;
  arrival: string;
  duration: string;
  durationMinutes: number;
  stopsCount: number;
  runsLabel: string;
  classes: string[];
  aiConfidence: number;
  etaDelta: string;
  status: 'On Time' | 'Slight Delay' | 'Early Arrival';
  departureWindow: 'morning' | 'afternoon' | 'evening' | 'night';
  image: string;
  intermediateStops: string[];
}

export interface RouteCorridor {
  id: string;
  name: string;
  from: string;
  to: string;
  fromCode: string;
  toCode: string;
  via: string;
  distance: string;
  duration: string;
  dailyServices: number;
  avgPunctuality: string;
  featuredTrain: string;
}

export interface LiveStop {
  station: string;
  code: string;
  scheduled: string;
  estimated: string;
  platform: string;
  status: 'departed' | 'current' | 'upcoming';
  delayMin: number;
}

export interface TwinNode {
  id: string;
  code: string;
  city: string;
  x: number;
  y: number;
  zone: string;
  activeTrains: number;
  avgDelay: string;
  congestion: 'Low' | 'Moderate' | 'Elevated';
  isMajor?: boolean;
}

export interface TwinEdge {
  from: string;
  to: string;
  corridor: string;
  density: 'normal' | 'high' | 'optimal';
}

export const STATIONS: Station[] = [
  { code: 'NDLS', name: 'New Delhi', city: 'New Delhi', state: 'Delhi' },
  { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai', state: 'Maharashtra' },
  { code: 'BSB', name: 'Varanasi Jn', city: 'Varanasi', state: 'Uttar Pradesh' },
  { code: 'HWH', name: 'Howrah Jn', city: 'Kolkata', state: 'West Bengal' },
  { code: 'MAS', name: 'Chennai Central', city: 'Chennai', state: 'Tamil Nadu' },
  { code: 'SBC', name: 'KSR Bengaluru', city: 'Bengaluru', state: 'Karnataka' },
  { code: 'BPL', name: 'Bhopal Jn', city: 'Bhopal', state: 'Madhya Pradesh' },
  { code: 'ADI', name: 'Ahmedabad Jn', city: 'Ahmedabad', state: 'Gujarat' },
  { code: 'SC', name: 'Secunderabad Jn', city: 'Hyderabad', state: 'Telangana' },
  { code: 'LKO', name: 'Lucknow NR', city: 'Lucknow', state: 'Uttar Pradesh' },
  { code: 'JP', name: 'Jaipur Jn', city: 'Jaipur', state: 'Rajasthan' },
  { code: 'PNBE', name: 'Patna Jn', city: 'Patna', state: 'Bihar' },
  { code: 'MAO', name: 'Madgaon Jn', city: 'Goa', state: 'Goa' },
  { code: 'PUNE', name: 'Pune Jn', city: 'Pune', state: 'Maharashtra' },
];

export const TRAVEL_CLASSES = [
  { code: 'ALL', label: 'All Classes' },
  { code: '1A', label: '1A · First AC' },
  { code: '2A', label: '2A · AC 2 Tier' },
  { code: '3A', label: '3A · AC 3 Tier' },
  { code: 'EC', label: 'EC · Exec. Chair' },
  { code: 'CC', label: 'CC · Chair Car' },
];

export const FEATURED_JOURNEYS: Journey[] = [
  {
    id: 'western-trunk',
    from: 'New Delhi',
    to: 'Mumbai Central',
    fromCode: 'NDLS',
    toCode: 'MMCT',
    corridor: 'Western Trunk Corridor',
    duration: '15h 32m',
    distance: '1,384 km',
    image: '/images/image_2.png',
    imageAlt: 'Luxury express train crossing a coastal stone arch viaduct at sunset',
    trains: '12951 Rajdhani · 12953 August Kranti',
    highlights: 'Via Kota, Ratlam & Vadodara — sweeping dusk views across Western India.',
  },
  {
    id: 'northern-heritage',
    from: 'New Delhi',
    to: 'Varanasi Jn',
    fromCode: 'NDLS',
    toCode: 'BSB',
    corridor: 'High-Speed Heritage Spine',
    duration: '08h 00m',
    distance: '759 km',
    image: '/images/image_3.png',
    imageAlt: 'Passenger express train traversing a misty mountain steel arch bridge at golden hour',
    trains: '22436 Vande Bharat · 22416 Express',
    highlights: 'Precision Vande Bharat service via Kanpur Central & Prayagraj Jn.',
  },
  {
    id: 'southern-corridor',
    from: 'Chennai Central',
    to: 'KSR Bengaluru',
    fromCode: 'MAS',
    toCode: 'SBC',
    corridor: 'Southern Express Corridor',
    duration: '04h 25m',
    distance: '362 km',
    image: '/images/image_4.png',
    imageAlt: 'Vande Bharat Express awaiting departure at New Delhi station platform',
    trains: '20607 Vande Bharat · 12007 Shatabdi',
    highlights: 'Rapid intercity connection via Katpadi Jn & Jolarpettai.',
  },
];

export const POPULAR_ROUTES: RouteCorridor[] = [
  {
    id: 'ndls-mmct',
    name: 'Capital to Financial Coast',
    from: 'New Delhi',
    to: 'Mumbai Central',
    fromCode: 'NDLS',
    toCode: 'MMCT',
    via: 'Kota · Vadodara · Surat',
    distance: '1,384 km',
    duration: '15h 32m',
    dailyServices: 18,
    avgPunctuality: '96.4%',
    featuredTrain: '12951 Mumbai Rajdhani',
  },
  {
    id: 'ndls-bsb',
    name: 'Imperial Heritage Corridor',
    from: 'New Delhi',
    to: 'Varanasi Jn',
    fromCode: 'NDLS',
    toCode: 'BSB',
    via: 'Kanpur Central · Prayagraj',
    distance: '759 km',
    duration: '08h 00m',
    dailyServices: 14,
    avgPunctuality: '97.8%',
    featuredTrain: '22436 Vande Bharat Express',
  },
  {
    id: 'ndls-hwh',
    name: 'Grand Eastern Mainline',
    from: 'New Delhi',
    to: 'Howrah Jn',
    fromCode: 'NDLS',
    toCode: 'HWH',
    via: 'Prayagraj · Gaya · Asansol',
    distance: '1,451 km',
    duration: '17h 15m',
    dailyServices: 12,
    avgPunctuality: '91.2%',
    featuredTrain: '12302 Howrah Rajdhani',
  },
  {
    id: 'mas-sbc',
    name: 'Deccan Silicon Express',
    from: 'Chennai Central',
    to: 'KSR Bengaluru',
    fromCode: 'MAS',
    toCode: 'SBC',
    via: 'Katpadi Jn · Jolarpettai',
    distance: '362 km',
    duration: '04h 25m',
    dailyServices: 22,
    avgPunctuality: '98.1%',
    featuredTrain: '20607 MAS–MYS Vande Bharat',
  },
];

export const DEMO_TRAINS: TrainResult[] = [
  {
    number: '12952',
    name: 'Mumbai Tejas Rajdhani',
    type: 'Rajdhani Express',
    from: 'New Delhi',
    fromCode: 'NDLS',
    to: 'Mumbai Central',
    toCode: 'MMCT',
    departure: '16:55',
    arrival: '08:35',
    duration: '15h 40m',
    durationMinutes: 940,
    stopsCount: 6,
    runsLabel: 'Runs Daily',
    classes: ['1A', '2A', '3A'],
    aiConfidence: 94,
    etaDelta: '+3 min forecast',
    status: 'On Time',
    departureWindow: 'evening',
    image: '/images/image_2.png',
    intermediateStops: ['Kota Jn', 'Nagda Jn', 'Ratlam Jn', 'Vadodara Jn', 'Surat', 'Borivali'],
  },
  {
    number: '12954',
    name: 'August Kranti Rajdhani',
    type: 'Rajdhani Express',
    from: 'Hazrat Nizamuddin',
    fromCode: 'NZM',
    to: 'Mumbai Central',
    toCode: 'MMCT',
    departure: '17:15',
    arrival: '10:05',
    duration: '16h 50m',
    durationMinutes: 1010,
    stopsCount: 9,
    runsLabel: 'Runs Daily',
    classes: ['1A', '2A', '3A'],
    aiConfidence: 89,
    etaDelta: '+6 min forecast',
    status: 'On Time',
    departureWindow: 'evening',
    image: '/images/image_3.png',
    intermediateStops: ['Mathura Jn', 'Sawai Madhopur', 'Kota Jn', 'Ratlam Jn', 'Vadodara Jn', 'Bharuch', 'Surat', 'Vapi', 'Borivali'],
  },
  {
    number: '22210',
    name: 'NDLS–MMCT AC Duronto',
    type: 'Duronto Express',
    from: 'New Delhi',
    fromCode: 'NDLS',
    to: 'Mumbai Central',
    toCode: 'MMCT',
    departure: '22:10',
    arrival: '15:55',
    duration: '17h 45m',
    durationMinutes: 1065,
    stopsCount: 4,
    runsLabel: 'Runs Tue, Sat',
    classes: ['1A', '2A', '3A'],
    aiConfidence: 91,
    etaDelta: '+4 min forecast',
    status: 'On Time',
    departureWindow: 'night',
    image: '/images/image_1.png',
    intermediateStops: ['Kota Jn', 'Ratlam Jn', 'Vadodara Jn', 'Vasai Road'],
  },
  {
    number: '12904',
    name: 'Golden Temple Superfast',
    type: 'Superfast Express',
    from: 'New Delhi',
    fromCode: 'NDLS',
    to: 'Mumbai Central',
    toCode: 'MMCT',
    departure: '07:20',
    arrival: '03:45',
    duration: '20h 25m',
    durationMinutes: 1225,
    stopsCount: 14,
    runsLabel: 'Runs Daily',
    classes: ['1A', '2A', '3A', 'SL'],
    aiConfidence: 86,
    etaDelta: '+9 min forecast',
    status: 'Slight Delay',
    departureWindow: 'morning',
    image: '/images/image_4.png',
    intermediateStops: ['Mathura Jn', 'Bharatpur', 'Kota Jn', 'Ratlam Jn', 'Vadodara Jn', 'Surat', 'Borivali'],
  },
  {
    number: '22436',
    name: 'Vande Bharat Express',
    type: 'Vande Bharat',
    from: 'New Delhi',
    fromCode: 'NDLS',
    to: 'Varanasi Jn',
    toCode: 'BSB',
    departure: '06:00',
    arrival: '14:00',
    duration: '08h 00m',
    durationMinutes: 480,
    stopsCount: 2,
    runsLabel: 'Ex. Tue',
    classes: ['EC', 'CC'],
    aiConfidence: 98,
    etaDelta: 'On Schedule',
    status: 'On Time',
    departureWindow: 'morning',
    image: '/images/image_1.png',
    intermediateStops: ['Kanpur Central', 'Prayagraj Jn'],
  },
  {
    number: '12302',
    name: 'Howrah Rajdhani Express',
    type: 'Rajdhani Express',
    from: 'New Delhi',
    fromCode: 'NDLS',
    to: 'Howrah Jn',
    toCode: 'HWH',
    departure: '16:50',
    arrival: '09:55',
    duration: '17h 05m',
    durationMinutes: 1025,
    stopsCount: 7,
    runsLabel: 'Runs Daily',
    classes: ['1A', '2A', '3A'],
    aiConfidence: 91,
    etaDelta: '+11 min forecast',
    status: 'Slight Delay',
    departureWindow: 'evening',
    image: '/images/image_3.png',
    intermediateStops: ['Kanpur Central', 'Prayagraj Jn', 'Pt DD Upadhyaya', 'Gaya Jn', 'Parasnath', 'Dhanbad', 'Asansol'],
  },
  {
    number: '20607',
    name: 'Chennai–Mysuru Vande Bharat',
    type: 'Vande Bharat',
    from: 'Chennai Central',
    fromCode: 'MAS',
    to: 'KSR Bengaluru',
    toCode: 'SBC',
    departure: '05:50',
    arrival: '10:20',
    duration: '04h 30m',
    durationMinutes: 270,
    stopsCount: 2,
    runsLabel: 'Ex. Wed',
    classes: ['EC', 'CC'],
    aiConfidence: 97,
    etaDelta: '-2 min early',
    status: 'Early Arrival',
    departureWindow: 'morning',
    image: '/images/image_4.png',
    intermediateStops: ['Katpadi Jn', 'Jolarpettai Jn'],
  },
  {
    number: '12002',
    name: 'Bhopal Shatabdi Express',
    type: 'Shatabdi',
    from: 'New Delhi',
    fromCode: 'NDLS',
    to: 'Bhopal Jn',
    toCode: 'BPL',
    departure: '06:00',
    arrival: '14:40',
    duration: '08h 40m',
    durationMinutes: 520,
    stopsCount: 6,
    runsLabel: 'Runs Daily',
    classes: ['EC', 'CC'],
    aiConfidence: 95,
    etaDelta: 'On Schedule',
    status: 'On Time',
    departureWindow: 'morning',
    image: '/images/image_2.png',
    intermediateStops: ['Mathura Jn', 'Agra Cantt', 'Gwalior Jn', 'Jhansi Jn', 'Lalitpur', 'Bina Jn'],
  },
];

export const LIVE_TRACKING_FEEDS: Record<
  string,
  { name: string; number: string; speed: string; nextStop: string; eta: string; confidence: number; stops: LiveStop[] }
> = {
  '22436': {
    name: 'Vande Bharat Express',
    number: '22436',
    speed: '128 km/h',
    nextStop: 'Prayagraj Jn (PRYJ)',
    eta: '12:08 IST',
    confidence: 98,
    stops: [
      { station: 'New Delhi', code: 'NDLS', scheduled: '06:00', estimated: '06:00', platform: '16', status: 'departed', delayMin: 0 },
      { station: 'Kanpur Central', code: 'CNB', scheduled: '10:08', estimated: '10:09', platform: '4', status: 'departed', delayMin: 1 },
      { station: 'Prayagraj Jn', code: 'PRYJ', scheduled: '12:08', estimated: '12:08', platform: '6', status: 'current', delayMin: 0 },
      { station: 'Varanasi Jn', code: 'BSB', scheduled: '14:00', estimated: '13:58', platform: '9', status: 'upcoming', delayMin: -2 },
    ],
  },
  '12951': {
    name: 'Mumbai Tejas Rajdhani',
    number: '12951',
    speed: '130 km/h',
    nextStop: 'Vadodara Jn (BRC)',
    eta: '03:51 IST',
    confidence: 96,
    stops: [
      { station: 'New Delhi', code: 'NDLS', scheduled: '16:55', estimated: '16:55', platform: '3', status: 'departed', delayMin: 0 },
      { station: 'Kota Jn', code: 'KOTA', scheduled: '21:30', estimated: '21:34', platform: '1', status: 'departed', delayMin: 4 },
      { station: 'Vadodara Jn', code: 'BRC', scheduled: '03:48', estimated: '03:51', platform: '2', status: 'current', delayMin: 3 },
      { station: 'Mumbai Central', code: 'MMCT', scheduled: '08:35', estimated: '08:38', platform: '5', status: 'upcoming', delayMin: 3 },
    ],
  },
  '20607': {
    name: 'MAS–MYS Vande Bharat',
    number: '20607',
    speed: '112 km/h',
    nextStop: 'KSR Bengaluru (SBC)',
    eta: '10:18 IST',
    confidence: 97,
    stops: [
      { station: 'Chennai Central', code: 'MAS', scheduled: '05:50', estimated: '05:50', platform: '3', status: 'departed', delayMin: 0 },
      { station: 'Katpadi Jn', code: 'KPD', scheduled: '07:23', estimated: '07:22', platform: '2', status: 'departed', delayMin: -1 },
      { station: 'Jolarpettai Jn', code: 'JTJ', scheduled: '08:25', estimated: '08:24', platform: '1', status: 'current', delayMin: -1 },
      { station: 'KSR Bengaluru', code: 'SBC', scheduled: '10:20', estimated: '10:18', platform: '7', status: 'upcoming', delayMin: -2 },
    ],
  },
};

export const TWIN_NODES: TwinNode[] = [
  { id: 'NDLS', code: 'NDLS', city: 'New Delhi', x: 245, y: 125, zone: 'Northern Railway', activeTrains: 42, avgDelay: '+4m', congestion: 'Moderate', isMajor: true },
  { id: 'JP', code: 'JP', city: 'Jaipur', x: 195, y: 170, zone: 'North Western', activeTrains: 18, avgDelay: '+2m', congestion: 'Low' },
  { id: 'LKO', code: 'LKO', city: 'Lucknow', x: 315, y: 165, zone: 'Northern Railway', activeTrains: 24, avgDelay: '+5m', congestion: 'Moderate' },
  { id: 'BSB', code: 'BSB', city: 'Varanasi', x: 365, y: 185, zone: 'North Eastern', activeTrains: 29, avgDelay: '+3m', congestion: 'Low', isMajor: true },
  { id: 'PNBE', code: 'PNBE', city: 'Patna', x: 420, y: 190, zone: 'East Central', activeTrains: 21, avgDelay: '+8m', congestion: 'Elevated' },
  { id: 'HWH', code: 'HWH', city: 'Howrah', x: 475, y: 240, zone: 'Eastern Railway', activeTrains: 38, avgDelay: '+6m', congestion: 'Moderate', isMajor: true },
  { id: 'ADI', code: 'ADI', city: 'Ahmedabad', x: 140, y: 235, zone: 'Western Railway', activeTrains: 22, avgDelay: '+2m', congestion: 'Low' },
  { id: 'BPL', code: 'BPL', city: 'Bhopal', x: 265, y: 240, zone: 'West Central', activeTrains: 27, avgDelay: '+3m', congestion: 'Low', isMajor: true },
  { id: 'MMCT', code: 'MMCT', city: 'Mumbai', x: 155, y: 310, zone: 'Western Railway', activeTrains: 46, avgDelay: '+5m', congestion: 'Moderate', isMajor: true },
  { id: 'PUNE', code: 'PUNE', city: 'Pune', x: 185, y: 345, zone: 'Central Railway', activeTrains: 20, avgDelay: '+2m', congestion: 'Low' },
  { id: 'SC', code: 'SC', city: 'Hyderabad', x: 280, y: 355, zone: 'South Central', activeTrains: 31, avgDelay: '+3m', congestion: 'Low', isMajor: true },
  { id: 'SBC', code: 'SBC', city: 'Bengaluru', x: 255, y: 440, zone: 'South Western', activeTrains: 28, avgDelay: '+2m', congestion: 'Low', isMajor: true },
  { id: 'MAS', code: 'MAS', city: 'Chennai', x: 325, y: 430, zone: 'Southern Railway', activeTrains: 34, avgDelay: '+1m', congestion: 'Low', isMajor: true },
];

export const TWIN_EDGES: TwinEdge[] = [
  { from: 'NDLS', to: 'JP', corridor: 'Pink City Line', density: 'optimal' },
  { from: 'JP', to: 'ADI', corridor: 'Aravalli Link', density: 'optimal' },
  { from: 'ADI', to: 'MMCT', corridor: 'Western Spine', density: 'high' },
  { from: 'NDLS', to: 'LKO', corridor: 'Northern Mainline', density: 'normal' },
  { from: 'LKO', to: 'BSB', corridor: 'Awadh Heritage', density: 'optimal' },
  { from: 'BSB', to: 'PNBE', corridor: 'Gangetic Corridor', density: 'high' },
  { from: 'PNBE', to: 'HWH', corridor: 'Grand Eastern', density: 'high' },
  { from: 'NDLS', to: 'BPL', corridor: 'Golden Central', density: 'optimal' },
  { from: 'BPL', to: 'MMCT', corridor: 'Central Express', density: 'normal' },
  { from: 'BPL', to: 'SC', corridor: 'Grand Trunk', density: 'optimal' },
  { from: 'MMCT', to: 'PUNE', corridor: 'Deccan Queen Line', density: 'normal' },
  { from: 'PUNE', to: 'SC', corridor: 'Deccan Link', density: 'optimal' },
  { from: 'SC', to: 'SBC', corridor: 'Kacheguda Spine', density: 'optimal' },
  { from: 'SC', to: 'MAS', corridor: 'Coastal Link', density: 'normal' },
  { from: 'SBC', to: 'MAS', corridor: 'Southern Express', density: 'optimal' },
  { from: 'HWH', to: 'MAS', corridor: 'East Coast Mainline', density: 'normal' },
];
