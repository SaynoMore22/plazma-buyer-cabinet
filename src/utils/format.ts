/**
 * Format integer kopecks into clean Russian currency string.
 * Exact integer math avoids floating-point rounding drift.
 */
export function formatRubles(kopecks: number): string {
  const wholeRubles = Math.floor(kopecks / 100);
  const remainder = Math.abs(kopecks % 100);
  const formattedWhole = wholeRubles.toLocaleString('ru-RU');
  if (remainder === 0) {
    return `${formattedWhole}\u00A0₽`;
  }
  return `${formattedWhole},${String(remainder).padStart(2, '0')}\u00A0₽`;
}

export function pluralizePositions(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} позиция`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} позиции`;
  return `${count} позиций`;
}
