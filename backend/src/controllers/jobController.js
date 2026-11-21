const Job = require('../models/Job');
const Application = require('../models/Application');
const Bookmark = require('../models/Bookmark');
const CandidateProfile = require('../models/CandidateProfile');
const Notification = require('../models/Notification');
const { sendSuccess, sendCreated, sendError } = require('../utils/responseHandler');

// @desc    Get all published jobs with search & filters
// @route   GET /api/jobs
// @access  Public
const getJobs = async (req, res, next) => {
  try {
    const {
      keyword,
      location,
      employmentType,
      workplaceType,
      salaryMin,
      salaryMax,
      experienceMin,
      experienceMax,
      skills,
      sort = 'latest',
      page = 1,
      limit = 10,
    } = req.query;

    const query = { status: 'Published' };

    // Search by title or description
    if (keyword && keyword.trim()) {
      query.$or = [
        { title: { $regex: keyword.trim(), $options: 'i' } },
        { description: { $regex: keyword.trim(), $options: 'i' } },
        { requiredSkills: { $in: [new RegExp(keyword.trim(), 'i')] } },
      ];
    }

    // Filter by location
    if (location && location.trim()) {
      query.$or = query.$or || [];
      query.$or.push(
        { 'location.city': { $regex: location.trim(), $options: 'i' } },
        { 'location.state': { $regex: location.trim(), $options: 'i' } },
        { 'location.workplaceType': { $regex: location.trim(), $options: 'i' } }
      );
    }

    if (employmentType) {
      const types = Array.isArray(employmentType) ? employmentType : [employmentType];
      query.employmentType = { $in: types };
    }

    if (workplaceType) {
      query['location.workplaceType'] = workplaceType;
    }

    if (salaryMin) {
      query.salaryMax = { $gte: Number(salaryMin) };
    }

    if (salaryMax) {
      query.salaryMin = { $lte: Number(salaryMax) };
    }

    if (experienceMin) {
      query.experienceMax = { $gte: Number(experienceMin) };
    }

    if (experienceMax) {
      query.experienceMin = { $lte: Number(experienceMax) };
    }

    if (skills) {
      const skillArray = Array.isArray(skills)
        ? skills
        : skills.split(',').map((s) => s.trim());
      query.requiredSkills = { $in: skillArray.map((s) => new RegExp(s, 'i')) };
    }

    // Sorting
    let sortOptions = { createdAt: -1 };
    if (sort === 'salary_high') {
      sortOptions = { salaryMax: -1 };
    } else if (sort === 'salary_low') {
      sortOptions = { salaryMin: 1 };
    } else if (sort === 'oldest') {
      sortOptions = { createdAt: 1 };
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skip = (pageNum - 1) * limitNum;

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('company', 'name logo verificationStatus location industry')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum),
      Job.countDocuments(query),
    ]);

    return sendSuccess(
      res,
      200,
      'Jobs retrieved successfully',
      jobs,
      {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      }
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Get job details by ID
// @route   GET /api/jobs/:id
// @access  Public (Enhanced if authenticated)
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('company', 'name logo description website industry companySize location verificationStatus')
      .populate('recruiter', 'name email avatar');

    if (!job) {
      return sendError(res, 404, 'Job not found');
    }

    // Increment views
    job.totalViews = (job.totalViews || 0) + 1;
    await job.save();

    let hasApplied = false;
    let isBookmarked = false;
    let applicationDetails = null;

    if (req.user) {
      const existingApp = await Application.findOne({
        job: job._id,
        candidate: req.user._id,
      });
      if (existingApp) {
        hasApplied = true;
        applicationDetails = existingApp;
      }

      const existingBookmark = await Bookmark.findOne({
        job: job._id,
        candidate: req.user._id,
      });
      if (existingBookmark) {
        isBookmarked = true;
      }
    }

    return sendSuccess(res, 200, 'Job details retrieved', {
      job,
      userState: {
        hasApplied,
        isBookmarked,
        application: applicationDetails,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Apply for a job
// @route   POST /api/jobs/:id/apply
// @access  Private (Candidate)
const applyForJob = async (req, res, next) => {
  try {
    const { coverLetter, resumeId } = req.body;
    const job = await Job.findById(req.params.id).populate('company', 'name');

    if (!job) {
      return sendError(res, 404, 'Job not found');
    }

    if (job.status !== 'Published') {
      return sendError(res, 400, 'This job is no longer accepting applications.');
    }

    // Check duplicate application
    const existing = await Application.findOne({
      job: job._id,
      candidate: req.user._id,
    });
    if (existing) {
      return sendError(res, 400, 'You have already applied for this position.');
    }

    // Find resume to attach
    let activeResumeId = resumeId;
    if (!activeResumeId) {
      const profile = await CandidateProfile.findOne({ user: req.user._id });
      if (!profile || !profile.activeResume) {
        return sendError(
          res,
          400,
          'Please upload or select an active resume before applying.'
        );
      }
      activeResumeId = profile.activeResume;
    }

    const application = await Application.create({
      job: job._id,
      candidate: req.user._id,
      resume: activeResumeId,
      coverLetter: coverLetter || '',
      status: 'Applied',
      statusHistory: [
        {
          status: 'Applied',
          changedAt: new Date(),
          changedBy: req.user._id,
          note: 'Application successfully submitted.',
        },
      ],
    });

    job.applicationsCount = (job.applicationsCount || 0) + 1;
    await job.save();

    // Create In-App Notification for Recruiter
    await Notification.create({
      recipient: job.recruiter,
      sender: req.user._id,
      title: 'New Applicant Received',
      message: `${req.user.name} applied for "${job.title}".`,
      type: 'APPLICATION_SUBMITTED',
      relatedJob: job._id,
      relatedApplication: application._id,
      link: `/recruiter/applicants?jobId=${job._id}`,
    });

    // Create In-App Notification for Candidate
    await Notification.create({
      recipient: req.user._id,
      title: 'Application Submitted Successfully',
      message: `Your application for "${job.title}" at ${job.company?.name || 'the company'} has been received.`,
      type: 'APPLICATION_SUBMITTED',
      relatedJob: job._id,
      relatedApplication: application._id,
      link: '/candidate/applications',
    });

    // Emit real-time Socket.IO event if recipient is connected
    if (req.io) {
      req.io.to(`user_${job.recruiter}`).emit('new_notification', {
        title: 'New Applicant Received',
        message: `${req.user.name} applied for "${job.title}".`,
      });
    }

    return sendCreated(res, 'Application submitted successfully!', application);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJobs,
  getJobById,
  applyForJob,
};
