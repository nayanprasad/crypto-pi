'use client';

interface ScoreCardProps {
  score: number;
  onImproveClick?: () => void;
}

export default function ScoreCard({ score, onImproveClick }: ScoreCardProps) {
  return (
    <div className="relative rounded-2xl p-4 pb-0 overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#2F302F] via-[#777A77] to-[#2F302F] opacity-100" />

      <div className="relative rounded-2xl bg-transparent">
        <div className="flex flex-col items-center justify-center py-4 px-4 gap-1.5">
          <p className="text-white text-xs">YOUR SCORE IS</p>
          <h2
            className="font-heading font-bold text-[46px] leading-[75%]"
            style={{
              background: 'linear-gradient(1.21deg, #4ED68E -56.69%, #FFFFFF 98.61%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}
          >
            {score}
          </h2>
        </div>
        <button
          onClick={onImproveClick}
          className="flex items-center justify-center gap-1 pb-4 w-full hover:opacity-80 transition-opacity"
          aria-label="How to improve score"
        >
          <div className="w-2 h-2 rounded-full border border-white" />
          <p className="text-white text-[8px] font-light">how to improve score</p>
        </button>
      </div>

      {/* Progress Strip */}
      <div className="absolute bottom-0 left-0 w-full h-1.5 bg-black/20">
        <div
          className="w-full h-full transition-all duration-1000 ease-out"
          style={{
            background: 'linear-gradient(90deg, #FF4D4D 0%, #FFC700 50%, #4ED68E 100%)',
            clipPath: `inset(0 ${100 - Math.min(100, Math.max(0, ((score - 300) / (900 - 300)) * 100))}% 0 0)`
          }}
        />
      </div>
    </div>
  );
}

