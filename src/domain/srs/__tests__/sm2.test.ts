import { DAY_MS, DEFAULT_EASE, MIN_EASE, fresh, review } from '../sm2';

describe('SM-2', () => {
  it('first perfect review schedules 1 day later', () => {
    const r = review(fresh(), 5, 0);
    expect(r.state.repetitions).toBe(1);
    expect(r.state.intervalDays).toBe(1);
    expect(r.nextDueAt).toBe(DAY_MS);
  });

  it('second perfect review schedules 6 days later', () => {
    const r1 = review(fresh(), 5, 0);
    const r2 = review(r1.state, 5, r1.nextDueAt);
    expect(r2.state.repetitions).toBe(2);
    expect(r2.state.intervalDays).toBe(6);
  });

  it('grows interval by ease after the second repetition', () => {
    const a = review(fresh(), 5, 0);
    const b = review(a.state, 5, a.nextDueAt);
    const c = review(b.state, 5, b.nextDueAt);
    // intervalDays = round(6 * ease) where ease >= default after 3 perfect calls.
    expect(c.state.intervalDays).toBeGreaterThanOrEqual(15);
    expect(c.state.repetitions).toBe(3);
  });

  it('failure resets repetitions and pushes interval to 1', () => {
    const a = review(fresh(), 5, 0);
    const b = review(a.state, 5, a.nextDueAt);
    const fail = review(b.state, 1, b.nextDueAt);
    expect(fail.state.repetitions).toBe(0);
    expect(fail.state.intervalDays).toBe(1);
  });

  it('ease never drops below MIN_EASE', () => {
    let s = fresh();
    for (let i = 0; i < 10; i++) s = review(s, 0, 0).state;
    expect(s.ease).toBeGreaterThanOrEqual(MIN_EASE);
  });

  it('ease decreases on q=3 (correct but hard)', () => {
    const r = review({ ease: DEFAULT_EASE, intervalDays: 0, repetitions: 0 }, 3, 0);
    expect(r.state.ease).toBeLessThan(DEFAULT_EASE);
  });

  it('ease grows on q=5 (perfect)', () => {
    const r = review({ ease: DEFAULT_EASE, intervalDays: 0, repetitions: 0 }, 5, 0);
    expect(r.state.ease).toBeGreaterThan(DEFAULT_EASE);
  });
});
