import { Elysia, t } from "elysia";
import { TransactionController } from "../controllers/transaction.controller";
import { CryptoAsset } from "../types/enums";

/**
 * Transaction Routes
 * Defines all transaction-related API routes
 */
export const transactionRoutes = (app: Elysia) => {
  const controller = new TransactionController();

  // Request/Response schemas
  const PaymentInitiateSchema = t.Object({
    user_wallet_address: t.String({ minLength: 50, maxLength: 150 }),
    merchant_upi_id: t.String({ pattern: "^[\\w\\.\\-]+@[\\w]+$" }),
    amount_inr: t.Number({ minimum: 1, maximum: 100000 }),
    crypto_asset: t.Enum(CryptoAsset),
    user_did: t.Optional(t.String()) 
  });

  const CryptoLockSchema = t.Object({
    transaction_id: t.String(),
    cardano_tx_hash: t.String({ minLength: 64, maxLength: 64 }),
    signed_by_wallet: t.String()
  });

  return app.group("/api/v1/transactions", (app) =>
    app
      /**
       * POST /api/v1/transactions/initiate
       * Initiate a new crypto-to-UPI payment
       */
      .post("/initiate", (context) => controller.initiatePayment(context), {
        body: PaymentInitiateSchema,
        detail: {
          summary: "Initiate Payment",
          description: "Validates request, checks liquidity, calculates crypto amount, and returns smart contract address",
          tags: ["Transactions"]
        }
      })

      /**
       * POST /api/v1/transactions/lock
       * Confirm crypto has been locked in smart contract
       */
      .post("/lock", (context) => controller.confirmCryptoLock(context), {
        body: CryptoLockSchema,
        detail: {
          summary: "Confirm Crypto Lock",
          description: "Verifies blockchain lock and triggers UPI payment processing",
          tags: ["Transactions"]
        }
      })

      /**
       * GET /api/v1/transactions/{id}
       * Get transaction status and details
       */
      .get("/:id", (context) => controller.getTransactionStatus(context), {
        params: t.Object({
          id: t.String()
        }),
        detail: {
          summary: "Get Transaction Status",
          description: "Returns complete transaction details including blockchain hashes and UPI UTR",
          tags: ["Transactions"]
        }
      })

      /**
       * GET /api/v1/transactions/{id}/receipt
       * Generate transaction receipt
       */
      .get("/:id/receipt", (context) => controller.getTransactionReceipt(context), {
        params: t.Object({
          id: t.String()
        }),
        detail: {
          summary: "Get Transaction Receipt",
          description: "Generate transaction receipt for completed payments",
          tags: ["Transactions"]
        }
      })

      /**
       * GET /api/v1/transactions/wallet/{address}
       * Get transaction history for wallet
       */
      .get("/wallet/:address", (context) => controller.getWalletTransactionHistory(context), {
        params: t.Object({
          address: t.String()
        }),
        query: t.Object({
          limit: t.Optional(t.String())
        }),
        detail: {
          summary: "Get Wallet Transaction History",
          description: "Returns transaction history for a specific wallet address",
          tags: ["Transactions"]
        }
      })

      /**
       * POST /api/v1/transactions/cleanup
       * Process expired transactions (admin endpoint)
       */
      .post("/cleanup", (context) => controller.processExpiredTransactions(context), {
        detail: {
          summary: "Process Expired Transactions",
          description: "Admin endpoint to process and cleanup expired transactions",
          tags: ["Transactions", "Admin"]
        }
      })
  );
};
