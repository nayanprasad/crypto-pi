import { CryptoAsset } from "../types/enums";
import { ValidationRules } from "../models/transaction";

/**
 * Validation utilities for API requests
 */
export class ValidationUtils {
  
  /**
   * Validate Cardano wallet address
   */
  static validateWalletAddress(address: string): { valid: boolean; error?: string } {
    if (!address) {
      return { valid: false, error: "Wallet address is required" };
    }

    if (address.length < ValidationRules.wallet_address.min_length) {
      return { valid: false, error: "Wallet address too short" };
    }

    if (address.length > ValidationRules.wallet_address.max_length) {
      return { valid: false, error: "Wallet address too long" };
    }

    if (!ValidationRules.wallet_address.pattern.test(address)) {
      return { valid: false, error: "Invalid wallet address format" };
    }

    return { valid: true };
  }

  /**
   * Validate UPI ID format
   */
  static validateUpiId(upiId: string): { valid: boolean; error?: string } {
    if (!upiId) {
      return { valid: false, error: "UPI ID is required" };
    }

    if (!ValidationRules.upi_id.pattern.test(upiId)) {
      return { valid: false, error: "Invalid UPI ID format" };
    }

    return { valid: true };
  }

  /**
   * Validate INR amount
   */
  static validateAmount(amount: number): { valid: boolean; error?: string } {
    if (amount === undefined || amount === null) {
      return { valid: false, error: "Amount is required" };
    }

    if (amount < ValidationRules.amount_inr.min) {
      return { valid: false, error: `Minimum amount is ₹${ValidationRules.amount_inr.min}` };
    }

    if (amount > ValidationRules.amount_inr.max) {
      return { valid: false, error: `Maximum amount is ₹${ValidationRules.amount_inr.max}` };
    }

    // Check for valid decimal places (max 2)
    if (!/^\d+(\.\d{1,2})?$/.test(amount.toString())) {
      return { valid: false, error: "Amount can have maximum 2 decimal places" };
    }

    return { valid: true };
  }

  /**
   * Validate crypto asset
   */
  static validateCryptoAsset(asset: string): { valid: boolean; error?: string } {
    if (!asset) {
      return { valid: false, error: "Crypto asset is required" };
    }

    if (!Object.values(CryptoAsset).includes(asset as CryptoAsset)) {
      return { valid: false, error: `Unsupported crypto asset: ${asset}` };
    }

    return { valid: true };
  }

  /**
   * Validate Cardano transaction hash
   */
  static validateTxHash(txHash: string): { valid: boolean; error?: string } {
    if (!txHash) {
      return { valid: false, error: "Transaction hash is required" };
    }

    if (txHash.length !== ValidationRules.cardano_tx_hash.length) {
      return { valid: false, error: "Transaction hash must be 64 characters" };
    }

    if (!ValidationRules.cardano_tx_hash.pattern.test(txHash)) {
      return { valid: false, error: "Invalid transaction hash format" };
    }

    return { valid: true };
  }

  /**
   * Validate transaction ID (UUID format)
   */
  static validateTransactionId(txId: string): { valid: boolean; error?: string } {
    if (!txId) {
      return { valid: false, error: "Transaction ID is required" };
    }

    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidPattern.test(txId)) {
      return { valid: false, error: "Invalid transaction ID format" };
    }

    return { valid: true };
  }

  /**
   * Sanitize string input
   */
  static sanitizeString(input: string): string {
    if (!input) return "";
    
    return input
      .trim()
      .replace(/[<>]/g, "") // Remove potential HTML tags
      .substring(0, 500); // Limit length
  }

  /**
   * Validate email format (for notifications)
   */
  static validateEmail(email: string): { valid: boolean; error?: string } {
    if (!email) {
      return { valid: false, error: "Email is required" };
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      return { valid: false, error: "Invalid email format" };
    }

    return { valid: true };
  }

  /**
   * Validate phone number (Indian format)
   */
  static validatePhoneNumber(phone: string): { valid: boolean; error?: string } {
    if (!phone) {
      return { valid: false, error: "Phone number is required" };
    }

    // Indian phone number pattern: +91XXXXXXXXXX or 10 digits
    const phonePattern = /^(\+91|91)?[6-9]\d{9}$/;
    if (!phonePattern.test(phone.replace(/\s|-/g, ""))) {
      return { valid: false, error: "Invalid Indian phone number format" };
    }

    return { valid: true };
  }

  /**
   * Validate pagination parameters
   */
  static validatePagination(page?: number, limit?: number): { 
    page: number; 
    limit: number; 
    error?: string 
  } {
    const defaultPage = 1;
    const defaultLimit = 20;
    const maxLimit = 100;

    const validatedPage = page && page > 0 ? page : defaultPage;
    let validatedLimit = limit && limit > 0 ? limit : defaultLimit;

    if (validatedLimit > maxLimit) {
      validatedLimit = maxLimit;
    }

    return {
      page: validatedPage,
      limit: validatedLimit
    };
  }

  /**
   * Validate date range
   */
  static validateDateRange(startDate?: string, endDate?: string): {
    valid: boolean;
    startDate?: Date;
    endDate?: Date;
    error?: string;
  } {
    let start: Date | undefined;
    let end: Date | undefined;

    if (startDate) {
      start = new Date(startDate);
      if (isNaN(start.getTime())) {
        return { valid: false, error: "Invalid start date format" };
      }
    }

    if (endDate) {
      end = new Date(endDate);
      if (isNaN(end.getTime())) {
        return { valid: false, error: "Invalid end date format" };
      }
    }

    if (start && end && start > end) {
      return { valid: false, error: "Start date must be before end date" };
    }

    // Limit date range to 1 year
    if (start && end) {
      const oneYear = 365 * 24 * 60 * 60 * 1000;
      if (end.getTime() - start.getTime() > oneYear) {
        return { valid: false, error: "Date range cannot exceed 1 year" };
      }
    }

    return {
      valid: true,
      startDate: start,
      endDate: end
    };
  }

  /**
   * Comprehensive request validation
   */
  static validatePaymentRequest(request: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate wallet address
    const walletValidation = this.validateWalletAddress(request.user_wallet_address);
    if (!walletValidation.valid) {
      errors.push(walletValidation.error!);
    }

    // Validate UPI ID
    const upiValidation = this.validateUpiId(request.merchant_upi_id);
    if (!upiValidation.valid) {
      errors.push(upiValidation.error!);
    }

    // Validate amount
    const amountValidation = this.validateAmount(request.amount_inr);
    if (!amountValidation.valid) {
      errors.push(amountValidation.error!);
    }

    // Validate crypto asset
    const assetValidation = this.validateCryptoAsset(request.crypto_asset);
    if (!assetValidation.valid) {
      errors.push(assetValidation.error!);
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
