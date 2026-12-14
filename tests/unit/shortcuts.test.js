import { describe, it, expect, vi } from 'vitest';
import { bindShortcuts } from '../../src/content/shortcuts.js';

const press = (key, init = {}) => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }));

describe('bindShortcuts', () => {
  it('lets a later Shift+R binding win over an earlier plain r binding', () => {
    const reading = vi.fn();
    const reload = vi.fn();
    bindShortcuts({ r: reading });
    bindShortcuts({ R: reload });
    press('R', { shiftKey: true });
    expect(reload).toHaveBeenCalledTimes(1);
    expect(reading).not.toHaveBeenCalled();
  });
  it('treats Caps Lock letters (no Shift) like lower case', () => {
    const theme = vi.fn();
    bindShortcuts({ t: theme });
    press('T');
    expect(theme).toHaveBeenCalledTimes(1);
  });
  it('ignores keys typed into inputs and keys with Ctrl', () => {
    const fn = vi.fn();
    bindShortcuts({ u: fn });
    const input = document.createElement('input');
    document.body.append(input);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'u', bubbles: true }));
    press('u', { ctrlKey: true });
    expect(fn).not.toHaveBeenCalled();
  });
});
