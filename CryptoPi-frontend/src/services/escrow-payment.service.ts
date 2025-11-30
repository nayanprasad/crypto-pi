/**
 * Escrow Payment Service - Frontend
 * Integrates with the Aiken smart contract escrow system
 */

import { Lucid, Blockfrost, Data, Constr, fromText } from "@lucid-evolution/lucid";

interface PaymentDetails {
  merchantName: string;
  merchantUpiId: string;
  amountINR: number;
  amountCrypto: number;
  currency: string;
  userWallet: string;
}

interface TransactionStatus {
  id: string;
  status: 'initiated' | 'crypto_locked' | 'upi_processing' | 'upi_success' | 'crypto_claimed' | 'failed' | 'refunded';
  userWallet: string;
  merchantUpiId: string;
  amountINR: number;
  amountCrypto: number;
  lockTxHash?: string;
  utr?: string;
  claimTxHash?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export class EscrowPaymentService {
  private readonly API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  private readonly BLOCKFROST_API_KEY = process.env.NEXT_PUBLIC_BLOCKFROST_API_KEY || 'preprodVmG8KHvVGfVEFfGqMdP4HfvKVFt0Q8Ks';
  private readonly BLOCKFROST_URL = 'https://cardano-preprod.blockfrost.io/api/v0';
  private readonly NETWORK = 'Preprod';

  private lucid: Awaited<ReturnType<typeof Lucid>> | null = null;

  constructor() {
    this.initializeLucid();
  }

  /**
   * Initialize Lucid for frontend wallet interactions
   */
  private async initializeLucid() {
    try {
      this.lucid = await Lucid(
        new Blockfrost(this.BLOCKFROST_URL, this.BLOCKFROST_API_KEY),
        this.NETWORK as "Mainnet" | "Preprod" | "Preview"
      );
      console.log('✅ Lucid initialized');
    } catch (error) {
      console.error('❌ Failed to initialize Lucid:', error);
    }
  }

  /**
   * Step 1: Initiate escrow payment
   */
  async initiatePayment(details: PaymentDetails): Promise<{
    success: boolean;
    transactionId?: string;
    scriptAddress?: string;
    datum?: string;
    error?: string;
  }> {
    try {
      console.log('🚀 Initiating escrow payment...');

      const response = await fetch(`${this.API_BASE_URL}/api/v1/escrow/initiate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userWallet: details.userWallet,
          merchantUpiId: details.merchantUpiId,
          amountINR: details.amountINR,
          amountCrypto: details.amountCrypto,
          cryptoAsset: details.currency,
          deadlineMinutes: 60
        })
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to initiate payment');
      }

      console.log('✅ Payment initiated:', result.data.transactionId);

      return {
        success: true,
        transactionId: result.data.transactionId,
        scriptAddress: result.data.scriptAddress,
        datum: result.data.datum
      };

    } catch (error) {
      console.error('❌ Failed to initiate payment:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Step 2: Lock crypto in Aiken smart contract
   */
  async lockCryptoInContract(
    scriptAddress: string,
    datum: string,
    amountADA: number,
    walletName: 'eternl' | 'nami' | 'flint' = 'eternl'
  ): Promise<{
    success: boolean;
    txHash?: string;
    error?: string;
  }> {
    try {
      console.log('🔒 Locking crypto in smart contract...');

      // Ensure Lucid is initialized
      if (!this.lucid) {
        await this.initializeLucid();
      }

      if (!this.lucid) {
        throw new Error('Lucid not initialized');
      }

      // Check if wallet is available
      if (!(window as any).cardano || !(window as any).cardano[walletName]) {
        throw new Error(`${walletName} wallet not found. Please install the wallet extension.`);
      }

      // Connect to wallet
      const walletApi = await (window as any).cardano[walletName].enable();
      this.lucid.selectWallet(walletApi);

      console.log(`✅ Connected to ${walletName} wallet`);

      // Convert ADA to lovelace
      const lovelace = BigInt(Math.floor(amountADA * 1000000));

      // Build transaction
      const tx = await this.lucid
        .newTx()
        .payToContract(scriptAddress, { inline: datum }, { lovelace })
        .complete();

      console.log('📝 Transaction built, awaiting signature...');

      // Sign transaction
      const signedTx = await tx.sign().complete();

      console.log('✍️ Transaction signed, submitting...');

      // Submit transaction
      const txHash = await signedTx.submit();

      console.log('✅ Transaction submitted:', txHash);

      return {
        success: true,
        txHash
      };

    } catch (error) {
      console.error('❌ Failed to lock crypto:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Step 3: Confirm crypto lock with backend
   */
  async confirmCryptoLock(
    transactionId: string,
    txHash: string
  ): Promise<{
    success: boolean;
    message?: string;
    error?: string;
  }> {
    try {
      console.log('✅ Confirming crypto lock with backend...');

      const response = await fetch(`${this.API_BASE_URL}/api/v1/escrow/confirm-lock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          transactionId,
          lockTxHash: txHash
        })
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to confirm lock');
      }

      console.log('✅ Lock confirmed:', result.message);

      return {
        success: true,
        message: result.message
      };

    } catch (error) {
      console.error('❌ Failed to confirm lock:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Complete payment flow (combines all steps)
   */
  async processCompletePayment(
    details: PaymentDetails,
    walletName: 'eternl' | 'nami' | 'flint' = 'eternl'
  ): Promise<{
    success: boolean;
    transactionId?: string;
    txHash?: string;
    error?: string;
  }> {
    try {
      // Step 1: Initiate payment
      const initResult = await this.initiatePayment(details);
      
      if (!initResult.success || !initResult.transactionId || !initResult.scriptAddress || !initResult.datum) {
        throw new Error(initResult.error || 'Failed to initiate payment');
      }

      const { transactionId, scriptAddress, datum } = initResult;

      // Step 2: Lock crypto
      const lockResult = await this.lockCryptoInContract(
        scriptAddress,
        datum,
        details.amountCrypto,
        walletName
      );

      if (!lockResult.success || !lockResult.txHash) {
        throw new Error(lockResult.error || 'Failed to lock crypto');
      }

      // Step 3: Confirm lock
      const confirmResult = await this.confirmCryptoLock(transactionId, lockResult.txHash);

      if (!confirmResult.success) {
        throw new Error(confirmResult.error || 'Failed to confirm lock');
      }

      return {
        success: true,
        transactionId,
        txHash: lockResult.txHash
      };

    } catch (error) {
      console.error('❌ Payment processing failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Get transaction status
   */
  async getTransactionStatus(transactionId: string): Promise<{
    success: boolean;
    data?: TransactionStatus;
    error?: string;
  }> {
    try {
      const response = await fetch(`${this.API_BASE_URL}/api/v1/escrow/status/${transactionId}`);
      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to get status');
      }

      return {
        success: true,
        data: result.data
      };

    } catch (error) {
      console.error('❌ Failed to get transaction status:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Poll transaction status until completion
   */
  async waitForCompletion(
    transactionId: string,
    onStatusChange?: (status: string) => void,
    maxAttempts: number = 60,
    intervalMs: number = 5000
  ): Promise<{
    success: boolean;
    finalStatus?: string;
    error?: string;
  }> {
    let attempts = 0;

    while (attempts < maxAttempts) {
      try {
        const result = await this.getTransactionStatus(transactionId);

        if (result.success && result.data) {
          const { status } = result.data;

          onStatusChange?.(status);

          // Terminal states
          if (status === 'crypto_claimed') {
            return {
              success: true,
              finalStatus: status
            };
          }

          if (status === 'failed' || status === 'refunded') {
            return {
              success: false,
              finalStatus: status,
              error: result.data.errorMessage || 'Transaction failed'
            };
          }
        }

        // Wait before next poll
        await new Promise(resolve => setTimeout(resolve, intervalMs));
        attempts++;

      } catch (error) {
        console.error('❌ Error polling status:', error);
        attempts++;
      }
    }

    return {
      success: false,
      error: 'Transaction timed out'
    };
  }

  /**
   * Get friendly status message
   */
  getStatusMessage(status: string): string {
    const messages: Record<string, string> = {
      'initiated': '⏳ Waiting for crypto lock...',
      'crypto_locked': '💳 Processing UPI payment...',
      'upi_processing': '💸 UPI payment in progress...',
      'upi_success': '💰 Claiming crypto...',
      'crypto_claimed': '✅ Payment completed successfully!',
      'failed': '❌ Payment failed',
      'refunded': '↩️ Crypto refunded to your wallet'
    };

    return messages[status] || '❓ Unknown status';
  }
}

// Export singleton instance
export const escrowPaymentService = new EscrowPaymentService();

