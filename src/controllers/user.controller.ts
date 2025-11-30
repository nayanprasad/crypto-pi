import { Context } from "elysia";
import { UserService } from "../services/user.service";
import { ErrorHandler } from "../utils/error-handler";
import { 
  UserRegistrationRequest, 
  UserLoginRequest, 
  UserUpdateRequest,
  PasswordChangeRequest
} from "../models/user";

/**
 * User Controller
 * Handles user-related API endpoints
 */
export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  /**
   * POST /api/v1/auth/register
   * Register a new user
   */
  async register(context: Context) {
    try {
      const body = context.body as UserRegistrationRequest;
      const result = await this.userService.register(body);
      
      return {
        success: true,
        data: result.user,
        message: result.message
      };
    } catch (error) {
      console.error("User registration failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * POST /api/v1/auth/login
   * Login user
   */
  async login(context: Context) {
    try {
      const body = context.body as UserLoginRequest;
      const ipAddress = this.getClientIP(context);
      const userAgent = this.getUserAgent(context);
      
      const result = await this.userService.login(body, ipAddress, userAgent);
      
      return {
        success: true,
        data: result,
        message: "Login successful"
      };
    } catch (error) {
      console.error("User login failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * POST /api/v1/auth/logout
   * Logout user
   */
  async logout(context: Context) {
    try {
      const token = this.extractToken(context);
      if (!token) {
        return ErrorHandler.createErrorResponse(401, "Access token required", "UNAUTHORIZED");
      }

      const result = await this.userService.logout(token);
      
      return {
        success: true,
        message: result.message
      };
    } catch (error) {
      console.error("User logout failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * GET /api/v1/users/profile
   * Get current user profile
   */
  async getProfile(context: Context) {
    try {
      const user = await this.getCurrentUser(context);
      if (!user) {
        return ErrorHandler.createErrorResponse(401, "Authentication required", "UNAUTHORIZED");
      }

      const profile = await this.userService.getUserProfile(user.id);
      
      return {
        success: true,
        data: profile,
        message: "Profile retrieved successfully"
      };
    } catch (error) {
      console.error("Get profile failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * PUT /api/v1/users/profile
   * Update user profile
   */
  async updateProfile(context: Context) {
    try {
      const user = await this.getCurrentUser(context);
      if (!user) {
        return ErrorHandler.createErrorResponse(401, "Authentication required", "UNAUTHORIZED");
      }

      const body = context.body as UserUpdateRequest;
      const updatedProfile = await this.userService.updateUserProfile(user.id, body);
      
      return {
        success: true,
        data: updatedProfile,
        message: "Profile updated successfully"
      };
    } catch (error) {
      console.error("Update profile failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * POST /api/v1/users/change-password
   * Change user password
   */
  async changePassword(context: Context) {
    try {
      const user = await this.getCurrentUser(context);
      if (!user) {
        return ErrorHandler.createErrorResponse(401, "Authentication required", "UNAUTHORIZED");
      }

      const body = context.body as PasswordChangeRequest;
      const result = await this.userService.changePassword(user.id, body);
      
      return {
        success: true,
        message: result.message
      };
    } catch (error) {
      console.error("Change password failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * GET /api/v1/users
   * Get all users (admin endpoint)
   */
  async getAllUsers(context: Context) {
    try {
      const { limit } = context.query as { limit?: string };
      const limitNumber = limit ? parseInt(limit) : 100;
      
      const users = await this.userService.getAllUsers(limitNumber);
      
      return {
        success: true,
        data: {
          users,
          count: users.length
        },
        message: "Users retrieved successfully"
      };
    } catch (error) {
      console.error("Get all users failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * GET /api/v1/users/search
   * Search users
   */
  async searchUsers(context: Context) {
    try {
      const { q, limit } = context.query as { q?: string; limit?: string };
      
      if (!q) {
        return ErrorHandler.createErrorResponse(400, "Search query is required", "VALIDATION_ERROR");
      }

      const limitNumber = limit ? parseInt(limit) : 20;
      const users = await this.userService.searchUsers(q, limitNumber);
      
      return {
        success: true,
        data: {
          users,
          count: users.length,
          query: q
        },
        message: "Search completed successfully"
      };
    } catch (error) {
      console.error("Search users failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * GET /api/v1/users/stats
   * Get user statistics
   */
  async getUserStats(context: Context) {
    try {
      const stats = await this.userService.getUserStats();
      
      return {
        success: true,
        data: stats,
        message: "User statistics retrieved successfully"
      };
    } catch (error) {
      console.error("Get user stats failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * POST /api/v1/users/{id}/deactivate
   * Deactivate user account
   */
  async deactivateUser(context: Context) {
    try {
      const { id } = context.params as { id: string };
      const result = await this.userService.deactivateUser(id);
      
      return {
        success: true,
        message: result.message
      };
    } catch (error) {
      console.error("Deactivate user failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * POST /api/v1/users/{id}/activate
   * Activate user account
   */
  async activateUser(context: Context) {
    try {
      const { id } = context.params as { id: string };
      const result = await this.userService.activateUser(id);
      
      return {
        success: true,
        message: result.message
      };
    } catch (error) {
      console.error("Activate user failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * GET /api/v1/auth/me
   * Get current authenticated user info
   */
  async getCurrentUserInfo(context: Context) {
    try {
      const user = await this.getCurrentUser(context);
      if (!user) {
        return ErrorHandler.createErrorResponse(401, "Authentication required", "UNAUTHORIZED");
      }

      return {
        success: true,
        data: user,
        message: "User info retrieved successfully"
      };
    } catch (error) {
      console.error("Get current user info failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * Helper methods
   */

  /**
   * Extract JWT token from Authorization header
   */
  private extractToken(context: Context): string | null {
    const authHeader = context.headers?.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    return authHeader.substring(7);
  }

  /**
   * Get current authenticated user
   */
  private async getCurrentUser(context: Context) {
    const token = this.extractToken(context);
    if (!token) {
      return null;
    }

    return await this.userService.verifyToken(token);
  }

  /**
   * Get client IP address
   */
  private getClientIP(context: Context): string {
    // Try to get IP from various headers
    const forwarded = context.headers?.['x-forwarded-for'];
    const realIP = context.headers?.['x-real-ip'];
    const clientIP = context.headers?.['x-client-ip'];
    
    if (forwarded) {
      return forwarded.toString().split(',')[0].trim();
    }
    if (realIP) {
      return realIP.toString();
    }
    if (clientIP) {
      return clientIP.toString();
    }
    
    return '0.0.0.0';
  }

  /**
   * Get user agent
   */
  private getUserAgent(context: Context): string {
    return context.headers?.['user-agent']?.toString() || 'Unknown';
  }
}
