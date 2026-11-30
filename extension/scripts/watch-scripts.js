import { execSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

console.log('Watching extension background and content scripts...');

try {
  execSync(
    'npx esbuild src/background/serviceWorker.ts --bundle --outfile=dist/background.js --format=esm --target=chrome120 --watch',
    { cwd: rootDir, stdio: 'inherit' }
  );
} catch (err) {
  console.error(err);
}
