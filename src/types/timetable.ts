export type Role = 'admin' | 'teacher' | 'student_parent';

export type RoomType = 'regular' | 'lab' | 'gym' | 'library';

export type LessonStatus = 'scheduled' | 'substituted' | 'cancelled';

export type NotificationChannel = 'sms' | 'push' | 'whatsapp';

export interface Profile {
  id: string;
  full_name: string;
  role: Role;
  email: string;
  phone: string;
  class_id?: string;
  approved: boolean;
}

export interface Teacher {
  id: string;
  profile_id: string;
  subjects: string[];
  max_hours_per_week: number;
  building_id: string;
}

export interface Room {
  id: string;
  number: string;
  building: string;
  floor: number;
  type: RoomType;
}

export interface Subject {
  id: string;
  name_ka: string;
  is_heavy: boolean;
  required_room_type?: RoomType;
}

export interface SchoolClass {
  id: string;
  name: string;
  grade: number;
  homeroom_room_id: string;
}

export interface TimeSlot {
  id: string;
  day: number; // 0 (Mon) - 4 (Fri)
  period: number; // 1 - 7
  start_time: string;
  end_time: string;
}

export interface TeacherAvailability {
  teacher_id: string;
  day: number;
  period: number;
  is_available: boolean;
}

export interface Lesson {
  id: string;
  class_id: string;
  subject_id: string;
  teacher_id: string;
  room_id: string;
  day: number;
  period: number;
  status: LessonStatus;
  original_teacher_id?: string;
}

export interface Absence {
  id: string;
  teacher_id: string;
  date: string; // YYYY-MM-DD
  day: number; // 0 - 4
  periods: number[];
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface ScoreBreakdownItem {
  label_ka: string;
  points: number;
  positive: boolean;
}

export interface Substitution {
  id: string;
  absence_id: string;
  lesson_id: string;
  proposed_teacher_id: string;
  proposed_room_id: string;
  score: number;
  breakdown: ScoreBreakdownItem[];
  explanation_ka?: string;
  status: 'pending' | 'approved' | 'rejected';
  decided_by?: string;
  decided_at?: string;
}

export interface NotificationItem {
  id: string;
  channel: NotificationChannel;
  recipient: string;
  recipient_role?: Role;
  message: string;
  sent_at: string;
  status: 'sent' | 'queued' | 'failed';
  provider: 'mock' | 'twilio' | 'whatsapp_api';
}

export interface ChangeLogEntry {
  id: string;
  action_ka: string;
  actor_name: string;
  actor_id: string;
  timestamp: string;
  previous_lessons: Lesson[];
  next_lessons: Lesson[];
  undone?: boolean;
}

export interface ConflictResult {
  type:
    | 'teacher_double_booking'
    | 'room_double_booking'
    | 'class_double_booking'
    | 'teacher_unavailable'
    | 'heavy_consecutive_warning';
  severity: 'error' | 'warning';
  message_ka: string;
  related_lesson_id?: string;
}

export interface SubstitutionCandidate {
  teacher_id: string;
  room_id: string;
  score: number;
  breakdown: ScoreBreakdownItem[];
  summary_ka: string;
}

export interface TimetableDataset {
  profiles: Profile[];
  teachers: Teacher[];
  rooms: Room[];
  subjects: Subject[];
  classes: SchoolClass[];
  time_slots: TimeSlot[];
  teacher_availability: TeacherAvailability[];
  lessons: Lesson[];
  absences: Absence[];
  substitutions: Substitution[];
  notifications: NotificationItem[];
  change_logs: ChangeLogEntry[];
}
