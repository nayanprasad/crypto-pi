import { TransactionRecord } from "../models/transaction";
import { TransactionStatus } from "../types/enums";
import { prisma } from "../lib/prisma";
import { Prisma } from "@prisma/client";

/**
 * Transaction Repository
 * Data access layer for transaction operations using Prisma
 */
export class TransactionRepository {

  /**
   * Create new transaction record
   */
  async create(transaction: TransactionRecord): Promise<TransactionRecord> {
    try {
      const newTransaction = await prisma.transaction.create({
        data: {
          id: transaction.id,
          userId: transaction.user_id,
          userWallet: transaction.user_wallet,
          merchantUpi: transaction.merchant_upi,
          amountInr: transaction.amount_inr,
          amountCrypto: transaction.amount_crypto,
          cryptoAsset: transaction.crypto_asset,
          status: transaction.status as any,
          cardanoTxHash: transaction.cardano_tx_hash,
          upiUtr: transaction.upi_utr,
          smartContractAddress: transaction.smart_contract_address,
          exchangeRate: transaction.exchange_rate,
          gasFee: transaction.gas_fee,
          expiresAt: transaction.expires_at,
          errorMessage: transaction.error_message,
        },
      });
      
      console.log(`Created transaction: ${newTransaction.id}`);
      return this.mapPrismaTransactionToTransaction(newTransaction);
    } catch (error) {
      console.error("Failed to create transaction:", error);
      throw new Error("Database create operation failed");
    }
  }

  /**
   * Get transaction by ID
   */
  async getById(id: string): Promise<TransactionRecord | null> {
    try {
      const transaction = await prisma.transaction.findUnique({
        where: { id },
      });
      return transaction ? this.mapPrismaTransactionToTransaction(transaction) : null;
    } catch (error) {
      console.error("Failed to get transaction:", error);
      return null;
    }
  }

  /**
   * Update transaction status and related fields
   */
  async updateStatus(
    id: string, 
    status: TransactionStatus, 
    updates: Partial<TransactionRecord> = {}
  ): Promise<boolean> {
    try {
      const updateData: Prisma.TransactionUpdateInput = {
        status: status as any,
      };

      if (updates.cardano_tx_hash !== undefined) updateData.cardanoTxHash = updates.cardano_tx_hash;
      if (updates.upi_utr !== undefined) updateData.upiUtr = updates.upi_utr;
      if (updates.error_message !== undefined) updateData.errorMessage = updates.error_message;
      if (updates.expires_at !== undefined) updateData.expiresAt = updates.expires_at;

      await prisma.transaction.update({
        where: { id },
        data: updateData,
      });

      console.log(`Updated transaction ${id} status to ${status}`);
      return true;
    } catch (error) {
      console.error("Failed to update transaction:", error);
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          return false; // Transaction not found
        }
      }
      return false;
    }
  }

  /**
   * Get transactions by wallet address
   */
  async getByWalletAddress(walletAddress: string, limit: number = 50): Promise<TransactionRecord[]> {
    try {
      const transactions = await prisma.transaction.findMany({
        where: { userWallet: walletAddress },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });

      return transactions.map(tx => this.mapPrismaTransactionToTransaction(tx));
    } catch (error) {
      console.error("Failed to get transactions by wallet:", error);
      return [];
    }
  }

  /**
   * Get transactions by status
   */
  async getByStatus(status: TransactionStatus, limit: number = 100): Promise<TransactionRecord[]> {
    try {
      const transactions = await prisma.transaction.findMany({
        where: { status: status as any },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });

      return transactions.map(tx => this.mapPrismaTransactionToTransaction(tx));
    } catch (error) {
      console.error("Failed to get transactions by status:", error);
      return [];
    }
  }

  /**
   * Get expired transactions
   */
  async getExpiredTransactions(): Promise<TransactionRecord[]> {
    try {
      const now = new Date();
      const expiredTransactions = await prisma.transaction.findMany({
        where: {
          expiresAt: { lt: now },
          status: TransactionStatus.INITIATED as any,
        },
      });

      return expiredTransactions.map(tx => this.mapPrismaTransactionToTransaction(tx));
    } catch (error) {
      console.error("Failed to get expired transactions:", error);
      return [];
    }
  }

  /**
   * Get transaction statistics
   */
  async getStats(days: number = 30): Promise<{
    totalTransactions: number;
    completedTransactions: number;
    failedTransactions: number;
    totalVolume: number;
    averageAmount: number;
    successRate: number;
  }> {
    try {
      const cutoffDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));
      
      const [totalCount, completedCount, failedCount, volumeResult] = await Promise.all([
        prisma.transaction.count({
          where: { createdAt: { gte: cutoffDate } }
        }),
        prisma.transaction.count({
          where: { 
            createdAt: { gte: cutoffDate },
            status: TransactionStatus.COMPLETED as any
          }
        }),
        prisma.transaction.count({
          where: { 
            createdAt: { gte: cutoffDate },
            status: TransactionStatus.FAILED as any
          }
        }),
        prisma.transaction.aggregate({
          where: { 
            createdAt: { gte: cutoffDate },
            status: TransactionStatus.COMPLETED as any
          },
          _sum: { amountInr: true }
        })
      ]);

      const totalVolume = Number(volumeResult._sum.amountInr) || 0;
      const averageAmount = totalCount > 0 ? totalVolume / totalCount : 0;
      const successRate = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

      return {
        totalTransactions: totalCount,
        completedTransactions: completedCount,
        failedTransactions: failedCount,
        totalVolume,
        averageAmount,
        successRate
      };
    } catch (error) {
      console.error("Failed to get transaction stats:", error);
      return {
        totalTransactions: 0,
        completedTransactions: 0,
        failedTransactions: 0,
        totalVolume: 0,
        averageAmount: 0,
        successRate: 0
      };
    }
  }

  /**
   * Delete transaction (for cleanup/testing)
   */
  async delete(id: string): Promise<boolean> {
    try {
      await prisma.transaction.delete({
        where: { id },
      });
      console.log(`Deleted transaction: ${id}`);
      return true;
    } catch (error) {
      console.error("Failed to delete transaction:", error);
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          return false; // Transaction not found
        }
      }
      return false;
    }
  }

  /**
   * Get all transactions (for admin/debugging)
   */
  async getAll(limit: number = 1000): Promise<TransactionRecord[]> {
    try {
      const transactions = await prisma.transaction.findMany({
        orderBy: { createdAt: 'desc' },
        take: limit,
      });

      return transactions.map(tx => this.mapPrismaTransactionToTransaction(tx));
    } catch (error) {
      console.error("Failed to get all transactions:", error);
      return [];
    }
  }

  /**
   * Update transaction with Cardano transaction hash
   */
  async updateCardanoTxHash(id: string, txHash: string): Promise<boolean> {
    return this.updateStatus(id, TransactionStatus.CRYPTO_LOCKED, {
      cardano_tx_hash: txHash
    });
  }

  /**
   * Update transaction with UPI UTR
   */
  async updateUpiUtr(id: string, utr: string): Promise<boolean> {
    return this.updateStatus(id, TransactionStatus.COMPLETED, {
      upi_utr: utr
    });
  }

  /**
   * Mark transaction as failed with error message
   */
  async markAsFailed(id: string, errorMessage: string): Promise<boolean> {
    return this.updateStatus(id, TransactionStatus.FAILED, {
      error_message: errorMessage
    });
  }

  /**
   * Get database size (for monitoring)
   */
  async getSize(): Promise<number> {
    try {
      return await prisma.transaction.count();
    } catch (error) {
      console.error("Failed to get transaction count:", error);
      return 0;
    }
  }

  /**
   * Clear all transactions (for testing)
   */
  async clear(): Promise<void> {
    try {
      await prisma.transaction.deleteMany();
      console.log("Cleared all transactions from database");
    } catch (error) {
      console.error("Failed to clear transactions:", error);
    }
  }

  /**
   * Map Prisma Transaction to internal TransactionRecord type
   */
  private mapPrismaTransactionToTransaction(prismaTransaction: any): TransactionRecord {
    return {
      id: prismaTransaction.id,
      user_id: prismaTransaction.userId,
      user_wallet: prismaTransaction.userWallet,
      merchant_upi: prismaTransaction.merchantUpi,
      amount_inr: Number(prismaTransaction.amountInr),
      amount_crypto: Number(prismaTransaction.amountCrypto),
      crypto_asset: prismaTransaction.cryptoAsset,
      status: prismaTransaction.status as TransactionStatus,
      cardano_tx_hash: prismaTransaction.cardanoTxHash,
      upi_utr: prismaTransaction.upiUtr,
      smart_contract_address: prismaTransaction.smartContractAddress,
      exchange_rate: Number(prismaTransaction.exchangeRate),
      gas_fee: Number(prismaTransaction.gasFee),
      created_at: prismaTransaction.createdAt,
      updated_at: prismaTransaction.updatedAt,
      expires_at: prismaTransaction.expiresAt,
      error_message: prismaTransaction.errorMessage,
    };
  }
}
