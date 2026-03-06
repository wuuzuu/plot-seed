import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Trash2, RotateCcw } from 'lucide-react';
import type { SavedCharacter, GeneratedCard } from '../types';

interface SavedListProps {
  savedList: SavedCharacter[];
  onLoad: (cards: GeneratedCard[]) => void;
  onRemove: (id: string) => void;
}

function timeAgo(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return '방금 전';
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
  return `${Math.floor(diff / 86400)}일 전`;
}

export default function SavedList({ savedList, onLoad, onRemove }: SavedListProps) {
  const [open, setOpen] = useState(false);

  if (savedList.length === 0) return null;

  return (
    <div className="w-full max-w-5xl mt-5 z-10">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-gray-800 bg-gray-900/60 hover:bg-gray-800/60 text-gray-400 hover:text-gray-200 transition-all text-sm"
      >
        <span className="font-medium">⭐ 저장된 캐릭터 <span className="text-amber-500">{savedList.length}개</span></span>
        {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="space-y-2 mt-2">
              {savedList.map(entry => (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-800 bg-gray-900/40 hover:bg-gray-900/70 transition-colors group"
                >
                  {/* 속성 목록 */}
                  <div className="flex-1 flex flex-wrap gap-x-3 gap-y-1 min-w-0">
                    {entry.cards.map(card => (
                      <span key={card.categoryKey} className="text-xs text-gray-400 whitespace-nowrap">
                        <span className="mr-1">{card.categoryEmoji}</span>
                        <span className="text-gray-300">{card.item.value}</span>
                      </span>
                    ))}
                  </div>

                  {/* 시간 + 버튼 */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-gray-600 hidden sm:block">{timeAgo(entry.savedAt)}</span>
                    <button
                      onClick={() => onLoad(entry.cards)}
                      className="p-1.5 rounded-lg text-gray-500 hover:text-cyan-400 hover:bg-cyan-400/10 transition-colors"
                      title="불러오기"
                    >
                      <RotateCcw size={13} />
                    </button>
                    <button
                      onClick={() => onRemove(entry.id)}
                      className="p-1.5 rounded-lg text-gray-600 hover:text-rose-400 hover:bg-rose-400/10 transition-colors"
                      title="삭제"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
