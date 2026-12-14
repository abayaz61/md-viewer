// Generates the extension signing key once and writes its public half into the manifest,
// so the extension ID stays the same on every machine. The private key never leaves keys/.
import { generateKeyPairSync, createPublicKey } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { extensionIdFromPublicKey } from './lib/extension-id.mjs';

const root = path.resolve(import.meta.dirname, '..');
const keyFile = path.join(root, 'keys', 'extension-key.pem');
const manifestFile = path.join(root, 'src', 'manifest.base.json');

let privatePem;
if (fs.existsSync(keyFile)) {
  privatePem = fs.readFileSync(keyFile, 'utf8');
  console.log('Mevcut anahtar kullanılıyor:', path.relative(root, keyFile));
} else {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  privatePem = privateKey.export({ type: 'pkcs8', format: 'pem' });
  fs.mkdirSync(path.dirname(keyFile), { recursive: true });
  fs.writeFileSync(keyFile, privatePem, { mode: 0o600 });
  console.log('Yeni anahtar üretildi:', path.relative(root, keyFile));
}

const publicDer = createPublicKey(privatePem).export({ type: 'spki', format: 'der' }).toString('base64');
const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
manifest.key = publicDer;
fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + '\n');
console.log('Eklenti kimliği:', extensionIdFromPublicKey(publicDer));
