import { motion } from 'framer-motion';
import type { Genre } from '../types';

interface GenreFilterProps {
  selected: Genre;
  onChange: (genre: Genre) => void;
}

const GENRES: { key: Genre; label: string; emoji: string }[] = [
  { key: 'fantasy',    label: '판타지',  emoji: '⚔️' },
  { key: 'modern',     label: '현대물',  emoji: '🏙️' },
  { key: 'school',     label: '학원물',  emoji: '🎓' },
  { key: 'regression', label: '회귀물',  emoji: '🔄' },
];

export default function GenreFilter({ selected, onChange }: GenreFilterProps) {
  return (
    <div className="flex items-center gap-1.5 mb-8 z-10 bg-gray-900/60 border border-gray-800 rounded-xl p-1">
      {GENRES.map(genre => (
        <button
          key={genre.key}
          onClick={() => onChange(genre.key)}
          className="relative px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-colors duration-150"
          style={{ minWidth: '72px' }}
        >
          {selected === genre.key && (
            <motion.span
              layoutId="genre-tab-bg"
              className="absolute inset-0 rounded-lg bg-amber-400/15 border border-amber-500/40"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          <span className={`relative z-10 flex items-center justify-center gap-1 ${
            selected === genre.key
              ? 'text-amber-300'
              : 'text-gray-500 hover:text-gray-300'
          }`}>
            <span>{genre.emoji}</span>
            <span>{genre.label}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
