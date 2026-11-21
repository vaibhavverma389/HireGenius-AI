const Company = require('../models/Company');
const RecruiterProfile = require('../models/RecruiterProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const Notification = require('../models/Notification');
const { sendSuccess, sendCreated, sendError } = require('../utils/responseHandler');

// @desc    Get recruiter's company profile
// @route   GET /api/recruiter/company
// @access  Private (Recruiter)
const getCompany = async (req, res, next) => {
  try {
    const profile = await RecruiterProfile.findOne({ user: req.user._id }).populate('company');
    if (!profile || !profile.company) {
      // Find company created by this recruiter
      const company = await Company.findOne({ createdBy: req.user._id });
      return sendSuccess(res, 200, 'Company profile retrieved', company);
    }
    return sendSuccess(res, 200, 'Company profile retrieved', profile.company);
  } catch (error) {
    next(error);
  }
};

// @desc    Create or update company profile
// @route   PUT /api/recruiter/company
// @access  Private (Recruiter)
const updateCompany = async (req, res, next) => {
  try {
    const {
      name,
      logo,
      description,
      website,
      industry,
      companySize,
      location,
      foundedYear,
      socialLinks,
    } = req.body;

    let profile = await RecruiterProfile.findOne({ user: req.user._id });
    let company = null;

    if (profile && profile.company) {
      company = await Company.findById(profile.company);
    }

    if (!company) {
      company = await Company.findOne({ createdBy: req.user._id });
    }

    if (!company) {
      company = new Company({
        name: name || 'My Company',
        createdBy: req.user._id,
        verificationStatus: 'Pending',
      });
    }

    if (name) company.name = name;
    if (logo !== undefined) company.logo = logo;
    if (description !== undefined) company.description = description;
    if (website !== undefined) company.website = website;
    if (industry !== undefined) company.industry = industry;
    if (companySize !== undefined) company.companySize = companySize;
    if (location !== undefined) company.location = location;
    if (foundedYear !== undefined) company.foundedYear = foundedYear;
    if (socialLinks !== undefined) company.socialLinks = socialLinks;

    await company.save();

    if (profile && !profile.company) {
      profile.company = company._id;
      await profile.save();
    }

    return sendSuccess(res, 200, 'Company profile updated successfully', company);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all jobs posted by the recruiter
// @route   GET /api/recruiter/jobs
// @access  Private (Recruiter)
const getRecruiterJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id })
      .populate('company', 'name logo verificationStatus')
      .sort({ createdAt: -1 });

    return sendSuccess(res, 200, 'Recruiter jobs retrieved', jobs);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new job posting
// @route   POST /api/recruiter/jobs
// @access  Private (Recruiter)
const createJob = async (req, res, next) => {
  try {
    const {
      title,
      description,
      responsibilities,
      requirements,
      requiredSkills,
      experienceMin,
      experienceMax,
      salaryMin,
      salaryMax,
      salaryCurrency,
      isSalaryDisclosed,
      location,
      employmentType,
      openingsCount,
      applicationDeadline,
      status = 'Published',
    } = req.body;

    let profile = await RecruiterProfile.findOne({ user: req.user._id });
    let companyId = profile?.company;

    if (!companyId) {
      const company = await Company.findOne({ createdBy: req.user._id });
      if (!company) {
        return sendError(res, 400, 'Please set up your company profile before posting a job.');
      }
      companyId = company._id;
    }

    // Heuristic fraud risk assessment
    let fraudRiskScore = 5;
    const fraudFlags = [];

    if (salaryMax && salaryMax > 10000000) {
      fraudRiskScore += 30;
      fraudFlags.push('Unusually high salary claim exceeding standard enterprise brackets');
    }

    const suspiciousKeywords = ['wire transfer', 'crypto payment', 'earn $5000/day', 'cash deposit', 'telegram only'];
    suspiciousKeywords.forEach((word) => {
      if (description && description.toLowerCase().includes(word)) {
        fraudRiskScore += 40;
        fraudFlags.push(`Suspicious terminology detected: "${word}"`);
      }
    });

    const fraudRiskLevel = fraudRiskScore > 50 ? 'High' : fraudRiskScore > 25 ? 'Medium' : 'Low';

    const newJob = await Job.create({
      title,
      company: companyId,
      recruiter: req.user._id,
      description,
      responsibilities: responsibilities || [],
      requirements: requirements || [],
      requiredSkills: requiredSkills || [],
      experienceMin: experienceMin || 0,
      experienceMax: experienceMax || 5,
      salaryMin: salaryMin || 0,
      salaryMax: salaryMax || 0,
      salaryCurrency: salaryCurrency || 'INR',
      isSalaryDisclosed: isSalaryDisclosed !== undefined ? isSalaryDisclosed : true,
      location: location || { city: 'Bengaluru', workplaceType: 'Hybrid' },
      employmentType: employmentType || 'Full-Time',
      openingsCount: openingsCount || 1,
      applicationDeadline: applicationDeadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      status,
      fraudRiskScore,
      fraudRiskLevel,
      fraudAnalysis: {
        flags: fraudFlags,
        reasoning: fraudFlags.length > 0 ? fraudFlags.join('; ') : 'Verified recruiter and realistic compensation standards.',
        evaluatedAt: new Date(),
      },
    });

    const populatedJob = await Job.findById(newJob._id).populate('company', 'name logo verificationStatus');
    return sendCreated(res, 'Job opening created successfully', populatedJob);
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing job posting
// @route   PUT /api/recruiter/jobs/:id
// @access  Private (Recruiter)
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, recruiter: req.user._id });
    if (!job) {
      return sendError(res, 404, 'Job opening not found or unauthorized');
    }

    Object.assign(job, req.body);
    await job.save();

    const updated = await Job.findById(job._id).populate('company', 'name logo verificationStatus');
    return sendSuccess(res, 200, 'Job updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a job posting
// @route   DELETE /api/recruiter/jobs/:id
// @access  Private (Recruiter)
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, recruiter: req.user._id });
    if (!job) {
      return sendError(res, 404, 'Job not found or unauthorized');
    }

    await Job.findByIdAndDelete(job._id);
    return sendSuccess(res, 200, 'Job posting deleted successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get applicants for recruiter jobs
// @route   GET /api/recruiter/applicants
// @access  Private (Recruiter)
const getApplicants = async (req, res, next) => {
  try {
    const { jobId, status } = req.query;

    const recruiterJobs = await Job.find({ recruiter: req.user._id }).select('_id');
    const jobIds = recruiterJobs.map((j) => j._id);

    const query = { job: { $in: jobIds } };
    if (jobId) {
      query.job = jobId;
    }
    if (status) {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate('job', 'title location salaryMin salaryMax employmentType')
      .populate('candidate', 'name email avatar phone')
      .populate('resume', 'title fileUrl parsedText')
      .sort({ createdAt: -1 });

    return sendSuccess(res, 200, 'Applicants retrieved successfully', applications);
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status & recruiter notes
// @route   PATCH /api/recruiter/applications/:id/status
// @access  Private (Recruiter)
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;

    const application = await Application.findById(req.params.id).populate('job');
    if (!application) {
      return sendError(res, 404, 'Application not found');
    }

    if (application.job.recruiter.toString() !== req.user._id.toString()) {
      return sendError(res, 403, 'Unauthorized to update this application');
    }

    application.status = status;
    application.statusHistory.push({
      status,
      changedAt: new Date(),
      changedBy: req.user._id,
      note: note || `Application status changed to ${status}`,
    });

    if (note && note.trim()) {
      application.recruiterNotes.push({
        note: note.trim(),
        author: req.user._id,
        createdAt: new Date(),
      });
    }

    await application.save();

    // Create Notification for Candidate
    await Notification.create({
      recipient: application.candidate,
      sender: req.user._id,
      title: 'Application Status Updated',
      message: `Your application for "${application.job.title}" has been moved to: ${status}.`,
      type: 'APPLICATION_STATUS_CHANGED',
      relatedJob: application.job._id,
      relatedApplication: application._id,
      link: '/candidate/applications',
    });

    if (req.io) {
      req.io.to(`user_${application.candidate}`).emit('new_notification', {
        title: 'Application Status Updated',
        message: `Your application for "${application.job.title}" has been moved to: ${status}.`,
      });
    }

    return sendSuccess(res, 200, 'Application status updated successfully', application);
  } catch (error) {
    next(error);
  }
};

// @desc    Schedule interview for candidate
// @route   POST /api/recruiter/interviews
// @access  Private (Recruiter)
const scheduleInterview = async (req, res, next) => {
  try {
    const {
      applicationId,
      interviewType = 'Technical',
      mode = 'Video Call',
      meetingLink,
      scheduledDate,
      durationMinutes = 45,
      instructions,
    } = req.body;

    const application = await Application.findById(applicationId).populate('job');
    if (!application) {
      return sendError(res, 404, 'Application not found');
    }

    const interview = await Interview.create({
      application: application._id,
      job: application.job._id,
      candidate: application.candidate,
      recruiter: req.user._id,
      interviewType,
      mode,
      meetingLink: meetingLink || 'https://meet.google.com/xyz-demo-link',
      scheduledDate: new Date(scheduledDate),
      durationMinutes,
      instructions: instructions || 'Please join 5 minutes early with your camera and microphone enabled.',
      status: 'Scheduled',
    });

    // Update application status
    application.status = 'Interview Scheduled';
    application.statusHistory.push({
      status: 'Interview Scheduled',
      changedAt: new Date(),
      changedBy: req.user._id,
      note: `Interview scheduled for ${new Date(scheduledDate).toLocaleString()}`,
    });
    await application.save();

    // Notify Candidate
    await Notification.create({
      recipient: application.candidate,
      sender: req.user._id,
      title: 'Interview Scheduled!',
      message: `An interview for "${application.job.title}" has been scheduled for ${new Date(scheduledDate).toLocaleString()}.`,
      type: 'INTERVIEW_SCHEDULED',
      relatedJob: application.job._id,
      relatedApplication: application._id,
      relatedInterview: interview._id,
      link: '/candidate/applications',
    });

    if (req.io) {
      req.io.to(`user_${application.candidate}`).emit('new_notification', {
        title: 'Interview Scheduled!',
        message: `An interview for "${application.job.title}" has been scheduled.`,
      });
    }

    return sendCreated(res, 'Interview scheduled successfully', interview);
  } catch (error) {
    next(error);
  }
};

// @desc    Get recruiter's scheduled interviews
// @route   GET /api/recruiter/interviews
// @access  Private (Recruiter)
const getInterviews = async (req, res, next) => {
  try {
    const interviews = await Interview.find({ recruiter: req.user._id })
      .populate('candidate', 'name email avatar phone')
      .populate('job', 'title location')
      .sort({ scheduledDate: 1 });

    return sendSuccess(res, 200, 'Interviews retrieved successfully', interviews);
  } catch (error) {
    next(error);
  }
};

// @desc    Get recruiter hiring analytics
// @route   GET /api/recruiter/analytics
// @access  Private (Recruiter)
const getRecruiterAnalytics = async (req, res, next) => {
  try {
    const recruiterJobs = await Job.find({ recruiter: req.user._id });
    const jobIds = recruiterJobs.map((j) => j._id);

    const applications = await Application.find({ job: { $in: jobIds } });

    const totalApplications = applications.length;
    const shortlistedCount = applications.filter((a) => a.status === 'Shortlisted').length;
    const interviewedCount = applications.filter((a) => a.status === 'Interview Scheduled').length;
    const selectedCount = applications.filter((a) => a.status === 'Selected').length;
    const rejectedCount = applications.filter((a) => a.status === 'Rejected').length;

    const conversionRate = totalApplications > 0 ? ((selectedCount / totalApplications) * 100).toFixed(1) : 0;
    const shortlistRate = totalApplications > 0 ? ((shortlistedCount / totalApplications) * 100).toFixed(1) : 0;

    const jobBreakdown = recruiterJobs.map((j) => ({
      id: j._id,
      title: j.title,
      applicationsCount: j.applicationsCount || 0,
      views: j.totalViews || 0,
      status: j.status,
    }));

    return sendSuccess(res, 200, 'Recruitment analytics calculated', {
      totalJobs: recruiterJobs.length,
      activeJobs: recruiterJobs.filter((j) => j.status === 'Published').length,
      totalApplications,
      shortlistedCount,
      interviewedCount,
      selectedCount,
      rejectedCount,
      conversionRate: `${conversionRate}%`,
      shortlistRate: `${shortlistRate}%`,
      jobBreakdown,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
