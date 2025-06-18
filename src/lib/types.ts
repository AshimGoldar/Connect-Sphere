export type Role = 'student' | 'mentor' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatarUrl?: string;
}

export interface AuthenticatedUser extends User {
  // Add any role-specific properties if needed after authentication
  // For example, if studentProfile or mentorProfile is fetched upon login
  studentProfileId?: string;
  mentorProfileId?: string;
}

export interface StudentProfile {
  id: string;
  userId: string;
  academicYear: string; // e.g., "Class 12", "Undergraduate Year 1"
  intendedMajor: string;
  targetColleges: string[];
  academicInterests: string[];
  bio: string;
}

export interface MentorProfile {
  id: string;
  userId: string;
  professionalExperience?: string;
  collegeAttended: string;
  degreeMajor: string;
  expertiseTags: string[]; // Areas of guidance
  bio: string;
  availabilitySlots: AvailabilitySlot[]; // Array of { date: string (YYYY-MM-DD), timeSlots: string[] (HH:mm) }
  acceptedSessionDurations: number[]; // e.g., [15, 30, 45, 60] in minutes
  hourlyRate?: number; // Optional, for future payment integration
}

export interface AvailabilitySlot {
  date: string; // YYYY-MM-DD
  timeSlots: string[]; // HH:mm format, e.g., ["09:00", "10:00"]
}

export interface Appointment {
  id: string;
  studentId: string;
  studentName: string; // Denormalized for easy display
  mentorId: string;
  mentorName: string; // Denormalized
  dateTime: string; // ISO string
  duration: number; // in minutes
  status: 'pending' | 'confirmed' | 'rescheduled_by_mentor' | 'cancelled' | 'completed';
  estimatedCost?: number; // Placeholder
  topic?: string; // Optional topic
  notes?: string; // Student notes for mentor
}

export interface OpenSession {
  id: string;
  mentorId: string;
  mentorName: string; // Denormalized
  title: string;
  description: string;
  dateTime: string; // ISO string
  duration: number; // in minutes
  topicTag: string;
  maxAttendees: number;
  registeredAttendees: string[]; // Array of student user IDs
  coverImageUrl?: string;
}

export interface PricingTier {
  duration: number; // minutes
  price: number; // USD
}

export interface PlatformSettings {
  appName: string;
  tagline: string;
  adminEmail: string;
  maintenanceMode: boolean;
  notificationPreferences: Record<string, boolean>; // placeholder
  securitySettings: Record<string, string>; // placeholder
  themeColor: string; // read-only display
  logoUrl?: string; // placeholder for upload
}

// For AI Mentor Match
export interface MatchedMentor {
  mentorProfile: MentorProfile & { user: User }; // Combined for display
  rank: number;
  reason: string;
}
