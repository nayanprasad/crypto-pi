'use client';

import { useRouter } from 'next/navigation';
import { Plus, ArrowRight } from 'lucide-react';

export default function ConnectWalletPage() {
    const router = useRouter();

    const handleConnect = () => {
        // For now, we'll just log and maybe redirect to a placeholder or the main page with wallet panel open
        // Since the user said "takes you to the wallet connect", and the wallet logic is in page.tsx,
        // we might need to rethink where the wallet connection lives.
        // For this step, I'll redirect to the landing page with a query param to open the wallet panel?
        // Or just log it. The user said "takes you to the wallet connect".
        // Let's assume there's a wallet connection flow we can trigger.
        // Given the current structure, I'll redirect to home with a flag to open wallet.
        // But wait, the user flow is Landing -> Connect -> Scan.
        // If they connect, they probably want to stay connected.
        // Let's just log for now as per plan "console log or visual feedback".
        console.log('Connect Wallet clicked');
        // Redirecting to home with openWallet=true might be a good way to reuse the existing panel
        // router.push('/?openWallet=true'); 
        // But the user said "takes you to the wallet connect". 
        // I'll just leave it as a log for now and maybe add a TODO.
        // Actually, let's make it redirect to the landing page with the wallet panel open, 
        // as that seems to be where the wallet connection UI lives.
        // But the user said "if connect wallet is pressed it takes you to the wallet connect".
        // I'll implement the UI first.
    };

    const handleSkip = () => {
        router.push('/scan');
    };

    return (
        <div className="min-h-screen bg-[#1B1C1B] relative overflow-hidden flex flex-col">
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

                {/* Center SVG with Animation */}
                <div className="flex-1 flex items-center justify-center relative">
                    <div className="animate-float-smooth">
                        <svg width="370" height="291" viewBox="0 0 370 291" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect x="25.4473" y="172.959" width="225" height="116" transform="rotate(-16.0935 25.4473 172.959)" fill="#082613" />
                            <path fillRule="evenodd" clipRule="evenodd" d="M155.366 44.913C144.019 62.8178 142.638 87.5867 153.774 109.679C168.699 139.285 200.858 153.679 228.141 144.138L155.366 44.913Z" fill="#166C3F" />
                            <path d="M155.365 44.913L228.14 144.138L229.314 146.765C229.314 146.765 215.515 154.477 239.775 138.35C264.036 122.223 271.785 87.5582 256.765 57.7625C240.684 25.8612 204.593 11.6219 176.152 25.9582C171.689 28.2081 167.679 31.0281 164.153 34.3071L153.338 43.7852L155.365 44.913Z" fill="url(#paint0_linear_42_434)" />
                            <mask id="mask0_42_434" style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="134" y="29" width="119" height="128">
                                <ellipse cx="193.615" cy="93.0628" rx="57.6684" ry="64.6863" transform="rotate(-26.7519 193.615 93.0628)" fill="#D9D9D9" />
                            </mask>
                            <g mask="url(#mask0_42_434)">
                                <path d="M167.134 36.7716C193.215 23.6245 227.261 37.248 242.879 68.2302C258.496 99.2124 249.199 134.685 223.117 147.832C197.036 160.98 162.989 147.356 147.371 116.374C131.753 85.3918 141.052 49.919 167.134 36.7716Z" fill="url(#paint1_radial_42_434)" stroke="#3EF995" strokeWidth="5" />
                                <g filter="url(#filter0_f_42_434)">
                                    <ellipse cx="201.628" cy="89.0237" rx="48.6953" ry="64.6863" transform="rotate(-26.7519 201.628 89.0237)" fill="#03210D" />
                                </g>
                            </g>
                            <path fillRule="evenodd" clipRule="evenodd" d="M74.1853 81.8314C64.1132 75.448 50.1797 74.6713 37.752 80.9358C21.0973 89.3312 13 107.422 18.3676 122.77L74.1853 81.8314Z" fill="#166C3F" />
                            <path d="M74.1839 81.8315L18.3662 122.77L16.8885 123.43C16.8885 123.43 12.5499 115.668 21.6219 129.315C30.694 142.963 50.1944 147.322 66.9556 138.873C84.9013 129.827 92.9115 109.524 84.8468 93.5249C83.5811 91.0141 81.9948 88.7584 80.1502 86.7748L74.8183 80.6909L74.1839 81.8315Z" fill="url(#paint2_linear_42_434)" />
                            <mask id="mask1_42_434" style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="11" y="70" width="72" height="67">
                                <ellipse cx="47.0971" cy="103.348" rx="32.4407" ry="36.3885" transform="rotate(63.2481 47.0971 103.348)" fill="#D9D9D9" />
                            </mask>
                            <g mask="url(#mask1_42_434)">
                                <path d="M77.786 88.9433C84.8453 102.948 77.6001 121.501 60.5735 130.084C43.5469 138.667 24.323 133.456 17.2633 119.452C10.2037 105.447 17.4486 86.8932 34.4753 78.3103C51.502 69.7274 70.7264 74.9384 77.786 88.9433Z" fill="url(#paint3_radial_42_434)" stroke="#3EF995" strokeWidth="5" />
                                <g filter="url(#filter1_f_42_434)">
                                    <ellipse cx="49.3699" cy="107.855" rx="27.393" ry="36.3885" transform="rotate(63.2481 49.3699 107.855)" fill="#03210D" />
                                </g>
                            </g>
                            <path d="M322.5 32.1721L273.22 220.749L60.3904 282.153L109.67 93.5761L322.5 32.1721Z" fill="url(#paint4_linear_42_434)" stroke="url(#paint5_linear_42_434)" strokeWidth="3" />
                            <g filter="url(#filter2_f_42_434)">
                                <path d="M130.32 199.871L346.502 137.5L273.785 222.042L57.603 284.413L130.32 199.871Z" fill="url(#paint6_linear_42_434)" />
                            </g>
                            <defs>
                                <filter id="filter0_f_42_434" x="84.991" y="-37.0745" width="233.274" height="252.196" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                    <feFlood floodOpacity="0" result="BackgroundImageFix" />
                                    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                                    <feGaussianBlur stdDeviation="32.15" result="effect1_foregroundBlur_42_434" />
                                </filter>
                                <filter id="filter1_f_42_434" x="-49.6945" y="14.1137" width="198.129" height="187.483" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                    <feFlood floodOpacity="0" result="BackgroundImageFix" />
                                    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                                    <feGaussianBlur stdDeviation="32.15" result="effect1_foregroundBlur_42_434" />
                                </filter>
                                <filter id="filter2_f_42_434" x="51.2035" y="131.1" width="301.698" height="159.713" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                    <feFlood floodOpacity="0" result="BackgroundImageFix" />
                                    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                                    <feGaussianBlur stdDeviation="3.2" result="effect1_foregroundBlur_42_434" />
                                </filter>
                                <linearGradient id="paint0_linear_42_434" x1="189.588" y1="19.1852" x2="248.734" y2="136.519" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="#166C3F" />
                                    <stop offset="0.171523" stopColor="#5DF9A7" />
                                    <stop offset="0.32393" stopColor="#0F6437" />
                                    <stop offset="0.559088" stopColor="#166C3F" />
                                    <stop offset="0.818531" stopColor="#5DF9A7" />
                                    <stop offset="1" stopColor="#2BD27B" />
                                </linearGradient>
                                <radialGradient id="paint1_radial_42_434" cx="0" cy="0" r="1" gradientTransform="matrix(-104.311 -40.0767 32.888 -93.8261 209.794 123.261)" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="#0C1B12" />
                                    <stop offset="1" stopColor="#388158" />
                                </radialGradient>
                                <linearGradient id="paint2_linear_42_434" x1="88.6568" y1="101.083" x2="22.6522" y2="134.355" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="#166C3F" />
                                    <stop offset="0.171523" stopColor="#5DF9A7" />
                                    <stop offset="0.32393" stopColor="#0F6437" />
                                    <stop offset="0.559088" stopColor="#166C3F" />
                                    <stop offset="0.818531" stopColor="#5DF9A7" />
                                    <stop offset="1" stopColor="#2BD27B" />
                                </linearGradient>
                                <radialGradient id="paint3_radial_42_434" cx="0" cy="0" r="1" gradientTransform="matrix(22.5447 -58.6787 52.7808 18.5008 30.1091 112.449)" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="#0C1B12" />
                                    <stop offset="1" stopColor="#388158" />
                                </radialGradient>
                                <linearGradient id="paint4_linear_42_434" x1="245.002" y1="5.5" x2="38.1172" y2="324" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="#166C3F" />
                                    <stop offset="0.250234" stopColor="#5DF9A7" />
                                    <stop offset="0.648781" stopColor="#166C3F" />
                                    <stop offset="1" stopColor="#2BD27B" />
                                </linearGradient>
                                <linearGradient id="paint5_linear_42_434" x1="167.81" y1="75.241" x2="215.08" y2="239.085" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="#1D8049" />
                                    <stop offset="1" stopColor="#1B1C1B" />
                                </linearGradient>
                                <linearGradient id="paint6_linear_42_434" x1="71.002" y1="290" x2="212.19" y2="144.507" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="#082613" stopOpacity="0" />
                                    <stop offset="1" stopColor="#1D8C46" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className="space-y-6 opacity-0 animate-fade-in-up" style={{ animationDelay: '300ms', animationFillMode: 'forwards' }}>
                    <h2 className="font-heading font-semibold text-2xl text-white text-center">
                        Connect your wallet to start
                    </h2>

                    <div className="flex items-center gap-4">
                        {/* Connect Wallet Button */}
                        <button
                            onClick={handleConnect}
                            className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl text-[#1B1D1B] font-semibold text-sm"
                            style={{ background: 'radial-gradient(89.64% 756.24% at 10.36% 115.96%, #2C7C50 0%, #54E699 63.87%, #24A9B5 94.41%)' }}
                        >
                            <Plus size={18} />
                            Connect Wallet
                        </button>

                        {/* Skip Button */}
                        <button
                            onClick={handleSkip}
                            className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-[#303030] text-white font-semibold text-sm hover:bg-[#3a3a3a] transition-colors"
                        >
                            Skip
                            <ArrowRight size={18} />
                        </button>
                    </div>
                </div>
            </div>

            <style jsx>{`
        @keyframes float-smooth {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        .animate-float-smooth {
          animation: float-smooth 4s ease-in-out infinite;
        }
      `}</style>
        </div>
    );
}
