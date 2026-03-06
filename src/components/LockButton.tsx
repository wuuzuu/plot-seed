import { Lock, LockOpen } from 'lucide-react';

interface LockButtonProps {
  isLocked: boolean;
  onClick: () => void;
}

export default function LockButton({ isLocked, onClick }: LockButtonProps) {
  return (
    <button
      onClick={e => {
        e.stopPropagation();
        onClick();
      }}
      title={isLocked ? '잠금 해제' : '잠금'}
      className={`
        p-1.5 rounded-full transition-all duration-200 cursor-pointer
        ${isLocked
          ? 'text-amber-400 bg-amber-400/15 hover:bg-amber-400/25'
          : 'text-gray-500 hover:text-gray-300 hover:bg-white/10'}
      `}
    >
      {isLocked ? <Lock size={13} /> : <LockOpen size={13} />}
    </button>
  );
}
