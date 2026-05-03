import { and, desc, eq, isNull, like, or } from 'drizzle-orm';

import { db } from '../db/client';
import { words, type Word, type NewWord } from '../db/schema';
import { newId } from '@/utils/id';

export type WordInput = {
  deckId: string;
  term: string;
  ipa?: string | null;
  partOfSpeech?: string | null;
  definitionEn?: string | null;
  definitionVi?: string | null;
  imageUrl?: string | null;
  audioTtsUrl?: string | null;
  audioUserUrl?: string | null;
  mnemonic?: string | null;
  aiMnemonic?: string | null;
  userStory?: string | null;
  examples?: string[];
  collocations?: string[];
};

export type ListWordsOptions = {
  deckId: string;
  search?: string;
};

const toRow = (input: WordInput, base?: Partial<NewWord>): NewWord => ({
  id: base?.id ?? newId(),
  deckId: input.deckId,
  term: input.term.trim(),
  ipa: input.ipa?.trim() || null,
  partOfSpeech: input.partOfSpeech?.trim() || null,
  definitionEn: input.definitionEn?.trim() || null,
  definitionVi: input.definitionVi?.trim() || null,
  imageUrl: input.imageUrl ?? null,
  audioTtsUrl: input.audioTtsUrl ?? null,
  audioUserUrl: input.audioUserUrl ?? null,
  mnemonic: input.mnemonic?.trim() || null,
  aiMnemonic: input.aiMnemonic ?? null,
  userStory: input.userStory?.trim() || null,
  examplesJson: input.examples?.length ? JSON.stringify(input.examples) : null,
  collocationsJson: input.collocations?.length ? JSON.stringify(input.collocations) : null,
  createdAt: base?.createdAt ?? Date.now(),
  updatedAt: Date.now(),
  deletedAt: null,
  dirty: true,
});

export const wordRepository = {
  async listByDeck({ deckId, search }: ListWordsOptions): Promise<Word[]> {
    const filters = [eq(words.deckId, deckId), isNull(words.deletedAt)];
    if (search && search.trim()) {
      const q = `%${search.trim()}%`;
      const searchFilter = or(
        like(words.term, q),
        like(words.definitionEn, q),
        like(words.definitionVi, q),
      );
      if (searchFilter) filters.push(searchFilter);
    }
    return db
      .select()
      .from(words)
      .where(and(...filters))
      .orderBy(desc(words.updatedAt));
  },

  async getById(id: string): Promise<Word | null> {
    const [row] = await db.select().from(words).where(eq(words.id, id)).limit(1);
    return row ?? null;
  },

  async create(input: WordInput): Promise<Word> {
    const [row] = await db.insert(words).values(toRow(input)).returning();
    if (!row) throw new Error('Failed to create word');
    return row;
  },

  async update(id: string, input: WordInput): Promise<Word> {
    const existing = await this.getById(id);
    if (!existing) throw new Error(`Word not found: ${id}`);
    const next = toRow(input, { id, createdAt: existing.createdAt });
    const { id: _id, createdAt: _ca, ...patch } = next;
    const [row] = await db.update(words).set(patch).where(eq(words.id, id)).returning();
    if (!row) throw new Error(`Word update failed: ${id}`);
    return row;
  },

  async softDelete(id: string): Promise<void> {
    const now = Date.now();
    await db
      .update(words)
      .set({ deletedAt: now, updatedAt: now, dirty: true })
      .where(eq(words.id, id));
  },
};
