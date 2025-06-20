
export type Role = 'student' | 'mentor' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatarUrl?: string;
}

export interface AuthenticatedUser extends User {
  studentProfileId?: string;
  mentorProfileId?: string;
}

export interface AcademicRecord {
  id: string; // For key prop in React
  instituteName: string;
  major: string;
  startDate?: string; // ISO string or YYYY-MM-DD
  endDate?: string; // ISO string or YYYY-MM-DD
}

export interface ExtracurricularActivity {
  id: string; // For key prop in React
  title: string;
  description: string;
}

export interface StudentProfile {
  id:string; // Should match studentProfileId in AuthenticatedUser
  userId: string; // Should match User.id

  // Basic registration fields
  firstName: string;
  lastName: string;
  gender: string; // e.g., "male", "female", "other", "prefer_not_to_say"

  // Step 1: Basic Details
  aboutMe?: string;
  dateOfBirth?: string; // ISO string or YYYY-MM-DD
  contactNumber?: string;
  state?: string;
  country?: string;
  linkedinProfile?: string;
  hobbies?: string; // Comma-separated or array

  // Step 2: Academic Information
  academicRecords: AcademicRecord[];
  extracurricularActivities: ExtracurricularActivity[];
  
  // Legacy fields from previous simpler profile, can be merged or removed if redundant
  academicYear?: string; 
  intendedMajor?: string;
  targetColleges?: string[];
  academicInterests?: string[];
  bio?: string; // Could be same as aboutMe

  // Step 3: What are you looking for
  lookingForKeywords?: string; // Comma-separated or array
}

export interface MentorProfile {
  id: string;
  userId: string;
  professionalExperience?: string;
  collegeAttended: string;
  degreeMajor: string;
  expertiseTags: string[]; 
  bio: string;
  availabilitySlots: AvailabilitySlot[]; 
  acceptedSessionDurations: number[]; 
  hourlyRate?: number; 
}

export interface AvailabilitySlot {
  date: string; 
  timeSlots: string[]; 
}

export interface Appointment {
  id: string;
  studentId: string;
  studentName: string; 
  mentorId: string;
  mentorName: string; 
  dateTime: string; 
  duration: number; 
  status: 'pending' | 'confirmed' | 'rescheduled_by_mentor' | 'cancelled' | 'completed';
  estimatedCost?: number; 
  topic?: string; 
  notes?: string; 
}

export interface OpenSession {
  id: string;
  mentorId: string;
  mentorName: string; 
  title: string;
  description: string;
  dateTime: string; 
  duration: number; 
  topicTag: string;
  maxAttendees: number;
  registeredAttendees: string[]; 
  coverImageUrl?: string;
}

export interface PricingTier {
  duration: number; 
  price: number; 
}

export interface PlatformSettings {
  appName: string;
  tagline: string;
  adminEmail: string;
  maintenanceMode: boolean;
  notificationPreferences: Record<string, boolean>; 
  securitySettings: Record<string, string>; 
  themeColor: string; 
  logoUrl?: string; 
}

export interface MatchedMentor {
  mentorProfile: MentorProfile & { user: User }; 
  rank: number;
  reason: string;
}
