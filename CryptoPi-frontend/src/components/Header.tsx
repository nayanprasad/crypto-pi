'use client';

import { useWallet } from '@meshsdk/react';
import { BrowserWallet } from '@meshsdk/core';
import { useState, useEffect } from 'react';
import { ChevronDown, LogOut, Copy, Check, ExternalLink, Wallet } from 'lucide-react';

interface SavedWallet {
  name: string;
  address: string;
  balanceADA: string;
  balanceUSDC: string;
  isActive: boolean;
}

export default function Header() {
  const { connected, wallet, connect, disconnect } = useWallet();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showWalletList, setShowWalletList] = useState(false);
  const [copied, setCopied] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [availableWallets, setAvailableWallets] = useState<{ name: string; icon: string }[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [savedWallets, setSavedWallets] = useState<SavedWallet[]>([]);
  const [totalUSDC, setTotalUSDC] = useState<number>(0);

  // Load saved wallets from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('cryptopi_wallets');
    if (saved) {
      const wallets = JSON.parse(saved);
      setSavedWallets(wallets);
      const total = wallets.reduce((sum: number, w: SavedWallet) => sum + parseFloat(w.balanceUSDC || '0'), 0);
      setTotalUSDC(total);
    }
  }, [connected]);

  // Load available wallets
  useEffect(() => {
    async function loadWallets() {
      try {
        const wallets = await BrowserWallet.getAvailableWallets();
        setAvailableWallets(wallets.map(w => ({ name: w.name, icon: w.icon })));
      } catch (error) {
        console.error('Error loading wallets:', error);
      }
    }
    loadWallets();
  }, []);

  // Fetch wallet details when connected
  useEffect(() => {
    async function loadWalletDetails() {
      if (wallet && connected) {
        try {
          const address = await wallet.getChangeAddress();
          const lovelace = await wallet.getLovelace();
          const adaBalance = (parseInt(lovelace) / 1_000_000).toFixed(2);
          setWalletAddress(address);
          setBalance(adaBalance);
        } catch (error) {
          console.error('Error loading wallet details:', error);
        }
      }
    }
    loadWalletDetails();
  }, [wallet, connected]);

  const handleConnect = async (walletName: string) => {
    setIsConnecting(true);
    try {
      await connect(walletName);
      setShowWalletList(false);
    } catch (error) {
      console.error('Error connecting wallet:', error);
      alert('Failed to connect wallet. Please try again.');
    } finally {
      setIsConnecting(false);
    }
  };

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  const copyAddress = async () => {
    if (walletAddress) {
      await navigator.clipboard.writeText(walletAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDisconnect = () => {
    disconnect();
    setWalletAddress(null);
    setBalance(null);
    setShowDropdown(false);
  };

  return (
    <>
      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[428px] z-50 safe-top">
        <div className="flex items-center justify-end px-5 py-4 bg-transparent">
          {/* Wallet Connection */}
          {savedWallets.length === 0 && !connected ? (
            <button
              onClick={() => {
                // Dispatch event to open wallet panel on landing page
                window.dispatchEvent(new CustomEvent('openWalletPanel'));
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#2C9B60] to-[#3EF995] text-[#03210D] font-semibold text-sm transition-all hover:shadow-[0_0_30px_rgba(62,249,149,0.4)] hover:scale-105"
            >
              <Wallet size={16} />
              <span>Connect</span>
            </button>
          ) : savedWallets.length > 0 ? (
            <button
              onClick={() => {
                // Dispatch event to open wallet panel on landing page
                window.dispatchEvent(new CustomEvent('openWalletPanel'));
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2F302F] border border-white/10 text-[#3EF995] font-semibold text-sm transition-all hover:bg-[#3a3b3a]"
            >
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#3EF995] animate-pulse" />
                <span>{savedWallets.length}</span>
              </div>
              <span>${totalUSDC.toFixed(2)}</span>
              <ChevronDown size={14} />
            </button>
          ) : (
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#106539]/50 border border-[#3EF995]/30 text-[#3EF995] font-semibold text-sm transition-all hover:bg-[#166C3F]/50"
              >
                <div className="pulse-dot" />
                <span>{balance || '...'} ₳</span>
                <ChevronDown 
                  size={14} 
                  className={`transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`}
                />
              </button>

            {/* Dropdown Menu */}
            {showDropdown && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setShowDropdown(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-64 bg-gradient-to-b from-[#1B804B] to-[#0C1B12] rounded-2xl border border-[#3EF995]/20 p-3 z-50 animate-fade-in-up shadow-xl">
                  {/* Wallet Info */}
                  <div className="mb-3 pb-3 border-b border-white/10">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2C9B60] to-[#3EF995] flex items-center justify-center">
                        <Wallet size={14} className="text-[#03210D]" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white capitalize">
                          Connected
                        </p>
                        <p className="text-xs text-white/50">Cardano Wallet</p>
                      </div>
                    </div>
                    
                    {/* Address */}
                    <div className="flex items-center gap-2 bg-[#03210D]/50 rounded-lg px-3 py-2">
                      <span className="text-xs text-white/70 font-mono flex-1">
                        {walletAddress && truncateAddress(walletAddress)}
                      </span>
                      <button
                        onClick={copyAddress}
                        className="p-1 hover:bg-[#106539] rounded transition-colors"
                      >
                        {copied ? (
                          <Check size={14} className="text-[#5DF9A7]" />
                        ) : (
                          <Copy size={14} className="text-white/50" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Balance */}
                  <div className="mb-3 pb-3 border-b border-white/10">
                    <p className="text-xs text-white/50 mb-1">Balance</p>
                    <p className="text-xl font-heading font-bold text-white">
                      {balance || '...'} <span className="text-[#3EF995]">₳</span>
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="space-y-1">
                    <a
                      href={`https://cardanoscan.io/address/${walletAddress}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#106539]/50 transition-colors text-white/70 hover:text-white"
                    >
                      <ExternalLink size={14} />
                      <span className="text-sm">View on Explorer</span>
                    </a>
                    <button
                      onClick={handleDisconnect}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-500/10 transition-colors text-red-400 hover:text-red-300"
                    >
                      <LogOut size={14} />
                      <span className="text-sm">Disconnect</span>
                    </button>
                  </div>
                </div>
              </>
            )}
            </div>
          )}
        </div>
      </header>

      {/* Wallet Selection Modal */}
      {showWalletList && (
        <>
          <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            onClick={() => setShowWalletList(false)}
          />
          <div className="fixed inset-x-0 bottom-0 z-50 max-w-[428px] mx-auto">
            <div className="bg-gradient-to-b from-[#1B804B] to-[#0C1B12] rounded-t-3xl border-t border-x border-[#3EF995]/20 p-6">
              {/* Handle bar */}
              <div className="w-12 h-1 bg-white/30 rounded-full mx-auto mb-6" />
              
              {/* Header */}
              <div className="mb-6">
                <h2 className="font-heading font-bold text-xl text-white">
                  Connect Wallet
                </h2>
                <p className="text-sm text-white/70 mt-1">
                  Choose your Cardano wallet
                </p>
              </div>

              {/* Wallet List */}
              <div className="space-y-2">
                {availableWallets.length > 0 ? (
                  availableWallets.map((w) => (
                    <button
                      key={w.name}
                      onClick={() => handleConnect(w.name)}
                      disabled={isConnecting}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl bg-[#106539]/50 hover:bg-[#166C3F]/70 border border-transparent hover:border-[#3EF995]/40 transition-all duration-200 disabled:opacity-50"
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#03210D] flex items-center justify-center">
                        {w.icon ? (
                          <img src={w.icon} alt={w.name} className="w-8 h-8 object-contain" />
                        ) : (
                          <Wallet size={24} className="text-[#3EF995]" />
                        )}
                      </div>
                      <div className="flex-1 text-left">
                        <p className="font-medium text-white capitalize">{w.name}</p>
                        <p className="text-xs text-white/50">Click to connect</p>
                      </div>
                      {isConnecting ? (
                        <div className="w-5 h-5 border-2 border-[#3EF995] border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <div className="w-2 h-2 rounded-full bg-[#5DF9A7]" />
                      )}
                    </button>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 rounded-2xl bg-[#106539]/50 flex items-center justify-center mx-auto mb-4">
                      <Wallet size={32} className="text-white/50" />
                    </div>
                    <p className="text-white/80 mb-2">No wallets detected</p>
                    <p className="text-sm text-white/50">
                      Install a Cardano wallet extension
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <a href="https://eternl.io" target="_blank" rel="noopener noreferrer" 
                         className="px-3 py-1.5 rounded-lg bg-[#106539] text-xs text-[#3EF995] hover:bg-[#166C3F]">
                        Eternl
                      </a>
                      <a href="https://namiwallet.io" target="_blank" rel="noopener noreferrer"
                         className="px-3 py-1.5 rounded-lg bg-[#106539] text-xs text-[#3EF995] hover:bg-[#166C3F]">
                        Nami
                      </a>
                      <a href="https://lace.io" target="_blank" rel="noopener noreferrer"
                         className="px-3 py-1.5 rounded-lg bg-[#106539] text-xs text-[#3EF995] hover:bg-[#166C3F]">
                        Lace
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Cancel button */}
              <button
                onClick={() => setShowWalletList(false)}
                className="w-full mt-4 py-3 rounded-xl text-white/60 hover:text-white transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
