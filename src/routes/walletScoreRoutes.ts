import { Elysia } from 'elysia';
import { WalletScoreController } from '../controllers/walletScoreController';

const walletScoreController = new WalletScoreController();

/**
 * Wallet Score Routes
 * Handles wallet scoring endpoints
 */
export default new Elysia({ prefix: '/api/wallet-score' })
  /**
   * @route GET /api/wallet-score/:walletAddress
   * @description Get wallet score for a given wallet address
   * @param {string} walletAddress - The wallet address to analyze
   * @returns {WalletScore} Wallet score and breakdown
   */
  .get('/:walletAddress', ({ params, set }) => {
    return walletScoreController.getWalletScore(params.walletAddress, set);
  })

  /**
   * @route GET /api/wallet-score/:walletAddress/details
   * @description Get detailed wallet score with raw API responses
   * @param {string} walletAddress - The wallet address to analyze
   * @returns {WalletScore + raw data} Wallet score and raw chain data
   */
  .get('/:walletAddress/details', ({ params, set }) => {
    return walletScoreController.getWalletScoreWithDetails(params.walletAddress, set);
  });
