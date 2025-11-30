'use client';

import { createAppKit } from '@reown/appkit/react';
import { WagmiProvider } from 'wagmi';
import { mainnet, polygon, arbitrum, optimism, base } from '@reown/appkit/networks';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi';
import { ReactNode, useSyncExternalStore } from 'react';

// Get your projectId from https://cloud.reown.com
const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'demo-project-id';

// Metadata for your app
const metadata = {
  name: 'CryptoPI',
  description: 'Pay any UPI QR with crypto',
  url: typeof window !== 'undefined' ? window.location.origin : 'https://cryptopi.app',
  icons: ['https://avatars.githubusercontent.com/u/179229932']
};

// Create the Wagmi adapter
const wagmiAdapter = new WagmiAdapter({
  networks: [mainnet, polygon, arbitrum, optimism, base],
  projectId,
  ssr: true
});

const queryClient = new QueryClient();

// Initialize AppKit on client side only
let appKitInitialized = false;
function initializeAppKit() {
  if (!appKitInitialized && typeof window !== 'undefined') {
    createAppKit({
      adapters: [wagmiAdapter],
      networks: [mainnet, polygon, arbitrum, optimism, base],
      projectId,
      metadata,
      features: {
        analytics: false,
        email: false,
        socials: false,
      },
      themeMode: 'dark',
      themeVariables: {
        '--w3m-accent': '#3EF995',
        '--w3m-color-mix': '#03210D',
        '--w3m-color-mix-strength': 40,
        '--w3m-border-radius-master': '2px',
      }
    });
    appKitInitialized = true;
  }
}

// Subscribe to window existence for SSR
function subscribe() {
  return () => {};
}

function getSnapshot() {
  return typeof window !== 'undefined';
}

function getServerSnapshot() {
  return false;
}

export function Web3Provider({ children }: { children: ReactNode }) {
  const isClient = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  
  if (isClient && !appKitInitialized) {
    initializeAppKit();
  }

  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        {isClient ? children : null}
      </QueryClientProvider>
    </WagmiProvider>
  );
}
