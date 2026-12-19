const mongoose = require('mongoose');
const Issue = require('../models/Issue');
const Worker = require('../models/Worker');
const { bufferToDataUri } = require('../middleware/uploadMiddleware');

const findWorkerForUser = (user) =>
  Worker.findOne({ email: (user.email || '').toLowerCase() }).populate('department', 'name');

// @desc    Get all issues assigned to logged-in worker
// @route   GET /api/worker/issues
// @access  Private (Worker only)
const getWorkerIssues = async (req, res, next) => {
  try {
    const worker = await findWorkerForUser(req.user);

    if (!worker) {
      return res.status(200).json({ worker: null, issues: [] });
    }

    const issues = await Issue.find({ worker: worker._id })
      .populate('user', 'name email')
      .populate('department', 'name')
      .populate('worker', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ worker, issues });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single assigned issue details for worker
// @route   GET /api/worker/issues/:id
// @access  Private (Worker only)
const getWorkerIssueById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid issue ID format.' });
    }

    const worker = await findWorkerForUser(req.user);
    if (!worker) {
      return res.status(404).json({ message: 'No worker profile linked to this account.' });
    }

    const issue = await Issue.findOne({ _id: id, worker: worker._id })
      .populate('user', 'name email')
      .populate('department', 'name')
      .populate('worker', 'name email');

    if (!issue) {
      return res.status(404).json({ message: 'Assigned task not found.' });
    }

    res.status(200).json({ issue });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload proof-of-work resolution photo
// @route   POST /api/worker/issues/:id/photo
// @access  Private (Worker only)
const uploadResolutionPhoto = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid issue ID format.' });
    }

    const worker = await findWorkerForUser(req.user);
    if (!worker) {
      return res.status(404).json({ message: 'No worker profile linked to this account.' });
    }

    const issue = await Issue.findOne({ _id: id, worker: worker._id });
    if (!issue) {
      return res.status(404).json({ message: 'Assigned task not found.' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Please select a valid image file to upload.' });
    }

    issue.resolutionPhotoUrl = bufferToDataUri(req.file);
    await issue.save();

    const populatedIssue = await Issue.findById(issue._id)
      .populate('user', 'name email')
      .populate('department', 'name')
      .populate('worker', 'name email');

    res.status(200).json({
      message: 'Resolution photo uploaded successfully! The admin will review and close the issue.',
      issue: populatedIssue,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getWorkerIssues, getWorkerIssueById, uploadResolutionPhoto };
