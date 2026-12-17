/**
 * Authenticated learning request routes.
 */
const express = require('express');
const router = express.Router();
const { authenticate } = require('../auth/auth.middleware');
const {
  createLearningRequest,
  listSentRequests,
  listReceivedRequests,
  updateRequestStatus,
} = require('./learningRequests.controller');

router.use(authenticate);
router.post('/', createLearningRequest);
router.get('/sent', listSentRequests);
router.get('/received', listReceivedRequests);
router.patch('/:id/status', updateRequestStatus);

module.exports = router;
