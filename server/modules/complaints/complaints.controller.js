/**
 * User complaint submission and own-complaint listing controllers.
 */
const Complaint = require('./complaint.model');
const { complaintCategories } = require('./complaint.model');

const createComplaint = async (req, res) => {
  const body = req.body || {};
  if (typeof body.category !== 'string' || !complaintCategories.includes(body.category)) {
    return res.status(400).json({ message: 'Choose a valid complaint category' });
  }
  if (typeof body.subject !== 'string' || !body.subject.trim() || body.subject.trim().length > 160) {
    return res.status(400).json({ message: 'Subject is required and must be 160 characters or fewer' });
  }
  if (typeof body.description !== 'string' || !body.description.trim() || body.description.trim().length > 5000) {
    return res.status(400).json({ message: 'Description is required and must be 5000 characters or fewer' });
  }

  try {
    const complaint = await Complaint.create({
      submitter: req.user._id,
      category: body.category,
      subject: body.subject.trim(),
      description: body.description.trim(),
    });
    return res.status(201).json({ message: 'Complaint submitted successfully', complaint });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Create complaint error:', error.message);
    return res.status(500).json({ message: 'Server error while submitting complaint' });
  }
};

const listMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ submitter: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ complaints });
  } catch (error) {
    console.error('List user complaints error:', error.message);
    return res.status(500).json({ message: 'Server error while retrieving complaints' });
  }
};

module.exports = { createComplaint, listMyComplaints };
