const express = require('express');
const router = express.Router();

const {
  getCompany,
  updateCompany,
  getRecruiterJobs,
  createJob,
  updateJob,
  deleteJob,
  getApplicants,
  updateApplicationStatus,
  scheduleInterview,
  getInterviews,
  getRecruiterAnalytics,
} = require('../controllers/recruiterController');

const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

// All recruiter routes require authentication and recruiter role
router.use(protect);
router.use(authorize('recruiter'));

// Company management
router.get('/company', getCompany);
router.put('/company', updateCompany);

// Job management
router.get('/jobs', getRecruiterJobs);
router.post('/jobs', createJob);
router.put('/jobs/:id', updateJob);
router.delete('/jobs/:id', deleteJob);

// Applicant management
router.get('/applicants', getApplicants);
router.patch('/applications/:id/status', updateApplicationStatus);

// Interview management
router.post('/interviews', scheduleInterview);
router.get('/interviews', getInterviews);

// Analytics
router.get('/analytics', getRecruiterAnalytics);

module.exports = router;
