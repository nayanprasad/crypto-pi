/**
 * Example: Escrow Payment Integration
 * 
 * This file shows how to integrate the escrow payment service
 * into the payment page (CryptoPi-frontend/src/app/payment/page.tsx)
 * 
 * INSTRUCTIONS:
 * 1. Copy the relevant parts into your payment page
 * 2. Update the handlePay function to use escrow service
 * 3. Add proper error handling and UI feedback
 */

import { useState } from 'react';
import { escrowPaymentService } from '@/services/escrow-payment.service';

// Example integration for payment page
export default function PaymentPageWithEscrow() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [transactionStatus, setTransactionStatus] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Get wallet from connected wallets
  const getConnectedWallet = () => {
    const walletsStr = localStorage.getItem('cryptopi_wallets');
    const wallets = walletsStr ? JSON.parse(walletsStr) : [];
    const activeWallet = wallets.find((w: any) => w.isActive);
    return activeWallet?.addresses[0]?.address || '';
  };

  /**
   * Updated handlePay function using escrow service
   */
  const handlePayWithEscrow = async (
    merchantName: string,
    merchantUpiId: string,
    amountINR: number,
    amountCrypto: number,
    currency: string
  ) => {
    if (isProcessing) return;

    setIsProcessing(true);
    setErrorMessage('');
    setTransactionStatus('Initiating payment...');

    try {
      // Step 1: Initiate escrow payment
      setTransactionStatus('📝 Preparing escrow contract...');
      
      const initResult = await escrowPaymentService.initiatePayment({
        merchantName,
        merchantUpiId,
        amountINR,
        amountCrypto,
        currency,
        userWallet: getConnectedWallet()
      });

      if (!initResult.success || !initResult.transactionId) {
        throw new Error(initResult.error || 'Failed to initiate payment');
      }

      const { transactionId, scriptAddress, datum } = initResult;
      setTransactionId(transactionId);

      // Step 2: Lock crypto in smart contract
      setTransactionStatus('🔒 Locking crypto in escrow...');
      
      const lockResult = await escrowPaymentService.lockCryptoInContract(
        scriptAddress!,
        datum!,
        amountCrypto,
        'eternl' // or 'nami', 'flint' based on selected wallet
      );

      if (!lockResult.success || !lockResult.txHash) {
        throw new Error(lockResult.error || 'Failed to lock crypto');
      }

      // Step 3: Confirm lock with backend
      setTransactionStatus('✅ Confirming crypto lock...');
      
      const confirmResult = await escrowPaymentService.confirmCryptoLock(
        transactionId,
        lockResult.txHash
      );

      if (!confirmResult.success) {
        throw new Error(confirmResult.error || 'Failed to confirm lock');
      }

      // Step 4: Monitor transaction progress
      setTransactionStatus('💳 Processing UPI payment...');
      
      // Start polling for status updates
      escrowPaymentService.waitForCompletion(
        transactionId,
        (status) => {
          // Update UI based on status
          const message = escrowPaymentService.getStatusMessage(status);
          setTransactionStatus(message);
          console.log('Status update:', status, message);
        },
        60, // max attempts
        5000 // poll every 5 seconds
      ).then((result) => {
        if (result.success) {
          // Payment completed successfully
          console.log('✅ Payment completed!');
          
          // Save to localStorage for history
          saveTransactionToHistory(transactionId, {
            merchantName,
            merchantUpiId,
            amountINR,
            amountCrypto,
            currency
          });
          
          // Navigate to success page
          window.location.href = `/success?txId=${transactionId}`;
        } else {
          // Payment failed
          throw new Error(result.error || 'Payment failed');
        }
      });

    } catch (error) {
      console.error('❌ Payment error:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Payment failed');
      setIsProcessing(false);
      
      // Navigate to failure page
      if (transactionId) {
        window.location.href = `/failed?txId=${transactionId}`;
      }
    }
  };

  /**
   * Alternative: Complete payment flow in one call
   */
  const handlePaySimplified = async (
    merchantName: string,
    merchantUpiId: string,
    amountINR: number,
    amountCrypto: number,
    currency: string
  ) => {
    setIsProcessing(true);
    setErrorMessage('');

    try {
      const result = await escrowPaymentService.processCompletePayment(
        {
          merchantName,
          merchantUpiId,
          amountINR,
          amountCrypto,
          currency,
          userWallet: getConnectedWallet()
        },
        'eternl'
      );

      if (result.success && result.transactionId) {
        setTransactionId(result.transactionId);
        
        // Monitor completion
        await escrowPaymentService.waitForCompletion(
          result.transactionId,
          (status) => {
            setTransactionStatus(escrowPaymentService.getStatusMessage(status));
          }
        );
        
        // Navigate to success
        window.location.href = `/success?txId=${result.transactionId}`;
      } else {
        throw new Error(result.error || 'Payment failed');
      }

    } catch (error) {
      console.error('❌ Payment error:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Payment failed');
      window.location.href = `/failed`;
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Save transaction to localStorage
   */
  const saveTransactionToHistory = (txId: string, details: any) => {
    const transaction = {
      id: txId,
      name: details.merchantName,
      amount: details.amountCrypto.toFixed(4),
      currency: details.currency,
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }),
      avatar: details.merchantName.charAt(0).toUpperCase()
    };

    const storedTxStr = localStorage.getItem('cryptopi_transactions');
    const storedTransactions = storedTxStr ? JSON.parse(storedTxStr) : [];
    localStorage.setItem(
      'cryptopi_transactions',
      JSON.stringify([transaction, ...storedTransactions])
    );
  };

  // Example UI (add this to your existing payment page)
  return (
    <div className="payment-section">
      {/* Your existing payment UI */}
      
      {/* Status Display */}
      {transactionStatus && (
        <div className="bg-blue-500/20 border border-blue-500 rounded-lg p-4 mb-4">
          <p className="text-white text-sm">{transactionStatus}</p>
        </div>
      )}

      {/* Error Display */}
      {errorMessage && (
        <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 mb-4">
          <p className="text-white text-sm">{errorMessage}</p>
        </div>
      )}

      {/* Processing Indicator */}
      {isProcessing && (
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
          <span className="text-white text-sm">Processing payment...</span>
        </div>
      )}

      {/* Transaction ID Display */}
      {transactionId && (
        <div className="bg-gray-800 rounded-lg p-3 mb-4">
          <p className="text-gray-400 text-xs">Transaction ID:</p>
          <p className="text-white text-sm font-mono break-all">{transactionId}</p>
        </div>
      )}

      {/* Pay Button - Update your existing button */}
      <button
        onClick={() => handlePayWithEscrow(
          'Najid Navas',        // recipientName
          'nayan@upisomeid',    // upiId
          500,                  // amount INR
          10.5,                 // amount crypto
          'ADA'                 // currency
        )}
        disabled={isProcessing}
        className="flex-1 flex items-center justify-center px-4 py-3 rounded-[14px] disabled:opacity-50"
        style={{
          background: 'radial-gradient(89.64% 756.24% at 10.36% 115.96%, #2C7C50 0%, #54E699 63.87%, #24A9B5 94.41%)'
        }}
      >
        <span className="font-heading font-bold text-sm text-[#1B1D1B]">
          {isProcessing ? 'PROCESSING...' : 'PAY WITH ESCROW'}
        </span>
      </button>
    </div>
  );
}

/**
 * Integration Steps for your payment page:
 * 
 * 1. Install dependencies:
 *    bun add @lucid-evolution/lucid
 * 
 * 2. Import the service:
 *    import { escrowPaymentService } from '@/services/escrow-payment.service';
 * 
 * 3. Replace your existing handlePay function with handlePayWithEscrow
 * 
 * 4. Update environment variables:
 *    Add NEXT_PUBLIC_API_URL and NEXT_PUBLIC_BLOCKFROST_API_KEY to .env.local
 * 
 * 5. Test the flow:
 *    - Click Pay button
 *    - Approve transaction in wallet
 *    - Monitor status updates
 *    - Check backend logs
 * 
 * 6. Handle edge cases:
 *    - User rejects wallet signature
 *    - Network errors
 *    - Transaction timeouts
 *    - Insufficient funds
 */

/**
 * Environment Variables needed in frontend:
 * 
 * Create .env.local in CryptoPi-frontend/:
 * 
 * NEXT_PUBLIC_API_URL=http://localhost:3000
 * NEXT_PUBLIC_BLOCKFROST_API_KEY=preprodVmG8KHvVGfVEFfGqMdP4HfvKVFt0Q8Ks
 */

/**
 * Testing Checklist:
 * 
 * □ Backend API is running (bun run dev)
 * □ Environment variables are set
 * □ Wallet extension is installed (Eternl/Nami)
 * □ Wallet has sufficient ADA
 * □ Wallet is connected to Preprod network
 * □ Razorpay credentials are configured
 * □ Blockfrost API key is valid
 */

