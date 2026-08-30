const express = require('express');
const router = express.Router();
const {
  createComplaint,
  getComplaints,
  getMyComplaints,
  getComplaintById,
  upvoteComplaint,
  updateComplaintStatus,
  submitFeedback,
  exportComplaints,
  getComplaintStats,
} = require('../controllers/complaintController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Specific sub-routes (must precede /:id)
router.get('/mine', protect, getMyComplaints);
router.get('/export', protect, authorize('officer', 'admin'), exportComplaints);
router.get('/stats', optionalAuth, getComplaintStats);

// Main collection routes
router
  .route('/')
  .get(optionalAuth, getComplaints)
  .post(protect, upload.single('image'), createComplaint);

// Single item routes
router.get('/:id', optionalAuth, getComplaintById);
router.patch('/:id/upvote', protect, upvoteComplaint);
router.patch('/:id/status', protect, authorize('officer', 'admin'), updateComplaintStatus);
router.patch('/:id/feedback', protect, submitFeedback);

module.exports = router;
