import { db } from '../db/client';
import { reviewLogs, words, type NewReviewLog, type Word } from '../db/schema';
import { newId } from '@/utils/id';
import { eq, isNull, asc, and } from 'drizzle-orm';

export type AppendReviewInput = {
  wordId: string;
  quality: number;
  ease: number;
  intervalDays: number;
  repetitions: number;
  scheduledFor: number;
  quizType?: string;
};

export const reviewLogRepository = {
  async append(input: AppendReviewInput): Promise<void> {
    const row: NewReviewLog = {
      id: newId(),
      wordId: input.wordId,
      userId: null,
      quality: input.quality,
      ease: input.ease,
      intervalDays: input.intervalDays,
      repetitions: input.repetitions,
      scheduledFor: input.scheduledFor,
      reviewedAt: Date.now(),
      quizType: input.quizType ?? null,
      dirty: true,
    };
    await db.insert(reviewLogs).values(row);
  },

  /**
   * Fetch words eligible for an ad-hoc study session. Phase 5 will replace
   * this with a true SRS-due-words query - for now we just pull all live words
   * (newest first) so users have something to practice against.
   */
  async pickStudyPool(deckId?: string, limit = 30): Promise<Word[]> {
    const filters = [isNull(words.deletedAt)];
    if (deckId) filters.push(eq(words.deckId, deckId));
    return db
      .select()
      .from(words)
      .where(and(...filters))
      .orderBy(asc(words.updatedAt))
      .limit(limit);
  },
};
