// Static 16px outline icons (trusted markup, never built from document content).
const svg = (body) => `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const ICONS = {
  toc: svg('<path d="M2 3.5h12M5 8h9M5 12.5h9M2 8h.01M2 12.5h.01"/>'),
  system: svg('<rect x="1.75" y="2.75" width="12.5" height="8.5" rx="1.25"/><path d="M5.5 14h5M8 11.25V14"/>'),
  light: svg('<circle cx="8" cy="8" r="3"/><path d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3.05 3.05l1.06 1.06M11.89 11.89l1.06 1.06M3.05 12.95l1.06-1.06M11.89 4.11l1.06-1.06"/>'),
  dark: svg('<path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7z"/>'),
  reading: svg('<path d="M1.75 3.25h4a2.25 2.25 0 0 1 2.25 2.25v8a1.75 1.75 0 0 0-1.75-1.75h-4.5zM14.25 3.25h-4A2.25 2.25 0 0 0 8 5.5v8a1.75 1.75 0 0 1 1.75-1.75h4.5z"/>'),
  raw: svg('<path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5"/>'),
  print: svg('<path d="M4 6V1.75h8V6M4 12H2.75A1 1 0 0 1 1.75 11V7a1 1 0 0 1 1-1h10.5a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H12M4 9.5h8v4.75H4z"/>'),
  settings: svg('<path d="M2 4h7M12 4h2M2 12h2M7 12h7M2 8h3M8 8h6"/><circle cx="10.5" cy="4" r="1.5"/><circle cx="5.5" cy="12" r="1.5"/><circle cx="6.5" cy="8" r="1.5"/>'),
  help: svg('<circle cx="8" cy="8" r="6.25"/><path d="M6.25 6.25a1.75 1.75 0 1 1 2.5 1.6c-.5.25-.75.6-.75 1.15v.25M8 11.5h.01"/>'),
  copy: svg('<rect x="5.25" y="5.25" width="9" height="9" rx="1.25"/><path d="M10.75 5.25V2.75a1 1 0 0 0-1-1h-7a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h2.5"/>'),
  check: svg('<path d="M2.5 8.5 6 12l7.5-8"/>'),
};
