/**
 * One-time, operator-run bootstrap for the initial administrator account.
 * This is intentionally not exposed as an HTTP endpoint.
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../modules/auth/auth.model');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const ADMIN_USERNAME = 'SkillBridge Admin';

const bootstrapAdmin = async () => {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured in server/.env before bootstrapping an administrator.');
  }
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required in server/.env');
  await mongoose.connect(process.env.MONGO_URI);

  const existingUser = await User.findOne({ email: ADMIN_EMAIL });
  if (existingUser) {
    if (existingUser.accessRole === 'admin') {
      console.log('The initial administrator is already configured; no changes were made.');
      return;
    }
    throw new Error('The admin email belongs to a normal account. Review that account before bootstrapping an administrator.');
  }

  const password = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await User.create({
    username: ADMIN_USERNAME,
    email: ADMIN_EMAIL,
    password,
    accessRole: 'admin',
  });
  console.log(`Initial administrator created for ${ADMIN_EMAIL}.`);
};

bootstrapAdmin()
  .catch((error) => {
    console.error(`Admin bootstrap failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
