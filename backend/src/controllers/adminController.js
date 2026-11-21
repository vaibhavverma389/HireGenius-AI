const User = require('../models/User');
const Company = require('../models/Company');
const RecruiterProfile = require('../models/RecruiterProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');
const ReportedJob = require('../models/ReportedJob');
const AdminLog = require('../models/AdminLog');
const Notification = require('../models/Notification');
const { sendSuccess, sendCreated, sendError } = require('../utils/responseHandler');

// Helper to write audit logs
const logAdminAction = async (adminId, action, targetType, targetId, details, req) => {
  try {
    await AdminLog.create({
      admin: adminId,
      action,
      targetType,
      targetId,
      ipAddress: req.ip || req.connection?.remoteAddress || '127.0.0.1',
      details,
    });
  } catch (err) {
    console.error('Audit log write error:', err.message);
  }
};

// @desc    Get all users with search, role filter & pagination
// @route   GET /api/admin/users
// @access  Private (Admin)
const getUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (role) {
      query.role = role;
    }

    if (search && search.trim()) {
      query.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      User.countDocuments(query),
    ]);

    return sendSuccess(res, 200, 'Users retrieved successfully', users, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Suspend or activate user account
// @route   PATCH /api/admin/users/:id/status
// @access  Private (Admin)
const toggleUserSuspension = async (req, res, next) => {
  try {
    const { isSuspended, suspensionReason = '' } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return sendError(res, 404, 'User not found');
    }

    if (user.role === 'admin' && user._id.toString() === req.user._id.toString()) {
      return sendError(res, 400, 'Administrators cannot suspend their own account.');
    }

    user.isSuspended = !!isSuspended;
    user.suspensionReason = isSuspended ? suspensionReason : '';
    await user.save();

    await logAdminAction(
      req.user._id,
      isSuspended ? 'USER_SUSPENDED' : 'USER_ACTIVATED',
      'User',
      user._id,
      { email: user.email, reason: suspensionReason },
      req
    );

    return sendSuccess(
      res,
      200,
      `User account ${isSuspended ? 'suspended' : 'reactivated'} successfully`,
      user.toSafeObject()
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Get all companies
// @route   GET /api/admin/companies
// @access  Private (Admin)
const getCompanies = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) query.verificationStatus = status;

    const companies = await Company.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    return sendSuccess(res, 200, 'Companies retrieved successfully', companies);
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject company verification (KYC)
// @route   PATCH /api/admin/companies/:id/verify
// @access  Private (Admin)
const verifyCompany = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body; // 'Verified' or 'Rejected'
    if (!['Verified', 'Rejected'].includes(status)) {
      return sendError(res, 400, 'Status must be Verified or Rejected');
    }

    const company = await Company.findById(req.params.id);
    if (!company) {
      return sendError(res, 404, 'Company not found');
    }

    company.verificationStatus = status;
    company.verifiedAt = new Date();
    company.verifiedBy = req.user._id;
    company.rejectionReason = status === 'Rejected' ? rejectionReason || 'KYC criteria not met' : '';
    await company.save();

    // Notify company creator
    await Notification.create({
      recipient: company.createdBy,
      sender: req.user._id,
      title: `Company Verification: ${status}`,
      message:
        status === 'Verified'
          ? `Congratulations! ${company.name} has been verified by platform administrators.`
          : `Verification for ${company.name} was rejected: ${company.rejectionReason}`,
      type: 'COMPANY_VERIFIED',
      link: '/recruiter/company',
    });

    if (req.io) {
      req.io.to(`user_${company.createdBy}`).emit('new_notification', {
        title: `Company Verification: ${status}`,
        message: `${company.name} verification status: ${status}`,
      });
    }

    await logAdminAction(
      req.user._id,
      `COMPANY_${status.toUpperCase()}`,
      'Company',
      company._id,
      { companyName: company.name, status, rejectionReason },
      req
    );

    return sendSuccess(res, 200, `Company marked as ${status}`, company);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all fraud reports
// @route   GET /api/admin/fraud-reports
// @access  Private (Admin)
const getFraudReports = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) query.status = status;

    const reports = await ReportedJob.find(query)
      .populate('job', 'title company status recruiter fraudRiskScore fraudRiskLevel')
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 });

    return sendSuccess(res, 200, 'Fraud reports retrieved', reports);
  } catch (error) {
    next(error);
  }
};

// @desc    Resolve fraud report & moderate job/recruiter
// @route   PATCH /api/admin/fraud-reports/:id
// @access  Private (Admin)
const resolveFraudReport = async (req, res, next) => {
  try {
    const { status = 'Action Taken', adminActionTaken = 'Job Removed', adminNotes } = req.body;

    const report = await ReportedJob.findById(req.params.id).populate('job');
    if (!report) {
      return sendError(res, 404, 'Report not found');
    }

    report.status = status;
    report.adminActionTaken = adminActionTaken;
    report.adminNotes = adminNotes || '';
    report.reviewedBy = req.user._id;
    report.reviewedAt = new Date();
    await report.save();

    // Execute corresponding action
    if (adminActionTaken === 'Job Removed' && report.job) {
      await Job.findByIdAndUpdate(report.job._id, {
        status: 'Archived',
        isFlaggedByAdmin: true,
      });
    } else if (adminActionTaken === 'Recruiter Suspended' && report.job?.recruiter) {
      await User.findByIdAndUpdate(report.job.recruiter, {
        isSuspended: true,
        suspensionReason: `Fraudulent job posting reported: ${report.reason}`,
      });
      await Job.findByIdAndUpdate(report.job._id, {
        status: 'Archived',
        isFlaggedByAdmin: true,
      });
    }

    await logAdminAction(
      req.user._id,
      'FRAUD_REPORT_RESOLVED',
      'ReportedJob',
      report._id,
      { adminActionTaken, adminNotes },
      req
    );

    return sendSuccess(res, 200, 'Fraud report resolved successfully', report);
  } catch (error) {
    next(error);
  }
};

// @desc    Get platform-wide analytics & KPIs
// @route   GET /api/admin/analytics
// @access  Private (Admin)
const getPlatformAnalytics = async (req, res, next) => {
  try {
    const [
      candidatesCount,
      recruitersCount,
      companiesCount,
      verifiedCompaniesCount,
      jobsCount,
      applicationsCount,
      reportsCount,
    ] = await Promise.all([
      User.countDocuments({ role: 'candidate' }),
      User.countDocuments({ role: 'recruiter' }),
      Company.countDocuments(),
      Company.countDocuments({ verificationStatus: 'Verified' }),
      Job.countDocuments({ status: 'Published' }),
      Application.countDocuments(),
      ReportedJob.countDocuments({ status: 'Pending' }),
    ]);

    return sendSuccess(res, 200, 'Platform analytics retrieved', {
      candidatesCount,
      recruitersCount,
      companiesCount,
      verifiedCompaniesCount,
      jobsCount,
      applicationsCount,
      reportsCount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get administrative audit logs
// @route   GET /api/admin/audit-logs
// @access  Private (Admin)
const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AdminLog.find()
      .populate('admin', 'name email role')
      .sort({ createdAt: -1 })
      .limit(100);

    return sendSuccess(res, 200, 'Audit logs retrieved', logs);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  toggleUserSuspension,
  getCompanies,
  verifyCompany,
  getFraudReports,
  resolveFraudReport,
  getPlatformAnalytics,
  getAuditLogs,
};
