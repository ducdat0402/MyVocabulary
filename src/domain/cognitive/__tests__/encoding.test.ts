import { scoreEncoding } from '../encoding';

describe('scoreEncoding', () => {
  it('reports thin level when only term is set', () => {
    const r = scoreEncoding({
      hasTerm: true,
      hasMeaning: false,
      hasPersonalStory: false,
      hasImage: false,
      hasVoice: false,
      hasMnemonic: false,
      hasContext: false,
      hasChunks: false,
    });
    expect(r.score).toBe(1);
    expect(r.total).toBe(8);
    expect(r.level).toBe('thin');
    expect(r.missing).toContain('Vietnamese meaning');
  });

  it('reports deep level when 7+ layers are present', () => {
    const r = scoreEncoding({
      hasTerm: true,
      hasMeaning: true,
      hasPersonalStory: true,
      hasImage: true,
      hasVoice: true,
      hasMnemonic: true,
      hasContext: true,
      hasChunks: false,
    });
    expect(r.score).toBe(7);
    expect(r.level).toBe('deep');
  });

  it('reports rich level for 5-6 layers', () => {
    const r = scoreEncoding({
      hasTerm: true,
      hasMeaning: true,
      hasPersonalStory: true,
      hasImage: true,
      hasVoice: true,
      hasMnemonic: false,
      hasContext: false,
      hasChunks: false,
    });
    expect(r.level).toBe('rich');
  });
});
