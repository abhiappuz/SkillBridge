/**
 * Administrator-only APIs.
 */
const express = require('express');
const router = express.Router();
const { authenticate } = require('../auth/auth.middleware');
const { requireAdmin } = require('../auth/admin.middleware');
const {
  getDashboardStats,
  listUsers,
  listComplaints,
  updateComplaint,
} = require('./admin.controller');

router.use(authenticate, requireAdmin);
router.get('/stats', getDashboardStats);
router.get('/users', listUsers);
router.get('/complaints', listComplaints);
router.patch('/complaints/:id', updateComplaint);

module.exports = router;
