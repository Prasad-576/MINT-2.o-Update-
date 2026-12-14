export type AttendanceStatus = 'Present' | 'Late' | 'Absent' | 'Leave' | 'Holiday';

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  checkInAt?: string; // ISO string
  checkOutAt?: string; // ISO string
  status: AttendanceStatus;
  notes?: string;
}

export interface Holiday {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  type?: string;
}

