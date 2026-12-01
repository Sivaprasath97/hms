// Tailwind build config: the design system's theme (tailwind.config.js) + the files to scan + plugins.
// Build:  npm run build:css   (re-run after adding new Tailwind classes to HTML or JS)
const designSystem = require('./tailwind.config.js');

module.exports = {
  ...designSystem,
  content: ['./index.html', './screens/**/*.html', './js/**/*.js'],
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/container-queries')],
};
