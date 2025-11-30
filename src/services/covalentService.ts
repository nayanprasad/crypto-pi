import axios from 'axios';

const ALCHEMY_API_KEY = process.env.ALCHEMY_API_KEY || '3fIqRU4GFo50LwN5PHmJN';
const BASE_URL = `https://api.g.alchemy.com/data/v1/${ALCHEMY_API_KEY}`;

// Network identifiers for Alchemy
const NETWORKS = [
  'eth-mainnet',
  'polygon-mainnet',
  'arb-mainnet',
  'opt-mainnet',
  'base-mainnet',
  'zksync-mainnet',
  'zora-mainnet',
  'linea-mainnet',
  'scroll-mainnet',
  'celo-mainnet'
];

interface TokenBalance {
  contract_address: string;
  contract_name: string;
  contract_ticker_symbol: string;
  balance: string;
  quote: number;
  quote_rate: number;
  native_token: boolean;
  type: string;
  is_spam: boolean;
}

interface BalancesResponse {
  data: {
    address: string;
    chain_id: number;
    items: TokenBalance[];
  };
}

interface PortfolioHolding {
  timestamp: string;
  quote_rate: number;
  close: {
    balance: string;
    quote: number;
  };
}

interface PortfolioResponse {
  data: {
    address: string;
    chain_id: number;
    items: Array<{
      contract_address: string;
      holdings: PortfolioHolding[];
    }>;
  };
}

interface Transaction {
  block_signed_at: string;
  tx_hash: string;
  successful: boolean;
  value: string;
  gas_spent: number;
}

interface TransactionsResponse {
  data: {
    address: string;
    chain_id: number;
    items: Transaction[];
  };
}

interface NFTItem {
  contract_address: string;
  token_id: string;
  balance: string;
}

interface NFTBalancesResponse {
  data: {
    address: string;
    items: NFTItem[];
  };
}

export interface AllWalletData {
  balances: any | null;
  nfts: any | null;
  error?: string;
}

export class CovalentService {
  private async fetchBalances(wallet: string): Promise<any> {
    const url = `${BASE_URL}/assets/tokens/by-address`;
    const body = {
      addresses: [
        {
          address: wallet,
          networks: NETWORKS
        }
      ]
    };
    const response = await axios.post(url, body);
    return response.data;
  }

  private async fetchNFTBalances(wallet: string): Promise<any> {
    const url = `${BASE_URL}/assets/nfts/by-address`;
    const body = {
      addresses: [
        {
          address: wallet,
          networks: NETWORKS
        }
      ]
    };
    const response = await axios.post(url, body);
    return response.data;
  }

  async fetchAllDataForWallet(wallet: string): Promise<AllWalletData> {
    try {
      const balances = await this.fetchBalances(wallet).catch(error => {
        console.error(`Error fetching balances:`, error);
        return null;
      });

      const nfts = await this.fetchNFTBalances(wallet).catch(error => {
        console.error(`Error fetching NFTs:`, error);
        return null;
      });

      return {
        balances,
        nfts,
      };
    } catch (error) {
      console.error(`Error fetching data:`, error);
      return {
        balances: null,
        nfts: null,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
