import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { captureScrollAnchor, restoreScrollAnchor, startLiveReload } from '../../src/content/live-reload.js';

function article(tops) {
  const root = document.createElement('article');
  for (const [id, top] of Object.entries(tops)) {
    const h = document.createElement('h2');
    h.id = id;
    h.getBoundingClientRect = () => ({ top: top - window.scrollY });
    root.append(h);
  }
  document.body.replaceChildren(root);
  return root;
}

describe('scroll anchor', () => {
  beforeEach(() => {
    window.scrollY = 0;
    window.scrollTo = vi.fn((x, y) => { window.scrollY = y; });
  });

  it('captures the last heading above the reading line with the offset into its section', () => {
    window.scrollY = 1000;
    const root = article({ a: 100, b: 900, c: 2000 });
    expect(captureScrollAnchor(root, 1000)).toEqual({ id: 'b', offset: 100, scrollY: 1000 });
  });

  it('captures no heading when scrolled above the first one', () => {
    const root = article({ a: 500 });
    expect(captureScrollAnchor(root, 0)).toEqual({ id: null, offset: 0, scrollY: 0 });
  });

  it('restores relative to the same heading after the content moved', () => {
    const root = article({ a: 100, b: 1200 });
    restoreScrollAnchor({ id: 'b', offset: 100, scrollY: 1000 }, root);
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 1300);
  });

  it('falls back to the absolute position when the heading is gone', () => {
    const root = article({ a: 100 });
    restoreScrollAnchor({ id: 'missing', offset: 100, scrollY: 1000 }, root);
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 1000);
  });
});

describe('startLiveReload', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('calls onChange only when the text differs', async () => {
    const texts = ['v1', 'v1', 'v2', 'v2'];
    const read = vi.fn(async () => texts.shift() ?? 'v2');
    const onChange = vi.fn();
    const stop = startLiveReload(read, onChange, { initial: 'v1', intervalMs: 1000, isVisible: () => true });
    await vi.advanceTimersByTimeAsync(4000);
    stop();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('v2');
  });

  it('does not read while the tab is hidden', async () => {
    const read = vi.fn(async () => 'x');
    const stop = startLiveReload(read, vi.fn(), { initial: 'x', intervalMs: 1000, isVisible: () => false });
    await vi.advanceTimersByTimeAsync(5000);
    stop();
    expect(read).not.toHaveBeenCalled();
  });

  it('ignores failed reads and stops polling after stop()', async () => {
    const read = vi.fn(async () => null);
    const onChange = vi.fn();
    const stop = startLiveReload(read, onChange, { initial: 'x', intervalMs: 1000, isVisible: () => true });
    await vi.advanceTimersByTimeAsync(2000);
    stop();
    const calls = read.mock.calls.length;
    await vi.advanceTimersByTimeAsync(3000);
    expect(onChange).not.toHaveBeenCalled();
    expect(read.mock.calls.length).toBe(calls);
  });
});

describe('startLiveReload — files being rewritten', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('ignores a single empty read (editor truncating before writing)', async () => {
    const texts = ['', 'v2'];
    const onChange = vi.fn();
    const stop = startLiveReload(async () => texts.shift() ?? 'v2', onChange, { initial: 'v1', intervalMs: 1000, isVisible: () => true });
    await vi.advanceTimersByTimeAsync(3000);
    stop();
    expect(onChange.mock.calls).toEqual([['v2']]);
  });

  it('accepts an empty file when it stays empty', async () => {
    const onChange = vi.fn();
    const stop = startLiveReload(async () => '', onChange, { initial: 'v1', intervalMs: 1000, isVisible: () => true });
    await vi.advanceTimersByTimeAsync(3000);
    stop();
    expect(onChange.mock.calls).toEqual([['']]);
  });
});
