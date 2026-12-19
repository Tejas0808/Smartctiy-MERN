const express = require('express');
const {
  autoSuggestCategory,
  createIssue,
  getIssues,
  getIssueById,
  updateIssueStatus,
  assignIssue,
  deleteIssue,
  submitFeedback,
} = require('../controllers/issueController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadIssuePhoto } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.post('/auto-suggest', autoSuggestCategory);
router.post('/', uploadIssuePhoto.single('image'), createIssue);
router.get('/', getIssues);
router.get('/:id', getIssueById);
router.post('/:id/feedback', submitFeedback);
router.patch('/:id/status', authorize('admin'), updateIssueStatus);
router.patch('/:id/assign', authorize('admin'), assignIssue);
router.delete('/:id', authorize('admin'), deleteIssue);

module.exports = router;
