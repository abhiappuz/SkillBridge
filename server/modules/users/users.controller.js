/**
 * User profile controller.
 * Handles getting and updating the user profile.
 */
const UserProfile = require('./users.model');
const User = require('../auth/auth.model');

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

module.exports = { getProfile, updateProfile };