import { loadSettings, saveSettings, onSettingsChanged } from '../shared/settings.js';
import { localizePage, fileAccessAllowed, openExtensionDetails, browserFamily } from '../shared/page-i18n.js';

const msg = (key) => chrome.i18n.getMessage(key) || key;
const themeButtons = [...document.querySelectorAll('[data-theme-choice]')];
const toggles = [...document.querySelectorAll('[data-setting]')];

function fill(settings) {
  for (const b of themeButtons) b.setAttribute('aria-pressed', String(b.dataset.themeChoice === settings.theme));
  for (const t of toggles) t.checked = settings[t.dataset.setting];
}

for (const b of themeButtons) {
  b.addEventListener('click', async () => {
    fill({ ...(await loadSettings()), theme: b.dataset.themeChoice });
    await saveSettings({ theme: b.dataset.themeChoice });
  });
}
for (const t of toggles) {
  t.addEventListener('change', () => saveSettings({ [t.dataset.setting]: t.checked }));
}

localizePage();
document.getElementById('all-settings').addEventListener('click', () => chrome.runtime.openOptionsPage());
document.getElementById('open-details').addEventListener('click', openExtensionDetails);

const allowed = await fileAccessAllowed();
const box = document.getElementById('file-access');
box.dataset.state = allowed ? 'granted' : 'denied';
document.getElementById('file-access-title').textContent = msg(allowed ? 'fileAccessOn' : 'fileAccessOff');
document.getElementById('file-access-hint').textContent = allowed ? msg('fileAccessOnHint') : msg(browserFamily() === 'edge' ? 'fileAccessHowEdge' : 'fileAccessHow');
document.getElementById('open-details').hidden = allowed || browserFamily() === 'firefox';

fill(await loadSettings());
onSettingsChanged(fill);
