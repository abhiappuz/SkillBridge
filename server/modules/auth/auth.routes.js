/**
 * Authentication routes.
 * Mounts controller functions to HTTP endpoints.
 * Protected routes use the authenticate middleware.
 */
const express = require('express');
const router = express.Router();
const { register, login, me } = require('./auth.controller');
const { authenticate } = require('./auth.middleware');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected route - requires valid JWT
router.get('/me', authenticate, me);

module.exports = router;