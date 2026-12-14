import { createContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types/user';
import { LoginCredentials, AuthResponse } from '../auth/authTypes';
import { authService } from '../auth/authService';
import { getCurrentUser, setSession } from '../auth/authUtils';
import { mockEmployees, Employee } from '@data/mockData';

export interface AuthContextType {
  user: User | null;
  employee: Employee | null;
  login: (credentials: LoginCredentials) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => void;
  isLoading: boolean;
}

const DEFAULT_PROFILE_EXTRAS = {
  phone: '+1 (555) 234-5678',
  bio: 'Product Designer and Frontend Engineer specializing in team workflows, design systems, and rapid prototyping.',
  skills: ['UI/UX Design', 'React', 'TypeScript', 'Tailwind CSS', 'Figma', 'Design Systems'],
  department: 'Growth Marketing',
  joinDate: '2024-03-15',
  managerName: 'Sarah Chen',
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const current = getCurrentUser();
    if (current && (!current.skills || !current.bio)) {
      const merged = { ...DEFAULT_PROFILE_EXTRAS, ...current };
      setSession(merged);
      return merged;
    }
    return current;
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (currentUser) {
      if (!currentUser.skills || !currentUser.bio) {
        const merged = { ...DEFAULT_PROFILE_EXTRAS, ...currentUser };
        setSession(merged);
        setUser(merged);
      } else {
        setUser(currentUser);
      }
    }
  }, []);

  const employee = user?.employeeId
    ? mockEmployees.find((e) => e.id === user.employeeId) || null
    : null;

  const updateProfile = (updates: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      setSession(updated);
      return updated;
    });
  };

  const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
    setIsLoading(true);
    try {
      const res = await authService.login(credentials);
      if (res.user) {
        const enriched = { ...DEFAULT_PROFILE_EXTRAS, ...res.user };
        setSession(enriched);
        setUser(enriched);
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await authService.logout();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, employee, login, logout, updateProfile, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

