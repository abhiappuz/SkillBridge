/**
 * Authentication (User) model.
 * Defines the Mongoose schema for users: username, email, password (hashed).
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  accessRole: { type: String, enum: ['user', 'admin'], default: 'user', required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Instance method: compare a plaintext password against the stored hash
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Static helper: create a user with a hashed password
userSchema.statics.createUser = async function (username, email, password) {
  const hashedPassword = await bcrypt.hash(password, 10);
  return this.create({ username, email, password: hashedPassword, accessRole: 'user' });
};

module.exports = mongoose.model('User', userSchema);
