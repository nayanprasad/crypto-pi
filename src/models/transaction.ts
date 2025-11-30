import { TransactionStatus, CryptoAsset } from "../types/enums";

/**
 * Request/Response models for the Transaction API
 */

export interface PaymentInitiateRequest {
  user_wallet_address: string;
  merchant_upi_id: string;
  amount_inr: number;
  crypto_asset: CryptoAsset;
  user_did?: string; // Atala PRISM DID (optional)
}

export interface PaymentInitiateResponse {
  transaction_id: string;
  lock_amount_crypto: number;
  exchange_rate: number;
  gas_fee_ada: number;
  smart_contract_address: string;
  expiry_timestamp: number; // Unix timestamp
  signature_required: boolean;
}

export interface CryptoLockRequest {
  transaction_id: string;
  cardano_tx_hash: string;
  signed_by_wallet: string;
}

export interface CryptoLockResponse {
  transaction_id: string;
  status: TransactionStatus;
  locked_at: Date;
  upi_payment_initiated: boolean;
}

export interface TransactionStatusResponse {
  transaction_id: string;
  status: TransactionStatus;
  created_at: Date;
  updated_at: Date;
  amount_inr: number;
  amount_crypto: number;
  crypto_asset: CryptoAsset;
  merchant_upi_id: string;
  cardano_tx_hash?: string;
  upi_utr?: string;
  error_message?: string;
}

export interface TransactionReceiptResponse {
  receipt_url: string;
  transaction: TransactionStatusResponse;
}

/**
 * Database entity for transactions
 */
export interface TransactionRecord {
  id: string;
  user_wallet: string;
  merchant_upi: string;
  amount_inr: number;
  amount_crypto: number;
  crypto_asset: string;
  status: TransactionStatus;
  cardano_tx_hash?: string;
  upi_utr?: string;
  smart_contract_address: string;
  exchange_rate: number;
  gas_fee: number;
  created_at: Date;
  updated_at: Date;
  expires_at?: Date;
  error_message?: string;
}

/**
 * Liquidity Pool models
 */
export interface LiquidityPoolRecord {
  id: string;
  asset_type: string;
  total_balance: number;
  reserved_balance: number;
  available_balance: number;
  updated_at: Date;
}

export interface ExchangeRateRecord {
  id: string;
  crypto_asset: string;
  rate_inr: number;
  recorded_at: Date;
}

/**
 * Validation schemas
 */
export const ValidationRules = {
  wallet_address: {
    min_length: 50,
    max_length: 150,
    pattern: /^addr1[a-z0-9]+$/
  },
  upi_id: {
    pattern: /^[\w\.\-]+@[\w]+$/
  },
  amount_inr: {
    min: 1.0,
    max: 100000.0
  },
  cardano_tx_hash: {
    length: 64,
    pattern: /^[a-f0-9]{64}$/
  }
};
