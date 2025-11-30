'use client';

import { useWallet } from '@meshsdk/react';
import { BrowserWallet } from '@meshsdk/core';
import { useState, useEffect } from 'react';
import { ArrowRight, Plus, Wallet, ChevronDown, ChevronUp, Trash2, Check, RefreshCw, X, Copy } from 'lucide-react';
import { useAppKit } from '@reown/appkit/react';
import { useAccount, useDisconnect, useBalance } from 'wagmi';
import { useRouter } from 'next/navigation';

interface WalletAddress {
  address: string;
  balanceADA: string;
  balanceUSDC: string;
  label?: string;
}

interface WalletData {
  id: string; // Unique ID to allow multiple wallets from same provider
  name: string;
  icon?: string;
  addresses: WalletAddress[];
  isExpanded: boolean;
  isActive: boolean;
  type: 'cardano' | 'evm';
  providerName: string; // Original provider name (eternl, nami, etc.)
}

const ADA_TO_USDC = 0.35;
const ETH_TO_USDC = 2500; // Example rate

// Generate unique ID
const generateWalletId = () => `wallet_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export default function Home() {
  const router = useRouter();
  const { connect } = useWallet();
  const { open: openAppKit } = useAppKit();
  const { address: evmAddress, isConnected: evmConnected, connector } = useAccount();
  const { disconnect: evmDisconnect } = useDisconnect();
  const { data: evmBalance } = useBalance({ address: evmAddress });

  const [currentSlide, setCurrentSlide] = useState(0);
  const [showWalletPanel, setShowWalletPanel] = useState(false);
  const [showAddWallet, setShowAddWallet] = useState(false);
  const [wallets, setWallets] = useState<WalletData[]>([]);
  const [availableWallets, setAvailableWallets] = useState<{ name: string; icon: string }[]>([]);
  const [isConnecting, setIsConnecting] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);

  const slides = [
    { title: "Transfer crypto", subtitle: "seamlessly" },
    { title: "Pay with ADA", subtitle: "anywhere" },
    { title: "Scan & Pay", subtitle: "instantly" },
  ];

  // Load available wallet extensions
  useEffect(() => {
    async function loadWallets() {
      const detected = await BrowserWallet.getAvailableWallets();
      console.log('Available wallets:', detected);
      setAvailableWallets(detected.map(w => ({ name: w.name, icon: w.icon })));
    }
    loadWallets();
  }, []);

  // Load saved wallets from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('cryptopi_wallets');
    if (saved) {
      setWallets(JSON.parse(saved));
    }
  }, []);

  // Listen for wallet panel open event from header
  useEffect(() => {
    const handleOpenWalletPanel = () => {
      setShowWalletPanel(true);
    };
    window.addEventListener('openWalletPanel', handleOpenWalletPanel);
    return () => {
      window.removeEventListener('openWalletPanel', handleOpenWalletPanel);
    };
  }, []);

  // Save wallets to localStorage
  useEffect(() => {
    if (wallets.length > 0) {
      localStorage.setItem('cryptopi_wallets', JSON.stringify(wallets));
    }
  }, [wallets]);

  // Auto advance slides
  useEffect(() => {
    if (!showWalletPanel) {
      const timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      }, 4000);
      return () => clearInterval(timer);
    }
  }, [slides.length, showWalletPanel]);

  // Handle EVM wallet connection
  useEffect(() => {
    if (evmConnected && evmAddress && connector) {
      setWallets(prev => {
        const exists = prev.find(w => w.type === 'evm' && w.addresses.some(a => a.address === evmAddress));
        if (exists) return prev;

        const ethBalance = evmBalance ? parseFloat(evmBalance.formatted).toFixed(4) : '0';
        const usdcValue = (parseFloat(ethBalance) * ETH_TO_USDC).toFixed(2);

        const newWallet: WalletData = {
          id: generateWalletId(),
          name: connector.name || 'EVM Wallet',
          providerName: connector.name || 'evm',
          icon: undefined,
          addresses: [{
            address: evmAddress,
            balanceADA: ethBalance,
            balanceUSDC: usdcValue,
            label: 'Main'
          }],
          isExpanded: true,
          isActive: prev.length === 0,
          type: 'evm'
        };
        setShowAddWallet(false);
        return [...prev, newWallet];
      });
    }
  }, [evmConnected, evmAddress, connector, evmBalance]);

  // Calculate totals
  const cardanoWallets = wallets.filter(w => w.type === 'cardano');
  const evmWallets = wallets.filter(w => w.type === 'evm');

  const totalADA = cardanoWallets.reduce((sum, w) =>
    sum + w.addresses.reduce((s, a) => s + parseFloat(a.balanceADA || '0'), 0), 0);
  const totalETH = evmWallets.reduce((sum, w) =>
    sum + w.addresses.reduce((s, a) => s + parseFloat(a.balanceADA || '0'), 0), 0);
  const totalUSDC = (totalADA * ADA_TO_USDC) + (totalETH * ETH_TO_USDC);

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      // Navigate to connect page when user completes all slides
      router.push('/connect');
    }
  };

  // Add a new wallet
  const handleAddWallet = async (walletName: string) => {
    setIsConnecting(walletName);

    // Add timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      setIsConnecting(null);
      alert('Connection timeout. Please make sure your wallet is unlocked and try again.');
    }, 30000); // 30 second timeout

    try {
      console.log('=== Wallet Connection Debug ===');
      console.log('Original wallet name:', walletName);
      console.log('Available wallets:', availableWallets);

      // Check if wallet is in cardano object
      if (typeof window !== 'undefined') {
        const cardanoObj = (window as { cardano?: Record<string, unknown> }).cardano;
        if (cardanoObj) {
          console.log('Cardano object keys:', Object.keys(cardanoObj));
          console.log(`${walletName} in cardano:`, cardanoObj[walletName.toLowerCase()]);
        }
      }

      // MeshJS requires lowercase wallet name for connection
      // Special handling for some wallet names
      let walletNameLower = walletName.toLowerCase();

      // Yoroi uses 'yoroi' as identifier
      if (walletName.toLowerCase() === 'yoroi') {
        walletNameLower = 'yoroi';
      }

      console.log('Attempting to connect with:', walletNameLower);

      // Enable the browser wallet (this triggers the wallet popup)
      console.log('Calling BrowserWallet.enable...');
      const browserWallet = await Promise.race([
        BrowserWallet.enable(walletNameLower),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Wallet enable timeout - please make sure your wallet is unlocked')), 25000)
        )
      ]);

      console.log('Browser wallet enabled successfully');
      clearTimeout(timeoutId);

      // Get all addresses and balance
      console.log('Getting wallet data...');
      const usedAddresses = await browserWallet.getUsedAddresses();
      const changeAddress = await browserWallet.getChangeAddress();
      const lovelace = await browserWallet.getLovelace();
      const adaBalance = (parseInt(lovelace) / 1_000_000).toFixed(2);
      const usdcBalance = (parseFloat(adaBalance) * ADA_TO_USDC).toFixed(2);

      console.log('Wallet data retrieved:', { changeAddress, adaBalance });

      // Check if this specific address is already added
      const addressExists = wallets.find(w =>
        w.addresses.some(a => a.address === changeAddress)
      );
      if (addressExists) {
        alert('This wallet account is already added!');
        setIsConnecting(null);
        return;
      }

      const walletInfo = availableWallets.find(w => w.name.toLowerCase() === walletName.toLowerCase());

      // Count existing wallets from same provider for naming
      const existingCount = wallets.filter(w => w.providerName.toLowerCase() === walletName.toLowerCase()).length;
      const displayName = existingCount > 0 ? `${walletName} ${existingCount + 1}` : walletName;

      // Create addresses array
      const addresses: WalletAddress[] = [
        {
          address: changeAddress,
          balanceADA: adaBalance,
          balanceUSDC: usdcBalance,
          label: 'Main'
        }
      ];

      // Add used addresses if different
      usedAddresses.slice(0, 3).forEach((addr: string, i: number) => {
        if (addr !== changeAddress && !addresses.find(a => a.address === addr)) {
          addresses.push({
            address: addr,
            balanceADA: '0.00',
            balanceUSDC: '0.00',
            label: `Address ${i + 1}`
          });
        }
      });

      const newWallet: WalletData = {
        id: generateWalletId(),
        name: displayName,
        providerName: walletName,
        icon: walletInfo?.icon,
        addresses,
        isExpanded: true,
        isActive: wallets.length === 0,
        type: 'cardano',
      };

      setWallets([...wallets, newWallet]);
      setShowAddWallet(false);

      console.log('Wallet added successfully!');
    } catch (error) {
      clearTimeout(timeoutId);
      console.error('=== Wallet Connection Error ===');
      console.error('Error details:', error);

      // More specific error messages
      if (error instanceof Error) {
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);

        if (error.message.includes('timeout')) {
          alert('Connection timeout. Please make sure your wallet is unlocked and try again.');
        } else if (error.message.includes('rejected') || error.message.includes('cancelled') || error.message.includes('User declined')) {
          alert('Connection was cancelled. Please try again.');
        } else if (error.message.includes('not found') || error.message.includes('undefined')) {
          alert('Wallet extension not found. Make sure the wallet is installed and unlocked.');
        } else {
          alert(`Failed to connect: ${error.message}`);
        }
      } else {
        alert('Failed to connect wallet. Please make sure the wallet is unlocked and try again.');
      }
    } finally {
      setIsConnecting(null);
    }
  };

  // Toggle wallet expansion
  const toggleWallet = (walletId: string) => {
    setWallets(wallets.map(w => ({
      ...w,
      isExpanded: w.id === walletId ? !w.isExpanded : w.isExpanded
    })));
  };

  // Set active wallet
  const setActiveWallet = async (walletId: string) => {
    try {
      setWallets(wallets.map(w => ({
        ...w,
        isActive: w.id === walletId
      })));

      // Optionally reconnect to the wallet for state management
      const wallet = wallets.find(w => w.id === walletId);
      if (wallet && wallet.type === 'cardano') {
        try {
          await connect(wallet.providerName.toLowerCase());
        } catch (error) {
          console.warn('Could not connect to wallet for state management:', error);
        }
      }
    } catch (error) {
      console.error('Error activating wallet:', error);
    }
  };

  // Remove wallet
  const removeWallet = (walletId: string) => {
    const walletToRemove = wallets.find(w => w.id === walletId);
    const updated = wallets.filter(w => w.id !== walletId);
    if (updated.length > 0 && !updated.some(w => w.isActive)) {
      updated[0].isActive = true;
    }
    setWallets(updated);
    if (updated.length === 0) {
      localStorage.removeItem('cryptopi_wallets');
    }
    // Disconnect EVM wallet if removing an EVM wallet
    if (walletToRemove?.type === 'evm') {
      evmDisconnect();
    }
  };

  // Copy address
  const copyAddress = async (address: string) => {
    await navigator.clipboard.writeText(address);
    setCopiedAddress(address);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  // Refresh balances
  const refreshBalances = async () => {
    setIsRefreshing(true);
    try {
      const updated = await Promise.all(
        wallets.map(async (w) => {
          if (w.type === 'evm') return w; // Skip EVM wallets for now
          try {
            const browserWallet = await BrowserWallet.enable(w.providerName.toLowerCase());
            const lovelace = await browserWallet.getLovelace();
            const adaBalance = (parseInt(lovelace) / 1_000_000).toFixed(2);
            const usdcBalance = (parseFloat(adaBalance) * ADA_TO_USDC).toFixed(2);
            return {
              ...w,
              addresses: w.addresses.map((a, i) =>
                i === 0 ? { ...a, balanceADA: adaBalance, balanceUSDC: usdcBalance } : a
              )
            };
          } catch {
            return w;
          }
        })
      );
      setWallets(updated);
    } finally {
      setIsRefreshing(false);
    }
  };

  const truncateAddress = (addr: string) => `${addr.slice(0, 12)}...${addr.slice(-8)}`;

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Dot pattern overlay */}
      <div className="dot-pattern" />

      {/* Main content */}
      <div className="relative z-10 flex flex-col min-h-screen px-6 pt-8 pb-12">
        {/* Logo */}
        <div className="opacity-0 animate-fade-in-up" style={{ animationDelay: '100ms', animationFillMode: 'forwards' }}>
          <h1 className="font-heading font-bold text-4xl text-white tracking-tight" style={{ lineHeight: '100%' }}>
            CryptoPI
          </h1>
        </div>

        {/* Coin Stack SVG */}
        <div className="flex-1 flex items-center justify-center relative">
          <div className="coin-stack-container">
            <svg width="402" height="578" viewBox="0 0 402 578" fill="none" xmlns="http://www.w3.org/2000/svg" className="coin-stack-svg">
              <g className="coin coin-4">
                <path fillRule="evenodd" clipRule="evenodd" d="M180.309 156.562C136.59 180.425 105.531 229.75 103.242 287.836C100.177 365.68 149.86 431.901 216.797 443.38L180.309 156.562Z" fill="#166C3F" />
                <path d="M180.309 156.562L216.797 443.381L216.216 450.117C216.216 450.117 179.072 450.242 247.301 444.746C315.53 439.249 370.951 376.845 374.037 298.503C377.34 214.626 319.399 144.242 244.622 141.297C232.886 140.834 221.434 142.06 210.451 144.781L177.428 151.935L180.309 156.562Z" fill="url(#paint0_linear_0_1)" />
                <mask id="mask0_0_1" style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="68" y="147" width="272" height="305">
                  <ellipse cx="204.046" cy="299.087" rx="135.502" ry="151.991" transform="rotate(2.25562 204.046 299.087)" fill="#D9D9D9" />
                </mask>
                <g mask="url(#mask0_0_1)">
                  <path d="M213.897 149.868C284.777 152.659 340.207 221.472 336.944 304.321C333.681 387.17 273.009 451.41 202.13 448.618C131.251 445.827 75.8201 377.014 79.0834 294.165C82.3468 211.316 143.018 147.076 213.897 149.868Z" fill="url(#paint1_radial_0_1)" stroke="#3EF995" strokeWidth="5" />
                  <ellipse cx="225.113" cy="299.917" rx="114.418" ry="151.991" transform="rotate(2.25562 225.113 299.917)" fill="#03210D" fillOpacity="0.5" />
                </g>
              </g>
              <g className="coin coin-3">
                <path fillRule="evenodd" clipRule="evenodd" d="M96.3343 140.562C52.6155 164.425 21.556 213.75 19.2677 271.836C16.202 349.68 65.8853 415.901 132.822 427.381L96.3343 140.562Z" fill="#166C3F" />
                <path d="M96.3345 140.563L132.822 427.381L132.242 434.117C132.242 434.117 95.0971 434.243 163.326 428.746C231.555 423.249 286.976 360.845 290.062 282.503C293.366 198.626 235.425 128.242 160.647 125.297C148.912 124.835 137.459 126.061 126.477 128.781L93.4531 135.935L96.3345 140.563Z" fill="url(#paint2_linear_0_1)" />
                <mask id="mask1_0_1" style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="-16" y="131" width="272" height="305">
                  <ellipse cx="120.071" cy="283.087" rx="135.502" ry="151.991" transform="rotate(2.25562 120.071 283.087)" fill="#D9D9D9" />
                </mask>
                <g mask="url(#mask1_0_1)">
                  <path d="M129.923 133.868C200.802 136.66 256.233 205.472 252.969 288.321C249.706 371.171 189.035 435.41 118.155 432.618C47.2761 429.827 -8.1545 361.014 -4.89121 278.165C-1.62782 195.316 59.0435 131.076 129.923 133.868Z" fill="url(#paint3_radial_0_1)" stroke="#3EF995" strokeWidth="5" />
                  <ellipse cx="141.138" cy="283.917" rx="114.418" ry="151.991" transform="rotate(2.25562 141.138 283.917)" fill="#03210D" fillOpacity="0.5" />
                </g>
              </g>
              <g className="coin coin-2">
                <path fillRule="evenodd" clipRule="evenodd" d="M-17.1464 171.86C-54.7331 204.541 -74.4966 259.378 -64.2794 316.604C-50.5862 393.295 12.1381 447.326 79.9796 444.189L-17.1464 171.86Z" fill="#166C3F" />
                <path d="M-17.1455 171.86L79.9805 444.189L80.8576 450.893C80.8576 450.893 44.6033 458.978 110.068 438.982C175.532 418.987 216.287 346.153 202.507 268.971C187.752 186.335 116.07 130.009 42.3994 143.162C30.8378 145.227 19.9139 148.879 9.7702 153.891L-20.952 167.958L-17.1455 171.86Z" fill="url(#paint4_linear_0_1)" />
                <mask id="mask2_0_1" style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="-100" y="154" width="273" height="304">
                  <ellipse cx="36.5925" cy="305.984" rx="135.502" ry="151.991" transform="rotate(-10.1232 36.5925 305.984)" fill="#D9D9D9" />
                </mask>
                <g mask="url(#mask2_0_1)">
                  <path d="M14.2267 158.121C84.0566 145.654 152.95 200.984 167.524 282.606C182.097 364.229 136.607 439.981 66.7775 452.449C-3.0525 464.917 -71.9461 409.587 -86.5194 327.964C-101.093 246.342 -55.6032 170.589 14.2267 158.121Z" fill="url(#paint5_radial_0_1)" stroke="#3EF995" strokeWidth="5" />
                  <ellipse cx="57.3476" cy="302.278" rx="114.418" ry="151.991" transform="rotate(-10.1232 57.3476 302.278)" fill="#03210D" fillOpacity="0.5" />
                </g>
              </g>
              <g className="coin coin-1">
                <path fillRule="evenodd" clipRule="evenodd" d="M-135.459 246.057C-162.121 288.127 -165.366 346.326 -139.199 398.236C-104.132 467.801 -28.5694 501.622 35.5373 479.202L-135.459 246.057Z" fill="#166C3F" />
                <path d="M-135.458 246.057L35.5379 479.202L38.2967 485.375C38.2967 485.375 5.8724 503.497 62.8769 465.604C119.881 427.71 138.089 346.259 102.798 276.249C65.013 201.292 -19.7904 167.834 -86.6157 201.52C-97.1031 206.806 -106.525 213.432 -114.81 221.137L-140.222 243.407L-135.458 246.057Z" fill="url(#paint6_linear_0_1)" />
                <mask id="mask3_0_1" style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="-185" y="210" width="279" height="299">
                  <ellipse cx="-45.5862" cy="359.193" rx="135.502" ry="151.991" transform="rotate(-26.7519 -45.5862 359.193)" fill="#D9D9D9" />
                </mask>
                <g mask="url(#mask3_0_1)">
                  <path d="M-109.33 223.915C-45.9884 191.985 35.8578 225.287 73.1795 299.325C110.501 373.364 88.592 458.966 25.2503 490.895C-38.0915 522.825 -119.938 489.524 -157.259 415.485C-194.581 341.447 -172.672 255.844 -109.33 223.915Z" fill="url(#paint7_radial_0_1)" stroke="#3EF995" strokeWidth="5" />
                  <ellipse cx="-26.759" cy="349.703" rx="114.418" ry="151.991" transform="rotate(-26.7519 -26.759 349.703)" fill="#03210D" fillOpacity="0.5" />
                </g>
              </g>
              <defs>
                <linearGradient id="paint0_linear_0_1" x1="279.949" y1="142.688" x2="267.797" y2="451.19" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#166C3F" /><stop offset="0.171523" stopColor="#5DF9A7" /><stop offset="0.32393" stopColor="#0F6437" /><stop offset="0.559088" stopColor="#166C3F" /><stop offset="0.818531" stopColor="#5DF9A7" /><stop offset="1" stopColor="#2BD27B" />
                </linearGradient>
                <radialGradient id="paint1_radial_0_1" cx="0" cy="0" r="1" gradientTransform="matrix(-168.686 -201.207 174.489 -155.332 202.881 379.574)" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#0C1B12" /><stop offset="1" stopColor="#388158" />
                </radialGradient>
                <linearGradient id="paint2_linear_0_1" x1="195.974" y1="126.688" x2="183.823" y2="435.19" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#166C3F" /><stop offset="0.171523" stopColor="#5DF9A7" /><stop offset="0.32393" stopColor="#0F6437" /><stop offset="0.559088" stopColor="#166C3F" /><stop offset="0.818531" stopColor="#5DF9A7" /><stop offset="1" stopColor="#2BD27B" />
                </linearGradient>
                <radialGradient id="paint3_radial_0_1" cx="0" cy="0" r="1" gradientTransform="matrix(-168.686 -201.207 174.489 -155.332 118.907 363.574)" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#0C1B12" /><stop offset="1" stopColor="#388158" />
                </radialGradient>
                <linearGradient id="paint4_linear_0_1" x1="77.2031" y1="136.948" x2="131.469" y2="440.883" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#166C3F" /><stop offset="0.171523" stopColor="#5DF9A7" /><stop offset="0.32393" stopColor="#0F6437" /><stop offset="0.559088" stopColor="#166C3F" /><stop offset="0.818531" stopColor="#5DF9A7" /><stop offset="1" stopColor="#2BD27B" />
                </linearGradient>
                <radialGradient id="paint5_radial_0_1" cx="0" cy="0" r="1" gradientTransform="matrix(-207.898 -160.367 137.133 -189.127 52.7101 384.849)" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#0C1B12" /><stop offset="1" stopColor="#388158" />
                </radialGradient>
                <linearGradient id="paint6_linear_0_1" x1="-55.0459" y1="185.605" x2="83.9272" y2="461.3" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#166C3F" /><stop offset="0.171523" stopColor="#5DF9A7" /><stop offset="0.32393" stopColor="#0F6437" /><stop offset="0.559088" stopColor="#166C3F" /><stop offset="0.818531" stopColor="#5DF9A7" /><stop offset="1" stopColor="#2BD27B" />
                </linearGradient>
                <radialGradient id="paint7_radial_0_1" cx="0" cy="0" r="1" gradientTransform="matrix(-245.095 -94.167 77.276 -220.46 -7.57381 430.148)" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#0C1B12" /><stop offset="1" stopColor="#388158" />
                </radialGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Bottom section */}
        <div className="space-y-8 opacity-0 animate-fade-in-up" style={{ animationDelay: '500ms', animationFillMode: 'forwards' }}>
          {/* Progress indicators */}
          <div className="flex items-center gap-2">
            {slides.map((_, index) => (
              <div
                key={index}
                className={`h-1 rounded-full transition-all duration-500 ${index === currentSlide ? 'w-8 bg-[#3EF995]' : index < currentSlide ? 'w-8 bg-[#3EF995]/50' : 'w-8 bg-white/20'
                  }`}
              />
            ))}
          </div>

          {/* Slide content */}
          <div className="flex items-end justify-between">
            <div className="space-y-1">
              <h2 className="font-heading font-semibold text-3xl text-white leading-tight">
                {slides[currentSlide].title}
              </h2>
              <h2 className="font-heading font-semibold text-3xl text-white leading-tight">
                {slides[currentSlide].subtitle}
              </h2>
            </div>
            <button onClick={nextSlide} className="arrow-btn shrink-0" aria-label="Next">
              <ArrowRight size={24} strokeWidth={2.5} />
            </button>
          </div>

          {/* Wallet count indicator and Scan button */}
          <div className="flex items-center justify-between gap-4">
            {wallets.length > 0 && (
              <button
                onClick={() => setShowWalletPanel(true)}
                className="flex items-center gap-3 text-white/60 text-sm"
              >
                <span className="w-2 h-2 rounded-full bg-[#3EF995] animate-pulse" />
                {wallets.length} wallet{wallets.length !== 1 ? 's' : ''} • ${totalUSDC.toFixed(2)} USDC
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Wallet Panel - Slides from bottom */}
      <div className={`fixed inset-x-0 bottom-0 z-50 max-w-[428px] mx-auto transition-transform duration-500 ease-out ${showWalletPanel ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="bg-[#1B1C1B] rounded-t-3xl border-t border-x border-white/10 max-h-[85vh] overflow-hidden flex flex-col">
          {/* Handle bar */}
          <div className="p-4 cursor-pointer" onClick={() => setShowWalletPanel(false)}>
            <div className="w-12 h-1 bg-white/20 rounded-full mx-auto" />
          </div>

          {/* Header */}
          <div className="px-6 pb-4 flex items-center justify-between">
            <div>
              <h2 className="font-heading font-bold text-xl text-white">My Wallets</h2>
              <p className="text-sm text-[#938989]">Manage your connected wallets</p>
            </div>
            <button onClick={() => setShowWalletPanel(false)} className="w-10 h-10 rounded-full bg-[#303030] flex items-center justify-center">
              <X size={18} className="text-[#A2A2A2]" />
            </button>
          </div>

          {/* Total Balance */}
          {wallets.length > 0 && (
            <div className="mx-6 mb-4 p-4 rounded-2xl bg-[#2F302F] border border-white/5">
              <p className="text-[#938989] text-xs mb-1">Total Balance</p>
              <div className="flex items-baseline gap-2">
                <span className="font-heading font-bold text-2xl text-white">${totalUSDC.toFixed(2)}</span>
                <span className="text-[#3EF995] text-sm">USDC</span>
              </div>
              <p className="text-[#938989] text-xs mt-1">≈ {totalADA.toFixed(2)} ADA</p>
              <button onClick={refreshBalances} disabled={isRefreshing} className="mt-2 flex items-center gap-1 text-[#3EF995] text-xs">
                <RefreshCw size={12} className={isRefreshing ? 'animate-spin' : ''} />
                {isRefreshing ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
          )}

          {/* Scrollable Wallet List */}
          <div className="flex-1 overflow-y-auto px-6 pb-6">
            {wallets.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 rounded-2xl bg-[#2F302F] flex items-center justify-center mx-auto mb-4">
                  <Wallet size={32} className="text-[#938989]" />
                </div>
                <p className="text-white/70 mb-2">No wallets connected</p>
                <p className="text-[#938989] text-sm">Add your first wallet to get started</p>
              </div>
            ) : (
              <div className="space-y-3">
                {wallets.map((wallet) => (
                  <div key={wallet.id} className={`rounded-2xl border overflow-hidden ${wallet.isActive ? 'border-[#3EF995]/30 bg-[#2F302F]' : 'border-white/5 bg-[#2F302F]'}`}>
                    {/* Wallet Header */}
                    <div className="p-4 flex items-center gap-3 cursor-pointer" onClick={() => toggleWallet(wallet.id)}>
                      <div className="w-10 h-10 rounded-xl bg-[#1E1E1E] flex items-center justify-center overflow-hidden">
                        {wallet.icon ? (
                          <img src={wallet.icon} alt={wallet.name} className="w-7 h-7 object-contain" />
                        ) : (
                          <Wallet size={22} className="text-[#3EF995]" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-white capitalize">{wallet.name}</p>
                          {wallet.isActive && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#3EF995]/20 text-[#3EF995] text-[10px]">Active</span>
                          )}
                          <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${wallet.type === 'cardano' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                            {wallet.type === 'cardano' ? 'ADA' : 'EVM'}
                          </span>
                        </div>
                        <p className="text-[#938989] text-xs">{wallet.addresses.length} address{wallet.addresses.length !== 1 ? 'es' : ''}</p>
                      </div>
                      <div className="text-right mr-2">
                        <p className="font-medium text-white text-sm">
                          ${wallet.addresses.reduce((s, a) => s + parseFloat(a.balanceUSDC || '0'), 0).toFixed(2)}
                        </p>
                      </div>
                      {wallet.isExpanded ? <ChevronUp size={18} className="text-[#938989]" /> : <ChevronDown size={18} className="text-[#938989]" />}
                    </div>

                    {/* Expanded Addresses */}
                    {wallet.isExpanded && (
                      <div className="border-t border-white/5">
                        {wallet.addresses.map((addr) => (
                          <div key={addr.address} className="px-4 py-3 flex items-center gap-3 border-b border-white/5 last:border-b-0">
                            <div className="w-8 h-8 rounded-lg bg-[#1E1E1E] flex items-center justify-center">
                              <span className="text-[#3EF995] text-xs font-medium">{addr.label?.charAt(0) || 'A'}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-white/60 text-xs">{addr.label || 'Address'}</p>
                              <p className="text-[#938989] text-[10px] font-mono truncate">{truncateAddress(addr.address)}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-white text-sm">{wallet.type === 'cardano' ? `${addr.balanceADA} ADA` : `${addr.balanceADA} ETH`}</p>
                              <p className="text-[#938989] text-[10px]">${addr.balanceUSDC}</p>
                            </div>
                            <button onClick={() => copyAddress(addr.address)} className="p-1.5 rounded-lg hover:bg-white/10">
                              {copiedAddress === addr.address ? (
                                <Check size={14} className="text-[#3EF995]" />
                              ) : (
                                <Copy size={14} className="text-[#938989]" />
                              )}
                            </button>
                          </div>
                        ))}
                        {/* Wallet Actions */}
                        <div className="p-3 flex gap-2">
                          {!wallet.isActive && (
                            <button onClick={() => setActiveWallet(wallet.id)} className="flex-1 py-2 rounded-xl bg-[#3EF995]/10 text-[#3EF995] text-xs font-medium hover:bg-[#3EF995]/20">
                              Set Active
                            </button>
                          )}
                          <button onClick={() => removeWallet(wallet.id)} className="py-2 px-4 rounded-xl bg-red-500/10 text-red-400 text-xs font-medium hover:bg-red-500/20">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Add Wallet Button */}
            <button
              onClick={() => setShowAddWallet(true)}
              className="w-full mt-4 flex items-center justify-center gap-2 py-4 rounded-2xl text-[#1B1D1B] font-semibold text-sm"
              style={{ background: 'radial-gradient(89.64% 756.24% at 10.36% 115.96%, #2C7C50 0%, #54E699 63.87%, #24A9B5 94.41%)' }}
            >
              <Plus size={18} />
              ADD WALLET
            </button>
          </div>
        </div>
      </div>

      {/* Backdrop for wallet panel */}
      {showWalletPanel && (
        <div className="fixed inset-0 bg-black/60 z-40" onClick={() => setShowWalletPanel(false)} />
      )}

      {/* Add Wallet Modal */}
      {showAddWallet && (
        <>
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-60" onClick={() => setShowAddWallet(false)} />
          <div className="fixed inset-x-0 bottom-0 z-70 max-w-[428px] mx-auto">
            <div className="bg-[#1B1C1B] rounded-t-3xl border-t border-x border-white/10 p-6 max-h-[80vh] overflow-y-auto">
              <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-6" />
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-heading font-bold text-lg text-white">Add Wallet</h2>
                  <p className="text-[#938989] text-xs mt-1">You can add multiple accounts from the same provider</p>
                </div>
                <button onClick={() => setShowAddWallet(false)} className="w-8 h-8 rounded-full bg-[#303030] flex items-center justify-center">
                  <X size={16} className="text-white/70" />
                </button>
              </div>

              <div className="space-y-3">
                {/* Cardano Wallets Section */}
                <div className="space-y-2">
                  <h3 className="text-white/70 text-xs font-medium px-2">Cardano Wallets</h3>
                  {availableWallets.length === 0 ? (
                    <div className="text-center py-6 bg-[#2F302F] rounded-2xl">
                      <Wallet size={24} className="mx-auto mb-2 text-[#938989]" />
                      <p className="text-white/70 text-sm font-medium mb-2">No Cardano wallets detected</p>
                      <p className="text-[#938989] text-xs mb-3">Install one of these browser extensions:</p>
                      <div className="flex flex-col gap-1.5 text-[#3EF995] text-xs">
                        <a href="https://yoroi-wallet.com/" target="_blank" rel="noopener noreferrer" className="hover:underline">
                          • Yoroi Wallet (Recommended)
                        </a>
                        <a href="https://namiwallet.io/" target="_blank" rel="noopener noreferrer" className="hover:underline">
                          • Nami Wallet
                        </a>
                        <a href="https://eternl.io/" target="_blank" rel="noopener noreferrer" className="hover:underline">
                          • Eternl Wallet
                        </a>
                        <a href="https://www.lace.io/" target="_blank" rel="noopener noreferrer" className="hover:underline">
                          • Lace Wallet
                        </a>
                      </div>
                      <p className="text-[#938989] text-[10px] mt-3">After installing, refresh this page</p>
                    </div>
                  ) : (
                    availableWallets.map((w) => {
                      const connectedCount = wallets.filter(ww => ww.providerName.toLowerCase() === w.name.toLowerCase()).length;
                      return (
                        <button
                          key={w.name}
                          onClick={() => handleAddWallet(w.name)}
                          disabled={isConnecting === w.name}
                          className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[#2F302F] hover:bg-[#3a3b3a] border border-transparent hover:border-white/10 transition-all disabled:opacity-40"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#1E1E1E] flex items-center justify-center overflow-hidden">
                            {w.icon ? <img src={w.icon} alt={w.name} className="w-7 h-7 object-contain" /> : <Wallet size={22} className="text-[#3EF995]" />}
                          </div>
                          <div className="flex-1 text-left">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-white capitalize">{w.name}</span>
                              {connectedCount > 0 && (
                                <span className="px-1.5 py-0.5 rounded-full bg-[#3EF995]/20 text-[#3EF995] text-[10px]">
                                  {connectedCount} added
                                </span>
                              )}
                            </div>
                            <span className="text-[#938989] text-xs">
                              Click to add {connectedCount > 0 ? 'another account' : 'account'}
                            </span>
                          </div>
                          {isConnecting === w.name ? (
                            <div className="w-4 h-4 border-2 border-[#3EF995] border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Plus size={18} className="text-[#3EF995]" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Divider */}
                <div className="flex items-center gap-3 py-2">
                  <div className="flex-1 h-px bg-white/10" />
                  <span className="text-[#938989] text-xs">OR</span>
                  <div className="flex-1 h-px bg-white/10" />
                </div>

                {/* EVM Wallets Section */}
                <div className="space-y-2">
                  <h3 className="text-white/70 text-xs font-medium px-2">EVM Wallets</h3>
                  <button
                    onClick={() => openAppKit()}
                    disabled={isConnecting === 'evm'}
                    className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[#2F302F] hover:bg-[#3a3b3a] border border-transparent hover:border-white/10 transition-all"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#1E1E1E] flex items-center justify-center">
                      <svg width="24" height="24" viewBox="0 0 35 33" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M32.9583 1L19.8242 10.7183L22.2666 4.99099L32.9583 1Z" fill="#E17726" />
                        <path d="M2.66699 1L15.6812 10.809L13.3587 4.99098L2.66699 1Z" fill="#E27625" />
                        <path d="M28.2295 23.5334L24.7346 28.872L32.2175 30.9323L34.3611 23.6501L28.2295 23.5334Z" fill="#E27625" />
                        <path d="M1.27246 23.6501L3.40659 30.9323L10.8801 28.872L7.39469 23.5334L1.27246 23.6501Z" fill="#E27625" />
                        <path d="M10.4706 14.5149L8.39209 17.6507L15.8003 17.9892L15.5531 9.94922L10.4706 14.5149Z" fill="#E27625" />
                        <path d="M25.1541 14.5149L19.9973 9.85889L19.8242 17.9892L27.2324 17.6507L25.1541 14.5149Z" fill="#E27625" />
                        <path d="M10.8801 28.8719L15.3665 26.7074L11.5025 23.7012L10.8801 28.8719Z" fill="#E27625" />
                        <path d="M20.2583 26.7074L24.7353 28.8719L24.1223 23.7012L20.2583 26.7074Z" fill="#E27625" />
                      </svg>
                    </div>
                    <div className="flex-1 text-left">
                      <span className="font-medium text-white block">Connect EVM Wallet</span>
                      <span className="text-[#938989] text-xs">MetaMask, Rainbow, Coinbase...</span>
                    </div>
                    <Plus size={18} className="text-[#3EF995]" />
                  </button>

                  {/* Network badges */}
                  <div className="flex items-center gap-2 justify-center pt-2">
                    <div className="w-6 h-6 rounded-full bg-[#627EEA] flex items-center justify-center" title="Ethereum">
                      <span className="text-white text-[10px] font-bold">Ξ</span>
                    </div>
                    <div className="w-6 h-6 rounded-full bg-[#8247E5] flex items-center justify-center" title="Polygon">
                      <span className="text-white text-[10px] font-bold">P</span>
                    </div>
                    <div className="w-6 h-6 rounded-full bg-[#28A0F0] flex items-center justify-center" title="Arbitrum">
                      <span className="text-white text-[10px] font-bold">A</span>
                    </div>
                    <div className="w-6 h-6 rounded-full bg-[#FF0420] flex items-center justify-center" title="Optimism">
                      <span className="text-white text-[10px] font-bold">O</span>
                    </div>
                    <div className="w-6 h-6 rounded-full bg-[#0052FF] flex items-center justify-center" title="Base">
                      <span className="text-white text-[10px] font-bold">B</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <style jsx>{`
        .coin-stack-container {
          position: relative;
          width: 320px;
          height: 460px;
          animation: arcIntro 10s ease-in-out infinite;
        }
        .coin-stack-svg { width: 100%; height: 100%; overflow: visible; }
        @keyframes arcIntro { 
          0% { transform: translateX(-80px) translateY(40px) rotate(-8deg); opacity: 0.3; }
          15% { transform: translateX(-40px) translateY(10px) rotate(-4deg); opacity: 0.7; }
          30% { transform: translateX(0px) translateY(0px) rotate(0deg); opacity: 1; }
          70% { transform: translateX(0px) translateY(0px) rotate(0deg); opacity: 1; }
          75% { transform: translateX(5px) translateY(-3px) rotate(1deg); }
          80% { transform: translateX(-5px) translateY(3px) rotate(-1deg); }
          85% { transform: translateX(3px) translateY(-2px) rotate(0.5deg); }
          90% { transform: translateX(-3px) translateY(2px) rotate(-0.5deg); }
          100% { transform: translateX(0px) translateY(0px) rotate(0deg); opacity: 1; }
        }
        :global(.coin) { transform-origin: center center; }
        :global(.coin-1) { animation: coinWave1 5s ease-in-out infinite; }
        :global(.coin-2) { animation: coinWave2 5s ease-in-out infinite; }
        :global(.coin-3) { animation: coinWave3 5s ease-in-out infinite; }
        :global(.coin-4) { animation: coinWave4 5s ease-in-out infinite; }
        @keyframes coinWave1 { 0%, 100% { transform: translateX(0) translateY(0); } 50% { transform: translateX(-8px) translateY(-12px); } }
        @keyframes coinWave2 { 0%, 100% { transform: translateX(0) translateY(0); } 50% { transform: translateX(-5px) translateY(-8px); } }
        @keyframes coinWave3 { 0%, 100% { transform: translateX(0) translateY(0); } 50% { transform: translateX(-3px) translateY(-5px); } }
        @keyframes coinWave4 { 0%, 100% { transform: translateX(0) translateY(0); } 50% { transform: translateX(2px) translateY(-3px); } }
      `}</style>
    </div>
  );
}
