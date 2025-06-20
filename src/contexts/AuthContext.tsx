
"use client";
import type { User, Role, AuthenticatedUser, StudentProfile } from '@/lib/types';
import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';

interface AuthContextType {
  user: AuthenticatedUser | null;
  login: (email: string, roleOverride?: Role) => Promise<void>;
  register: (email: string, password?: string, profileData?: Partial<StudentProfile>) => Promise<void>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

let MOCK_USERS: Record<string, Omit<AuthenticatedUser, 'id'>> = {
  'student@example.com': { email: 'student@example.com', name: 'Alex Student', role: 'student', avatarUrl: 'https://placehold.co/100x100.png', studentProfileId: 'student_profile_1' },
  'mentor@example.com': { email: 'mentor@example.com', name: 'Dr. Emily Mentor', role: 'mentor', avatarUrl: 'https://placehold.co/100x100.png', mentorProfileId: 'mentor_profile_1' },
  'admin@example.com': { email: 'admin@example.com', name: 'Chris Admin', role: 'admin', avatarUrl: 'https://placehold.co/100x100.png' },
};

// Simple mock for student profiles, in a real app this would be a DB
let MOCK_STUDENT_PROFILES: Record<string, StudentProfile> = {
    'student_profile_1': {
        id: 'student_profile_1',
        userId: 'student@example.com',
        firstName: 'Alex',
        lastName: 'Student',
        gender: 'male',
        academicYear: 'Class 12',
        intendedMajor: 'Computer Science',
        targetColleges: ['Stanford University', 'MIT'],
        academicInterests: ['AI', 'Web Dev'],
        bio: 'Eager learner.',
        academicRecords: [],
        extracurricularActivities: [],
    }
};


export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('connectsphere-user');
      if (savedUser) {
        const parsedUser: AuthenticatedUser = JSON.parse(savedUser);
        if (!MOCK_USERS[parsedUser.id] && parsedUser.id === parsedUser.email) {
            MOCK_USERS[parsedUser.id] = { 
                email: parsedUser.email, 
                name: parsedUser.name, 
                role: parsedUser.role, 
                avatarUrl: parsedUser.avatarUrl,
                studentProfileId: parsedUser.studentProfileId,
            };
        }
        // Also restore profile if it exists from localStorage
        if (parsedUser.studentProfileId) {
            const savedProfile = localStorage.getItem(`connectsphere-profile-${parsedUser.studentProfileId}`);
            if (savedProfile && !MOCK_STUDENT_PROFILES[parsedUser.studentProfileId]) {
                MOCK_STUDENT_PROFILES[parsedUser.studentProfileId] = JSON.parse(savedProfile);
            }
        }
        setUser(parsedUser);
      }
    } catch (error) {
      console.error("Failed to load user from local storage", error);
      localStorage.removeItem('connectsphere-user');
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, roleOverride?: Role) => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let foundUserKey = Object.keys(MOCK_USERS).find(key => key.toLowerCase() === email.toLowerCase());
    
    if (roleOverride) {
        const roleUserKey = Object.keys(MOCK_USERS).find(key => MOCK_USERS[key].role === roleOverride);
        if (roleUserKey) foundUserKey = roleUserKey;
    }

    if (foundUserKey) {
      const userData = { ...MOCK_USERS[foundUserKey], id: foundUserKey };
      setUser(userData);
      localStorage.setItem('connectsphere-user', JSON.stringify(userData));
      setLoading(false);
      switch (userData.role) {
        case 'student':
          router.push('/student/dashboard');
          break;
        case 'mentor':
          router.push('/mentor/dashboard');
          break;
        case 'admin':
          router.push('/admin/dashboard');
          break;
        default:
          router.push('/');
      }
    } else {
      setLoading(false);
      throw new Error('User not found or invalid credentials.');
    }
  }, [router]);

  const register = useCallback(async (email: string, password?: string, profileData?: Partial<StudentProfile>) => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    const userExists = Object.keys(MOCK_USERS).some(key => key.toLowerCase() === email.toLowerCase());
    if (userExists) {
      setLoading(false);
      throw new Error('An account with this email already exists.');
    }
    
    const firstName = profileData?.firstName || 'New';
    const lastName = profileData?.lastName || 'User';

    const newUserId = email; // Use email as ID for mock
    const studentProfileId = `profile_${newUserId.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}`;

    const newUser: AuthenticatedUser = {
      id: newUserId, 
      email: email,
      name: `${firstName} ${lastName}`,
      role: 'student', 
      avatarUrl: `https://placehold.co/100x100.png?text=${firstName.charAt(0)}${lastName.charAt(0)}`,
      studentProfileId: studentProfileId,
    };
    
    const newStudentProfile: StudentProfile = {
        id: studentProfileId,
        userId: newUserId,
        firstName: firstName,
        lastName: lastName,
        gender: profileData?.gender || 'prefer_not_to_say',
        aboutMe: profileData?.aboutMe || '',
        dateOfBirth: profileData?.dateOfBirth,
        contactNumber: profileData?.contactNumber,
        state: profileData?.state,
        country: profileData?.country,
        linkedinProfile: profileData?.linkedinProfile,
        hobbies: profileData?.hobbies,
        academicRecords: profileData?.academicRecords || [],
        extracurricularActivities: profileData?.extracurricularActivities || [],
        lookingForKeywords: profileData?.lookingForKeywords,
    };

    MOCK_USERS[newUserId] = { 
        email: newUser.email, 
        name: newUser.name, 
        role: newUser.role, 
        avatarUrl: newUser.avatarUrl,
        studentProfileId: newUser.studentProfileId,
    };
    MOCK_STUDENT_PROFILES[studentProfileId] = newStudentProfile;

    setUser(newUser);
    localStorage.setItem('connectsphere-user', JSON.stringify(newUser));
    localStorage.setItem(`connectsphere-profile-${studentProfileId}`, JSON.stringify(newStudentProfile)); // Store profile for demo
    
    setLoading(false);
    router.push('/student/dashboard'); 
  }, [router]);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('connectsphere-user');
    // Optionally remove all profile data too, or handle it based on app logic
    // Object.keys(localStorage).forEach(key => {
    //   if (key.startsWith('connectsphere-profile-')) {
    //     localStorage.removeItem(key);
    //   }
    // });
    router.push('/login');
  }, [router]);
  
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};
