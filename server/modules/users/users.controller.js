/**
 * User profile controller.
 * Handles getting and updating the user profile.
 */
const UserProfile = require('./users.model');
const User = require('../auth/auth.model');
const bcrypt = require('bcryptjs');

const updateAccount = async (req, res) => {
  const body = req.body || {};
  const protectedFields = ['accessRole', 'role', 'admin', 'isAdmin', 'email', 'password'];
  if (protectedFields.some((field) => Object.prototype.hasOwnProperty.call(body, field))) {
    return res.status(400).json({ message: 'Role, email, and direct password updates are not allowed here' });
  }

  const hasUsername = Object.prototype.hasOwnProperty.call(body, 'username');
  const hasPasswordChange = ['currentPassword', 'newPassword', 'confirmPassword']
    .some((field) => Object.prototype.hasOwnProperty.call(body, field));
  if (!hasUsername && !hasPasswordChange) {
    return res.status(400).json({ message: 'Provide a username or password change' });
  }

  let username;
  if (hasUsername) {
    if (typeof body.username !== 'string' || !body.username.trim() || body.username.trim().length > 50) {
      return res.status(400).json({ message: 'Username must contain 1 to 50 characters' });
    }
    username = body.username.trim();
  }

  if (hasPasswordChange) {
    if (typeof body.currentPassword !== 'string' || !body.currentPassword) {
      return res.status(400).json({ message: 'Current password is required to change your password' });
    }
    if (typeof body.newPassword !== 'string' || body.newPassword.length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters' });
    }
    if (body.confirmPassword !== body.newPassword) {
      return res.status(400).json({ message: 'New password and confirmation do not match' });
    }
  }

  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!user) return res.status(404).json({ message: 'Account not found' });

    if (hasPasswordChange && !(await user.comparePassword(body.currentPassword))) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    if (hasUsername && username !== user.username) {
      const duplicate = await User.exists({ username, _id: { $ne: user._id } });
      if (duplicate) return res.status(409).json({ message: 'That username is already in use' });
      user.username = username;
    }
    if (hasPasswordChange) user.password = await bcrypt.hash(body.newPassword, 10);
    user.updatedAt = new Date();
    await user.save();

    return res.status(200).json({
      message: 'Account settings updated successfully',
      user: { id: user._id, username: user.username, email: user.email, accessRole: user.accessRole },
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.username) {
      return res.status(409).json({ message: 'That username is already in use' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Update account error:', error.message);
    return res.status(500).json({ message: 'Server error while updating account settings' });
  }
};

/**
 * GET /api/users/profile
 * Returns the profile of the currently authenticated user.
 */
const getProfile = async (req, res) => {
  // Implementation: find profile by user id from req.user, return profile
  res.status(501).json({ message: 'Not implemented yet' });
};

/**
 * PATCH /api/users/profile
 * Updates user profile fields (bio, avatarUrl, role).
 */
const updateProfile = async (req, res) => {
  // Implementation: validate body, update profile, return updated profile
  res.status(501).json({ message: 'Not implemented yet' });
};

module.exports = { getProfile, updateProfile, updateAccount };
