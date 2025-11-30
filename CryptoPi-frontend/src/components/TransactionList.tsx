'use client';

export interface Transaction {
  id: string;
  name: string;
  wallet: string;
  amount: string;
  currency: string;
  date: string;
  avatar: string;
}

interface TransactionListProps {
  transactions: Transaction[];
  onViewAll?: () => void;
}

export default function TransactionList({ transactions, onViewAll }: TransactionListProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[#808080] text-base">Recent Transactions</h3>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-[#57ED9E] text-xs hover:underline"
          >
            View All
          </button>
        )}
      </div>

      {/* Transaction List */}
      <div className="flex flex-col gap-4 max-h-[348px] overflow-y-auto">
        {transactions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-[#938989] text-sm">No transactions yet</p>
          </div>
        ) : (
          transactions.map((tx) => (
            <TransactionItem key={tx.id} transaction={tx} />
          ))
        )}
      </div>
    </div>
  );
}

function TransactionItem({ transaction }: { transaction: Transaction }) {
  const handleClick = () => {
    // Navigate to transaction details page with all data
    const params = new URLSearchParams({
      id: transaction.id,
      name: transaction.name,
      wallet: transaction.wallet,
      amount: transaction.amount,
      currency: transaction.currency,
      date: transaction.date,
      status: 'completed' // Default status
    });

    // Use window.location.href for navigation since we're in a component
    window.location.href = `/transaction?${params.toString()}`;
  };

  return (
    <button
      onClick={handleClick}
      className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
    >
      {/* Left side */}
      <div className="flex items-center gap-2.5">
        {/* Avatar */}
        <div
          className={`w-[33px] h-[33px] rounded flex items-center justify-center ${transaction.currency === 'ADA'
              ? 'bg-gradient-to-br from-[#FFDC97] via-[#FFAA00] to-[#FFDC97]'
              : 'bg-gradient-to-br from-[#6B6F6B] via-[#FCFCFC] to-[#757975]'
            }`}
        >
          <span className="font-heading font-bold text-xl text-[#3A3A3A]">
            {transaction.avatar}
          </span>
        </div>

        {/* Info */}
        <div className="flex flex-col gap-1 text-left">
          <p className="text-[#F3F3F3] text-xs">{transaction.name}</p>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className="w-[17px] h-[17px] bg-gray-600 rounded" />
              <span className="text-[#938989] text-[10px]">{transaction.wallet}</span>
            </div>
            <div className="w-[3px] h-[3px] rounded-full bg-[#938989]" />
            <span className="text-[#938989] text-[10px] italic font-extralight">
              {transaction.date}
            </span>
          </div>
        </div>
      </div>

      {/* Amount */}
      <div className="text-right">
        <p className="font-heading font-bold text-xs text-[#F3F3F3]">
          {transaction.amount} {transaction.currency}
        </p>
      </div>
    </button>
  );
}

