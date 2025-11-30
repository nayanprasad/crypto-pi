import { randomUUID } from "crypto";
import { TransactionRecord, PaymentInitiateRequest, PaymentInitiateResponse, CryptoLockRequest, CryptoLockResponse, TransactionStatusResponse } from "../models/transaction";
import { TransactionStatus, CryptoAsset, ErrorCode } from "../types/enums";
import { TransactionRepository } from "../repositories/transaction.repository";
import { SmartContractService } from "./smart-contract.service";
import { LiquidityPoolService } from "./liquidity-pool.service";
import { UPIGatewayService } from "./upi-gateway.service";
import { CreditScoreService } from "./credit-score.service";
import { ValidationUtils } from "../utils/validation";

/**
 * Transaction Orchestrator Service
 * Coordinates the entire crypto-to-UPI payment flow
 */
export class TransactionOrchestratorService {
  private transactionRepo: TransactionRepository;
  private smartContractService: SmartContractService;
  private liquidityPoolService: LiquidityPoolService;
  private upiGatewayService: UPIGatewayService;
  private creditScoreService: CreditScoreService;

  constructor() {
    this.transactionRepo = new TransactionRepository();
    this.smartContractService = new SmartContractService();
    this.liquidityPoolService = new LiquidityPoolService();
    this.upiGatewayService = new UPIGatewayService();
    this.creditScoreService = new CreditScoreService();
  }

  /**
   * Step 1: Initiate payment and prepare smart contract
   */
  async initiatePayment(request: PaymentInitiateRequest): Promise<PaymentInitiateResponse> {
    try {
      // Validate request
      const validation = ValidationUtils.validatePaymentRequest(request);
      if (!validation.valid) {
        throw new Error(`Validation failed: ${validation.errors.join(", ")}`);
      }

      // Check liquidity availability
      const liquidityCheck = await this.liquidityPoolService.checkLiquidity(request.amount_inr);
      if (!liquidityCheck.available) {
        throw new Error(ErrorCode.INSUFFICIENT_LIQUIDITY);
      }

      // Calculate crypto amount needed
      const cryptoCalculation = await this.liquidityPoolService.calculateCryptoAmount(
        request.amount_inr,
        request.crypto_asset
      );

      // Create transaction record
      const transactionId = randomUUID();
      const expiryTime = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      const transaction: TransactionRecord = {
        id: transactionId,
        user_wallet: request.user_wallet_address,
        merchant_upi: request.merchant_upi_id,
        amount_inr: request.amount_inr,
        amount_crypto: cryptoCalculation.amount,
        crypto_asset: request.crypto_asset,
        status: TransactionStatus.INITIATED,
        smart_contract_address: await this.smartContractService.generateLockContract(
          transactionId,
          cryptoCalculation.total
        ),
        exchange_rate: cryptoCalculation.rate,
        gas_fee: cryptoCalculation.gasFee,
        created_at: new Date(),
        updated_at: new Date(),
        expires_at: expiryTime
      };

      // Save transaction
      await this.transactionRepo.create(transaction);

      // Reserve liquidity
      await this.liquidityPoolService.reserveInr(transactionId, request.amount_inr);

      console.log(`Payment initiated: ${transactionId} for ₹${request.amount_inr}`);

      return {
        transaction_id: transactionId,
        lock_amount_crypto: cryptoCalculation.total,
        exchange_rate: cryptoCalculation.rate,
        gas_fee_ada: cryptoCalculation.gasFee,
        smart_contract_address: transaction.smart_contract_address,
        expiry_timestamp: Math.floor(expiryTime.getTime() / 1000),
        signature_required: true
      };

    } catch (error) {
      console.error("Payment initiation failed:", error);
      throw error;
    }
  }

  /**
   * Step 2: Confirm crypto lock and trigger UPI payment
   */
  async confirmCryptoLock(request: CryptoLockRequest): Promise<CryptoLockResponse> {
    try {
      // Validate request
      const txIdValidation = ValidationUtils.validateTransactionId(request.transaction_id);
      if (!txIdValidation.valid) {
        throw new Error(txIdValidation.error);
      }

      const txHashValidation = ValidationUtils.validateTxHash(request.cardano_tx_hash);
      if (!txHashValidation.valid) {
        throw new Error(txHashValidation.error);
      }

      // Get transaction
      const transaction = await this.transactionRepo.getById(request.transaction_id);
      if (!transaction) {
        throw new Error("Transaction not found");
      }

      // Check transaction status
      if (transaction.status !== TransactionStatus.INITIATED) {
        throw new Error(`Invalid transaction status: ${transaction.status}`);
      }

      // Check expiry
      if (transaction.expires_at && transaction.expires_at < new Date()) {
        await this.transactionRepo.updateStatus(
          transaction.id,
          TransactionStatus.FAILED,
          { error_message: "Transaction expired" }
        );
        throw new Error("Transaction has expired");
      }

      // Verify crypto lock on blockchain
      const isLocked = await this.smartContractService.verifyLockTransaction(
        request.cardano_tx_hash,
        transaction.amount_crypto
      );

      if (!isLocked) {
        await this.transactionRepo.updateStatus(
          transaction.id,
          TransactionStatus.FAILED,
          { error_message: "Crypto lock verification failed" }
        );
        throw new Error(ErrorCode.CRYPTO_LOCK_FAILED);
      }

      // Update transaction status
      await this.transactionRepo.updateCardanoTxHash(
        transaction.id,
        request.cardano_tx_hash
      );

      // Trigger UPI payment processing in background
      this.processUpiPayment(transaction.id).catch(error => {
        console.error("Background UPI processing failed:", error);
      });

      console.log(`Crypto locked for transaction: ${transaction.id}`);

      return {
        transaction_id: transaction.id,
        status: TransactionStatus.CRYPTO_LOCKED,
        locked_at: new Date(),
        upi_payment_initiated: true
      };

    } catch (error) {
      console.error("Crypto lock confirmation failed:", error);
      throw error;
    }
  }

  /**
   * Background task: Process UPI payment and complete transaction
   */
  private async processUpiPayment(transactionId: string): Promise<void> {
    try {
      const transaction = await this.transactionRepo.getById(transactionId);
      if (!transaction) {
        throw new Error("Transaction not found");
      }

      // Update status to processing
      await this.transactionRepo.updateStatus(
        transactionId,
        TransactionStatus.UPI_PROCESSING
      );

      // Initiate UPI payment
      const upiResult = await this.upiGatewayService.initiatePayment(
        transaction.merchant_upi,
        transaction.amount_inr,
        transactionId
      );

      if (upiResult.status === "SUCCESS" && upiResult.utr) {
        // UPI payment successful
        await this.completeTransaction(transactionId, upiResult.utr);
      } else {
        // UPI payment failed
        await this.failTransaction(transactionId, upiResult.error || "UPI payment failed");
      }

    } catch (error) {
      console.error("UPI payment processing failed:", error);
      await this.failTransaction(transactionId, error instanceof Error ? error.message : "Unknown error");
    }
  }

  /**
   * Complete successful transaction
   */
  private async completeTransaction(transactionId: string, utr: string): Promise<void> {
    try {
      const transaction = await this.transactionRepo.getById(transactionId);
      if (!transaction) return;

      // Release crypto to liquidity pool
      await this.smartContractService.releaseCryptoToPool(transaction.cardano_tx_hash!);

      // Update pool balances
      await this.liquidityPoolService.updatePoolBalances(
        transactionId,
        transaction.amount_crypto,
        transaction.crypto_asset as CryptoAsset,
        transaction.amount_inr
      );

      // Update transaction status
      await this.transactionRepo.updateUpiUtr(transactionId, utr);

      // Trigger credit score update (async)
      this.creditScoreService.triggerScoreUpdate(transaction.user_wallet, transactionId);

      console.log(`Transaction completed successfully: ${transactionId}`);

    } catch (error) {
      console.error("Transaction completion failed:", error);
      await this.failTransaction(transactionId, "Completion processing failed");
    }
  }

  /**
   * Handle failed transaction
   */
  private async failTransaction(transactionId: string, errorMessage: string): Promise<void> {
    try {
      const transaction = await this.transactionRepo.getById(transactionId);
      if (!transaction) return;

      // Mark as failed
      await this.transactionRepo.markAsFailed(transactionId, errorMessage);

      // Release reserved INR
      await this.liquidityPoolService.releaseReservedInr(transactionId);

      // Initiate refund if crypto was locked
      if (transaction.cardano_tx_hash) {
        await this.smartContractService.refundCryptoToUser(
          transaction.cardano_tx_hash,
          transaction.user_wallet
        );
      }

      console.log(`Transaction failed: ${transactionId} - ${errorMessage}`);

    } catch (error) {
      console.error("Failed transaction handling error:", error);
    }
  }

  /**
   * Get transaction status
   */
  async getTransactionStatus(transactionId: string): Promise<TransactionStatusResponse> {
    try {
      const validation = ValidationUtils.validateTransactionId(transactionId);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      const transaction = await this.transactionRepo.getById(transactionId);
      if (!transaction) {
        throw new Error("Transaction not found");
      }

      return {
        transaction_id: transaction.id,
        status: transaction.status,
        created_at: transaction.created_at,
        updated_at: transaction.updated_at,
        amount_inr: transaction.amount_inr,
        amount_crypto: transaction.amount_crypto,
        crypto_asset: transaction.crypto_asset as CryptoAsset,
        merchant_upi_id: transaction.merchant_upi,
        cardano_tx_hash: transaction.cardano_tx_hash,
        upi_utr: transaction.upi_utr,
        error_message: transaction.error_message
      };

    } catch (error) {
      console.error("Get transaction status failed:", error);
      throw error;
    }
  }

  /**
   * Get transaction history for wallet
   */
  async getTransactionHistory(walletAddress: string, limit: number = 50): Promise<TransactionStatusResponse[]> {
    try {
      const validation = ValidationUtils.validateWalletAddress(walletAddress);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      const transactions = await this.transactionRepo.getByWalletAddress(walletAddress, limit);

      return transactions.map(tx => ({
        transaction_id: tx.id,
        status: tx.status,
        created_at: tx.created_at,
        updated_at: tx.updated_at,
        amount_inr: tx.amount_inr,
        amount_crypto: tx.amount_crypto,
        crypto_asset: tx.crypto_asset as CryptoAsset,
        merchant_upi_id: tx.merchant_upi,
        cardano_tx_hash: tx.cardano_tx_hash,
        upi_utr: tx.upi_utr,
        error_message: tx.error_message
      }));

    } catch (error) {
      console.error("Get transaction history failed:", error);
      throw error;
    }
  }

  /**
   * Get transaction statistics
   */
  async getTransactionStats(days: number = 30): Promise<any> {
    try {
      return await this.transactionRepo.getStats(days);
    } catch (error) {
      console.error("Get transaction stats failed:", error);
      throw error;
    }
  }

  /**
   * Process expired transactions (cleanup job)
   */
  async processExpiredTransactions(): Promise<void> {
    try {
      const expiredTransactions = await this.transactionRepo.getExpiredTransactions();
      
      for (const transaction of expiredTransactions) {
        await this.failTransaction(transaction.id, "Transaction expired");
      }

      console.log(`Processed ${expiredTransactions.length} expired transactions`);

    } catch (error) {
      console.error("Process expired transactions failed:", error);
    }
  }
}
