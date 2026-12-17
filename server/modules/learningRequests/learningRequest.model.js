/**
 * Learning request model linking a learner to a skill and its owner.
 */
const mongoose = require('mongoose');

const learningRequestSchema = new mongoose.Schema({
  requester: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  skill: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill',
    required: true,
  },
  skillOwner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending',
    required: true,
  },
}, { timestamps: true });

learningRequestSchema.index(
  { requester: 1, skill: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'pending' },
  },
);

module.exports = mongoose.model('LearningRequest', learningRequestSchema);
