import { createHash, randomBytes, createHmac } from "crypto";
import { 
  User, 
  PublicUser,
  UserRegistrationRequest, 
  UserLoginRequest, 
  UserLoginResponse, 
  UserUpdateRequest,
  PasswordChangeRequest,
  UserValidationRules
} from "../models/user";
import { UserRepository } from "../repositories/user.repository";

/**
 * User Service
 * Simple user management with basic authentication
 */
export class UserService {
  private userRepo: UserRepository;
  private jwtSecret: string;
  private tokenExpiryTime: number = 24 * 60 * 60 * 1000; // 24 hours

  constructor() {
    this.userRepo = new UserRepository();
    this.jwtSecret = process.env.JWT_SECRET || "default_jwt_secret_change_in_production";
  }

  /**
   * Register a new user
   */
  async register(request: UserRegistrationRequest): Promise<{ user: PublicUser; message: string }> {
    try {
      // Validate registration request
      await this.validateRegistrationRequest(request);

      // Check if username already exists
      const existingUserByUsername = await this.userRepo.getUserByUsername(request.username);
      if (existingUserByUsername) {
        throw new Error("Username already exists");
      }

      // Check if email already exists
      const existingUserByEmail = await this.userRepo.getUserByEmail(request.email);
      if (existingUserByEmail) {
        throw new Error("Email already exists");
      }

      // Hash password
      const passwordHash = await this.hashPassword(request.password);

      // Create user object
      const newUser: Omit<User, 'id' | 'created_at' | 'updated_at'> = {
        username: request.username.toLowerCase(),
        email: request.email.toLowerCase(),
        password_hash: passwordHash,
        full_name: request.full_name,
        phone: request.phone,
        is_active: true
      };

      // Create user in database
      const createdUser = await this.userRepo.createUser(newUser);

      // Get public user data
      const publicUser = await this.userRepo.getPublicUser(createdUser.id);
      if (!publicUser) {
        throw new Error("Failed to retrieve user data");
      }

      return {
        user: publicUser,
        message: "Registration successful"
      };

    } catch (error) {
      console.error("Registration failed:", error);
      throw error;
    }
  }

  /**
   * Login user
   */
  async login(request: UserLoginRequest, ipAddress: string = '0.0.0.0', userAgent: string = 'API'): Promise<UserLoginResponse> {
    try {
      // Get user by username
      const user = await this.userRepo.getUserByUsername(request.username);
      if (!user) {
        throw new Error("Invalid username or password");
      }

      // Check if user is active
      if (!user.is_active) {
        throw new Error("Account is deactivated");
      }

      // Verify password
      const isPasswordValid = await this.verifyPassword(request.password, user.password_hash);
      if (!isPasswordValid) {
        throw new Error("Invalid username or password");
      }

      // Generate access token
      const accessToken = await this.generateAccessToken(user.id);
      const tokenHash = this.hashToken(accessToken);

      // Create session
      await this.userRepo.createSession({
        user_id: user.id,
        token_hash: tokenHash,
        ip_address: ipAddress,
        user_agent: userAgent,
        expires_at: new Date(Date.now() + this.tokenExpiryTime),
        is_active: true
      });

      // Update last login time
      await this.userRepo.updateLastLogin(user.id);

      // Get public user data
      const publicUser = await this.userRepo.getPublicUser(user.id);
      if (!publicUser) {
        throw new Error("Failed to retrieve user data");
      }

      return {
        user: publicUser,
        access_token: accessToken,
        expires_in: this.tokenExpiryTime / 1000, // in seconds
        token_type: 'Bearer'
      };

    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  }

  /**
   * Logout user
   */
  async logout(accessToken: string): Promise<{ message: string }> {
    try {
      const tokenHash = this.hashToken(accessToken);
      await this.userRepo.deactivateSession(tokenHash);
      return { message: "Logout successful" };
    } catch (error) {
      console.error("Logout failed:", error);
      throw error;
    }
  }

  /**
   * Verify access token and get user
   */
  async verifyToken(accessToken: string): Promise<PublicUser | null> {
    try {
      const tokenHash = this.hashToken(accessToken);
      const session = await this.userRepo.getSessionByToken(tokenHash);
      
      if (!session || !session.is_active) {
        return null;
      }

      // Check if token is expired
      if (session.expires_at < new Date()) {
        await this.userRepo.deactivateSession(tokenHash);
        return null;
      }

      // Get user data
      return await this.userRepo.getPublicUser(session.user_id);
    } catch (error) {
      console.error("Token verification failed:", error);
      return null;
    }
  }

  /**
   * Get user profile
   */
  async getUserProfile(userId: string): Promise<PublicUser> {
    try {
      const user = await this.userRepo.getPublicUser(userId);
      if (!user) {
        throw new Error("User not found");
      }
      return user;
    } catch (error) {
      console.error("Failed to get user profile:", error);
      throw error;
    }
  }

  /**
   * Update user profile
   */
  async updateUserProfile(userId: string, updates: UserUpdateRequest): Promise<PublicUser> {
    try {
      const user = await this.userRepo.getUserById(userId);
      if (!user) {
        throw new Error("User not found");
      }

      // Validate updates
      await this.validateProfileUpdates(updates);

      // Check if email is being changed and if it already exists
      if (updates.email && updates.email !== user.email) {
        const existingUser = await this.userRepo.getUserByEmail(updates.email);
        if (existingUser) {
          throw new Error("Email already exists");
        }
      }

      // Update user
      const success = await this.userRepo.updateUser(userId, updates);
      if (!success) {
        throw new Error("Failed to update user profile");
      }

      // Return updated profile
      const updatedUser = await this.userRepo.getPublicUser(userId);
      if (!updatedUser) {
        throw new Error("Failed to retrieve updated profile");
      }

      return updatedUser;
    } catch (error) {
      console.error("Failed to update user profile:", error);
      throw error;
    }
  }

  /**
   * Change user password
   */
  async changePassword(userId: string, request: PasswordChangeRequest): Promise<{ message: string }> {
    try {
      const user = await this.userRepo.getUserById(userId);
      if (!user) {
        throw new Error("User not found");
      }

      // Verify current password
      const isCurrentPasswordValid = await this.verifyPassword(request.current_password, user.password_hash);
      if (!isCurrentPasswordValid) {
        throw new Error("Current password is incorrect");
      }

      // Validate new password
      await this.validatePassword(request.new_password);

      // Hash new password
      const newPasswordHash = await this.hashPassword(request.new_password);

      // Update password
      await this.userRepo.updateUser(userId, { password_hash: newPasswordHash });

      return { message: "Password changed successfully" };
    } catch (error) {
      console.error("Password change failed:", error);
      throw error;
    }
  }

  /**
   * Get all users (admin function)
   */
  async getAllUsers(limit: number = 100): Promise<PublicUser[]> {
    try {
      return await this.userRepo.getAllUsers(limit);
    } catch (error) {
      console.error("Failed to get all users:", error);
      throw error;
    }
  }

  /**
   * Search users
   */
  async searchUsers(query: string, limit: number = 20): Promise<PublicUser[]> {
    try {
      return await this.userRepo.searchUsers(query, limit);
    } catch (error) {
      console.error("Failed to search users:", error);
      throw error;
    }
  }

  /**
   * Deactivate user account
   */
  async deactivateUser(userId: string): Promise<{ message: string }> {
    try {
      const success = await this.userRepo.updateUser(userId, { is_active: false });
      if (!success) {
        throw new Error("Failed to deactivate user");
      }
      return { message: "User account deactivated successfully" };
    } catch (error) {
      console.error("Failed to deactivate user:", error);
      throw error;
    }
  }

  /**
   * Activate user account
   */
  async activateUser(userId: string): Promise<{ message: string }> {
    try {
      const success = await this.userRepo.updateUser(userId, { is_active: true });
      if (!success) {
        throw new Error("Failed to activate user");
      }
      return { message: "User account activated successfully" };
    } catch (error) {
      console.error("Failed to activate user:", error);
      throw error;
    }
  }

  /**
   * Get user statistics
   */
  async getUserStats(): Promise<{
    total_users: number;
    active_users: number;
    inactive_users: number;
  }> {
    try {
      const allUsers = await this.userRepo.getAllUsers(10000); // Get all users
      const totalUsers = allUsers.length;
      const activeUsers = allUsers.filter(user => user.is_active).length;
      const inactiveUsers = totalUsers - activeUsers;

      return {
        total_users: totalUsers,
        active_users: activeUsers,
        inactive_users: inactiveUsers
      };
    } catch (error) {
      console.error("Failed to get user stats:", error);
      throw error;
    }
  }

  /**
   * Private helper methods
   */

  private async validateRegistrationRequest(request: UserRegistrationRequest): Promise<void> {
    // Validate username
    if (!request.username || request.username.length < UserValidationRules.username.min_length) {
      throw new Error(`Username must be at least ${UserValidationRules.username.min_length} characters long`);
    }

    if (request.username.length > UserValidationRules.username.max_length) {
      throw new Error(`Username must be less than ${UserValidationRules.username.max_length} characters`);
    }

    if (!UserValidationRules.username.pattern.test(request.username)) {
      throw new Error("Username can only contain letters, numbers, and underscores");
    }

    // Validate email
    if (!UserValidationRules.email.pattern.test(request.email)) {
      throw new Error("Invalid email format");
    }

    // Validate password
    await this.validatePassword(request.password);

    // Validate phone if provided
    if (request.phone && !UserValidationRules.phone.pattern.test(request.phone.replace(/\s|-/g, ""))) {
      throw new Error("Invalid phone number format");
    }

    // Validate full name if provided
    if (request.full_name && request.full_name.length < UserValidationRules.full_name.min_length) {
      throw new Error(`Full name must be at least ${UserValidationRules.full_name.min_length} characters long`);
    }
  }

  private async validateProfileUpdates(updates: UserUpdateRequest): Promise<void> {
    if (updates.email && !UserValidationRules.email.pattern.test(updates.email)) {
      throw new Error("Invalid email format");
    }

    if (updates.phone && !UserValidationRules.phone.pattern.test(updates.phone.replace(/\s|-/g, ""))) {
      throw new Error("Invalid phone number format");
    }

    if (updates.full_name && updates.full_name.length < UserValidationRules.full_name.min_length) {
      throw new Error(`Full name must be at least ${UserValidationRules.full_name.min_length} characters long`);
    }
  }

  private async validatePassword(password: string): Promise<void> {
    if (password.length < UserValidationRules.password.min_length) {
      throw new Error(`Password must be at least ${UserValidationRules.password.min_length} characters long`);
    }

    if (password.length > UserValidationRules.password.max_length) {
      throw new Error(`Password must be less than ${UserValidationRules.password.max_length} characters`);
    }
  }

  private async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(32).toString('hex');
    const hash = createHash('sha256').update(password + salt).digest('hex');
    return `${salt}:${hash}`;
  }

  private async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    const [salt, hash] = hashedPassword.split(':');
    const verifyHash = createHash('sha256').update(password + salt).digest('hex');
    return hash === verifyHash;
  }

  private async generateAccessToken(userId: string): Promise<string> {
    const payload = {
      userId,
      type: 'access',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor((Date.now() + this.tokenExpiryTime) / 1000)
    };

    // Simple JWT-like token (in production, use proper JWT library)
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payloadStr = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signature = createHmac('sha256', this.jwtSecret).update(`${header}.${payloadStr}`).digest('base64url');
    
    return `${header}.${payloadStr}.${signature}`;
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}