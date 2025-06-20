
"use client";
import type { User, Role, AuthenticatedUser } from '@/lib/types';
import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface AuthContextType {
  user: AuthenticatedUser | null;
  login: (email: string, roleOverride?: Role) => Promise<void>;
  register: (firstName: string, lastName: string, email: string, password?: string) => Promise<void>; // Password optional for mock
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Make MOCK_USERS mutable for the demo by declaring with let
let MOCK_USERS: Record<string, Omit<AuthenticatedUser, 'id'>> = {
  'student@example.com': { email: 'student@example.com', name: 'Alex Student', role: 'student', avatarUrl: 'https://placehold.co/100x100.png', studentProfileId: 'student_profile_1' },
  'mentor@example.com': { email: 'mentor@example.com', name: 'Dr. Emily Mentor', role: 'mentor', avatarUrl: 'https://placehold.co/100x100.png', mentorProfileId: 'mentor_profile_1' },
  'admin@example.com': { email: 'admin@example.com', name: 'Chris Admin', role: 'admin', avatarUrl: 'https://placehold.co/100x100.png' },
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('connectsphere-user');
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        // Ensure MOCK_USERS is updated if a user was registered in a previous session and stored
        // This is very much a hack for client-side demo persistence
        if (!MOCK_USERS[parsedUser.id] && parsedUser.id === parsedUser.email) {
            MOCK_USERS[parsedUser.id] = { 
                email: parsedUser.email, 
                name: parsedUser.name, 
                role: parsedUser.role, 
                avatarUrl: parsedUser.avatarUrl,
                studentProfileId: parsedUser.studentProfileId, // Important for new student
            };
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

  const register = useCallback(async (firstName: string, lastName: string, email: string, password?: string) => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    const userExists = Object.keys(MOCK_USERS).some(key => key.toLowerCase() === email.toLowerCase());
    if (userExists) {
      setLoading(false);
      throw new Error('An account with this email already exists.');
    }

    const newUser: AuthenticatedUser = {
      id: email, // Use email as ID for mock
      email: email,
      name: `${firstName} ${lastName}`,
      role: 'student', // Default role for new registrations
      avatarUrl: `https://placehold.co/100x100.png?text=${firstName.charAt(0)}${lastName.charAt(0)}`,
      studentProfileId: `student_profile_${Date.now()}`, // Generate a unique mock profile ID
    };

    MOCK_USERS[email] = { 
        email: newUser.email, 
        name: newUser.name, 
        role: newUser.role, 
        avatarUrl: newUser.avatarUrl,
        studentProfileId: newUser.studentProfileId,
    };
    setUser(newUser);
    localStorage.setItem('connectsphere-user', JSON.stringify(newUser));
    setLoading(false);
    router.push('/student/dashboard'); // Redirect to student dashboard after registration
  }, [router]);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('connectsphere-user');
    router.push('/login');
  }, [router]);
  
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};
