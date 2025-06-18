
"use client";
import type { User, Role, AuthenticatedUser } from '@/lib/types';
import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface AuthContextType {
  user: AuthenticatedUser | null;
  login: (email: string, roleOverride?: Role) => Promise<void>; // Role override for easy testing
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_USERS: Record<string, Omit<AuthenticatedUser, 'id'>> = {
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
    // Check local storage for saved user (simple persistence)
    try {
      const savedUser = localStorage.getItem('connectsphere-user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error("Failed to load user from local storage", error);
      localStorage.removeItem('connectsphere-user');
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, roleOverride?: Role) => {
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let foundUserKey = Object.keys(MOCK_USERS).find(key => key.toLowerCase() === email.toLowerCase());
    
    if (roleOverride) {
        // For easy switching during development/testing
        const roleUserKey = Object.keys(MOCK_USERS).find(key => MOCK_USERS[key].role === roleOverride);
        if (roleUserKey) foundUserKey = roleUserKey;
    }

    if (foundUserKey) {
      const userData = { ...MOCK_USERS[foundUserKey], id: foundUserKey }; // Use email as ID for mock
      setUser(userData);
      localStorage.setItem('connectsphere-user', JSON.stringify(userData));
      setLoading(false);
      // Redirect based on role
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
          router.push('/'); // Should not happen
      }
    } else {
      setLoading(false);
      throw new Error('User not found or invalid credentials.');
    }
  }, [router]);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('connectsphere-user');
    router.push('/login');
  }, [router]);
  
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};
