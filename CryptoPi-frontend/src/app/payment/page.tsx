'use client';

import { useState, useEffect, useCallback } from 'react';
import { Edit3, Repeat, ChevronDown } from 'lucide-react';
import { useSearchParams, useRouter } from 'next/navigation';

// Currency configuration with CoinMarketCap symbols
interface CurrencyConfig {
  symbol: string;
  name: string;
  cmcSymbol: string; // CoinMarketCap API symbol
  icon: string;
}

const CURRENCIES: Record<string, CurrencyConfig> = {
  USDC: { symbol: 'USDC', name: 'USD Coin', cmcSymbol: 'USDC', icon: '/usdc-icon.svg' },
  USDT: { symbol: 'USDT', name: 'Tether', cmcSymbol: 'USDT', icon: '/usdc-icon.svg' },
  ADA: { symbol: 'ADA', name: 'Cardano', cmcSymbol: 'ADA', icon: '/cardano-icon.svg' },
  BTC: { symbol: 'BTC', name: 'Bitcoin', cmcSymbol: 'BTC', icon: '/usdc-icon.svg' },
};

const CMC_API_KEY = '782cfb90040e4ca1aa28dcded64b81e0';

export default function PaymentPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Get data from URL params (from QR scan)
  const recipientName = searchParams.get('name') || 'Najid Navas';
  const upiId = searchParams.get('upiId') || 'nayan@upisomeid';
  const initialAmount = searchParams.get('amount') || '';

  const [amount, setAmount] = useState(initialAmount || '');
  const [selectedCurrency, setSelectedCurrency] = useState<keyof typeof CURRENCIES>('USDC');
  const [selectedWallet, setSelectedWallet] = useState('Eternl');
  const [selectedNetwork, setSelectedNetwork] = useState('Cardano');
  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);
  const [showWalletPicker, setShowWalletPicker] = useState(false);

  // Available wallets
  const wallets = [
    { name: 'Eternl', network: 'Cardano', icon: '🟣' },
    { name: 'Nami', network: 'Cardano', icon: '🔵' },
    { name: 'MetaMask', network: 'Polygon', icon: '🦊' },
    { name: 'Yoroi', network: 'Cardano', icon: '🟢' },
  ];

  // Rate locking state
  const [tokenRefreshTimer, setTokenRefreshTimer] = useState(30);
  const [conversionRate, setConversionRate] = useState(0); // INR to Crypto
  const [currencyPrices, setCurrencyPrices] = useState<Record<string, number>>({}); // Crypto to INR prices
  const [isRateLocked, setIsRateLocked] = useState(false);
  const [isFetchingRate, setIsFetchingRate] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false); // Payment processing state

  // Calculate equivalent crypto amount
  const equivalentAmount = (parseFloat(amount) || 0) * conversionRate;

  // Fetch conversion rate from CoinMarketCap
  const fetchConversionRate = useCallback(async (currency: string, resetTimer = false) => {
    if (isRateLocked && !resetTimer) {
      console.log('⏳ Rate is locked, skipping fetch');
      return;
    }

    setIsFetchingRate(true);
    const currencyConfig = CURRENCIES[currency as keyof typeof CURRENCIES];

    try {
      console.log(`🔄 Fetching ${currency} rate from CoinMarketCap...`);
      console.log('API URL:', `https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest?symbol=${currencyConfig.cmcSymbol}&convert=INR`);
      console.log('API Key:', CMC_API_KEY.substring(0, 8) + '...');

      const response = await fetch(
        `https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest?symbol=${currencyConfig.cmcSymbol}&convert=INR`,
        {
          headers: {
            'X-CMC_PRO_API_KEY': CMC_API_KEY,
            'Accept': 'application/json',
          },
        }
      );

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`API Error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log('📊 API Response:', data);

      const cryptoData = data.data[currencyConfig.cmcSymbol];
      const cryptoToInr = cryptoData.quote.INR.price;
      const inrToCrypto = 1 / cryptoToInr;

      console.log(`💱 Conversion Rate: 1 INR = ${inrToCrypto.toFixed(8)} ${currency}`);
      console.log(`💰 ${currency} Price: ₹${cryptoToInr.toFixed(2)}`);

      setConversionRate(inrToCrypto);
      setCurrencyPrices(prev => ({ ...prev, [currency]: cryptoToInr }));
      setTokenRefreshTimer(30); // Always reset to 30 when fetching
      setIsRateLocked(true);

    } catch (error) {
      console.error('❌ Error fetching conversion rate:', error);
      console.error('Error details:', error instanceof Error ? error.message : error);

      // Fallback rates
      const fallbackRates: Record<string, number> = {
        USDC: 0.012,
        USDT: 0.012,
        ADA: 0.30,
        BTC: 0.0000012,
      };
      const fallbackRate = fallbackRates[currency] || 0.012;
      setConversionRate(fallbackRate);
      setTokenRefreshTimer(30);
      setIsRateLocked(true);

      console.log(`Using fallback rate: 1 INR = ${fallbackRate} ${currency}`);
    } finally {
      setIsFetchingRate(false);
    }
  }, [isRateLocked]);

  // Fetch all currency prices for the selector
  const fetchAllCurrencyPrices = useCallback(async () => {
    try {
      const symbols = Object.values(CURRENCIES).map(c => c.cmcSymbol).join(',');
      console.log('🔄 Fetching all currency prices...');

      const response = await fetch(
        `https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest?symbol=${symbols}&convert=INR`,
        {
          headers: {
            'X-CMC_PRO_API_KEY': CMC_API_KEY,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      const prices: Record<string, number> = {};

      Object.entries(CURRENCIES).forEach(([key, config]) => {
        const cryptoData = data.data[config.cmcSymbol];
        if (cryptoData) {
          prices[key] = cryptoData.quote.INR.price;
        }
      });

      console.log('💰 All prices fetched:', prices);
      setCurrencyPrices(prices);

    } catch (error) {
      console.error('❌ Error fetching currency prices:', error);
    }
  }, []);

  // Initial fetch on mount
  useEffect(() => {
    fetchConversionRate(selectedCurrency, true);
    fetchAllCurrencyPrices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch rate when currency changes
  useEffect(() => {
    if (selectedCurrency) {
      setIsRateLocked(false); // Unlock when currency changes
      fetchConversionRate(selectedCurrency, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCurrency]);

  // Token refresh countdown
  useEffect(() => {
    if (!isRateLocked) return;

    const interval = setInterval(() => {
      setTokenRefreshTimer((prev) => {
        if (prev <= 1) {
          // Unlock and allow manual refresh
          setIsRateLocked(false);
          console.log('⏰ Rate lock expired, refresh available');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRateLocked]);

  // Manual refresh rate
  const handleRefreshRate = () => {
    if (!isRateLocked && !isFetchingRate) {
      fetchConversionRate(selectedCurrency, true);
    }
  };

  const handleCurrencyChange = (currency: keyof typeof CURRENCIES) => {
    setSelectedCurrency(currency);
    setShowCurrencyPicker(false);
  };

  const handlePay = async () => {
    if (isProcessing) return; // Prevent multiple clicks

    setIsProcessing(true); // Start processing

    const transactionId = generateTransactionId();
    const now = Date.now();
    const deadline = now + (60 * 1000); // 60 seconds from now

    // Get user wallet from localStorage (from connected wallets)
    const walletsStr = localStorage.getItem('cryptopi_wallets');
    const wallets = walletsStr ? JSON.parse(walletsStr) : [];
    const activeWallet = wallets.find((w: any) => w.isActive);
    const senderWallet = activeWallet?.addresses[0]?.address || 'No wallet connected';

    // Escrow service wallet (constant)
    const ESCROW_WALLET = '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb';

    // Prepare transaction data
    const transactionData = {
      sender: senderWallet,
      merchant_upi_id: upiId,
      escrow_service: ESCROW_WALLET,
      deadline: deadline,
      locked_at: now,
      expected_fiat_amount: parseFloat(amount),
      expected_crypto_amount: parseFloat(equivalentAmount.toFixed(6)),
      expected_crypto: selectedCurrency,
      transaction_id: transactionId
    };

    console.log('🚀 Sending transaction to backend:', transactionData);

    try {
      // TODO: Replace with actual backend endpoint
      const response = await fetch('/api/transaction/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transactionData),
      });

      if (response.ok) {
        console.log('✅ Transaction sent successfully');
      } else {
        console.error('❌ Backend error:', await response.text());
      }
    } catch (error) {
      console.error('❌ Error sending transaction:', error);
      // Continue to processing page even if backend fails
    }

    // Save transaction to localStorage for history
    const transaction = {
      id: transactionId,
      name: recipientName,
      wallet: selectedWallet,
      amount: equivalentAmount.toFixed(4),
      currency: selectedCurrency,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      avatar: recipientName.charAt(0).toUpperCase()
    };

    const storedTxStr = localStorage.getItem('cryptopi_transactions');
    const storedTransactions = storedTxStr ? JSON.parse(storedTxStr) : [];
    localStorage.setItem('cryptopi_transactions', JSON.stringify([transaction, ...storedTransactions]));

    // Navigate to processing page with transaction details
    const queryParams = new URLSearchParams({
      name: recipientName,
      upiId: upiId,
      inrAmount: amount,
      cryptoAmount: equivalentAmount.toFixed(6),
      currency: selectedCurrency,
      wallet: selectedWallet,
      network: selectedNetwork,
      senderWallet: senderWallet,
      txId: transactionId
    });

    router.push(`/processing?${queryParams.toString()}`);
  };

  const generateTransactionId = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };

  const selectedCurrencyConfig = CURRENCIES[selectedCurrency];

  return (
    <div className="h-screen bg-[#1B1C1B] relative overflow-hidden flex flex-col">
      {/* Background gradient blobs */}
      <div className="absolute bottom-0 left-[265px] w-[315px] h-[342px] bg-[#53E562] rounded-full opacity-70 blur-[100px]" />
      <div className="absolute bottom-20 left-[323px] w-[185px] h-[283px] bg-[#2C769B] rounded-full opacity-70 blur-[100px]" />
      <div className="absolute bottom-0 -left-[129px] w-[185px] h-[338px] bg-[#106539] rounded-full opacity-70 blur-[100px] -rotate-[25.6deg]" />

      {/* Recipient Info Section */}
      <div className="relative z-20 pt-[80px] px-5 pb-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-[#F3F3F3] text-sm font-normal">{recipientName}</h2>
          <div className="flex items-center gap-1.5">
            <p className="text-[#938989] text-[10px]">{upiId}</p>
            <div className="w-1.5 h-1.5 rounded-full bg-linear-to-br from-[#58EE9F] to-[#086032]" />
          </div>
        </div>
      </div>

      {/* Amount Entry Section */}
      <div className="relative z-10 w-full px-5 py-6 bg-[#1B1C1B] rounded-t-[25px] flex flex-col gap-3">
        {/* Amount Input with ₹ symbol */}
        <div className="flex items-center gap-2">
          <span className="font-heading font-bold text-[56px] leading-[75%] text-[#9E9E9E]">₹</span>
          <input
            type="number"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              // Reset rate lock and timer when user types
              if (e.target.value) {
                setIsRateLocked(false);
                setTokenRefreshTimer(30);
                // Fetch new rate
                fetchConversionRate(selectedCurrency, true);
              }
            }}
            placeholder="0"
            className="font-heading font-bold text-[56px] leading-[75%] text-[#9E9E9E] bg-transparent outline-none w-auto min-w-[80px]"
            style={{ width: `${Math.max(amount.length * 35, 80)}px` }}
          />
          <button className="p-1" aria-label="Edit amount">
            <Edit3 size={20} className="text-[#A2A2A2]" />
          </button>
        </div>

        {/* Divider with Repeat Icon */}
        <div className="flex items-center gap-3">
          <button className="p-0.5" aria-label="Swap currencies">
            <Repeat size={20} className="text-[#A2A2A2] -rotate-90" />
          </button>
          <div className="flex-1 h-px border-t border-dashed border-[#A4A4A4]" />
        </div>

        {/* Equivalent Amount with Currency Selector */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCurrencyPicker(!showCurrencyPicker)}
            className="p-1.5 bg-[#303030] rounded-lg shrink-0"
          >
            <img
              src={selectedCurrencyConfig.icon}
              alt={selectedCurrencyConfig.name}
              width={30}
              height={30}
              className="w-[30px] h-[30px]"
            />
          </button>
          <div className="flex-1">
            <p className="font-heading font-bold text-[clamp(28px,8vw,44px)] leading-[75%] text-white whitespace-nowrap">
              {isFetchingRate ? '...' : equivalentAmount.toFixed(6)} {selectedCurrency}
            </p>
            {currencyPrices[selectedCurrency] && (
              <p className="text-[#938989] text-xs mt-1">
                1 {selectedCurrency} = ₹{currencyPrices[selectedCurrency].toFixed(2)}
              </p>
            )}
          </div>
        </div>

        {/* Token Refresh Info with Timer SVG */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleRefreshRate}
            disabled={isRateLocked || isFetchingRate}
            className="shrink-0 disabled:opacity-50"
          >
            <svg width="28" height="28" viewBox="0 0 32 31" fill="none" xmlns="http://www.w3.org/2000/svg">
              <text x="15" y="20" textAnchor="middle" fill="#9E9E9E" fontSize="10" fontFamily="Space Grotesk" fontWeight="700">
                {tokenRefreshTimer}
              </text>
              <path d="M28.4444 15.1111C28.4444 7.74731 22.4749 1.77778 15.1111 1.77778C7.74731 1.77778 1.77778 7.74731 1.77778 15.1111C1.77778 22.4749 7.74731 28.4444 15.1111 28.4444V30.2222C6.76547 30.2222 0 23.4567 0 15.1111C0 6.76547 6.76547 0 15.1111 0C23.4567 0 30.2222 6.76547 30.2222 15.1111C30.2222 23.4567 23.4567 30.2222 15.1111 30.2222V28.4444C22.4749 28.4444 28.4444 22.4749 28.4444 15.1111Z" fill="#303030" />
              <path d="M15.1111 1.77778C7.74731 1.77778 1.77778 7.74731 1.77778 15.1111C1.77778 22.4749 7.74731 28.4444 15.1111 28.4444C22.3262 28.4444 28.2017 22.7136 28.4362 15.5556H30.2153C29.9802 23.6956 23.3081 30.2222 15.1111 30.2222C6.76547 30.2222 0 23.4567 0 15.1111C0 6.76547 6.76547 0 15.1111 0V1.77778Z" fill="#4BCD87" />
              <path
                d="M28.4444 15.1111C28.4444 7.74731 22.4749 1.77778 15.1111 1.77778C7.74731 1.77778 1.77778 7.74731 1.77778 15.1111C1.77778 22.4749 7.74731 28.4444 15.1111 28.4444C22.3262 28.4444 28.2017 22.7136 28.4362 15.5556H30.2153C29.9802 23.6956 23.3081 30.2222 15.1111 30.2222C6.76547 30.2222 0 23.4567 0 15.1111C0 6.76547 6.76547 0 15.1111 0V1.77778Z"
                fill="#4BCD87"
                style={{
                  transformOrigin: '15px 15px',
                  transform: `rotate(${(30 - tokenRefreshTimer) * 12}deg)`
                }}
              />
              <path d="M32 14.8889C32 16.2389 30.9056 17.3333 29.5556 17.3333C28.2055 17.3333 27.1111 16.2389 27.1111 14.8889C27.1111 13.5389 28.2055 12.4444 29.5556 12.4444C30.9056 12.4444 32 13.5389 32 14.8889Z" fill="#4BCD87" />
            </svg>
          </button>

          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full border border-white" />
            <p className="text-white text-[10px] font-light">
              {isRateLocked
                ? `Rate locked for ${tokenRefreshTimer}s`
                : 'Click timer to refresh rate'}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Payment Section */}
      <div className="relative z-10 w-full px-5 py-4 bg-[#1B1C1B] rounded-t-[25px] flex flex-col gap-4 mt-auto">
        {/* Wallet/Network Selector */}
        <button
          onClick={() => setShowWalletPicker(!showWalletPicker)}
          className="w-full flex items-center justify-between px-4 py-1.5 bg-[#303030] rounded-full shadow-lg"
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <div className="w-5 h-[17px]">
                <img
                  src="/eternl-icon.svg"
                  alt="Eternl"
                  width={20}
                  height={17}
                  className="w-5 h-[17px]"
                />
              </div>
              <span className="text-white text-sm">{selectedWallet}</span>
            </div>

            <div className="w-[3px] h-[3px] rounded-full bg-[#D9D9D9]" />

            <div className="flex items-center gap-1">
              <div className="w-[17px] h-[17px]">
                <img
                  src="/cardano-icon.svg"
                  alt="Cardano"
                  width={17}
                  height={17}
                  className="w-[17px] h-[17px]"
                />
              </div>
              <span className="text-white text-sm">{selectedNetwork}</span>
            </div>
          </div>

          <ChevronDown size={20} className="text-[#A2A2A2]" />
        </button>

        {/* Payment Action Buttons */}
        <div className="flex items-center gap-3 pb-4">
          {/* Currency Selector Button */}
          <button
            onClick={() => setShowCurrencyPicker(!showCurrencyPicker)}
            className="flex items-center justify-center gap-2 px-2 py-2.5 bg-[#303030] rounded-[14px] min-w-[80px]"
          >
            <img
              src={selectedCurrencyConfig.icon}
              alt={selectedCurrencyConfig.name}
              width={32}
              height={32}
              className="w-[32px] h-[32px]"
            />
            <ChevronDown size={20} className="text-[#A2A2A2]" />
          </button>

          {/* Pay Button */}
          <button
            onClick={handlePay}
            disabled={!amount || isFetchingRate || isProcessing}
            className="flex-1 flex items-center justify-center px-4 py-3 rounded-[14px] disabled:opacity-50"
            style={{
              background: 'radial-gradient(89.64% 756.24% at 10.36% 115.96%, #2C7C50 0%, #54E699 63.87%, #24A9B5 94.41%)'
            }}
          >
            <span className="font-heading font-bold text-sm text-[#1B1D1B]">
              {isProcessing ? 'PROCESSING...' : `PAY ${equivalentAmount.toFixed(6)} ${selectedCurrency}`}
            </span>
          </button>
        </div>
      </div>

      {/* Wallet Picker Modal */}
      {showWalletPicker && (
        <>
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40"
            onClick={() => setShowWalletPicker(false)}
          />
          <div className="fixed inset-x-0 bottom-0 z-50 max-w-[428px] mx-auto">
            <div className="bg-[#1B1C1B] rounded-t-3xl border-t border-x border-white/10 p-6">
              <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-6" />

              <h3 className="text-white font-heading font-bold text-lg mb-4">Select Wallet</h3>

              <div className="space-y-2 mb-4">
                {wallets.map((wallet) => (
                  <button
                    key={wallet.name}
                    onClick={() => {
                      setSelectedWallet(wallet.name);
                      setSelectedNetwork(wallet.network);
                      setShowWalletPicker(false);
                    }}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${selectedWallet === wallet.name
                      ? 'bg-[#3EF995]/20 border border-[#3EF995]/50'
                      : 'bg-[#2F302F] border border-transparent hover:border-white/10'
                      }`}
                  >
                    <div className="text-2xl">{wallet.icon}</div>
                    <div className="flex-1 text-left">
                      <p className="text-white font-medium text-sm">{wallet.name}</p>
                      <p className="text-[#938989] text-xs">{wallet.network}</p>
                    </div>
                    {selectedWallet === wallet.name && (
                      <div className="w-2 h-2 rounded-full bg-[#3EF995]" />
                    )}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowWalletPicker(false)}
                className="w-full py-3 text-white/60 hover:text-white text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </>
      )}

      {/* Currency Picker Modal */}
      {showCurrencyPicker && (
        <>
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40"
            onClick={() => setShowCurrencyPicker(false)}
          />
          <div className="fixed inset-x-0 bottom-0 z-50 max-w-[428px] mx-auto">
            <div className="bg-[#1B1C1B] rounded-t-3xl border-t border-x border-white/10 p-6">
              <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-6" />

              <h3 className="text-white font-heading font-bold text-lg mb-4">Select Currency</h3>

              <div className="space-y-2 mb-4">
                {Object.entries(CURRENCIES).map(([key, config]) => (
                  <button
                    key={key}
                    onClick={() => handleCurrencyChange(key as keyof typeof CURRENCIES)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${selectedCurrency === key
                      ? 'bg-[#3EF995]/20 border border-[#3EF995]/50'
                      : 'bg-[#2F302F] border border-transparent hover:border-white/10'
                      }`}
                  >
                    <img
                      src={config.icon}
                      alt={config.name}
                      width={32}
                      height={32}
                      className="w-[32px] h-[32px]"
                    />
                    <div className="flex-1 text-left">
                      <p className="text-white font-medium text-sm">{config.name}</p>
                      <p className="text-[#938989] text-xs">
                        {currencyPrices[key]
                          ? `₹${currencyPrices[key].toFixed(2)}`
                          : 'Loading...'}
                      </p>
                    </div>
                    {selectedCurrency === key && (
                      <div className="w-2 h-2 rounded-full bg-[#3EF995]" />
                    )}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowCurrencyPicker(false)}
                className="w-full py-3 text-white/60 hover:text-white text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
