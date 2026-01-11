
import { AppData } from './types';

export const COLORS = {
  background: '#0A1E29',
  card: '#112D3A',
  primary: '#00CFFF',
  success: '#00E6A8',
  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.4)',
  black: '#000000'
};

export const INITIAL_DATA: AppData = {
  business: {
    name: '',
    logo: '',
    slug: '',
    primaryColor: COLORS.primary
  },
  services: [],
  schedule: {
    0: { active: false, start: '09:00', end: '18:00' },
    1: { active: true, start: '09:00', end: '18:00' },
    2: { active: true, start: '09:00', end: '18:00' },
    3: { active: true, start: '09:00', end: '18:00' },
    4: { active: true, start: '09:00', end: '18:00' },
    5: { active: true, start: '09:00', end: '18:00' },
    6: { active: false, start: '09:00', end: '18:00' },
  },
  bookings: [],
  isSetupComplete: false,
  isIntroSeen: false
};

export const DURATION_OPTIONS = [
  { label: '15 mins', value: 15 },
  { label: '30 mins', value: 30 },
  { label: '45 mins', value: 45 },
  { label: '1 hr', value: 60 },
  { label: '1 hr 15 mins', value: 75 },
  { label: '1 hr 30 mins', value: 90 },
  { label: '2 hrs', value: 120 },
  { label: '2 hrs 30 mins', value: 150 },
  { label: '3 hrs', value: 180 },
  { label: '4 hrs', value: 240 },
  { label: '5 hrs', value: 300 },
  { label: 'Full day', value: 1440 }
];

export const WEEKDAYS_PT = [
  'Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'
];

export const WEEKDAYS_EN = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

export const formatDurationLabel = (mins: number) => {
  const option = DURATION_OPTIONS.find(o => o.value === mins);
  return option ? option.label : `${mins} mins`;
};
