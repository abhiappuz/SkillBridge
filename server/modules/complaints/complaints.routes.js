/**
 * Authenticated user complaint routes.
 */
const express = require('express');
const router = express.Router();
const { authenticate } = require('../auth/auth.middleware');
const { createComplaint, listMyComplaints } = require('./complaints.controller');

router.use(authenticate);
router.post('/', createComplaint);
router.get('/mine', listMyComplaints);

module.exports = router;
