import { useState, useCallback } from 'react';
import type { GeneratedCard, SavedCharacter } from '../types';

const STORAGE_KEY = 'plotseed_saved';

function loadFromStorage(): SavedCharacter[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedCharacter[]) : [];
  } catch {
    return [];
  }
}

export function useSavedCharacters() {
  const [savedList, setSavedList] = useState<SavedCharacter[]>(() => loadFromStorage());

  const save = useCallback((cards: GeneratedCard[]) => {
    const entry: SavedCharacter = { id: Date.now().toString(), savedAt: Date.now(), cards };
    setSavedList(prev => {
      const updated = [entry, ...prev];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setSavedList(prev => {
      const updated = prev.filter(c => c.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  return { savedList, save, remove };
}
