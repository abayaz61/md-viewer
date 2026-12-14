import { describe, it, expect, beforeEach, vi } from 'vitest';
import { syncRemoteRegistration, REMOTE_ORIGINS } from '../../src/shared/remote.js';
import { matchPatterns } from '../../src/shared/constants.js';

function fakeChrome({ granted, registered }) {
  const state = { granted, registered: registered ? [{ id: 'mdv-remote' }] : [] };
  globalThis.chrome = {
    permissions: { contains: vi.fn(async ({ origins }) => state.granted && origins.every((o) => REMOTE_ORIGINS.includes(o))) },
    scripting: {
      getRegisteredContentScripts: vi.fn(async () => state.registered),
      registerContentScripts: vi.fn(async (scripts) => { state.registered = scripts; }),
      unregisterContentScripts: vi.fn(async () => { state.registered = []; }),
    },
  };
  return state;
}

describe('syncRemoteRegistration', () => {
  it('registers the web content script when permission is granted', async () => {
    fakeChrome({ granted: true, registered: false });
    await syncRemoteRegistration();
    const [scripts] = chrome.scripting.registerContentScripts.mock.calls[0];
    expect(scripts).toEqual([{ id: 'mdv-remote', matches: matchPatterns(['http', 'https']), js: ['content.js'], runAt: 'document_end' }]);
  });
  it('unregisters it when permission was removed', async () => {
    fakeChrome({ granted: false, registered: true });
    await syncRemoteRegistration();
    expect(chrome.scripting.unregisterContentScripts).toHaveBeenCalledWith({ ids: ['mdv-remote'] });
  });
  it('does nothing when already in sync', async () => {
    fakeChrome({ granted: true, registered: true });
    await syncRemoteRegistration();
    fakeChrome({ granted: false, registered: false });
    await syncRemoteRegistration();
    expect(chrome.scripting.registerContentScripts).not.toHaveBeenCalled();
    expect(chrome.scripting.unregisterContentScripts).not.toHaveBeenCalled();
  });
  it('asks only for http and https origins', () => {
    expect(REMOTE_ORIGINS).toEqual(['http://*/*', 'https://*/*']);
  });
});
