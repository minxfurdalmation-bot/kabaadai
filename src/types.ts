export type EcosystemRole = 'Picker' | 'Aggregator' | 'Brand';

export interface UserRoleData {
  centerName?: string;
  dailyCapacity?: number;
  companyName?: string;
  productCategory?: string;
}

export interface KabaadaiUser {
  id: string;
  name: string;
  phone: string;
  pincode: string;
  role: EcosystemRole;
  roleData: UserRoleData;
  createdAt: string;
}

export type WasteType = 'Plastic' | 'Paper' | 'Metal' | 'E-waste' | 'Mixed';

export interface KabaadaiCollection {
  id: string;
  pickerId: string;
  pincode: string;
  wasteType: WasteType;
  weightKg: number;
  photoDataUrl: string; // base64
  note: string;
  lat: number | null;
  lng: number | null;
  timestamp: string;
  status: 'pending' | 'verified' | 'flagged' | 'rejected';
  verifiedByAI: boolean;
  aiNotes: string;
  batchId: string | null;
  payoutAmount: number; // weightKg * 4
  paid: boolean;
}

export interface KabaadaiBatch {
  id: string;
  aggregatorId: string;
  collectionIds: string[];
  wasteType: WasteType;
  totalWeightKg: number;
  createdAt: string;
  status: 'open' | 'closed';
}

export interface KabaadaiCertificate {
  id: string;
  brandId: string;
  batchIds: string[];
  wasteType: WasteType;
  tonnageCredited: number; // weightKg / 1000
  costToBrand: number; // weightKg * 6
  issuedAt: string;
  certificateCode: string;
  filed: boolean;
}

