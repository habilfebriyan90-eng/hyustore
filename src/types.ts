export interface DurationOption {
  label: string;
  price: number; // in thousands (e.g., 45 = Rp45.000)
}

export interface PlanOption {
  name: string;
  durations: DurationOption[];
}

export interface AppItem {
  id: string;
  name: string;
  category: string;
  subtitle: string;
  note?: string;
  requiresEmail?: boolean;
  specialNotesTitle?: string;
  specialNotes?: string[];
  plans: PlanOption[];
  isHidden?: boolean;
  sortOrder?: number;
  source?: 'default' | 'firestore';
  isOverridden?: boolean;
}

export interface CartItem {
  key: string; // `${appId}|${planName}|${durationLabel}`
  appId: string;
  appName: string;
  planName: string;
  durationLabel: string;
  price: number; // in thousands
  qty: number;
  requiresEmail?: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  app: string;
  rating: number;
  comment: string;
  createdAt: Date | null;
}

export type ActiveTab = 'home' | 'pricelist' | 'cart' | 'testi';
