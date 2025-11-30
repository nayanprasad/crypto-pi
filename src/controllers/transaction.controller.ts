import type { Context } from "elysia";
import { TransactionOrchestratorService } from "../services/transaction-orchestrator.service";
import { TransactionStatus } from "../types/enums";
import { ErrorHandler } from "../utils/error-handler";
import type { 
  PaymentInitiateRequest, 
  CryptoLockRequest 
} from "../models/transaction";

/**
 * Transaction Controller
 * Handles all transaction-related API endpoints
 */
export class TransactionController {
  private orchestrator: TransactionOrchestratorService;

  constructor() {
    this.orchestrator = new TransactionOrchestratorService();
  }

  /**
   * POST /api/v1/transactions/initiate
   * Initiate a new crypto-to-UPI payment
   */
  async initiatePayment(context: Context) {
    try {
      const body = context.body as PaymentInitiateRequest;
      const result = await this.orchestrator.initiatePayment(body);
      
      return {
        success: true,
        data: result,
        message: "Payment initiated successfully"
      };
    } catch (error) {
      console.error("Payment initiation failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * POST /api/v1/transactions/lock
   * Confirm crypto has been locked in smart contract
   */
  async confirmCryptoLock(context: Context) {
    try {
      const body = context.body as CryptoLockRequest;
      const result = await this.orchestrator.confirmCryptoLock(body);
      
      return {
        success: true,
        data: result,
        message: "Crypto lock confirmed successfully"
      };
    } catch (error) {
      console.error("Crypto lock confirmation failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * GET /api/v1/transactions/{id}
   * Get transaction status and details
   */
  async getTransactionStatus(context: Context) {
    try {
      const { id } = context.params as { id: string };
      const result = await this.orchestrator.getTransactionStatus(id);
      
      return {
        success: true,
        data: result,
        message: "Transaction status retrieved successfully"
      };
    } catch (error) {
      console.error("Get transaction status failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * GET /api/v1/transactions/{id}/receipt
   * Generate transaction receipt
   */
  async getTransactionReceipt(context: Context) {
    try {
      const { id } = context.params as { id: string };
      const transaction = await this.orchestrator.getTransactionStatus(id);
      
      if (transaction.status !== TransactionStatus.COMPLETED) {
        return ErrorHandler.createErrorResponse(
          400,
          "Receipt only available for completed transactions",
          "RECEIPT_NOT_AVAILABLE"
        );
      }

      return {
        success: true,
        data: {
          receipt_url: `https://receipts.cryptoupi.com/${id}`,
          transaction
        },
        message: "Transaction receipt generated successfully"
      };
    } catch (error) {
      console.error("Get transaction receipt failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * GET /api/v1/transactions/wallet/{address}
   * Get transaction history for wallet
   */
  async getWalletTransactionHistory(context: Context) {
    try {
      const { address } = context.params as { address: string };
      const { limit } = context.query as { limit?: string };
      
      const limitNumber = limit ? parseInt(limit) : 50;
      const result = await this.orchestrator.getTransactionHistory(address, limitNumber);
      
      return {
        success: true,
        data: {
          transactions: result,
          count: result.length,
          wallet_address: address
        },
        message: "Transaction history retrieved successfully"
      };
    } catch (error) {
      console.error("Get wallet transaction history failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * GET /api/v1/stats
   * Get transaction statistics
   */
  async getTransactionStats(context: Context) {
    try {
      const { days } = context.query as { days?: string };
      const daysNumber = days ? parseInt(days) : 30;
      
      const result = await this.orchestrator.getTransactionStats(daysNumber);
      
      return {
        success: true,
        data: {
          ...result,
          period_days: daysNumber
        },
        message: "Transaction statistics retrieved successfully"
      };
    } catch (error) {
      console.error("Get transaction stats failed:", error);
      return ErrorHandler.handleError(error);
    }
  }

  /**
   * POST /api/v1/transactions/cleanup
   * Process expired transactions (admin endpoint)
   */
  async processExpiredTransactions(context: Context) {
    try {
      await this.orchestrator.processExpiredTransactions();
      
      return {
        success: true,
        message: "Expired transactions processed successfully"
      };
    } catch (error) {
      console.error("Process expired transactions failed:", error);
      return ErrorHandler.handleError(error);
    }
  }
}
