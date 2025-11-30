import { Elysia } from "elysia";
import { ErrorHandler } from "./utils/error-handler";
import { transactionRoutes } from "./routes/transaction.routes";
import { webhookRoutes } from "./routes/webhook.routes";
import { healthRoutes } from "./routes/health.routes";
import { statsRoutes } from "./routes/stats.routes";
import { userRoutes } from "./routes/user.routes";
import walletScoreRoutes from "./routes/walletScoreRoutes";

/**
 * Crypto-to-INR Transaction API
 * Built with Elysia and Bun for high performance
 * 
 * Architecture:
 * - Controllers: Handle business logic and request/response
 * - Services: Core business services (Smart Contract, UPI, etc.)
 * - Repositories: Data access layer
 * - Routes: API route definitions
 * - Models: TypeScript interfaces and types
 * 
 * Features:
 * - Crypto to INR transactions
 * - CIBIL-like wallet score calculator using Covalent APIs
 */

const app = new Elysia({
  name: "crypto-upi-api",
  seed: Date.now()
})
  // Global error handler
  .onError(({ error, code, set }) => {
    console.error("API Error:", error);
    
    const errorResponse = ErrorHandler.handleError(error);
    set.status = errorResponse.error.code;
    
    return errorResponse;
  })

  // Global request/response logging middleware
  .onRequest(({ request, set }) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${request.method} ${request.url}`);
    
    // Add CORS headers
    set.headers["Access-Control-Allow-Origin"] = "*";
    set.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS";
    set.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization";
  })

  // Handle preflight requests
  .options("/*", ({ set }) => {
    set.headers["Access-Control-Allow-Origin"] = "*";
    set.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS";
    set.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization";
    return "";
  })

  // API Documentation endpoint
  .get("/", () => ({
    name: "Crypto-to-INR Transaction API",
    version: "1.0.0",
    description: "API for processing crypto to UPI payments using Cardano blockchain with wallet score calculation",
    documentation: {
      health: "/health",
      authentication: "/api/v1/auth",
      users: "/api/v1/users",
      transactions: "/api/v1/transactions",
      webhooks: "/api/v1/webhooks", 
      statistics: "/api/v1/stats",
      walletScore: "/api/wallet-score",
      metrics: "/metrics"
    },
    endpoints: {
      "POST /api/v1/auth/register": "Register new user",
      "POST /api/v1/auth/login": "Login user",
      "POST /api/v1/auth/logout": "Logout user",
      "GET /api/v1/auth/me": "Get current user info",
      "GET /api/v1/users/profile": "Get user profile",
      "PUT /api/v1/users/profile": "Update user profile",
      "POST /api/v1/transactions/initiate": "Initiate a new payment",
      "POST /api/v1/transactions/lock": "Confirm crypto lock",
      "GET /api/v1/transactions/{id}": "Get transaction status",
      "GET /api/v1/stats": "Get transaction statistics",
      "GET /api/wallet-score/:walletAddress": "Get CIBIL-like wallet score",
      "GET /health": "Basic health check",
      "GET /metrics": "Application metrics"
    },
    timestamp: new Date().toISOString()
  }))

  // Register route modules
  .use(healthRoutes)
  .use(userRoutes)
  .use(transactionRoutes)
  .use(webhookRoutes)
  .use(statsRoutes)
  .use(walletScoreRoutes)

  // Catch-all 404 handler
  .get("/*", ({ set }) => {
    set.status = 404;
    return {
      success: false,
      error: {
        code: 404,
        message: "Endpoint not found",
        errorCode: "NOT_FOUND",
        timestamp: new Date().toISOString(),
        available_endpoints: [
          "GET /",
          "GET /health",
          "POST /api/v1/auth/register",
          "POST /api/v1/auth/login",
          "GET /api/v1/users/profile",
          "POST /api/v1/transactions/initiate",
          "GET /api/v1/transactions/{id}",
          "GET /api/v1/stats",
          "GET /api/wallet-score/:walletAddress"
        ]
      }
    };
  });

// Environment validation
try {
  ErrorHandler.validateEnvironment();
} catch (error) {
  console.error("Environment validation failed:", error);
  process.exit(1);
}

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Unhandled promise rejection handler
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // Don't exit the process, just log the error
});

// Uncaught exception handler
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  // Exit the process for uncaught exceptions
  process.exit(1);
});

// Start server
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "0.0.0.0";

app.listen({
  port: PORT,
  hostname: HOST
}, (server) => {
  console.log(`🚀 Crypto-to-INR Transaction API started successfully!`);
  console.log(`📡 Server running on http://${HOST}:${PORT}`);
  console.log(`🏥 Health Check: http://${HOST}:${PORT}/health`);
  console.log(`📊 Metrics: http://${HOST}:${PORT}/metrics`);
  console.log(`📖 API Documentation: http://${HOST}:${PORT}/`);
  console.log(`💳 Wallet Score API: http://${HOST}:${PORT}/api/wallet-score/:walletAddress`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`⚡ Runtime: Bun ${Bun.version}`);
  console.log(`🔧 Process ID: ${process.pid}`);
  console.log(`📅 Started at: ${new Date().toISOString()}`);
});

export default app;