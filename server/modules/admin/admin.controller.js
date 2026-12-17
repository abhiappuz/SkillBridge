/**
 * Administrator dashboard, user directory, and complaint management.
 */
const mongoose = require('mongoose');
const User = require('../auth/auth.model');
const Skill = require('../skills/skills.model');
const LearningRequest = require('../learningRequests/learningRequest.model');
const LearningSession = require('../learningSessions/learningSession.model');
const Complaint = require('../complaints/complaint.model');
const { complaintStatuses } = require('../complaints/complaint.model');

const getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalSkills, totalLearningRequests, totalLearningSessions, totalComplaints, pendingComplaints] = await Promise.all([
      User.countDocuments(),
      Skill.countDocuments(),
      LearningRequest.countDocuments(),
      LearningSession.countDocuments(),
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: 'Pending' }),
    ]);

    return res.status(200).json({
      totalUsers,
      totalSkills,
      totalLearningRequests,
      totalLearningSessions,
      totalComplaints,
      pendingComplaints,
    });
  } catch (error) {
    console.error('Get admin dashboard stats error:', error.message);
    return res.status(500).json({ message: 'Server error while retrieving dashboard statistics' });
  }
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const listUsers = async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
  const query = search
    ? { $or: [
      { username: { $regex: escapeRegex(search), $options: 'i' } },
      { email: { $regex: escapeRegex(search), $options: 'i' } },
    ] }
    : {};

  try {
    const users = await User.find({ ...query, accessRole: { $ne: 'admin' } })
      .select('username email createdAt')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return res.status(200).json({ users });
  } catch (error) {
    console.error('List admin users error:', error.message);
    return res.status(500).json({ message: 'Server error while retrieving users' });
  }
};

const listComplaints = async (req, res) => {
  const status = req.query.status;
  if (status && (typeof status !== 'string' || !complaintStatuses.includes(status))) {
    return res.status(400).json({ message: 'Invalid complaint status filter' });
  }

  try {
    const query = status ? { status } : {};
    const complaints = await Complaint.find(query)
      .populate('submitter', 'username email')
      .sort({ createdAt: -1 })
      .limit(200);
    return res.status(200).json({ complaints });
  } catch (error) {
    console.error('List admin complaints error:', error.message);
    return res.status(500).json({ message: 'Server error while retrieving complaints' });
  }
};

const updateComplaint = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid complaint ID' });
  }

  const body = req.body || {};
  const updates = {};
  if (Object.prototype.hasOwnProperty.call(body, 'status')) {
    if (typeof body.status !== 'string' || !complaintStatuses.includes(body.status)) {
      return res.status(400).json({ message: 'Choose a valid complaint status' });
    }
    updates.status = body.status;
  }
  if (Object.prototype.hasOwnProperty.call(body, 'adminResponse')) {
    if (typeof body.adminResponse !== 'string' || body.adminResponse.trim().length > 5000) {
      return res.status(400).json({ message: 'Admin response must be text of 5000 characters or fewer' });
    }
    updates.adminResponse = body.adminResponse.trim();
  }
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'Provide a status update or admin response' });
  }

  try {
    const complaint = await Complaint.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('submitter', 'username email');
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    return res.status(200).json({ message: 'Complaint updated successfully', complaint });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Update admin complaint error:', error.message);
    return res.status(500).json({ message: 'Server error while updating complaint' });
  }
};

module.exports = { getDashboardStats, listUsers, listComplaints, updateComplaint };
