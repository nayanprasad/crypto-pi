import { User, PublicUser, UserSession } from "../models/user";
import { prisma } from "../lib/prisma";
import { Prisma } from "@prisma/client";

/**
 * User Repository
 * Data access layer for user operations using Prisma
 */
export class UserRepository {

  /**
   * Create a new user
   */
  async createUser(user: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<User> {
    try {
      const newUser = await prisma.user.create({
        data: {
          username: user.username,
          email: user.email,
          passwordHash: user.password_hash,
          fullName: user.full_name,
          phone: user.phone,
          isActive: user.is_active ?? true,
        },
      });
      
      console.log(`Created user: ${newUser.id} (${newUser.username})`);
      return this.mapPrismaUserToUser(newUser);
    } catch (error) {
      console.error("Failed to create user:", error);
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new Error("Username or email already exists");
        }
      }
      throw new Error("User creation failed");
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(id: string): Promise<User | null> {
    try {
      const user = await prisma.user.findUnique({
        where: { id },
      });
      return user ? this.mapPrismaUserToUser(user) : null;
    } catch (error) {
      console.error("Failed to get user by ID:", error);
      return null;
    }
  }

  /**
   * Get user by username
   */
  async getUserByUsername(username: string): Promise<User | null> {
    try {
      const user = await prisma.user.findUnique({
        where: { username },
      });
      return user ? this.mapPrismaUserToUser(user) : null;
    } catch (error) {
      console.error("Failed to get user by username:", error);
      return null;
    }
  }

  /**
   * Get user by email
   */
  async getUserByEmail(email: string): Promise<User | null> {
    try {
      const user = await prisma.user.findUnique({
        where: { email },
      });
      return user ? this.mapPrismaUserToUser(user) : null;
    } catch (error) {
      console.error("Failed to get user by email:", error);
      return null;
    }
  }

  /**
   * Update user
   */
  async updateUser(id: string, updates: Partial<User>): Promise<boolean> {
    try {
      const updateData: Prisma.UserUpdateInput = {};
      
      if (updates.username) updateData.username = updates.username;
      if (updates.email) updateData.email = updates.email;
      if (updates.password_hash) updateData.passwordHash = updates.password_hash;
      if (updates.full_name !== undefined) updateData.fullName = updates.full_name;
      if (updates.phone !== undefined) updateData.phone = updates.phone;
      if (updates.is_active !== undefined) updateData.isActive = updates.is_active;
      if (updates.last_login_at !== undefined) updateData.lastLoginAt = updates.last_login_at;

      await prisma.user.update({
        where: { id },
        data: updateData,
      });

      console.log(`Updated user: ${id}`);
      return true;
    } catch (error) {
      console.error("Failed to update user:", error);
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          return false; // User not found
        }
      }
      return false;
    }
  }

  /**
   * Update last login time
   */
  async updateLastLogin(id: string): Promise<boolean> {
    return this.updateUser(id, { last_login_at: new Date() });
  }

  /**
   * Get public user info (without sensitive data)
   */
  async getPublicUser(id: string): Promise<PublicUser | null> {
    try {
      const user = await this.getUserById(id);
      if (!user) return null;

      return {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        phone: user.phone,
        is_active: user.is_active,
        created_at: user.created_at,
        last_login_at: user.last_login_at
      };
    } catch (error) {
      console.error("Failed to get public user:", error);
      return null;
    }
  }

  /**
   * Check if username exists
   */
  async usernameExists(username: string): Promise<boolean> {
    try {
      const user = await prisma.user.findUnique({
        where: { username },
        select: { id: true },
      });
      return !!user;
    } catch (error) {
      console.error("Failed to check username existence:", error);
      return false;
    }
  }

  /**
   * Check if email exists
   */
  async emailExists(email: string): Promise<boolean> {
    try {
      const user = await prisma.user.findUnique({
        where: { email },
        select: { id: true },
      });
      return !!user;
    } catch (error) {
      console.error("Failed to check email existence:", error);
      return false;
    }
  }

  /**
   * Session Management
   */

  /**
   * Create user session
   */
  async createSession(session: Omit<UserSession, 'id' | 'created_at'>): Promise<UserSession> {
    try {
      const newSession = await prisma.userSession.create({
        data: {
          userId: session.user_id,
          tokenHash: session.token_hash,
          ipAddress: session.ip_address,
          userAgent: session.user_agent,
          expiresAt: session.expires_at,
          isActive: session.is_active ?? true,
        },
      });

      return this.mapPrismaSessionToSession(newSession);
    } catch (error) {
      console.error("Failed to create session:", error);
      throw new Error("Session creation failed");
    }
  }

  /**
   * Get session by token hash
   */
  async getSessionByToken(tokenHash: string): Promise<UserSession | null> {
    try {
      const session = await prisma.userSession.findUnique({
        where: { 
          tokenHash,
        },
      });
      return session && session.isActive ? this.mapPrismaSessionToSession(session) : null;
    } catch (error) {
      console.error("Failed to get session by token:", error);
      return null;
    }
  }

  /**
   * Deactivate session
   */
  async deactivateSession(tokenHash: string): Promise<boolean> {
    try {
      await prisma.userSession.update({
        where: { tokenHash },
        data: { isActive: false },
      });
      return true;
    } catch (error) {
      console.error("Failed to deactivate session:", error);
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          return false; // Session not found
        }
      }
      return false;
    }
  }

  /**
   * Get user count
   */
  async getUserCount(): Promise<number> {
    try {
      return await prisma.user.count();
    } catch (error) {
      console.error("Failed to get user count:", error);
      return 0;
    }
  }

  /**
   * Get all users (for admin)
   */
  async getAllUsers(limit: number = 100): Promise<PublicUser[]> {
    try {
      const users = await prisma.user.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          username: true,
          email: true,
          fullName: true,
          phone: true,
          isActive: true,
          createdAt: true,
          lastLoginAt: true,
        },
      });

      return users.map(user => ({
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.fullName,
        phone: user.phone,
        is_active: user.isActive,
        created_at: user.createdAt,
        last_login_at: user.lastLoginAt,
      }));
    } catch (error) {
      console.error("Failed to get all users:", error);
      return [];
    }
  }

  /**
   * Search users by username or email
   */
  async searchUsers(query: string, limit: number = 20): Promise<PublicUser[]> {
    try {
      const searchTerm = `%${query.toLowerCase()}%`;
      
      const users = await prisma.user.findMany({
        where: {
          OR: [
            { username: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } },
            { fullName: { contains: query, mode: 'insensitive' } },
          ],
        },
        take: limit,
        select: {
          id: true,
          username: true,
          email: true,
          fullName: true,
          phone: true,
          isActive: true,
          createdAt: true,
          lastLoginAt: true,
        },
      });

      return users.map(user => ({
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.fullName,
        phone: user.phone,
        is_active: user.isActive,
        created_at: user.createdAt,
        last_login_at: user.lastLoginAt,
      }));
    } catch (error) {
      console.error("Failed to search users:", error);
      return [];
    }
  }

  /**
   * Clear all data (for testing)
   */
  async clear(): Promise<void> {
    try {
      await prisma.userSession.deleteMany();
      await prisma.user.deleteMany();
      console.log("Cleared all user data");
    } catch (error) {
      console.error("Failed to clear user data:", error);
    }
  }

  /**
   * Map Prisma User to internal User type
   */
  private mapPrismaUserToUser(prismaUser: any): User {
    return {
      id: prismaUser.id,
      username: prismaUser.username,
      email: prismaUser.email,
      password_hash: prismaUser.passwordHash,
      full_name: prismaUser.fullName,
      phone: prismaUser.phone,
      is_active: prismaUser.isActive,
      created_at: prismaUser.createdAt,
      updated_at: prismaUser.updatedAt,
      last_login_at: prismaUser.lastLoginAt,
    };
  }

  /**
   * Map Prisma UserSession to internal UserSession type
   */
  private mapPrismaSessionToSession(prismaSession: any): UserSession {
    return {
      id: prismaSession.id,
      user_id: prismaSession.userId,
      token_hash: prismaSession.tokenHash,
      ip_address: prismaSession.ipAddress,
      user_agent: prismaSession.userAgent,
      created_at: prismaSession.createdAt,
      expires_at: prismaSession.expiresAt,
      is_active: prismaSession.isActive,
    };
  }
}