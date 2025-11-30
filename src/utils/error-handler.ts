import { ErrorCode } from "../types/enums";

/**
 * Custom error classes for the application
 */

export class APIError extends Error {
  public statusCode: number;
  public errorCode: string;
  public details?: any;

  constructor(message: string, statusCode: number = 500, errorCode: string = "INTERNAL_ERROR", details?: any) {
    super(message);
    this.name = "APIError";
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
  }
}

export class ValidationError extends APIError {
  constructor(message: string, details?: any) {
    super(message, 400, "VALIDATION_ERROR", details);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends APIError {
  constructor(message: string = "Resource not found") {
    super(message, 404, "NOT_FOUND");
    this.name = "NotFoundError";
  }
}

export class ConflictError extends APIError {
  constructor(message: string, details?: any) {
    super(message, 409, "CONFLICT", details);
    this.name = "ConflictError";
  }
}

export class ServiceUnavailableError extends APIError {
  constructor(message: string, service?: string) {
    super(message, 503, "SERVICE_UNAVAILABLE", { service });
    this.name = "ServiceUnavailableError";
  }
}

export class BlockchainError extends APIError {
  constructor(message: string, details?: any) {
    super(message, 502, "BLOCKCHAIN_ERROR", details);
    this.name = "BlockchainError";
  }
}

export class PaymentError extends APIError {
  constructor(message: string, details?: any) {
    super(message, 402, "PAYMENT_ERROR", details);
    this.name = "PaymentError";
  }
}

/**
 * Error handler utility class
 */
export class ErrorHandler {
  
  /**
   * Handle and format errors for API responses
   */
  static handleError(error: any): {
    success: false;
    error: {
      code: number;
      message: string;
      errorCode: string;
      timestamp: string;
      details?: any;
    };
  } {
    console.error("Error occurred:", error);

    // Handle known API errors
    if (error instanceof APIError) {
      return {
        success: false,
        error: {
          code: error.statusCode,
          message: error.message,
          errorCode: error.errorCode,
          timestamp: new Date().toISOString(),
          details: error.details
        }
      };
    }

    // Handle specific error types
    if (error.message?.includes(ErrorCode.INSUFFICIENT_LIQUIDITY)) {
      return {
        success: false,
        error: {
          code: 503,
          message: "Insufficient liquidity in pool",
          errorCode: ErrorCode.INSUFFICIENT_LIQUIDITY,
          timestamp: new Date().toISOString()
        }
      };
    }

    if (error.message?.includes(ErrorCode.CRYPTO_LOCK_FAILED)) {
      return {
        success: false,
        error: {
          code: 400,
          message: "Crypto lock verification failed",
          errorCode: ErrorCode.CRYPTO_LOCK_FAILED,
          timestamp: new Date().toISOString()
        }
      };
    }

    if (error.message?.includes(ErrorCode.UPI_PAYMENT_FAILED)) {
      return {
        success: false,
        error: {
          code: 402,
          message: "UPI payment processing failed",
          errorCode: ErrorCode.UPI_PAYMENT_FAILED,
          timestamp: new Date().toISOString()
        }
      };
    }

    if (error.message?.includes("not found")) {
      return {
        success: false,
        error: {
          code: 404,
          message: error.message,
          errorCode: "NOT_FOUND",
          timestamp: new Date().toISOString()
        }
      };
    }

    if (error.message?.includes("expired")) {
      return {
        success: false,
        error: {
          code: 410,
          message: error.message,
          errorCode: ErrorCode.TRANSACTION_EXPIRED,
          timestamp: new Date().toISOString()
        }
      };
    }

    // Handle validation errors
    if (error.message?.includes("Validation failed")) {
      return {
        success: false,
        error: {
          code: 400,
          message: error.message,
          errorCode: "VALIDATION_ERROR",
          timestamp: new Date().toISOString()
        }
      };
    }

    // Default error response
    return {
      success: false,
      error: {
        code: 500,
        message: "Internal server error",
        errorCode: "INTERNAL_ERROR",
        timestamp: new Date().toISOString(),
        details: process.env.NODE_ENV === "development" ? error.message : undefined
      }
    };
  }

  /**
   * Log error with context
   */
  static logError(error: any, context?: string): void {
    const timestamp = new Date().toISOString();
    const errorInfo = {
      timestamp,
      context,
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
        statusCode: error.statusCode,
        errorCode: error.errorCode
      }
    };

    console.error("Error Log:", JSON.stringify(errorInfo, null, 2));

    // In production, send to monitoring service (Sentry, DataDog, etc.)
    if (process.env.NODE_ENV === "production") {
      // Example: Sentry.captureException(error, { extra: { context } });
    }
  }

  /**
   * Create standardized error responses
   */
  static createErrorResponse(
    statusCode: number,
    message: string,
    errorCode: string,
    details?: any
  ) {
    return {
      success: false,
      error: {
        code: statusCode,
        message,
        errorCode,
        timestamp: new Date().toISOString(),
        details
      }
    };
  }

  /**
   * Validate required environment variables
   */
  static validateEnvironment(): void {
    // Set default values for development
    if (!process.env.PORT) {
      process.env.PORT = "3000";
    }
    
    if (!process.env.NODE_ENV) {
      process.env.NODE_ENV = "development";
    }

    // Only validate truly critical environment variables
    const requiredEnvVars: string[] = [
      // Add any truly required env vars here
      // For development, we'll use defaults
    ];

    const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

    if (missingVars.length > 0) {
      throw new Error(`Missing required environment variables: ${missingVars.join(", ")}`);
    }

    console.log(`Environment: ${process.env.NODE_ENV}, Port: ${process.env.PORT}`);
  }

  /**
   * Handle async errors in routes
   */
  static asyncHandler(fn: Function) {
    return (req: any, res: any, next: any) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  }

  /**
   * Rate limiting error
   */
  static rateLimitError(): APIError {
    return new APIError(
      "Too many requests, please try again later",
      429,
      "RATE_LIMIT_EXCEEDED"
    );
  }

  /**
   * Authentication error
   */
  static authenticationError(): APIError {
    return new APIError(
      "Authentication required",
      401,
      "AUTHENTICATION_REQUIRED"
    );
  }

  /**
   * Authorization error
   */
  static authorizationError(): APIError {
    return new APIError(
      "Insufficient permissions",
      403,
      "AUTHORIZATION_FAILED"
    );
  }
}

/**
 * Error response formatter for consistent API responses
 */
export const formatErrorResponse = (error: any) => {
  return ErrorHandler.handleError(error);
};

/**
 * Success response formatter
 */
export const formatSuccessResponse = (data: any, message?: string) => {
  return {
    success: true,
    message: message || "Operation completed successfully",
    data,
    timestamp: new Date().toISOString()
  };
};

/**
 * Pagination response formatter
 */
export const formatPaginatedResponse = (
  data: any[],
  page: number,
  limit: number,
  total: number
) => {
  return {
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1
    },
    timestamp: new Date().toISOString()
  };
};
