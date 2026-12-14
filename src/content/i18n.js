/** Localized UI string; falls back to the key so a missing message is visible, not blank. */
export function t(key, substitutions) {
  return globalThis.chrome?.i18n?.getMessage(key, substitutions) || key;
}
