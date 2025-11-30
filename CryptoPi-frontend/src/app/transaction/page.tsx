'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

export default function TransactionDetailsPage() {
    const searchParams = useSearchParams();
    const router = useRouter();

    // Transaction details from URL params
    const id = searchParams.get('id') || '';
    const name = searchParams.get('name') || 'Unknown';
    const wallet = searchParams.get('wallet') || 'Unknown';
    const amount = searchParams.get('amount') || '0';
    const currency = searchParams.get('currency') || 'USDC';
    const date = searchParams.get('date') || 'Unknown';
    const status = searchParams.get('status') || 'completed';

    return (
        <div className="min-h-screen bg-[#1B1C1B] relative overflow-hidden">
            {/* Background gradient blobs */}
            <div className="absolute bottom-0 left-[265px] w-[315px] h-[342px] bg-[#53E562] rounded-full opacity-70 blur-[100px]" />
            <div className="absolute bottom-20 left-[323px] w-[185px] h-[283px] bg-[#2C769B] rounded-full opacity-70 blur-[100px]" />
            <div className="absolute bottom-0 -left-[129px] w-[185px] h-[338px] bg-[#106539] rounded-full opacity-70 blur-[100px] -rotate-[25.6deg]" />

            {/* Dot pattern overlay */}
            <div className="dot-pattern" />

            {/* Main content */}
            <div className="relative z-10 flex flex-col min-h-screen px-6 pt-8 pb-12">
                {/* Header with back button */}
                <div className="flex items-center gap-4 mb-8">
                    <button
                        onClick={() => router.push('/scan')}
                        className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                    >
                        <ArrowLeft size={24} className="text-white" />
                    </button>
                    <h1 className="font-heading font-bold text-2xl text-white">
                        Transaction Details
                    </h1>
                </div>

                {/* Transaction Card */}
                <div className="bg-[#2F302F] border border-white/10 rounded-2xl p-6 space-y-6">
                    {/* Status Badge */}
                    <div className="flex items-center justify-center">
                        <div className={`px-4 py-2 rounded-full ${status === 'completed' ? 'bg-[#3EF995]/20' :
                                status === 'failed' ? 'bg-red-500/20' :
                                    'bg-yellow-500/20'
                            }`}>
                            <span className={`text-sm font-medium ${status === 'completed' ? 'text-[#3EF995]' :
                                    status === 'failed' ? 'text-red-500' :
                                        'text-yellow-500'
                                }`}>
                                {status === 'completed' ? '✓ Completed' :
                                    status === 'failed' ? '✗ Failed' :
                                        '⏳ Pending'}
                            </span>
                        </div>
                    </div>

                    {/* Amount Display */}
                    <div className="text-center py-6">
                        <p className="text-[#938989] text-sm mb-2">Amount Paid</p>
                        <div className="font-heading font-bold text-5xl text-white mb-2">
                            {amount} {currency}
                        </div>
                        <div className="w-12 h-1 bg-[#3EF995] mx-auto rounded-full" />
                    </div>

                    {/* Transaction Details */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between py-3 border-b border-white/5">
                            <span className="text-[#938989] text-sm">Recipient</span>
                            <span className="text-white font-medium">{name}</span>
                        </div>

                        <div className="flex items-center justify-between py-3 border-b border-white/5">
                            <span className="text-[#938989] text-sm">Wallet</span>
                            <span className="text-white font-medium">{wallet}</span>
                        </div>

                        <div className="flex items-center justify-between py-3 border-b border-white/5">
                            <span className="text-[#938989] text-sm">Currency</span>
                            <span className="text-white font-medium">{currency}</span>
                        </div>

                        <div className="flex items-center justify-between py-3 border-b border-white/5">
                            <span className="text-[#938989] text-sm">Date</span>
                            <span className="text-white font-medium">{date}</span>
                        </div>

                        <div className="flex items-center justify-between py-3">
                            <span className="text-[#938989] text-sm">Transaction ID</span>
                            <span className="text-white font-mono text-xs break-all max-w-[200px] text-right">
                                {id}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Back Button (bottom) */}
                <div className="mt-auto pt-8">
                    <button
                        onClick={() => router.push('/scan')}
                        className="w-full py-4 rounded-2xl font-heading font-bold text-sm text-white bg-[#303030] hover:bg-[#3a3a3a] transition-colors"
                    >
                        BACK TO TRANSACTIONS
                    </button>
                </div>
            </div>
        </div>
    );
}
