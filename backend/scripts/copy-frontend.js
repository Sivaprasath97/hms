// Build step for Vercel: copy the frontend into backend/public/ so Vercel serves it from its CDN
// (Vercel ignores express.static and only serves static files from public/).
// Run automatically by `npm run build`; not needed for local development.
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', '..', 'frontend');
const out = path.join(__dirname, '..', 'public');
const INCLUDE = ['index.html', 'screens', 'js', 'assets', 'css/app.css']; // app.css is prebuilt (frontend: npm run build:css)

if (!fs.existsSync(src)) {
  console.error(`Frontend folder not found at ${src}. On Vercel, enable "Include files outside the root directory".`);
  process.exit(1);
}
fs.rmSync(out, { recursive: true, force: true });
for (const item of INCLUDE) {
  fs.mkdirSync(path.dirname(path.join(out, item)), { recursive: true });
  fs.cpSync(path.join(src, item), path.join(out, item), { recursive: true });
}
const count = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .reduce((n, e) => n + (e.isDirectory() ? count(path.join(dir, e.name)) : 1), 0);
console.log(`Copied frontend -> public/ (${count(out)} files)`);
