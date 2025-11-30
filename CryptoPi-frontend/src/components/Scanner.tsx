'use client';

import { useState, useEffect, useRef } from 'react';
import { Zap, X } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';

interface ScannerProps {
  onScan?: (data: string) => void;
  onScanningChange?: (isScanning: boolean) => void;
}

export default function Scanner({ onScan, onScanningChange }: ScannerProps) {
  const [scanLinePosition, setScanLinePosition] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const [hasCamera, setHasCamera] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanSuccess, setScanSuccess] = useState(false);
  const [scannedData, setScannedData] = useState<string>('');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isInitializedRef = useRef(false);
  const hasScannedRef = useRef(false); // Prevent multiple scans

  // Notify parent when scanning state changes
  useEffect(() => {
    if (onScanningChange) {
      onScanningChange(isScanning);
    }
  }, [isScanning, onScanningChange]);

  // Animate scanning line
  useEffect(() => {
    if (!isScanning || scanSuccess) return;

    const interval = setInterval(() => {
      setScanLinePosition((prev) => {
        if (prev >= 100) return 0;
        return prev + 1;
      });
    }, 20);

    return () => clearInterval(interval);
  }, [isScanning, scanSuccess]);

  // Initialize scanner
  useEffect(() => {
    if (isInitializedRef.current) return;
    isInitializedRef.current = true;

    const initScanner = async () => {
      try {
        const devices = await Html5Qrcode.getCameras();
        if (devices && devices.length > 0) {
          setHasCamera(true);
          scannerRef.current = new Html5Qrcode('qr-reader');
        } else {
          setError('No camera found');
        }
      } catch (err) {
        console.error('Error initializing scanner:', err);
        setError('Camera access denied');
      }
    };

    initScanner();

    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  const startScanning = async () => {
    if (!scannerRef.current || isScanning) return;

    try {
      setError(null);
      hasScannedRef.current = false; // Reset scan flag
      setScanSuccess(false);
      setScannedData('');
      console.log('🚀 Starting scanner...');

      // Get available cameras
      const cameras = await Html5Qrcode.getCameras();
      console.log('📹 Available cameras:', cameras);

      // Use the first back camera or any available camera
      const cameraId = cameras.length > 0 ? cameras[cameras.length - 1].id : { facingMode: 'environment' };

      await scannerRef.current.start(
        cameraId,
        {
          fps: 30, // Increased FPS for better detection
          qrbox: function (viewfinderWidth, viewfinderHeight) {
            // Make qrbox size based on viewport
            const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
            const qrboxSize = Math.floor(minEdge * 0.7);
            return {
              width: qrboxSize,
              height: qrboxSize
            };
          },
          aspectRatio: 1.0,
          disableFlip: false
        },
        (decodedText, decodedResult) => {
          // Debouncing: Only process the first scan
          if (hasScannedRef.current) return;
          hasScannedRef.current = true;

          console.log('🎯 QR Code detected:', decodedText);
          console.log('📋 Scan result:', decodedResult);

          // Show success state
          setScannedData(decodedText);
          setScanSuccess(true);

          // Stop scanning immediately
          if (scannerRef.current?.isScanning) {
            scannerRef.current.stop().catch(console.error);
          }

          // Wait for success animation, then call callback
          setTimeout(() => {
            console.log('📞 Calling onScan callback...');
            if (onScan) {
              onScan(decodedText);
              console.log('✅ onScan callback executed with data:', decodedText);
            } else {
              console.warn('⚠️ No onScan callback provided');
            }

            // Reset states
            setTimeout(() => {
              setIsScanning(false);
              setScanSuccess(false);
              setScannedData('');
            }, 100);
          }, 1000); // 1 second delay before navigation
        },
        () => {
          // Scan error - this fires frequently, so we ignore it
        }
      );

      setIsScanning(true);
      console.log('✅ Scanner started successfully');
    } catch (err) {
      console.error('❌ Error starting scanner:', err);
      setError('Failed to start camera');
      setIsScanning(false);
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current?.isScanning) {
      try {
        await scannerRef.current.stop();
        setIsScanning(false);
      } catch (err) {
        console.error('Error stopping scanner:', err);
      }
    }
  };

  const toggleScanning = () => {
    if (isScanning) {
      stopScanning();
    } else {
      startScanning();
    }
  };

  // Fullscreen scanning mode
  if (isScanning) {
    return (
      <div className="fixed inset-0 bg-black z-50">
        {/* Camera preview - fullscreen */}
        <div
          id="qr-reader"
          className="absolute inset-0 w-full h-full"
        />

        {/* Green scanner frame overlay - centered on camera */}
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Cancel button */}
          <button
            onClick={stopScanning}
            className="absolute top-8 right-8 z-60 p-3 bg-red-500/90 rounded-full backdrop-blur-sm hover:bg-red-600/90 transition-colors pointer-events-auto"
            aria-label="Cancel scanning"
          >
            <X size={24} className="text-white" />
          </button>

          {/* Test button - simulate scan (for testing) */}
          <button
            onClick={() => {
              const testUpiId = 'test@upi';
              console.log('🧪 Simulating scan:', testUpiId);
              if (onScan) {
                onScan(testUpiId);
              }
              setTimeout(() => stopScanning(), 500);
            }}
            className="absolute top-8 left-8 z-60 px-4 py-2 bg-blue-500/90 rounded-full backdrop-blur-sm text-white text-xs font-semibold pointer-events-auto"
          >
            Test Scan
          </button>

          {/* Scanner Frame SVG - only green outline visible */}
          <div className="relative">
            <svg
              width="315"
              height="249"
              viewBox="0 0 315 249"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-2xl"
            >
              {/* Main scanner frame - transparent so camera shows through */}
              <path
                d="M39.8637 40.8793C39.6758 22.9049 54.0946 8.18134 72.0691 7.99342L241.531 6.22167C259.505 6.03374 274.229 20.4526 274.417 38.427L276.188 207.889C276.376 225.863 261.958 240.587 243.983 240.775L74.5214 242.546C56.5469 242.734 41.8234 228.316 41.6355 210.341L39.8637 40.8793Z"
                fill="transparent"
              />

              {/* Corner brackets */}
              <rect x="69.0312" y="164.5" width="54" height="55" rx="13.5" stroke="#36654B" strokeWidth="5" />
              <rect x="71.0312" y="40.5004" width="54" height="54" rx="13.5" stroke="#36654B" strokeWidth="5" />
              <rect x="192.031" y="42.5004" width="54" height="54" rx="13.5" stroke="#36654B" strokeWidth="5" />

              {/* Animated scanning line */}
              <g filter="url(#filter0_d_28_455)">
                <path
                  d="M13.8203 126.452L301.12 123.448"
                  stroke="#58EE9F"
                  strokeWidth="4"
                  style={{
                    transform: `translateY(${(scanLinePosition - 50) * 1.2}px)`,
                    transition: 'transform 0.02s linear'
                  }}
                />
              </g>

              {/* Outer frame/border - green outline */}
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M72.0105 2.38189L95.578 2.13549L95.6367 7.74681L72.0691 7.99321L71.2297 8.01295C53.6479 8.6421 39.6788 23.1853 39.8638 40.8791L40.1102 64.4466L34.4989 64.5053L34.2525 40.9378C34.0321 19.8643 50.937 2.60222 72.0105 2.38189ZM281.553 184.262L275.942 184.321L276.189 207.889C276.376 225.863 261.958 240.587 243.983 240.774L220.416 241.021L220.474 246.632L244.042 246.386C265.115 246.165 282.02 228.903 281.8 207.83L281.553 184.262ZM98.1476 247.911L98.089 242.3L74.5214 242.546L73.6818 242.544C56.0907 242.283 41.8205 228.035 41.6355 210.341L41.3891 186.773L35.7778 186.832L36.0242 210.4C36.2445 231.473 53.5066 248.378 74.5801 248.158L98.1476 247.911ZM274.663 61.9944L280.274 61.9357L280.028 38.3682C279.808 17.2947 262.546 0.389816 241.472 0.610143L217.905 0.856545L217.963 6.46786L241.531 6.22146C259.505 6.03353 274.229 20.4524 274.417 38.4268L274.663 61.9944Z"
                fill="#58EE9F"
              />

              <defs>
                <filter
                  id="filter0_d_28_455"
                  x="-0.00117207"
                  y="109.648"
                  width="314.942"
                  height="34.6035"
                  filterUnits="userSpaceOnUse"
                  colorInterpolationFilters="sRGB"
                >
                  <feFlood floodOpacity="0" result="BackgroundImageFix" />
                  <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                  <feOffset dy="2" />
                  <feGaussianBlur stdDeviation="6.9" />
                  <feComposite in2="hardAlpha" operator="out" />
                  <feColorMatrix type="matrix" values="0 0 0 0 0.892278 0 0 0 0 1 0 0 0 0 0.943266 0 0 0 0.3 0" />
                  <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_28_455" />
                  <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_28_455" result="shape" />
                </filter>

                <linearGradient
                  id="paint0_linear_28_455"
                  x1="160.303"
                  y1="-409.334"
                  x2="159.062"
                  y2="169.83"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#5BFFA8" />
                  <stop offset="1" stopColor="#1B1C1B" />
                </linearGradient>
              </defs>
            </svg>

            {/* Scanning instruction */}
            <p className="mt-8 text-white text-base font-medium text-center">
              {scanSuccess ? '✓ QR Code Scanned!' : 'Point camera at QR code'}
            </p>
          </div>

          {/* Success overlay */}
          {scanSuccess && (
            <div className="absolute inset-0 bg-green-500/20 backdrop-blur-sm flex items-center justify-center z-50">
              <div className="bg-green-500 rounded-full p-8 animate-scale-in">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 6L9 17L4 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Non-scanning mode - preview in page
  return (
    <div className="relative h-[385px] flex items-center justify-center">
      {/* Hidden camera container */}
      <div id="qr-reader" className="hidden" />

      {/* Scanner Frame Preview - using larger SVG */}
      <button
        onClick={toggleScanning}
        disabled={!hasCamera}
        className="relative focus:outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
        aria-label="Start scanning"
      >
        <svg
          width="250"
          height="198"
          viewBox="0 0 315 249"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="opacity-100"
        >
          {/* Main scanner frame */}
          <path
            d="M39.8637 40.8793C39.6758 22.9049 54.0946 8.18134 72.0691 7.99342L241.531 6.22167C259.505 6.03374 274.229 20.4526 274.417 38.427L276.188 207.889C276.376 225.863 261.958 240.587 243.983 240.775L74.5214 242.546C56.5469 242.734 41.8234 228.316 41.6355 210.341L39.8637 40.8793Z"
            fill="url(#paint0_linear_preview)"
            fillOpacity={0.8}
          />

          {/* Corner brackets */}
          <rect x="69.0312" y="164.5" width="54" height="55" rx="13.5" stroke="#36654B" strokeWidth="5" />
          <rect x="71.0312" y="40.5004" width="54" height="54" rx="13.5" stroke="#36654B" strokeWidth="5" />
          <rect x="192.031" y="42.5004" width="54" height="54" rx="13.5" stroke="#36654B" strokeWidth="5" />

          {/* Status text */}
          <text
            x="157.5"
            y="135"
            textAnchor="middle"
            fill="white"
            fontSize="16"
            fontFamily="Roboto Flex, sans-serif"
          >
            {error ? 'Camera Error' : hasCamera ? 'Tap to scan' : 'No Camera'}
          </text>

          {/* Outer frame/border */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M72.0105 2.38189L95.578 2.13549L95.6367 7.74681L72.0691 7.99321L71.2297 8.01295C53.6479 8.6421 39.6788 23.1853 39.8638 40.8791L40.1102 64.4466L34.4989 64.5053L34.2525 40.9378C34.0321 19.8643 50.937 2.60222 72.0105 2.38189ZM281.553 184.262L275.942 184.321L276.189 207.889C276.376 225.863 261.958 240.587 243.983 240.774L220.416 241.021L220.474 246.632L244.042 246.386C265.115 246.165 282.02 228.903 281.8 207.83L281.553 184.262ZM98.1476 247.911L98.089 242.3L74.5214 242.546L73.6818 242.544C56.0907 242.283 41.8205 228.035 41.6355 210.341L41.3891 186.773L35.7778 186.832L36.0242 210.4C36.2445 231.473 53.5066 248.378 74.5801 248.158L98.1476 247.911ZM274.663 61.9944L280.274 61.9357L280.028 38.3682C279.808 17.2947 262.546 0.389816 241.472 0.610143L217.905 0.856545L217.963 6.46786L241.531 6.22146C259.505 6.03353 274.229 20.4524 274.417 38.4268L274.663 61.9944Z"
            fill="#58EE9F"
          />

          <defs>
            <linearGradient
              id="paint0_linear_preview"
              x1="160.303"
              y1="-409.334"
              x2="159.062"
              y2="169.83"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#5BFFA8" />
              <stop offset="1" stopColor="#1B1C1B" />
            </linearGradient>
          </defs>
        </svg>

        {/* Camera permission message */}
        {error && (
          <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 text-center w-full">
            <p className="text-red-400 text-xs">{error}</p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                startScanning();
              }}
              className="text-[#3EF995] text-xs underline mt-1"
            >
              Try again
            </button>
          </div>
        )}
      </button>

      {/* Flash button - only visible when not scanning */}
      <button
        onClick={() => setFlashOn(!flashOn)}
        disabled={true}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 p-3 rounded-full shadow-lg transition-all bg-[#303030] opacity-30"
        aria-label="Flash (not available)"
      >
        <Zap size={24} className="text-[#A2A2A2]" />
      </button>
    </div>
  );
}
