const Department = require('../models/Department');
const Worker = require('../models/Worker');
const Feedback = require('../models/Feedback');

// @desc    Get departments and workers for assignment dropdowns
// @route   GET /api/admin/meta
// @access  Private (Admin only)
const getAdminMeta = async (req, res, next) => {
  try {
    const [departments, workers] = await Promise.all([
      Department.find().sort({ name: 1 }),
      Worker.find().populate('department', 'name').sort({ name: 1 }),
    ]);

    res.status(200).json({ departments, workers });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all citizen feedback submissions
// @route   GET /api/admin/feedbacks
// @access  Private (Admin only)
const getAllFeedbacks = async (req, res, next) => {
  try {
    const feedbacks = await Feedback.find()
      .populate({
        path: 'issue',
        select: 'title category status user createdAt',
        populate: { path: 'user', select: 'name email' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ count: feedbacks.length, feedbacks });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAdminMeta, getAllFeedbacks };
