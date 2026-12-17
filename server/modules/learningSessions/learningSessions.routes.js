/**
 * Authenticated learning session routes.
 */
const express = require('express');
const router = express.Router();
const { authenticate } = require('../auth/auth.middleware');
const {
  createSession,
  listMySessions,
  confirmSession,
  cancelSession,
  completeSession,
} = require('./learningSessions.controller');

router.use(authenticate);
router.post('/', createSession);
router.get('/', listMySessions);
router.patch('/:id/confirm', confirmSession);
router.patch('/:id/cancel', cancelSession);
router.patch('/:id/complete', completeSession);

module.exports = router;
