/** Fills [data-i18n] text and [data-i18n-title] tooltips of an extension page from _locales. */
export function localizePage(root = document) {
  document.documentElement.lang = chrome.i18n.getUILanguage();
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = chrome.i18n.getMessage(el.dataset.i18n) || el.dataset.i18n;
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = chrome.i18n.getMessage(el.dataset.i18nTitle) || el.dataset.i18nTitle;
  });
}

/** Browser family for wording and links: 'edge', 'firefox' or 'chromium'. */
export function browserFamily() {
  if (navigator.userAgent.includes('Firefox/')) return 'firefox';
  const brands = navigator.userAgentData?.brands?.map((b) => b.brand) ?? [];
  if (brands.some((b) => b.includes('Edge'))) return 'edge';
  return 'chromium';
}

/** Whether content scripts may run on file:// pages. Firefox has no such switch. */
export async function fileAccessAllowed() {
  if (browserFamily() === 'firefox') return true;
  return chrome.extension.isAllowedFileSchemeAccess();
}

export function openExtensionDetails() {
  const scheme = browserFamily() === 'edge' ? 'edge' : 'chrome';
  return chrome.tabs.create({ url: `${scheme}://extensions/?id=${chrome.runtime.id}` });
}
