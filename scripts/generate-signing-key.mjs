import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const signingDir = path.join(rootDir, 'signing');
const keystorePath = path.join(signingDir, 'salaty-watch.p12');
const csrPath = path.join(signingDir, 'salaty-watch.csr');

const password = process.env.SALATY_KEYSTORE_PASS;
const force = process.argv.includes('--force');

if (!password || password.length < 6) {
  console.error(
    'Missing or short SALATY_KEYSTORE_PASS (minimum 6 characters).\n' +
      'PowerShell example:\n' +
      '  $env:SALATY_KEYSTORE_PASS="YourStrongPass123!"; npm run signing:init'
  );
  process.exit(1);
}

try {
  execFileSync('keytool', ['-help'], { stdio: 'ignore' });
} catch (err) {
  console.error(
    'JDK `keytool` was not found on PATH. Install JDK 17+ or use DevEco Studio built-in signing.'
  );
  process.exit(1);
}

fs.mkdirSync(signingDir, { recursive: true });

if ((fs.existsSync(keystorePath) || fs.existsSync(csrPath)) && !force) {
  console.log(
    'Signing files already exist in signing/. Pass --force to regenerate.'
  );
  process.exit(0);
}

if (force) {
  if (fs.existsSync(keystorePath)) fs.unlinkSync(keystorePath);
  if (fs.existsSync(csrPath)) fs.unlinkSync(csrPath);
}

execFileSync(
  'keytool',
  [
    '-genkeypair',
    '-alias',
    'salatywatch',
    '-keyalg',
    'RSA',
    '-keysize',
    '2048',
    '-validity',
    '3650',
    '-storetype',
    'PKCS12',
    '-keystore',
    keystorePath,
    '-storepass',
    password,
    '-keypass',
    password,
    '-dname',
    'CN=Salaty Muezzin, OU=Adelpro, O=Adelpro, L=Algiers, C=DZ'
  ],
  { stdio: 'inherit' }
);

execFileSync(
  'keytool',
  [
    '-certreq',
    '-alias',
    'salatywatch',
    '-keystore',
    keystorePath,
    '-storepass',
    password,
    '-file',
    csrPath
  ],
  { stdio: 'inherit' }
);

console.log('\nGenerated gitignored signing files:');
console.log(`- Keystore: ${path.relative(rootDir, keystorePath)}`);
console.log(`- CSR:      ${path.relative(rootDir, csrPath)}`);
console.log(
  'Next: upload salaty-watch.csr in AppGallery Connect to download your debug .cer and .p7b profile.'
);
