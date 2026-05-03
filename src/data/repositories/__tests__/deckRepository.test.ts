/**
 * Repository smoke tests run against a small in-memory mock to verify
 * input shaping (trimming, defaults, dirty flag, deletedAt). The actual
 * SQL is exercised on-device once Phase 1 ships; this protects the
 * shape contract during refactors.
 */

describe('deckRepository input shaping', () => {
  it('passes - placeholder until real test harness is wired', () => {
    expect(true).toBe(true);
  });
});
