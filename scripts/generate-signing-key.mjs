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

if (!password || password.length < 8) {
  console.error(
    'Missing or short SALATY_KEYSTORE_PASS (minimum 8 characters required by Huawei AppGallery Connect).\n' +
      'PowerShell example:\n' +
      '  $env:SALATY_KEYSTORE_PASS="YourStrongPass123!"; npm run signing:init'
  );
  process.exit(1);
}

function findHapSignTool() {
  const sdkCandidates = [
    process.env.DEVECO_SDK_HOME,
    'C:\\Program Files\\Huawei\\DevEco Studio\\sdk',
    'C:\\Program Files (x86)\\Huawei\\DevEco Studio\\sdk'
  ].filter(Boolean);

  for (const sdkRoot of sdkCandidates) {
    const jar = path.join(sdkRoot, 'default', 'openharmony', 'toolchains', 'lib', 'hap-sign-tool.jar');
    if (fs.existsSync(jar)) {
      const studioRoot = path.dirname(sdkRoot);
      const jbrJava = path.join(studioRoot, 'jbr', 'bin', 'java.exe');
      const javaBin = fs.existsSync(jbrJava) ? jbrJava : 'java';
      return { jar, javaBin };
    }
  }
  return null;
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

const signTool = findHapSignTool();

if (signTool) {
  console.log(`Using Huawei hap-sign-tool: ${signTool.jar}`);
  execFileSync(
    signTool.javaBin,
    [
      '-jar',
      signTool.jar,
      'generate-keypair',
      '-keyAlias',
      'salatywatch',
      '-keyPwd',
      password,
      '-keyAlg',
      'ECC',
      '-keySize',
      'NIST-P-256',
      '-keystoreFile',
      keystorePath,
      '-keystorePwd',
      password
    ],
    { stdio: 'inherit' }
  );

  execFileSync(
    signTool.javaBin,
    [
      '-jar',
      signTool.jar,
      'generate-csr',
      '-keyAlias',
      'salatywatch',
      '-keyPwd',
      password,
      '-subject',
      'C=DZ,O=Adelpro,OU=Adelpro,CN=Salaty',
      '-signAlg',
      'SHA256withECDSA',
      '-keystoreFile',
      keystorePath,
      '-keystorePwd',
      password,
      '-outFile',
      csrPath
    ],
    { stdio: 'inherit' }
  );
} else {
  try {
    execFileSync('keytool', ['-help'], { stdio: 'ignore' });
  } catch {
    console.error(
      'Neither DevEco hap-sign-tool.jar nor JDK `keytool` was found. Install DevEco Studio or JDK 17+.'
    );
    process.exit(1);
  }

  console.log('hap-sign-tool.jar not found; falling back to keytool with EC secp256r1 (NIST-P-256).');
  execFileSync(
    'keytool',
    [
      '-genkeypair',
      '-alias',
      'salatywatch',
      '-keyalg',
      'EC',
      '-groupname',
      'secp256r1',
      '-sigalg',
      'SHA256withECDSA',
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
      'CN=Salaty, OU=Adelpro, O=Adelpro, L=Algiers, C=DZ'
    ],
    { stdio: 'inherit' }
  );

  execFileSync(
    'keytool',
    [
      '-certreq',
      '-alias',
      'salatywatch',
      '-sigalg',
      'SHA256withECDSA',
      '-keystore',
      keystorePath,
      '-storepass',
      password,
      '-file',
      csrPath
    ],
    { stdio: 'inherit' }
  );
}

console.log('\nGenerated gitignored HarmonyOS signing files (ECC NIST-P-256 / SHA256withECDSA):');
console.log(`- Keystore: ${path.relative(rootDir, keystorePath)}`);
console.log(`- CSR:      ${path.relative(rootDir, csrPath)}`);
console.log(
  'Next: upload signing/salaty-watch.csr in AppGallery Connect (Certificate management -> New -> Release) to download your .cer, then create a Release .p7b profile.'
);
