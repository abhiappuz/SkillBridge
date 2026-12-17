/**
 * Complaints submitted by authenticated SkillBridge users.
 */
const mongoose = require('mongoose');

const complaintCategories = [
  'UI/Design Issue',
  'Technical Issue',
  'Account Issue',
  'Feature Request',
  'Other',
];

const complaintStatuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

const complaintSchema = new mongoose.Schema({
  submitter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  category: { type: String, enum: complaintCategories, required: true },
  subject: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  status: { type: String, enum: complaintStatuses, default: 'Pending', required: true },
  adminResponse: { type: String, trim: true, maxlength: 5000, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
module.exports.complaintCategories = complaintCategories;
module.exports.complaintStatuses = complaintStatuses;
