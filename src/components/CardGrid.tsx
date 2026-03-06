import { motion } from 'framer-motion';
import type { GeneratedCard, CategoryKey } from '../types';
import { categories } from '../data/characterData';
import { COLOR_BORDER, COLOR_BG, COLOR_EMOJI_BG, COLOR_LABEL } from '../utils/colorUtils';
import CharacterCard from './CharacterCard';

interface CardGridProps {
  cards: GeneratedCard[];
  onToggleLock: (key: CategoryKey) => void;
  onReroll: (key: CategoryKey) => void;
  rerollingKey: CategoryKey | null;
  hasGenerated: boolean;
}

const CARD_W = 'w-[calc(50%-8px)] sm:w-[calc(33.33%-11px)] lg:w-[calc(25%-12px)]';

export default function CardGrid({ cards, onToggleLock, onReroll, rerollingKey, hasGenerated }: CardGridProps) {
  if (!hasGenerated) {
    return (
      <div className="flex flex-wrap justify-center gap-4 w-full max-w-5xl z-10">
        {categories.map((cat, i) => (
          <motion.div
            key={cat.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className={`
              ${CARD_W} rounded-2xl border-2 p-4 min-h-52 flex flex-col items-center justify-center gap-3
              bg-gradient-to-b ${COLOR_BG[cat.color]} bg-gray-900
              ${COLOR_BORDER[cat.color]} opacity-50
            `}
          >
            <div className={`w-10 h-10 flex items-center justify-center rounded-xl text-xl ${COLOR_EMOJI_BG[cat.color]}`}>
              {cat.emoji}
            </div>
            <span className={`text-xs font-semibold tracking-wider ${COLOR_LABEL[cat.color]}`}>
              {cat.label}
            </span>
            <span className="text-gray-600 text-3xl font-bold">?</span>
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap justify-center gap-4 w-full max-w-5xl z-10">
      {cards.map((card, i) => (
        <CharacterCard
          key={card.categoryKey}
          card={card}
          index={i}
          className={CARD_W}
          animDelay={rerollingKey === card.categoryKey ? 0 : i * 0.15}
          onToggleLock={onToggleLock}
          onReroll={onReroll}
        />
      ))}
    </div>
  );
}
