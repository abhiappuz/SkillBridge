/**
 * User profile routes.
 * GET /api/users/profile        -> getProfile (protected)
 * PATCH /api/users/profile      -> updateProfile (protected)
 */
const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, updateAccount } = require('./users.controller');
const { authenticate } = require('../auth/auth.middleware');

router.use(authenticate);

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);
router.patch('/account', updateAccount);

module.exports = router;
