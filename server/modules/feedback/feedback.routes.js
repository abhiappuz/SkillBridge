/**
 * Authenticated feedback routes.
 */
const express = require('express');
const router = express.Router();
const { authenticate } = require('../auth/auth.middleware');
const {
  submitFeedback,
  getReceivedFeedback,
  getSessionFeedback,
} = require('./feedback.controller');

router.use(authenticate);
router.post('/', submitFeedback);
router.get('/received', getReceivedFeedback);
router.get('/session/:sessionId', getSessionFeedback);

module.exports = router;
