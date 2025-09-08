export interface User {
  id: number;
  username: string;
  email: string;
  createdAt: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  success: boolean;
  message?: string;
}

export interface TokenValidationResponse {
  valid: boolean;
  message: string;
  status: number;
}