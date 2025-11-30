import { createHash, randomUUID } from "crypto";

/**
 * UPI Gateway Service
 * Handles UPI payments via NPCI/Banking Partner APIs
 */
export class UPIGatewayService {
  private readonly bankingPartnerUrl = process.env.UPI_GATEWAY_URL || "https://api.banking-partner.com";
  private readonly merchantId = process.env.UPI_MERCHANT_ID || "MERCHANT123";
  private readonly apiKey = process.env.UPI_API_KEY || "test_api_key";

  /**
   * Initiate UPI payment to merchant
   */
  async initiatePayment(merchantVpa: string, amount: number, referenceId: string): Promise<{
    status: string;
    utr?: string;
    timestamp: string;
    paymentId: string;
    error?: string;
  }> {
    try {
      // Validate UPI VPA format
      if (!this.isValidUpiVpa(merchantVpa)) {
        throw new Error("Invalid UPI VPA format");
      }

      // Validate amount
      if (amount <= 0 || amount > 100000) {
        throw new Error("Invalid payment amount");
      }

      // Generate payment request
      const paymentRequest = {
        merchantVpa,
        amount,
        referenceId,
        merchantId: this.merchantId,
        timestamp: new Date().toISOString(),
        paymentId: this.generatePaymentId()
      };

      // Simulate UPI processing delay
      await this.simulateUpiProcessing();

      // Mock UPI payment processing
      // In production, this would call actual banking partner API
      const result = await this.processUpiPayment(paymentRequest);

      return result;

    } catch (error) {
      console.error("UPI payment initiation failed:", error);
      return {
        status: "FAILED",
        timestamp: new Date().toISOString(),
        paymentId: this.generatePaymentId(),
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }
  }

  /**
   * Verify UPI payment status using UTR
   */
  async verifyPaymentStatus(utr: string): Promise<{
    status: string;
    amount?: number;
    timestamp?: string;
    merchantVpa?: string;
  }> {
    try {
      if (!this.isValidUtr(utr)) {
        throw new Error("Invalid UTR format");
      }

      // Simulate API call to banking partner
      await this.simulateApiCall();

      // Mock verification - in production query NPCI/Banking API
      return {
        status: "SUCCESS",
        amount: 1000.00,
        timestamp: new Date().toISOString(),
        merchantVpa: "merchant@paytm"
      };

    } catch (error) {
      console.error("UPI verification failed:", error);
      return {
        status: "FAILED"
      };
    }
  }

  /**
   * Get UPI transaction details by payment ID
   */
  async getTransactionDetails(paymentId: string): Promise<{
    paymentId: string;
    status: string;
    amount?: number;
    merchantVpa?: string;
    utr?: string;
    timestamp?: string;
    failureReason?: string;
  }> {
    try {
      await this.simulateApiCall();

      // Mock transaction details
      return {
        paymentId,
        status: "SUCCESS",
        amount: 1000.00,
        merchantVpa: "merchant@paytm",
        utr: this.generateUtr(),
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      console.error("Failed to get transaction details:", error);
      return {
        paymentId,
        status: "FAILED",
        failureReason: error instanceof Error ? error.message : "Unknown error"
      };
    }
  }

  /**
   * Process refund for failed transaction
   */
  async processRefund(originalUtr: string, amount: number, reason: string): Promise<{
    status: string;
    refundId?: string;
    refundUtr?: string;
    timestamp: string;
  }> {
    try {
      await this.simulateApiCall();

      // In production, call banking partner refund API
      const refundId = this.generateRefundId();
      const refundUtr = this.generateUtr();

      return {
        status: "SUCCESS",
        refundId,
        refundUtr,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      console.error("Refund processing failed:", error);
      return {
        status: "FAILED",
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Check UPI service health and connectivity
   */
  async checkServiceHealth(): Promise<{
    status: string;
    responseTime: number;
    lastChecked: string;
  }> {
    const startTime = Date.now();
    
    try {
      await this.simulateApiCall();
      
      return {
        status: "HEALTHY",
        responseTime: Date.now() - startTime,
        lastChecked: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: "UNHEALTHY", 
        responseTime: Date.now() - startTime,
        lastChecked: new Date().toISOString()
      };
    }
  }

  /**
   * Process actual UPI payment (mock implementation)
   */
  private async processUpiPayment(paymentRequest: any): Promise<{
    status: string;
    utr?: string;
    timestamp: string;
    paymentId: string;
  }> {
    // Simulate random success/failure for testing
    const isSuccess = Math.random() > 0.1; // 90% success rate

    if (isSuccess) {
      return {
        status: "SUCCESS",
        utr: this.generateUtr(),
        timestamp: new Date().toISOString(),
        paymentId: paymentRequest.paymentId
      };
    } else {
      return {
        status: "FAILED",
        timestamp: new Date().toISOString(),
        paymentId: paymentRequest.paymentId
      };
    }
  }

  /**
   * Validate UPI VPA format
   */
  private isValidUpiVpa(vpa: string): boolean {
    const upiRegex = /^[\w\.\-]+@[\w]+$/;
    return upiRegex.test(vpa);
  }

  /**
   * Validate UTR format
   */
  private isValidUtr(utr: string): boolean {
    // UTR format: 12 digit alphanumeric
    const utrRegex = /^[A-Z0-9]{12}$/;
    return utrRegex.test(utr);
  }

  /**
   * Generate unique payment ID
   */
  private generatePaymentId(): string {
    return `PAY_${Date.now()}_${randomUUID().substring(0, 8)}`;
  }

  /**
   * Generate mock UTR (Unique Transaction Reference)
   */
  private generateUtr(): string {
    const timestamp = Date.now().toString().substring(-6);
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `UTR${timestamp}${random}`;
  }

  /**
   * Generate refund ID
   */
  private generateRefundId(): string {
    return `REF_${Date.now()}_${randomUUID().substring(0, 8)}`;
  }

  /**
   * Simulate UPI processing delay
   */
  private async simulateUpiProcessing(): Promise<void> {
    // UPI payments typically take 1-3 seconds
    const delay = Math.random() * 2000 + 1000;
    await new Promise(resolve => setTimeout(resolve, delay));
  }

  /**
   * Simulate API call delay
   */
  private async simulateApiCall(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  /**
   * Get UPI limits and configurations
   */
  async getUpiLimits(): Promise<{
    minAmount: number;
    maxAmount: number;
    dailyLimit: number;
    monthlyLimit: number;
  }> {
    return {
      minAmount: 1.0,        // ₹1 minimum
      maxAmount: 100000.0,   // ₹1 Lakh maximum per transaction
      dailyLimit: 1000000.0, // ₹10 Lakh daily limit
      monthlyLimit: 10000000.0 // ₹1 Crore monthly limit
    };
  }
}
