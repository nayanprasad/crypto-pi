'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Scanner from '@/components/Scanner';
import ScoreCard from '@/components/ScoreCard';
import SendMoney from '@/components/SendMoney';
import TransactionList, { Transaction } from '@/components/TransactionList';

export default function ScanPage() {
  const router = useRouter();
  const [scannedUpiId, setScannedUpiId] = useState('');
  const [isScanning, setIsScanning] = useState(false);

  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Mock crypto score
  const cryptoScore = 765;

  // Load transactions from localStorage on mount
  useEffect(() => {
    const loadTransactions = () => {
      // More believable dummy transactions
      const dummyTransactions: Transaction[] = [
        { id: 'tx-1', name: 'Coffee Shop', wallet: 'Eternl', amount: '5.50', currency: 'USDC', date: '29 Nov 2024', avatar: 'C' },
        { id: 'tx-2', name: 'Amazon India', wallet: 'Nami', amount: '45.20', currency: 'ADA', date: '28 Nov 2024', avatar: 'A' },
        { id: 'tx-3', name: 'Swiggy', wallet: 'Eternl', amount: '12.75', currency: 'USDC', date: '27 Nov 2024', avatar: 'S' },
      ];

      // Load stored transactions from localStorage
      const storedTxStr = localStorage.getItem('cryptopi_transactions');
      const storedTransactions: Transaction[] = storedTxStr ? JSON.parse(storedTxStr) : [];

      // Merge stored transactions with dummy data (stored ones first, then dummy)
      const mergedTransactions = [...storedTransactions, ...dummyTransactions];

      // Sort by date (most recent first) and limit to 10
      const sortedTransactions = mergedTransactions
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 10);

      setTransactions(sortedTransactions);
    };

    loadTransactions();
  }, []);

  const handleScan = (data: string) => {
    console.log('✅ QR Code scanned successfully:', data);

    // Check if this is a UPI payment URL
    if (data.startsWith('upi://')) {
      console.log('🔍 UPI payment URL detected');

      try {
        // Parse UPI URL
        const url = new URL(data);
        const params = new URLSearchParams(url.search);

        const upiId = params.get('pa') || ''; // Payee address
        const name = params.get('pn') || ''; // Payee name
        const amount = params.get('am') || ''; // Amount (optional)

        console.log('📋 Parsed UPI data:', { upiId, name, amount });

        // Navigate to payment page with extracted data
        const queryParams = new URLSearchParams({
          upiId,
          name: decodeURIComponent(name),
          ...(amount && { amount })
        });

        router.push(`/payment?${queryParams.toString()}`);

      } catch (error) {
        console.error('❌ Error parsing UPI URL:', error);
        alert('Invalid UPI QR code format');
      }
    } else {
      // Not a UPI URL, treat as plain UPI ID
      console.log('📝 Plain text detected, using as UPI ID');
      setScannedUpiId(data);

      // Show success notification
      const notification = document.createElement('div');
      notification.className = 'fixed top-8 left-1/2 -translate-x-1/2 z-50 bg-green-500 text-white px-6 py-3 rounded-full shadow-lg';
      notification.textContent = `✅ QR Code scanned: ${data.substring(0, 20)}${data.length > 20 ? '...' : ''}`;
      document.body.appendChild(notification);

      setTimeout(() => {
        notification.remove();
      }, 3000);
    }
  };

  const handlePay = (upiId: string) => {
    console.log('Processing payment to:', upiId);
    // Navigate to payment page with UPI ID
    router.push(`/payment?upiId=${encodeURIComponent(upiId)}`);
  };

  const handleImproveScore = () => {
    console.log('Show score improvement tips');
    // Show modal or navigate to score improvement page
  };

  const handleViewAllTransactions = () => {
    console.log('Navigate to all transactions');
    // Navigate to full transaction history
  };

  return (
    <div className="min-h-screen bg-[#1B1C1B] relative overflow-hidden">
      {/* Background gradient blobs */}
      <div className="absolute top-52 left-[265px] w-[315px] h-[342px] bg-[#53E562] rounded-full opacity-70 blur-[100px]" />
      <div className="absolute top-[211px] left-[323px] w-[185px] h-[283px] bg-[#2C769B] rounded-full opacity-70 blur-[100px]" />
      <div className="absolute top-[363px] -left-[129px] w-[185px] h-[338px] bg-[#106539] rounded-full opacity-70 blur-[100px] -rotate-[25.6deg]" />

      {/* Scanner Background Area */}
      <div className="absolute top-[92px] left-0 w-full h-[385px] pointer-events-none z-0">
        {/* Main gradient background (dominant) */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(112.46% 112.46% at 76.55% -41.39%, #1E1E1E 0%, rgba(30, 30, 30, 0) 100%)`,
            transform: 'scaleY(-1)'
          }}
        />

        {/* Dotted pattern - only in bottom right corner */}
        <div
          className="absolute bottom-0 right-0 w-[300px] h-[300px] opacity-70"
          style={{
            backgroundImage: `radial-gradient(circle, #3A3A3A 2.5px, transparent 2.5px)`,
            backgroundSize: '12px 12px',
            backgroundPosition: '0 0',
            maskImage: `radial-gradient(circle at 100% 100%, black 0%, transparent 70%)`,
            WebkitMaskImage: `radial-gradient(circle at 100% 100%, black 0%, transparent 70%)`
          }}
        />
      </div>

      {/* Scanner Component */}
      <div className="relative z-10">
        <Scanner
          onScan={handleScan}
          onScanningChange={setIsScanning}
        />
      </div>

      {/* Bottom Sheet - slides down when scanning */}
      <div
        className={`relative z-10 bg-[#1B1C1B] rounded-t-[25px] px-5 pt-5 pb-8 flex flex-col gap-5 min-h-[500px] transition-transform duration-500 ease-in-out ${isScanning ? 'translate-y-full' : 'translate-y-0'
          }`}
      >
        {/* Handle bar */}
        <div className="w-14 h-1 bg-[#A2A2A2] rounded-full mx-auto shadow-inner" />

        {/* Score Card Component */}
        <ScoreCard score={cryptoScore} onImproveClick={handleImproveScore} />

        {/* Divider with shadow */}
        <div className="w-full h-px bg-linear-to-r from-transparent via-white/10 to-transparent shadow-inner" />

        {/* Send Money Component */}
        <SendMoney onPay={handlePay} defaultUpiId={scannedUpiId} />

        {/* Transaction List Component */}
        <TransactionList
          transactions={transactions}
          onViewAll={handleViewAllTransactions}
        />

        {/* Easter Egg - Hidden at bottom */}
        <div className="mt-12 pt-8 pb-4 text-center space-y-1 opacity-30">
          <p className="text-[#938989] text-[10px]">Made with</p>
          <p className="text-[#938989] text-sm">❤️</p>
          <p className="text-[#938989] text-[10px]">in India</p>
        </div>
      </div>
    </div>
  );
}
