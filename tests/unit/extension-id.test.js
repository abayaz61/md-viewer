import { describe, it, expect } from 'vitest';
import { createHash, generateKeyPairSync } from 'node:crypto';
import { extensionIdFromPublicKey } from '../../scripts/lib/extension-id.mjs';

function newPublicKeyBase64() {
  const { publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  return publicKey.export({ type: 'spki', format: 'der' }).toString('base64');
}

describe('extensionIdFromPublicKey', () => {
  it('returns 32 chars in the a-p alphabet', () => {
    expect(extensionIdFromPublicKey(newPublicKeyBase64())).toMatch(/^[a-p]{32}$/);
  });

  it('is deterministic for the same key', () => {
    const key = newPublicKeyBase64();
    expect(extensionIdFromPublicKey(key)).toBe(extensionIdFromPublicKey(key));
  });

  it('maps the first 16 bytes of the SHA-256 of the DER key, hex 0-f to a-p', () => {
    const key = newPublicKeyBase64();
    const hex = createHash('sha256').update(Buffer.from(key, 'base64')).digest('hex').slice(0, 32);
    const expected = [...hex].map((c) => String.fromCharCode(97 + parseInt(c, 16))).join('');
    expect(extensionIdFromPublicKey(key)).toBe(expected);
  });
});
