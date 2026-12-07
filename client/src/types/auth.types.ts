export type UserRole = 'user' | 'admin';

export interface SavedAddress {
  id: string;
  label: string;
  street: string;
  apartment?: string;
  city: string;
  state: string;
  zipCode: string;
  isDefault?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'user';
  isVerified: boolean;
  avatarUrl?: string;
  addresses: SavedAddress[];
  createdAt: string;
}

export interface Admin {
  id: string;
  name: string;
  email: string;
  role: 'admin';
  permissions: string[];
  createdAt: string;
}

export type AuthActor = User | Admin;

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
}

export interface AuthResponse<T extends AuthActor = AuthActor> {
  user: T;
  token: string;
  refreshToken?: string;
}
