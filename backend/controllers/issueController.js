const mongoose = require('mongoose');
const Issue = require('../models/Issue');
const Feedback = require('../models/Feedback');
const { ISSUE_CATEGORIES, ISSUE_STATUSES } = require('../models/Issue');
const { bufferToDataUri } = require('../middleware/uploadMiddleware');

const populateIssue = (query) =>
  query
    .populate('user', 'name email role')
    .populate('department', 'name')
    .populate('worker', 'name email department');

// @desc    Auto-suggest category based on description keywords
// @route   POST /api/issues/auto-suggest
// @access  Private
const autoSuggestCategory = (req, res) => {
  const description = (req.body?.description || '').toLowerCase();
  if (!description.trim()) {
    return res.status(400).json({ message: 'Please enter a description first.' });
  }

  let suggested = 'Other';
  if (/(pothole|road|crack|asphalt|pavement|street\s*damage)/.test(description)) {
    suggested = 'Road Damage';
  } else if (/(garbage|waste|trash|dump|litter|bin)/.test(description)) {
    suggested = 'Garbage Management';
  } else if (/(light|lamp|electric|power|wire|pole|dark)/.test(description)) {
    suggested = 'Street Light';
  } else if (/(water|leak|pipeline|pipe|supply|tap)/.test(description)) {
    suggested = 'Water Leakage';
  } else if (/(drain|sewer|clog|flood|gutter|manhole)/.test(description)) {
    suggested = 'Drainage';
  }

  res.status(200).json({ category: suggested });
};

// @desc    Create a new issue report (supports optional photo & GPS coordinates)
// @route   POST /api/issues
// @access  Private (Citizen / Admin)
const createIssue = async (req, res, next) => {
  try {
    const { title, description, category, latitude, longitude } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        message: 'Title, description, and category are required.',
      });
    }

    if (!ISSUE_CATEGORIES.includes(category)) {
      return res.status(400).json({
        message: `Invalid category. Choose one of: ${ISSUE_CATEGORIES.join(', ')}`,
      });
    }

    const issueData = {
      title: title.trim(),
      description: description.trim(),
      category,
      user: req.user._id,
      status: 'Pending',
      latitude: latitude ? String(latitude).trim() : null,
      longitude: longitude ? String(longitude).trim() : null,
      imagePath: req.file ? bufferToDataUri(req.file) : null,
    };

    const issue = await Issue.create(issueData);
    const populatedIssue = await populateIssue(Issue.findById(issue._id));

    res.status(201).json({
      message: 'Issue reported successfully.',
      issue: populatedIssue,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get issues (citizen sees only their own; admin sees all)
// @route   GET /api/issues
// @access  Private
const getIssues = async (req, res, next) => {
  try {
    const filter = {};

    if (req.user.role !== 'admin') {
      filter.user = req.user._id;
    }

    if (req.query.status && ISSUE_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    if (req.query.category && ISSUE_CATEGORIES.includes(req.query.category)) {
      filter.category = req.query.category;
    }

    const sortDir = req.query.dateSort === 'oldest' ? 1 : -1;

    const issues = await populateIssue(Issue.find(filter)).sort({ createdAt: sortDir });

    res.status(200).json({
      count: issues.length,
      issues,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single issue by ID
// @route   GET /api/issues/:id
// @access  Private (Owner, Admin, or Assigned Worker)
const getIssueById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid issue ID format.' });
    }

    const issue = await populateIssue(Issue.findById(id));

    if (!issue) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    const isOwner = issue.user && issue.user._id.toString() === req.user._id.toString();
    const isAssignedWorker =
      req.user.role === 'worker' &&
      issue.worker &&
      issue.worker.email &&
      issue.worker.email.toLowerCase() === req.user.email.toLowerCase();

    if (req.user.role !== 'admin' && !isOwner && !isAssignedWorker) {
      return res.status(403).json({
        message: 'Forbidden. You can only view your own reported issues.',
      });
    }

    const feedback = await Feedback.findOne({ issue: issue._id });

    res.status(200).json({ issue, feedback });
  } catch (error) {
    next(error);
  }
};

// @desc    Update issue status
// @route   PATCH /api/issues/:id/status
// @access  Private (Admin only)
const updateIssueStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid issue ID format.' });
    }

    if (!status || !ISSUE_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${ISSUE_STATUSES.join(', ')}`,
      });
    }

    const issue = await populateIssue(
      Issue.findByIdAndUpdate(id, { status }, { new: true, runValidators: true })
    );

    if (!issue) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    res.status(200).json({
      message: `Issue status updated to "${status}".`,
      issue,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign department and worker to an issue
// @route   PATCH /api/issues/:id/assign
// @access  Private (Admin only)
const assignIssue = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { departmentId, workerId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid issue ID format.' });
    }

    const issue = await Issue.findById(id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    issue.department = departmentId && mongoose.Types.ObjectId.isValid(departmentId) ? departmentId : null;
    issue.worker = workerId && mongoose.Types.ObjectId.isValid(workerId) ? workerId : null;

    if (issue.worker && issue.status === 'Pending') {
      issue.status = 'In Progress';
    }

    await issue.save();
    const populatedIssue = await populateIssue(Issue.findById(id));

    res.status(200).json({
      message: 'Assignment updated successfully.',
      issue: populatedIssue,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an issue report
// @route   DELETE /api/issues/:id
// @access  Private (Admin only)
const deleteIssue = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid issue ID format.' });
    }

    const issue = await Issue.findByIdAndDelete(id);

    if (!issue) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    await Feedback.deleteMany({ issue: id });

    res.status(200).json({ message: 'Issue deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit feedback for a reported issue
// @route   POST /api/issues/:id/feedback
// @access  Private (Issue owner)
const submitFeedback = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid issue ID format.' });
    }

    const issue = await Issue.findById(id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    if (issue.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only submit feedback for your own issues.' });
    }

    const existing = await Feedback.findOne({ issue: id });
    if (existing) {
      return res.status(409).json({ message: 'Feedback has already been submitted for this issue.' });
    }

    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    const feedback = await Feedback.create({
      issue: id,
      rating: numericRating,
      comment: comment ? comment.trim() : '',
    });

    res.status(201).json({
      message: 'Thank you! Your feedback has been recorded.',
      feedback,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  autoSuggestCategory,
  createIssue,
  getIssues,
  getIssueById,
  updateIssueStatus,
  assignIssue,
  deleteIssue,
  submitFeedback,
};
