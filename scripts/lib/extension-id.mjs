import { createHash } from 'node:crypto';

/** Chromium extension ID: first 16 bytes of SHA-256(DER public key), hex digits 0-f mapped to a-p. */
export function extensionIdFromPublicKey(derBase64) {
  const hex = createHash('sha256').update(Buffer.from(derBase64, 'base64')).digest('hex').slice(0, 32);
  return [...hex].map((c) => String.fromCharCode(97 + parseInt(c, 16))).join('');
}
