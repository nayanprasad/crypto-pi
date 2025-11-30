/**
 * User Models
 * Basic user functionality with username/password authentication
 */

export interface User {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  full_name?: string;
  phone?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  last_login_at?: Date;
}

export interface PublicUser {
  id: string;
  username: string;
  email: string;
  full_name?: string;
  phone?: string;
  is_active: boolean;
  created_at: Date;
  last_login_at?: Date;
}

export interface UserRegistrationRequest {
  username: string;
  email: string;
  password: string;
  full_name?: string;
  phone?: string;
}

export interface UserLoginRequest {
  username: string;
  password: string;
}

export interface UserLoginResponse {
  user: PublicUser;
  access_token: string;
  expires_in: number;
  token_type: string;
}

export interface UserUpdateRequest {
  full_name?: string;
  email?: string;
  phone?: string;
}

export interface PasswordChangeRequest {
  current_password: string;
  new_password: string;
}

export interface UserSession {
  id: string;
  user_id: string;
  token_hash: string;
  ip_address: string;
  user_agent: string;
  created_at: Date;
  expires_at: Date;
  is_active: boolean;
}

/**
 * Validation Rules
 */
export const UserValidationRules = {
  username: {
    min_length: 3,
    max_length: 30,
    pattern: /^[a-zA-Z0-9_]+$/
  },
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    max_length: 255
  },
  password: {
    min_length: 6,
    max_length: 128
  },
  full_name: {
    min_length: 2,
    max_length: 100
  },
  phone: {
    pattern: /^(\+91|91)?[6-9]\d{9}$/
  }
};
