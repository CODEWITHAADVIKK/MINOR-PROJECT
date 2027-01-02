export interface StatusTimelineStop {
  station: string;
  code: string;
  status: 'departed' | 'current' | 'upcoming' | 'destination';
  statusLabel: string;
  timeText: string;
  platform: string;
}

export interface LiveStatusTrain {
  number: string;
  name: string;
  corridor: string;
  from: string;
  fromCode: string;
  to: string;
  toCode: string;
  scheduledDeparture: string;
  estimatedArrival: string;
  delayMinutes: number;
  statusLabel: string;
  currentStation: string;
  nextHalt: string;
  lastUpdated: string;
  aiConfidence: number;
  image: string;
  mapNodes: { x: number; y: number; label: string; state: 'departed' | 'current' | 'upcoming' | 'destination' }[];
  timeline: StatusTimelineStop[];
}

export const LIVE_STATUS_TRAINS: LiveStatusTrain[] = [
  {
    number: '12951',
    name: 'Mumbai Rajdhani Express',
    corridor: 'Western Corridor',
    from: 'New Delhi',
    fromCode: 'NDLS',
    to: 'Mumbai Central',
    toCode: 'MMCT',
    scheduledDeparture: '16:55',
    estimatedArrival: '08:35',
    delayMinutes: 0,
    statusLabel: 'On Time',
    currentStation: 'Kota Jn (KOTA)',
    nextHalt: 'Ratlam Jn (RTM)',
    lastUpdated: '2 min ago',
    aiConfidence: 94,
    image: '/images/image_2.png',
    mapNodes: [
      { x: 205, y: 112, label: 'New Delhi (NDLS)', state: 'departed' },
      { x: 165, y: 184, label: 'Kota Jn (Current)', state: 'current' },
      { x: 145, y: 238, label: 'Ratlam Jn (RTM)', state: 'upcoming' },
      { x: 122, y: 288, label: 'Mumbai (MMCT)', state: 'destination' },
    ],
    timeline: [
      { station: 'New Delhi', code: 'NDLS', status: 'departed', statusLabel: 'Departed', timeText: 'Dep: 16:55', platform: '3' },
      { station: 'Kota Jn', code: 'KOTA', status: 'current', statusLabel: 'At Station', timeText: 'Arr: 21:35 • Dep: 21:45', platform: '1' },
      { station: 'Ratlam Jn', code: 'RTM', status: 'upcoming', statusLabel: 'Upcoming', timeText: 'Est: 00:42', platform: '5' },
      { station: 'Vadodara Jn', code: 'BRC', status: 'upcoming', statusLabel: 'Upcoming', timeText: 'Est: 03:50', platform: '2' },
      { station: 'Mumbai Central', code: 'MMCT', status: 'destination', statusLabel: 'Destination', timeText: 'Est: 08:35', platform: '5' },
    ],
  },
  {
    number: '12952',
    name: 'Mumbai Tejas Rajdhani',
    corridor: 'Western Corridor',
    from: 'New Delhi',
    fromCode: 'NDLS',
    to: 'Mumbai Central',
    toCode: 'MMCT',
    scheduledDeparture: '16:55',
    estimatedArrival: '08:38',
    delayMinutes: 3,
    statusLabel: 'On Time',
    currentStation: 'Kota Jn (KOTA)',
    nextHalt: 'Vadodara Jn (BRC)',
    lastUpdated: '1 min ago',
    aiConfidence: 96,
    image: '/images/image_1.png',
    mapNodes: [
      { x: 205, y: 112, label: 'New Delhi (NDLS)', state: 'departed' },
      { x: 165, y: 184, label: 'Kota Jn (Current)', state: 'current' },
      { x: 145, y: 238, label: 'Vadodara Jn (BRC)', state: 'upcoming' },
      { x: 122, y: 288, label: 'Mumbai (MMCT)', state: 'destination' },
    ],
    timeline: [
      { station: 'New Delhi', code: 'NDLS', status: 'departed', statusLabel: 'Departed', timeText: 'Dep: 16:55', platform: '3' },
      { station: 'Kota Jn', code: 'KOTA', status: 'current', statusLabel: 'At Station', timeText: 'Arr: 21:30 • Dep: 21:40', platform: '2' },
      { station: 'Ratlam Jn', code: 'RTM', status: 'upcoming', statusLabel: 'Upcoming', timeText: 'Est: 00:38', platform: '4' },
      { station: 'Vadodara Jn', code: 'BRC', status: 'upcoming', statusLabel: 'Upcoming', timeText: 'Est: 03:48', platform: '2' },
      { station: 'Mumbai Central', code: 'MMCT', status: 'destination', statusLabel: 'Destination', timeText: 'Est: 08:38', platform: '1' },
    ],
  },
  {
    number: '22436',
    name: 'Vande Bharat Express',
    corridor: 'Northern Corridor',
    from: 'New Delhi',
    fromCode: 'NDLS',
    to: 'Varanasi Jn',
    toCode: 'BSB',
    scheduledDeparture: '06:00',
    estimatedArrival: '13:58',
    delayMinutes: 0,
    statusLabel: 'On Time',
    currentStation: 'Kanpur Central (CNB)',
    nextHalt: 'Prayagraj Jn (PRYJ)',
    lastUpdated: 'Just now',
    aiConfidence: 98,
    image: '/images/image_3.png',
    mapNodes: [
      { x: 145, y: 112, label: 'New Delhi (NDLS)', state: 'departed' },
      { x: 165, y: 184, label: 'Kanpur (Current)', state: 'current' },
      { x: 195, y: 238, label: 'Prayagraj (PRYJ)', state: 'upcoming' },
      { x: 218, y: 288, label: 'Varanasi (BSB)', state: 'destination' },
    ],
    timeline: [
      { station: 'New Delhi', code: 'NDLS', status: 'departed', statusLabel: 'Departed', timeText: 'Dep: 06:00', platform: '16' },
      { station: 'Kanpur Central', code: 'CNB', status: 'current', statusLabel: 'At Station', timeText: 'Arr: 10:08 • Dep: 10:12', platform: '4' },
      { station: 'Prayagraj Jn', code: 'PRYJ', status: 'upcoming', statusLabel: 'Upcoming', timeText: 'Est: 12:08', platform: '6' },
      { station: 'Gyanpur Road', code: 'GYN', status: 'upcoming', statusLabel: 'Upcoming', timeText: 'Est: 13:02', platform: '1' },
      { station: 'Varanasi Jn', code: 'BSB', status: 'destination', statusLabel: 'Destination', timeText: 'Est: 13:58', platform: '9' },
    ],
  },
];
