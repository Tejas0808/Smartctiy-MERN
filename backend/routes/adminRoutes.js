const express = require('express');
const { getAdminMeta, getAllFeedbacks } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/meta', getAdminMeta);
router.get('/feedbacks', getAllFeedbacks);

module.exports = router;
