/**
 * Controllers for proposing and managing learning sessions.
 */
const mongoose = require('mongoose');
const LearningRequest = require('../learningRequests/learningRequest.model');
const Skill = require('../skills/skills.model');
const LearningSession = require('./learningSession.model');

const sessionPopulation = [
  { path: 'learningRequest', select: 'status' },
  { path: 'learner', select: 'username' },
  { path: 'mentor', select: 'username' },
  {
    path: 'skill',
    select: 'title description category level owner',
    populate: { path: 'owner', select: 'username' },
  },
  { path: 'proposedBy', select: 'username' },
  { path: 'confirmedBy', select: 'username' },
];

const isValidDateOnly = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const validateSessionDetails = (body) => {
  if (typeof body.title !== 'string' || !body.title.trim() || body.title.trim().length > 200) {
    return 'title is required and must be 200 characters or fewer';
  }
  if (!isValidDateOnly(body.sessionDate)) {
    return 'sessionDate must be a valid date in YYYY-MM-DD format';
  }
  if (body.sessionDate < new Date().toISOString().slice(0, 10)) {
    return 'Session date cannot be in the past';
  }
  if (typeof body.startTime !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(body.startTime)) {
    return 'startTime must use 24-hour HH:mm format';
  }
  if (!Number.isInteger(body.durationMinutes) || body.durationMinutes < 15 || body.durationMinutes > 480) {
    return 'durationMinutes must be a whole number between 15 and 480';
  }
  if (!['online', 'offline'].includes(body.meetingMode)) {
    return 'meetingMode must be online or offline';
  }

  if (body.meetingMode === 'online') {
    if (typeof body.meetingLink !== 'string' || !body.meetingLink.trim()) {
      return 'meetingLink is required for online sessions';
    }
    try {
      const meetingUrl = new URL(body.meetingLink.trim());
      if (!['http:', 'https:'].includes(meetingUrl.protocol)) {
        return 'meetingLink must be an HTTP or HTTPS URL';
      }
    } catch {
      return 'meetingLink must be a valid URL';
    }
  }

  if (body.meetingMode === 'offline' &&
      (typeof body.location !== 'string' || !body.location.trim() || body.location.trim().length > 500)) {
    return 'A location of up to 500 characters is required for offline sessions';
  }
  return null;
};

const isParticipant = (session, userId) => (
  String(session.learner) === String(userId) || String(session.mentor) === String(userId)
);

const sessionParticipantFilter = (userId) => ({
  $or: [{ learner: userId }, { mentor: userId }],
});

const createSession = async (req, res) => {
  const { learningRequestId } = req.body || {};
  if (typeof learningRequestId !== 'string' || !mongoose.isValidObjectId(learningRequestId)) {
    return res.status(400).json({ message: 'A valid learningRequestId is required' });
  }

  const validationError = validateSessionDetails(req.body || {});
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const request = await LearningRequest.findById(learningRequestId);
    if (!request) {
      return res.status(404).json({ message: 'Learning request not found' });
    }
    const userId = req.user._id;
    if (String(request.skillOwner) !== String(userId)) {
      return res.status(403).json({ message: 'Only the skill owner can create this session' });
    }
    if (request.status !== 'accepted') {
      return res.status(409).json({ message: 'Sessions can only be scheduled for accepted learning requests' });
    }
    const skill = await Skill.findById(request.skill).select('owner');
    if (!skill) {
      return res.status(404).json({ message: 'The skill for this learning request no longer exists' });
    }
    if (String(skill.owner) !== String(userId)) {
      return res.status(409).json({ message: 'Only the current owner of the requested skill can create a session' });
    }

    const session = await LearningSession.create({
      learningRequest: request._id,
      learner: request.requester,
      mentor: request.skillOwner,
      skill: request.skill,
      proposedBy: userId,
      title: req.body.title.trim(),
      sessionDate: new Date(`${req.body.sessionDate}T00:00:00.000Z`),
      startTime: req.body.startTime,
      durationMinutes: req.body.durationMinutes,
      meetingMode: req.body.meetingMode,
      meetingLink: req.body.meetingMode === 'online' ? req.body.meetingLink.trim() : undefined,
      location: req.body.meetingMode === 'offline' ? req.body.location.trim() : undefined,
    });
    await session.populate(sessionPopulation);
    return res.status(201).json(session);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Create learning session error:', error.message);
    return res.status(500).json({ message: 'Server error while creating learning session' });
  }
};

const listMySessions = async (req, res) => {
  try {
    const sessions = await LearningSession.find(sessionParticipantFilter(req.user._id))
      .populate(sessionPopulation)
      .sort({ sessionDate: 1, startTime: 1 });
    return res.status(200).json(sessions);
  } catch (error) {
    console.error('List learning sessions error:', error.message);
    return res.status(500).json({ message: 'Server error while retrieving learning sessions' });
  }
};

const confirmSession = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid learning session ID' });
  }

  try {
    const session = await LearningSession.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ message: 'Learning session not found' });
    }
    if (!isParticipant(session, req.user._id)) {
      return res.status(403).json({ message: 'Only session participants can confirm this session' });
    }
    if (String(session.proposedBy) === String(req.user._id)) {
      return res.status(403).json({ message: 'The other participant must confirm the proposed session' });
    }
    if (session.status !== 'proposed') {
      return res.status(409).json({ message: 'Only proposed sessions can be confirmed' });
    }

    const updatedSession = await LearningSession.findOneAndUpdate(
      { _id: session._id, ...sessionParticipantFilter(req.user._id), proposedBy: { $ne: req.user._id }, status: 'proposed' },
      { $set: { status: 'confirmed', confirmedBy: req.user._id } },
      { new: true, runValidators: true },
    ).populate(sessionPopulation);
    if (!updatedSession) {
      return res.status(409).json({ message: 'This session has already been updated' });
    }
    return res.status(200).json(updatedSession);
  } catch (error) {
    console.error('Confirm learning session error:', error.message);
    return res.status(500).json({ message: 'Server error while confirming learning session' });
  }
};

const cancelSession = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid learning session ID' });
  }

  try {
    const session = await LearningSession.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ message: 'Learning session not found' });
    }
    if (!isParticipant(session, req.user._id)) {
      return res.status(403).json({ message: 'Only session participants can cancel this session' });
    }
    if (!['proposed', 'confirmed'].includes(session.status)) {
      return res.status(409).json({ message: 'Only proposed or confirmed sessions can be cancelled' });
    }

    const updatedSession = await LearningSession.findOneAndUpdate(
      { _id: session._id, ...sessionParticipantFilter(req.user._id), status: { $in: ['proposed', 'confirmed'] } },
      { $set: { status: 'cancelled' } },
      { new: true, runValidators: true },
    ).populate(sessionPopulation);
    if (!updatedSession) {
      return res.status(409).json({ message: 'This session has already been updated' });
    }
    return res.status(200).json(updatedSession);
  } catch (error) {
    console.error('Cancel learning session error:', error.message);
    return res.status(500).json({ message: 'Server error while cancelling learning session' });
  }
};

const completeSession = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid learning session ID' });
  }

  try {
    const session = await LearningSession.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ message: 'Learning session not found' });
    }
    if (!isParticipant(session, req.user._id)) {
      return res.status(403).json({ message: 'Only session participants can complete this session' });
    }
    if (session.status !== 'confirmed') {
      return res.status(409).json({ message: 'Only confirmed sessions can be marked complete' });
    }

    const updatedSession = await LearningSession.findOneAndUpdate(
      { _id: session._id, ...sessionParticipantFilter(req.user._id), status: 'confirmed' },
      { $set: { status: 'completed' } },
      { new: true, runValidators: true },
    ).populate(sessionPopulation);
    if (!updatedSession) {
      return res.status(409).json({ message: 'This session has already been updated' });
    }
    return res.status(200).json(updatedSession);
  } catch (error) {
    console.error('Complete learning session error:', error.message);
    return res.status(500).json({ message: 'Server error while completing learning session' });
  }
};

module.exports = { createSession, listMySessions, confirmSession, cancelSession, completeSession };
