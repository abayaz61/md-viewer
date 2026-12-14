<div align="center">

<img src="src/icons/icon-128.png" width="96" height="96" alt="MD Viewer icon">

# MD Viewer

**Open a `.md` file in your browser and read it as a document, not as raw text.**

An outline sidebar, light and dark themes, a reading mode, math, diagrams and live reload,<br>
for Chrome, Edge, Brave and every other Chromium browser, plus Firefox.

![Manifest V3](https://img.shields.io/badge/Manifest-V3-1f6feb)
![Chrome | Edge | Brave](https://img.shields.io/badge/Chrome%20%7C%20Edge%20%7C%20Brave-supported-2ea44f)
![Firefox](https://img.shields.io/badge/Firefox-128%2B-ff7139)
![No tracking](https://img.shields.io/badge/data%20collected-none-555)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**English** · [Türkçe](README.tr.md)

</div>

![MD Viewer showing a document in the light theme with the outline sidebar](docs/images/light.png)

## Why

Browsers show local Markdown files as plain text. MD Viewer turns them into a readable page
in the same tab. The address stays the same, so relative images and links keep working, and your
bookmarks and history are untouched.

## Features

| | |
|---|---|
| 🧭 **Outline** | The headings appear as a tree in a sidebar. The section you are reading is highlighted, and clicking a heading jumps to it. On narrow windows the sidebar becomes a slide-over panel. |
| 🌗 **Themes** | System, light and dark. Code highlighting and diagrams follow the theme. |
| 📖 **Reading mode** | A narrow column with slightly larger text and no sidebar. The toolbar slides away as you scroll down. You can set the font (sans or serif), font size, line height and column width. |
| ✍️ **GitHub-flavoured Markdown** | Tables, task lists, strikethrough, autolinks, footnotes and alerts (`> [!NOTE]`, `> [!WARNING]` …). |
| 🧮 **Math** | KaTeX for `$inline$` and `$$block$$` formulas. A broken formula is shown in place; it doesn't break the page. |
| 📊 **Diagrams** | Mermaid flowcharts, sequence diagrams and more. The diagram library loads only for documents that contain a diagram. |
| 💻 **Code** | Syntax highlighting for common languages and a copy button on every block. |
| 🔄 **Live reload** | Save the file in your editor and the page updates without losing your place. |
| 🔗 **Stable anchors** | Heading links match GitHub's, including non-ASCII headings (`#kurulum-ve-çalıştırma`). |
| 🖨️ **Print / PDF** | A clean, light print layout in either theme. |
| 🔒 **Safe by default** | Embedded HTML is sanitized, so scripts in a `.md` file never run. External images can be blocked behind a "Load image" button. |
| 🌍 **Two languages** | The interface is in English or Turkish, following your browser language. |

<table>
  <tr>
    <td width="50%"><img src="docs/images/dark.png" alt="Dark theme with a Mermaid diagram"></td>
    <td width="50%"><img src="docs/images/reading.png" alt="Reading mode with math and a diagram"></td>
  </tr>
  <tr>
    <td align="center"><sub>Dark theme</sub></td>
    <td align="center"><sub>Reading mode</sub></td>
  </tr>
</table>

## Installation

> [!IMPORTANT]
> Browsers do not let extensions read local files until you allow it **once**. The extension shows
> a reminder and a button that opens the right setting.

### Chrome, Edge, Brave, Opera, Vivaldi

1. Download `md-viewer-chromium-<version>.zip` from the
   [Releases](../../releases) page and extract it to a folder you will keep.
2. Open `chrome://extensions` (`edge://extensions` in Edge) and turn on **Developer mode**.
3. Click **Load unpacked** and select the extracted folder.
4. Open the extension's **Details** and turn on **Allow access to file URLs**.
5. Drag any `.md` file into the browser, or open it with <kbd>Ctrl</kbd>+<kbd>O</kbd>.

### Firefox

Firefox installs only signed add-ons permanently. For a quick try, open
`about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and pick `manifest.json`
from the Firefox zip. To sign the add-on for permanent use, see [docs/kurulum.md](docs/kurulum.md#firefox).

Team-wide rollout (a stable extension ID and enterprise policy) is covered in
[docs/kurulum.md](docs/kurulum.md) (Turkish).

## Usage

Open a `.md`, `.markdown`, `.mdown`, `.mkd` or `.mkdn` file. The toolbar on top and the keys below
control the view:

| Key | Action |
|:-:|---|
| <kbd>t</kbd> | Switch theme: System → Light → Dark |
| <kbd>r</kbd> | Turn reading mode on or off |
| <kbd>o</kbd> | Show or hide the outline |
| <kbd>u</kbd> | Show the raw Markdown |
| <kbd>?</kbd> | List the shortcuts |
| <kbd>Esc</kbd> | Close panels |
| <kbd>Shift</kbd>+<kbd>R</kbd> | Reload the file (only where live reload is unavailable, e.g. Firefox) |

Shortcuts are ignored while you type in a field or hold <kbd>Ctrl</kbd>, <kbd>Alt</kbd> or <kbd>⌘</kbd>.

Settings live in the toolbar popup and on the options page. They sync across your browsers through
your browser account.

<details>
<summary>Options page</summary>

![Options page](docs/images/options.png)

</details>

### Markdown on the web

Installing the extension asks only for local file access. To also render plain-text `.md` files
on the web (for example `raw.githubusercontent.com`), turn on **Show .md files on the web too** on
the options page. The browser then asks for website access. Normal HTML pages, such as a
GitHub repository page, are never changed.

## Privacy

MD Viewer runs entirely in your browser. It has no analytics, no remote code and no
servers, and it sends no data anywhere. Every library it uses is bundled inside the extension.

## Browser support

| Browser | Status |
|---|---|
| Chrome, Edge, Brave | ✅ Tested (automated suite on Chromium, plus a smoke test in Edge and Brave) |
| Opera, Vivaldi, Arc | ✅ Same Chromium package |
| Firefox 128+ | ⚠️ Package builds and passes `web-ext lint`; not yet tested in a real Firefox. Live reload is replaced by a reload button. |
| Safari | ❌ Not supported (requires a macOS build) |

## Development

Requirements: Node.js 22 or newer and npm.

```bash
npm install
npx playwright install chromium   # once, for end-to-end tests

npm run build      # dist/chromium and dist/firefox
npm test           # unit tests (Vitest)
npm run e2e        # end-to-end tests in Chromium with the extension loaded (Playwright)
npm run package    # release/md-viewer-{chromium,firefox}-<version>.zip
```

To try a change, run `npm run build` and load `dist/chromium` with **Load unpacked**. Press
**Reload** on `chrome://extensions` after every rebuild.

`npm run e2e` builds a test variant that also matches `http://localhost:41793`, so plain-text and
HTML pages can be served from a local test server. To run the suite against the minified production
build, use `MDV_DIST=chromium npx playwright test`; this covers the `file://` scenarios only.

### How it works

1. A content script runs on `.md` URLs. It does nothing unless the page really is a raw text file:
   the content type must be `text/plain` or `text/markdown`, and the body must hold a single `<pre>`.
2. The text is parsed with markdown-it and its plugins and sanitized with DOMPurify. The viewer then
   replaces the page in place.
3. If the browser guessed the wrong text encoding, the service worker reads the raw bytes again and
   decodes them as UTF-8. Live reload polls the file the same way.
4. Documents larger than 300k characters are split into blocks with `content-visibility: auto`, so
   off-screen content costs nothing. A ~1 MB file opens in under a second.

### Project layout

```
src/
├─ manifest.base.json   shared manifest; the build derives the Chromium and Firefox variants
├─ content/             content script: detection, rendering, viewer UI, live reload
├─ background/sw.js     service worker: local file reads, welcome page, optional web access
├─ shared/              settings, constants, permissions, page localisation
├─ popup/  options/     toolbar popup and options page
├─ styles/              viewer, print and settings UI styles
└─ _locales/            English and Turkish strings
scripts/                build, package, icons, signing key
tests/unit  tests/e2e   Vitest and Playwright suites
examples/               sample documents to try the viewer with
```

## Known limitations

- Allowing access to file URLs is a manual, one-time step in Chromium browsers. No extension can
  turn it on by itself, and enterprise policy can't either.
- Firefox may offer to download some `.md` files instead of displaying them. This is a Firefox
  file-type setting, not something the extension controls.
- Mermaid is large (about 5 MB unpacked), so a document's first diagram takes a moment to appear.

## License

[MIT](LICENSE) © 2026 Abdullah AYAZ

## Acknowledgements

Built on [markdown-it](https://github.com/markdown-it/markdown-it) and its plugins,
[DOMPurify](https://github.com/cure53/DOMPurify), [highlight.js](https://highlightjs.org/),
[KaTeX](https://katex.org/) and [Mermaid](https://mermaid.js.org/).

| Library | License |
|---|---|
| markdown-it, markdown-it-footnote, markdown-it-github-alerts, @vscode/markdown-it-katex | MIT |
| KaTeX, Mermaid | MIT |
| highlight.js | BSD-3-Clause |
| DOMPurify | MPL-2.0 or Apache-2.0 |

License notices for the bundled code are written next to the build output (`*.LEGAL.txt`).
