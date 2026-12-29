// One scale, five bands, applied identically wherever a value_score renders.
// 9.0+ exceptional (blue), 8.0+ great (green), 7.0+ good (gold),
// 6.5+ average (orange), below 6.5 poor (accent red). All colors are design tokens.
export function valueScoreColor(score: number | null | undefined): string {
  if (score == null) return 'var(--text-3)'
  if (score >= 9.0) return 'var(--blue)'
  if (score >= 8.0) return 'var(--green)'
  if (score >= 7.0) return 'var(--tier-ultra)'
  if (score >= 6.5) return 'var(--orange)'
  return 'var(--accent)'
}
