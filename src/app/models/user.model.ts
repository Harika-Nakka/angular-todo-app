export interface User {
  id: number;
  username: string;
  email: string;
  phone: string;
  password?: string; // Optional - only used for internal operations
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  phone: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}