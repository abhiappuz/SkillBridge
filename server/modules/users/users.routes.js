/**
 * User profile routes.
 * GET /api/users/profile        -> getProfile (protected)
 * PATCH /api/users/profile      -> updateProfile (protected)
 */
const express = require('express');
const router = express.Router();
const { getProfile, updateProfile } = require('./users.controller');

// Auth middleware will be applied here once implemented
// router.use(require('../auth/auth.middleware'));

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);

module.exports = router;