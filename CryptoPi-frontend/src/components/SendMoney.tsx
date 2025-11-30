'use client';

import { useState, useEffect } from 'react';

interface SendMoneyProps {
  onPay?: (upiId: string) => void;
  defaultUpiId?: string;
}

export default function SendMoney({ onPay, defaultUpiId = '' }: SendMoneyProps) {
  const [upiId, setUpiId] = useState(defaultUpiId);

  // Update UPI ID when scanned data changes - using key prop pattern instead
  useEffect(() => {
    setUpiId(defaultUpiId);
  }, [defaultUpiId]);

  const handlePay = () => {
    if (!upiId.trim()) {
      alert('Please enter UPI ID');
      return;
    }
    
    if (onPay) {
      onPay(upiId);
    } else {
      // Default behavior
      console.log('Processing payment to:', upiId);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handlePay();
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-[#808080] text-base">Send Money</h3>
      <div className="flex items-center gap-4">
        {/* Input Field */}
        <div className="flex-1 bg-[#2F302F] rounded-[14px] px-4 py-2 shadow-inner">
          <div className="flex flex-col gap-1">
            <label htmlFor="upi-input" className="text-[#808080] text-[8px]">
              UPI ID
            </label>
            <input
              id="upi-input"
              type="text"
              placeholder="Enter UPI ID of the receiver"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              onKeyPress={handleKeyPress}
              className="bg-transparent text-[#F3F3F3] text-xs outline-none placeholder:text-[#F3F3F3]"
            />
          </div>
        </div>

        {/* Pay Button */}
        <button
          onClick={handlePay}
          disabled={!upiId.trim()}
          className="px-4 py-3.5 bg-[#4ED68E] rounded-[14px] flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#5DFFA0] transition-colors"
          aria-label="Pay"
        >
          <span className="font-heading font-bold text-xs text-[#1B1D1B]">PAY</span>
        </button>
      </div>
    </div>
  );
}

