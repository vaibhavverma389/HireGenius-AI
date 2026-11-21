const express = require('express');
const router = express.Router();

const {
  getProfile,
  updateProfile,
  uploadResume,
  getResumes,
  deleteResume,
  getApplications,
  withdrawApplication,
  getBookmarks,
  toggleBookmark,
} = require('../controllers/candidateController');

const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { uploadResumeMiddleware } = require('../middleware/upload');

// Candidate routes require authentication and candidate role
router.use(protect);
router.use(authorize('candidate'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);

router.post('/resume/upload', uploadResumeMiddleware.single('resume'), uploadResume);
router.get('/resumes', getResumes);
router.delete('/resumes/:id', deleteResume);

router.get('/applications', getApplications);
router.post('/applications/:id/withdraw', withdrawApplication);

router.get('/bookmarks', getBookmarks);
router.post('/bookmarks/:jobId', toggleBookmark);

module.exports = router;
