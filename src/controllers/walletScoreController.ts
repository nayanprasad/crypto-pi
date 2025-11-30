import { Request, Response } from 'express';
import { CovalentService } from '../services/covalentService';
import { WalletScoreService } from '../services/walletScoreService';

export class WalletScoreController {
  private covalentService: CovalentService;
  private walletScoreService: WalletScoreService;

  constructor() {
    this.covalentService = new CovalentService();
    this.walletScoreService = new WalletScoreService();
  }

  /**
   * Get wallet score for a given wallet address
   * @route GET /api/wallet-score/:walletAddress
   */
  async getWalletScore(walletAddress: string, set?: any) {
    try {
      if (!walletAddress) {
        if (set) set.status = 400;
        return {
          success: false,
          error: 'Wallet address is required',
        };
      }

      // Validate wallet address format (basic check)
      if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
        if (set) set.status = 400;
        return {
          success: false,
          error: 'Invalid wallet address format',
        };
      }

      console.log(`Fetching data for wallet: ${walletAddress}`);
      
      // Fetch data from all chains
      const walletData = await this.covalentService.fetchAllDataForWallet(walletAddress);

      console.log(`Calculating score for wallet: ${walletAddress}`);
      
      // Calculate the wallet score
      const score = this.walletScoreService.calculateWalletScore(walletData, walletAddress);

      return {
        success: true,
        data: score,
      };
    } catch (error) {
      console.error('Error calculating wallet score:', error);
      if (set) set.status = 500;
      return {
        success: false,
        error: 'Failed to calculate wallet score',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get detailed wallet data with raw API responses
   * @route GET /api/wallet-score/:walletAddress/details
   */
  async getWalletScoreWithDetails(walletAddress: string, set?: any) {
    try {
      if (!walletAddress) {
        if (set) set.status = 400;
        return {
          success: false,
          error: 'Wallet address is required',
        };
      }

      if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
        if (set) set.status = 400;
        return {
          success: false,
          error: 'Invalid wallet address format',
        };
      }

      console.log(`Fetching detailed data for wallet: ${walletAddress}`);
      
      const walletData = await this.covalentService.fetchAllDataForWallet(walletAddress);
      const score = this.walletScoreService.calculateWalletScore(walletData, walletAddress);

      return {
        success: true,
        data: {
          score,
          rawData: walletData,
        },
      };
    } catch (error) {
      console.error('Error fetching wallet details:', error);
      if (set) set.status = 500;
      return {
        success: false,
        error: 'Failed to fetch wallet details',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}