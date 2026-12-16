/**
 * Controllers for creating, browsing, and managing skills.
 */
const mongoose = require('mongoose');
const Skill = require('./skills.model');

const skillFields = ['title', 'description', 'category', 'level'];
const skillLevels = ['beginner', 'intermediate', 'advanced'];

const isValidSkillId = (id) => mongoose.isValidObjectId(id);

const validateSkillFields = (body, { partial = false } = {}) => {
  for (const field of ['title', 'description', 'category']) {
    if (partial && body[field] === undefined) continue;
    const value = body[field];
    if (typeof value !== 'string' || !value.trim()) {
      return `${field} is required and must be a non-empty string`;
    }
  }
  if (body.level !== undefined &&
      (typeof body.level !== 'string' || !skillLevels.includes(body.level.trim().toLowerCase()))) {
    return 'level must be beginner, intermediate, or advanced';
  }
  return null;
};

const createSkill = async (req, res) => {
  const validationError = validateSkillFields(req.body || {});
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const skill = await Skill.create({
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      category: req.body.category.trim(),
      level: req.body.level ? req.body.level.trim().toLowerCase() : 'beginner',
      owner: req.user._id,
    });
    return res.status(201).json(skill);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Create skill error:', error.message);
    return res.status(500).json({ message: 'Server error while creating skill' });
  }
};

const listSkills = async (req, res) => {
  try {
    const filter = {};
    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      const escapedSearch = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.title = { $regex: escapedSearch, $options: 'i' };
    }
    if (typeof req.query.category === 'string' && req.query.category.trim()) {
      filter.category = req.query.category.trim();
    }
    if (req.query.excludeMine === 'true') {
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication is required to exclude your skills' });
      }
      filter.owner = { $ne: req.user._id };
    } else if (req.query.excludeMine !== undefined && req.query.excludeMine !== 'false') {
      return res.status(400).json({ message: 'excludeMine must be true or false' });
    }

    const skills = await Skill.find(filter)
      .populate('owner', 'username')
      .sort({ createdAt: -1 });
    return res.status(200).json(skills);
  } catch (error) {
    console.error('List skills error:', error.message);
    return res.status(500).json({ message: 'Server error while retrieving skills' });
  }
};

const getSkill = async (req, res) => {
  if (!isValidSkillId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid skill ID' });
  }

  try {
    const skill = await Skill.findById(req.params.id).populate('owner', 'username');
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }
    return res.status(200).json(skill);
  } catch (error) {
    console.error('Get skill error:', error.message);
    return res.status(500).json({ message: 'Server error while retrieving skill' });
  }
};

const updateSkill = async (req, res) => {
  if (!isValidSkillId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid skill ID' });
  }

  const updates = req.body || {};
  const unknownFields = Object.keys(updates).filter((field) => !skillFields.includes(field));
  if (unknownFields.length) {
    return res.status(400).json({ message: 'Only title, description, category, and level can be updated' });
  }
  if (!Object.keys(updates).length) {
    return res.status(400).json({ message: 'At least one skill field must be provided' });
  }
  const validationError = validateSkillFields(updates, { partial: true });
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }
    if (String(skill.owner) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Only the skill owner can update it' });
    }

    for (const [field, value] of Object.entries(updates)) {
      skill[field] = field === 'level' ? value.trim().toLowerCase() : value.trim();
    }
    await skill.save();
    return res.status(200).json(skill);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Update skill error:', error.message);
    return res.status(500).json({ message: 'Server error while updating skill' });
  }
};

const deleteSkill = async (req, res) => {
  if (!isValidSkillId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid skill ID' });
  }

  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }
    if (String(skill.owner) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Only the skill owner can delete it' });
    }

    await skill.deleteOne();
    return res.status(200).json({ message: 'Skill deleted successfully' });
  } catch (error) {
    console.error('Delete skill error:', error.message);
    return res.status(500).json({ message: 'Server error while deleting skill' });
  }
};

module.exports = { createSkill, listSkills, getSkill, updateSkill, deleteSkill };
