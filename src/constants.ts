import { Service } from './types';

export const TIME_SLOTS = [
  "08:00 - 10:00",
  "10:00 - 12:00",
  "12:00 - 14:00",
  "14:00 - 16:00",
  "16:00 - 18:00",
];

export const SERVICES: Service[] = [
  {
    id: '1',
    name: 'Basic',
    description: 'Standard home cleaning including dusting, vacuuming, and mopping.',
    basePrice: 80,
  },
  {
    id: '2',
    name: 'Deep',
    description: 'Thorough cleaning of all surfaces, including inside appliances and windows.',
    basePrice: 150,
  },
  {
    id: '3',
    name: 'Move-in/out',
    description: 'Comprehensive cleaning for empty homes to prepare for new residents.',
    basePrice: 200,
  },
  {
    id: '4',
    name: 'Office',
    description: 'Professional cleaning for workspaces and commercial areas.',
    basePrice: 120,
  },
];

export const URGENCY_FEE = 30;
