import { describe, it, expect } from 'vitest';
import { createSlugger } from '../../src/content/slug.js';

describe('createSlugger', () => {
  const slug = (t) => createSlugger().slug(t);

  it('keeps Turkish letters and joins words with hyphens', () => {
    expect(slug('Kurulum ve Çalıştırma')).toBe('kurulum-ve-çalıştırma');
  });
  it('drops punctuation', () => {
    expect(slug('Hello, World!')).toBe('hello-world');
  });
  it('keeps one hyphen per removed-symbol space like GitHub', () => {
    expect(slug('C# / .NET')).toBe('c--net');
  });
  it('suffixes duplicates within one document', () => {
    const s = createSlugger();
    expect([s.slug('API'), s.slug('API'), s.slug('API')]).toEqual(['api', 'api-1', 'api-2']);
  });
  it('trims surrounding whitespace', () => {
    expect(slug('  Boşluklu  ')).toBe('boşluklu');
  });
  it('removes emoji but keeps the separating space as a hyphen', () => {
    expect(slug('🚀 Başla')).toBe('-başla');
  });
  it('reset() forgets earlier slugs', () => {
    const s = createSlugger();
    s.slug('a');
    s.reset();
    expect(s.slug('a')).toBe('a');
  });
});
