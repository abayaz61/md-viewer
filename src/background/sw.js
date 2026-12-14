// Service worker: reads local files for content scripts, opens the options page, keeps the optional
// web content script in step with its permission. Keeps no state in variables; it may stop at any time.
import { syncRemoteRegistration } from '../shared/remote.js';

const stripHash = (u) => u.split('#')[0];
const sync = () => syncRemoteRegistration().catch((e) => console.error('[mdv] remote registration', e));

chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') chrome.tabs.create({ url: chrome.runtime.getURL('options/options.html?welcome=1') });
  sync();
});
chrome.runtime.onStartup.addListener(sync);
chrome.permissions.onAdded.addListener(sync);
chrome.permissions.onRemoved.addListener(sync);

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === 'mdv:read') {
    // Only the tab's own file may be read, and only file: URLs.
    if (!msg.url?.startsWith('file:') || !sender.url || stripHash(sender.url) !== stripHash(msg.url)) {
      sendResponse({ ok: false, error: 'forbidden' });
      return false;
    }
    (async () => {
      try {
        const res = await fetch(stripHash(msg.url), { cache: 'no-store' });
        const text = new TextDecoder('utf-8').decode(await res.arrayBuffer());
        sendResponse({ ok: true, text });
      } catch (e) {
        sendResponse({ ok: false, error: String(e?.message ?? e) });
      }
    })();
    return true;
  }
  if (msg?.type === 'mdv:openOptions') {
    chrome.runtime.openOptionsPage();
  }
  return false;
});
