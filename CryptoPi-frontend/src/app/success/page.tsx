'use client';

import { useSearchParams } from 'next/navigation';
import Image from 'next/image';

export default function SuccessPage() {
  const searchParams = useSearchParams();
  
  const recipientName = searchParams.get('name') || 'Nayan Prasad PK';
  const upiId = searchParams.get('upiId') || 'nayan@upisomeid';
  const amount = searchParams.get('amount') || '765';
  const cryptoAmount = searchParams.get('cryptoAmount') || '0.0001';
  const currency = searchParams.get('currency') || 'USDA';
  const wallet = searchParams.get('wallet') || 'Eternl';
  const network = searchParams.get('network') || 'Cardano';
  const transactionId = searchParams.get('txId') || '12ca3eec-6266-47af-b3be-3b4e087e4dba';

  return (
    <div className="h-screen bg-[#1B1C1B] relative overflow-hidden flex flex-col">
      {/* Background gradients with breathing effect */}
      <div className="absolute bottom-0 left-[265px] w-[315px] h-[342px] bg-[#53E562] rounded-full opacity-70 blur-[100px] animate-breathe" />
      <div className="absolute bottom-20 left-[323px] w-[185px] h-[283px] bg-[#2C769B] rounded-full opacity-70 blur-[100px] animate-breathe-delay-1" />
      <div className="absolute bottom-0 -left-[129px] w-[185px] h-[338px] bg-[#106539] rounded-full opacity-70 blur-[100px] -rotate-[25.6deg] animate-breathe-delay-2" />

      {/* Top gradient overlay */}
      <div 
        className="absolute top-0 left-0 w-full h-[337px] z-10"
        style={{
          background: 'linear-gradient(180deg, #1E1E1E 18.25%, rgba(30, 30, 30, 0) 68.69%)',
          transform: 'scaleY(-1)'
        }}
      />

      {/* Radial gradient at bottom */}
      <div 
        className="absolute bottom-0 left-0 w-full h-[376px] z-0"
        style={{
          background: 'radial-gradient(123.01% 123.01% at 50.12% -42.82%, #1B804B 0%, #1B1C1B 100%)',
          filter: 'blur(50px)',
          transform: 'scaleY(-1)'
        }}
      />

      {/* Main Content */}
      <div className="relative z-20 flex flex-col items-center justify-center flex-1 px-5">
        {/* Success Text */}
        <h1 className="font-heading font-bold text-2xl text-center mb-12"
          style={{
            background: 'linear-gradient(169deg, #FFFFFF 37.9%, #626262 84.48%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
          Successfully Paid
        </h1>

        {/* 3D Coin Ring with Amount Inside */}
        <div className="relative mb-12 flex items-center justify-center" style={{ width: '100%', height: '400px' }}>
          {/* 3D Coin Ring SVG */}
          <div 
            className="absolute animate-coin-float"
            style={{
              width: '408.84px',
              height: '449.39px',
              left: 'calc(50% + 30px)',
              top: 'calc(50% - 30px)',
              transform: 'translate(-50%, -50%) rotate(29.01deg)',
              transformOrigin: 'center center'
            }}
          >
            <svg width="402" height="592" viewBox="0 0 402 592" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M170.31 140.561C126.591 164.425 95.5316 213.749 93.2433 271.836C90.1776 349.679 139.861 415.9 206.798 427.38L170.31 140.561Z" fill="#166C3F"/>
              <path d="M170.31 140.562L206.798 427.381L206.217 434.117C206.217 434.117 169.073 434.242 237.302 428.745C305.531 423.248 360.952 360.844 364.038 282.503C367.341 198.625 309.4 128.242 234.623 125.296C222.887 124.834 211.434 126.06 200.452 128.78L167.429 135.934L170.31 140.562Z" fill="url(#paint0_linear_36_1359)"/>
              <mask id="mask0_36_1359" style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="58" y="131" width="272" height="305">
                <ellipse cx="194.046" cy="283.087" rx="135.502" ry="151.991" transform="rotate(2.25562 194.046 283.087)" fill="#D9D9D9"/>
              </mask>
              <g mask="url(#mask0_36_1359)">
                <path d="M203.898 133.867C274.778 136.659 330.208 205.472 326.945 288.321C323.682 371.17 263.01 435.41 192.131 432.618C121.252 429.826 65.8211 361.013 69.0844 278.164C72.3478 195.315 133.019 131.075 203.898 133.867Z" fill="url(#paint1_radial_36_1359)" stroke="#3EF995" strokeWidth="5"/>
                <g filter="url(#filter0_f_36_1359)">
                  <ellipse cx="215.113" cy="283.916" rx="114.418" ry="151.991" transform="rotate(2.25562 215.113 283.916)" fill="#03210D"/>
                </g>
              </g>
              <defs>
                <filter id="filter0_f_36_1359" x="36.325" y="67.6746" width="357.577" height="432.483" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                  <feFlood floodOpacity="0" result="BackgroundImageFix"/>
                  <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
                  <feGaussianBlur stdDeviation="32.15" result="effect1_foregroundBlur_36_1359"/>
                </filter>
                <linearGradient id="paint0_linear_36_1359" x1="269.95" y1="126.687" x2="257.798" y2="435.19" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#166C3F"/>
                  <stop offset="0.171523" stopColor="#5DF9A7"/>
                  <stop offset="0.32393" stopColor="#0F6437"/>
                  <stop offset="0.559088" stopColor="#166C3F"/>
                  <stop offset="0.818531" stopColor="#5DF9A7"/>
                  <stop offset="1" stopColor="#2BD27B"/>
                </linearGradient>
                <radialGradient id="paint1_radial_36_1359" cx="0" cy="0" r="1" gradientTransform="matrix(-168.686 -201.207 174.489 -155.332 192.882 363.574)" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#0C1B12"/>
                  <stop offset="1" stopColor="#388158"/>
                </radialGradient>
              </defs>
            </svg>
          </div>

          {/* Amount Display - Positioned INSIDE the ring */}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <p className="font-heading font-bold text-[28px] leading-[75%] text-[#9E9E9E]">
              ₹ {amount}
            </p>
            
            {/* Divider with icon */}
            <div className="flex items-center gap-4 justify-center">
              <div className="w-[59px] h-0 border-t border-dashed border-[#A4A4A4]" />
              
              {/* Repeat icon */}
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" 
                className="-rotate-90">
                <path d="M3.75 9.75L6 12M6 12L8.25 9.75M6 12V6M14.25 8.25L12 6M12 6L9.75 8.25M12 6V12" 
                  stroke="#A2A2A2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              
              <div className="w-[59px] h-0 border-t border-dashed border-[#A4A4A4]" />
            </div>

            <p className="font-heading font-bold text-[28px] leading-[75%] text-white">
              {cryptoAmount} {currency}
            </p>
          </div>
        </div>

        {/* Recipient Info */}
        <div className="flex flex-col items-center gap-1 mb-8">
          <p className="text-xl text-[#F3F3F3] font-normal">{recipientName}</p>
          <p className="text-xs text-[#938989]">{upiId}</p>
        </div>

        {/* Wallet/Network Badge */}
        <div className="flex items-center gap-4 px-4 py-1.5 bg-[#303030] rounded-full shadow-lg mb-6">
          <div className="flex items-center gap-1">
            <Image 
              src="/eternl-icon.svg" 
              alt="Eternl" 
              width={17}
              height={17}
            />
            <span className="text-sm text-white">{wallet}</span>
          </div>
          
          <div className="w-[3px] h-[3px] rounded-full bg-[#D9D9D9]" />
          
          <div className="flex items-center gap-1">
            <Image 
              src="/cardano-icon.svg" 
              alt="Cardano" 
              width={17}
              height={17}
            />
            <span className="text-sm text-white">{network}</span>
          </div>
        </div>

        {/* Transaction ID */}
        <p className="text-[10px] text-[#938989] text-center mb-6">
          UPI Transaction ID: {transactionId}
        </p>
      </div>

      {/* Dotted pattern overlay (top corners) */}
      <div 
        className="absolute top-0 right-0 w-[403px] h-[337px] opacity-70 pointer-events-none z-10"
        style={{
          background: 'radial-gradient(112.46% 112.46% at 76.55% -41.39%, #1E1E1E 0%, rgba(30, 30, 30, 0) 100%)',
          transform: 'scaleX(-1)'
        }}
      />

      <style jsx>{`
        @keyframes breathe {
          0%, 100% {
            transform: scale(1);
            opacity: 0.7;
          }
          50% {
            transform: scale(1.1);
            opacity: 0.85;
          }
        }

        @keyframes coinFloat {
          0%, 100% {
            transform: translate(-50%, -50%) rotate(29.01deg) translateY(0px);
          }
          50% {
            transform: translate(-50%, -50%) rotate(29.01deg) translateY(-15px);
          }
        }

        :global(.animate-breathe) {
          animation: breathe 4s ease-in-out infinite;
        }

        :global(.animate-breathe-delay-1) {
          animation: breathe 4s ease-in-out infinite 1.3s;
        }

        :global(.animate-breathe-delay-2) {
          animation: breathe 4s ease-in-out infinite 2.6s;
        }

        :global(.animate-coin-float) {
          animation: coinFloat 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

