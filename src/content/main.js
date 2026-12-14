// Content script: turns a raw Markdown page into the viewer.
import { isMarkdownDocument } from './detect.js';
import { pickSource, readSource } from './source.js';
import { mountViewer } from './viewer.js';
import { renderMermaid } from './mermaid-loader.js';
import { showBlockedImages } from './external-images.js';
import { captureScrollAnchor, restoreScrollAnchor, startLiveReload } from './live-reload.js';
import { bindShortcuts } from './shortcuts.js';
import { loadSettings, onSettingsChanged } from '../shared/settings.js';

const LARGE_FILE = 1_000_000; // chars; larger files are polled less often
const SCROLL_KEY = `mdv-scroll:${location.href.split('#')[0]}`;

/**
 * Local files only. When the service worker can read the file, it is polled and re-rendered on change
 * (reading position kept). Otherwise (e.g. Firefox) a reload button + Shift+R reload the page and the
 * scroll position comes back from sessionStorage.
 */
async function setupReload(viewer, initialText, settings) {
  const article = () => document.querySelector('#mdv-content article');
  const saved = sessionStorage.getItem(SCROLL_KEY);
  if (saved !== null) {
    sessionStorage.removeItem(SCROLL_KEY);
    restoreScrollAnchor(JSON.parse(saved), article());
  }

  const read = () => readSource(location.href);
  const probe = await read();
  if (probe == null) {
    const reload = () => {
      sessionStorage.setItem(SCROLL_KEY, JSON.stringify(captureScrollAnchor(article(), scrollY)));
      location.reload();
    };
    viewer.reloadButton(reload);
    bindShortcuts({ R: reload });
    return;
  }

  let latest = probe;
  if (probe !== initialText) viewer.update(probe);
  const onChange = (text) => {
    latest = text;
    const anchor = captureScrollAnchor(article(), scrollY);
    viewer.update(text);
    restoreScrollAnchor(anchor, article());
  };
  let stop = null;
  const apply = (s) => {
    if (s.liveReload && !stop) {
      stop = startLiveReload(read, onChange, { initial: latest, intervalMs: latest.length > LARGE_FILE ? 3000 : 1000 });
    } else if (!s.liveReload && stop) {
      stop();
      stop = null;
    }
  };
  apply(settings);
  onSettingsChanged(apply);
}

async function main() {
  if (globalThis.__mdvLoaded) return;
  globalThis.__mdvLoaded = true;

  const pre = isMarkdownDocument(document, location.href);
  if (!pre) return;

  const root = document.documentElement;
  root.style.visibility = 'hidden';
  let viewer;
  let settings;
  let source;
  try {
    [settings, source] = await Promise.all([loadSettings(), pickSource(location.href, document.characterSet, pre.textContent)]);
    viewer = await mountViewer(document, source, settings);
    viewer.addEnhancer(showBlockedImages);
    viewer.addEnhancer((article, { theme }) => {
      renderMermaid(article, theme).catch((e) => console.error('[mdv] mermaid failed', e));
    });
    onSettingsChanged((s) => viewer.applySettings(s));
  } catch (e) {
    console.error('[mdv] viewer failed to start', e);
    return;
  } finally {
    root.style.visibility = '';
  }

  if (location.protocol === 'file:') {
    setupReload(viewer, source, settings).catch((e) => console.error('[mdv] live reload unavailable', e));
  }
}

main();
