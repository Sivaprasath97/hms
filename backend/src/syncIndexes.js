// Creates/updates the MongoDB indexes defined in the models (and drops ones no longer defined).
// Run once after deploying or changing indexes:  npm run db:indexes
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const models = [require('./models/User'), require('./models/Patient'), require('./models/Appointment'), require('./models/Counter')];

(async () => {
  await connectDB();
  for (const Model of models) {
    const dropped = await Model.syncIndexes();
    const indexes = await Model.collection.indexes();
    console.log(`${Model.collection.name.padEnd(13)} ${indexes.map((i) => Object.entries(i.key).map(([k, v]) => `${k}:${v}`).join('+') + (i.unique ? ' (unique)' : '')).join(', ')}` +
      (dropped.length ? `  [dropped: ${dropped.join(', ')}]` : ''));
  }
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
