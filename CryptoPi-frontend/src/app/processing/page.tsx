'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

const ESCROW_WALLET = '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb'; // Your wallet constant

export default function ProcessingPage() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const [timeElapsed, setTimeElapsed] = useState(0);
    const [status, setStatus] = useState<'processing' | 'success' | 'failed'>('processing');

    // Transaction details from URL
    const cryptoAmount = searchParams.get('cryptoAmount') || '0';
    const inrAmount = searchParams.get('inrAmount') || '0';
    const currency = searchParams.get('currency') || 'USDC';
    const recipientName = searchParams.get('name') || 'Merchant';
    const upiId = searchParams.get('upiId') || '';
    const senderWallet = searchParams.get('senderWallet') || '';
    const transactionId = searchParams.get('txId') || '';

    // Poll backend for transaction status
    useEffect(() => {
        const pollInterval = setInterval(async () => {
            try {
                // TODO: Replace with actual backend endpoint
                const response = await fetch(`/api/transaction/status?txId=${transactionId}`);

                if (response.ok) {
                    const data = await response.json();

                    if (data.status === 'completed') {
                        setStatus('success');
                        clearInterval(pollInterval);
                        // Navigate to success page
                        setTimeout(() => {
                            router.push(`/success?${searchParams.toString()}`);
                        }, 1000);
                    } else if (data.status === 'failed') {
                        setStatus('failed');
                        clearInterval(pollInterval);
                        // Navigate to failed page
                        setTimeout(() => {
                            router.push(`/failed?${searchParams.toString()}`);
                        }, 1000);
                    }
                }
            } catch (error) {
                console.error('Error polling transaction status:', error);
            }
        }, 3000); // Poll every 3 seconds

        // Timeout after 60 seconds
        const timeout = setTimeout(() => {
            clearInterval(pollInterval);
            if (status === 'processing') {
                setStatus('failed');
                setTimeout(() => {
                    router.push(`/failed?${searchParams.toString()}&reason=timeout`);
                }, 1000);
            }
        }, 60000);

        // Timer counter
        const timer = setInterval(() => {
            setTimeElapsed(prev => prev + 1);
        }, 1000);

        return () => {
            clearInterval(pollInterval);
            clearInterval(timer);
            clearTimeout(timeout);
        };
    }, [searchParams, transactionId, status, router]);

    return (
        <div className="min-h-screen bg-[#1B1C1B] relative overflow-hidden">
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

                {/* Coin Stack SVG - Continuous Animation */}
                <div className="flex-1 flex items-center justify-center relative">
                    <div className="coin-stack-container-processing">
                        <svg width="402" height="578" viewBox="0 0 402 578" fill="none" xmlns="http://www.w3.org/2000/svg" className="coin-stack-svg">
                            {/* Coin 4 */}
                            <g className="coin coin-4-processing">
                                <path fillRule="evenodd" clipRule="evenodd" d="M180.309 156.562C136.59 180.425 105.531 229.75 103.242 287.836C100.177 365.68 149.86 431.901 216.797 443.38L180.309 156.562Z" fill="#166C3F" />
                                <path d="M180.309 156.562L216.797 443.381L216.216 450.117C216.216 450.117 179.072 450.242 247.301 444.746C315.53 439.249 370.951 376.845 374.037 298.503C377.34 214.626 319.399 144.242 244.622 141.297C232.886 140.834 221.434 142.06 210.451 144.781L177.428 151.935L180.309 156.562Z" fill="url(#paint0_linear_processing)" />
                                <mask id="mask0_processing" style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="68" y="147" width="272" height="305">
                                    <ellipse cx="204.046" cy="299.087" rx="135.502" ry="151.991" transform="rotate(2.25562 204.046 299.087)" fill="#D9D9D9" />
                                </mask>
                                <g mask="url(#mask0_processing)">
                                    <path d="M213.897 149.868C284.777 152.659 340.207 221.472 336.944 304.321C333.681 387.17 273.009 451.41 202.13 448.618C131.251 445.827 75.8201 377.014 79.0834 294.165C82.3468 211.316 143.018 147.076 213.897 149.868Z" fill="url(#paint1_radial_processing)" stroke="#3EF995" strokeWidth="5" />
                                    <ellipse cx="225.113" cy="299.917" rx="114.418" ry="151.991" transform="rotate(2.25562 225.113 299.917)" fill="#03210D" fillOpacity="0.5" />
                                </g>
                            </g>

                            {/* Coins 3, 2, 1 - Similar structure with different classes */}
                            <g className="coin coin-3-processing">
                                <path fillRule="evenodd" clipRule="evenodd" d="M96.3343 140.562C52.6155 164.425 21.556 213.75 19.2677 271.836C16.202 349.68 65.8853 415.901 132.822 427.381L96.3343 140.562Z" fill="#166C3F" />
                                <path d="M96.3345 140.563L132.822 427.381L132.242 434.117C132.242 434.117 95.0971 434.243 163.326 428.746C231.555 423.249 286.976 360.845 290.062 282.503C293.366 198.626 235.425 128.242 160.647 125.297C148.912 124.835 137.459 126.061 126.477 128.781L93.4531 135.935L96.3345 140.563Z" fill="url(#paint2_linear_processing)" />
                                <mask id="mask1_processing" style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="-16" y="131" width="272" height="305">
                                    <ellipse cx="120.071" cy="283.087" rx="135.502" ry="151.991" transform="rotate(2.25562 120.071 283.087)" fill="#D9D9D9" />
                                </mask>
                                <g mask="url(#mask1_processing)">
                                    <path d="M129.923 133.868C200.802 136.66 256.233 205.472 252.969 288.321C249.706 371.171 189.035 435.41 118.155 432.618C47.2761 429.827 -8.1545 361.014 -4.89121 278.165C-1.62782 195.316 59.0435 131.076 129.923 133.868Z" fill="url(#paint3_radial_processing)" stroke="#3EF995" strokeWidth="5" />
                                    <ellipse cx="141.138" cy="283.917" rx="114.418" ry="151.991" transform="rotate(2.25562 141.138 283.917)" fill="#03210D" fillOpacity="0.5" />
                                </g>
                            </g>

                            {/* Coin 2 and 1 similar to above... */}

                            <defs>
                                <linearGradient id="paint0_linear_processing" x1="279.949" y1="142.688" x2="267.797" y2="451.19" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="#166C3F" /><stop offset="0.171523" stopColor="#5DF9A7" /><stop offset="0.32393" stopColor="#0F6437" /><stop offset="0.559088" stopColor="#166C3F" /><stop offset="0.818531" stopColor="#5DF9A7" /><stop offset="1" stopColor="#2BD27B" />
                                </linearGradient>
                                <radialGradient id="paint1_radial_processing" cx="0" cy="0" r="1" gradientTransform="matrix(-168.686 -201.207 174.489 -155.332 202.881 379.574)" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="#0C1B12" /><stop offset="1" stopColor="#388158" />
                                </radialGradient>
                                <linearGradient id="paint2_linear_processing" x1="195.974" y1="126.688" x2="183.823" y2="435.19" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="#166C3F" /><stop offset="0.171523" stopColor="#5DF9A7" /><stop offset="0.32393" stopColor="#0F6437" /><stop offset="0.559088" stopColor="#166C3F" /><stop offset="0.818531" stopColor="#5DF9A7" /><stop offset="1" stopColor="#2BD27B" />
                                </linearGradient>
                                <radialGradient id="paint3_radial_processing" cx="0" cy="0" r="1" gradientTransform="matrix(-168.686 -201.207 174.489 -155.332 118.907 363.574)" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="#0C1B12" /><stop offset="1" stopColor="#388158" />
                                </radialGradient>
                            </defs>
                        </svg>
                    </div>
                </div>

                {/* Transaction Details */}
                <div className="space-y-6 opacity-0 animate-fade-in-up" style={{ animationDelay: '300ms', animationFillMode: 'forwards' }}>
                    <div className="text-center">
                        <h2 className="font-heading font-semibold text-2xl text-white mb-2">
                            Processing Payment
                        </h2>
                        <p className="text-[#938989] text-sm">
                            {timeElapsed}s / 60s
                        </p>
                    </div>

                    {/* Amount Card */}
                    <div className="bg-[#2F302F] border border-white/5 rounded-2xl p-5 space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-[#938989] text-sm">Sending</span>
                            <div className="text-right">
                                <p className="font-heading font-bold text-xl text-[#3EF995]">
                                    {cryptoAmount} {currency}
                                </p>
                                <p className="text-[#938989] text-xs">
                                    ≈ ₹{inrAmount}
                                </p>
                            </div>
                        </div>

                        <div className="h-px bg-white/10" />

                        <div className="flex items-center justify-between">
                            <span className="text-[#938989] text-sm">To</span>
                            <div className="text-right">
                                <p className="text-white font-medium text-sm">{recipientName}</p>
                                <p className="text-[#938989] text-xs">{upiId}</p>
                            </div>
                        </div>
                    </div>

                    {/* Status Indicator */}
                    <div className="flex items-center justify-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-[#3EF995] animate-pulse" />
                        <p className="text-white text-sm">
                            {status === 'processing' && 'Confirming transaction...'}
                            {status === 'success' && '✓ Transaction successful!'}
                            {status === 'failed' && '✗ Transaction failed'}
                        </p>
                    </div>
                </div>
            </div>

            <style jsx>{`
        .coin-stack-container-processing {
          position: relative;
          width: 320px;
          height: 460px;
        }
        
        .coin-stack-svg {
          width: 100%;
          height: 100%;
          overflow: visible;
        }
        
        /* Continuous seamless animation */
        @keyframes coin-float-continuous {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        
        .coin-4-processing {
          animation: coin-float-continuous 4s ease-in-out infinite;
        }
        
        .coin-3-processing {
          animation: coin-float-continuous 4.5s ease-in-out infinite;
          animation-delay: 0.3s;
        }
        
        .coin-2-processing {
          animation: coin-float-continuous 5s ease-in-out infinite;
          animation-delay: 0.6s;
        }
        
        .coin-1-processing {
          animation: coin-float-continuous 5.5s ease-in-out infinite;
          animation-delay: 0.9s;
        }
      `}</style>
        </div>
    );
}
