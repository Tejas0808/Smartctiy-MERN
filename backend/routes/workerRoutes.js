const express = require('express');
const {
  getWorkerIssues,
  getWorkerIssueById,
  uploadResolutionPhoto,
} = require('../controllers/workerController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadResolutionPhoto: multerUpload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect, authorize('worker'));

router.get('/issues', getWorkerIssues);
router.get('/issues/:id', getWorkerIssueById);
router.post('/issues/:id/photo', multerUpload.single('photo'), uploadResolutionPhoto);

module.exports = router;
