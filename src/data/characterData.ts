import type { Category } from '../types';
import type { AttributeItem } from '../types';
import genderItems from './json/gender.json';
import appearanceItems from './json/appearance.json';
import personalityItems from './json/personality.json';
import rankItems from './json/rank.json';
import secretItems from './json/secret.json';
import abilityItems from './json/ability.json';
import goalItems from './json/goal.json';

export const categories: Category[] = [
  { key: 'gender',      label: '성별', emoji: '⚧',  color: 'cyan',    items: genderItems as AttributeItem[] },
  { key: 'appearance',  label: '외모', emoji: '✨',  color: 'amber',   items: appearanceItems as AttributeItem[] },
  { key: 'personality', label: '성격', emoji: '🎭',  color: 'purple',  items: personalityItems as AttributeItem[] },
  { key: 'rank',        label: '직위', emoji: '👑',  color: 'yellow',  items: rankItems as AttributeItem[] },
  { key: 'secret',      label: '비밀', emoji: '🔮',  color: 'rose',    items: secretItems as AttributeItem[] },
  { key: 'ability',     label: '능력', emoji: '⚡',  color: 'blue',    items: abilityItems as AttributeItem[] },
  { key: 'goal',        label: '목표', emoji: '🎯',  color: 'emerald', items: goalItems as AttributeItem[] },
];
