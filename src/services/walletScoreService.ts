interface AlchemyData {
  balances: any | null;
  nfts: any | null;
  error?: string;
}

interface ScoreBreakdown {
  totalBalanceScore: number;
  portfolioDiversityScore: number;
  transactionActivityScore: number;
  nftOwnershipScore: number;
  chainDiversityScore: number;
  portfolioStabilityScore: number;
}

export interface WalletScore {
  walletAddress: string;
  totalScore: number;
  scoreBreakdown: ScoreBreakdown;
  grade: string;
  chainsAnalyzed: number[];
  timestamp: string;
}

export class WalletScoreService {
  /**
   * Calculate wallet score (0-850, similar to CIBIL score range 300-900)
   */
  calculateWalletScore(walletData: AlchemyData, walletAddress: string): WalletScore {
    const breakdown: ScoreBreakdown = {
      totalBalanceScore: this.calculateBalanceScore(walletData),
      portfolioDiversityScore: this.calculateDiversityScore(walletData),
      transactionActivityScore: 0, // Alchemy API doesn't provide transaction data
      nftOwnershipScore: this.calculateNFTScore(walletData),
      chainDiversityScore: this.calculateChainDiversityScore(walletData),
      portfolioStabilityScore: 0, // Alchemy API doesn't provide historical portfolio data
    };

    // Normalize scores to 0-100 scale and then apply weights to get final 0-850 score
    const normalizedBalance = (breakdown.totalBalanceScore / 400) * 100;
    const normalizedDiversity = (breakdown.portfolioDiversityScore / 200) * 100;
    const normalizedNFT = (breakdown.nftOwnershipScore / 100) * 100;
    const normalizedChain = (breakdown.chainDiversityScore / 120) * 100;

    const totalScore = Math.round(
      normalizedBalance * 3.4 +         // 40% weight -> max 340 points
      normalizedDiversity * 2.55 +      // 30% weight -> max 255 points
      normalizedNFT * 1.275 +           // 15% weight -> max 127.5 points
      normalizedChain * 1.275           // 15% weight -> max 127.5 points
    );

    const chainsAnalyzed = this.getActiveNetworks(walletData);

    return {
      walletAddress,
      totalScore: Math.min(850, Math.max(0, totalScore)),
      scoreBreakdown: breakdown,
      grade: this.getScoreGrade(totalScore),
      chainsAnalyzed,
      timestamp: new Date().toISOString(),
    };
  }

  private calculateBalanceScore(walletData: AlchemyData): number {
    let totalValue = 0;

    if (walletData.balances?.data?.tokens) {
      const tokens = walletData.balances.data.tokens;

      tokens.forEach((token: any) => {
        // Parse hex balance
        const hexBalance = token.tokenBalance || '0x0';
        const balance = parseInt(hexBalance, 16);
        
        // Skip if no balance
        if (balance === 0) return;
        
        // Get decimals, default to 18 for native tokens
        const decimals = token.tokenMetadata?.decimals || 18;
        const normalizedBalance = balance / Math.pow(10, decimals);
        
        // Get price from tokenPrices array
        if (token.tokenPrices && token.tokenPrices.length > 0) {
          const price = parseFloat(token.tokenPrices[0].value);
          const value = normalizedBalance * price;
          totalValue += value;
        }
      });
    }

    // Score based on total value (logarithmic scale)
    if (totalValue === 0) return 0;
    if (totalValue < 100) return 50;
    if (totalValue < 1000) return 100 + (totalValue - 100) / 9;
    if (totalValue < 10000) return 200 + (totalValue - 1000) / 90;
    if (totalValue < 100000) return 300 + (totalValue - 10000) / 900;
    return Math.min(400, 400 + Math.log10(totalValue / 100000) * 50);
  }

  private calculateDiversityScore(walletData: AlchemyData): number {
    const uniqueTokens = new Set<string>();

    if (walletData.balances?.data?.tokens) {
      const tokens = walletData.balances.data.tokens;

      tokens.forEach((token: any) => {
        const hexBalance = token.tokenBalance || '0x0';
        const balance = parseInt(hexBalance, 16);
        
        // Skip if no balance
        if (balance === 0) return;
        
        const decimals = token.tokenMetadata?.decimals || 18;
        const normalizedBalance = balance / Math.pow(10, decimals);
        
        let value = 0;
        if (token.tokenPrices && token.tokenPrices.length > 0) {
          const price = parseFloat(token.tokenPrices[0].value);
          value = normalizedBalance * price;
        }
        
        // Only count tokens with value > $1
        if (value > 1) {
          // Create unique key combining network and token address (or 'native' for native tokens)
          const tokenKey = `${token.network}-${token.tokenAddress || 'native'}`;
          uniqueTokens.add(tokenKey);
        }
      });
    }

    // Score based on token diversity
    const tokenCount = uniqueTokens.size;
    if (tokenCount === 0) return 0;
    if (tokenCount === 1) return 30;
    if (tokenCount <= 3) return 60;
    if (tokenCount <= 5) return 90;
    if (tokenCount <= 10) return 120;
    if (tokenCount <= 20) return 150;
    return Math.min(200, 150 + (tokenCount - 20) * 2);
  }

  private calculateTransactionScore(walletData: AlchemyData): number {
    // Transaction data not available in Alchemy's token/NFT endpoints
    return 0;
  }

  private calculateNFTScore(walletData: AlchemyData): number {
    let nonSpamNFTs = 0;

    if (walletData.nfts?.data?.ownedNfts) {
      const nfts = walletData.nfts.data.ownedNfts;

      nfts.forEach((nft: any) => {
        const balance = parseInt(nft.balance || '0');
        
        // Only count non-spam NFTs with balance > 0
        if (!nft.isSpam && balance > 0) {
          nonSpamNFTs++;
        }
      });
    }

    // Score based on non-spam NFT count
    if (nonSpamNFTs === 0) return 0;
    if (nonSpamNFTs === 1) return 20;
    if (nonSpamNFTs <= 3) return 40;
    if (nonSpamNFTs <= 5) return 60;
    if (nonSpamNFTs <= 10) return 80;
    return Math.min(100, 80 + (nonSpamNFTs - 10));
  }

  private calculateChainDiversityScore(walletData: AlchemyData): number {
    const activeNetworks = new Set<string>();

    // Count networks with token balances
    if (walletData.balances?.data?.tokens) {
      const tokens = walletData.balances.data.tokens;
      
      tokens.forEach((token: any) => {
        const hexBalance = token.tokenBalance || '0x0';
        const balance = parseInt(hexBalance, 16);
        
        // Only count if there's actual balance
        if (balance > 0 && token.network) {
          activeNetworks.add(token.network);
        }
      });
    }

    // Count networks with NFTs
    if (walletData.nfts?.data?.ownedNfts) {
      const nfts = walletData.nfts.data.ownedNfts;
      
      nfts.forEach((nft: any) => {
        const balance = parseInt(nft.balance || '0');
        
        // Only count non-spam NFTs
        if (!nft.isSpam && balance > 0 && nft.network) {
          activeNetworks.add(nft.network);
        }
      });
    }

    const chainCount = activeNetworks.size;
    if (chainCount === 0) return 0;
    if (chainCount === 1) return 20;
    if (chainCount === 2) return 40;
    if (chainCount === 3) return 60;
    if (chainCount <= 5) return 80;
    if (chainCount <= 7) return 100;
    return Math.min(120, 100 + (chainCount - 7) * 5);
  }

  private calculateStabilityScore(walletData: AlchemyData): number {
    // Portfolio stability data not available in Alchemy's endpoints
    return 0;
  }

  private getActiveNetworks(walletData: AlchemyData): number[] {
    const activeNetworks = new Set<string>();

    // Collect networks from tokens
    if (walletData.balances?.data?.tokens) {
      walletData.balances.data.tokens.forEach((token: any) => {
        const balance = parseInt(token.tokenBalance || '0x0', 16);
        if (balance > 0 && token.network) {
          activeNetworks.add(token.network);
        }
      });
    }

    // Collect networks from NFTs
    if (walletData.nfts?.data?.ownedNfts) {
      walletData.nfts.data.ownedNfts.forEach((nft: any) => {
        const balance = parseInt(nft.balance || '0');
        if (!nft.isSpam && balance > 0 && nft.network) {
          activeNetworks.add(nft.network);
        }
      });
    }

    // Convert network names to simple indices for now (or return empty array)
    return Array.from(activeNetworks).map((_, index) => index + 1);
  }

  private getScoreGrade(score: number): string {
    if (score >= 750) return 'Excellent';
    if (score >= 650) return 'Very Good';
    if (score >= 550) return 'Good';
    if (score >= 450) return 'Fair';
    if (score >= 350) return 'Poor';
    return 'Very Poor';
  }
}
