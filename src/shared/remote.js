// Optional support for .md files on the web. Installing asks for file:// only; http(s) access is
// requested from the options page and the content script is then registered dynamically.
import { matchPatterns } from './constants.js';

export const REMOTE_ORIGINS = ['http://*/*', 'https://*/*'];
const SCRIPT_ID = 'mdv-remote';

export function hasRemotePermission() {
  return chrome.permissions.contains({ origins: REMOTE_ORIGINS });
}

/** Must be called directly from a click handler (no await before it), or the browser refuses. */
export function requestRemotePermission() {
  return chrome.permissions.request({ origins: REMOTE_ORIGINS });
}

export async function removeRemotePermission() {
  await chrome.permissions.remove({ origins: REMOTE_ORIGINS });
}

/** Registers or unregisters the web content script to match the current permission. Idempotent. */
export async function syncRemoteRegistration() {
  const granted = await hasRemotePermission();
  const registered = (await chrome.scripting.getRegisteredContentScripts({ ids: [SCRIPT_ID] })).length > 0;
  if (granted && !registered) {
    await chrome.scripting.registerContentScripts([
      { id: SCRIPT_ID, matches: matchPatterns(['http', 'https']), js: ['content.js'], runAt: 'document_end' },
    ]);
  } else if (!granted && registered) {
    await chrome.scripting.unregisterContentScripts({ ids: [SCRIPT_ID] });
  }
}
