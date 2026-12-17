/**
 * Learning sessions created by mentors for accepted learning requests.
 */
const mongoose = require('mongoose');

const learningSessionSchema = new mongoose.Schema({
  learningRequest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LearningRequest',
    required: true,
  },
  learner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  mentor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  skill: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill',
    required: true,
  },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  proposedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  confirmedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  sessionDate: { type: Date, required: true },
  startTime: { type: String, required: true },
  durationMinutes: { type: Number, required: true, min: 15, max: 480 },
  meetingMode: { type: String, enum: ['online', 'offline'], required: true },
  meetingLink: { type: String, trim: true, maxlength: 1000 },
  location: { type: String, trim: true, maxlength: 500 },
  status: {
    type: String,
    enum: ['proposed', 'confirmed', 'cancelled', 'completed'],
    default: 'proposed',
    required: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('LearningSession', learningSessionSchema);
