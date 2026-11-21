const express = require('express');
const router = express.Router();

const {
  getUsers,
  toggleUserSuspension,
  getCompanies,
  verifyCompany,
  getFraudReports,
  resolveFraudReport,
  getPlatformAnalytics,
  getAuditLogs,
} = require('../controllers/adminController');

const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

// All admin routes strictly require authentication and 'admin' role
router.use(protect);
router.use(authorize('admin'));

// User management
router.get('/users', getUsers);
router.patch('/users/:id/status', toggleUserSuspension);

// Company verification
router.get('/companies', getCompanies);
router.patch('/companies/:id/verify', verifyCompany);

// Fraud report moderation
router.get('/fraud-reports', getFraudReports);
router.patch('/fraud-reports/:id', resolveFraudReport);

// Platform stats & audit trail
router.get('/analytics', getPlatformAnalytics);
router.get('/audit-logs', getAuditLogs);

module.exports = router;
