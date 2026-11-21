const CandidateProfile = require('../models/CandidateProfile');
const User = require('../models/User');
const Resume = require('../models/Resume');
const Application = require('../models/Application');
const Bookmark = require('../models/Bookmark');
const Job = require('../models/Job');
const { sendSuccess, sendCreated, sendError } = require('../utils/responseHandler');
const fs = require('fs');
const pdfParse = require('pdf-parse');

// @desc    Get candidate profile
// @route   GET /api/candidate/profile
// @access  Private (Candidate)
const getProfile = async (req, res, next) => {
  try {
    let profile = await CandidateProfile.findOne({ user: req.user._id })
      .populate('activeResume')
      .populate('user', 'name email avatar isEmailVerified phone');

    if (!profile) {
      profile = await CandidateProfile.create({
        user: req.user._id,
        skills: [],
      });
    }

    return sendSuccess(res, 200, 'Candidate profile retrieved', profile);
  } catch (error) {
    next(error);
  }
};

// @desc    Update candidate profile details
// @route   PUT /api/candidate/profile
// @access  Private (Candidate)
const updateProfile = async (req, res, next) => {
  try {
    const {
      headline,
      summary,
      phone,
      location,
      skills,
      education,
      experience,
      projects,
      certifications,
      socialLinks,
      preferences,
    } = req.body;

    let profile = await CandidateProfile.findOne({ user: req.user._id });
    if (!profile) {
      profile = new CandidateProfile({ user: req.user._id });
    }

    if (headline !== undefined) profile.headline = headline;
    if (summary !== undefined) profile.summary = summary;
    if (phone !== undefined) profile.phone = phone;
    if (location !== undefined) profile.location = location;
    if (skills !== undefined) profile.skills = skills;
    if (education !== undefined) profile.education = education;
    if (experience !== undefined) profile.experience = experience;
    if (projects !== undefined) profile.projects = projects;
    if (certifications !== undefined) profile.certifications = certifications;
    if (socialLinks !== undefined) profile.socialLinks = socialLinks;
    if (preferences !== undefined) profile.preferences = preferences;

    profile.calculateCompletionScore();
    await profile.save();

    // Optionally update user name or avatar if provided
    if (req.body.name || req.body.avatar) {
      await User.findByIdAndUpdate(req.user._id, {
        ...(req.body.name && { name: req.body.name }),
        ...(req.body.avatar && { avatar: req.body.avatar }),
      });
    }

    const updatedProfile = await CandidateProfile.findById(profile._id)
      .populate('activeResume')
      .populate('user', 'name email avatar isEmailVerified');

    return sendSuccess(res, 200, 'Profile updated successfully', updatedProfile);
  } catch (error) {
    next(error);
  }
};

// @desc    Upload candidate resume
// @route   POST /api/candidate/resume/upload
// @access  Private (Candidate)
const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return sendError(res, 400, 'Please select a resume file (PDF or DOCX).');
    }

    let fileUrl = '';
    let publicId = '';

    // Check if Cloudinary upload or local disk fallback
    if (req.file.path && (req.file.path.startsWith('http://') || req.file.path.startsWith('https://'))) {
      fileUrl = req.file.path;
      publicId = req.file.filename || '';
    } else {
      fileUrl = `/uploads/${req.file.filename}`;
      publicId = req.file.filename;
    }

    let parsedText = '';
    // Extract text from PDF if local file buffer or disk exists
    if (req.file.mimetype === 'application/pdf') {
      try {
        const filePath = req.file.path;
        if (fs.existsSync(filePath)) {
          const dataBuffer = fs.readFileSync(filePath);
          const pdfData = await pdfParse(dataBuffer);
          parsedText = pdfData.text || '';
        }
      } catch (parseErr) {
        console.warn('PDF text extraction notice:', parseErr.message);
      }
    }

    // Set other resumes as not default if this one is made default
    await Resume.updateMany({ candidate: req.user._id }, { isDefault: false });

    const newResume = await Resume.create({
      candidate: req.user._id,
      title: req.file.originalname,
      fileUrl,
      publicId,
      fileType: req.file.mimetype.includes('pdf') ? 'pdf' : 'docx',
      fileSize: req.file.size,
      parsedText: parsedText.slice(0, 50000), // store up to 50k chars for AI analysis
      isDefault: true,
    });

    // Update active resume in candidate profile
    const profile = await CandidateProfile.findOne({ user: req.user._id });
    if (profile) {
      profile.activeResume = newResume._id;
      profile.calculateCompletionScore();
      await profile.save();
    }

    return sendCreated(res, 'Resume uploaded and parsed successfully', newResume);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all candidate resumes
// @route   GET /api/candidate/resumes
// @access  Private (Candidate)
const getResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ candidate: req.user._id }).sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Resumes retrieved', resumes);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a resume
// @route   DELETE /api/candidate/resumes/:id
// @access  Private (Candidate)
const deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, candidate: req.user._id });
    if (!resume) {
      return sendError(res, 404, 'Resume not found');
    }

    await Resume.findByIdAndDelete(resume._id);

    // If deleted resume was active, unset activeResume in profile
    const profile = await CandidateProfile.findOne({ user: req.user._id });
    if (profile && profile.activeResume?.toString() === resume._id.toString()) {
      const nextResume = await Resume.findOne({ candidate: req.user._id }).sort({ createdAt: -1 });
      profile.activeResume = nextResume ? nextResume._id : null;
      if (nextResume) {
        nextResume.isDefault = true;
        await nextResume.save();
      }
      profile.calculateCompletionScore();
      await profile.save();
    }

    return sendSuccess(res, 200, 'Resume deleted successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get candidate applications
// @route   GET /api/candidate/applications
// @access  Private (Candidate)
const getApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ candidate: req.user._id })
      .populate({
        path: 'job',
        select: 'title location salaryMin salaryMax salaryCurrency employmentType company recruiter status',
        populate: {
          path: 'company',
          select: 'name logo verificationStatus location',
        },
      })
      .populate('resume', 'title fileUrl')
      .sort({ createdAt: -1 });

    return sendSuccess(res, 200, 'Applications retrieved', applications);
  } catch (error) {
    next(error);
  }
};

// @desc    Withdraw candidate application
// @route   POST /api/candidate/applications/:id/withdraw
// @access  Private (Candidate)
const withdrawApplication = async (req, res, next) => {
  try {
    const { reason = 'Candidate requested withdrawal' } = req.body;
    const application = await Application.findOne({
      _id: req.params.id,
      candidate: req.user._id,
    });

    if (!application) {
      return sendError(res, 404, 'Application not found');
    }

    if (application.status === 'Withdrawn') {
      return sendError(res, 400, 'Application has already been withdrawn');
    }

    application.status = 'Withdrawn';
    application.withdrawnAt = new Date();
    application.withdrawnReason = reason;
    application.statusHistory.push({
      status: 'Withdrawn',
      changedAt: new Date(),
      changedBy: req.user._id,
      note: reason,
    });

    await application.save();

    return sendSuccess(res, 200, 'Application withdrawn successfully', application);
  } catch (error) {
    next(error);
  }
};

// @desc    Get candidate bookmarks
// @route   GET /api/candidate/bookmarks
// @access  Private (Candidate)
const getBookmarks = async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find({ candidate: req.user._id })
      .populate({
        path: 'job',
        populate: {
          path: 'company',
          select: 'name logo verificationStatus location industry',
        },
      })
      .sort({ createdAt: -1 });

    return sendSuccess(res, 200, 'Bookmarks retrieved', bookmarks);
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle bookmark for a job
// @route   POST /api/candidate/bookmarks/:jobId
// @access  Private (Candidate)
const toggleBookmark = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const existing = await Bookmark.findOne({
      candidate: req.user._id,
      job: jobId,
    });

    if (existing) {
      await Bookmark.findByIdAndDelete(existing._id);
      return sendSuccess(res, 200, 'Job removed from bookmarks', { bookmarked: false });
    }

    const newBookmark = await Bookmark.create({
      candidate: req.user._id,
      job: jobId,
    });

    return sendCreated(res, 'Job bookmarked successfully', {
      bookmarked: true,
      bookmark: newBookmark,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadResume,
  getResumes,
  deleteResume,
  getApplications,
  withdrawApplication,
  getBookmarks,
  toggleBookmark,
};
