/**
 * Feedback submission and read controllers.
 */
const mongoose = require('mongoose');
const Feedback = require('./feedback.model');
const LearningSession = require('../learningSessions/learningSession.model');

const feedbackPopulation = [
  { path: 'reviewer', select: 'username' },
  { path: 'reviewee', select: 'username' },
  {
    path: 'session',
    select: 'title sessionDate skill learner mentor status',
    populate: { path: 'skill', select: 'title' },
  },
];

const referenceId = (value) => String(value?._id || value);

const isSessionParticipant = (session, userId) => (
  String(session.learner) === String(userId) || String(session.mentor) === String(userId)
);

const submitFeedback = async (req, res) => {
  const { sessionId, rating } = req.body || {};
  const review = req.body?.review === undefined ? '' : req.body.review;

  if (typeof sessionId !== 'string' || !mongoose.isValidObjectId(sessionId)) {
    return res.status(400).json({ message: 'A valid sessionId is required' });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating must be a whole number from 1 to 5' });
  }
  if (typeof review !== 'string' || review.trim().length > 2000) {
    return res.status(400).json({ message: 'Review must be text of 2000 characters or fewer' });
  }

  try {
    const session = await LearningSession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Learning session not found' });
    }
    const reviewerId = req.user._id;
    const isLearner = String(session.learner) === String(reviewerId);
    if (!isLearner) {
      if (String(session.mentor) === String(reviewerId)) {
        return res.status(403).json({ message: 'Only the learner can submit feedback for this session' });
      }
      return res.status(403).json({ message: 'Only the session participants can submit feedback' });
    }
    if (session.status !== 'completed') {
      return res.status(409).json({ message: 'Feedback is available only after a session is completed' });
    }

    const revieweeId = session.mentor;
    if (String(reviewerId) === String(revieweeId)) {
      return res.status(400).json({ message: 'You cannot review yourself' });
    }

    const existingFeedback = await Feedback.exists({ session: session._id, reviewer: reviewerId });
    if (existingFeedback) {
      return res.status(409).json({ message: 'You have already submitted feedback for this session' });
    }

    const feedback = await Feedback.create({
      session: session._id,
      reviewer: reviewerId,
      reviewee: revieweeId,
      rating,
      review: review.trim(),
    });
    await feedback.populate(feedbackPopulation);
    return res.status(201).json(feedback);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'You have already submitted feedback for this session' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Submit feedback error:', error.message);
    return res.status(500).json({ message: 'Server error while submitting feedback' });
  }
};

const getReceivedFeedback = async (req, res) => {
  try {
    const received = await Feedback.find({ reviewee: req.user._id })
      .populate(feedbackPopulation)
      .sort({ createdAt: -1 });
    const feedback = received.filter((item) => (
      item.session?.status === 'completed'
      && referenceId(item.session.mentor) === String(req.user._id)
      && referenceId(item.session.learner) === referenceId(item.reviewer)
      && referenceId(item.session.mentor) === referenceId(item.reviewee)
    ));
    const totalReviews = feedback.length;
    const averageRating = totalReviews
      ? Number((feedback.reduce((total, item) => total + item.rating, 0) / totalReviews).toFixed(1))
      : 0;

    return res.status(200).json({ feedback, averageRating, totalReviews });
  } catch (error) {
    console.error('Get received feedback error:', error.message);
    return res.status(500).json({ message: 'Server error while retrieving feedback' });
  }
};

const getSessionFeedback = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.sessionId)) {
    return res.status(400).json({ message: 'Invalid learning session ID' });
  }

  try {
    const session = await LearningSession.findById(req.params.sessionId).select('learner mentor status');
    if (!session) {
      return res.status(404).json({ message: 'Learning session not found' });
    }
    if (!isSessionParticipant(session, req.user._id)) {
      return res.status(403).json({ message: 'Only session participants can view its feedback' });
    }

    if (session.status !== 'completed') {
      return res.status(200).json([]);
    }

    const feedback = await Feedback.find({
      session: session._id,
      reviewer: session.learner,
      reviewee: session.mentor,
    })
      .populate(feedbackPopulation)
      .sort({ createdAt: 1 });
    return res.status(200).json(feedback);
  } catch (error) {
    console.error('Get session feedback error:', error.message);
    return res.status(500).json({ message: 'Server error while retrieving session feedback' });
  }
};

module.exports = { submitFeedback, getReceivedFeedback, getSessionFeedback };
