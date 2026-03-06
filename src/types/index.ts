export type CategoryKey = 'gender' | 'appearance' | 'personality' | 'rank' | 'secret' | 'ability' | 'goal';

export type Genre = 'fantasy' | 'modern' | 'school' | 'regression';

export interface AttributeItem {
  id: string;
  value: string;
  description?: string;
  genre?: Genre[];
}

export interface Category {
  key: CategoryKey;
  label: string;
  emoji: string;
  color: string;
  items: AttributeItem[];
}

export interface GeneratedCard {
  categoryKey: CategoryKey;
  categoryLabel: string;
  categoryEmoji: string;
  categoryColor: string;
  item: AttributeItem;
  isLocked: boolean;
}

export interface SavedCharacter {
  id: string;
  savedAt: number;
  cards: GeneratedCard[];
}
