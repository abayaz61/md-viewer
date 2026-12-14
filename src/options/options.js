import { loadSettings, saveSettings, onSettingsChanged } from '../shared/settings.js';
import { localizePage, fileAccessAllowed, openExtensionDetails, browserFamily } from '../shared/page-i18n.js';
import { hasRemotePermission, requestRemotePermission, removeRemotePermission, syncRemoteRegistration } from '../shared/remote.js';

const msg = (key) => chrome.i18n.getMessage(key) || key;
const controls = [...document.querySelectorAll('[data-setting]')];

function valueOf(el) {
  if (el.type === 'checkbox') return el.checked;
  if (el.type === 'range' || el.type === 'number') return Number(el.value);
  return el.value;
}

function showOutput(el) {
  const out = document.querySelector(`output[for="${el.id}"]`);
  if (out) out.textContent = `${el.value}${out.dataset.unit ? ` ${out.dataset.unit}` : ''}`;
}

function fill(settings) {
  for (const el of controls) {
    const v = settings[el.dataset.setting];
    if (el.type === 'checkbox') el.checked = v;
    else el.value = String(v);
    showOutput(el);
  }
}

const save = (el) => saveSettings({ [el.dataset.setting]: valueOf(el) }).catch((e) => console.error('[mdv] save failed', e));
// storage.sync allows only a limited number of writes per minute: while a slider is dragged, save at most
// every 300 ms; releasing it saves the final value at once.
const pending = new Map();
for (const el of controls) {
  if (el.type === 'range') {
    el.addEventListener('input', () => {
      showOutput(el);
      clearTimeout(pending.get(el));
      pending.set(el, setTimeout(() => {
        pending.delete(el);
        save(el);
      }, 300));
    });
  }
  el.addEventListener('change', () => {
    showOutput(el);
    clearTimeout(pending.get(el));
    pending.delete(el);
    save(el);
  });
}

async function showFileAccess() {
  const box = document.getElementById('file-access');
  const allowed = await fileAccessAllowed();
  box.dataset.state = allowed ? 'granted' : 'denied';
  document.getElementById('file-access-title').textContent = msg(allowed ? 'fileAccessOn' : 'fileAccessOff');
  document.getElementById('file-access-hint').textContent = allowed ? '' : msg(browserFamily() === 'edge' ? 'fileAccessHowEdge' : 'fileAccessHow');
  document.getElementById('open-details').hidden = allowed || browserFamily() === 'firefox';
}

async function initRemote() {
  const toggle = document.getElementById('enableRemote');
  toggle.checked = await hasRemotePermission();
  toggle.addEventListener('change', () => {
    if (toggle.checked) {
      // permissions.request must run inside the click's user gesture: no await before it.
      requestRemotePermission().then(async (granted) => {
        toggle.checked = granted;
        await syncRemoteRegistration();
        await saveSettings({ enableRemote: granted });
      });
    } else {
      removeRemotePermission().then(async () => {
        await syncRemoteRegistration();
        await saveSettings({ enableRemote: false });
      });
    }
  });
}

localizePage();
document.getElementById('version').textContent = `v${chrome.runtime.getManifest().version}`;
// The first-install guide shows once; dropping the query keeps it from coming back on reload.
const welcome = new URLSearchParams(location.search).get('welcome') === '1';
document.getElementById('welcome').hidden = !welcome;
if (welcome) history.replaceState(null, '', location.pathname);
document.getElementById('open-details').addEventListener('click', openExtensionDetails);
fill(await loadSettings());
onSettingsChanged(fill);
await Promise.all([showFileAccess(), initRemote()]);
