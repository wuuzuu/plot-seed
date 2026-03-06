import { useState, useCallback } from 'react';
import { categories } from '../data/characterData';
import type { GeneratedCard, CategoryKey, Genre, AttributeItem } from '../types';

function pickRandom<T extends AttributeItem>(arr: T[], genre: Genre): T {
  const filtered = arr.filter(item => !item.genre || item.genre.includes(genre));
  const pool = filtered.length > 0 ? filtered : arr;
  return pool[Math.floor(Math.random() * pool.length)];
}

function buildCard(category: (typeof categories)[number], genre: Genre): GeneratedCard {
  return {
    categoryKey: category.key,
    categoryLabel: category.label,
    categoryEmoji: category.emoji,
    categoryColor: category.color,
    item: pickRandom(category.items, genre),
    isLocked: false,
  };
}

const URL_KEYS: Record<CategoryKey, string> = {
  gender: 'g', appearance: 'a', personality: 'p', rank: 'r', secret: 's', ability: 'ab', goal: 'go',
};

function buildCardsFromParams(): GeneratedCard[] | null {
  const params = new URLSearchParams(window.location.search);
  const result: GeneratedCard[] = [];
  for (const cat of categories) {
    const itemId = params.get(URL_KEYS[cat.key]);
    if (!itemId) return null;
    const item = cat.items.find(i => i.id === itemId);
    if (!item) return null;
    result.push({
      categoryKey: cat.key,
      categoryLabel: cat.label,
      categoryEmoji: cat.emoji,
      categoryColor: cat.color,
      item,
      isLocked: false,
    });
  }
  return result;
}

export function useCharacterGenerator() {
  const [cards, setCards] = useState<GeneratedCard[]>(() => buildCardsFromParams() ?? []);
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(() => buildCardsFromParams() !== null);
  const [rerollingKey, setRerollingKey] = useState<CategoryKey | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<Genre>('fantasy');

  const setGenre = useCallback((genre: Genre) => {
    setSelectedGenre(genre);
    setCards([]);
    setHasGenerated(false);
  }, []);

  const generate = useCallback(async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setHasGenerated(true);

    setCards(prev => {
      if (prev.length === 0) {
        return categories.map(cat => buildCard(cat, selectedGenre));
      }
      return prev.map(card => {
        if (card.isLocked) return card;
        const category = categories.find(c => c.key === card.categoryKey)!;
        return { ...buildCard(category, selectedGenre), isLocked: false };
      });
    });

    await new Promise(res => setTimeout(res, 1300));
    setIsGenerating(false);
  }, [isGenerating, selectedGenre]);

  const toggleLock = useCallback((categoryKey: CategoryKey) => {
    setCards(prev =>
      prev.map(card =>
        card.categoryKey === categoryKey ? { ...card, isLocked: !card.isLocked } : card
      )
    );
  }, []);

  const rerollCard = useCallback((categoryKey: CategoryKey) => {
    const category = categories.find(c => c.key === categoryKey)!;
    setRerollingKey(categoryKey);
    setCards(prev =>
      prev.map(card =>
        card.categoryKey === categoryKey
          ? { ...buildCard(category, selectedGenre), isLocked: false }
          : card
      )
    );
    setTimeout(() => setRerollingKey(null), 800);
  }, [selectedGenre]);

  const copyText = useCallback(async () => {
    if (cards.length === 0) return;
    const text = cards.map(c => `${c.categoryEmoji} ${c.categoryLabel}: ${c.item.value}`).join('\n');
    await navigator.clipboard.writeText(text);
  }, [cards]);

  const getShareUrl = useCallback((): string => {
    if (cards.length === 0) return '';
    const params = new URLSearchParams();
    cards.forEach(card => params.set(URL_KEYS[card.categoryKey], card.item.id));
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  }, [cards]);

  const loadCards = useCallback((loaded: GeneratedCard[]) => {
    setCards(loaded.map(c => ({ ...c, isLocked: false })));
    setHasGenerated(true);
  }, []);

  const lockedCount = cards.filter(c => c.isLocked).length;

  return {
    cards, isGenerating, hasGenerated, rerollingKey, selectedGenre,
    generate, toggleLock, rerollCard, copyText, getShareUrl, loadCards, setGenre, lockedCount,
  };
}
