const express = require('express');
const router = express.Router();

const {
  analyzeResume,
  getResumeReports,
  checkATS,
  getRecommendations,
  startMockInterview,
  submitMockAnswer,
  getMockInterviewHistory,
  chatCareerAssistant,
} = require('../controllers/aiController');

const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

// All AI features are available to authenticated candidates
router.use(protect);
router.use(authorize('candidate'));

// Resume Analyzer
router.post('/resume/analyze', analyzeResume);
router.get('/resume/reports', getResumeReports);

// ATS Compatibility Checker
router.post('/ats/check', checkATS);

// Explainable Job Recommendations
router.get('/recommendations', getRecommendations);

// AI Mock Interview
router.post('/mock-interview/start', startMockInterview);
router.post('/mock-interview/:id/answer', submitMockAnswer);
router.get('/mock-interview/history', getMockInterviewHistory);

// Career Guidance Chatbot
router.post('/career-chat', chatCareerAssistant);

module.exports = router;
