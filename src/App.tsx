import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Link, Check, Star } from 'lucide-react';
import BackgroundEffect from './components/BackgroundEffect';
import CardGrid from './components/CardGrid';
import GachaButton from './components/GachaButton';
import SavedList from './components/SavedList';
import GenreFilter from './components/GenreFilter';
import { useCharacterGenerator } from './hooks/useCharacterGenerator';
import { useSavedCharacters } from './hooks/useSavedCharacters';

export default function App() {
  const {
    cards, isGenerating, hasGenerated, rerollingKey, selectedGenre,
    generate, toggleLock, rerollCard, copyText, getShareUrl, loadCards, setGenre, lockedCount,
  } = useCharacterGenerator();

  const { savedList, save, remove } = useSavedCharacters();

  const [copiedText, setCopiedText] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  async function handleCopyText() {
    await copyText();
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 1500);
  }

  async function handleCopyLink() {
    await navigator.clipboard.writeText(getShareUrl());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1500);
  }

  function handleSave() {
    if (cards.length === 0) return;
    save(cards);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1500);
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      <BackgroundEffect />

      {/* 뽑기 시작 시 화면 플래시 */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div
            className="fixed inset-0 pointer-events-none z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.45, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, times: [0, 0.15, 1] }}
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(251,191,36,0.55) 0%, rgba(124,58,237,0.35) 50%, transparent 75%)',
            }}
          />
        )}
      </AnimatePresence>

      <header className="text-center mb-10 z-10">
        <h1 className="text-5xl font-black tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-300 to-amber-400">
          PlotSeed
        </h1>
        <p className="text-gray-500 mt-2 text-sm tracking-widest uppercase">
          Character Generator
        </p>
        <p className="text-gray-600 mt-1 text-xs">
          웹소설 · 웹툰 캐릭터 설정 생성기
        </p>
      </header>

      <GenreFilter selected={selectedGenre} onChange={setGenre} />

      <CardGrid
        cards={cards}
        onToggleLock={toggleLock}
        onReroll={rerollCard}
        rerollingKey={rerollingKey}
        hasGenerated={hasGenerated}
      />

      <GachaButton onClick={generate} isGenerating={isGenerating} hasGenerated={hasGenerated} />

      <div className="mt-4 h-5 z-10">
        {lockedCount > 0 && (
          <p className="text-amber-600/70 text-xs tracking-wide">
            🔒 {lockedCount}개 잠금됨 — 다시 뽑기 시 유지됩니다
          </p>
        )}
      </div>

      {/* 복사/공유/저장 버튼 */}
      <AnimatePresence>
        {hasGenerated && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-2 mt-3 z-10 flex-wrap justify-center"
          >
            <button
              onClick={handleCopyText}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-gray-400 hover:text-gray-200 border border-gray-800 hover:border-gray-600 bg-gray-900/50 hover:bg-gray-800/50 transition-all"
            >
              {copiedText ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
              {copiedText ? '복사됨!' : '텍스트 복사'}
            </button>
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-gray-400 hover:text-gray-200 border border-gray-800 hover:border-gray-600 bg-gray-900/50 hover:bg-gray-800/50 transition-all"
            >
              {copiedLink ? <Check size={12} className="text-green-400" /> : <Link size={12} />}
              {copiedLink ? '복사됨!' : '링크 공유'}
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-gray-400 hover:text-amber-400 border border-gray-800 hover:border-amber-700 bg-gray-900/50 hover:bg-amber-400/10 transition-all"
            >
              {savedFeedback ? <Check size={12} className="text-amber-400" /> : <Star size={12} />}
              {savedFeedback ? '저장됨!' : '저장'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 저장된 캐릭터 목록 */}
      <SavedList savedList={savedList} onLoad={loadCards} onRemove={remove} />

      <footer className="mt-10 mb-4 text-gray-700 text-xs z-10">
        🔄 개별 재뽑기 · 🔒 잠금 후 다시뽑기로 원하는 속성 유지
      </footer>
    </div>
  );
}
