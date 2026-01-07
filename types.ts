
export interface Subject {
  id: string;
  name: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'no-class';

export interface AttendanceDay {
  [subjectId: string]: AttendanceStatus;
}

export interface AttendanceRecord {
  [date: string]: AttendanceDay; // date is in 'YYYY-MM-DD' format
}

export interface SemesterConfig {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

// Supabase Auth types (to avoid installing the package)
export interface User {
  id: string;
  app_metadata: { [key: string]: any };
  user_metadata: { [key: string]: any };
  aud: string;
  confirmation_sent_at?: string;
  recovery_sent_at?: string;
  email_change_sent_at?: string;
  new_email?: string;
  new_phone?: string;
  invited_at?: string;
  action_link?: string;
  email?: string;
  phone?: string;
  created_at: string;
  confirmed_at?: string;
  email_confirmed_at?: string;
  phone_confirmed_at?: string;
  last_sign_in_at?: string;
  role?: string;
  updated_at?: string;
  identities?: any[];
}

export interface Session {
  provider_token?: string | null;
  access_token: string;
  expires_in: number;
  expires_at?: number;
  refresh_token: string;
  token_type: string;
  user: User;
}
