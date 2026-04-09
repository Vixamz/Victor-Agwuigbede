export type ServiceType = 'Basic' | 'Deep' | 'Move-in/out' | 'Office';

export interface Booking {
  id: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  address: string;
  serviceType: ServiceType;
  date: string; // ISO date string
  timeSlot: string; // e.g., "09:00 - 11:00"
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  price: number;
  isUrgent: boolean;
  createdAt: string;
  notes?: string;
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: 'cleaner' | 'admin';
  availability: {
    [key: string]: string[]; // e.g., "2026-04-10": ["09:00", "11:00", "13:00"]
  };
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface Service {
  id: string;
  name: ServiceType;
  description: string;
  basePrice: number;
}
