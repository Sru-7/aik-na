import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

console.log('🚀 Building AIK NA Chrome Extension...');

// Ensure dist directory exists
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

try {
  // 1. Build Sidepanel with Vite
  console.log('📦 Step 1: Building sidepanel UI with Vite...');
  execSync('npx vite build --config vite.sidepanel.config.ts', { cwd: rootDir, stdio: 'inherit' });

  // 2. Bundle Background Service Worker with esbuild
  console.log('⚡ Step 2: Bundling background service worker with esbuild...');
  execSync(
    'npx esbuild src/background/serviceWorker.ts --bundle --outfile=dist/background.js --format=esm --target=chrome120',
    { cwd: rootDir, stdio: 'inherit' }
  );

  // 3. Bundle Content Script with esbuild
  console.log('⚡ Step 3: Bundling content script with esbuild...');
  execSync(
    'npx esbuild src/content/contentScript.ts --bundle --outfile=dist/content.js --format=iife --target=chrome120 --global-name=AikNaContent',
    { cwd: rootDir, stdio: 'inherit' }
  );

  // 4. Copy manifest.json to dist
  console.log('📄 Step 4: Copying manifest.json and assets...');
  const manifestSrc = path.resolve(rootDir, 'manifest.json');
  const manifestDest = path.resolve(distDir, 'manifest.json');
  fs.copyFileSync(manifestSrc, manifestDest);

  // Ensure sidepanel.html is in dist root
  const sidepanelHtml = path.resolve(distDir, 'sidepanel.html');
  if (!fs.existsSync(sidepanelHtml)) {
    // If Vite put it in a subdirectory, move it to dist root
    const altHtml = path.resolve(distDir, 'src/sidepanel/index.html');
    if (fs.existsSync(altHtml)) {
      fs.copyFileSync(altHtml, sidepanelHtml);
    }
  }

  console.log('\n✅ AIK NA Chrome Extension built successfully!');
  console.log(`📁 Extension output ready in: ${distDir}\n`);
} catch (err) {
  console.error('\n❌ Build failed:', err.message);
  process.exit(1);
}
