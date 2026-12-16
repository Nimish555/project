require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const app = require('./app');

(async () => {
  const { MONGO_URI, JWT_SECRET, PORT = 5000, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!MONGO_URI || !JWT_SECRET) throw new Error('MONGO_URI and JWT_SECRET are required in server/.env');
  await mongoose.connect(MONGO_URI);
  console.log('MongoDB connected');
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    await mongoose.connection.collection('users').updateOne(
      { email: ADMIN_EMAIL.toLowerCase() },
      { $setOnInsert: { fullName: ADMIN_NAME || 'Admin', password: await bcrypt.hash(ADMIN_PASSWORD, 10), role: 'admin' } },
      { upsert: true }
    );
  }
  app.listen(PORT, () => console.log(`SkillSync API running on http://localhost:${PORT}`));
})().catch((e) => { console.error('Failed to start server:', e.message); process.exit(1); });
