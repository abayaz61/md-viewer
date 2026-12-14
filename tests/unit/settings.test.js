import { describe, it, expect, beforeEach } from 'vitest';
import { DEFAULT_SETTINGS, normalizeSettings, loadSettings, saveSettings, onSettingsChanged } from '../../src/shared/settings.js';

describe('normalizeSettings', () => {
  it('returns defaults for undefined', () => {
    expect(normalizeSettings(undefined)).toEqual(DEFAULT_SETTINGS);
  });
  it('matches the spec defaults', () => {
    expect(DEFAULT_SETTINGS).toEqual({
      theme: 'system', tocVisible: true, readingMode: false, fontFamily: 'sans', fontSize: 16, lineHeight: 1.6,
      contentWidth: 980, readingWidth: 720, frontMatter: 'hide', liveReload: true, blockExternalImages: false, enableRemote: false,
    });
  });
  it('replaces invalid enum values with defaults', () => {
    expect(normalizeSettings({ theme: 'mor', fontFamily: 1 }).theme).toBe('system');
  });
  it('clamps numbers into range', () => {
    const s = normalizeSettings({ fontSize: 99, lineHeight: 0.5, contentWidth: 5000, readingWidth: 100 });
    expect([s.fontSize, s.lineHeight, s.contentWidth, s.readingWidth]).toEqual([28, 1.2, 1600, 480]);
  });
  it('drops unknown keys and keeps valid partial values', () => {
    const s = normalizeSettings({ foo: 1, readingMode: true });
    expect(s).not.toHaveProperty('foo');
    expect(s.readingMode).toBe(true);
    expect(s.theme).toBe('system');
  });
  it('replaces non-boolean flags with defaults', () => {
    expect(normalizeSettings({ tocVisible: 'yes' }).tocVisible).toBe(true);
  });
});

describe('storage round trip', () => {
  let store;
  let listeners;
  beforeEach(() => {
    store = {};
    listeners = [];
    globalThis.chrome = {
      storage: {
        sync: {
          get: async (key) => (key === null ? { ...store } : { [key]: store[key] }),
          set: async (obj) => {
            const changes = {};
            for (const [k, v] of Object.entries(obj)) {
              changes[k] = { oldValue: store[k], newValue: v };
              store[k] = v;
            }
            listeners.forEach((l) => l(changes, 'sync'));
          },
        },
        onChanged: { addListener: (l) => listeners.push(l) },
      },
    };
  });

  it('saves a patch and loads it back normalized', async () => {
    await saveSettings({ theme: 'dark', fontSize: 40 });
    const s = await loadSettings();
    expect(s.theme).toBe('dark');
    expect(s.fontSize).toBe(28);
  });
  it('notifies listeners with the full normalized settings', async () => {
    let got;
    onSettingsChanged((s) => { got = s; });
    await saveSettings({ readingMode: true });
    expect(got.readingMode).toBe(true);
    expect(got.theme).toBe('system');
  });
});
