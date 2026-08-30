const express = require('express');
const router = express.Router();
const { getOfficerDailyBriefing } = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/auth');

router.post('/officer-summary', protect, authorize('officer', 'admin'), getOfficerDailyBriefing);

module.exports = router;
