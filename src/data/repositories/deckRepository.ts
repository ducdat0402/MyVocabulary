import { eq, isNull, desc, and, count } from 'drizzle-orm';

import { db } from '../db/client';
import { decks, words, type Deck, type NewDeck } from '../db/schema';
import { newId } from '@/utils/id';

export type DeckInput = {
  name: string;
  description?: string | null;
  color?: string;
  langFrom?: string;
  langTo?: string;
};

export type DeckWithCount = Deck & { wordCount: number };

export const deckRepository = {
  async list(): Promise<DeckWithCount[]> {
    const rows = await db
      .select({
        deck: decks,
        wordCount: count(words.id),
      })
      .from(decks)
      .leftJoin(
        words,
        and(eq(words.deckId, decks.id), isNull(words.deletedAt)),
      )
      .where(isNull(decks.deletedAt))
      .groupBy(decks.id)
      .orderBy(desc(decks.updatedAt));

    return rows.map((r) => ({ ...r.deck, wordCount: Number(r.wordCount ?? 0) }));
  },

  async getById(id: string): Promise<Deck | null> {
    const [row] = await db.select().from(decks).where(eq(decks.id, id)).limit(1);
    return row ?? null;
  },

  async create(input: DeckInput): Promise<Deck> {
    const now = Date.now();
    const newRow: NewDeck = {
      id: newId(),
      name: input.name.trim(),
      description: input.description?.trim() || null,
      color: input.color ?? '#4F46E5',
      langFrom: input.langFrom ?? 'en',
      langTo: input.langTo ?? 'vi',
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      dirty: true,
    };
    const [row] = await db.insert(decks).values(newRow).returning();
    if (!row) throw new Error('Failed to create deck');
    return row;
  },

  async update(id: string, patch: Partial<DeckInput>): Promise<Deck> {
    const [row] = await db
      .update(decks)
      .set({
        ...(patch.name !== undefined ? { name: patch.name.trim() } : {}),
        ...(patch.description !== undefined ? { description: patch.description?.trim() || null } : {}),
        ...(patch.color !== undefined ? { color: patch.color } : {}),
        ...(patch.langFrom !== undefined ? { langFrom: patch.langFrom } : {}),
        ...(patch.langTo !== undefined ? { langTo: patch.langTo } : {}),
        updatedAt: Date.now(),
        dirty: true,
      })
      .where(eq(decks.id, id))
      .returning();
    if (!row) throw new Error(`Deck not found: ${id}`);
    return row;
  },

  /**
   * Soft-delete: keeps the row + tombstone so Phase 2 sync can propagate the
   * deletion. The deck-detail UI filters `deleted_at IS NULL`.
   */
  async softDelete(id: string): Promise<void> {
    const now = Date.now();
    await db
      .update(decks)
      .set({ deletedAt: now, updatedAt: now, dirty: true })
      .where(eq(decks.id, id));
    // cascade soft-delete words too so list views stay consistent
    await db
      .update(words)
      .set({ deletedAt: now, updatedAt: now, dirty: true })
      .where(eq(words.deckId, id));
  },
};
