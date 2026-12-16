/**
 * Skill routes. Browsing and details are public; writes require a valid JWT.
 */
const express = require('express');
const router = express.Router();
const {
  createSkill,
  listSkills,
  getSkill,
  updateSkill,
  deleteSkill,
} = require('./skills.controller');
const { authenticate } = require('../auth/auth.middleware');

// Excluding the current user's skills requires an authenticated user identity.
router.get('/', (req, res, next) => {
  if (req.query.excludeMine === 'true') {
    return authenticate(req, res, next);
  }
  return next();
}, listSkills);
router.get('/:id', getSkill);
router.post('/', authenticate, createSkill);
router.patch('/:id', authenticate, updateSkill);
router.delete('/:id', authenticate, deleteSkill);

module.exports = router;
