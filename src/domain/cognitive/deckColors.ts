/**
 * Curated deck color palette — hex codes tuned for Material You (M3) light surfaces.
 * Picked to be distinguishable on a small list and emotionally varied (warm,
 * cool, neutral) so users can color-code by mood/topic.
 */
export const DECK_COLORS = [
  '#4F46E5', // indigo
  '#0EA5E9', // sky
  '#10B981', // emerald
  '#F59E0B', // amber
  '#EF4444', // red
  '#EC4899', // pink
  '#8B5CF6', // violet
  '#14B8A6', // teal
  '#64748B', // slate
] as const;

export type DeckColor = (typeof DECK_COLORS)[number];
