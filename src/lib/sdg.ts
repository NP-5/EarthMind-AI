export const SDG_COLORS: Record<number, string> = {
  1: 'hsl(0, 70%, 50%)',
  2: 'hsl(42, 80%, 50%)',
  3: 'hsl(120, 55%, 40%)',
  4: 'hsl(0, 80%, 45%)',
  5: 'hsl(15, 85%, 55%)',
  6: 'hsl(200, 75%, 50%)',
  7: 'hsl(48, 90%, 50%)',
  8: 'hsl(340, 60%, 45%)',
  9: 'hsl(25, 75%, 50%)',
  10: 'hsl(330, 70%, 50%)',
  11: 'hsl(38, 80%, 55%)',
  12: 'hsl(45, 65%, 45%)',
  13: 'hsl(150, 60%, 40%)',
  14: 'hsl(210, 70%, 45%)',
  15: 'hsl(130, 55%, 40%)',
  16: 'hsl(220, 55%, 45%)',
  17: 'hsl(215, 60%, 45%)',
};

export const SDG_ICONS: Record<number, string> = {
  1: '🏠', 2: '🍽️', 3: '❤️', 4: '📚', 5: '⚖️',
  6: '💧', 7: '⚡', 8: '💼', 9: '🏗️', 10: '🤝',
  11: '🏙️', 12: '♻️', 13: '🌍', 14: '🐟', 15: '🌳',
  16: '🕊️', 17: '🤲',
};

export function getSDGColor(num: number): string {
  return SDG_COLORS[num] || 'hsl(0, 0%, 50%)';
}

export function getSDGIcon(num: number): string {
  return SDG_ICONS[num] || '🎯';
}

export function getLevelName(level: number): string {
  if (level <= 2) return 'Beginner';
  if (level <= 5) return 'Explorer';
  if (level <= 10) return 'Changemaker';
  return 'Global Guardian';
}

export function xpForNextLevel(currentLevel: number): number {
  return currentLevel * 200;
}
