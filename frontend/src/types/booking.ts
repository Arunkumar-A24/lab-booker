export type LabZone = 'green' | 'yellow' | 'red';

export interface Booking {
  id: string;
  user_id: string;
  lab_zone: LabZone;
  booking_date: string;
  start_time: string;
  end_time: string;
  created_at: string;
  updated_at: string;
  profiles?: {
    username: string;
    email: string;
  };
}

export interface Profile {
  id: string;
  username: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export const LAB_ZONES: { id: LabZone; name: string; description: string }[] = [
  { id: 'green', name: 'Green Lab', description: 'Defensive / Safe' },
  { id: 'yellow', name: 'Yellow Lab', description: 'Testing / Staging' },
  { id: 'red', name: 'Red Lab', description: 'Offensive / Restricted' },
];

export const TIME_SLOTS: string[] = [
  '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30',
  '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'
];

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
}
