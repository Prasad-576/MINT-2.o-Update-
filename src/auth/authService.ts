import { LoginCredentials, AuthResponse, User } from './authTypes';
import { setSession, clearSession } from './authUtils';
import { SEED_USERS } from './seedUsers';

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    return new Promise((resolve, reject) => {
      // Simulate network delay
      setTimeout(() => {
        const email = credentials.email.trim();
        const password = credentials.password?.trim();

        const match = SEED_USERS.find(
          (u) => u.email === email && u.password === password
        );

        if (match) {
          const user: User = {
            id: match.id,
            email: match.email,
            role: match.role,
            name: match.name,
            employeeId: match.employeeId,
          };
          setSession(user);
          resolve({ user });
        } else {
          reject(new Error('Invalid email or password.'));
        }
      }, 800);
    });
  },

  logout: async (): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        clearSession();
        resolve();
      }, 300);
    });
  },
};
