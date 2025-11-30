import { Elysia, t } from "elysia";
import { UserController } from "../controllers/user.controller";

/**
 * User Routes
 * Defines all user-related API routes
 */
export const userRoutes = (app: Elysia) => {
  const controller = new UserController();

  // Request/Response schemas
  const UserRegistrationSchema = t.Object({
    username: t.String({ minLength: 3, maxLength: 30 }),
    email: t.String({ format: "email" }),
    password: t.String({ minLength: 6, maxLength: 128 }),
    full_name: t.Optional(t.String({ minLength: 2, maxLength: 100 })),
    phone: t.Optional(t.String())
  });

  const UserLoginSchema = t.Object({
    username: t.String(),
    password: t.String()
  });

  const UserUpdateSchema = t.Object({
    full_name: t.Optional(t.String({ minLength: 2, maxLength: 100 })),
    email: t.Optional(t.String({ format: "email" })),
    phone: t.Optional(t.String())
  });

  const PasswordChangeSchema = t.Object({
    current_password: t.String(),
    new_password: t.String({ minLength: 6, maxLength: 128 })
  });

  return app
    // Authentication routes
    .group("/api/v1/auth", (app) =>
      app
        /**
         * POST /api/v1/auth/register
         * Register a new user
         */
        .post("/register", (context) => controller.register(context), {
          body: UserRegistrationSchema,
          detail: {
            summary: "Register User",
            description: "Register a new user account with username and password",
            tags: ["Authentication"]
          }
        })

        /**
         * POST /api/v1/auth/login
         * Login user
         */
        .post("/login", (context) => controller.login(context), {
          body: UserLoginSchema,
          detail: {
            summary: "Login User",
            description: "Authenticate user with username and password",
            tags: ["Authentication"]
          }
        })

        /**
         * POST /api/v1/auth/logout
         * Logout user
         */
        .post("/logout", (context) => controller.logout(context), {
          detail: {
            summary: "Logout User",
            description: "Logout current user and invalidate session",
            tags: ["Authentication"]
          }
        })

        /**
         * GET /api/v1/auth/me
         * Get current user info
         */
        .get("/me", (context) => controller.getCurrentUserInfo(context), {
          detail: {
            summary: "Get Current User",
            description: "Get information about the currently authenticated user",
            tags: ["Authentication"]
          }
        })
    )

    // User management routes
    .group("/api/v1/users", (app) =>
      app
        /**
         * GET /api/v1/users/profile
         * Get current user profile
         */
        .get("/profile", (context) => controller.getProfile(context), {
          detail: {
            summary: "Get User Profile",
            description: "Get the profile of the currently authenticated user",
            tags: ["Users"]
          }
        })

        /**
         * PUT /api/v1/users/profile
         * Update user profile
         */
        .put("/profile", (context) => controller.updateProfile(context), {
          body: UserUpdateSchema,
          detail: {
            summary: "Update User Profile",
            description: "Update the profile information of the current user",
            tags: ["Users"]
          }
        })

        /**
         * POST /api/v1/users/change-password
         * Change user password
         */
        .post("/change-password", (context) => controller.changePassword(context), {
          body: PasswordChangeSchema,
          detail: {
            summary: "Change Password",
            description: "Change the password for the current user",
            tags: ["Users"]
          }
        })

        /**
         * GET /api/v1/users
         * Get all users (admin endpoint)
         */
        .get("/", (context) => controller.getAllUsers(context), {
          query: t.Object({
            limit: t.Optional(t.String())
          }),
          detail: {
            summary: "Get All Users",
            description: "Get a list of all users (admin only)",
            tags: ["Users", "Admin"]
          }
        })

        /**
         * GET /api/v1/users/search
         * Search users
         */
        .get("/search", (context) => controller.searchUsers(context), {
          query: t.Object({
            q: t.String(),
            limit: t.Optional(t.String())
          }),
          detail: {
            summary: "Search Users",
            description: "Search users by username, email, or name",
            tags: ["Users"]
          }
        })

        /**
         * GET /api/v1/users/stats
         * Get user statistics
         */
        .get("/stats", (context) => controller.getUserStats(context), {
          detail: {
            summary: "Get User Statistics",
            description: "Get user registration and activity statistics",
            tags: ["Users", "Statistics"]
          }
        })

        /**
         * POST /api/v1/users/{id}/deactivate
         * Deactivate user account
         */
        .post("/:id/deactivate", (context) => controller.deactivateUser(context), {
          params: t.Object({
            id: t.String()
          }),
          detail: {
            summary: "Deactivate User",
            description: "Deactivate a user account (admin only)",
            tags: ["Users", "Admin"]
          }
        })

        /**
         * POST /api/v1/users/{id}/activate
         * Activate user account
         */
        .post("/:id/activate", (context) => controller.activateUser(context), {
          params: t.Object({
            id: t.String()
          }),
          detail: {
            summary: "Activate User",
            description: "Activate a user account (admin only)",
            tags: ["Users", "Admin"]
          }
        })
    );
};
