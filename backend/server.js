// Local entry point: `npm run dev` / `npm start`.
// On Vercel the exported app is used as a serverless function and listen() is not called.
const app = require('./src/app');
const connectDB = require('./src/config/db');

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`)))
    .catch(() => process.exit(1));
}

module.exports = app;
