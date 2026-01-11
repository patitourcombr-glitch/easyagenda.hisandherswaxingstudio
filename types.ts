
export interface Service {
  id: string;
  name: string;
  price: number;
  duration: number; // minutes
  description: string;
}

export interface ScheduleDay {
  active: boolean;
  start: string;
  end: string;
}

export interface BusinessConfig {
  name: string;
  logo: string; // base64
  slug: string;
  primaryColor: string;
}

export interface Booking {
  id: string;
  serviceId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientBirthday?: string; // Novo: Dia/Mês
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
}

export interface AppData {
  business: BusinessConfig;
  services: Service[];
  schedule: Record<number, ScheduleDay>; // 0-6 days
  bookings: Booking[];
  isSetupComplete: boolean;
  isIntroSeen: boolean;
}

export enum SetupStep {
  Identity = 0,
  Services = 1,
  Schedule = 2,
  Preview = 3
}
