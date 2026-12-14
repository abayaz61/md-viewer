const KEY = 'settings';

export const DEFAULT_SETTINGS = Object.freeze({
  theme: 'system',
  tocVisible: true,
  readingMode: false,
  fontFamily: 'sans',
  fontSize: 16,
  lineHeight: 1.6,
  contentWidth: 980,
  readingWidth: 720,
  frontMatter: 'hide',
  liveReload: true,
  blockExternalImages: false,
  enableRemote: false,
});

const ENUMS = {
  theme: ['system', 'light', 'dark'],
  fontFamily: ['sans', 'serif'],
  frontMatter: ['hide', 'table'],
};
const RANGES = {
  fontSize: [12, 28],
  lineHeight: [1.2, 2.2],
  contentWidth: [600, 1600],
  readingWidth: [480, 1000],
};

export function normalizeSettings(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};
  const out = {};
  for (const [key, def] of Object.entries(DEFAULT_SETTINGS)) {
    const v = input[key];
    if (ENUMS[key]) out[key] = ENUMS[key].includes(v) ? v : def;
    else if (RANGES[key]) out[key] = Number.isFinite(v) ? Math.min(RANGES[key][1], Math.max(RANGES[key][0], v)) : def;
    else out[key] = typeof v === 'boolean' ? v : def;
  }
  return out;
}

export async function loadSettings() {
  const stored = await chrome.storage.sync.get(KEY);
  return normalizeSettings(stored[KEY]);
}

export async function saveSettings(patch) {
  const current = await loadSettings();
  await chrome.storage.sync.set({ [KEY]: normalizeSettings({ ...current, ...patch }) });
}

export function onSettingsChanged(cb) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes[KEY]) cb(normalizeSettings(changes[KEY].newValue));
  });
}
