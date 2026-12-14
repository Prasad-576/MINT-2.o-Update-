import { User } from '../types/user';

export type { User };

export interface LoginCredentials {
  email: string;
  password?: string;
}

export interface AuthResponse {
  user?: User;
  error?: string;
}
