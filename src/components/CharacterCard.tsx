import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import type { GeneratedCard } from '../types';
import { COLOR_BORDER, COLOR_GLOW, COLOR_BG, COLOR_EMOJI_BG, COLOR_LABEL } from '../utils/colorUtils';
import LockButton from './LockButton';

const GLOW_RGBA: Record<string, string> = {
  cyan:    'rgba(34,211,238,0.6)',
  amber:   'rgba(251,191,36,0.6)',
  purple:  'rgba(192,132,252,0.6)',
  yellow:  'rgba(250,204,21,0.6)',
  rose:    'rgba(251,113,133,0.6)',
  blue:    'rgba(96,165,250,0.6)',
  emerald: 'rgba(52,211,153,0.6)',
};

interface CharacterCardProps {
  card: GeneratedCard;
  index: number;
  animDelay?: number;
  className?: string;
  onToggleLock: (key: GeneratedCard['categoryKey']) => void;
  onReroll: (key: GeneratedCard['categoryKey']) => void;
}

export default function CharacterCard({ card, index, animDelay, className, onToggleLock, onReroll }: CharacterCardProps) {
  const { item, isLocked, categoryKey, categoryLabel, categoryEmoji, categoryColor } = card;
  const [hasLanded, setHasLanded] = useState(false);
  const delay = animDelay ?? index * 0.15;

  useEffect(() => {
    setHasLanded(false);
  }, [item.id]);

  return (
    <div style={{ perspective: '800px' }} className={className}>
      <motion.div
        key={item.id}
        initial={{ rotateY: 180 }}
        animate={{ rotateY: 0 }}
        transition={{ duration: 0.55, delay, ease: 'easeInOut' }}
        onAnimationComplete={() => setHasLanded(true)}
        style={{ transformStyle: 'preserve-3d', position: 'relative' }}
      >
        {/* 뒷면 */}
        <div
          className={`
            absolute inset-0 rounded-2xl border-2
            flex flex-col items-center justify-center gap-3
            bg-gradient-to-b from-gray-800 to-gray-950
            ${COLOR_BORDER[categoryColor]}
          `}
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <span className={`text-2xl opacity-40 ${COLOR_LABEL[categoryColor]}`}>{categoryEmoji}</span>
          <span className="text-5xl font-black" style={{ color: 'rgba(255,255,255,0.12)' }}>?</span>
        </div>

        {/* 앞면 */}
        <div
          className={`
            relative rounded-2xl border-2 p-4 min-h-52 flex flex-col justify-between overflow-hidden
            bg-gradient-to-b ${COLOR_BG[categoryColor]}
            ${COLOR_BORDER[categoryColor]}
            ${COLOR_GLOW[categoryColor]}
            ${isLocked ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-gray-950' : ''}
          `}
          style={{ backfaceVisibility: 'hidden' }}
        >
          {/* 홀로그램 광택 */}
          <div className="absolute inset-0 rounded-2xl card-holo pointer-events-none" />

          {/* 착지 글로우 버스트 */}
          <AnimatePresence>
            {hasLanded && (
              <motion.div
                key="burst"
                className="absolute inset-0 rounded-2xl pointer-events-none"
                initial={{ opacity: 0.9 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.65, ease: 'easeOut' }}
                style={{ background: `radial-gradient(circle at 50% 40%, ${GLOW_RGBA[categoryColor]} 0%, transparent 65%)` }}
              />
            )}
          </AnimatePresence>

          {/* 착지 샤인 스윕 */}
          <AnimatePresence>
            {hasLanded && (
              <motion.div
                key="shine"
                className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl"
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
              >
                <motion.div
                  className="absolute top-0 bottom-0 w-1/3 -skew-x-12"
                  style={{ background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.3), transparent)' }}
                  initial={{ left: '-40%' }}
                  animate={{ left: '130%' }}
                  transition={{ duration: 0.38, ease: 'easeInOut' }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* 카테고리 헤더 */}
          <div className="flex items-center justify-between mb-3">
            <div className={`flex items-center gap-1.5 text-xs font-semibold tracking-wider ${COLOR_LABEL[categoryColor]}`}>
              <span className={`w-6 h-6 flex items-center justify-center rounded-md text-sm ${COLOR_EMOJI_BG[categoryColor]}`}>
                {categoryEmoji}
              </span>
              {categoryLabel}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => { e.stopPropagation(); onReroll(categoryKey); }}
                className="p-1 rounded-md text-gray-600 hover:text-gray-300 hover:bg-white/10 transition-colors"
                title="다시 뽑기"
              >
                <RefreshCw size={11} />
              </button>
              <LockButton isLocked={isLocked} onClick={() => onToggleLock(categoryKey)} />
            </div>
          </div>

          {/* 카드 본문 */}
          <div className="flex-1 flex items-center justify-center py-2">
            <p className="text-white font-bold text-center text-base leading-snug">
              {item.value}
            </p>
          </div>

          {/* 설명 텍스트 */}
          {item.description && (
            <p className="text-gray-400 text-xs italic text-center mt-2 leading-relaxed border-t border-white/10 pt-2">
              {item.description}
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
