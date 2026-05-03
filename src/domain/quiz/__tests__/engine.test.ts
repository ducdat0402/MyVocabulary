import { buildSession, gradeTyping } from '../engine';
import type { Word } from '@/data/db/schema';

const word = (over: Partial<Word>): Word => ({
  id: over.id ?? 'w-' + Math.random(),
  deckId: 'd1',
  userId: null,
  term: 'ephemeral',
  ipa: 'ɪˈfemərəl',
  partOfSpeech: 'adj',
  definitionEn: 'Lasting a short time',
  definitionVi: 'Tồn tại ngắn ngủi',
  imageUrl: null,
  audioTtsUrl: null,
  audioUserUrl: null,
  mnemonic: null,
  aiMnemonic: null,
  userStory: 'The fireworks felt ephemeral - gone before I could film them.',
  examplesJson: JSON.stringify(['The ephemeral nature of fame surprised her.']),
  collocationsJson: null,
  createdAt: 0,
  updatedAt: 0,
  deletedAt: null,
  dirty: true,
  ...over,
});

describe('quiz engine', () => {
  it('builds a session that interleaves words', () => {
    const words = [
      word({ id: 'a', term: 'alpha', definitionEn: 'first', userStory: 'My alpha test was a pain.' }),
      word({ id: 'b', term: 'beta', definitionEn: 'second', userStory: 'I joined the beta of the app.' }),
      word({ id: 'c', term: 'gamma', definitionEn: 'third', userStory: 'Gamma rays scared us.' }),
    ];
    const session = buildSession(words, { size: 6, seed: 42 });
    expect(session.questions.length).toBeGreaterThan(0);
    expect(session.questions.length).toBeLessThanOrEqual(6);
    // No two consecutive questions reference the same word.
    for (let i = 1; i < session.questions.length; i++) {
      expect(session.questions[i]!.wordId).not.toBe(session.questions[i - 1]!.wordId);
    }
  });

  it('honours mode allow-list', () => {
    const w = word({});
    const session = buildSession([w], { modes: ['type_from_definition'], size: 3, seed: 1 });
    for (const q of session.questions) {
      expect(q.mode).toBe('type_from_definition');
    }
  });

  it('grades typing with case and trailing punctuation tolerance', () => {
    const q = {
      id: 'q1',
      wordId: 'w1',
      answer: 'ephemeral',
      mode: 'type_from_definition' as const,
      prompt: '...',
    };
    expect(gradeTyping(q, 'Ephemeral.').correct).toBe(true);
    expect(gradeTyping(q, 'ephemeral').quality).toBe(5);
    expect(gradeTyping(q, 'ephemerl').correct).toBe(true); // edit distance 1
    expect(gradeTyping(q, 'ephem').correct).toBe(false);
  });
});
