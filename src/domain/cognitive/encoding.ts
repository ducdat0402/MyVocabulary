/**
 * Defines the encoding "score" - how many psychology layers the user has
 * captured for a word. We surface this in the editor so users see immediate,
 * gamified feedback for richer encoding without us shaming them.
 *
 * Layers (each worth 1 point, max 8):
 *  1. Term + IPA (basic identification)
 *  2. Definition (Vietnamese)
 *  3. Personal story (Elaborative + Emotional)
 *  4. Image (Dual Coding)
 *  5. Voice recording (Production)
 *  6. Mnemonic (Method of Loci)
 *  7. Real example sentence (Contextual)
 *  8. Collocations / synonyms (Chunking)
 */

export type EncodingLayers = {
  hasTerm: boolean;
  hasMeaning: boolean;
  hasPersonalStory: boolean;
  hasImage: boolean;
  hasVoice: boolean;
  hasMnemonic: boolean;
  hasContext: boolean;
  hasChunks: boolean;
};

export type EncodingScore = {
  score: number; // 0..8
  total: number; // always 8
  level: 'thin' | 'budding' | 'rich' | 'deep';
  missing: string[]; // human labels for missing layers
};

const LABELS: Record<keyof EncodingLayers, string> = {
  hasTerm: 'Term',
  hasMeaning: 'Vietnamese meaning',
  hasPersonalStory: 'Personal story',
  hasImage: 'Image',
  hasVoice: 'Voice recording',
  hasMnemonic: 'Mnemonic',
  hasContext: 'Real example',
  hasChunks: 'Word family / collocations',
};

export function scoreEncoding(layers: EncodingLayers): EncodingScore {
  const entries = Object.entries(layers) as [keyof EncodingLayers, boolean][];
  const score = entries.filter(([, v]) => v).length;
  const total = entries.length;
  const level: EncodingScore['level'] =
    score <= 2 ? 'thin' : score <= 4 ? 'budding' : score <= 6 ? 'rich' : 'deep';
  const missing = entries.filter(([, v]) => !v).map(([k]) => LABELS[k]);
  return { score, total, level, missing };
}
