const express = require('express');
const router = express.Router();

const { getJobs, getJobById, applyForJob } = require('../controllers/jobController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { optionalAuth } = require('../middleware/optionalAuth');

// Public listing & details
router.get('/', getJobs);
router.get('/:id', optionalAuth, getJobById);

// Candidate application
router.post('/:id/apply', protect, authorize('candidate'), applyForJob);

module.exports = router;
