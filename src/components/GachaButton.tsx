import { motion } from 'framer-motion';

interface GachaButtonProps {
  onClick: () => void;
  isGenerating: boolean;
  hasGenerated: boolean;
}

export default function GachaButton({ onClick, isGenerating, hasGenerated }: GachaButtonProps) {
  return (
    <motion.button
      onClick={onClick}
      disabled={isGenerating}
      whileHover={isGenerating ? {} : { scale: 1.05 }}
      whileTap={isGenerating ? {} : { scale: 0.95 }}
      className="
        relative mt-10 px-14 py-4 rounded-full text-lg font-bold tracking-widest z-10
        bg-gradient-to-r from-amber-500 via-orange-400 to-amber-500
        text-gray-950
        shadow-lg shadow-amber-500/30
        disabled:opacity-60 disabled:cursor-not-allowed
        overflow-hidden cursor-pointer
        transition-shadow duration-300
        hover:shadow-amber-500/50 hover:shadow-xl
      "
    >
      {/* 시머 스윕 효과 */}
      {!isGenerating && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent"
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'linear', repeatDelay: 3 }}
        />
      )}

      {/* 로딩 시 점 애니메이션 */}
      {isGenerating && (
        <motion.div
          className="absolute inset-0 flex items-center justify-center gap-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {[0, 1, 2].map(i => (
            <motion.span
              key={i}
              className="w-1.5 h-1.5 bg-gray-900 rounded-full"
              animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
            />
          ))}
        </motion.div>
      )}

      <span className={`relative z-10 ${isGenerating ? 'opacity-0' : 'opacity-100'}`}>
        {hasGenerated ? '✦ 다시 뽑기' : '✦ 캐릭터 생성'}
      </span>
    </motion.button>
  );
}
