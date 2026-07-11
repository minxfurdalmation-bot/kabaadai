import { KabaadaiUser, KabaadaiCollection } from '../types';

export const DEMO_USERS: KabaadaiUser[] = [
  {
    id: 'demo-picker-1',
    name: 'Arjun Kumar',
    phone: '9999999999',
    pincode: '400001',
    role: 'Picker',
    roleData: {},
    createdAt: new Date('2026-06-01T10:00:00Z').toISOString()
  },
  {
    id: 'demo-agg-1',
    name: 'Sanjay Rawat',
    phone: '8888888888',
    pincode: '400012',
    role: 'Aggregator',
    roleData: {
      centerName: 'Mumbai Eco-Sustain Hub',
      dailyCapacity: 2500
    },
    createdAt: new Date('2026-06-01T11:00:00Z').toISOString()
  },
  {
    id: 'demo-brand-1',
    name: 'Radhika Mehra',
    phone: '7777777777',
    pincode: '110001',
    role: 'Brand',
    roleData: {
      companyName: 'PureBeauty Global',
      productCategory: 'Beauty'
    },
    createdAt: new Date('2026-06-01T12:00:00Z').toISOString()
  }
];

// Presets for fast mocking in photo preview
export const SAMPLE_IMAGES = {
  Plastic: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 100 100"><rect width="100" height="100" rx="10" fill="%231e1e24" stroke="%23cf5c36" stroke-width="2"/><circle cx="50" cy="50" r="25" fill="%23cf5c36" fill-opacity="0.2"/><path d="M42 35v30c0 4 3 7 8 7s8-3 8-7V35" fill="none" stroke="%23cf5c36" stroke-width="4" stroke-linecap="round"/><path d="M46 35h8" fill="none" stroke="%23cf5c36" stroke-width="4"/><text x="50" y="90" font-family="sans-serif" font-size="8" fill="%23808092" text-anchor="middle" font-weight="bold">PET BOTTLES PILE</text></svg>`,
  Paper: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 100 100"><rect width="100" height="100" rx="10" fill="%231e1e24" stroke="%23cf5c36" stroke-width="2"/><circle cx="50" cy="50" r="25" fill="%23cf5c36" fill-opacity="0.2"/><path d="M35 30h30l10 10v35H35z" fill="none" stroke="%23cf5c36" stroke-width="4"/><path d="M42 45h20M42 55h20" fill="none" stroke="%23cf5c36" stroke-width="3"/><text x="50" y="90" font-family="sans-serif" font-size="8" fill="%23808092" text-anchor="middle" font-weight="bold">CARDBOARD BUNDLE</text></svg>`,
  Metal: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 100 100"><rect width="100" height="100" rx="10" fill="%231e1e24" stroke="%23cf5c36" stroke-width="2"/><circle cx="50" cy="50" r="25" fill="%23cf5c36" fill-opacity="0.2"/><path d="M35 35l15-15 30 30-15 15z" fill="none" stroke="%23cf5c36" stroke-width="4"/><path d="M30 70l20-20" fill="none" stroke="%23cf5c36" stroke-width="5" stroke-linecap="round"/><text x="50" y="90" font-family="sans-serif" font-size="8" fill="%23808092" text-anchor="middle" font-weight="bold">IRON SHRED SCRAP</text></svg>`,
  'E-waste': `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 100 100"><rect width="100" height="100" rx="10" fill="%231e1e24" stroke="%23cf5c36" stroke-width="2"/><circle cx="50" cy="50" r="25" fill="%23cf5c36" fill-opacity="0.2"/><rect x="35" y="35" width="30" height="30" rx="3" fill="none" stroke="%23cf5c36" stroke-width="4"/><path d="M35 45h30M45 35v30" fill="none" stroke="%23cf5c36" stroke-width="2"/><text x="50" y="90" font-family="sans-serif" font-size="8" fill="%23808092" text-anchor="middle" font-weight="bold">PCB CHIPS SCRAP</text></svg>`,
  Mixed: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 100 100"><rect width="100" height="100" rx="10" fill="%231e1e24" stroke="%23cf5c36" stroke-width="2"/><circle cx="50" cy="50" r="25" fill="%23cf5c36" fill-opacity="0.2"/><path d="M35 40l15-10 15 10-15 10zm0 15l15-10 15 10-15 10zm0 15l15-10 15 10-15 10z" fill="none" stroke="%23cf5c36" stroke-width="3" stroke-linejoin="round"/><text x="50" y="90" font-family="sans-serif" font-size="8" fill="%23808092" text-anchor="middle" font-weight="bold">MIXED INDUSTRIAL</text></svg>`
};

export const INITIAL_COLLECTIONS: KabaadaiCollection[] = [
  {
    id: 'col-1',
    pickerId: 'demo-picker-1',
    pincode: '400001',
    wasteType: 'Plastic',
    weightKg: 45,
    photoDataUrl: SAMPLE_IMAGES.Plastic,
    note: 'High density polyethylene collected from Fort area',
    lat: 18.9388,
    lng: 72.8339,
    timestamp: new Date('2026-07-10T14:30:00Z').toISOString(),
    status: 'verified',
    verifiedByAI: true,
    aiNotes: '✅ AI Verified: PET container image matches registered 45 kg density profile.',
    batchId: 'batch-101',
    payoutAmount: 180,
    paid: true
  },
  {
    id: 'col-2',
    pickerId: 'demo-picker-1',
    pincode: '400001',
    wasteType: 'Paper',
    weightKg: 120,
    photoDataUrl: SAMPLE_IMAGES.Paper,
    note: 'Old textbooks and corrugated cardboard stacks',
    lat: 18.9412,
    lng: 72.8256,
    timestamp: new Date('2026-07-11T06:15:00Z').toISOString(),
    status: 'pending',
    verifiedByAI: false,
    aiNotes: '⚠️ AI Flag: Registered weight exceeds 80 kg threshold. Manual scaling audit required.',
    batchId: null,
    payoutAmount: 480,
    paid: false
  },
  {
    id: 'col-3',
    pickerId: 'some-other-picker',
    pincode: '400012',
    wasteType: 'E-waste',
    weightKg: 12,
    photoDataUrl: SAMPLE_IMAGES['E-waste'],
    note: 'Sourced from repair shops near Lamington road',
    lat: 18.9612,
    lng: 72.8154,
    timestamp: new Date('2026-07-11T07:10:00Z').toISOString(),
    status: 'pending',
    verifiedByAI: true,
    aiNotes: '✅ AI Verified: Image matches assorted high-grade copper PCB pile scraps.',
    batchId: null,
    payoutAmount: 48,
    paid: false
  }
];
