/**
 * Controllers for creating and managing learning requests.
 */
const mongoose = require('mongoose');
const LearningRequest = require('./learningRequest.model');
const Skill = require('../skills/skills.model');

const requestPopulation = [
  { path: 'requester', select: 'username' },
  { path: 'skillOwner', select: 'username' },
  { path: 'skill', select: 'title description category level' },
];

const createLearningRequest = async (req, res) => {
  const { skillId } = req.body || {};
  if (typeof skillId !== 'string' || !mongoose.isValidObjectId(skillId)) {
    return res.status(400).json({ message: 'A valid skillId is required' });
  }

  try {
    const skill = await Skill.findById(skillId).select('owner');
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }
    if (String(skill.owner) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot request your own skill' });
    }

    const existingRequest = await LearningRequest.findOne({
      requester: req.user._id,
      skill: skill._id,
      status: 'pending',
    });
    if (existingRequest) {
      return res.status(409).json({ message: 'You already have a pending request for this skill' });
    }

    const learningRequest = await LearningRequest.create({
      requester: req.user._id,
      skill: skill._id,
      skillOwner: skill.owner,
    });
    await learningRequest.populate(requestPopulation);
    return res.status(201).json(learningRequest);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'You already have a pending request for this skill' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Create learning request error:', error.message);
    return res.status(500).json({ message: 'Server error while creating learning request' });
  }
};

const listSentRequests = async (req, res) => {
  try {
    const requests = await LearningRequest.find({ requester: req.user._id })
      .populate(requestPopulation)
      .sort({ createdAt: -1 });
    return res.status(200).json(requests);
  } catch (error) {
    console.error('List sent learning requests error:', error.message);
    return res.status(500).json({ message: 'Server error while retrieving sent requests' });
  }
};

const listReceivedRequests = async (req, res) => {
  try {
    const requests = await LearningRequest.find({ skillOwner: req.user._id })
      .populate(requestPopulation)
      .sort({ createdAt: -1 });
    return res.status(200).json(requests);
  } catch (error) {
    console.error('List received learning requests error:', error.message);
    return res.status(500).json({ message: 'Server error while retrieving received requests' });
  }
};

const updateRequestStatus = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid learning request ID' });
  }

  const status = typeof req.body?.status === 'string' ? req.body.status.trim().toLowerCase() : '';
  if (!['accepted', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Status must be accepted or rejected' });
  }

  try {
    const learningRequest = await LearningRequest.findById(req.params.id);
    if (!learningRequest) {
      return res.status(404).json({ message: 'Learning request not found' });
    }
    if (String(learningRequest.skillOwner) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Only the skill owner can update this request' });
    }
    if (learningRequest.status !== 'pending') {
      return res.status(409).json({ message: 'This learning request has already been processed' });
    }

    const updatedRequest = await LearningRequest.findOneAndUpdate(
      { _id: learningRequest._id, skillOwner: req.user._id, status: 'pending' },
      { $set: { status } },
      { new: true, runValidators: true },
    ).populate(requestPopulation);

    if (!updatedRequest) {
      return res.status(409).json({ message: 'This learning request has already been processed' });
    }
    return res.status(200).json(updatedRequest);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Update learning request error:', error.message);
    return res.status(500).json({ message: 'Server error while updating learning request' });
  }
};

module.exports = {
  createLearningRequest,
  listSentRequests,
  listReceivedRequests,
  updateRequestStatus,
};
